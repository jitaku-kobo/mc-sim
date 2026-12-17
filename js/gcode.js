/* NCプログラム（Gコード）インタプリタ（一般的な CNC の書式）
   プログラムを解析して、ブロック（行）ごとの動作リストに変換する。
   - 動作の座標はすべて「機械座標の主軸ゲージライン位置」(mm)。工具先端 = ゲージライン − 実際の工具長
   - プログラムの座標（ワーク座標）→ 機械座標 = ワーク座標 + ワーク原点オフセット(G54〜G59) + 工具長補正(G43 H)
   - 工具径補正 G41/G42（G17 平面）、サブプログラム M98/M99、G95（毎回転送り）、ブロックスキップ に対応
   画面や three.js には依存しない（自己テストや別のシミュレーターで使い回せる）。 */
(function (global) {
  'use strict';

  const WORD_RE = /([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/g;
  const TAU = Math.PI * 2;
  const EPS = 1e-7;
  // 円弧の平面: a,b = 円弧を描く2軸, c = 直線補間する軸, ia/ib = 中心指令アドレス
  const PLANES = {
    17: { a: 'x', b: 'y', c: 'z', ia: 'I', ib: 'J' },
    18: { a: 'z', b: 'x', c: 'y', ia: 'K', ib: 'I' },
    19: { a: 'y', b: 'z', c: 'x', ia: 'J', ib: 'K' },
  };
  const MAX_BLOCKS = 300000;

  function parseLine(raw) {
    let comment = '';
    let s = raw.replace(/\(([^)]*)\)/g, (m, c) => { comment += c; return ' '; });
    const sc = s.indexOf(';');
    if (sc >= 0) { comment += s.slice(sc + 1); s = s.slice(0, sc); }
    s = s.toUpperCase();
    const words = [];
    WORD_RE.lastIndex = 0;
    let m;
    while ((m = WORD_RE.exec(s))) words.push({ L: m[1], v: parseFloat(m[2]), raw: m[2] });
    const leftover = s.replace(WORD_RE, '').replace(/[\s%\/]/g, '');
    return { words, comment: comment.trim(), leftover };
  }

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const add = (p, o) => ({ x: p.x + o.x, y: p.y + o.y, z: p.z + o.z });
  const sub = (p, o) => ({ x: p.x - o.x, y: p.y - o.y, z: p.z - o.z });
  const cp = (p) => ({ x: p.x, y: p.y, z: p.z });

  /** 早送りの時間（台形の加減速）。D = 最も長く動く軸の移動量 mm、v = 速度 mm/s、a = 加速度 mm/s² */
  function rapidTime(D, v, a) {
    if (D <= 0 || v <= 0) return 0;
    const da = (v * v) / a;                         // 加速＋減速に要る距離
    if (D >= da) return D / v + v / a;
    return 2 * Math.sqrt(D / a);
  }
  /** 早送り開始から t 秒後の進み（0〜D）。rapidTime と同じ台形 */
  function rapidProgress(t, D, v, a) {
    const da = (v * v) / a;
    let vp = v;
    if (D < da) vp = Math.sqrt(D * a);
    const ta = vp / a, T = D >= da ? D / v + v / a : 2 * ta;
    if (t <= 0) return 0;
    if (t >= T) return D;
    if (t < ta) return 0.5 * a * t * t;
    if (t > T - ta) { const r = T - t; return D - 0.5 * a * r * r; }
    return 0.5 * a * ta * ta + vp * (t - ta);
  }

  // ---------- 円弧（ワーク座標）----------
  function arcCenter(from, to, w, cw, plane, sc) {
    const p = PLANES[plane];
    const a0 = from[p.a], b0 = from[p.b], a1 = to[p.a], b1 = to[p.b];
    let ca, cb;
    const useR = w.R !== undefined && w[p.ia] === undefined && w[p.ib] === undefined;
    if (useR) {
      const r = w.R * sc, ar = Math.abs(r);
      const da = a1 - a0, db = b1 - b0, d = Math.hypot(da, db);
      if (d < 1e-9) return { err: tl('R指定では全円を指令できません（I・J で中心を指令してください）') };
      if (d > 2 * ar + 1e-4) return { err: tl('PS0020 円弧の半径 R が小さすぎます（始点と終点の距離が直径より大きい）') };
      const h = Math.sqrt(Math.max(0, ar * ar - d * d / 4));
      let sgn = cw ? 1 : -1;
      if (r < 0) sgn = -sgn;
      ca = (a0 + a1) / 2 + sgn * h * db / d;
      cb = (b0 + b1) / 2 - sgn * h * da / d;
    } else {
      if (w[p.ia] === undefined && w[p.ib] === undefined) return { err: tl('円弧の中心（I・J・K）または半径 R がありません') };
      ca = a0 + (w[p.ia] || 0) * sc;
      cb = b0 + (w[p.ib] || 0) * sc;
    }
    const r0 = Math.hypot(a0 - ca, b0 - cb), r1 = Math.hypot(a1 - ca, b1 - cb);
    if (r0 < 1e-6) return { err: tl('円弧の中心が始点と一致しています') };
    if (Math.abs(r0 - r1) > Math.max(0.02, r0 * 0.002)) {
      return { err: tl('PS0020 円弧の終点が半径と合いません（始点側 R{0} / 終点側 R{1}）', r0.toFixed(3), r1.toFixed(3)) };
    }
    const full = Math.hypot(a1 - a0, b1 - b0) < 1e-6;
    return { ca, cb, r: r0, full };
  }
  /** 円弧の点列。平面 p、中心 (ca,cb)、始点→終点、cw、全円か */
  function arcPts(from, to, ca, cb, cw, plane, full) {
    const p = PLANES[plane];
    const a0 = from[p.a], b0 = from[p.b], a1 = to[p.a], b1 = to[p.b];
    const r0 = Math.hypot(a0 - ca, b0 - cb), r1 = Math.hypot(a1 - ca, b1 - cb);
    const t0 = Math.atan2(b0 - cb, a0 - ca), t1 = Math.atan2(b1 - cb, a1 - ca);
    let sw = t1 - t0;
    if (cw) { if (full) sw = -TAU; else { while (sw >= -1e-12) sw -= TAU; if (sw < -TAU) sw += TAU; } }
    else { if (full) sw = TAU; else { while (sw <= 1e-12) sw += TAU; if (sw > TAU) sw -= TAU; } }
    const n = Math.min(3000, Math.max(4, Math.ceil(Math.max(Math.abs(sw) / (5 * Math.PI / 180), Math.abs(sw) * Math.max(r0, r1) / 1.0))));
    const pts = [];
    for (let i = 1; i <= n; i++) {
      if (i === n) { pts.push(cp(to)); break; }
      const t = i / n, ang = t0 + sw * t, rr = r0 + (r1 - r0) * t;
      const q = {};
      q[p.a] = ca + rr * Math.cos(ang);
      q[p.b] = cb + rr * Math.sin(ang);
      q[p.c] = from[p.c] + (to[p.c] - from[p.c]) * t;
      pts.push(q);
    }
    return { pts, sweep: sw };
  }

  // ---------- 工具径補正（G41/G42、XY 平面）----------
  const left = (t) => ({ x: -t.y, y: t.x });
  const unit = (x, y) => { const l = Math.hypot(x, y); return l < 1e-12 ? { x: 0, y: 0 } : { x: x / l, y: y / l }; };
  // 区間 g（line: a→b、arc: 中心 c・cw）の始点・終点での進行方向
  function tanAt(g, atEnd) {
    if (g.kind === 'line') return unit(g.b.x - g.a.x, g.b.y - g.a.y);
    const p = atEnd ? g.b : g.a;
    const u = unit(p.x - g.c.x, p.y - g.c.y);
    return g.cw ? { x: u.y, y: -u.x } : { x: -u.y, y: u.x };
  }
  // 補正後の形（直線: 点と方向、円弧: 中心と半径）
  function offPrim(g, side, r) {
    if (g.kind === 'line') {
      const t = tanAt(g, false), n = left(t);
      return { kind: 'line', p: { x: g.a.x + n.x * side * r, y: g.a.y + n.y * side * r }, d: t };
    }
    const R = g.R - side * r * (g.cw ? -1 : 1);
    return { kind: 'circle', c: g.c, R };
  }
  function interLL(p1, d1, p2, d2) {
    const den = d1.x * d2.y - d1.y * d2.x;
    if (Math.abs(den) < 1e-12) return [];
    const t = ((p2.x - p1.x) * d2.y - (p2.y - p1.y) * d2.x) / den;
    return [{ x: p1.x + d1.x * t, y: p1.y + d1.y * t }];
  }
  function interLC(p, d, c, R) {
    const fx = p.x - c.x, fy = p.y - c.y;
    const b = fx * d.x + fy * d.y, cc = fx * fx + fy * fy - R * R, disc = b * b - cc;
    if (disc < -1e-9) return [];
    const s = Math.sqrt(Math.max(0, disc));
    return [-b - s, -b + s].map((t) => ({ x: p.x + d.x * t, y: p.y + d.y * t }));
  }
  function interCC(c1, r1, c2, r2) {
    const dx = c2.x - c1.x, dy = c2.y - c1.y, d = Math.hypot(dx, dy);
    if (d < 1e-12 || d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const mx = c1.x + (a * dx) / d, my = c1.y + (a * dy) / d;
    return [{ x: mx + (h * -dy) / d, y: my + (h * dx) / d }, { x: mx - (h * -dy) / d, y: my - (h * dx) / d }];
  }
  function intersect(A, B) {
    if (A.kind === 'line' && B.kind === 'line') return interLL(A.p, A.d, B.p, B.d);
    if (A.kind === 'line') return interLC(A.p, A.d, B.c, B.R);
    if (B.kind === 'line') return interLC(B.p, B.d, A.c, A.R);
    return interCC(A.c, A.R, B.c, B.R);
  }

  // ---------- カスタムマクロ（#変数・式）----------
  // 式の計算。値が無い（空）変数は undefined。計算では 0 として扱う
  const D2R = Math.PI / 180;
  const FUNCS = {
    SIN: (a) => Math.sin(a * D2R), COS: (a) => Math.cos(a * D2R), TAN: (a) => Math.tan(a * D2R),
    ASIN: (a) => Math.asin(a) / D2R, ACOS: (a) => Math.acos(a) / D2R, ATAN: (a) => Math.atan(a) / D2R,
    SQRT: Math.sqrt, ABS: Math.abs, ROUND: (a) => Math.sign(a) * Math.round(Math.abs(a)), FIX: Math.trunc,
    FUP: (a) => (a >= 0 ? Math.ceil(a) : Math.floor(a)), LN: Math.log, EXP: Math.exp,
  };
  function makeExpr(getVar) {
    let s = '', i = 0;
    const err = (m) => { throw new Error(m); };
    const ws = () => { while (s[i] === ' ' || s[i] === '\t') i++; };
    const word = () => { ws(); const m = /^[A-Z]+/.exec(s.slice(i)); return m ? m[0] : ''; };
    const eat = (t) => { ws(); if (s.startsWith(t, i)) { i += t.length; return true; } return false; };
    const num = (v) => (v === undefined ? 0 : v);
    function primary() {
      ws();
      const c = s[i];
      if (c === '-') { i++; return -num(primary()); }
      if (c === '+') { i++; return primary(); }
      if (c === '#') { i++; const n = primary(); return getVar(Math.round(num(n))); }
      if (c === '[') { i++; const v = expr(); if (!eat(']')) err(tl('] がありません')); return v; }
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (m) { i += m[0].length; return parseFloat(m[0]); }
      const f = word();
      if (f && FUNCS[f] !== undefined) {
        i += f.length;
        if (!eat('[')) err(f + tl(' の後に [ が必要です'));
        const a = num(expr());
        if (f === 'ATAN' && (eat(',') || (eat(']') && eat('/') && eat('[')))) {   // ATAN[a]/[b] または ATAN[a,b]
          const b = num(expr()); if (!eat(']')) err(tl('] がありません'));
          return Math.atan2(a, b) / D2R;
        }
        if (!eat(']')) err(tl('] がありません'));
        return FUNCS[f](a);
      }
      err(tl('式を読めません: ') + s.slice(i, i + 12));
    }
    function mul() {
      let v = primary();
      for (;;) {
        ws();
        if (s[i] === '*') { i++; v = num(v) * num(primary()); }
        else if (s[i] === '/') { i++; const b = num(primary()); if (b === 0) err(tl('0 で割りました')); v = num(v) / b; }
        else if (word() === 'MOD') { i += 3; v = num(v) % num(primary()); }
        else if (word() === 'AND') { i += 3; v = (num(v) & num(primary())); }
        else return v;
      }
    }
    function addSub() {
      let v = mul();
      for (;;) {
        ws();
        if (s[i] === '+') { i++; v = num(v) + num(mul()); }
        else if (s[i] === '-') { i++; v = num(v) - num(mul()); }
        else if (word() === 'OR') { i += 2; v = (num(v) | num(mul())); }
        else if (word() === 'XOR') { i += 3; v = (num(v) ^ num(mul())); }
        else return v;
      }
    }
    function expr() {
      const v = addSub();
      const op = word();
      if (['EQ', 'NE', 'GT', 'LT', 'GE', 'LE'].includes(op)) {
        i += 2;
        const b = addSub();
        if (op === 'EQ') return (v === undefined && b === undefined) || (v !== undefined && b !== undefined && Math.abs(v - b) < 1e-9) ? 1 : 0;
        if (op === 'NE') return (v === undefined && b === undefined) || (v !== undefined && b !== undefined && Math.abs(v - b) < 1e-9) ? 0 : 1;
        const x = num(v), y = num(b);
        return (op === 'GT' ? x > y : op === 'LT' ? x < y : op === 'GE' ? x >= y - 1e-9 : x <= y + 1e-9) ? 1 : 0;
      }
      return v;
    }
    return {
      /** str の pos から式を 1 つ読む。{ v, end } */
      read(str, pos, top) { s = str; i = pos; const v = top ? expr() : primary(); return { v, end: i }; },
    };
  }
  /** 式の入ったブロックをワードに分ける（X#1、X[#1+10]、X-#2 など）。値が空のアドレスは無かったことにする */
  function wordsWithExpr(body, ex) {
    const words = [];
    let i = 0;
    while (i < body.length) {
      const c = body[i];
      if (c === ' ' || c === '\t' || c === '/') { i++; continue; }
      if (!/[A-Z]/.test(c)) throw new Error(tl('解釈できない文字があります: ') + body.slice(i, i + 8));
      i++;
      const r = ex.read(body, i, false);
      i = r.end;
      if (r.v !== undefined) words.push({ L: c, v: r.v });
    }
    return words;
  }
  // G65 の引数（引数指定 I）→ ローカル変数の番号
  const ARG = { A: 1, B: 2, C: 3, I: 4, J: 5, K: 6, D: 7, E: 8, F: 9, H: 11, M: 13, Q: 17, R: 18, S: 19, T: 20, U: 21, V: 22, W: 23, X: 24, Y: 25, Z: 26 };

  /**
   * @param {string} src NCプログラム（O番号で区切って複数のプログラムを書ける。先頭がメイン）
   * @param {object} opts
   *   tools: {T: {...}}  工具表（登録の確認用）
   *   wcs: {54:{x,y,z}, ...}  ワーク原点オフセット（機械座標）
   *   H: (n)=>number, D: (n)=>number  補正量（形状＋摩耗）
   *   start: { pos:{x,y,z}(機械), tool, spin, S, cool, modal }  開始時の状態
   *   blockSkip: bool, rapidLinear: bool, mdi: bool
   * @returns {{steps:Array, alarms:Array, warnings:Array, modal:object}}
   */
  function interpret(src, opts) {
    const tools = opts.tools || {};
    // ワーク座標と工具補正は写しを使う（マクロの #5221〜・G10 で書き換えても、実際の画面は動作 setwcs / setofs を実行したときに変わる）
    const wcsTbl = {};
    for (const k in (opts.wcs || {})) wcsTbl[k] = { x: 0, y: 0, z: 0, ...opts.wcs[k] };
    const ofsT = opts.ofs ? { H: opts.ofs.H.slice(), Hw: opts.ofs.Hw.slice(), D: opts.ofs.D.slice(), Dw: opts.ofs.Dw.slice() } : null;
    const Hof = ofsT ? (n) => (n > 0 && n < 100 ? ofsT.H[n] + ofsT.Hw[n] : 0) : opts.H || (() => 0);
    const Dof = ofsT ? (n) => (n > 0 && n < 100 ? ofsT.D[n] + ofsT.Dw[n] : 0) : opts.D || (() => 0);
    let skipW = opts.start && opts.start.skip ? { ...opts.start.skip } : { x: 0, y: 0, z: 0 };   // #5061〜#5063（G31 で止まった位置、ワーク座標）
    let skipN = 0;                                       // G31 の通し番号（実行時に結果が違ったら opts.skipOv[番号] で差し替えて解析し直す）
    const start = opts.start || { pos: { x: 0, y: 0, z: 0 } };
    const lines = src.split(/\r?\n/);
    const steps = [], alarms = [], warnings = [];
    const once = new Set();

    // O 番号の位置（サブプログラム用）
    const progAt = {};
    let mainStart = 0;
    let firstO = -1;
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^\s*O(\d+)/i);
      if (m) { const n = +m[1]; if (progAt[n] === undefined) progAt[n] = i; if (firstO < 0) firstO = i; }
    }
    if (firstO >= 0 && !opts.mdi && firstO < (opts.mainLines ?? Infinity)) mainStart = firstO;   // メインの O 行から（後ろにつないだ他のプログラムの O 行は使わない）

    const m0 = start.modal || {};
    const st = {
      motion: m0.motion ?? 0, cycle: 0, abs: m0.abs ?? true, plane: m0.plane ?? 17,
      feed: m0.feed ?? 0, perRev: m0.perRev ?? false, scale: m0.scale ?? 1, retract: m0.retract ?? 98,
      wcs: m0.wcs ?? 54, len: m0.len ?? 0, H: m0.H ?? 0, comp: m0.comp ?? 40, D: m0.D ?? 0,
      S: start.S || 0, spin: start.spin || 0, tool: start.tool || 0, next: start.tool || 0, cool: !!start.cool,
      initZ: 0, cyc: { R: null, Z: null, Q: null, P: 0 },
      rot: m0.rot ? { ...m0.rot } : null,                        // G68 座標回転 { x, y, a }（中心と角度°。プログラムの座標）
      loc: m0.loc ? { ...m0.loc } : { x: 0, y: 0, z: 0 },        // G52 ローカル座標系のずれ（全ワーク座標に効く）
      pol: m0.pol ? { ...m0.pol } : null,                        // G16 極座標 { r, a, cx, cy }
      rigid: false,                                              // M29 を指令したか（opts.needM29 の機械だけで意味がある。既定は G84・G74 だけで同期）
    };
    const wcsOf = (n) => wcsTbl[n] || (wcsTbl[n] = { x: 0, y: 0, z: 0 });
    const offNow = () => {
      const w = wcsOf(st.wcs);
      return { x: w.x + st.loc.x, y: w.y + st.loc.y, z: w.z + st.loc.z + (st.len === 43 ? Hof(st.H) : st.len === 44 ? -Hof(st.H) : 0) };
    };
    // G68：プログラムの座標 ⇔ 回したあとのワーク座標
    const spin2 = (p, s) => {
      if (!st.rot) return cp(p);
      const t = (s * st.rot.a * Math.PI) / 180, c = Math.cos(t), n = Math.sin(t), dx = p.x - st.rot.x, dy = p.y - st.rot.y;
      return { x: st.rot.x + dx * c - dy * n, y: st.rot.y + dx * n + dy * c, z: p.z };
    };
    const fwd = (p) => spin2(p, 1);
    let mpos = cp(start.pos);                         // 機械座標（指令上の位置。工具径補正前）
    const wraw = () => sub(mpos, offNow());            // ワーク座標（本当の現在位置）
    const wpos = () => spin2(wraw(), -1);              // プログラム上の現在位置（G68 で回す前の座標）

    // カスタムマクロの変数。#1〜#33 = ローカル（G65 で呼ぶたびに新しい組）、#100〜#199 = コモン、#500〜#999 = 保持型（opts.vars）
    let L = new Array(34);
    // コモン変数 #100〜#199：運転の始めの値（前の運転・手入力の値が残っている。実機は電源を切るまで残る）。書き換えるときは写しを作る
    let common = { ...(opts.commons || {}) };
    const keep = opts.vars || {};
    const vreadSys = (n) => {
      const w = wraw();
      switch (n) {
        case 5001: return w.x; case 5002: return w.y; case 5003: return w.z;
        case 5021: return mpos.x; case 5022: return mpos.y; case 5023: return mpos.z;
        case 5061: return skipW.x; case 5062: return skipW.y; case 5063: return skipW.z;
        case 5201: case 5202: case 5203: return 0;   // 外部ワーク原点オフセット（使わない）
        case 4001: return st.motion; case 4002: return st.plane; case 4003: return st.abs ? 90 : 91;
        case 4005: return st.perRev ? 95 : 94; case 4006: return st.scale === 1 ? 21 : 20; case 4007: return st.comp;
        case 4008: return st.len || 49; case 4009: return st.cycle || 80; case 4010: return st.retract; case 4014: return st.wcs;
        case 4107: return st.D; case 4109: return st.feed; case 4111: return st.H; case 4119: return st.S; case 4120: return st.tool;
        default: {
          const wv = wcsVar(n);
          if (wv) return wcsOf(wv.g)[wv.a];
          const ov = ofsVar(n);
          if (ov) return ofsT ? ofsT[ov.k][ov.n] : ov.k[0] === 'H' ? (ov.k === 'H' ? Hof(ov.n) : 0) : (ov.k === 'D' ? Dof(ov.n) : 0);
          return undefined;
        }
      }
    };
    // #5221〜#5223 = G54 の X/Y/Z、20 番ずつで G55〜G59（#5321〜#5323）
    function wcsVar(n) {
      if (n < 5221 || n > 5323) return null;
      const k = n - 5221, g = 54 + Math.floor(k / 20), a = k % 20;
      return a <= 2 ? { g, a: 'xyz'[a] } : null;
    }
    // 工具補正メモリ C：#2001〜 H 摩耗、#2201〜 H 形状、#2401〜 D 摩耗、#2601〜 D 形状（#10001/#11001/#12001/#13001〜 も同じ）
    function ofsVar(n) {
      const T = [[2001, 'Hw'], [2201, 'H'], [2401, 'Dw'], [2601, 'D'], [10001, 'Hw'], [11001, 'H'], [12001, 'Dw'], [13001, 'D']];
      for (const [b, k] of T) { const i = n - b + 1; if (i >= 1 && i <= 99) return { k, n: i }; }
      return null;
    }
    const getVar = (n) => {
      if (n === 0) return undefined;
      if (n >= 1 && n <= 33) return L[n];
      if (n >= 100 && n <= 199) return common[n];
      if (n >= 500 && n <= 999) return keep[n];
      if (n >= 1000) return vreadSys(n);
      throw new Error(tl('#{0} は使えない変数番号です', n));
    };
    const ex = makeExpr(getVar);
    // 各行の N 番号（GOTO の飛び先）と、O 番号の行（プログラムの区切り）
    const lineN = lines.map((t) => { const m = t.replace(/\([^)]*\)/g, '').trim().toUpperCase().match(/^\/?\s*N\s*(\d+)/); return m ? +m[1] : -1; });
    const oLines = lines.map((t, k) => (/^\s*O\d+/i.test(t) ? k : -1)).filter((k) => k >= 0);
    const progRange = (li) => {
      let a = 0, b = lines.length;
      for (const k of oLines) { if (k <= li) a = k; else { b = k; break; } }
      return [a, b];
    };
    let mainLoops = [];
    const loopsNow = () => (stack.length ? stack[stack.length - 1].loops || (stack[stack.length - 1].loops = []) : mainLoops);

    // 動作の記録（あとで工具径補正をかけてから点列にする）
    const recs = [];
    let ended = false;
    let curStep = null;

    const emitMove = (rec) => { recs.push(rec); curStep.actions.push(rec.act); };

    // ---- 1 ブロックずつ実行（サブプログラムの呼び出しで行が前後する）----
    const stack = [];
    // 各ブロックに top＝メインプログラムでの行（サブプログラム・マクロの中なら、それを呼んだメインの行）を付ける
    const pushStep = steps.push.bind(steps);
    steps.push = (...a) => {
      for (const s of a) if (s && s.top === undefined) {
        s.top = stack.length ? stack[0].ret - 1 : s.line; s.chain = stack.map((f) => f.num);   // chain＝呼び出しの道すじ（O 番号）
        s.vars = { L, common, inMacro: stack.length > 0 && !!stack[stack.length - 1].macro };   // この時点のローカル・コモン変数（変数画面用）
      }
      return pushStep(...a);
    };
    let pc = mainStart, count = 0;
    const inMain = () => stack.length === 0;
    while (pc < lines.length && !ended) {
      if (++count > MAX_BLOCKS) { alarms.push({ line: pc, msg: tl('ブロック数が多すぎます（M99 の無限ループなど）') }); break; }
      const li = pc;
      pc++;
      const raw = lines[li];
      const trimmed = raw.trim();
      if (!trimmed || trimmed === '%') {
        if (trimmed === '%' && li > mainStart + 0 && li !== 0 && !opts.mdi && inMain() && steps.length) {
          // テープの終わり（%）まで来た
        }
        continue;
      }
      // 別の O 番号に入った = そのプログラムの終わりを越えた
      const oMatch = trimmed.match(/^O(\d+)/i);
      if (oMatch && li !== mainStart && !(stack.length && li === stack[stack.length - 1].start - 1)) {
        if (inMain()) { warnings.push({ line: li - 1 < 0 ? 0 : li - 1, msg: tl('プログラム終了（M30）がないまま次のプログラム（O 番号）に来ました') }); break; }
        warnings.push({ line: li, msg: tl('サブプログラムに M99 がありません') });
        const fr = stack.pop(); pc = fr.ret; if (fr.macro) L = fr.saved; continue;
      }
      if (trimmed[0] === '/' && opts.blockSkip) continue;  // ブロックスキップ

      const warn = (m) => warnings.push({ line: li, msg: m });
      const warnOnce = (k, m) => { if (!once.has(k)) { once.add(k); warn(m); } };
      // ---- カスタムマクロの文（#i=式、IF、GOTO、WHILE、END）----
      let cmt = '';
      const body = raw.replace(/\(([^)]*)\)/g, (m0, c) => { cmt += c; return ' '; }).replace(/;.*$/, '').toUpperCase().trim().replace(/^\/\s*/, '').replace(/^N\s*\d+\s*/, '');
      if (/^(#|IF\b|IF\[|GOTO|WHILE|END\s*\d|DO\s*\d)/.test(body)) {
        const mstep = { line: li, text: trimmed, actions: [], macro: true };
        const fail = (m) => { alarms.push({ line: li, msg: m }); mstep.actions.push({ type: 'alarm', msg: m }); steps.push(mstep); ended = true; };
        try {
          const assign = (str) => {   // #番号 = 式
            const r = ex.read(str, 1, false);
            const n = Math.round(r.v === undefined ? 0 : r.v);
            const eq = str.indexOf('=', r.end);
            if (eq < 0) throw new Error(tl('= がありません'));
            const v = ex.read(str, eq + 1, true).v;
            if (n >= 1 && n <= 33) { L = L.slice(); L[n] = v; }
            else if (n >= 100 && n <= 199) { common = { ...common, [n]: v }; mstep.actions.push({ type: 'setvar', n, v }); }   // 実行したときに画面（測定）へ
            else if (n >= 500 && n <= 999) keep[n] = v;
            else if (n === 3000 && opts.preview && skipN > 0) {   // 予測：G31 の結果は運転時の素材で決まるので、アラームと決めつけない
              warnings.push({ line: li, msg: tl('G31 の測定結果しだいで「MC{0} {1}」になります（ここから先は運転時に実際の素材で計算）', 3000 + Math.round(v || 0), cmt.trim()) });
              ended = true; return;
            }
            else if (n === 3000) { fail(`MC${3000 + Math.round(v || 0)} ${cmt.trim() || tl('マクロのアラーム')}`); return; }
            else if (n === 3006) { mstep.actions.push({ type: 'stop', optional: false, msg: cmt.trim() }); steps.push(mstep); return; }
            else if (wcsVar(n)) { const q = wcsVar(n); wcsOf(q.g)[q.a] = v || 0; mstep.actions.push({ type: 'setwcs', g: q.g, a: q.a, v: v || 0 }); }
            else if (ofsVar(n) && ofsT) { const q = ofsVar(n); ofsT[q.k][q.n] = v || 0; mstep.actions.push({ type: 'setofs', k: q.k, n: q.n, v: v || 0 }); }
            else throw new Error(tl('#{0} には書き込めません', n));
          };
          const jump = (n) => {   // GOTO n：同じプログラムの中の N 番号へ
            const [a, b] = progRange(li);
            for (let k = a; k < b; k++) if (lineN[k] === n) { pc = k; return; }
            throw new Error(tl('GOTO の飛び先 N{0} が見つかりません', n));
          };
          let m;
          if (body[0] === '#') assign(body);
          else if ((m = /^IF\s*\[/.exec(body))) {
            const r = ex.read(body, m[0].length - 1, false);   // [条件]
            const rest = body.slice(r.end).trim();
            let g;
            if ((g = /^GOTO\s*(.+)$/.exec(rest))) { if (r.v) jump(Math.round(ex.read(g[1], 0, true).v)); }
            else if ((g = /^THEN\s*(#.*)$/.exec(rest))) { if (r.v) assign(g[1]); }
            else throw new Error(tl('IF の後は GOTO か THEN です'));
          } else if ((m = /^GOTO\s*(.+)$/.exec(body))) jump(Math.round(ex.read(m[1], 0, true).v));
          else if ((m = /^WHILE\s*\[/.exec(body))) {
            const r = ex.read(body, m[0].length - 1, false);
            const d = /^DO\s*(\d+)/.exec(body.slice(r.end).trim());
            if (!d) throw new Error(tl('WHILE の後に DO 番号がありません'));
            const id = +d[1], loops = loopsNow();
            const k = loops.findIndex((x) => x.id === id);
            if (k >= 0) loops.splice(k);
            if (r.v) loops.push({ id, line: li });
            else {   // 条件が成り立たない：対応する END の次へ
              const [, b] = progRange(li);
              let k2 = li + 1;
              for (; k2 < b; k2++) if (new RegExp('^\\s*(N\\d+\\s*)?END\\s*' + id + '\\b', 'i').test(lines[k2].replace(/\([^)]*\)/g, ''))) break;
              if (k2 >= b) throw new Error(tl('WHILE ... DO{0} に対応する END{1} がありません', id, id));
              pc = k2 + 1;
            }
          } else if ((m = /^DO\s*(\d+)/.exec(body))) { const loops = loopsNow(); loops.push({ id: +m[1], line: li, forever: true }); }
          else if ((m = /^END\s*(\d+)/.exec(body))) {
            const id = +m[1], loops = loopsNow(), k = loops.findIndex((x) => x.id === id);
            if (k < 0) throw new Error(tl('END{0} に対応する DO{1} がありません', id, id));
            const lp = loops[k];
            if (lp.forever) pc = lp.line + 1; else { loops.splice(k); pc = lp.line; }
          }
        } catch (e) { fail(tl('PS0114 マクロの書き方が正しくありません: ') + e.message); }
        if (ended) break;
        if (mstep.actions.length && steps[steps.length - 1] !== mstep) steps.push(mstep);   // ワーク座標・補正の書き換え
        continue;
      }
      let words, leftover = '';
      if (/[#\[]/.test(body)) {
        try { words = wordsWithExpr(body, ex); }
        catch (e) { alarms.push({ line: li, msg: 'PS0114 ' + e.message }); steps.push({ line: li, text: trimmed, actions: [{ type: 'alarm', msg: 'PS0114 ' + e.message }] }); break; }
      } else ({ words, leftover } = parseLine(raw));
      if (leftover) warn(tl('解釈できない文字があります: ') + leftover);
      if (!words.length) continue;

      const step = { line: li, text: trimmed, actions: [] };
      curStep = step;
      const act = (a) => step.actions.push(a);
      let blockAlarm = false;
      const alarm = (m) => { blockAlarm = true; alarms.push({ line: li, msg: m }); act({ type: 'alarm', msg: m }); };

      const w = {}, gs = [], ms = [];
      for (const wd of words) {
        if (wd.L === 'G') gs.push(Math.round(wd.v * 10) / 10);
        else if (wd.L === 'M') ms.push(Math.round(wd.v));
        else if (wd.L === 'N' || wd.L === 'O') { /* シーケンス番号・プログラム番号 */ }
        else {
          if (w[wd.L] !== undefined) warn(tl('アドレス {0} が重複しています', wd.L));
          w[wd.L] = wd.v;
        }
      }

      const axis = (L, cur) => (w[L] === undefined ? cur : st.abs ? w[L] * st.scale : cur + w[L] * st.scale);
      const rate = () => (st.perRev ? st.feed * st.S : st.feed);
      // ワーク座標の目標へ動く（今の補正で機械座標にする）
      const moveRaw = (to, rapid, geo) => {
        const off = offNow(), from = wraw();
        if (dist(from, to) < 1e-9 && !(geo && geo.full)) return null;
        const a = { type: 'move', rapid, feed: rapid ? 0 : rate(), lin: !!opts.rapidLinear, pts: null };
        const rec = { act: a, off, a: from, b: cp(to), comp: st.comp, D: st.comp !== 40 ? Dof(st.D) : 0, line: li, kind: 'line' };
        if (geo) Object.assign(rec, geo);
        emitMove(rec);
        mpos = add(to, off);
        return a;
      };
      // プログラムの座標の目標へ動く（G68 の回転をかけてから）
      const moveW = (to, rapid, geo) => {
        if (!st.rot) return moveRaw(to, rapid, geo);
        let g = geo;
        if (geo && geo.arc) {
          if (geo.plane !== 17) { alarm(tl('座標回転中（G68）は G17 以外の円弧を使えません')); return null; }
          const c = fwd({ x: geo.ca, y: geo.cb, z: 0 });
          g = { ...geo, ca: c.x, cb: c.y, c: { x: c.x, y: c.y } };
        }
        return moveRaw(fwd(to), rapid, g);
      };
      // このブロックの目標（プログラムの座標）。極座標指令中は X = 半径、Y = 角度
      const target = (p0) => {
        const t = { x: axis('X', p0.x), y: axis('Y', p0.y), z: axis('Z', p0.z) };
        const q = st.pol;
        if (!q || (w.X === undefined && w.Y === undefined)) return t;
        if (w.X !== undefined) {
          q.r = w.X * st.scale;
          if (st.abs) { q.cx = 0; q.cy = 0; } else { q.cx = p0.x; q.cy = p0.y; }   // G90 = ワーク原点が中心、G91 = 今の位置が中心
        }
        if (w.Y !== undefined) q.a = st.abs ? w.Y : q.a + w.Y;
        const th = (q.a * Math.PI) / 180;
        t.x = q.cx + q.r * Math.cos(th); t.y = q.cy + q.r * Math.sin(th);
        return t;
      };
      // 機械座標の目標へ（G28・G53・工具交換）
      const moveM = (to) => {
        if (dist(mpos, to) < 1e-9) return;
        const a = { type: 'move', rapid: true, feed: 0, lin: !!opts.rapidLinear, pts: null };
        emitMove({ act: a, kind: 'mach', mto: cp(to), comp: 40, line: li });
        mpos = cp(to);
      };
      const checkFeed = () => {
        if (!st.tool) warnOnce('notool', tl('工具が付いていない状態で切削送りを指令しています'));
        if (rate() > 0) return true;
        alarm(st.perRev && st.feed > 0 ? tl('PS0011 毎回転送り（G95）で主軸回転数 S が 0 です') : tl('PS0011 送り速度 F が指令されていません'));
        return false;
      };
      const toolChange = () => {
        if (st.next && !tools[st.next]) { alarm(tl('工具交換できません: T{0} が工具表（マガジン）にありません', st.next)); return; }
        if (st.next === st.tool) return;                     // 同じ工具なら交換しない（工具交換マクロと同じ）
        if (st.comp !== 40) warnOnce('tccomp', tl('工具径補正中に工具交換しています（G40 で取り消してください）'));
        if (st.spin) { st.spin = 0; act({ type: 'spindle', dir: 0, S: st.S }); }
        moveM({ x: mpos.x, y: mpos.y, z: 0 });            // Z 軸を工具交換位置（機械原点）へ
        act({ type: 'toolchange', tool: st.next, from: st.tool });
        st.tool = st.next;
      };
      const runCycle = () => {
        const c = st.cyc, code = st.cycle;
        if (c.R === null || c.Z === null) { alarm(tl('固定サイクルに R点 または Z点 の指令がありません')); return; }
        if (!checkFeed()) return;
        if (st.comp !== 40) { alarm(tl('工具径補正中（G41/G42）は固定サイクルを使えません（G40 で取り消してください）')); return; }
        const p0 = wpos();
        const { x, y } = target(p0);
        // R 点・Z 点は、指令したブロックの G90/G91 で決まる（あとで G91 に変えて穴位置だけ増分にしても、深さは変わらない）
        const R = c.Rabs ? c.R : st.initZ + c.R;
        const Zb = c.Zabs ? c.Z : R + c.Z;
        if (Zb > R) { alarm(tl('固定サイクルの Z点 が R点 より上にあります')); return; }
        const at = (z) => ({ x, y, z });
        moveW({ x, y, z: p0.z }, true);   // 位置決め
        moveW(at(R), true);               // R点へ早送り
        if (code === 83 || code === 73) {
          const q = c.Q;
          if (!(q > 0)) { alarm(tl('PS0045 G{0} には切込み量 Q が必要です', code)); return; }
          let d = R;
          while (d > Zb + 1e-9) {
            const nd = Math.max(d - q, Zb);
            if (code === 83 && d < R) moveW(at(d + 1), true); // 前回深さの手前まで早送り
            moveW(at(nd), false);
            d = nd;
            if (d > Zb + 1e-9) moveW(at(code === 83 ? R : d + 0.5), true); // G83:R点へ逃げ / G73:少し戻す
          }
          moveW(at(R), true);
        } else if (code === 84 || code === 74) {
          // G84 = 右ねじ（正転で入って逆転で戻る）、G74 = 左ねじ（逆転で入って正転で戻る）
          const want = code === 84 ? 1 : -1;
          const rigid = st.rigid || !opts.needM29;   // 主軸と Z 軸を同期（主軸は NC が回すので M03/M04 は不要）
          if (rigid) {
            if (!(st.S > 0)) { alarm(tl('タップサイクルに主軸回転数 S がありません')); return; }
          } else warnOnce('float', tl('M29 がないので、主軸と同期しない従来のタップになります（伸び縮みするタップホルダが必要。パラメータ「M29 が必要」がオン）'));
          if (!rigid && st.spin !== want) {
            warn(code === 84 ? tl('G84 タッピングは主軸正転（M03）で指令してください') : tl('G74 左ねじタッピングは主軸逆転（M04）で指令してください'));
          }
          const dir = rigid ? want : (st.spin || want);
          const tapTo = (z) => { const a = moveW(at(z), false); if (a) a.tap = true; };   // タップ中は送りオーバライド無効
          if (rigid) act({ type: 'spindle', dir, S: st.S });
          tapTo(Zb);
          if (c.P) act({ type: 'dwell', t: c.P });
          act({ type: 'spindle', dir: -dir, S: st.S });
          tapTo(R);
          act({ type: 'spindle', dir: rigid ? 0 : dir, S: st.S });   // リジッドタップは戻ったら主軸停止
          if (rigid) st.spin = 0;
        } else if (code === 76) {
          // ファインボーリング：穴底で主軸の向きを合わせて止め、刃先を壁から Q だけ逃がして早送りで戻る（戻りの傷を付けない）
          const q = c.Q || 0, zr = st.retract === 98 ? st.initZ : R;
          if (!(q > 0)) warnOnce('g76q', tl('G76 に逃げ量 Q がありません（逃げずに戻るので、壁に戻りの傷が付きます）'));
          else if (q > 2) warnOnce('g76q2', tl('G76 の逃げ量 Q{0} が大きすぎます（反対側の壁に当たるおそれ。ふつうは 0.1〜0.5mm）', q));
          const side = (z) => ({ x: x + q, y, z });
          const away = (to) => { const a = moveW(to, true); if (a) a.noCut = true; };   // 刃先が壁から離れている動き
          moveW(at(Zb), false);
          if (c.P) act({ type: 'dwell', t: c.P });
          act({ type: 'spindle', dir: 0, S: st.S });
          act({ type: 'orient' });
          if (q > 0) away(side(Zb));
          away(side(zr));
          if (q > 0) away(at(zr));
          act({ type: 'spindle', dir: st.spin, S: st.S });
        } else if (code === 85 || code === 89) {
          moveW(at(Zb), false);
          if (code === 89 && c.P) act({ type: 'dwell', t: c.P });
          moveW(at(R), false);
        } else if (code === 86 || code === 87 || code === 88) {
          if (code !== 86) warnOnce('bore' + code, tl('G{0} は G86（送りで切削→主軸停止→早送りで戻る）として扱います', code));
          moveW(at(Zb), false);
          act({ type: 'spindle', dir: 0, S: st.S });
          moveW(at(R), true);
          act({ type: 'spindle', dir: st.spin, S: st.S });
        } else { // G81, G82
          moveW(at(Zb), false);
          if (code === 82 && c.P) act({ type: 'dwell', t: c.P });
          moveW(at(R), true);
        }
        if (st.retract === 98) moveW(at(st.initZ), true); // G98: イニシャル点へ復帰
      };

      // ---- G コード（モーダル設定） ----
      let motionThis = -1, nonModal = 0, cycleThis = 0, compThis = 0;
      for (const g of gs) {
        switch (g) {
          case 0: case 1: case 2: case 3: motionThis = g; break;
          case 4: case 10: case 28: case 31: case 53: nonModal = g; break;
          case 17: case 18: case 19: st.plane = g; break;
          case 20: st.scale = 25.4; break;
          case 21: st.scale = 1; break;
          case 40: compThis = 40; break;
          case 41: case 42: compThis = g; break;
          case 43: case 44: st.len = g; break;
          case 49: st.len = 0; break;
          case 54: case 55: case 56: case 57: case 58: case 59: st.wcs = g; break;
          case 80: st.cycle = 0; st.rigid = false; st.cyc = { R: null, Z: null, Q: null, P: 0 }; break;
          case 73: case 74: case 76: case 81: case 82: case 83: case 84: case 85: case 86: case 87: case 88: case 89:
            cycleThis = g; break;
          case 90: st.abs = true; break;
          case 91: st.abs = false; break;
          case 94: st.perRev = false; break;
          case 95: st.perRev = true; break;
          case 98: case 99: st.retract = g; break;
          case 65: nonModal = 65; break;
          case 15: st.pol = null; break;
          case 16:
            if (st.plane !== 17 || gs.includes(18) || gs.includes(19)) alarm(tl('極座標指令（G16）は G17（XY 平面）で使ってください'));
            else st.pol = { r: 0, a: 0, cx: 0, cy: 0 };
            break;
          case 52: case 68: nonModal = g; break;
          case 69:
            if (st.rot && st.comp !== 40) warnOnce('rotcomp', tl('工具径補正中に G68/G69 を指令しています（G40 で取り消してから使います）'));
            st.rot = null; break;
          case 50: case 64: break; // 取消し系（何もしない）
          default: alarm(tl('PS0010 G{0} は使えない G コードです', g));
        }
      }
      const g65 = nonModal === 65;   // G65 の H・D は引数（#11・#7）で、補正番号ではない
      if (!g65 && (gs.includes(43) || gs.includes(44))) {
        if (w.H === undefined) warn(tl('G{0} に H 番号がありません（H{1} のまま）', st.len, st.H));
        else {
          const h = Math.round(w.H);
          if (h < 0 || h > 99) alarm(tl('PS0030 補正番号 H{0} が範囲外です（0〜99）', h));
          else st.H = h;
        }
        if (st.tool && st.H !== st.tool) warn(tl('G43 の H{0} が主軸の工具 T{1} と違います（H{2} の工具長で補正します）', st.H, st.tool, st.H));
        else if (st.H && !(Hof(st.H) > 0)) warn(tl('H{0} の工具長補正量が 0 です（補正画面を確認）', st.H));
      } else if (!g65 && w.H !== undefined && st.len) {
        st.H = Math.round(w.H);
      }
      if (!g65 && w.D !== undefined) {
        const d = Math.round(w.D);
        if (d < 0 || d > 99) alarm(tl('PS0030 補正番号 D{0} が範囲外です（0〜99）', d));
        else st.D = d;
      }
      if (blockAlarm) { steps.push(step); ended = true; break; }

      // ---- G65 マクロ呼び出し（P 番号、L 回数、ほかは引数）----
      if (nonModal === 65) {
        if (w.P === undefined) { alarm(tl('G65 に呼び出すプログラム番号 P がありません')); steps.push(step); ended = true; break; }
        const num = Math.round(w.P), rep_ = w.L !== undefined ? Math.round(w.L) : 1;
        if (progAt[num] === undefined) { alarm(tl('PS0078 プログラム O{0} が見つかりません', String(num).padStart(4, '0'))); steps.push(step); ended = true; break; }
        if (stack.length >= 10) { alarm(tl('PS0077 マクロ・サブプログラムの呼び出しが多すぎます（10 重まで）')); steps.push(step); ended = true; break; }
        const args = new Array(34);
        for (const wd of words) {
          if (wd.L === 'G' || wd.L === 'P' || wd.L === 'L' || wd.L === 'N' || wd.L === 'O') continue;
          if (ARG[wd.L] === undefined) { warn(tl('G65 の引数 {0} は使えません', wd.L)); continue; }
          args[ARG[wd.L]] = wd.v;
        }
        step.snap = snapshot(); step.off = offNow(); step.modal = steps.length ? steps[steps.length - 1].modal : ''; step.F = st.feed; step.S = st.S;
        steps.push(step);
        if (rep_ > 0) {
          const s0 = progAt[num] + 1;
          stack.push({ ret: pc, start: s0, left: rep_, num, macro: true, saved: L, args });
          L = args.slice();
          pc = s0;
        }
        continue;
      }

      // ---- F / S / T ----
      if (w.F !== undefined) st.feed = st.perRev ? w.F : w.F * st.scale;
      const hasSpinM = ms.some((m) => m === 3 || m === 4);
      if (w.S !== undefined) {
        st.S = w.S;
        if (st.spin && !hasSpinM) act({ type: 'spindle', dir: st.spin, S: st.S });
      }
      if (w.T !== undefined) {
        st.next = Math.round(w.T);
        if (st.next && !tools[st.next]) warn(tl('T{0} は工具表（マガジン）にありません', st.next));
        else act({ type: 'tsel', tool: st.next });
      }

      // ---- 移動前に実行する M コード ----
      let callSub = null, ret = false;
      for (const m of ms) {
        switch (m) {
          case 3: case 4:
            st.spin = m === 3 ? 1 : -1;
            if (!(st.S > 0)) warn(tl('主軸回転数 S が指令されていません'));
            act({ type: 'spindle', dir: st.spin, S: st.S });
            break;
          case 6: toolChange(); break;
          case 7: case 8: st.cool = true; act({ type: 'coolant', on: true }); break;
          case 19: act({ type: 'orient' }); break;
          case 29:   // リジッドタップ：次の G84 / G74 で主軸と Z 軸を同期させる
            if (st.spin) { st.spin = 0; act({ type: 'spindle', dir: 0, S: st.S }); }
            st.rigid = true; break;
          case 98: {
            if (w.P === undefined) { alarm(tl('M98 に呼び出すプログラム番号 P がありません')); break; }
            // P の書き方: P1000 L3（3回）または P31000（上4桁=回数、下4桁=番号）
            const praw = Math.round(w.P);
            let num = praw, rep = w.L !== undefined ? Math.round(w.L) : 1;
            if (w.L === undefined && praw > 9999) { num = praw % 10000; rep = Math.floor(praw / 10000); }
            if (progAt[num] === undefined) { alarm(tl('PS0078 プログラム O{0} が見つかりません', String(num).padStart(4, '0'))); break; }
            if (stack.length >= 10) { alarm(tl('PS0077 サブプログラムの呼び出しが多すぎます（10 重まで）')); break; }
            if (rep > 0) callSub = { num, rep };
            break;
          }
          case 99: ret = true; break;
          case 0: case 1: case 2: case 5: case 9: case 30: break; // 移動後に処理
          default: warn(tl('M{0} は未対応のため無視します', m));
        }
      }
      if (blockAlarm) { steps.push(step); ended = true; break; }

      // ---- 工具径補正の切り替え ----
      if (compThis === 40) st.comp = 40;
      else if (compThis) {
        if (st.plane !== 17) { alarm(tl('工具径補正（G41/G42）は G17（XY 平面）で使ってください')); steps.push(step); ended = true; break; }
        if (!(Dof(st.D) > 0)) warn(tl('G{0} の D{1} の補正量が 0 です（補正画面を確認）', compThis, st.D));
        st.comp = compThis;
      }

      // ---- 移動 ----
      const hasXYZ = w.X !== undefined || w.Y !== undefined || w.Z !== undefined;
      if (motionThis >= 0) { st.motion = motionThis; if (!cycleThis) { st.cycle = 0; st.rigid = false; } }
      if (cycleThis) { if (!st.cycle) st.initZ = wpos().z; st.cycle = cycleThis; }

      if (nonModal === 10) {
        // G10 L2 P1〜6 X Y Z：ワーク原点オフセットの設定（G91 なら加算）。L10〜L13 P番号 R値：工具補正（H 形状・H 摩耗・D 形状・D 摩耗）
        const Lc = w.L !== undefined ? Math.round(w.L) : -1, P = w.P !== undefined ? Math.round(w.P) : -1;
        if (Lc === 2) {
          if (P < 1 || P > 6) alarm(tl('PS0032 G10 L2 の P は 1〜6（G54〜G59）です'));
          else {
            const g = 53 + P, o = wcsOf(g);
            for (const a of ['x', 'y', 'z']) {
              const v = w[a.toUpperCase()];
              if (v === undefined) continue;
              o[a] = st.abs ? v * st.scale : o[a] + v * st.scale;
              act({ type: 'setwcs', g, a, v: o[a] });
            }
          }
        } else if (Lc >= 10 && Lc <= 13) {
          const k = { 10: 'H', 11: 'Hw', 12: 'D', 13: 'Dw' }[Lc];
          if (!(P >= 1 && P <= 99)) alarm(tl('PS0032 G10 L{0} の P は 1〜99 です', Lc));
          else if (w.R === undefined) alarm(tl('G10 L{0} に補正量 R がありません', Lc));
          else if (!ofsT) warn(tl('G10 の工具補正はこの画面では使えません'));
          else { const v = st.abs ? w.R * st.scale : ofsT[k][P] + w.R * st.scale; ofsT[k][P] = v; act({ type: 'setofs', k, n: P, v }); }
        } else alarm(tl('PS0032 G10 の L{0} は未対応です（L2、L10〜L13 が使えます）', Lc < 0 ? '' : Lc));
      } else if (nonModal === 52) {
        // G52 X Y Z：ローカル座標系（ワーク座標の原点からのずれ。G52 X0 Y0 Z0 で取消し）
        if (!hasXYZ) warn(tl('G52 に X・Y・Z の指令がありません'));
        for (const a of ['x', 'y', 'z']) { const v = w[a.toUpperCase()]; if (v !== undefined) st.loc[a] = v * st.scale; }
      } else if (nonModal === 68) {
        // G68 X Y R：座標回転（X Y = 中心。省略すると今の位置。R = 角度、反時計回りが ＋。G91 なら R を足す）
        if (st.plane !== 17) alarm(tl('座標回転（G68）は G17（XY 平面）で使ってください'));
        else if (w.R === undefined) alarm(tl('G68 に回転角度 R がありません'));
        else {
          if (st.comp !== 40) warnOnce('rotcomp', tl('工具径補正中に G68/G69 を指令しています（G40 で取り消してから使います）'));
          const a0 = st.rot ? st.rot.a : 0, p = wraw();
          const given = w.X !== undefined || w.Y !== undefined, keep0 = !given && st.rot && !st.abs;
          st.rot = {
            x: w.X !== undefined ? w.X * st.scale : keep0 ? st.rot.x : p.x,
            y: w.Y !== undefined ? w.Y * st.scale : keep0 ? st.rot.y : p.y,
            a: st.abs ? w.R : a0 + w.R,
          };
        }
      } else if (nonModal === 31) {
        // G31 スキップ機能：タッチプローブが触れたら（スキップ信号）そこで止まって次のブロックへ。止まった位置は #5061〜#5063
        if (st.comp !== 40) alarm(tl('PS0035 工具径補正中（G41/G42）は G31 を使えません'));
        else if (!hasXYZ) warn(tl('G31 に移動の指令がありません'));
        else if (checkFeed()) {
          const tp = tools[st.tool];
          if (!tp || tp.type !== 'probe') warnOnce('g31tool', tl('G31：主軸の工具がタッチプローブではありません（スキップ信号が入らず終点まで動きます）'));
          const p0 = wpos(), off = offNow();
          const to = fwd(target(p0));
          const fromM = add(wraw(), off), toM = add(to, off), k = skipN++;
          const r = (opts.skipOv && opts.skipOv[k]) || (opts.probe ? opts.probe(fromM, toM, st.tool) : null) || { hit: false };
          const endM = r.hit ? cp(r.m) : toM, endW = sub(endM, off);
          const a = moveRaw(endW, false);
          if (a) a.skip = { k, from: fromM, to: toM, hit: !!r.hit };
          else act({ type: 'skipchk', skip: { k, from: fromM, to: toM, hit: !!r.hit } });
          skipW = cp(endW);
        }
      } else if (nonModal === 4) {
        const t = w.P !== undefined ? w.P / 1000 : (w.X !== undefined ? w.X : 0);
        if (t > 0) act({ type: 'dwell', t });
      } else if (nonModal === 28) {
        const p0 = wpos(), mid = cp(p0);
        const axes = ['X', 'Y', 'Z'].filter((L) => w[L] !== undefined);
        if (!axes.length) warn(tl('G28 に軸の指令がありません'));
        for (const L of axes) mid[L.toLowerCase()] = axis(L, p0[L.toLowerCase()]);
        if (st.rot) warnOnce('g28rot', tl('座標回転中（G68）の G28 です。G69 で取り消してから使ってください'));
        if (st.comp !== 40) warnOnce('g28comp', tl('工具径補正中の G28 です。補正を取り消してから使ってください'));
        moveW(mid, true);                                  // 中間点
        const tgt = cp(mpos);
        for (const L of axes) tgt[L.toLowerCase()] = 0;    // 機械原点（リファレンス点）
        moveM(tgt);
      } else if (nonModal === 53) {
        if (!st.abs) warn(tl('G53 は G90（絶対指令）で使ってください'));
        const tgt = cp(mpos);
        for (const L of ['X', 'Y', 'Z']) if (w[L] !== undefined) tgt[L.toLowerCase()] = w[L] * st.scale;
        moveM(tgt);
      } else if (st.cycle) {
        if (w.R !== undefined) { st.cyc.R = w.R * st.scale; st.cyc.Rabs = st.abs; }
        if (w.Z !== undefined) { st.cyc.Z = w.Z * st.scale; st.cyc.Zabs = st.abs; }
        if (w.Q !== undefined) st.cyc.Q = Math.abs(w.Q) * st.scale;
        if (w.P !== undefined) st.cyc.P = w.P / 1000;
        // K = 繰り返し回数（G91 で等間隔の穴。K0 は覚えるだけ）
        const kn = w.K !== undefined ? Math.max(0, Math.min(999, Math.round(w.K))) : 1;
        if (hasXYZ) for (let k = 0; k < kn && !blockAlarm; k++) runCycle();
      } else if (hasXYZ || (st.motion >= 2 && ['I', 'J', 'K', 'R'].some((k) => w[k] !== undefined))) {
        const p0 = wpos();
        const to = target(p0);
        if (st.motion === 0) moveW(to, true);
        else if (!checkFeed()) { /* アラーム済み */ }
        else if (st.motion === 1) moveW(to, false);
        else {
          const cw = st.motion === 2;
          const r = arcCenter(p0, to, w, cw, st.plane, st.scale);
          if (r.err) alarm(r.err);
          else {
            const P = PLANES[st.plane];
            const geo = { arc: true, plane: st.plane, ca: r.ca, cb: r.cb, cw, full: r.full, R: r.r };
            if (st.plane === 17) Object.assign(geo, { kind: 'arc', c: { x: r.ca, y: r.cb } });
            else if (st.comp !== 40) { alarm(tl('工具径補正中は G17 以外の円弧を使えません')); }
            if (!blockAlarm) moveW(to, false, geo);
            void P;
          }
        }
      } else if (compThis && compThis !== 40) {
        // 移動のない G41/G42：次の移動でスタートアップ
      }

      // ---- 移動後に実行する M コード ----
      for (const m of ms) {
        if (m === 5) { st.spin = 0; act({ type: 'spindle', dir: 0, S: st.S }); }
        else if (m === 9) { st.cool = false; act({ type: 'coolant', on: false }); }
        else if (m === 0 || m === 1) act({ type: 'stop', optional: m === 1 });
        else if (m === 2 || m === 30) {
          if (!inMain()) warn(tl('M{0} がサブプログラムの中にあります', m));
          act({ type: 'end', code: m }); ended = true;
        }
      }

      const g2 = (n) => 'G' + String(n).padStart(2, '0');
      step.modal = [
        g2(st.motion), 'G' + st.plane, 'G' + (st.abs ? 90 : 91), st.perRev ? 'G95' : 'G94', 'G' + st.wcs, 'G' + st.comp,
        st.len ? 'G' + st.len : 'G49', st.cycle ? 'G' + st.cycle : 'G80', 'G' + st.retract, st.scale === 1 ? 'G21' : 'G20', st.pol ? 'G16' : 'G15', st.rot ? 'G68' : 'G69',
      ].join(' ');
      step.F = st.feed;
      step.S = st.S;
      step.H = st.len ? st.H : 0;
      step.D = st.comp !== 40 ? st.D : 0;
      step.off = offNow();
      step.snap = snapshot();
      steps.push(step);
      if (blockAlarm) { ended = true; break; }

      // ---- サブプログラムの呼び出し・戻り ----
      if (callSub) {
        const s0 = progAt[callSub.num] + 1;
        stack.push({ ret: pc, start: s0, left: callSub.rep, num: callSub.num, loops: [] });
        pc = s0;
      } else if (ret) {
        if (inMain()) {
          if (!opts.mdi) warn(tl('メインプログラムの M99 です（先頭に戻る繰り返しはしません。プログラム終了として扱います）'));
          act({ type: 'end', code: 99 }); ended = true;
        } else {
          const fr = stack[stack.length - 1];
          fr.loops = [];
          if (--fr.left > 0) { pc = fr.start; if (fr.macro) L = fr.args.slice(); }
          else { stack.pop(); pc = fr.ret; if (fr.macro) L = fr.saved; }
        }
      }
    }
    if (!ended && !opts.mdi && steps.length) warnings.push({ line: steps[steps.length - 1].line, msg: tl('プログラム終了（M30）がありません') });

    function snapshot() {
      return {
        motion: st.motion, abs: st.abs, plane: st.plane, feed: st.feed, perRev: st.perRev, scale: st.scale,
        retract: st.retract, wcs: st.wcs, len: st.len, H: st.H, comp: st.comp, D: st.D,
        rot: st.rot ? { ...st.rot } : null, loc: { ...st.loc }, pol: st.pol ? { ...st.pol } : null, cycle: st.cycle,
      };
    }

    // ---- 工具径補正をかけて点列を作る ----
    applyComp(recs, start.pos, alarms, steps);
    return { steps, alarms, warnings, modal: snapshot() };
  }

  // 記録した動作に工具径補正をかけ、機械座標の点列（act.pts）を入れる
  function applyComp(recs, startPos, alarms, steps) {
    // 補正中の XY 区間か
    const isXY = (r) => r.kind === 'arc' || (r.kind === 'line' && Math.hypot(r.b.x - r.a.x, r.b.y - r.a.y) > 1e-6);
    let cur = null;          // 補正後の現在位置（ワーク座標 XY、補正中のみ）
    let compPrev = 40;
    const fail = (r, msg) => {
      alarms.push({ line: r.line, msg });
      // そのブロックで止める：このブロックの動作をアラームに置き換え、以降の動作を消す
      r.act.type = 'alarm'; r.act.msg = msg;
      const si = steps.findIndex((s) => s.actions.includes(r.act));
      if (si >= 0) {
        const s = steps[si], k = s.actions.indexOf(r.act);
        s.actions.length = k + 1;
        steps.length = si + 1;
      }
      return true;
    };
    const plain = (r) => {
      if (r.kind === 'mach') { r.act.pts = [cp(r.mto)]; return; }
      if (r.arc) {
        const res = arcPts(r.a, r.b, r.ca, r.cb, r.cw, r.plane, r.full);
        r.act.pts = res.pts.map((q) => add(q, r.off));
      } else r.act.pts = [add(r.b, r.off)];
    };
    // 次の XY 区間（補正中のまま続くもの）を探す
    const nextXY = (i) => {
      for (let j = i + 1; j < recs.length; j++) {
        const r = recs[j];
        if (r.kind === 'mach') return null;
        if (r.comp === 40) return { cancel: r };
        if (isXY(r)) return { seg: r };
      }
      return null;
    };
    for (let i = 0; i < recs.length; i++) {
      const r = recs[i];
      if (r.act.type !== 'move') break;   // アラームで切られた
      const side = r.comp === 41 ? 1 : r.comp === 42 ? -1 : 0;
      if (r.kind === 'mach') { if (compPrev !== 40) cur = null; plain(r); compPrev = 40; continue; }
      if (!side) {
        if (compPrev !== 40 && cur) {
          // キャンセル：補正位置から指令点へ直線で
          if (r.arc) { fail(r, tl('PS0034 工具径補正の取消し（G40）のブロックに円弧は使えません')); return; }
          r.act.pts = [add(r.b, r.off)];
          cur = null;
        } else plain(r);
        compPrev = 40;
        continue;
      }
      const rad = r.D;
      if (!isXY(r)) {
        // Z だけの動き：補正の位置のまま
        if (cur) r.act.pts = [add({ x: cur.x, y: cur.y, z: r.b.z }, r.off)];
        else plain(r);
        compPrev = r.comp;
        continue;
      }
      if (rad <= 0) { plain(r); cur = { x: r.b.x, y: r.b.y }; compPrev = r.comp; continue; }
      const startup = compPrev === 40 || !cur;
      if (startup && r.arc) { fail(r, tl('PS0034 工具径補正のスタートアップ（G41/G42 の最初の移動）に円弧は使えません')); return; }
      const nx = nextXY(i);
      // この区間の終点（次の区間とのつなぎ）
      let endPt, nextStartPts = null;
      const Ek = (g) => { const t = tanAt(g, true), n = left(t); return { x: g.b.x + n.x * side * rad, y: g.b.y + n.y * side * rad }; };
      const Sk = (g) => { const t = tanAt(g, false), n = left(t); return { x: g.a.x + n.x * side * rad, y: g.a.y + n.y * side * rad }; };
      if (startup) {
        // スタートアップ：次の区間の始点での法線方向にずらした点へ直線で（タイプA）
        const base = nx && nx.seg ? nx.seg : r;
        if (base === r) endPt = Ek(r);
        else {
          const s = Sk(base);
          endPt = s;
          nx.seg._start = s;
        }
        r.act.pts = [add({ x: endPt.x, y: endPt.y, z: r.b.z }, r.off)];
        cur = endPt;
        compPrev = r.comp;
        continue;
      }
      // 補正中の区間：始点は cur（前のつなぎで決まっている）
      const sp = r._start || cur;
      const prim = offPrim(r, side, rad);
      if (prim.kind === 'circle' && prim.R <= 1e-6) { fail(r, tl('PS0041 工具径補正で干渉（円弧の半径が工具半径より小さい）')); return; }
      if (nx && nx.seg) {
        const g = nx.seg, tk = tanAt(r, true), tn = tanAt(g, false);
        const cross = tk.x * tn.y - tk.y * tn.x, dot = tk.x * tn.x + tk.y * tn.y;
        const e = Ek(r), s = Sk(g);
        if (Math.hypot(e.x - s.x, e.y - s.y) < 1e-6) { endPt = e; g._start = e; }
        else if (side * cross > 1e-9 && dot > -0.9999) {
          // 内側のかど：補正後の 2 つの形の交点
          const P = r.b, cand = intersect(prim, offPrim(g, side, rad));
          if (!cand.length) { fail(r, tl('PS0033 工具径補正の交点が求まりません')); return; }
          cand.sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
          endPt = cand[0]; g._start = endPt;
        } else {
          // 外側のかど：指令点まわりの円弧でつなぐ（次の区間の頭に入れる）
          endPt = e; g._start = s;
          g._corner = { c: { x: r.b.x, y: r.b.y }, from: e, to: s, cw: side > 0, z: r.b.z };
        }
      } else {
        endPt = Ek(r);   // 次がキャンセル（または終わり）：この区間の終点の法線方向
      }
      // 点列
      const pts = [];
      if (r._corner) {
        const k = r._corner;
        const res = arcPts({ x: k.from.x, y: k.from.y, z: k.z }, { x: k.to.x, y: k.to.y, z: k.z }, k.c.x, k.c.y, k.cw, 17, false);
        for (const q of res.pts) pts.push(add(q, r.off));
      }
      if (prim.kind === 'line') {
        // 干渉チェック：補正後の向きが逆になったら削り込み
        const dx = endPt.x - sp.x, dy = endPt.y - sp.y, t = tanAt(r, false);
        if (dx * t.x + dy * t.y < -1e-4) { fail(r, tl('PS0041 工具径補正で干渉（補正すると経路が逆向きになり、削り込みます）')); return; }
        pts.push(add({ x: endPt.x, y: endPt.y, z: r.b.z }, r.off));
      } else {
        const res = arcPts({ x: sp.x, y: sp.y, z: r.a.z }, { x: endPt.x, y: endPt.y, z: r.b.z }, r.c.x, r.c.y, r.cw, 17,
          r.full && Math.hypot(sp.x - endPt.x, sp.y - endPt.y) < 1e-6);
        // 元の円弧より大きく回ったら干渉（内側のかどで逆向きに切られた）
        const orig = arcPts(r.a, r.b, r.ca, r.cb, r.cw, 17, r.full).sweep;
        if (Math.abs(res.sweep) > Math.abs(orig) + 0.2 && !r.full) { fail(r, tl('PS0041 工具径補正で干渉（円弧が短すぎて補正できません）')); return; }
        for (const q of res.pts) pts.push(add(q, r.off));
      }
      r.act.pts = pts;
      cur = endPt;
      compPrev = r.comp;
    }
    // 残り（アラームで切られた後は使われない）
    for (const r of recs) if (r.act.type === 'move' && !r.act.pts) plain(r);
    void startPos;
  }

  /** 行の中の #変数の参照を、実際の番号と値にして返す（変数画面用）。[{ ref, n, v }] */
  function varRefs(text, getVar) {
    const body = String(text).replace(/\([^)]*\)/g, ' ').replace(/;.*$/, '').toUpperCase();
    const ex = makeExpr(getVar), out = [], seen = new Set();
    for (let i = 0; i < body.length; i++) {
      if (body[i] !== '#') continue;
      try {
        const r = ex.read(body, i + 1, false), n = Math.round(r.v === undefined ? 0 : r.v);
        const ref = body.slice(i, r.end).replace(/\s+/g, '');
        if (!seen.has(ref)) { seen.add(ref); out.push({ ref, n, v: getVar(n) }); }
      } catch (e) { /* 読めない参照は飛ばす */ }
    }
    return out;
  }
  global.NC = { interpret, parseLine, rapidTime, rapidProgress, varRefs, ARG };
})(typeof window !== 'undefined' ? window : globalThis);
