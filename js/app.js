/* マシニングセンタ シミュレータ v2 - 運転制御・CNC 画面・機械操作盤 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const SPEC = MC3D.SPEC;

  // ================= 定数 =================
  const RAPID = SPEC.rapid;          // 早送り mm/min
  const ACC = SPEC.accel;            // 早送りの加速度 mm/s²
  const ATC_T = SPEC.atcTime;        // 工具交換 s
  const SPN_ACC = 6000;              // 主軸の加減速 min⁻¹/s
  const ORIENT_T = 0.4;              // 主軸オリエンテーション s
  const HND_MAX = 5000;              // ハンドル送りの上限 mm/min
  const LH = 20, PAD = 6;            // エディタの行高さ・上余白
  const AX = ['x', 'y', 'z'];
  const TYPE_LABEL = {
    flat: tl('フラットエンドミル'), ball: tl('ボールエンドミル'), drill: tl('ドリル(118°)'), spot: tl('センタードリル(90°)'),
    face: tl('フェイスミル'), tap: tl('タップ'), probe: tl('タッチプローブ'),
  };
  const PRB = SPEC.probe;            // タッチプローブ（球の先から本体の下面まで 50mm、本体 φ40）
  const DEFAULT_TOOLS = [
    { t: 1, type: 'flat', dia: 10, len: 50 },
    { t: 2, type: 'ball', dia: 6, len: 45 },
    { t: 3, type: 'drill', dia: 8, len: 80 },
    { t: 4, type: 'face', dia: 50, len: 45 },
    { t: 5, type: 'spot', dia: 10, len: 45 },
    { t: 6, type: 'flat', dia: 4, len: 35 },
    { t: 7, type: 'drill', dia: 6.8, len: 70 },
    { t: 8, type: 'tap', dia: 8, len: 60 },
    { t: 20, type: 'probe', dia: 6, len: 95 },   // タッチプローブ（ルビー球 φ6、ホルダから球の先まで 95mm）
  ];
  const DEFAULT_MODAL = { motion: 0, abs: true, plane: 17, feed: 0, perRev: false, scale: 1, retract: 98, wcs: 54, len: 0, H: 0, comp: 40, D: 0 };
  const FEED_OV = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];
  const JOG_FEEDS = [1, 2, 4, 8, 16, 32, 63, 126, 252, 500, 790, 1260, 2000, 3000];
  const SP_OV = [50, 60, 70, 80, 90, 100, 110, 120];

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 保存できない環境 */ } },
  };

  // ================= 設定・状態 =================
  const cfg0 = store.get('mcsim2.cfg', {});
  const cfg = {
    stock: Object.assign({ x: 100, y: 80, z: 30, res: 0.25, grip: 10 }, cfg0.v >= 3 ? cfg0.stock || {} : Object.assign({}, cfg0.stock || {}, { res: 0.25 })),
    view: Object.assign({ path: true, cover: true, depth: false, chips: true }, cfg0.view || {}),
    linRapid: cfg0.linRapid ?? false, needM29: cfg0.needM29 ?? false, autoG54: cfg0.autoG54 ?? true, resetCommons: cfg0.resetCommons ?? false,
    // 原点復帰が必要か：既定はアブソリュート検出器（不要）。v2 より前の保存値（既定が「必要」だった）は使わない
    needRef: cfg0.v >= 2 ? (cfg0.needRef ?? false) : false, v: 5,
  };
  const firstProbe = !(cfg0.v >= 4);   // タッチプローブを入れる前の保存データ → T20 と測定マクロを足す
  const newMacros = !(cfg0.v >= 5);    // 測定マクロが増えた（O9708）→ 一覧に無いものだけ足す
  const saveCfg = () => store.set('mcsim2.cfg', cfg);
  let tools = loadTools();
  if (firstProbe && !tools.some((t) => t.type === 'probe') && !tools.some((t) => t.t === 20)) tools.push({ t: 20, type: 'probe', dia: 6, len: 95 });
  let toolIdx = {};
  indexTools();
  const ofs = loadOfs();
  if (firstProbe) { const t = toolIdx[20]; if (t && t.type === 'probe' && !ofs.H[20]) { ofs.H[20] = SPEC.HOLDER_L + t.len; ofs.D[20] = t.dia / 2; } store.set('mcsim2.tools', tools); }
  const saveOfs = () => store.set('mcsim2.ofs', ofs);
  const macroVars = store.get('mcsim2.vars', {});   // カスタムマクロの保持型変数 #500〜#999
  const ovr = { feed: 100, rapid: 100, spindle: 100, speed: 3, single: false, skip: false, opt: false, jogFeed: 500, rapidJog: false };

  const sim = {
    mode: 'REF', run: 'reset', alarm: null, emg: false, done: false,
    ref: { x: !cfg.needRef, y: !cfg.needRef, z: !cfg.needRef },
    pos: { x: -262.47, y: -171.32, z: -118.65 },
    tool: 1, tsel: 0, spin: 0, S: 0, sAct: 0, cool: false, door: 0, doorTarget: 0,
    modal: { ...DEFAULT_MODAL }, src: 'MEM', prog: null, si: 0, ai: 0, as: null, entered: -1, curStep: null,
    time: 0, removed: 0, frameRemoved: 0, lastCut: 0, parts: 0, rel: { x: 0, y: 0, z: 0 },
    jog: null, hnd: { axis: 'x', mul: 1, q: 0 }, refMove: null, feedNow: 0, moving: false,
    alarmHist: [],
    skipW: { x: 0, y: 0, z: 0 }, skipM: null, probeT: -1e9, runOpts: null, skipOv: [],   // G31・プローブ
    lastMeas: null,                                // プローブ画面で最後に始めた測定 { k, S }
    mvars: {},                                     // コモン変数 #100〜#199（運転で実行した値。測定画面に出す）
  };

  // 電源を切る前の機械位置・主軸の工具（アブソリュート検出器なので覚えている）
  {
    const last = store.get('mcsim2.machine', null);
    if (last && last.pos && AX.every((k) => Number.isFinite(last.pos[k]))) {
      if (!cfg.needRef) sim.pos = { ...last.pos };
      if (last.tool >= 0) sim.tool = last.tool;
    }
  }
  let noAutoSave = false;   // 状態の読込・初期化でページを開き直す間は、今の位置で上書きしない
  const saveMachine = () => { if (!noAutoSave) store.set('mcsim2.machine', { pos: sim.pos, tool: sim.tool }); };
  setInterval(saveMachine, 2000);
  window.addEventListener('pagehide', saveMachine);

  function loadTools() {
    const a = store.get('mcsim2.tools', null);
    if (Array.isArray(a)) {
      const ok = a.filter((t) => t && t.t > 0 && TYPE_LABEL[t.type] && t.dia > 0 && t.len > 0);
      if (ok.length) return ok;
    }
    return DEFAULT_TOOLS.map((t) => ({ ...t }));
  }
  function indexTools() { toolIdx = {}; for (const t of tools) toolIdx[t.t] = { type: t.type, dia: t.dia, len: t.len }; }
  const toolOf = (T) => (T ? toolIdx[T] || null : null);
  const toolLen = (T) => { const t = toolOf(T); return t ? SPEC.HOLDER_L + t.len : 0; };
  function loadOfs() {
    const z = () => new Array(100).fill(0);
    const o = Object.assign({ wcs: {}, H: z(), Hw: z(), D: z(), Dw: z() }, store.get('mcsim2.ofs', {}));
    for (const k of ['H', 'Hw', 'D', 'Dw']) if (!Array.isArray(o[k]) || o[k].length !== 100) o[k] = z();
    for (let g = 54; g <= 59; g++) o.wcs[g] = Object.assign({ x: 0, y: 0, z: 0 }, o.wcs[g] || {});
    if (!store.get('mcsim2.ofs', null)) for (const t of tools) { o.H[t.t] = SPEC.HOLDER_L + t.len; o.D[t.t] = t.dia / 2; }
    return o;
  }
  const Hval = (n) => (n > 0 && n < 100 ? ofs.H[n] + ofs.Hw[n] : 0);
  const Dval = (n) => (n > 0 && n < 100 ? ofs.D[n] + ofs.Dw[n] : 0);
  const offOf = (m) => {
    const w = ofs.wcs[m.wcs] || { x: 0, y: 0, z: 0 };
    const l = m.loc || { x: 0, y: 0, z: 0 };   // G52 ローカル座標系
    return { x: w.x + l.x, y: w.y + l.y, z: w.z + l.z + (m.len === 43 ? Hval(m.H) : m.len === 44 ? -Hval(m.H) : 0) };
  };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const f3 = (v) => { if (Math.abs(v) < 0.0005) v = 0; return ((v < 0 ? '-' : '') + Math.abs(v).toFixed(3)).padStart(9, ' '); };
  const fmtTime = (s) => { const m = Math.floor(s / 60), r = s - m * 60; return String(m).padStart(2, '0') + ':' + r.toFixed(1).padStart(4, '0'); };
  const isAuto = () => sim.run === 'run' || sim.run === 'hold' || sim.run === 'stop';

  // ================= 3D =================
  const v3 = MC3D.create($('three'));
  let stock = null, S0 = { x: 0, y: 0, z: 0 }, SI = null;   // 素材・素材原点（機械座標）・取付け情報
  function placeStock() {
    if (stock) stock.dispose();
    const c = cfg.stock;
    stock = new Stock(c.x, c.y, c.z, c.res);
    // 素材の見た目（アルミ）：映り込みのある金属。加工面は明るく
    stock.mat.dispose();
    stock.mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.55, envMap: v3.envMap, envMapIntensity: 0.4 });
    stock.mesh.material = stock.mat;
    stock.depthColor = cfg.view.depth;
    SI = v3.setStock(stock.mesh, c.x, c.y, c.z, c.grip);
    S0 = { x: SPEC.XC - c.x / 2, y: SPEC.YC - c.y / 2, z: SI.top - SPEC.ZH };
    if (cfg.autoG54) setG54ToStock(false);
    v3.clearChips();
  }
  function setG54ToStock(msg) {
    ofs.wcs[54] = { x: +S0.x.toFixed(3), y: +S0.y.toFixed(3), z: +S0.z.toFixed(3) };
    saveOfs();
    renderWcs();
    if (msg) addMsg('info', tl('G54 を素材の左手前・上面に合わせました（X{0} Y{1} Z{2}）', S0.x.toFixed(3), S0.y.toFixed(3), S0.z.toFixed(3)));
  }

  // ---- 工具経路（素材の座標＝左手前上面が原点、Z 上） ----
  function rapidPos(p0, q, u, D, lin) {
    if (lin) { const k = D > 0 ? u / D : 1; return { x: p0.x + (q.x - p0.x) * k, y: p0.y + (q.y - p0.y) * k, z: p0.z + (q.z - p0.z) * k }; }
    const o = {};
    for (const a of AX) { const d = q[a] - p0[a]; o[a] = p0[a] + Math.sign(d) * Math.min(u, Math.abs(d)); }
    return o;
  }
  function buildPath(prog, start) {
    const rap = [], fed = [];
    let p = { ...start.pos }, T = start.tool, t = 0, cutLen = 0;
    let S = start.spin ? start.S : 0;
    const push = (arr, a, b, L) => arr.push(a.x - S0.x, a.y - S0.y, a.z - L - S0.z, b.x - S0.x, b.y - S0.y, b.z - L - S0.z);
    const v = RAPID / 60;
    for (const s of prog.steps) {
      for (const a of s.actions) {
        if (a.type === 'move' && a.pts) {
          const L = toolLen(T);
          if (a.rapid) {
            const q = a.pts[a.pts.length - 1];
            const D = Math.max(...AX.map((k) => Math.abs(q[k] - p[k])));
            if (a.lin) push(rap, p, q, L);
            else {
              const br = [...new Set(AX.map((k) => Math.abs(q[k] - p[k])).filter((d) => d > 1e-6))].sort((x, y) => x - y);
              let pp = p;
              for (const u of br) { const n = rapidPos(p, q, u, D, false); push(rap, pp, n, L); pp = n; }
            }
            t += NC.rapidTime(D, v, ACC);
            p = q;
          } else {
            for (const q of a.pts) {
              const d = dist(p, q);
              push(fed, p, q, L);
              cutLen += d;
              if (a.feed > 0) t += (d / a.feed) * 60;
              p = q;
            }
          }
        } else if (a.type === 'dwell') t += a.t;
        else if (a.type === 'toolchange') { t += ATC_T; T = a.tool; S = 0; }
        else if (a.type === 'spindle') { const tgt = a.dir * a.S; t += Math.abs(tgt - S) / SPN_ACC; S = tgt; }
        else if (a.type === 'orient') t += ORIENT_T;
      }
    }
    v3.setPath(rap, fed);
    return { t, cutLen };
  }

  // ================= コンパイル（解析） =================
  function ncOpts(mdi) {
    return {
      tools: toolIdx, wcs: JSON.parse(JSON.stringify(ofs.wcs)), H: Hval, D: Dval, blockSkip: ovr.skip, rapidLinear: cfg.linRapid, needM29: cfg.needM29, mdi, mainLines,
      ofs: { H: ofs.H.slice(), Hw: ofs.Hw.slice(), D: ofs.D.slice(), Dw: ofs.Dw.slice() },
      vars: Object.assign({}, macroVars),   // #500〜#999（保持型）。予測では写しを使う
      commons: { ...sim.mvars },            // #100〜#199（今の値から始める）
      probe: (a, b, T) => probeContact(a, b, T),   // G31 の予測（今の素材の形で、どこで触れるか）
      start: { pos: { ...sim.pos }, tool: sim.tool, spin: sim.spin, S: sim.S, cool: sim.cool, modal: { ...sim.modal }, skip: { ...sim.skipW } },
    };
  }
  let preview = null;
  function compilePreview() {
    clearTimeout(compileTimer); compileTimer = 0;
    commitEditor();
    preview = NC.interpret(buildSrc(), Object.assign(ncOpts(false), { preview: true }));
    const est = buildPath(preview, ncOpts(false).start);
    marks = new Map();
    for (const w of preview.warnings) if (w.line < mainLines) marks.set(w.line, 'warn');
    for (const a of preview.alarms) if (a.line < mainLines) marks.set(a.line, 'alarm');
    renderGutter();
    showParseMsgs();
    $('progInfo').textContent = tl('{0} ブロック ・ 予測 {1} ・ 切削 {2} m', preview.steps.length, fmtTime(est.t), (est.cutLen / 1000).toFixed(2));
  }

  // ================= アラーム・状態 =================
  function setRun(r) {
    sim.run = r;
    document.body.dataset.state = sim.emg ? 'emg' : sim.alarm ? 'alarm' : r;
    ta.readOnly = !(sim.mode === 'EDIT' && !isAuto());
    for (const id of ['progSel', 'btnNewProg', 'btnCopyProg', 'btnDelProg']) $(id).disabled = isAuto();   // 運転中はプログラムを選び替えない
    $('editHint').hidden = sim.mode === 'EDIT';
  }
  function raise(msg, opt = {}) {
    sim.alarm = msg;
    sim.jog = null; sim.refMove = null; sim.hnd.q = 0;
    if (opt.stopSpindle) { sim.spin = 0; }
    if (sim.run === 'run') sim.run = 'hold';
    setRun(sim.run);
    const ln = sim.src === 'MEM' ? curLine() : -1;
    addMsg('alarm', tl('アラーム: ') + msg, ln);
    sim.alarmHist.unshift({ t: new Date(), msg });
    if (sim.alarmHist.length > 30) sim.alarmHist.pop();
    const b = $('alarmBanner');
    b.textContent = '⚠ ' + msg;
    b.hidden = false;
    renderAlarms();
  }
  const curLine = () => (sim.curStep ? sim.curStep.line : -1);

  function programEnd(code) {
    const wasMem = sim.src === 'MEM';
    if (wasMem || code === 30 || code === 2) { sim.spin = 0; sim.cool = false; }   // MDI の終わりでは主軸・クーラントはそのまま
    sim.curStep = null; sim.si = 0; sim.ai = 0; sim.as = null; sim.entered = -1;
    setRun('reset');
    sim.done = true;
    if (wasMem && code !== undefined) {
      sim.parts++;
      sim.modal = { ...DEFAULT_MODAL };
      addMsg('ok', tl('プログラム終了（M{0}）　サイクルタイム {1}　除去体積 {2} cm³', code, fmtTime(sim.time), (sim.removed / 1000).toFixed(1)));
    } else if (wasMem) addMsg('warn', tl('プログラムの最後に到達しました（M30 がありません）'));
    else addMsg('info', tl('MDI の実行が終わりました'));
    compilePreview();
  }

  // ================= 運転（自動） =================
  function currentAction() {
    const steps = sim.prog.steps;
    for (;;) {
      if (sim.si >= steps.length) { programEnd(); return null; }
      const s = steps[sim.si];
      if (sim.entered !== sim.si) { sim.entered = sim.si; sim.curStep = s; }
      if (sim.ai < s.actions.length) return s.actions[sim.ai];
      if (s.snap) sim.modal = { ...s.snap };
      sim.si++; sim.ai = 0; sim.as = null;
      if (ovr.single && s.actions.length && !s.macro) { setRun('stop'); return null; }
    }
  }
  function nextAct() { sim.ai++; sim.as = null; }
  function timed(T, budget) {
    if (!sim.as) sim.as = { left: T, T };
    const use = Math.min(budget, sim.as.left);
    sim.as.left -= use;
    sim.time += use;
    if (sim.as.left <= 1e-9) nextAct();
    return budget - use;
  }
  function execToolChange(a, budget) {
    if (!sim.as) {
      if (!toolOf(a.tool) && a.tool) { raise(tl('工具交換できません: T{0} がマガジンにありません', a.tool)); return 0; }
      sim.as = { left: ATC_T + ORIENT_T, T: ATC_T + ORIENT_T, tc: true };
    }
    const use = Math.min(budget, sim.as.left);
    sim.as.left -= use;
    sim.time += use;
    if (sim.as.left <= 1e-9) {
      sim.tool = a.tool;
      addMsg('info', tl('工具交換: ') + toolName(a.tool), curLine());
      nextAct();
    }
    return budget - use;
  }
  function execRapid(a, budget) {
    const q = a.pts[a.pts.length - 1];
    if (!sim.as || sim.as.ov !== ovr.rapid) {
      const p0 = { ...sim.pos };
      const D = Math.max(...AX.map((k) => Math.abs(q[k] - p0[k])));
      const v = (RAPID / 60) * ovr.rapid / 100;
      sim.as = { p0, D, v, T: NC.rapidTime(D, v, ACC), t: 0, ov: ovr.rapid };
    }
    const s = sim.as;
    if (s.D < 1e-9) { nextAct(); return budget; }
    const use = Math.min(budget, s.T - s.t);
    const u0 = NC.rapidProgress(s.t, s.D, s.v, ACC), u1 = NC.rapidProgress(s.t + use, s.D, s.v, ACC);
    const n = Math.max(1, Math.ceil((u1 - u0) / 3));
    for (let k = 1; k <= n; k++) {
      const u = NC.rapidProgress(s.t + (use * k) / n, s.D, s.v, ACC);
      if (!moveTo(rapidPos(s.p0, q, u, s.D, a.lin), true, a)) return 0;
    }
    s.t += use;
    sim.time += use;
    sim.feedNow = s.v * 60;
    if (s.t >= s.T - 1e-9) { if (!moveTo({ ...q }, true, a)) return 0; nextAct(); }
    return budget - use;
  }
  function execFeed(a, budget) {
    if (!sim.as) {
      if (a.skip && !checkSkip(a)) return budget;   // G31 の結果が予測と違った → 解析し直した新しい動作でやり直す
      sim.as = { k: 0 };
    }
    const rate = Math.min(20000, (a.feed * (a.tap ? 100 : ovr.feed)) / 100);   // タップ中は送りオーバライド無効
    sim.feedNow = rate;
    if (rate <= 0) {
      if (a.feed <= 0) raise(tl('PS0011 送り速度が 0 です'));
      return 0; // 送りオーバライド 0% → 止まったまま
    }
    const v = rate / 60;
    while (budget > 0 && sim.run === 'run') {
      const q = a.pts[sim.as.k];
      const d = dist(sim.pos, q);
      const can = v * budget;
      if (can >= d) {
        if (!moveTo({ ...q }, false)) return 0;
        const t = d / v;
        budget -= t; sim.time += t;
        sim.as.k++;
        if (sim.as.k >= a.pts.length) { if (a.skip) skipDone(a); nextAct(); return budget; }
      } else {
        const k = can / d, p = sim.pos;
        if (!moveTo({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, z: p.z + (q.z - p.z) * k }, false)) return 0;
        sim.time += budget;
        budget = 0;
      }
    }
    return budget;
  }
  function exec(a, budget) {
    switch (a.type) {
      case 'move': return a.rapid ? execRapid(a, budget) : execFeed(a, budget);
      case 'dwell': return timed(a.t, budget);
      case 'toolchange': return execToolChange(a, budget);
      case 'spindle': {
        if (!sim.as) {
          if (a.dir && sim.door > 0.05) { raise(tl('EX1001 扉が開いているため主軸を回せません')); return 0; }
          if (a.dir && isProbe(sim.tool)) { raise(tl('SIM タッチプローブを付けたまま主軸を回そうとしました（プローブに M03/M04 は使えません）')); return 0; }
          sim.spin = a.dir; sim.S = a.S;
          const tgt = a.dir * a.S * ovr.spindle / 100;
          const T = Math.abs(tgt - sim.sAct) / SPN_ACC;            // 主軸速度到達まで待つ
          sim.as = { left: T, T, from: sim.sAct, to: tgt };
        }
        const s = sim.as, use = Math.min(budget, s.left);
        s.left -= use; sim.time += use;
        sim.sAct = s.to + (s.from - s.to) * (s.T > 0 ? s.left / s.T : 0);
        if (s.left <= 1e-9) { sim.sAct = s.to; nextAct(); }
        return budget - use;
      }
      case 'coolant': sim.cool = a.on; nextAct(); return budget;
      case 'setwcs':
        ofs.wcs[a.g][a.a] = +a.v.toFixed(4); saveOfs(); renderWcs();
        addMsg('info', tl('ワーク座標 G{0} の {1} を {2} にしました', a.g, a.a.toUpperCase(), a.v.toFixed(3)), curLine());
        nextAct(); return budget;
      case 'setofs': ofs[a.k][a.n] = +a.v.toFixed(4); saveOfs(); renderOfs(); nextAct(); return budget;
      case 'setvar': sim.mvars[a.n] = a.v; nextAct(); return budget;
      case 'skipchk': sim.skipOv[a.skip.k] = a.skip.hit ? { hit: true, m: { ...sim.pos } } : { hit: false }; nextAct(); return budget;
      case 'tsel': sim.tsel = a.tool; nextAct(); return budget;
      case 'orient': return timed(ORIENT_T, budget);
      case 'stop':
        nextAct();
        if (!a.optional || ovr.opt) {
          setRun('stop');
          addMsg('info', a.msg ? tl('メッセージ（#3006）: {0} — サイクルスタートで再開', a.msg) : a.optional ? tl('オプショナルストップ（M01）— サイクルスタートで再開') : tl('プログラムストップ（M00）— サイクルスタートで再開'), curLine());
          return 0;
        }
        return budget;
      case 'end': nextAct(); programEnd(a.code); return 0;
      case 'alarm': raise(a.msg); return 0;
      default: nextAct(); return budget;
    }
  }
  function advance(dt) {
    let budget = ovr.speed === 0 ? Infinity : dt * ovr.speed;
    const t0 = performance.now();
    while (budget > 1e-12 && sim.run === 'run') {
      if (performance.now() - t0 > 28) break;
      const a = currentAction();
      if (!a) break;
      budget = exec(a, budget);
    }
  }

  // ================= 移動と干渉 =================
  const LIM = SPEC.travel;
  const refAll = () => sim.ref.x && sim.ref.y && sim.ref.z;
  /** 機械座標 q へ動かす（ソフトリミット・切削・衝突を確かめる）。止まったら false */
  function moveTo(q, rapid, opt) {
    // ストロークの確認
    for (const a of AX) {
      const [lo, hi] = LIM[a];
      const soft = refAll() || sim.ref[a];
      const lo2 = soft ? lo : lo - 8, hi2 = soft ? hi : hi + 8;
      if (q[a] > hi2 + 1e-6 || q[a] < lo2 - 1e-6) {
        const plus = q[a] > hi2;
        const t = { ...q }; t[a] = plus ? hi2 : lo2;
        if (!moveTo(t, rapid, opt)) return false;
        const code = soft ? (plus ? 'OT0500' : 'OT0501') : (plus ? 'OT0506' : 'OT0507');
        raise(`${code} ${plus ? '+' : '-'}${a.toUpperCase()} ${soft ? tl('オーバトラベル（ソフト）') : tl('オーバトラベル（ハード）')}`);
        return false;
      }
    }
    const p = sim.pos;
    const tool = toolOf(sim.tool);
    if (tool && tool.type === 'probe') return moveProbe(p, q, opt, tool);
    const L = tool ? SPEC.HOLDER_L + tool.len : 0;
    const tipZ = (g) => g.z - L - S0.z;   // 素材の座標での刃先の高さ（上面 = 0）
    if (stock && SI && !(opt && opt.noCut) && Math.min(tipZ(p), tipZ(q)) < 0.5) {   // noCut = G76 の逃げ（刃先が壁から離れている）
      const r = tool ? tool.dia / 2 : 90;
      const d = dist(p, q);
      const step = Math.min(stock.cell * 0.7, Math.max(r * 0.4, 0.05));
      const n = Math.max(1, Math.ceil(d / step));
      const sx = cfg.stock.x, sy = cfg.stock.y;
      const jawZ = SI.jawTop - SI.top, floorZ = SI.floorZ - SI.top, tableZ = SPEC.TT - SI.top;
      const jx0 = sx / 2 - SI.jw, jx1 = sx / 2 + SI.jw;
      const circRect = (cx, cy, rr, x0, x1, y0, y1) => {
        const nx = Math.max(x0, Math.min(cx, x1)), ny = Math.max(y0, Math.min(cy, y1));
        return (cx - nx) ** 2 + (cy - ny) ** 2 < rr * rr - 1e-6;
      };
      const hitJaw = (cx, cy, rr) => circRect(cx, cy, rr, jx0, jx1, -SI.JT, 0) || circRect(cx, cy, rr, jx0, jx1, sy, sy + SI.JT);
      const cutTool = tool ? { type: tool.type === 'tap' ? 'drill' : tool.type, dia: tool.dia } : null;
      const hr = tool ? Math.max(12, Math.min(20, r + 9)) : 0;
      let rem = 0, side = 0;
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const c = { x: p.x + (q.x - p.x) * k - S0.x, y: p.y + (q.y - p.y) * k - S0.y, z: p.z + (q.z - p.z) * k - L - S0.z };
        const stop = (msg) => { sim.pos = { x: c.x + S0.x, y: c.y + S0.y, z: c.z + L + S0.z }; raise('SIM ' + msg, { stopSpindle: true }); return false; };
        if (tool) {
          const rr = stock.cut(c.x, c.y, c.z, cutTool);
          if (rr > 0) { rem += rr; if (Math.hypot(q.x - p.x, q.y - p.y) > 1e-6) side += rr; }
          if (c.z + tool.len < 0 && stock.maxHeightIn(c.x, c.y, hr) > c.z + tool.len) return stop(tl('ホルダが材料に衝突しました（工具の突出しが足りません）'));
          if (c.z < jawZ && hitJaw(c.x, c.y, r)) return stop(tl('工具がバイスの口金に衝突しました'));
          if (c.z + tool.len < jawZ && hitJaw(c.x, c.y, hr)) return stop(tl('ホルダがバイスの口金に衝突しました'));
          if (c.z < floorZ && circRect(c.x, c.y, r, sx / 2 - SI.jw - 20, sx / 2 + SI.jw + 20, SI.by0 - SI.y0, SI.by1 - SI.y0)) return stop(tl('工具がバイスの本体に衝突しました'));
          if (c.z < tableZ && circRect(c.x, c.y, r, sx / 2 - SPEC.table.w / 2, sx / 2 + SPEC.table.w / 2, sy / 2 - SPEC.table.d / 2, sy / 2 + SPEC.table.d / 2)) return stop(tl('工具がテーブルに衝突しました'));
        } else {
          if (stock.maxHeightIn(c.x, c.y, 70) > c.z) return stop(tl('工具の付いていない主軸が材料に衝突しました（T□ M06 を確認）'));
          if (c.z < jawZ && hitJaw(c.x, c.y, 90)) return stop(tl('主軸がバイスの口金に衝突しました'));
        }
      }
      sim.removed += rem;
      sim.frameRemoved += rem;
      if (rem > 0.01) {
        sim.lastCut = performance.now();
        const at = { ...q };
        if (rapid) { sim.pos = at; raise(tl('SIM 早送り（G00）のまま材料に切り込みました'), { stopSpindle: true }); return false; }
        if (Math.abs(sim.sAct) < 1) { sim.pos = at; raise(tl('SIM 主軸が止まったまま材料に切り込みました（M03 を確認）'), { stopSpindle: true }); return false; }
        if (sim.sAct < 0 && tool.type !== 'tap') { sim.pos = at; raise(tl('SIM 主軸逆転（M04）のまま削りました（右刃の工具です）'), { stopSpindle: true }); return false; }
        if ((tool.type === 'drill' || tool.type === 'tap') && side > 0.5) { sim.pos = at; raise(tl('SIM ドリル・タップで横方向に削りました（工具折損）'), { stopSpindle: true }); return false; }
      }
    }
    sim.pos = { ...q };
    return true;
  }

  // ================= タッチプローブ =================
  const isProbe = (T) => { const t = toolOf(T); return !!t && t.type === 'probe'; };
  const sphBox = (cx, cy, cz, r, x0, x1, y0, y1, z0, z1) => {
    const nx = Math.max(x0, Math.min(cx, x1)) - cx, ny = Math.max(y0, Math.min(cy, y1)) - cy, nz = Math.max(z0, Math.min(cz, z1)) - cz;
    return nx * nx + ny * ny + nz * nz < r * r;
  };
  /** プローブ（工具 T）のゲージ位置が g のとき、球が材料・バイス・テーブルに食い込むか（extra = 半径に足す余裕） */
  function ballHit(g, T, extra = 0) {
    if (!stock || !SI) return false;
    const t = toolOf(T), r = t.dia / 2 + extra;
    const cx = g.x - S0.x, cy = g.y - S0.y, cz = g.z - (SPEC.HOLDER_L + t.len) + t.dia / 2 - S0.z;
    if (stock.ballHits(cx, cy, cz, r)) return true;
    const sx = cfg.stock.x, sy = cfg.stock.y;
    const jawZ = SI.jawTop - SI.top, floorZ = SI.floorZ - SI.top, tableZ = SPEC.TT - SI.top;
    if (cz - r > jawZ) return false;
    const jx0 = sx / 2 - SI.jw, jx1 = sx / 2 + SI.jw;
    return sphBox(cx, cy, cz, r, jx0, jx1, -SI.JT, 0, tableZ, jawZ) || sphBox(cx, cy, cz, r, jx0, jx1, sy, sy + SI.JT, tableZ, jawZ)
      || sphBox(cx, cy, cz, r, jx0 - 20, jx1 + 20, SI.by0 - SI.y0, SI.by1 - SI.y0, tableZ, floorZ)
      || sphBox(cx, cy, cz, r, sx / 2 - SPEC.table.w / 2, sx / 2 + SPEC.table.w / 2, sy / 2 - SPEC.table.d / 2, sy / 2 + SPEC.table.d / 2, tableZ - 100, tableZ);
  }
  /** a → b（機械座標のゲージ位置）へ動いたとき、プローブの球が最初に触れる位置。{ hit, m } */
  function probeContact(a, b, T) {
    if (!isProbe(T) || !stock) return { hit: false };
    const r = toolOf(T).dia / 2, d = dist(a, b);
    const at = (k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });
    if (ballHit(a, T)) return { hit: true, m: { ...a } };
    const n = Math.max(1, Math.ceil(d / Math.min(0.2, r * 0.3)));
    for (let i = 1; i <= n; i++) {
      if (!ballHit(at(i / n), T)) continue;
      let lo = (i - 1) / n, hi = i / n;
      for (let it = 0; it < 60 && (hi - lo) * d > 1e-7; it++) { const mid = (lo + hi) / 2; if (ballHit(at(mid), T)) hi = mid; else lo = mid; }
      return { hit: true, m: at(lo) };
    }
    return { hit: false };
  }
  function touchProbe(m) { sim.probeT = sim.clock || performance.now(); sim.skipM = { ...m }; }
  /** プローブを付けての移動：触れたら止まる（手動）／アラーム（G31 以外の自動運転）。本体の衝突も見る */
  function moveProbe(p, q, opt, tool) {
    const c = probeContact(p, q, sim.tool);
    const end = c.hit ? c.m : q;
    if (stock && SI) {
      const L = SPEC.HOLDER_L + tool.len, sty = Math.min(PRB.stylus, tool.len - 10), R = PRB.bodyR;
      const jawZ = SI.jawTop - SI.top, sx = cfg.stock.x, sy = cfg.stock.y;
      const d = dist(p, end), n = Math.max(1, Math.ceil(d / 0.5));
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const g = { x: p.x + (end.x - p.x) * k, y: p.y + (end.y - p.y) * k, z: p.z + (end.z - p.z) * k };
        const cx = g.x - S0.x, cy = g.y - S0.y, bz = g.z - L - S0.z + sty;   // 本体の下面の高さ（素材の上面 = 0）
        if (bz > 0.5 && bz > jawZ) continue;
        const hitStock = stock.maxHeightIn(cx, cy, R) > bz;
        const hitJaw = bz < jawZ && ['front', 'back'].some((w) => {
          const y0 = w === 'front' ? -SI.JT : sy, y1 = w === 'front' ? 0 : sy + SI.JT;
          const nx = Math.max(sx / 2 - SI.jw, Math.min(cx, sx / 2 + SI.jw)), ny = Math.max(y0, Math.min(cy, y1));
          return (cx - nx) ** 2 + (cy - ny) ** 2 < R * R;
        });
        if (hitStock || hitJaw) {
          sim.pos = g;
          raise(hitStock ? tl('SIM プローブの本体が材料に衝突しました（下げすぎ。スタイラスの長さは {0}mm）', sty) : tl('SIM プローブの本体がバイスの口金に衝突しました'));
          return false;
        }
      }
    }
    if (!c.hit) { sim.pos = { ...q }; return true; }
    sim.pos = { ...c.m };
    touchProbe(c.m);
    if (opt && opt.manual) {
      sim.jog = null; sim.hnd.q = 0; sim.refMove = null;
      addMsgOnce('ptouch', 'info', tl('プローブが接触しました — 軸を止めました（機械座標 X{0} Y{1} Z{2}）', c.m.x.toFixed(3), c.m.y.toFixed(3), c.m.z.toFixed(3)));
      return false;
    }
    raise(tl('SIM G31 以外の移動でプローブが当たりました（スタイラス破損のおそれ。当てる移動は G31 か測定マクロで）'));
    return false;
  }
  // ---- G31（スキップ）：実行の始めに、今の素材で本当に触れる位置を確かめる ----
  function checkSkip(a) {
    const sk = a.skip, r = probeContact(sim.pos, sk.to, sim.tool);
    const act = r.hit ? { hit: true, m: { ...r.m } } : { hit: false };
    sim.skipOv[sk.k] = act;
    const end = a.pts[a.pts.length - 1];
    if (act.hit === sk.hit && (!act.hit || dist(act.m, end) < 1e-5)) return true;
    // 予測（運転開始時の素材の形）と違う：同じ条件で、ここまでの G31 の結果を入れて解析し直す
    const R = sim.runOpts;
    const o = { ...R.o, vars: { ...R.o.vars }, skipOv: sim.skipOv.slice() };
    const np = NC.interpret(R.src, o);
    const s = np.steps[sim.si], na = s && s.actions[sim.ai];
    if (!s || s.line !== sim.curStep.line || !na || !na.skip) { raise(tl('SIM G31 の結果でプログラムを計算し直せませんでした')); return false; }
    sim.prog = np; sim.curStep = s; sim.entered = sim.si; sim.as = null;
    Object.assign(macroVars, o.vars); store.set('mcsim2.vars', macroVars);
    if (sim.src === 'MEM') buildPath(np, R.o.start);
    return false;
  }
  function skipDone(a) {
    const m = sim.curStep && sim.curStep.snap ? sim.curStep.snap : sim.modal, off = offOf(m);
    sim.skipW = { x: sim.pos.x - off.x, y: sim.pos.y - off.y, z: sim.pos.z - off.z };
    if (a.skip.hit) touchProbe(sim.pos);
  }

  // ================= 手動（ジョグ・ハンドル・原点復帰） =================
  function manual(dt) {
    sim.moving = false;
    if (sim.alarm || sim.emg || isAuto() && sim.run === 'run') return;
    if (sim.refMove) {
      const a = sim.refMove, d = -sim.pos[a];
      const v = (RAPID / 60) * ovr.rapid / 100;
      const slow = Math.abs(d) < 8 ? Math.min(v, 1500 / 60) : v;   // 減速ドグを踏んだあとはゆっくり
      const step = Math.min(Math.abs(d), slow * dt);
      const q = { ...sim.pos }; q[a] += Math.sign(d) * step;
      if (Math.abs(d) < 1e-4) q[a] = 0;
      sim.feedNow = slow * 60; sim.moving = true;
      if (!moveTo(q, true, { manual: true })) return;
      if (Math.abs(sim.pos[a]) < 1e-4) {
        sim.pos[a] = 0; sim.ref[a] = true; sim.refMove = null;
        addMsg('ok', tl('{0} 軸 原点復帰 完了', a.toUpperCase()));
        if (refAll()) { addMsg('ok', tl('全軸の原点復帰が終わりました')); compilePreview(); }
      }
      return;
    }
    if (sim.jog && sim.mode === 'JOG') {
      const { axis, dir } = sim.jog;
      const rate = ovr.rapidJog ? (RAPID * ovr.rapid) / 100 : ovr.jogFeed;
      const q = { ...sim.pos }; q[axis] += dir * (rate / 60) * dt;
      sim.feedNow = rate; sim.moving = true;
      moveTo(q, ovr.rapidJog, { manual: true });
      return;
    }
    if (sim.mode === 'HND' && Math.abs(sim.hnd.q) > 1e-6) {
      const a = sim.hnd.axis, mx = (HND_MAX / 60) * dt;
      const d = Math.sign(sim.hnd.q) * Math.min(Math.abs(sim.hnd.q), mx);
      sim.hnd.q -= d;
      const q = { ...sim.pos }; q[a] += d;
      sim.feedNow = HND_MAX; sim.moving = true;
      if (!moveTo(q, false, { manual: true })) sim.hnd.q = 0;
    }
  }

  // ================= 操作 =================
  function cycleStart() {
    if (sim.emg) { addMsg('warn', tl('非常停止中です')); return; }
    if (sim.alarm) { addMsg('warn', tl('アラーム中です。原因を直して［RESET］を押してください')); return; }
    if (sim.run === 'run') return;
    if (sim.mode !== 'MEM' && sim.mode !== 'MDI') { addMsg('warn', tl('サイクルスタートはモード［メモリ］か［MDI］で押します')); return; }
    if (sim.door > 0.05 || sim.doorTarget > 0) { raise(tl('EX1001 扉が開いています（扉を閉めてからサイクルスタート）')); return; }
    if (sim.run === 'hold' || sim.run === 'stop') {
      if (sim.as && sim.curStep && sim.curStep.actions[sim.ai] && sim.curStep.actions[sim.ai].rapid) sim.as = null;   // 手動で動かした後も正しく再開
      setRun('run');
      return;
    }
    if (!refAll()) { raise(tl('PS0224 原点復帰が完了していません（モード［原点復帰］で +Z → +X → +Y）')); return; }
    const mdi = sim.mode === 'MDI';
    let src;
    if (mdi) {   // MDI ＋ 一覧のプログラム（サブプログラム・マクロ用）。行の対応は MDI の行数だけずらす
      const m = $('mdi').value, n = m.split('\n').length, lib = libSrc(null);
      src = m + '\n' + lib;
      sim.runLib = { base: n, map: libMap.map((x) => ({ ...x, start: x.start + n, end: x.end + n })) };
    } else {
      src = buildSrc();
      sim.runLib = { base: mainLines, map: libMap.map((x) => ({ ...x })) };
    }
    if (!src.trim()) { addMsg('warn', mdi ? tl('MDI に入力がありません') : tl('プログラムが空です')); return; }
    const o = ncOpts(mdi);
    sim.runOpts = { src, o: { ...o, vars: { ...o.vars }, commons: { ...o.commons } } };   // G31 の結果が予測と違ったとき、同じ条件で解析し直すため
    sim.skipOv = [];
    sim.prog = NC.interpret(src, o);
    Object.assign(macroVars, o.vars); store.set('mcsim2.vars', macroVars);   // 保持型変数は運転の始めに反映（先読みで計算するため）
    if (!mdi) buildPath(sim.prog, ncOpts(false).start);
    if (!sim.prog.steps.length) { addMsg('warn', tl('実行するブロックがありません')); return; }
    sim.src = mdi ? 'MDI' : 'MEM';
    sim.si = 0; sim.ai = 0; sim.as = null; sim.entered = -1; sim.curStep = null;
    sim.time = 0; sim.removed = 0; sim.done = false;
    addMsg('info', mdi ? tl('MDI 運転開始') : tl('メモリ運転開始 {0}', progLabel()));
    setRun('run');
  }
  function feedHold() { if (sim.run === 'run') { setRun('hold'); } }
  function reset() {
    if (cfg.resetCommons && Object.keys(sim.mvars).length) { sim.mvars = {}; addMsg('info', tl('RESET で #100〜#199 を空にしました（パラメータ）')); }
    if (sim.curStep && sim.as && sim.as.tc) {   // ATC の途中：交換を最後まで済ませた扱い
      const a = sim.curStep.actions[sim.ai];
      if (a && a.type === 'toolchange') sim.tool = a.tool;
    }
    sim.alarm = null;
    sim.jog = null; sim.refMove = null; sim.hnd.q = 0;
    sim.spin = 0; sim.cool = false;
    sim.curStep = null; sim.si = 0; sim.ai = 0; sim.as = null; sim.entered = -1;
    sim.modal = { ...DEFAULT_MODAL };
    if (sim.emg) { sim.alarm = tl('EMG 非常停止中'); }
    $('alarmBanner').hidden = !sim.alarm;
    setRun('reset');
    renderAlarms();
    compilePreview();
  }
  function setMode(m) {
    if (sim.run === 'run' && m !== sim.mode) { setRun('hold'); addMsg('info', tl('モードを切り替えたのでフィードホールドしました')); }
    sim.mode = m;
    sim.jog = null;
    document.querySelectorAll('#modeSel button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    $('mdiBox').hidden = m !== 'MDI';
    document.body.dataset.mode = m;
    setRun(sim.run);
  }
  function emergency() {
    sim.emg = !sim.emg;
    $('btnEmg').classList.toggle('on', sim.emg);
    if (sim.emg) {
      sim.spin = 0; sim.cool = false; sim.jog = null; sim.refMove = null; sim.hnd.q = 0;
      if (isAuto()) sim.run = 'reset';
      sim.curStep = null; sim.si = 0; sim.ai = 0; sim.as = null;
      raise(tl('EMG 非常停止'));
      setRun('reset');
    } else addMsg('info', tl('非常停止を解除しました。［RESET］を押してください'));
  }
  function door() {
    if (sim.doorTarget === 0) {
      if (sim.run === 'run' || Math.abs(sim.sAct) > 0.5) { addMsg('warn', tl('運転中・主軸回転中は扉がロックされています（フィードホールドして主軸を止めると開きます）')); return; }
      sim.doorTarget = 1;
    } else sim.doorTarget = 0;
  }
  function manualSpindle(dir) {
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('自動運転中は手動で主軸を操作できません（RESET してから）')); return; }
    if (!['JOG', 'HND', 'REF'].includes(sim.mode)) { addMsg('warn', tl('手動の主軸操作はモード［ジョグ］［ハンドル］で行います')); return; }
    if (dir && sim.doorTarget > 0) { addMsg('warn', tl('扉を閉めてください')); return; }
    if (dir && !sim.tool) { addMsg('warn', tl('主軸に工具が付いていません')); }
    if (dir && isProbe(sim.tool)) { addMsg('warn', tl('タッチプローブが付いているので主軸は回せません')); return; }
    sim.spin = dir;
    if (dir && !sim.S) sim.S = 500;
  }
  function manualCoolant(on) {
    if (on && sim.doorTarget > 0) { addMsg('warn', tl('扉を閉めてください')); return; }
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('自動運転中は手動でクーラントを操作できません')); return; }
    sim.cool = on;
  }

  // ================= エディタ =================
  const ta = $('code');
  const gutter = $('gutter');
  const hl = $('hlLine');
  let marks = new Map();
  let compileTimer = 0;
  function renderGutter() {
    const n = ta.value.split('\n').length;
    const parts = new Array(n);
    for (let i = 0; i < n; i++) {
      const m = marks.get(i);
      parts[i] = m ? `<div class="${m}">${i + 1}</div>` : `<div>${i + 1}</div>`;
    }
    gutter.innerHTML = parts.join('');
    gutter.scrollTop = ta.scrollTop;
  }
  // 左の欄で光らせる行：メインの行はそのまま、サブプログラム・マクロの中なら呼んだ行（黄色）＋「→ O9702 12行目」
  function hlLine() {
    const ln = sim.src === 'MEM' && isAuto() ? curLine() : -1;
    if (ln < 0) return { ln: -1 };
    if (ln < mainLines) return { ln };
    const top = sim.curStep && sim.curStep.top !== undefined ? sim.curStep.top : -1, L = libLine(ln);
    return { ln: top >= 0 && top < mainLines ? top : -1, sub: L ? tl('→ {0} {1}行', L.label, L.local + 1) : '→' };
  }
  function positionHL() {
    const h = hlLine(), ln = h.ln;
    if (ln < 0) { hl.style.display = 'none'; return; }
    hl.style.display = 'block';
    hl.classList.toggle('sub', !!h.sub);
    txt('hlSub', h.sub || '');
    hl.style.top = PAD + ln * LH - ta.scrollTop + 'px';
  }
  // サブプログラム・マクロに入ったら、左の欄にその中身を出して実行中の行を光らせる（実機のプログラム画面と同じ。読むだけ）
  let subShown = null, subCur = -1;
  function renderSubView(L) {
    const v = $('subView');
    if (!L) { if (!v.hidden) { v.hidden = true; subShown = null; subCur = -1; } return; }
    const p = progs.find((x) => x.o === L.o);
    if (subShown !== L.o) {
      subShown = L.o; subCur = -1;
      const lines = p ? p.text.split('\n') : [];
      $('subBody').innerHTML = lines.map((t, i) => `<div class="sl"><span class="n">${i + 1}</span><span class="t">${esc(t) || ' '}</span></div>`).join('');
      v.hidden = false;
    }
    if (subCur !== L.local) {
      const body = $('subBody'), rows = body.children;
      if (rows[subCur]) rows[subCur].classList.remove('cur');
      subCur = L.local;
      const r = rows[subCur];
      if (r) {
        r.classList.add('cur');
        const y = r.offsetTop, h = body.clientHeight;
        if (y < body.scrollTop + 20 || y > body.scrollTop + h - 60) body.scrollTop = Math.max(0, y - h / 3);
      }
    }
  }
  // 左の欄の上の帯：今どのプログラムを見ているか・実行しているか
  function renderProgState(sub) {
    const run = isAuto(), st = { run: tl('実行中'), hold: tl('一時停止'), stop: tl('停止中') }[sim.run] || '';
    let t, cls;
    if (run && sub) {
      const ch = sim.curStep && sim.curStep.chain && sim.curStep.chain.length ? sim.curStep.chain.map((n) => progLabel(n)) : [sub.label];
      t = tl('{0} {1}', [sim.src === 'MDI' ? 'MDI' : progLabel(), ...ch].join(' → '), st); cls = 'sub';
    }
    else if (run && sim.src === 'MDI') { t = tl('MDI {0}', st); cls = 'run'; }
    else if (run) { t = tl('{0} {1}', progLabel(), st); cls = 'run'; }
    else if (sim.mode === 'EDIT') { t = tl('{0} 編集中', progLabel()); cls = 'edit'; }
    else { t = tl('{0}（編集はモード［編集］で）', progLabel()); cls = ''; }
    const e = $('progState');
    if (e.textContent !== t) e.textContent = t;
    if (e.dataset.k !== cls) e.dataset.k = cls;
  }
  let shownLine = -2;
  function followLine() {
    const ln = hlLine().ln;
    if (ln === shownLine) return;
    shownLine = ln;
    if (ln >= 0) {
      const y = ln * LH, top = ta.scrollTop, h = ta.clientHeight;
      if (y < top + LH || y > top + h - LH * 3) ta.scrollTop = Math.max(0, y - h / 3);
    }
    positionHL();
  }
  function jumpToLine(li) {
    const lines = ta.value.split('\n');
    if (li < 0 || li >= lines.length) return;
    let pos = 0;
    for (let i = 0; i < li; i++) pos += lines[i].length + 1;
    ta.focus();
    ta.setSelectionRange(pos, pos + lines[li].length);
    ta.scrollTop = Math.max(0, li * LH - ta.clientHeight / 3);
  }
  function scheduleCompile() {
    clearTimeout(compileTimer);
    compileTimer = setTimeout(() => { if (!isAuto()) compilePreview(); }, 400);
  }
  ta.addEventListener('input', () => { renderGutter(); scheduleCompile(); });
  ta.addEventListener('scroll', () => { gutter.scrollTop = ta.scrollTop; positionHL(); });
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !ta.readOnly) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
  });
  ta.addEventListener('beforeinput', () => { if (ta.readOnly) addMsgOnce('editro', 'warn', tl('モード［編集］で編集できます')); });

  // ================= メッセージ =================
  const msgList = $('msgList');
  function msgItem(kind, text, line, src) {
    const li = document.createElement('li');
    li.className = kind;
    li.dataset.src = src;
    if (line != null && line >= 0) {
      const s = document.createElement('span'); s.className = 'ln';
      if (line < mainLines) { li.dataset.line = line; s.textContent = tl('{0}行', line + 1); }
      else { const L = libLine(line); s.textContent = L ? tl('{0} {1}行', L.label, L.local + 1) : ''; }
      li.appendChild(s);
    }
    const t = document.createElement('span'); t.textContent = text; li.appendChild(t);
    return li;
  }
  function addMsg(kind, text, line) {
    msgList.appendChild(msgItem(kind, text, line, 'run'));
    const runs = msgList.querySelectorAll('li[data-src=run]');
    if (runs.length > 200) runs[0].remove();
    msgList.scrollTop = msgList.scrollHeight;
  }
  const onceT = {};
  function addMsgOnce(k, kind, text) { const n = performance.now(); if (onceT[k] && n - onceT[k] < 3000) return; onceT[k] = n; addMsg(kind, text); }
  function showParseMsgs() {
    msgList.querySelectorAll('li[data-src=parse]').forEach((n) => n.remove());
    const all = [...preview.alarms.map((a) => ['alarm', a]), ...preview.warnings.map((w) => ['warn', w])].sort((a, b) => a[1].line - b[1].line);
    const frag = document.createDocumentFragment();
    if (!all.length) frag.appendChild(msgItem('ok', tl('プログラムチェック: 問題は見つかりませんでした'), null, 'parse'));
    all.slice(0, 60).forEach(([k, m]) => frag.appendChild(msgItem(k, m.msg, m.line, 'parse')));
    if (all.length > 60) frag.appendChild(msgItem('warn', tl('ほか {0} 件', all.length - 60), null, 'parse'));
    msgList.insertBefore(frag, msgList.firstChild);
  }
  msgList.addEventListener('click', (e) => { const li = e.target.closest('li[data-line]'); if (li) jumpToLine(+li.dataset.line); });
  $('btnClearMsg').onclick = () => msgList.querySelectorAll('li[data-src=run]').forEach((n) => n.remove());

  // ================= CNC 画面 =================
  const txt = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
  const toolName = (T) => { const t = toolOf(T); return t ? `T${T} φ${t.dia} ${TYPE_LABEL[t.type]}` : tl('なし'); };
  function curMove() {
    const s = sim.curStep;
    if (!isAuto() || !s || sim.ai >= s.actions.length) return null;
    const a = s.actions[sim.ai];
    return a && a.type === 'move' ? a : null;
  }
  function updateUI() {
    const p = sim.pos;
    const m = sim.curStep && sim.curStep.snap && isAuto() ? sim.curStep.snap : sim.modal;
    const off = offOf(m);
    for (const a of AX) {
      txt('mc' + a, f3(p[a]));
      txt('ab' + a, f3(p[a] - off[a]));
      txt('rl' + a, f3(p[a] - sim.rel[a]));
    }
    const mv = curMove();
    const q = mv ? mv.pts[mv.pts.length - 1] : p;
    for (const a of AX) txt('dg' + a, f3(q[a] - p[a]));
    const moving = (sim.run === 'run' && mv) || sim.moving;
    txt('iF', moving ? String(Math.round(sim.feedNow)) : '0');
    txt('iS', String(Math.round(Math.abs(sim.sAct))));
    txt('iT', String(sim.tool).padStart(2, '0'));
    txt('iTn', sim.tool ? toolName(sim.tool).replace(/^T\d+ /, '') : tl('なし'));
    txt('iHD', `${m.len ? m.H : 0} / ${m.comp !== 40 ? m.D : 0}`);
    txt('cycTime', fmtTime(sim.time));
    txt('iParts', String(sim.parts));
    const g2 = (n) => 'G' + String(n).padStart(2, '0');
    txt('modalLine', [g2(m.motion), 'G' + m.plane, m.abs ? 'G90' : 'G91', m.perRev ? 'G95' : 'G94', 'G' + m.wcs, 'G' + m.comp, m.len ? 'G' + m.len : 'G49', m.cycle && isAuto() ? 'G' + m.cycle : 'G80', 'G' + m.retract, m.scale === 1 ? 'G21' : 'G20', m.pol ? 'G16' : 'G15', m.rot ? 'G68' : 'G69'].join(' ') + `   F${Math.round(m.feed)}  S${sim.S}`);
    for (const a of AX) $('ref' + a.toUpperCase()).classList.toggle('on', sim.ref[a]);
    // 状態の行
    txt('stMode', { EDIT: 'EDIT', MEM: 'MEM', MDI: 'MDI', REF: 'REF', JOG: 'JOG', HND: 'HND' }[sim.mode]);
    txt('stRun', { reset: '****', run: 'STRT', hold: 'HOLD', stop: 'STOP' }[sim.run]);
    let mtn = '***';
    const a = isAuto() && sim.curStep ? sim.curStep.actions[sim.ai] : null;
    if (sim.run === 'run' && a) mtn = a.type === 'move' ? 'MTN' : a.type === 'dwell' ? 'DWL' : a.type === 'toolchange' ? 'ATC' : '***';
    else if (sim.moving) mtn = 'MTN';
    txt('stMtn', mtn);
    txt('stAlm', sim.emg ? '-EMG-' : sim.alarm ? 'ALM' : '');
    const d = new Date();
    txt('stClock', d.toTimeString().slice(0, 8));
    const s = sim.curStep;
    const subL = s && sim.runLib && s.line >= sim.runLib.base ? libLine(s.line) : null;
    const where = !s ? '' : subL ? tl('{0} {1}行', subL.label, subL.local + 1) + ':  ' : sim.src !== 'MEM' ? 'MDI:  ' : tl('{0}行:  ', s.line + 1);
    txt('curBlock', s && isAuto() ? `${where}${s.text}` : '—');
    const inSub = s && isAuto() && sim.runLib && s.line >= sim.runLib.base ? libLine(s.line) : null;
    txt('scrProg', inSub ? `${inSub.label}  N${String(inSub.local + 1).padStart(5, '0')}` : `${sim.src === 'MDI' && isAuto() ? 'MDI  ' : progLabel() + '  '}${s && isAuto() ? 'N' + String(s.line + 1).padStart(5, '0') : 'N-----'}`);
    renderSubView(inSub);
    renderProgState(inSub);
    // 操作盤のランプ
    $('btnStart').classList.toggle('lit', sim.run === 'run');
    $('btnHold').classList.toggle('lit', sim.run === 'hold');
    $('btnDoor').classList.toggle('on', sim.doorTarget > 0);
    $('spCW').classList.toggle('on', sim.spin === 1);
    $('spCCW').classList.toggle('on', sim.spin === -1);
    $('clOn').classList.toggle('on', sim.cool);
    if (!$('scrMag').hidden) renderMag();
    if (!$('scrMeas').hidden) renderMeas();
    if (!$('scrVar').hidden) renderVars();
    followLine();
  }
  // ---- 工具補正画面 ----
  function renderOfs() {
    const tb = $('ofsBody');
    if (tb.contains(document.activeElement)) return;
    const rows = [];
    for (let n = 1; n <= 20; n++) {
      const inp = (k) => `<input type="number" step="0.001" data-k="${k}" data-n="${n}" value="${ofs[k][n].toFixed(3)}">`;
      rows.push(`<tr${toolOf(n) ? '' : ' class="dim"'}><th>${String(n).padStart(3, '0')}</th><td>${inp('H')}</td><td>${inp('Hw')}</td><td>${inp('D')}</td><td>${inp('Dw')}</td></tr>`);
    }
    tb.innerHTML = rows.join('');
  }
  $('ofsBody').addEventListener('change', (e) => {
    const k = e.target.dataset.k, n = +e.target.dataset.n;
    if (!k) return;
    const v = parseFloat(e.target.value);
    if (!Number.isFinite(v)) { e.target.value = ofs[k][n].toFixed(3); return; }
    ofs[k][n] = v; saveOfs();
    e.target.value = v.toFixed(3);
    if (!isAuto()) compilePreview();
  });
  $('btnMeasure').onclick = () => {
    for (const t of tools) { ofs.H[t.t] = SPEC.HOLDER_L + t.len; ofs.D[t.t] = t.dia / 2; ofs.Hw[t.t] = 0; ofs.Dw[t.t] = 0; }
    saveOfs(); document.activeElement && document.activeElement.blur(); renderOfs();
    addMsg('info', tl('工具表から工具長（H）と工具径（D）を測り直しました（摩耗は 0）'));
    if (!isAuto()) compilePreview();
  };
  // ---- ワーク座標画面 ----
  function renderWcs() {
    const tb = $('wcsBody');
    if (tb.contains(document.activeElement)) return;
    const rows = [];
    for (let g = 54; g <= 59; g++) {
      const inp = (a) => `<td${wcsCur.g === g && wcsCur.a === a ? ' class="cur"' : ''}><input type="number" step="0.001" data-g="${g}" data-a="${a}" value="${ofs.wcs[g][a].toFixed(3)}"></td>`;
      rows.push(`<tr><th>G${g}</th>${inp('x')}${inp('y')}${inp('z')}</tr>`);
    }
    tb.innerHTML = rows.join('');
  }
  $('wcsBody').addEventListener('change', (e) => {
    const g = e.target.dataset.g, a = e.target.dataset.a;
    if (!g) return;
    const v = parseFloat(e.target.value);
    if (!Number.isFinite(v)) { e.target.value = ofs.wcs[g][a].toFixed(3); return; }
    ofs.wcs[g][a] = v; saveOfs();
    e.target.value = v.toFixed(3);
    if (!isAuto()) compilePreview();
  });
  $('btnSetG54').onclick = () => { setG54ToStock(true); if (!isAuto()) compilePreview(); };
  // ---- キー入力と［測定］［+入力］［入力］（カーソルのある G5x の行に入れる） ----
  const wcsCur = { g: 54, a: 'x' };
  const showWcsCur = () => {
    txt('wcsCur', `G${wcsCur.g} ${wcsCur.a.toUpperCase()}`);
    document.querySelectorAll('#wcsBody td').forEach((td) => { const i = td.querySelector('input'); td.classList.toggle('cur', !!i && +i.dataset.g === wcsCur.g && i.dataset.a === wcsCur.a); });
  };
  $('wcsBody').addEventListener('focusin', (e) => { const i = e.target; if (i.dataset.g) { wcsCur.g = +i.dataset.g; wcsCur.a = i.dataset.a; showWcsCur(); } });
  function wcsKey(kind) {
    const raw = $('wcsKey').value.trim().toUpperCase();
    const m = raw.match(/^([XYZ])?\s*([-+]?(?:\d+\.?\d*|\.\d+))$/);
    if (!m) { addMsg('warn', tl('キー入力が読めません（例: X0  Z0  X-3.）')); return; }
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中はワーク座標を変えられません（RESET してから）')); return; }
    const a = m[1] ? m[1].toLowerCase() : wcsCur.a, v = parseFloat(m[2]), g = wcsCur.g, o = ofs.wcs[g];
    const old = o[a];
    if (kind === 'meas') {
      const H = a === 'z' ? Hval(sim.tool) : 0;
      if (a === 'z' && sim.tool && !(H > 0)) addMsg('warn', tl('主軸の工具 T{0} の H{1} が 0 です（工具長を入れてから測定）', sim.tool, sim.tool));
      o[a] = sim.pos[a] - H - v;
    } else if (kind === 'plus') o[a] = old + v;
    else o[a] = v;
    o[a] = +o[a].toFixed(3);
    saveOfs(); renderWcs(); showWcsCur();
    $('wcsKey').value = '';
    const how = { meas: tl('測定'), plus: tl('+入力'), inp: tl('入力') }[kind];
    addMsg('info', tl('G{0} {1}: {2} → {3}（{4}）', g, a.toUpperCase(), old.toFixed(3), o[a].toFixed(3), how)
      + (kind === 'meas' ? tl(' 今の位置がワーク座標 {0}{1} になりました', a.toUpperCase(), v) : ''));
    if (!isAuto()) compilePreview();
  }
  $('wcsMeas').onclick = () => wcsKey('meas');
  $('wcsPlus').onclick = () => wcsKey('plus');
  $('wcsInp').onclick = () => wcsKey('inp');
  $('wcsKey').addEventListener('keydown', (e) => { if (e.key === 'Enter') wcsKey('inp'); });

  // ---- 測定画面（タッチプローブ）：1 測るもの → 2 近づけ方 → 3 値 → ［測定開始］ ----
  const probeTool = () => tools.find((x) => x.type === 'probe');
  // 種類ごと：値の名前・既定値・深さ／中心を使うか・説明
  const MT = {
    z: { v: tl('面の位置 Z'), def: () => 0, z: false, c: false, what: tl('上面を<b>真下へ</b>当てて、Z の高さを測ります。'), here: tl('測る所の<b>真上</b>、上面から 5〜10mm 上に置きます。'), val: tl('面の位置＝上面の予定の Z（ふつう 0）') },
    xp: { v: tl('面の位置 X'), def: () => 0, z: true, c: false, what: tl('<b>左の面</b>へ +X 方向に当てます。'), here: tl('左の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。'), val: tl('面の位置＝左の面の予定の X（ふつう 0）') },
    xm: { v: tl('面の位置 X'), def: () => cfg.stock.x, z: true, c: false, what: tl('<b>右の面</b>へ −X 方向に当てます。'), here: tl('右の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。'), val: tl('面の位置＝右の面の予定の X（ふつう素材の幅）') },
    yp: { v: tl('面の位置 Y'), def: () => 0, z: true, c: false, what: tl('<b>手前の面</b>へ +Y 方向に当てます。'), here: tl('手前の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。'), val: tl('面の位置＝手前の面の予定の Y（ふつう 0）') },
    ym: { v: tl('面の位置 Y'), def: () => cfg.stock.y, z: true, c: false, what: tl('<b>奥の面</b>へ −Y 方向に当てます。'), here: tl('奥の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。'), val: tl('面の位置＝奥の面の予定の Y（ふつう素材の奥行）') },
    corner: { v: tl('角 X=Y'), def: () => 0, z: true, c: false, what: tl('左の面と手前の面を測り、<b>左手前の角</b>の X・Y を出します。'), here: tl('角から 5〜10mm 内側の<b>材料の上</b>（上面より上）に置きます。'), val: tl('角＝角の予定の X・Y（ふつう 0）') },
    bore: { v: tl('穴径 D'), def: () => 30, z: true, c: true, what: tl('穴の内側を 4 方向から当てて、<b>中心と径</b>を出します。'), here: tl('穴の<b>中心の真上</b>に置きます（深さ Z まで自分で下がります）。'), val: tl('穴径＝予定の径、深さ Z＝測る高さ') },
    boss: { v: tl('ボス径 D'), def: () => 30, z: true, c: true, what: tl('ボスの外側を 4 方向から当てて、<b>中心と径</b>を出します。'), here: tl('ボスの<b>中心の真上</b>、ボスより高い所に置きます。'), val: tl('ボス径＝予定の径、深さ Z＝測る高さ') },
    webx: { v: tl('幅 W'), def: () => cfg.stock.x, z: true, c: false, what: tl('左右の 2 面を外側から当てて、X の<b>幅と中心</b>を出します。'), here: tl('幅の<b>中心の真上</b>、材料より高い所に置きます。'), val: tl('幅＝予定の X 幅、深さ Z＝測る高さ') },
    weby: { v: tl('幅 W'), def: () => cfg.stock.y, z: true, c: false, what: tl('手前と奥の 2 面を外側から当てて、Y の<b>幅と中心</b>を出します。'), here: tl('幅の<b>中心の真上</b>、材料より高い所に置きます。'), val: tl('幅＝予定の Y 幅、深さ Z＝測る高さ') },
    slotx: { v: tl('幅 W'), def: () => 20, z: true, c: true, what: tl('溝の左右の内側を当てて、X の<b>幅と中心</b>を出します。'), here: tl('溝の<b>中心の真上</b>に置きます（深さ Z まで自分で下がります）。'), val: tl('幅＝予定の溝幅、深さ Z＝測る高さ') },
    sloty: { v: tl('幅 W'), def: () => 20, z: true, c: true, what: tl('溝の手前と奥の内側を当てて、Y の<b>幅と中心</b>を出します。'), here: tl('溝の<b>中心の真上</b>に置きます（深さ Z まで自分で下がります）。'), val: tl('幅＝予定の溝幅、深さ Z＝測る高さ') },
  };
  // 図（160×96）：灰＝材料、赤丸＝プローブの球、黄の矢印＝当てる向き
  function measSvg(k) {
    const W = '#6b7785', E = '#a9b4bf', A = '#e8c547';
    const rect = (x, y, w, h, f = W) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${E}" stroke-width="1"/>`;
    const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#e33" stroke="#fff" stroke-width="0.8"/>`;
    const arr = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 5; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${A}" stroke-width="2"/><path d="M${x2},${y2} L${x2 - h * Math.cos(a - 0.5)},${y2 - h * Math.sin(a - 0.5)} L${x2 - h * Math.cos(a + 0.5)},${y2 - h * Math.sin(a + 0.5)}Z" fill="${A}"/>`; };
    const txt2 = (x, y, t) => `<text x="${x}" y="${y}" fill="#8fb1d0" font-size="9" font-family="sans-serif">${t}</text>`;
    const top = txt2(3, 93, tl('上から見た図'));
    switch (k) {
      case 'z': return rect(20, 52, 120, 36) + `<line x1="80" y1="4" x2="80" y2="30" stroke="#ddd" stroke-width="2"/>` + ball(80, 34) + arr(96, 22, 96, 48) + txt2(3, 93, tl('横から見た図'));
      case 'xp': return rect(60, 12, 90, 70) + ball(28, 47) + arr(36, 47, 56, 47) + top;
      case 'xm': return rect(10, 12, 90, 70) + ball(132, 47) + arr(124, 47, 104, 47) + top;
      case 'yp': return rect(20, 8, 120, 52) + ball(80, 78) + arr(80, 70, 80, 64) + top;
      case 'ym': return rect(20, 34, 120, 52) + ball(80, 14) + arr(80, 22, 80, 30) + top;
      case 'corner': return rect(40, 8, 110, 62) + ball(22, 40) + arr(30, 40, 37, 40) + ball(95, 84) + arr(95, 77, 95, 73) + `<circle cx="40" cy="70" r="3" fill="none" stroke="${A}"/>`;
      case 'bore': return rect(15, 6, 130, 80) + `<circle cx="80" cy="46" r="28" fill="#1b232c" stroke="${E}"/>` + ball(80, 46) + arr(87, 46, 104, 46) + arr(73, 46, 56, 46) + arr(80, 39, 80, 24) + arr(80, 53, 80, 68) + top;
      case 'boss': return `<circle cx="80" cy="46" r="24" fill="${W}" stroke="${E}"/>` + ball(80, 11) + ball(80, 81) + ball(36, 46) + ball(124, 46) + arr(44, 46, 54, 46) + arr(116, 46, 106, 46) + arr(80, 18, 80, 20) + arr(80, 74, 80, 72) + top;
      case 'webx': return rect(50, 8, 60, 78) + ball(30, 47) + ball(130, 47) + arr(37, 47, 47, 47) + arr(123, 47, 113, 47) + top;
      case 'weby': return rect(15, 30, 130, 34) + ball(80, 13) + ball(80, 81) + arr(80, 20, 80, 27) + arr(80, 74, 80, 67) + top;
      case 'slotx': return rect(15, 6, 130, 80) + rect(62, 6, 36, 80, '#1b232c') + ball(80, 46) + arr(86, 46, 96, 46) + arr(74, 46, 64, 46) + top;
      case 'sloty': return rect(15, 6, 130, 80) + rect(15, 30, 130, 32, '#1b232c') + ball(80, 46) + arr(80, 40, 80, 32) + arr(80, 52, 80, 60) + top;
    }
    return '';
  }
  // 近づけ方（タブ）：here＝今の位置から（ジョグで置いてから）、coord＝近づく位置の座標を入れる、auto＝おまかせ（素材の寸法から。実機にはない手助け）
  let measModeV = 'here';
  const measMode = () => measModeV;
  const MODE_HOW = {
    here: tl('ジョグ・ハンドルで近くへ置いてから測る。一品もの・段取りでいちばん手軽'),
    coord: tl('近づく位置の座標を入れて、測定プログラムを作る。一度作れば次からは入力なし（量産）'),
    auto: tl('シミュレータが素材の寸法から近づく位置を決める（実機にはない手助け）'),
  };
  const FACE = ['xp', 'xm', 'yp', 'ym'];
  // 深さ Z の欄が要るか：側面は「今の位置から」「座標」では置いた高さで測るので不要、上面は不要
  const needDepth = (k, mode) => (k === 'z' ? false : FACE.includes(k) ? mode === 'auto' : true);
  function measUpdate(resetVals) {
    const k = $('measType').value, m = MT[k], mode = measMode(), depth = needDepth(k, mode);
    document.querySelectorAll('#measTabs button').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    txt('measModeHow', MODE_HOW[mode]);
    txt('measVLabel', m.v);
    if (resetVals) {
      $('measV').value = +m.def().toFixed(3);
      $('measCx').value = +(cfg.stock.x / 2).toFixed(3); $('measCy').value = +(cfg.stock.y / 2).toFixed(3);
    }
    $('measApRow').hidden = mode !== 'coord';
    txt('measValNo', mode === 'coord' ? '3' : '2');
    $('measZL').hidden = !depth;
    $('measCxL').hidden = $('measCyL').hidden = !(m.c && mode === 'auto');
    $('btnMeasProg').hidden = mode === 'here';
    $('btnMeasProg').classList.toggle('go', mode === 'coord');   // プログラム作成のタブでは［プログラムにする］が主役
    $('btnMeasRun').classList.toggle('go', mode !== 'coord');
    if (mode === 'coord') $('btnMeasRun').before($('btnMeasProg')); else $('btnMeasMdi').after($('btnMeasProg'));
    $('measFig').innerHTML = measSvg(k);
    const g = 'G' + (sim.modal.wcs || 54);
    const how = mode === 'auto'
      ? tl('<b>おまかせ</b>：素材 {0}×{1} と今の {2}（左手前・上面が原点のつもり）から、近くまで動いてから測ります。', cfg.stock.x, cfg.stock.y, g) + (m.c ? tl('中心 X・Y に、だいたいの中心の位置を入れます。') : '')
      : mode === 'coord'
        ? tl('<b>プログラム作成</b>：近づく位置 X・Y・Z に、プローブを置く所の座標（今の {0}、Z は球の下端）を入れます。ジョグで近づけて［今の位置を読み取る］が楽です。置く所：', g) + m.here
        : tl('<b>今の位置から</b>：') + m.here;
    $('measHow').innerHTML = m.what + '<br>' + how + '<br>' + m.val + (depth && (FACE.includes(k) || k === 'corner') ? tl('、深さ Z＝側面を当てる高さ（上面が 0 なら −5 など）') : '');
  }
  $('measType').onchange = () => { measUpdate(true); sim.lastMeas = null; };
  document.querySelectorAll('#measTabs button').forEach((b) => { b.onclick = () => { measModeV = b.dataset.m; measUpdate(false); }; });
  // 今のプローブの位置（今のワーク座標。Z は工具長 H を引いた球の下端）
  $('btnMeasRead').onclick = () => {
    const g = sim.modal.wcs || 54, w = ofs.wcs[g], T = sim.tool;
    if (!isProbe(T)) addMsg('warn', tl('主軸の工具がタッチプローブではありません（読み取りはできますが、Z は T{0} の工具長で計算）', T));
    const p = { x: sim.pos.x - w.x, y: sim.pos.y - w.y, z: sim.pos.z - w.z - Hval(T) };
    $('measAx').value = p.x.toFixed(3); $('measAy').value = p.y.toFixed(3); $('measAz').value = p.z.toFixed(3);
    addMsg('info', tl('近づく位置に今の位置を入れました（G{0}  X{1} Y{2} Z{3}）', g, p.x.toFixed(3), p.y.toFixed(3), p.z.toFixed(3)));
  };
  measUpdate(true);
  function renderMeas() {
    const T = sim.tool, on = isProbe(T), t = toolOf(T);
    const led = !on ? '' : (probeLit() || sim.touching) ? 'hit' : 'ready';
    $('probeLed').className = 'led ' + led;
    const pt = probeTool();
    txt('probeState', on ? tl('T{0} タッチプローブ　球 φ{1}（D{2} = {3}）　{4}', T, t.dia, T, Dval(T).toFixed(3), led === 'hit' ? tl('接触中') : tl('待機'))
      : pt ? tl('主軸にプローブがありません（［プローブを付ける］）') : tl('工具表にタッチプローブがありません（工具表で種類を「タッチプローブ」に）'));
    $('btnProbeMount').disabled = on;
    for (const a of AX) {
      txt('skM' + a, sim.skipM ? f3(sim.skipM[a]) : '—');
      txt('skW' + a, f3(sim.skipW[a]));
    }
    txt('measRes', measResult());
  }
  // 結果を種類に合わせた言葉で（#130〜#133）
  function measResult() {
    const L = sim.lastMeas, v = (n) => sim.mvars[n];
    if (!L) return '';
    if (sim.alarm) return tl('測定が止まりました（アラーム）。原因を直して［RESET］');
    const busyNow = isAuto() && sim.run !== 'reset';
    if (v(130) === undefined) return busyNow ? tl('測定中…') : '';
    const n = (x) => (x === undefined ? '—' : (x >= 0 ? ' ' : '') + x.toFixed(3));
    const d = (x) => (x === undefined ? '—' : (x >= 0 ? '+' : '') + x.toFixed(3));
    const k = L.k, ax = { z: 'Z', xp: 'X', xm: 'X', yp: 'Y', ym: 'Y', webx: 'X', slotx: 'X', weby: 'Y', sloty: 'Y' }[k];
    let r;
    if (['z', 'xp', 'xm', 'yp', 'ym'].includes(k)) r = tl('面の位置 {0} = {1}（予定との差 {2}）', ax, n(v(130)), d(v(131)));
    else if (k === 'corner') r = tl('角 X = {0}　Y = {1}', n(v(130)), n(v(131)));
    else if (k === 'bore' || k === 'boss') r = tl('中心 X = {0}　Y = {1}\n径 = {2}（予定との差 {3}）', n(v(130)), n(v(131)), n(v(132)), d(v(133)));
    else r = tl('中心 {0} = {1}\n幅 = {2}（予定との差 {3}）', ax, n(v(130)), n(v(132)), d(v(133)));
    if (L.S && !busyNow) r += '\n' + tl('→ G{0} の原点を書き換えました（［ワーク座標］で確認）', 53 + +L.S);
    return (busyNow ? tl('測定中…') + '\n' : tl('測定結果（測ったときのワーク座標）') + '\n') + r;
  }
  /** 近づく位置 { x, y, z }（ワーク座標）。今の位置から＝null、入力が足りない＝false */
  function approachOf(k, mode) {
    if (mode === 'here') return null;
    if (mode === 'coord') {
      const r = { x: parseFloat($('measAx').value), y: parseFloat($('measAy').value), z: parseFloat($('measAz').value) };
      if (![r.x, r.y, r.z].every(Number.isFinite)) { addMsg('warn', tl('近づく位置 X・Y・Z を入れてください（ジョグで近づけて［今の位置を読み取る］でも入ります）')); return false; }
      return r;
    }
    const v = +$('measV').value, z = +$('measZ').value, cx = +$('measCx').value, cy = +$('measCy').value;
    const sx = cfg.stock.x, sy = cfg.stock.y, gap = (Dval(sim.tool) || 3) + 7;
    return {
      z: { x: sx / 2, y: sy / 2, z: 5 }, xp: { x: v - gap, y: sy / 2, z }, xm: { x: v + gap, y: sy / 2, z }, yp: { x: sx / 2, y: v - gap, z }, ym: { x: sx / 2, y: v + gap, z },
      corner: { x: v + 8, y: v + 8, z: 5 }, bore: { x: cx, y: cy, z: 5 }, slotx: { x: cx, y: cy, z: 5 }, sloty: { x: cx, y: cy, z: 5 },
      boss: { x: cx, y: cy, z: 10 }, webx: { x: sx / 2, y: sy / 2, z: 10 }, weby: { x: sx / 2, y: sy / 2, z: 10 },
    }[k];
  }
  /** 選んだ測定のプログラム（MDI に入れる文） */
  function measProgram() {
    const k = $('measType').value, v = +$('measV').value, z = +$('measZ').value, S = $('measWcs').value, mode = measMode();
    if ((k === 'bore' || k === 'boss' || k.startsWith('web') || k.startsWith('slot')) && !(v > 0)) { addMsg('warn', tl('径・幅は 0 より大きい値を入れてください')); return null; }
    if (needDepth(k, mode) && !(z < 0) && k !== 'boss') addMsgOnce('measz', 'warn', tl('深さ Z は上面より下（マイナス）にします'));
    const ap = approachOf(k, mode);
    if (ap === false) return null;
    const nf = (x) => { const r = Math.round(x * 1000) / 1000; return (Object.is(r, -0) ? 0 : r).toFixed(3).replace(/0+$/, ''); };
    const s = S ? ' S' + S : '';
    const call = {
      z: `G65 P9702 Z${nf(v)}${s}`, xp: `G65 P9702 X${nf(v)}${s}`, xm: `G65 P9702 X${nf(v)}${s}`, yp: `G65 P9702 Y${nf(v)}${s}`, ym: `G65 P9702 Y${nf(v)}${s}`,
      bore: `G65 P9703 D${nf(v)} Z${nf(z)}${S ? ' X0. Y0.' + s : ''}`, boss: `G65 P9704 D${nf(v)} Z${nf(z)}${S ? ' X0. Y0.' + s : ''}`,
      webx: `G65 P9708 X${nf(v)} Z${nf(z)}${S ? ' C0.' + s : ''}`, weby: `G65 P9708 Y${nf(v)} Z${nf(z)}${S ? ' C0.' + s : ''}`,
      slotx: `G65 P9708 X${nf(v)} Z${nf(z)} I1.${S ? ' C0.' + s : ''}`, sloty: `G65 P9708 Y${nf(v)} Z${nf(z)} I1.${S ? ' C0.' + s : ''}`,
      corner: `G65 P9705 X${nf(v)} Y${nf(v)} Z${nf(z)}${s}`,
    }[k];
    const T = sim.tool, g = sim.modal.wcs || 54, lines = [`G90 G17 G40 G80 G${g} G43 H${T}`];
    if (ap) lines.push(`G0 Z30. (${tl('上へ')})`, `G0 X${nf(ap.x)} Y${nf(ap.y)}`, `G65 P9701 Z${nf(ap.z)}`, call, 'G0 Z30.');
    else lines.push(call);
    return { text: lines.join('\n'), call, k, S };
  }
  function probeReady() {
    if (sim.emg || sim.alarm) { addMsg('warn', tl('アラーム中です。［RESET］を押してください')); return false; }
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中は入れられません（RESET してから）')); return false; }
    if (!isProbe(sim.tool)) { addMsg('warn', probeTool() ? tl('先に［プローブを付ける］でプローブを主軸に付けてください') : tl('工具表にタッチプローブがありません')); return false; }
    return true;
  }
  /** MDI に入れて（go なら）そのままサイクルスタート */
  function runMdi(text, go) {
    setMode('MDI');
    $('mdi').value = text;
    if (!go) return true;
    if (sim.door > 0.05 || sim.doorTarget > 0) { addMsg('warn', tl('扉を閉めてから押してください（MDI には入れてあります）')); return false; }
    cycleStart();
    return true;
  }
  $('btnMeasMdi').onclick = () => {
    if (!probeReady()) return;
    const p = measProgram(); if (!p) return;
    runMdi(p.text, false);
    sim.lastMeas = { k: p.k, S: p.S };
    for (const n of [130, 131, 132, 133]) delete sim.mvars[n];
    addMsg('info', tl('MDI に入れました: {0}　（扉を閉めて［サイクルスタート］）', p.call));
  };
  $('btnMeasRun').onclick = () => {
    if (!probeReady()) return;
    const p = measProgram(); if (!p) return;
    sim.lastMeas = { k: p.k, S: p.S };
    for (const n of [130, 131, 132, 133]) delete sim.mvars[n];
    if (runMdi(p.text, true)) addMsg('info', tl('測定開始: {0}', p.call));
  };
  // 選んだ測定を、実機と同じ「測定プログラム」として一覧に作る（メモリ運転で走らせる）。
  // 頭で、近づく位置・測る深さ・予定の値（原点にする値）・設定先をマクロ変数 #101〜 に書き、下はその変数だけで動く。結果は #120〜 に残す
  function measVarProgram(pt) {
    const k = $('measType').value, v = +$('measV').value, z = +$('measZ').value, S = $('measWcs').value;
    const ap = approachOf(k, measMode());
    if (!ap) { if (ap === null) addMsg('warn', tl('［今の位置から］では測定プログラムは作れません（近づく位置が要ります）')); return null; }
    const cx = +$('measCx').value, cy = +$('measCy').value, sx = cfg.stock.x, sy = cfg.stock.y;
    if ((k === 'bore' || k === 'boss' || k.startsWith('web') || k.startsWith('slot')) && !(v > 0)) { addMsg('warn', tl('径・幅は 0 より大きい値を入れてください')); return null; }
    const nf = (x) => { const r = Math.round(x * 1000) / 1000; return (Object.is(r, -0) ? 0 : r).toFixed(3).replace(/0+$/, ''); };
    const gap = (Dval(pt.t) || 3) + 7;
    const V = [];   // [番号, 値, 説明]
    const add = (n, val, c) => V.push([n, val, c]);
    let ax = 0, ay = 0, az = 5, call = '', res = [];
    const face = { z: ['Z', 0], xp: ['X', -1], xm: ['X', 1], yp: ['Y', -1], ym: ['Y', 1] }[k];
    if (face) {
      const [A, side] = face;
      ax = A === 'X' ? v + side * gap : sx / 2; ay = A === 'Y' ? v + side * gap : sy / 2; az = A === 'Z' ? 5 : z;
      add(105, v, tl('面の予定の {0}（原点にする値）', A));
      call = `G65 P9702 ${A}#105 S#109`;
      res = [[120, 130, tl('測った面の位置')], [121, 131, tl('予定との差')]];
    } else if (k === 'corner') {
      ax = v + 8; ay = v + 8;
      add(104, z, tl('側面を測る深さ')); add(105, v, tl('角の予定の X（原点にする値）')); add(106, v, tl('角の予定の Y（原点にする値）'));
      call = 'G65 P9705 X#105 Y#106 Z#104 S#109';
      res = [[120, 130, tl('角の X')], [121, 131, tl('角の Y')]];
    } else if (k === 'bore' || k === 'boss') {
      ax = cx; ay = cy; az = k === 'boss' ? 10 : 5;
      add(104, z, tl('測る深さ')); add(105, v, tl('予定の径')); add(106, 0, tl('中心を原点の X いくつにするか')); add(107, 0, tl('中心を原点の Y いくつにするか'));
      call = `G65 P${k === 'bore' ? 9703 : 9704} D#105 Z#104 X#106 Y#107 S#109`;
      res = [[120, 130, tl('中心 X')], [121, 131, tl('中心 Y')], [122, 132, tl('径')], [123, 133, tl('径の予定との差')]];
    } else {   // 幅・溝
      const isX = k.endsWith('x'), slot = k.startsWith('slot');
      ax = slot ? cx : sx / 2; ay = slot ? cy : sy / 2; az = slot ? 5 : 10;
      add(104, z, tl('測る深さ')); add(105, v, tl('予定の幅')); add(106, 0, tl('中心を原点のいくつにするか'));
      call = `G65 P9708 ${isX ? 'X' : 'Y'}#105 Z#104 C#106 S#109${slot ? ' I1.' : ''}`;
      res = [[120, 130, tl('中心')], [122, 132, tl('幅')], [123, 133, tl('幅の予定との差')]];
    }
    ax = ap.x; ay = ap.y; az = ap.z;
    const head = [[101, ax, tl('近づく位置 X')], [102, ay, tl('近づく位置 Y')], [103, az, tl('保護移動で下ろす Z')]];
    const g = sim.modal.wcs || 54;
    const name = $('measType').selectedOptions[0].textContent;
    const n = nextFree(1200), O = 'O' + String(n).padStart(4, '0');
    const L = ['%', `${O} (PROBE PROGRAM)`, `(${tl('タッチプローブ測定プログラム')}: ${name})`,
      `(${tl('手順: モード メモリ → 扉を閉める → サイクルスタート。シングルブロックで 1 行ずつ確かめられる')})`,
      `(--- ${tl('ここを書き換える。ワーク座標 G{0} で、左手前・上面が原点のつもり', g)} ---)`];
    for (const [nn, val, c] of [...head, ...V]) L.push(`#${nn}=${nf(val)} (${c})`);
    L.push(S ? `#109=${S} (${tl('設定先 1〜6 ＝ G54〜G59。設定しないときは #109=#0')})` : `#109=#0 (${tl('設定しない。G54 にするなら #109=1')})`);
    L.push(`(--- ${tl('ここから下は変えなくてよい')} ---)`,
      'G21 G17 G40 G49 G80 G90',
      `G91 G28 Z0. (${tl('Z を上へ')})`,
      `T${pt.t} M6 (${tl('タッチプローブに交換')})`,
      `G90 G${g} G43 H${pt.t} G0 Z30. (${tl('工具長補正をして上へ')})`,
      `G0 X#101 Y#102 (${tl('近づく位置へ')})`,
      `G65 P9701 Z#103 (${tl('保護移動で下ろす')})`,
      `${call} (${tl('測定。結果は #130〜#133')})`);
    for (const [to, from, c] of res) L.push(`#${to}=#${from} (${c})`);
    L.push('G0 Z30.', 'G91 G28 Z0.', 'G90', 'M30', '%');
    return { text: L.join('\n'), k, S };
  }
  $('btnMeasProg').onclick = () => {
    const pt = probeTool();
    if (!pt) { addMsg('warn', tl('工具表にタッチプローブがありません（工具表で種類を「タッチプローブ」に）')); return; }
    if (busy()) return;
    const p = measVarProgram(pt); if (!p) return;
    sim.lastMeas = { k: p.k, S: p.S };
    for (const k2 of [130, 131, 132, 133]) delete sim.mvars[k2];
    if (sim.mode !== 'EDIT') setMode('EDIT');
    const o = addProg(p.text);
    if (o) addMsg('info', tl('測定プログラム {0} を作りました。頭の #101〜#109 で位置・深さ・予定の値・設定先を変えられます。モード［メモリ］→ 扉を閉める →［サイクルスタート］で走らせます', progLabel(o)));
  };
  $('btnProbeMount').onclick = () => {
    const pt = probeTool();
    if (!pt) { addMsg('warn', tl('工具表にタッチプローブがありません（工具表で種類を「タッチプローブ」に）')); return; }
    if (isProbe(sim.tool)) { addMsg('info', tl('もう付いています')); return; }
    if (sim.emg || sim.alarm) { addMsg('warn', tl('アラーム中です。［RESET］を押してください')); return; }
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中は入れられません（RESET してから）')); return; }
    if (runMdi(`G91 G28 Z0.\nT${pt.t} M6\nG90`, true)) addMsg('info', tl('プローブ T{0} に交換します', pt.t));
  };
  $('btnProbeUp').onclick = () => {
    if (sim.emg || sim.alarm) { addMsg('warn', tl('アラーム中です。［RESET］を押してください')); return; }
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中は入れられません（RESET してから）')); return; }
    runMdi('G91 G28 Z0.\nG90', true);
  };
  $('btnProbeHelp').onclick = () => { $('helpDlg').hidden = false; const h = $('helpProbe'); if (h) h.scrollIntoView({ block: 'start' }); };
  function installProbeMacros(force) {
    let n = 0;
    for (const t of PROBE_MACROS) {
      const o = progNum(t), old = progs.find((p) => p.o === o);
      if (old && !force) continue;
      if (old) old.text = t; else progs.push({ o, text: t });
      n++;
    }
    saveProgs(); renderProgList();
    return n;
  }
  $('btnProbeMacros').onclick = () => {
    if (busy()) return;
    if (!confirm(tl('プログラム一覧の O9701〜O9708 を、元の測定マクロで上書きします。よろしいですか？'))) return;
    commitEditor();
    installProbeMacros(true);
    if (curO >= 9701 && curO <= 9708) { ta.value = curProg().text; renderGutter(); }
    compilePreview();
    addMsg('info', tl('測定マクロ O9701〜O9708 を入れ直しました'));
  };
  // ---- マクロ変数画面：止まっているブロックの時点の値（ローカルとコモンは解析のときに記録したもの） ----
  const ARGL = {};
  for (const [k, n] of Object.entries(NC.ARG)) ARGL[n] = k;
  function dispVar(n) {
    const s = isAuto() && sim.curStep ? sim.curStep : null, V = s && s.vars;
    if (n >= 1 && n <= 33) return V ? V.L[n] : undefined;
    if (n >= 100 && n <= 199) return V ? V.common[n] : sim.mvars[n];
    if (n >= 500 && n <= 999) return macroVars[n];
    const m = s && s.snap ? s.snap : sim.modal, off = offOf(m);
    const w = { x: sim.pos.x - off.x, y: sim.pos.y - off.y, z: sim.pos.z - off.z };
    switch (n) {
      case 5001: return w.x; case 5002: return w.y; case 5003: return w.z;
      case 5021: return sim.pos.x; case 5022: return sim.pos.y; case 5023: return sim.pos.z;
      case 5061: return sim.skipW.x; case 5062: return sim.skipW.y; case 5063: return sim.skipW.z;
      case 4003: return m.abs ? 90 : 91; case 4008: return m.len || 49; case 4014: return m.wcs; case 4120: return sim.tool;
    }
    if (n >= 5221 && n <= 5323) { const k = n - 5221, g = 54 + Math.floor(k / 20), a = k % 20; if (a <= 2 && ofs.wcs[g]) return ofs.wcs[g]['xyz'[a]]; }
    for (const [b, k] of [[2001, 'Hw'], [2201, 'H'], [2401, 'Dw'], [2601, 'D'], [10001, 'Hw'], [11001, 'H'], [12001, 'Dw'], [13001, 'D']]) { const i = n - b + 1; if (i >= 1 && i <= 99) return ofs[k][i]; }
    return undefined;
  }
  const fv = (v) => (v === undefined ? tl('空') : Math.abs(v - Math.round(v)) < 1e-9 && Math.abs(v) < 1e6 ? String(Math.round(v)) : v.toFixed(3));
  const vItem = (label, v, em) => `<div class="vi${em ? ' em' : ''}"><b>${esc(label)}</b><span>${esc(fv(v))}</span></div>`;
  // 一覧（実機のマクロ変数画面と同じく番号順に全部）
  let varMode = 'now', listKey = '';
  document.querySelectorAll('#varTabs button').forEach((b) => {
    b.onclick = () => {
      varMode = b.dataset.v;
      document.querySelectorAll('#varTabs button').forEach((x) => x.classList.toggle('on', x === b));
      $('varAll').hidden = varMode !== 'list'; $('varNow').hidden = varMode !== 'now';
      varKey = ''; listKey = ''; renderVars();
    };
  });
  const RANGE = { 1: [1, 33], 100: [100, 199], 500: [500, 999] };
  function renderVarList() {
    const r = RANGE[$('varRange').value], editable = r[0] >= 100 && !(isAuto() && sim.run !== 'reset');   // コモン・保持型は停止中に手入力できる
    const vals = [];
    for (let n = r[0]; n <= r[1]; n++) vals.push(dispVar(n));
    const key = $('varRange').value + '|' + editable + '|' + vals.map((v) => (v === undefined ? '' : v.toFixed(4))).join(',');
    const box = $('varList');
    if (key === listKey || box.contains(document.activeElement)) return;
    listKey = key;
    box.innerHTML = vals.map((v, i) => {
      const n = r[0] + i, lab = `#${n}${r[0] === 1 && ARGL[n] ? ' (' + ARGL[n] + ')' : ''}`;
      const val = editable ? `<input type="number" step="0.001" data-n="${n}" value="${v === undefined ? '' : +v.toFixed(4)}">`
        : `<span>${v === undefined ? '' : esc(fv(v))}</span>`;   // 空（null）は実機と同じく空欄
      return `<div class="vr" data-n="${n}"><b>${lab}</b>${val}</div>`;
    }).join('');
  }
  $('varRange').onchange = () => { listKey = ''; renderVarList(); $('varList').scrollTop = 0; };
  $('varList').addEventListener('change', (e) => {
    const n = +e.target.dataset.n;
    if (!(n >= 100 && n <= 999)) return;
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中は変数を変えられません（RESET してから）')); listKey = ''; renderVarList(); return; }
    const t = e.target.value.trim(), box = n >= 500 ? macroVars : sim.mvars;   // #100〜#199 は sim.mvars（電源を切ると消える）
    if (t === '') delete box[n]; else { const v = parseFloat(t); if (!Number.isFinite(v)) { listKey = ''; renderVarList(); return; } box[n] = v; }
    if (n >= 500) store.set('mcsim2.vars', macroVars);
    addMsg('info', t === '' ? tl('#{0} を空にしました', n) : tl('#{0} に {1} を入れました', n, box[n]));
    if (!isAuto()) compilePreview();
  });
  $('varJump').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const n = Math.round(+$('varJump').value);
    const k = n >= 500 && n <= 999 ? '500' : n >= 100 && n <= 199 ? '100' : n >= 1 && n <= 33 ? '1' : null;
    if (!k) { addMsg('warn', tl('#1〜#33、#100〜#199、#500〜#999 の番号を入れてください')); return; }
    if ($('varRange').value !== k) { $('varRange').value = k; listKey = ''; renderVarList(); }
    const row = $('varList').querySelector(`.vr[data-n="${n}"]`);
    if (row) {
      $('varList').querySelectorAll('.vr.hit').forEach((x) => x.classList.remove('hit'));
      row.classList.add('hit');
      $('varList').scrollTop = row.offsetTop - $('varList').offsetTop - 60;
    }
  });
  let varKey = '';
  function renderVars() {
    if (varMode === 'list') { renderVarList(); return; }
    const s = isAuto() && sim.curStep ? sim.curStep : null, V = s && s.vars;
    const key = (s ? sim.si + ':' + sim.ai : 'idle') + '|' + sim.pos.x.toFixed(3) + sim.pos.y.toFixed(3) + sim.pos.z.toFixed(3) + '|' + Object.keys(sim.mvars).length;
    if (key === varKey) return;
    varKey = key;
    let where = tl('運転していません（シングルブロックで止めると、その時点の値が出ます）');
    if (s) {
      const L = sim.runLib && s.line >= sim.runLib.base ? libLine(s.line) : null;
      where = (L ? tl('{0} {1}行', L.label, L.local + 1) : sim.src === 'MDI' ? 'MDI' : tl('{0} {1}行', progLabel(), s.line + 1)) + ':  ' + s.text;
    }
    txt('varCur', where);
    // 今の行の #参照（間接指定は、実際に指した番号も）
    const refs = s ? NC.varRefs(s.text, dispVar) : [];
    const used = new Set(refs.map((r) => r.n));
    $('varLine').innerHTML = refs.length
      ? refs.map((r) => vItem(r.ref === '#' + r.n ? r.ref : `${r.ref} → #${r.n}`, r.v, true)).join('')
      : `<div class="none">${esc(tl('この行に # はありません'))}</div>`;
    // ローカル
    const inMac = V && V.inMacro, chain = s && s.chain && s.chain.length ? progLabel(s.chain[s.chain.length - 1]) : '';
    txt('varLocTitle', inMac ? tl('ローカル変数 #1〜#33（{0} の中。右は G65 の引数の文字）', chain) : tl('ローカル変数 #1〜#33（メイン）'));
    const loc = [];
    if (V) for (let n = 1; n <= 33; n++) if (V.L[n] !== undefined) loc.push(vItem(`#${n}${ARGL[n] ? ' (' + ARGL[n] + ')' : ''}`, V.L[n], used.has(n)));
    $('varLoc').innerHTML = loc.join('') || `<div class="none">${esc(tl('なし'))}</div>`;
    // コモン
    const com = V ? V.common : sim.mvars;
    const cs = Object.keys(com).map(Number).sort((a, b) => a - b).map((n) => vItem('#' + n, com[n], used.has(n)));
    $('varCom').innerHTML = cs.join('') || `<div class="none">${esc(tl('なし'))}</div>`;
    // 位置
    $('varSys').innerHTML = [[5001, tl('今の X')], [5002, tl('今の Y')], [5003, tl('今の Z')], [5061, tl('止まった X')], [5062, tl('止まった Y')], [5063, tl('止まった Z')]]
      .map(([n, lab]) => vItem(`#${n} ${lab}`, dispVar(n), used.has(n))).join('');
    const ks = Object.keys(macroVars).map(Number).filter((n) => macroVars[n] !== undefined && macroVars[n] !== null).sort((a, b) => a - b).map((n) => vItem('#' + n, macroVars[n], used.has(n)));
    $('varKeep').innerHTML = ks.join('') || `<div class="none">${esc(tl('なし'))}</div>`;
  }
  // ---- アラーム画面 ----
  function renderAlarms() {
    const ul = $('almList');
    const cur = sim.alarm ? `<li class="now">${esc(sim.alarm)}</li>` : tl('<li class="none">アラームはありません</li>');
    const hist = sim.alarmHist.map((h) => `<li><span>${h.t.toTimeString().slice(0, 8)}</span>${esc(h.msg)}</li>`).join('');
    ul.innerHTML = cur + (hist ? tl('<li class="sep">履歴</li>') + hist : '');
  }
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  // ---- マガジン画面 ----
  let magKey = '';
  function renderMag() {
    const c = v3.atc.content;
    const key = c.join(',') + '|' + sim.tool;
    if (key === magKey) return;
    magKey = key;
    const rows = [tl('<tr class="spn"><th>主軸</th><td>T{0}</td>{1}</tr>', sim.tool || '-', toolCells(sim.tool))];
    c.forEach((T, k) => rows.push(`<tr><th>${k + 1}</th><td>${T ? 'T' + T : '—'}</td>${toolCells(T)}</tr>`));
    $('magBody').innerHTML = rows.join('');
  }
  const toolCells = (T) => { const t = toolOf(T); return t ? `<td>${TYPE_LABEL[t.type]}</td><td>φ${t.dia}</td><td>${t.len}</td>` : '<td></td><td></td><td></td>'; };
  // ---- ソフトキー ----
  const SCR_TITLE = { scrPos: tl('位置（総合）'), scrOfs: tl('オフセット（工具補正）'), scrWcs: tl('ワーク座標系設定'), scrMag: tl('工具マガジン'), scrAlm: tl('アラームメッセージ'), scrMeas: tl('測定（タッチプローブ）'), scrVar: tl('マクロ変数') };
  document.querySelectorAll('.softkeys button').forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll('.softkeys button').forEach((x) => x.classList.toggle('on', x === b));
      document.querySelectorAll('.scr').forEach((s) => { s.hidden = s.id !== b.dataset.scr; });
      txt('scrTitle', SCR_TITLE[b.dataset.scr]);
      if (b.dataset.scr === 'scrOfs') renderOfs();
      if (b.dataset.scr === 'scrWcs') { renderWcs(); showWcsCur(); }
      if (b.dataset.scr === 'scrAlm') renderAlarms();
      if (b.dataset.scr === 'scrMag') { magKey = ''; renderMag(); }
      if (b.dataset.scr === 'scrVar') { varKey = ''; renderVars(); }
    };
  });
  $('btnOrigin').onclick = () => { sim.rel = { ...sim.pos }; addMsg('info', tl('相対座標を 0 にしました')); };

  // ================= 機械操作盤 =================
  document.querySelectorAll('#modeSel button').forEach((b) => { b.onclick = () => setMode(b.dataset.mode); });
  $('btnStart').onclick = cycleStart;
  $('btnHold').onclick = feedHold;
  $('btnReset').onclick = () => { reset(); addMsg('info', tl('リセットしました')); };
  $('btnEmg').onclick = emergency;
  $('btnDoor').onclick = door;
  const tg = (id, key, after) => { const b = $(id); b.onclick = () => { ovr[key] = !ovr[key]; b.classList.toggle('on', ovr[key]); if (after) after(); }; };
  tg('btnSingle', 'single');
  tg('btnSkip', 'skip', () => { if (!isAuto()) compilePreview(); });
  tg('btnOpt', 'opt');
  tg('btnRapidJog', 'rapidJog');
  const fillSel = (id, list, fmt, val, key) => {
    const s = $(id);
    s.innerHTML = list.map((v) => `<option value="${v}"${v === val ? ' selected' : ''}>${fmt(v)}</option>`).join('');
    s.onchange = () => { ovr[key] = +s.value; };
  };
  fillSel('feedOv', FEED_OV, (v) => v + '%', 100, 'feed');
  fillSel('spOv', SP_OV, (v) => v + '%', 100, 'spindle');
  fillSel('jogFeed', JOG_FEEDS, (v) => v + ' mm/min', 500, 'jogFeed');
  $('rapidOv').onchange = (e) => { ovr.rapid = +e.target.value; };
  // ジョグ（押している間だけ）・原点復帰
  document.querySelectorAll('[data-jog]').forEach((b) => {
    const axis = b.dataset.jog[0], dir = b.dataset.jog[1] === '+' ? 1 : -1;
    b.addEventListener('pointerdown', (e) => {
      b.setPointerCapture(e.pointerId);
      if (sim.emg) { addMsg('warn', tl('非常停止中です')); return; }
      if (sim.alarm) { addMsgOnce('jogalm', 'warn', tl('アラーム中です。［RESET］を押してください')); return; }
      if (isAuto() && sim.run !== 'reset' && sim.run === 'run') return;
      if (sim.mode === 'REF') {
        if (dir < 0) { addMsg('warn', tl('原点復帰は ＋ 方向のボタンで行います')); return; }
        if (!sim.ref.z && axis !== 'z') addMsgOnce('refz', 'warn', tl('先に Z 軸を原点復帰すると安全です'));
        sim.refMove = axis;
      } else if (sim.mode === 'JOG') sim.jog = { axis, dir };
      else addMsgOnce('jogmode', 'warn', tl('ジョグはモード［ジョグ］、原点復帰はモード［原点復帰］で行います'));
    });
    const up = () => { if (sim.jog && sim.jog.axis === axis) { sim.jog = null; if (!isAuto()) scheduleCompile(); } };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  });
  // ハンドル（手動パルス発生器）
  const segSel = (id, cb) => {
    const btns = document.querySelectorAll(`#${id} button`);
    btns.forEach((b) => { b.onclick = () => { btns.forEach((x) => x.classList.toggle('on', x === b)); cb(b.dataset.v); }; });
  };
  segSel('hndAxis', (v) => { sim.hnd.axis = v; });
  segSel('hndMul', (v) => { sim.hnd.mul = +v; });
  document.querySelector('#hndAxis button').classList.add('on');
  document.querySelector('#hndMul button').classList.add('on');
  {
    const ticks = $('wheelTicks');
    let html = '';
    for (let i = 0; i < 100; i++) { const a = (i / 100) * Math.PI * 2, r1 = i % 10 ? 50 : 48; html += `<line x1="${Math.sin(a) * r1}" y1="${-Math.cos(a) * r1}" x2="${Math.sin(a) * 55}" y2="${-Math.cos(a) * 55}"/>`; }
    ticks.innerHTML = html;
  }
  let wheelAngle = 0;
  function pulse(n) {
    if (sim.mode !== 'HND') { addMsgOnce('hnd', 'warn', tl('ハンドルはモード［ハンドル］で使います')); return; }
    if (sim.alarm || sim.emg) return;
    sim.hnd.q += n * sim.hnd.mul * 0.001;
    wheelAngle += n * 3.6;
    $('wheelRot').setAttribute('transform', `rotate(${wheelAngle})`);
  }
  {
    const w = $('wheel');
    let drag = null;
    const ang = (e) => { const r = w.getBoundingClientRect(); return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI; };
    w.addEventListener('pointerdown', (e) => { w.setPointerCapture(e.pointerId); drag = { a: ang(e), acc: 0 }; });
    w.addEventListener('pointermove', (e) => {
      if (!drag) return;
      let d = ang(e) - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
      drag.a = ang(e); drag.acc += d;
      const n = Math.trunc(drag.acc / 3.6);
      if (n) { drag.acc -= n * 3.6; pulse(n); }
    });
    w.addEventListener('pointerup', () => { drag = null; });
    w.addEventListener('wheel', (e) => { e.preventDefault(); pulse(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    $('hndPlus').onclick = () => pulse(1);
    $('hndMinus').onclick = () => pulse(-1);
  }
  $('spCW').onclick = () => manualSpindle(1);
  $('spCCW').onclick = () => manualSpindle(-1);
  $('spStop').onclick = () => manualSpindle(0);
  $('clOn').onclick = () => manualCoolant(true);
  $('clOff').onclick = () => manualCoolant(false);

  // ================= シミュレータの設定 =================
  {
    const btns = document.querySelectorAll('#speedSeg button');
    const sel = () => btns.forEach((b) => b.classList.toggle('on', +b.dataset.v === ovr.speed));
    btns.forEach((b) => { b.onclick = () => { ovr.speed = +b.dataset.v; sel(); }; });
    sel();
  }
  document.querySelectorAll('.tabs button').forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
      document.querySelectorAll('.tab').forEach((t) => { t.hidden = t.id !== b.dataset.tab; });
    };
  });
  document.querySelector('.tabs button').classList.add('on');
  // ---- 工具表 ----
  function renderToolTable() {
    const tb = $('toolBody');
    if (tb.contains(document.activeElement)) return;
    tb.innerHTML = '';
    tools.sort((a, b) => a.t - b.t);
    for (const t of tools) {
      const tr = document.createElement('tr');
      if (t.t === sim.tool) tr.className = 'active';
      const opts = Object.entries(TYPE_LABEL).map(([k, v]) => `<option value="${k}"${k === t.type ? ' selected' : ''}>${v}</option>`).join('');
      tr.innerHTML =
        tl('<td><input type="number" min="1" max="99" step="1" value="{0}" data-k="t" title="工具番号"></td>', t.t) +
        `<td><select data-k="type">${opts}</select></td>` +
        tl('<td><input type="number" min="0.5" max="125" step="0.1" value="{0}" data-k="dia" title="工具径 mm"></td>', t.dia) +
        tl('<td><input type="number" min="5" max="250" step="1" value="{0}" data-k="len" title="ホルダからの突出し mm"></td>', t.len) +
        tl('<td><button class="mini del" title="削除">×</button></td>');
      tr.addEventListener('change', (e) => {
        const k = e.target.dataset.k;
        if (!k) return;
        if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中は工具表を変えられません')); renderToolTable(); return; }
        const old = { ...t };
        if (k === 'type') t.type = e.target.value;
        else {
          let v = parseFloat(e.target.value);
          if (k === 't') v = Math.round(v);
          if (!(v > 0)) { e.target.value = t[k]; return; }
          if (k === 't' && tools.some((o) => o !== t && o.t === v)) { addMsg('warn', tl('T{0} はすでに登録されています', v)); e.target.value = t.t; return; }
          t[k] = v;
        }
        if (old.t !== t.t && sim.tool === old.t) sim.tool = t.t;
        toolsChanged([t.t]);
      });
      tr.querySelector('.del').onclick = () => {
        if (t.t === sim.tool) { addMsg('warn', tl('主軸に付いている工具は削除できません')); return; }
        tools = tools.filter((o) => o !== t); toolsChanged([]);
      };
      tb.appendChild(tr);
    }
  }
  function toolsChanged(remeasure) {
    if (tools.length > SPEC.pots + 1) addMsg('warn', tl('マガジンは {0} 本（＋主軸 1 本）までです', SPEC.pots));
    store.set('mcsim2.tools', tools);
    indexTools();
    for (const n of remeasure) { const t = toolOf(n); if (t && n < 100) { ofs.H[n] = SPEC.HOLDER_L + t.len; ofs.D[n] = t.dia / 2; } }
    saveOfs();
    if (document.activeElement) document.activeElement.blur();
    renderToolTable(); renderOfs();
    if (!isAuto()) compilePreview();
  }
  $('btnAddTool').onclick = () => { let n = 1; while (toolIdx[n]) n++; tools.push({ t: n, type: 'flat', dia: 10, len: 50 }); toolsChanged([n]); };
  $('btnDefTools').onclick = () => { tools = DEFAULT_TOOLS.map((t) => ({ ...t })); if (!toolIdx[sim.tool]) sim.tool = 1; toolsChanged(tools.map((t) => t.t)); };
  // ---- 素材 ----
  $('stX').value = cfg.stock.x; $('stY').value = cfg.stock.y; $('stZ').value = cfg.stock.z; $('stGrip').value = cfg.stock.grip;
  $('stRes').value = String(cfg.stock.res);
  $('stAutoG54').checked = cfg.autoG54;
  $('stAutoG54').onchange = (e) => { cfg.autoG54 = e.target.checked; saveCfg(); };
  function newWork(msg) {
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中はワークを交換できません（RESET してから）')); return false; }
    if (SI && sim.pos.z - toolLen(sim.tool) < SI.top - SPEC.ZH + 30 + (cfg.stock.z - SI.sz)) {   // 刃先がワークの近く（新しい素材の上面＋30mm より下）
      addMsg('warn', tl('ワークを交換するときは、主軸を上へ逃がしてください（ジョグで +Z、または MDI で G91 G28 Z0.）'));
      return false;
    }
    placeStock();
    sim.removed = 0;
    if (!isAuto()) compilePreview();
    if (msg) addMsg('info', msg);
    return true;
  }
  $('btnStock').onclick = () => {
    const x = +$('stX').value, y = +$('stY').value, z = +$('stZ').value, grip = +$('stGrip').value;
    let res = +$('stRes').value;
    if (!(x >= 10 && y >= 10 && z >= 5 && x <= 500 && y <= 300 && z <= 200 && grip >= 2 && grip <= 40)) {
      addMsg('warn', tl('素材寸法は X 10〜500、Y 10〜300、Z 5〜200 mm、つかみ代は 2〜40 mm で入力してください')); return;
    }
    while ((x / res + 1) * (y / res + 1) > 2.5e6) res *= 2;
    if (res !== +$('stRes').value) addMsg('warn', tl('素材が大きいため分解能を {0} mm にしました', res));
    Object.assign(cfg.stock, { x, y, z, res, grip }); saveCfg();
    newWork(tl('素材を {0}×{1}×{2} mm（つかみ代 {3} mm）にしました', x, y, z, grip));
  };
  $('btnNewWork').onclick = () => newWork(tl('ワークを新品に交換しました'));
  // ---- 表示 ----
  const bindChk = (id, get, set) => { const el = $(id); el.checked = get(); el.onchange = () => { set(el.checked); saveCfg(); }; };
  // 工具経路の表示：設定のチェックと 3D 画面のボタン（キー P）の両方で切り替える
  const setPath = (v) => {
    cfg.view.path = v; saveCfg(); v3.setPathVisible(v);
    $('vPath').checked = v;
    const b = $('btnPath'); b.classList.toggle('on', v); b.textContent = v ? tl('経路 表示') : tl('経路 なし');
  };
  $('vPath').onchange = () => setPath($('vPath').checked);
  $('btnPath').onclick = () => setPath(!cfg.view.path);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'p' && e.key !== 'P') return;
    const t = e.target;
    if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.tagName === 'SELECT')) return;   // 入力中は無視
    setPath(!cfg.view.path);
  });
  setPath(cfg.view.path);
  bindChk('vDepth', () => cfg.view.depth, (v) => { cfg.view.depth = v; stock.depthColor = v; stock.markAll(); });
  bindChk('vChips', () => cfg.view.chips, (v) => { cfg.view.chips = v; if (!v) v3.clearChips(); });
  $('btnClearChips').onclick = () => v3.clearChips();
  bindChk('pNeedM29', () => cfg.needM29, (v) => { cfg.needM29 = v; if (!isAuto()) compilePreview(); });
  bindChk('pLinRapid', () => cfg.linRapid, (v) => { cfg.linRapid = v; if (!isAuto()) compilePreview(); });
  bindChk('pResetCommons', () => cfg.resetCommons, (v) => { cfg.resetCommons = v; });
  bindChk('pNeedRef', () => cfg.needRef, (v) => { cfg.needRef = v; addMsg('info', v ? tl('次に開いたとき（電源投入）から原点復帰が必要になります') : tl('次に開いたときから原点復帰なしで運転できます')); });
  v3.setPathVisible(cfg.view.path);
  $('views').innerHTML = Object.entries(v3.VIEWS).map(([k, v]) => `<button data-v="${k}">${v.name}</button>`).join('');
  $('views').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { coverPick = false; v3.setView(b.dataset.v); coverUI(); } });
  // カバー：全部／手前を外す／なし。消えるのは外装だけで、機械の構造物は残る
  let coverPick = false;   // ボタンで選んだら、運転開始で勝手に外さない
  const coverUI = () => document.querySelectorAll('#covers button').forEach((b) => b.classList.toggle('on', b.dataset.k === v3.cover.mode));
  $('covers').innerHTML = [['full', tl('全部')], ['cut', tl('手前を外す')], ['none', tl('なし')]].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
  $('covers').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { coverPick = true; v3.cover.set(b.dataset.k); coverUI(); } });


  // ================= プログラム一覧（NC のメモリ） =================
  // [{ o: 番号, text }]。選んでいるもの（curO）が左の欄・メモリ運転の対象。ほかは M98 で呼べる
  let progs = [], curO = 0, mainLines = 0, libMap = [];
  const progNum = (text) => { const m = String(text).match(/^\s*O(\d+)/m); return m ? +m[1] : null; };
  const progLabel = (o = curO) => 'O' + String(o).padStart(4, '0');
  const progTitle = (p) => { const m = p.text.match(/^\s*O\d+\s*\(([^)]*)\)/m); return m ? m[1].trim() : ''; };
  const saveProgs = () => { store.set('mcsim2.progs', progs); store.set('mcsim2.cur', curO); };
  const curProg = () => progs.find((p) => p.o === curO);
  const nextFree = (from = 1000) => { let n = from; while (progs.some((p) => p.o === n)) n++; return n; };
  // 一覧の他のプログラム（今のを除く）をつないだもの。行番号から元のプログラムを引けるように libMap を作る
  function libSrc(exceptO) {
    libMap = [];
    let text = '', line = 0;
    for (const p of progs) {
      if (p.o === exceptO) continue;
      const n = p.text.split('\n').length;
      libMap.push({ start: line, end: line + n, o: p.o });
      text += (text ? '\n' : '') + p.text;
      line += n;
    }
    return text;
  }
  function buildSrc() {
    mainLines = ta.value.split('\n').length;
    const lib = libSrc(curO);
    for (const m of libMap) { m.start += mainLines; m.end += mainLines; }
    return lib ? ta.value + '\n' + lib : ta.value;
  }
  function libLine(line) {
    const map = isAuto() && sim.runLib ? sim.runLib.map : libMap;
    const m = map.find((x) => line >= x.start && line < x.end);
    return m ? { label: progLabel(m.o), local: line - m.start, o: m.o } : null;
  }
  // 左の欄の内容を一覧に書き戻す（O 番号を書き換えたら一覧の番号も変える）
  function commitEditor() {
    const p = curProg();
    if (!p) return;
    p.text = ta.value;
    const n = progNum(ta.value);
    if (n !== null && n !== p.o) {
      if (progs.some((q) => q !== p && q.o === n)) addMsgOnce('dupO', 'warn', tl('{0} はすでに一覧にあります（番号は {1} のまま）', progLabel(n), progLabel(p.o)));
      else { p.o = n; curO = n; }
    }
    saveProgs();
    renderProgList();
  }
  function renderProgList() {
    const sel = $('progSel');
    if (document.activeElement === sel) return;
    sel.innerHTML = progs.slice().sort((a, b) => a.o - b.o)
      .map((p) => `<option value="${p.o}"${p.o === curO ? ' selected' : ''}>${progLabel(p.o)}  ${esc(progTitle(p)).slice(0, 26)}</option>`).join('');
  }
  const busy = () => { if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中はプログラムを切り替えられません（RESET してから）')); return true; } return false; };
  function selectProg(o) {
    if (busy()) { renderProgList(); return; }
    commitEditor();
    curO = o;
    ta.value = curProg().text; ta.scrollTop = 0;
    saveProgs(); renderProgList(); renderGutter(); compilePreview();
  }
  /** プログラムを一覧に入れて選ぶ。O 番号が無ければ空いている番号を付ける。戻り値 = 番号（やめたら 0） */
  function addProg(text) {
    if (busy()) return 0;
    let n = progNum(text);
    if (n === null) { n = nextFree(); text = `O${String(n).padStart(4, '0')}\n` + text; }
    const old = progs.find((p) => p.o === n);
    if (old && old.text !== text && !confirm(tl('{0} はすでに一覧にあります。上書きしますか？', progLabel(n)))) return 0;
    commitEditor();
    if (old) old.text = text; else progs.push({ o: n, text });
    curO = n;
    ta.value = text; ta.scrollTop = 0;
    saveProgs(); renderProgList(); renderGutter(); compilePreview();
    return n;
  }
  function askNumber(msg, def) {
    const v = prompt(msg, String(def));
    if (v === null) return 0;
    const n = parseInt(String(v).replace(/^\s*O/i, ''), 10);
    if (!(n >= 1 && n <= 9999)) { addMsg('warn', tl('O 番号は 1〜9999 で入れてください')); return 0; }
    if (progs.some((p) => p.o === n)) { addMsg('warn', tl('{0} はすでに一覧にあります', progLabel(n))); return 0; }
    return n;
  }
  $('progSel').onchange = (e) => selectProg(+e.target.value);
  $('btnNewProg').onclick = () => {
    if (busy()) return;
    const n = askNumber(tl('新しいプログラムの O 番号（1〜9999）'), nextFree());
    if (!n) return;
    addProg(`%\nO${String(n).padStart(4, '0')} (NEW)\nG21 G17 G40 G49 G80 G90\n\nM30\n%`);
    setMode('EDIT');
    ta.focus(); const p = ta.value.indexOf('\n\nM30'); if (p >= 0) ta.setSelectionRange(p + 1, p + 1);
    addMsg('info', tl('{0} を作りました（モード［編集］）', progLabel(n)));
  };
  $('btnCopyProg').onclick = () => {
    if (busy()) return;
    const n = askNumber(tl('{0} をコピーする先の O 番号', progLabel()), nextFree(curO + 1));
    if (!n) return;
    commitEditor();
    const t = curProg().text.replace(/^(\s*)O\d+/m, `$1O${String(n).padStart(4, '0')}`);
    addProg(progNum(t) === n ? t : `O${String(n).padStart(4, '0')}\n` + t);
    addMsg('info', tl('{0} にコピーしました', progLabel(n)));
  };
  $('btnDelProg').onclick = () => {
    if (busy()) return;
    if (progs.length <= 1) { addMsg('warn', tl('最後の 1 本は削除できません')); return; }
    if (!confirm(tl('{0} を削除しますか？（元に戻せません）', progLabel()))) return;
    const o = curO;
    progs = progs.filter((p) => p.o !== o);
    curO = progs.slice().sort((a, b) => a.o - b.o)[0].o;
    ta.value = curProg().text; ta.scrollTop = 0;
    saveProgs(); renderProgList(); renderGutter(); compilePreview();
    addMsg('info', tl('{0} を削除しました', progLabel(o)));
  };
  function initProgs() {
    const saved = store.get('mcsim2.progs', null);
    if (Array.isArray(saved) && saved.length && saved.every((p) => p && p.o > 0 && typeof p.text === 'string')) progs = saved;
    else {
      const t = store.get('mcsim2.code', null) || SAMPLES[0].code();   // 以前の 1 本だけの保存から移す
      progs = [{ o: progNum(t) || 1000, text: t }];
      for (const k of [1, 2]) { const tt = SAMPLES[k].code(), n = progNum(tt); if (!progs.some((p) => p.o === n)) progs.push({ o: n, text: tt }); }
    }
    curO = store.get('mcsim2.cur', progs[0].o);
    if (!curProg()) curO = progs[0].o;
    ta.value = curProg().text;
    saveProgs(); renderProgList();
  }

  // ================= ファイル・サンプル =================
  const sampleSel = $('sampleSel');
  sampleSel.innerHTML = tl('<option value="">サンプルを選ぶ…</option>') + SAMPLES.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
  sampleSel.onchange = () => {
    const i = sampleSel.value;
    sampleSel.value = '';
    if (i === '') return;
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中はプログラムを読み込めません（RESET してから）')); return; }
    if (sim.mode !== 'EDIT') setMode('EDIT');
    const o = addProg(SAMPLES[+i].code());
    if (o) addMsg('info', tl('サンプルを {0} として一覧に入れました: {1}（モードを［編集］にしました）', progLabel(o), SAMPLES[+i].name));
  };
  $('btnOpen').onclick = () => $('fileInput').click();
  $('fileInput').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中は読み込めません')); return; }
      const o = addProg(String(rd.result));
      if (o) addMsg('info', tl('ファイル {0} を {1} として一覧に入れました', file.name, progLabel(o)));
    };
    rd.readAsText(file);
    e.target.value = '';
  };
  $('btnSave').onclick = () => {
    const m = ta.value.match(/^\s*O(\d+)/m);
    const name = (m ? 'O' + m[1] : 'program') + '.nc';
    const url = URL.createObjectURL(new Blob([ta.value], { type: 'text/plain' }));
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  // ---- 状態（工具表・補正・ワーク座標・プログラム一覧・機械の位置・設定）をファイルに保存・読込、初期化 ----
  const STATE_KEYS = ['cfg', 'tools', 'ofs', 'vars', 'progs', 'cur', 'machine'];
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`; };
  $('btnStateSave').onclick = () => {
    commitEditor(); saveMachine(); saveCfg();
    const data = { app: 'mcsim2-state', ver: 1, saved: new Date().toLocaleString('sv-SE').slice(0, 16) };
    for (const k of STATE_KEYS) data[k] = store.get('mcsim2.' + k, null);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `mcsim_state_${stamp()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    addMsg('ok', tl('状態をファイルに保存しました（工具表・補正・ワーク座標・プログラム {0} 本・機械の位置・設定）', progs.length));
  };
  const reopen = (msg) => {   // 保存した値で開き直す（電源の入れ直しと同じ）
    noAutoSave = true;
    sessionStorage.setItem('mcsim2.reopenMsg', msg);
    location.reload();
  };
  $('btnStateLoad').onclick = () => {
    if (isAuto() && sim.run !== 'reset') { addMsg('warn', tl('運転中は読み込めません（RESET してから）')); return; }
    $('stateInput').click();
  };
  $('stateInput').onchange = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      let d;
      try { d = JSON.parse(String(rd.result)); } catch (er) { d = null; }
      if (!d || d.app !== 'mcsim2-state') { addMsg('warn', tl('{0} はこのシミュレータの状態ファイルではありません', file.name)); return; }
      if (!confirm(tl('{0} の状態を読み込みます。今の工具表・補正・ワーク座標・プログラム一覧は置き換わります（ページを開き直します）。よろしいですか？', file.name))) return;
      for (const k of STATE_KEYS) { if (d[k] !== null && d[k] !== undefined) store.set('mcsim2.' + k, d[k]); }
      reopen(tl('状態ファイル {0} を読み込みました（保存 {1}）。ワークは新品です', file.name, String(d.saved || '').slice(0, 16).replace('T', ' ')));
    };
    rd.readAsText(file);
  };
  $('btnInit').onclick = () => {
    if (!confirm(tl('初期化します：機械の位置・主軸の工具（T1）・ワーク（新品）・ワーク座標（G54 は素材の左手前上面、ほかは 0）・工具補正（工具表から測り直し）・マクロ変数 #500〜・加工数を最初の状態に戻します。\nプログラム一覧と工具表、素材の寸法、表示やパラメータの設定はそのままです。よろしいですか？'))) return;
    commitEditor();
    const z = () => new Array(100).fill(0);
    const o = { wcs: {}, H: z(), Hw: z(), D: z(), Dw: z() };
    for (let g = 54; g <= 59; g++) o.wcs[g] = { x: 0, y: 0, z: 0 };
    o.wcs[54] = { x: +S0.x.toFixed(3), y: +S0.y.toFixed(3), z: +S0.z.toFixed(3) };
    for (const t of tools) if (t.t < 100) { o.H[t.t] = SPEC.HOLDER_L + t.len; o.D[t.t] = t.dia / 2; }
    store.set('mcsim2.ofs', o);
    store.set('mcsim2.vars', {});
    store.set('mcsim2.machine', { pos: { x: -262.47, y: -171.32, z: -118.65 }, tool: toolIdx[1] ? 1 : (tools[0] ? tools[0].t : 0) });
    reopen(tl('初期化しました（機械の位置・ワーク・ワーク座標・工具補正・マクロ変数）'));
  };
  $('btnHelp').onclick = () => { $('helpDlg').hidden = false; };
  $('btnCodes').onclick = () => { $('codesDlg').hidden = false; };
  $('helpClose').onclick = () => { $('helpDlg').hidden = true; };
  document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => { $(b.dataset.close).hidden = true; }; });
  for (const id of ['helpDlg', 'codesDlg']) $(id).onclick = (e) => { if (e.target.id === id) $(id).hidden = true; };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('helpDlg').hidden = true; $('codesDlg').hidden = true; } });

  // ================= 毎フレーム =================
  function machineState(dt) {
    const a = isAuto() && sim.curStep ? sim.curStep.actions[sim.ai] : null;
    let atc = null, shutter = 0;
    if (a && sim.curStep.actions.some((q, i) => i >= sim.ai && q.type === 'toolchange')) shutter = 0.01;   // 交換位置へ戻る間に開け始める
    if (a && a.type === 'toolchange' && sim.as && sim.as.tc) {
      const el = sim.as.T - sim.as.left - ORIENT_T;   // 最初にオリエンテーション、そのあとアーム
      shutter = Math.min(1, 1 + el / ORIENT_T);   // アームが動き始めるまでに開ききる
      if (el >= 0) atc = { u: Math.min(1, el / ATC_T), prev: a.from, next: a.tool };
    }
    const m = sim.curStep && sim.curStep.snap && isAuto() ? sim.curStep.snap : sim.modal;
    const off = offOf(m);
    const ab = { x: sim.pos.x - off.x, y: sim.pos.y - off.y, z: sim.pos.z - off.z };
    const s = sim.curStep;
    const title = sim.emg ? tl('EMG 非常停止') : sim.alarm ? 'ALARM' : { run: tl('自動運転中'), hold: tl('フィードホールド'), stop: tl('停止'), reset: sim.mode }[sim.run];
    const color = sim.emg || sim.alarm ? '#b3261e' : sim.run === 'run' ? '#2f6b3f' : sim.run === 'hold' || sim.run === 'stop' ? '#9a7b00' : '#3a4a5c';
    return {
      pos: sim.pos, toolNo: sim.tool, tools: toolIdx, spin: Math.sign(sim.sAct), S: Math.abs(sim.sAct), cool: sim.cool, door: sim.door,
      atc, shutter, tsel: sim.tsel, removed: cfg.view.chips ? sim.frameRemoved : 0,
      probeLed: !isProbe(sim.tool) ? 'off' : (probeLit() || sim.touching) ? 'hit' : 'ready',
      heightAt: (x, y) => stock.heightAt(x, y),
      lamp: sim.emg || sim.alarm ? 'alarm' : sim.run === 'run' ? 'run' : (sim.run === 'hold' || sim.run === 'stop' || sim.done) ? 'stop' : 'off',
      screen: uiTick ? {
        title, color, o: progLabel(), block: s && isAuto() ? s.text : '',
        x: +ab.x.toFixed(3), y: +ab.y.toFixed(3), z: +ab.z.toFixed(3), t: sim.tool, s: Math.round(Math.abs(sim.sAct)), f: Math.round(sim.run === 'run' || sim.moving ? sim.feedNow : 0),
        status: `${$('stMode').textContent} ${$('stRun').textContent} ${$('stMtn').textContent} ${$('stAlm').textContent}`,
      } : lastScreen,
    };
  }
  let lastScreen = {}, uiTick = false;
  let last = performance.now(), lastUI = 0, runWas = '';
  // プローブのランプ：触れてから 0.5 秒は赤（時計は画面のコマの時刻。1 コマずつ撮る録画でも同じ長さに見える）
  const probeLit = () => (sim.clock || performance.now()) - sim.probeT < 500;
  function frame(now) {
    sim.clock = now;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    sim.frameRemoved = 0;
    const t0 = sim.time;
    if (!sim.emg) {
      if (sim.run === 'run' && !sim.alarm) advance(dt);
      manual(dt);
    }
    // 主軸の加減速（自動運転中はシミュレーションの時間で）
    const tgt = sim.emg ? 0 : sim.spin * sim.S * ovr.spindle / 100;
    const ds = SPN_ACC * (sim.run === 'run' ? Math.max(sim.time - t0, 0) : dt);
    sim.sAct += Math.sign(tgt - sim.sAct) * Math.min(Math.abs(tgt - sim.sAct), ds);
    // 扉（ゆっくり開閉）
    if (sim.door !== sim.doorTarget) sim.door += Math.sign(sim.doorTarget - sim.door) * Math.min(Math.abs(sim.doorTarget - sim.door), dt * 1.2);
    if (sim.run === 'run' && runWas !== 'run' && !coverPick && v3.cover.mode === 'full') { v3.cover.set('cut'); coverUI(); }   // 運転を始めたら、加工が見えるように手前を外す
    runWas = sim.run;
    const stockCut = !!(stock && stock.dirty);
    if (stock) stock.update();
    uiTick = now - lastUI > 80;
    if (uiTick) sim.touching = isProbe(sim.tool) && !atcBusy() && ballHit(sim.pos, sim.tool, 0.003);
    const st = machineState(dt); st.stockCut = stockCut;
    if (uiTick) lastScreen = st.screen;
    v3.update(st, dt);
    v3.render();
    if (uiTick) { updateUI(); lastUI = now; }
    requestAnimationFrame(frame);
  }

  function atcBusy() { const a = isAuto() && sim.curStep ? sim.curStep.actions[sim.ai] : null; return !!(a && a.type === 'toolchange' && sim.as); }

  // ---- 左の欄の幅（境目をドラッグ。保存して次も同じ幅） ----
  {
    const lay = document.querySelector('.layout'), sp = $('split'), DEF = 340;
    const clamp = (w) => Math.max(240, Math.min(w, window.innerWidth - 410 - 320));
    const apply = (w) => lay.style.setProperty('--left-w', clamp(w) + 'px');
    const saved = store.get('mcsim2.leftW', DEF);
    apply(saved);
    let drag = null;
    sp.addEventListener('pointerdown', (e) => {
      sp.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, w: lay.querySelector('.panel.left').getBoundingClientRect().width };
      document.body.classList.add('splitting');
    });
    sp.addEventListener('pointermove', (e) => { if (drag) apply(drag.w + e.clientX - drag.x); });
    const end = () => {
      if (!drag) return;
      drag = null; document.body.classList.remove('splitting');
      store.set('mcsim2.leftW', Math.round(lay.querySelector('.panel.left').getBoundingClientRect().width));
      positionHL();
    };
    sp.addEventListener('pointerup', end);
    sp.addEventListener('pointercancel', end);
    sp.addEventListener('dblclick', () => { apply(DEF); store.set('mcsim2.leftW', DEF); });
    window.addEventListener('resize', () => apply(store.get('mcsim2.leftW', DEF)));
  }

  // ================= 起動 =================
  initProgs();
  if (newMacros) installProbeMacros(false);
  {   // 測定マクロの版が上がったら（コメント付きの版など）、一覧の O9701〜O9708 を入れ替える
    const ver = store.get('mcsim2.macroVer', 1);
    if (ver < PROBE_MACROS_VERSION) {
      installProbeMacros(true);
      store.set('mcsim2.macroVer', PROBE_MACROS_VERSION);
      if (curO >= 9701 && curO <= 9708) ta.value = curProg().text;
      if (!newMacros) setTimeout(() => addMsg('info', tl('測定マクロ O9701〜O9708 を、処理のまとまりごとにコメントを入れた版に入れ替えました')), 0);
    }
  }
  saveCfg();
  placeStock();
  renderToolTable(); renderOfs(); renderWcs(); renderAlarms();
  setMode(refAll() ? 'MEM' : 'REF');
  setRun('reset');
  renderGutter();
  compilePreview();
  v3.setView('all'); coverUI();
  v3.resize();
  if (!refAll()) addMsg('info', tl('電源投入（インクリメンタル検出器）。まず原点復帰：モード［原点復帰］で ＋Z → ＋X → ＋Y を押します'));
  else addMsg('info', tl('電源投入。アブソリュート検出器なので、電源を切る前の位置から原点復帰なしで運転できます'));
  { const m = sessionStorage.getItem('mcsim2.reopenMsg'); if (m) { sessionStorage.removeItem('mcsim2.reopenMsg'); addMsg('ok', m); } }
  window.__sim = sim; window.__v3 = v3; window.__api = { cycleStart, reset, setMode, door, get stock() { return stock; }, ofs, compilePreview, get preview() { return preview; }, ovr };
  requestAnimationFrame(frame);
})();
