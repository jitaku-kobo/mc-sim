/* 機械の足まわり（3 軸用）：ベッド・オイルパン・サドル・X/Y の送り・テレスコカバー・クーラントの流れ。
   見た目だけで、当たり判定・加工には使わない。座標は世界座標（x = 右、y = 奥、z = 上、mm）。
   液の道すじ：カバーの屋根・テーブル → ベッド両脇の斜面 → 左右の溝（奥へ下がる）→ 左の溝はベッドの後ろの下をくぐって右へ → 右の溝の奥の口 → チップコンベヤ */
(function (global) {
  'use strict';
  const THREE = global.THREE;

  // ================= 寸法 =================
  const PAN = {
    y0: -515, y1: 1346,          // 手前・奥の端
    xb: 426, zb: 540,            // 斜面の上端（ベッドの縁の下）
    xi: 680, zi: 330,            // 斜面の下端 = 溝の内側の縁
    xo: 865,                     // 溝の外側の縁
    xw: 1004, zw: 640, zt: 700,  // 外側の斜面の上端と、立ち上がりの上端
    cy0: 1145, cy1: 1325,        // 後ろの横の溝（ベッドの下をくぐる）
  };
  const SAD = { y0: -160, y1: 130, x: 600, cap: 720 };   // サドル（前後）、X カバーの外側の端
  const BASE = 250;              // テーブルの下の台の半幅（X カバーの内側の端が付く）
  const COLY = 432;              // Y の後ろカバーの奥の端（コラムの前の板）
  const XC = { W: 200, h: 146, ridge: 30, z: 690, len: 170, n: 5, st: 4 };
  const YC = { W: 456, h: 120, ridge: 45, z: 535, st: 4 };
  const troughZ = (x, y) => {    // 溝の底の高さ（左は 300→215、右は 300→195、横の溝は左から右へ）
    const t = Math.min(1, Math.max(0, (y - PAN.y0) / (PAN.y1 - PAN.y0)));
    return 300 - t * (x < 0 ? 85 : 105);
  };
  const crossZ = (x) => 204 - (x + PAN.xi) / (2 * PAN.xi) * 8;
  const slopeZ = (ax) => PAN.zb - (ax - PAN.xb) * (PAN.zb - PAN.zi) / (PAN.xi - PAN.xb);
  const outZ = (ax) => PAN.zi + (ax - PAN.xo) * (PAN.zw - PAN.zi) / (PAN.xw - PAN.xo);
  /** 機内の (x, y) で液や切りくずが当たる面の高さ。ox・oy = テーブル・サドルのずれ */
  function floorAt(x, y, ox, oy) {
    const ax = Math.abs(x), ly = y - oy;
    if (ax < SAD.cap && Math.abs(ly) < XC.W + 5) return XC.z + XC.h - Math.abs(ly) / XC.W * XC.ridge;
    if (y < PAN.y0 || y > PAN.y1 || ax > PAN.xw) return 640;
    if (ax < YC.W) return y < COLY ? YC.z + YC.h - ax / YC.W * YC.ridge : 640;
    if (ax < PAN.xi) return slopeZ(ax);
    return ax < PAN.xo ? troughZ(x, y) : outZ(ax);
  }

  /** パンの上の切りくずが流れる向きと速さ [vx, vy] mm/s */
  function drift(x, y, ox, oy) {
    const ax = Math.abs(x), s = x < 0 ? -1 : 1, ly = y - oy;
    if (ax < SAD.cap && Math.abs(ly) < XC.W + 5) return [0, (ly < 0 ? -1 : 1) * 260];
    if (ax >= PAN.xo - 12) return [-s * 420, 0];
    if (x < -PAN.xi + 10 && ax >= PAN.xi) return y > PAN.cy0 + 90 ? [300, 0] : [ax < 740 ? -60 : 0, 170];
    if (y > PAN.cy0 && x < PAN.xi + 40) return [300, 0];
    return ax < PAN.xi + 12 ? [s * (ax < PAN.xb ? 260 : 520), 0] : [0, 150];
  }

  /** o: { scene, fix（動かない構造物）, saddleG, tableG, tableB, M, env, mk, boxAt, prof, pack, TT, yEnd（ベッドの奥の端） } */
  function create(o) {
    const { scene, fix, saddleG, tableG, tableB, M, env, mk, boxAt, pack, TT, yEnd } = o;
    const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
    const cyl = (r, h, ax, s = 24) => { const g = new THREE.CylinderGeometry(r, r, h, s); return ax === 'x' ? g.rotateZ(Math.PI / 2) : ax === 'z' ? g.rotateX(Math.PI / 2) : g; };
    const mat = (color, roughness, metalness, k = 0.8) => new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: env, envMapIntensity: k });
    const sheet = mat(0x9aa4ad, 0.4, 0.72), sheetIn = mat(0x87919b, 0.46, 0.7), cover = mat(0xb4bcc3, 0.3, 0.85, 0.9), rail = mat(0xd3d8dc, 0.2, 0.95, 1);
    const block = mat(0x59626b, 0.35, 0.8), rubber = mat(0x17191c, 0.75, 0.05), bolt = mat(0x33393f, 0.4, 0.8), cast = mat(0x7d888b, 0.62, 0.2, 0.55), motor = mat(0x23282d, 0.45, 0.35), belt = mat(0x6d767e, 0.38, 0.85), pipeM = mat(0xc4cace, 0.25, 0.9, 1);
    [sheet, sheetIn].forEach((m) => { m.side = THREE.DoubleSide; m.shadowSide = THREE.BackSide; });
    const lineM = new THREE.LineBasicMaterial({ color: 0x3a4248, transparent: true, opacity: 0.4 });
    const edge = (m) => { m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 25), lineM)); return m; };
    /** (x, z) の輪郭を、y の a から b まで押し出す */
    function profY(parent, pts, a, b, m, bev = 0) {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0], q[1]))), { depth: b - a - 2 * bev, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2 });
      g.rotateX(Math.PI / 2); g.translate(0, b - bev, 0);
      const q = edge(mk(g, m)); parent.add(q); return q;
    }
    /** 4 つの角（反時計回り）で板を作る。厚みは板金の裏側へ t */
    function quad(parent, p, m) {
      const g = new THREE.BufferGeometry(), a = [];
      for (const i of [0, 1, 2, 0, 2, 3]) a.push(...p[i]);
      g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals();
      const q = edge(mk(g, m)); parent.add(q); return q;
    }

    // ================= ベッド（鋳物）：上はガイドの幅だけ、両脇はパンの斜面の下に入る =================
    const BY0 = -500, BT = 554;
    profY(fix, [[-425, BT], [-425, 510], [-600, 362], [-600, 90], [600, 90], [600, 362], [425, 510], [425, BT]], BY0, 1120, M.cast, 4);
    profY(fix, [[-425, BT], [-425, 510], [-540, 412], [-540, 400], [540, 400], [540, 412], [425, 510], [425, BT]], 1121, yEnd, M.cast, 4);   // 後ろは下を空けて横の溝を通す
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -400 + i * 280; boxAt(fix, [Math.min(s * 598, s * 632), y, 90], [Math.max(s * 598, s * 632), y + 36, 350], M.cast, 0x3a4248); }
    for (const x of [-520, 0, 520]) for (const y of [-410, 330, 1040]) { fix.add(mk(cyl(62, 24, 'z', 32), M.dark, [x, y, 12])); fix.add(mk(cyl(24, 70, 'z'), M.steel, [x, y, 58])); }

    // ================= オイルパン（板金） =================
    const { y0, y1, xb, zb, xi, zi, xo, xw, zw, zt, cy0, cy1 } = PAN;
    for (const s of [-1, 1]) {
      const T = (y) => troughZ(s, y), f = s > 0 ? (a) => a : (a) => a.slice().reverse();
      quad(fix, f([[s * xb, y0, zb], [s * xi, y0, zi], [s * xi, y1, zi], [s * xb, y1, zb]]), sheet);           // ベッド側の急な斜面
      quad(fix, f([[s * xo, y0, zi], [s * xw, y0, zw], [s * xw, y1, zw], [s * xo, y1, zi]]), sheet);           // 外側の斜面
      quad(fix, f([[s * xi, y0, T(y0)], [s * xo, y0, T(y0)], [s * xo, y1, T(y1)], [s * xi, y1, T(y1)]]), sheetIn);   // 溝の底（奥へ下がる）
      quad(fix, f([[s * xi, y0, zi], [s * xi, y0, T(y0)], [s * xi, cy0, T(cy0)], [s * xi, cy0, zi]]), sheetIn); // 溝の内側の壁（奥は横の溝の口）
      quad(fix, f([[s * xo, y0, T(y0)], [s * xo, y0, zi], [s * xo, y1, zi], [s * xo, y1, T(y1)]]), sheetIn);
      boxAt(fix, [Math.min(s * xw, s * (xw + 3)), y0, zw], [Math.max(s * xw, s * (xw + 3)), y1, zt], sheet, 0x3a4248);        // 立ち上がりと、内側へ折った水返し
      boxAt(fix, [Math.min(s * xw, s * (xw - 26)), y0, zt - 3], [Math.max(s * xw, s * (xw - 26)), y1, zt], sheet);
      // 板の継ぎ目（重ね代）と、とめるボルト
      const ang = Math.atan2(zb - zi, xi - xb), L = Math.hypot(xi - xb, zb - zi), aO = Math.atan2(zw - zi, xw - xo), LO = Math.hypot(xw - xo, zw - zi);
      for (const y of [-60, 400, 860]) {
        const a = mk(box(L - 6, 34, 3), sheet, [s * (xb + xi) / 2, y, (zb + zi) / 2 + 2]); a.rotation.y = s * ang; fix.add(edge(a));
        const b = mk(box(LO - 6, 34, 3), sheet, [s * (xo + xw) / 2, y, (zi + zw) / 2 + 2]); b.rotation.y = -s * aO; fix.add(edge(b));
        for (const k of [0.15, 0.5, 0.85]) {
          const c = mk(cyl(7, 5, 'z', 6), bolt, [s * (xb + (xi - xb) * k), y, zb + (zi - zb) * k + 5]); c.rotation.y = s * ang; fix.add(c);
          const d = mk(cyl(7, 5, 'z', 6), bolt, [s * (xo + (xw - xo) * k), y, zi + (zw - zi) * k + 5]); d.rotation.y = -s * aO; fix.add(d);
        }
      }
      // 洗浄の配管：外側の斜面の上から液を流して、切りくずを溝へ押し流す
      fix.add(mk(cyl(13, y1 - y0 - 90, 'y'), pipeM, [s * 966, (y0 + y1) / 2, 628]));
      for (let i = 0; i < 6; i++) {
        const y = -400 + i * 300, n = mk(new THREE.CylinderGeometry(7, 11, 34, 12), pipeM, [s * 951, y, 612]);
        n.rotation.z = s * -2.3 + Math.PI; fix.add(n); fix.add(mk(cyl(17, 22, 'y', 6), bolt, [s * 966, y, 628]));
        if (i % 2) boxAt(fix, [Math.min(s * 966, s * xw), y + 60, 622], [Math.max(s * 966, s * xw), y + 84, 634], sheet);
      }
      for (const y of [-380, 380, 1060]) boxAt(fix, [Math.min(s * 838, s * 862), y, 0], [Math.max(s * 838, s * 862), y + 40, T(y) - 2], M.dark);   // パンの脚
    }
    quad(fix, [[-xi, cy0, crossZ(-xi)], [xi, cy0, crossZ(xi)], [xi, cy1, crossZ(xi)], [-xi, cy1, crossZ(-xi)]], sheetIn);
    for (const y of [cy0, cy1]) quad(fix, [[-xi, y, crossZ(-xi)], [xi, y, crossZ(xi)], [xi, y, 330], [-xi, y, 330]], sheetIn);
    // 手前と奥の板。右の奥は、コンベヤへ落ちる口を空ける
    const end = (y, pts) => profY(fix, pts, y - 1.5, y + 1.5, sheet);
    end(y0, [[-xw, zt], [-xw, 270], [xw, 270], [xw, zt], [900, zt], [820, 610], [-820, 610], [-900, zt]]);
    boxAt(fix, [-820, y0, 607], [820, y0 + 22, 610], sheet);                                  // 手前の水返し
    end(y1, [[-xw, zt], [-xw, 200], [xi, 200], [xi, zi], [xo, zi], [xo, 200], [xw, 200], [xw, zt]]);

    // 右の溝：ヒンジベルトの切りくずコンベヤ（ベルトの板・さん・横の羽根）
    {
      const n = 46, p = (y1 - y0 - 20) / n, a = Math.atan2(105, y1 - y0);
      for (let i = 0; i < n; i++) {
        const y = y0 + 14 + p * (i + 0.5), z = troughZ(1, y) + 14;
        const b = mk(box(162, p - 5, 5), belt, [772, y, z]); b.rotation.x = -a; fix.add(b);
        const h = mk(cyl(4.5, 166, 'x', 8), bolt, [772, y + p / 2, z]); fix.add(h);
        if (i % 6 === 3) fix.add(mk(box(150, 4, 24), belt, [772, y, z + 13]));
        for (const s of [-1, 1]) fix.add(mk(box(3, p + 6, 26), belt, [772 + s * 83, y, z + 10]));
      }
    }
    // 左の溝：コイルコンベヤ（ばねの形のらせん）。クーラントが出ている間は回る
    class Coil extends THREE.Curve {
      constructor(r, L, pitch) { super(); this.r = r; this.L = L; this.n = L / pitch; }
      getPoint(t, v = new THREE.Vector3()) { const a = t * this.n * Math.PI * 2; return v.set(Math.cos(a) * this.r, t * this.L, Math.sin(a) * this.r); }
    }
    const coilM = mat(0x8b949c, 0.35, 0.9), coilTilt = new THREE.Group(), LC = cy1 - y0 - 60;
    coilTilt.position.set(-772, y0 + 30, troughZ(-1, y0 + 30) + 58); coilTilt.rotation.x = -Math.atan2(85, y1 - y0); scene.add(coilTilt);
    const coil = mk(new THREE.TubeGeometry(new Coil(46, LC, 82), Math.round(LC / 82) * 16, 6, 6), coilM); coilTilt.add(coil);
    fix.add(mk(cyl(34, 40, 'y'), motor, [-772, y0 - 8, troughZ(-1, y0) + 58]));

    // ガイド・ねじ・モータは、カバーを付けている間は見えないので描かない（カバー［なし］のときだけ出す）
    const inF = new THREE.Group(), inS = new THREE.Group(), inT = new THREE.Group(); scene.add(inF); saddleG.add(inS); tableG.add(inT);
    // ================= Y の送り（ベッドの上） =================
    const bolts = (parent, xs, ys, z, r = 6) => { for (const x of xs) for (const y of ys) parent.add(mk(cyl(r, 3, 'z', 10), bolt, [x, y, z])); };
    const steps = (a, b, d) => { const r = []; for (let v = a; v <= b; v += d) r.push(v); return r; };
    /** レールの断面：くびれのある形 */
    const railPts = (c, w, z0, z1) => { const h = z1 - z0; return [[c - w, z0], [c + w, z0], [c + w, z0 + h * 0.35], [c + w * 0.72, z0 + h * 0.52], [c + w, z0 + h * 0.72], [c + w, z1], [c - w, z1], [c - w, z0 + h * 0.72], [c - w * 0.72, z0 + h * 0.52], [c - w, z0 + h * 0.35]]; };
    for (const s of [-1, 1]) {
      boxAt(inF, [s * 330 - 40, -494, BT + 3], [s * 330 + 40, 428, BT + 8], cast);
      profY(inF, railPts(s * 330, 22, BT + 8, 592), -492, 426, rail);
    }
    bolts(inF, [-330, 330], steps(-470, 410, 80), 592);
    const SY = 592;
    inF.add(mk(cyl(17, 900, 'y'), rail, [0, -22, SY]));
    for (const y of [-470, 408]) { boxAt(inF, [-75, y - 22, BT + 3], [75, y + 22, 632], cast, 0x3a4248); inF.add(mk(cyl(32, 50, 'y'), bolt, [0, y, SY])); }

    // ================= サドル（鋳物） =================
    profY(saddleG, [[-404, 626], [404, 626], [430, 646], [SAD.x - 6, 682], [SAD.x - 6, 712], [-SAD.x + 6, 712], [-SAD.x + 6, 682], [-430, 646]], SAD.y0, SAD.y1, cast, 6);
    for (const x of [-500, -300, -100, 100, 300, 500]) profY(saddleG, [[x - 9, Math.abs(x) > 430 ? 672 : 634], [x + 9, Math.abs(x) > 430 ? 672 : 634], [x + 9, 706], [x - 9, 706]], SAD.y0 - 12, SAD.y0 + 4, cast);
    for (const s of [-1, 1]) {
      for (const y of [-110, 80]) {                                                  // Y のブロック
        boxAt(inS, [s * 330 - 46, y - 44, 568], [s * 330 + 46, y + 44, 622], block, 0x22282e);
        for (const e of [-1, 1]) boxAt(inS, [s * 330 - 45, y + e * 44 - 5, 569], [s * 330 + 45, y + e * 44 + 5, 616], rubber);
      }
    }
    boxAt(inS, [-58, -55, 562], [58, 45, 640], cast, 0x3a4248); inS.add(mk(cyl(34, 130, 'y'), pipeM, [0, -5, SY]));   // Y のナット

    // ================= X の送り（サドルの上）：リニアガイド・ボールねじ・モータ =================
    const RY = [-107, 77], SX = 754, SXY = -15;       // レールの Y、ねじの高さと Y
    for (const y of RY) {
      boxAt(inS, [-590, y - 34, 716], [590, y + 34, 723], cast);
      const g = new THREE.Shape(railPts(0, 17, 0, 29).map((q) => new THREE.Vector2(q[0], q[1])));
      const r = mk(new THREE.ExtrudeGeometry(g, { depth: 1170, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, -585, 1, 0, 0, y, 0, 1, 0, 723, 0, 0, 0, 1)), rail); inS.add(edge(r));
    }
    bolts(inS, steps(-560, 560, 70), RY, 752, 5.5);
    inS.add(mk(cyl(16, 1180, 'x'), rail, [0, SXY, SX]));
    for (const s of [-1, 1]) { boxAt(inS, [s * 575 - 22, SXY - 48, 718], [s * 575 + 22, SXY + 48, 796], cast, 0x3a4248); inS.add(mk(cyl(30, 54, 'x'), bolt, [s * 575, SXY, SX])); for (const y of [-34, 34]) inS.add(mk(cyl(6, 8, 'z', 6), bolt, [s * 575, SXY + y, 799])); }
    boxAt(inS, [598, SXY - 46, 712], [658, SXY + 46, 798], cast, 0x3a4248);                                  // カップリングの箱
    boxAt(inS, [658, SXY - 48, SX - 48], [780, SXY + 48, SX + 40], motor, 0x000000); boxAt(inS, [780, SXY - 40, SX - 40], [812, SXY + 40, SX + 34], rubber, 0x000000);   // X のサーボモータ
    // テーブルの下の台・ブロック・ナット
    profY(tableB, [[-BASE + 4, 786], [BASE - 4, 786], [BASE - 4, TT - 96], [-BASE + 4, TT - 96]], -172, 172, cast, 3);
    for (const y of RY) for (const x of [-185, 185]) {
      boxAt(inT, [x - 56, y - 38, 735], [x + 56, y + 38, 784], block, 0x22282e);
      for (const e of [-1, 1]) boxAt(inT, [x + e * 56 - 5, y - 37, 736], [x + e * 56 + 5, y + 37, 779], rubber);
      for (const a of [-34, 34]) for (const b of [-26, 26]) inT.add(mk(cyl(4, 4, 'z', 6), bolt, [x + a, y + b, 785]));
    }
    inT.add(mk(cyl(31, 120, 'x'), pipeM, [0, SXY, SX])); boxAt(inT, [-30, SXY - 42, 728], [30, SXY + 42, 790], cast, 0x3a4248);

    [inF, inS, inT].forEach((g) => pack(g));

    // ================= テレスコカバー =================
    /** 山形の断面の 1 段。長さは +x に 0〜len、幅は y、高さは z。先の端に折り返しとワイパー */
    function stage(W, h, ridge, len) {
      const pts = (d) => [[-W - d, 0], [W + d, 0], [W + d, h - ridge + d], [0, h + d], [-W - d, h - ridge + d]];
      const flat = (d) => ridge ? pts(d) : [[-W - d, 0], [W + d, 0], [W + d, h - 8 + d], [W - 8 + d, h + d], [-W + 8 - d, h + d], [-W - d, h - 8 + d]];
      const ex = (d, a, b) => new THREE.ExtrudeGeometry(new THREE.Shape(flat(d).map((q) => new THREE.Vector2(q[0], q[1]))), { depth: b - a, bevelEnabled: false })
        .applyMatrix4(new THREE.Matrix4().set(0, 0, 1, a, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
      const g = new THREE.Group(), lip = ridge ? 1.6 : 1;
      g.add(new THREE.Mesh(ex(0, 0, len - 18), cover)); g.add(new THREE.Mesh(ex(lip, len - 18, len - 5), cover)); g.add(new THREE.Mesh(ex(lip * 0.6, len - 5, len), rubber));
      pack(g); return g.children.map((c) => ({ g: c.geometry, m: c.material }));
    }
    const tele = new THREE.Group(); scene.add(tele);
    const teleT = new THREE.Group(), teleS = new THREE.Group(); tableG.add(teleT); saddleG.add(teleS);
    const _p = new THREE.Vector3(), _q = new THREE.Matrix4(), _s = new THREE.Vector3();
    /** 段の組。sets = [{ R（向き）, n, len, W, h, st }]、put(k, 位置, 全長) で並べる */
    function telescope(geo, len0, sets) {
      const total = sets.reduce((a, s) => a + s.n, 0), ms = geo.map((q) => { const m = new THREE.InstancedMesh(q.g, q.m, total); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; tele.add(m); return m; });
      let at = 0; for (const s of sets) { s.at = at; at += s.n; }
      return (k, x, y, z, D) => {
        const s = sets[k], dir = _p.set(1, 0, 0).applyMatrix4(s.R).clone();
        for (let j = 0; j < s.n; j++) {
          const d = s.n > 1 ? j * Math.max(0, D - s.len) / (s.n - 1) : 0, w = (s.W - s.st * j) / s.W, h = (s.h - s.st * j) / s.h;
          _q.copy(s.R).scale(_s.set(s.len / len0, w * (s.kw || 1), h)).setPosition(x + dir.x * d, y + dir.y * d, z + dir.z * d);
          ms.forEach((m) => { m.setMatrixAt(s.at + j, _q); m.instanceMatrix.needsUpdate = true; });
        }
      };
    }
    const rot = (a) => new THREE.Matrix4().makeRotationZ(a);
    const down = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0));
    const tx = telescope(stage(XC.W, XC.h, XC.ridge, XC.len), XC.len, [Math.PI, 0].map((a) => ({ R: rot(a), n: XC.n, len: XC.len, W: XC.W, h: XC.h, st: XC.st })));
    const ty = telescope(stage(YC.W, YC.h, YC.ridge, 120), 120, [{ R: rot(-Math.PI / 2), n: 5, len: 138 }, { R: rot(Math.PI / 2), n: 6, len: 98 }].map((s) => Object.assign(s, { W: YC.W, h: YC.h, st: YC.st })));
    const tz = telescope(stage(248, 22, 0, 200), 200, [{ R: down, n: 3, len: 328, st: 3 }, { R: down, n: 6, len: 118, st: 1.8 }].map((s) => Object.assign(s, { W: 248, h: 22 })));

    // カバーと一緒に外れる板：テーブルの下のスカート、サドルの囲い、X カバーの端の板、モータの箱、コラムの前の板
    const skirt = (W, h, r, z, d) => [[-W - d, z], [W + d, z], [W + d, z + h - r + d], [0, z + h + d], [-W - d, z + h - r + d]];
    const alongX = (parent, a, b, d, m) => {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(skirt(XC.W, XC.h, XC.ridge, XC.z, d).map((q) => new THREE.Vector2(q[0], q[1]))), { depth: b - a, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, a, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
      const q = edge(mk(g, m)); parent.add(q); return q;
    };
    alongX(teleT, -BASE - 4, BASE + 4, 4, cover);
    for (const s of [-1, 1]) {
      alongX(teleS, s > 0 ? SAD.cap - 4 : -SAD.cap - 4, s > 0 ? SAD.cap + 4 : -SAD.cap + 4, 1, cover);
      for (const y of [-150, 150]) teleS.add(mk(cyl(7, 6, 'x', 6), bolt, [s * (SAD.cap + 6), y, 720]));
      boxAt(teleS, [Math.min(s * 596, s * SAD.cap), -196, 684], [Math.max(s * 596, s * SAD.cap), 196, 690], sheet);       // カバーを受ける棚
    }
    boxAt(teleS, [SAD.cap + 4, SXY - 66, 694], [836, SXY + 66, 806], cover, 0x3a4248); boxAt(teleS, [SAD.cap + 4, SXY - 70, 806], [840, SXY + 70, 810], cover);
    for (const z of [715, 785]) teleS.add(mk(cyl(6, 6, 'x', 6), bolt, [839, SXY + 48, z]));
    profY(teleS, skirt(YC.W, YC.h, YC.ridge, YC.z, 5), SAD.y0 - 2, SAD.y1 + 2, cover);
    for (const x of [-380, -200, 200, 380]) teleS.add(mk(cyl(7, 6, 'y', 6), bolt, [x, SAD.y0 - 5, 600]));
    const teleF = new THREE.Group(); tele.add(teleF);
    profY(teleF, skirt(YC.W - 16, YC.h - 16, 39, YC.z, 4), -506, -499, cover);              // Y の前カバーの端の板
    for (const x of [-360, 0, 360]) teleF.add(mk(cyl(7, 6, 'y', 6), bolt, [x, -508, 580]));
    boxAt(teleF, [-262, COLY, 640], [262, 446, 905], cover, 0x3a4248);
    for (const x of [-240, 240]) for (const z of [670, 860]) teleF.add(mk(cyl(7, 6, 'y', 6), bolt, [x, COLY - 2, z]));
    [teleT, teleS, teleF].forEach((g) => pack(g));

    let key = '';
    /** ox・oy = テーブル・サドルのずれ、zh = 主軸頭のサドルの下端、zu = 上端。show = カバーを付けるか。変わったら true */
    function set(ox, oy, zh, zu, show) {
      const k = `${ox},${oy},${zh},${show}`; if (k === key) return false; key = k;
      tele.visible = teleT.visible = teleS.visible = show; inF.visible = inS.visible = inT.visible = !show;
      if (!show) return true;
      tx(0, ox - BASE, oy, XC.z, SAD.cap - BASE + ox); tx(1, ox + BASE, oy, XC.z, SAD.cap - BASE - ox);
      ty(0, 0, oy + SAD.y0, YC.z, oy + SAD.y0 + 500); ty(1, 0, oy + SAD.y1, YC.z, COLY - oy - SAD.y1);
      tz(0, 0, 446, zh, zh - 880); tz(1, 0, 446, 2420, 2420 - zu);
      return true;
    }

    // ================= クーラントの膜：斜面・溝を流れる薄い液 =================
    const tex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      g.fillStyle = 'rgba(255,255,255,0.42)'; g.fillRect(0, 0, 256, 256);
      let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 170; i++) {
        const x = r() * 256, y = r() * 256, L = 30 + r() * 110, w = 1 + r() * 4;
        g.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.5})`; g.lineWidth = w; g.lineCap = 'round';
        for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + r() * 6 - 3, y + dy + L / 2, x + dx, y + dy + L); g.stroke(); }
      }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
    })();
    const filmM = new THREE.MeshStandardMaterial({ color: 0xe6f1f2, roughness: 0.06, metalness: 0.15, envMap: env, envMapIntensity: 1.1, map: tex, transparent: true, opacity: 0, vertexColors: true, depthWrite: false, side: THREE.DoubleSide });
    const film = (() => {
      const P = [], U = [], C = [], I = [];
      /** f(u, v) → [x, y, z, 濃さ]。u = 流れと直角、v = 流れの向き（0 = 上流） */
      const patch = (nu, nv, lu, lv, f) => {
        const b = P.length / 3;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(q[0], q[1], q[2]); C.push(1, 1, 1, q[3]); U.push(i / nu * lu / 260, -j / nv * lv / 260); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
      };
      const G = (y) => Math.exp(-Math.pow((y - 0) / 330, 2)), sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, H = y1 - y0;
      for (const s of [-1, 1]) {
        patch(36, 3, H, 330, (u, v) => { const y = y0 + H * u, ax = xb + 8 + (xi - xb - 8) * v; return [s * ax, y, slopeZ(ax) + 5, G(y) * (0.55 + 0.45 * v)]; });
        patch(48, 3, H, 340, (u, v) => { const y = y0 + H * u, ax = 948 - (948 - xo) * v; return [s * ax, y, outZ(ax) + 5, (0.25 + 0.45 * Math.pow(Math.abs(Math.cos((y + 400) / 300 * Math.PI)), 6)) * sm(v * 4 + 0.3)]; });
        patch(3, 24, xo - xi, H, (u, v) => { const y = y0 + (s > 0 ? H : cy1 - y0) * v; return [s * (xi + 3 + (xo - xi - 6) * u), y, troughZ(s, y) + (s > 0 ? 10 : 16), 0.35 + 0.65 * sm((y + 380) / 500)]; });
      }
      patch(2, 12, cy1 - cy0, 2 * xi, (u, v) => { const x = -xi + 2 * xi * v; return [x, cy0 + 4 + (cy1 - cy0 - 8) * u, crossZ(x) + 12, 0.95]; });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals();
      const m = new THREE.Mesh(g, filmM); m.receiveShadow = true; m.visible = false; m.renderOrder = 1; scene.add(m); return m;
    })();
    let wet = 0;
    /** on = クーラントが出ている。流れている間は true（描き直しが要る） */
    function flow(on, dt) {
      wet = on ? Math.min(1, wet + dt / 1.5) : Math.max(0, wet - dt / 4);   // 出し始めは 1.5 秒で広がり、止めると 4 秒かけて引く
      film.visible = wet > 0; if (!wet) return false;
      filmM.opacity = 0.8 * wet; tex.offset.y = (tex.offset.y + dt * 1.5) % 1;
      if (on) coil.rotation.y -= dt * 2.2;
      return true;
    }
    return { set, flow, floorAt, drift, PAN, SAD, XC };
  }
  global.MCBED = { create, floorAt };
})(window);
