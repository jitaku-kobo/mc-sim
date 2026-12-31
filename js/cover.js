/* 外装カバーと、描画を軽くする道具（3 軸・5 軸で共通）。見た目だけで、当たり判定・加工には使わない。
   座標は世界座標（x = 右、y = 奥、z = 上、mm）。
   ・外して見えなくなるのはカバー（front / left / right / back / roof）だけ。機械の構造物はここに入れない。
   ・操作盤と表示灯は床に立てた柱、制御盤・コンベヤ・タンクは床に置くので、カバーを外しても宙に浮かない。 */
(function (global) {
  'use strict';
  const THREE = global.THREE;
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const cylX = (r, h, s = 32) => new THREE.CylinderGeometry(r, r, h, s).rotateZ(Math.PI / 2);
  const cylY = (r, h, s = 32) => new THREE.CylinderGeometry(r, r, h, s);
  const cylZ = (r, h, s = 32) => new THREE.CylinderGeometry(r, r, h, s).rotateX(Math.PI / 2);
  function mk(geo, m, p, g) {
    const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = o.receiveShadow = true;
    if (g) g.add(o);
    return o;
  }
  const lineM = new THREE.LineBasicMaterial({ color: 0x20262c, transparent: true, opacity: 0.38 });
  function edge(o) { o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), lineM)); return o; }
  /** 2 つの角 a・b で箱を作る */
  function bx(g, a, b, m, e = true) {
    const o = mk(box(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], g);
    return e ? edge(o) : o;
  }

  /** 動かない部品を、材料ごとに 1 つの形へまとめる（描く回数を減らして軽くする）。keep = 別に動く・色が変わるもの */
  function pack(root, keep = []) {
    root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert(), sets = new Map(), old = [];
    (function walk(o) {
      for (const c of o.children) if (!keep.includes(c)) walk(c);
      if (o === root || !o.geometry || !(o.isMesh || o.isLineSegments) || o.isInstancedMesh || o.material.map || (o.material.transparent && !o.isLineSegments)) return;
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld));
      const k = o.isLineSegments ? 'L' + o.material.color.getHex() : o.material.uuid + o.castShadow;
      if (!sets.has(k)) sets.set(k, { o, list: [] });
      sets.get(k).list.push(g); old.push(o);
    })(root);
    for (const o of old) { for (const c of o.children.slice()) if (!old.includes(c)) root.attach(c); o.removeFromParent(); o.geometry.dispose(); }
    for (const { o, list } of sets.values()) {
      const g = new THREE.BufferGeometry();
      for (const a of o.isLineSegments ? ['position'] : ['position', 'normal']) {
        const arr = new Float32Array(list.reduce((n, q) => n + q.attributes[a].array.length, 0));
        let at = 0;
        for (const q of list) { arr.set(q.attributes[a].array, at); at += q.attributes[a].array.length; }
        g.setAttribute(a, new THREE.BufferAttribute(arr, 3));
      }
      list.forEach((q) => q.dispose());
      const n = o.isLineSegments ? new THREE.LineSegments(g, o.material) : new THREE.Mesh(g, o.material);
      n.castShadow = o.castShadow; n.receiveShadow = o.receiveShadow; root.add(n);
    }
    return root;
  }

  /** opt: { scene, M, env, textPlane, drawPendant, X(半幅), Y0(正面), Y1(背面), H, door:{w,z0,z1}, title, style:'a'|'b' } */
  function create(opt) {
    const { scene, M, env, textPlane, X, Y0, Y1, H, door: DR } = opt, R = 80, WAIST = 700, B2 = opt.style === 'b';
    const mat = (color, r, me, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: r, metalness: me, envMap: env, envMapIntensity: 0.6 }, o));
    const body = mat(0xe8eaec, 0.42, 0.1), dark = mat(0x2c333b, 0.5, 0.3), gray = mat(0x4a535c, 0.45, 0.25), black = mat(0x15181c, 0.6, 0.1);
    const smoke = mat(0x1a222a, 0.08, 0.4, { envMapIntensity: 1 }), red = mat(0xd42a22, 0.4, 0.05), accent = mat(opt.accent, 0.4, 0.1), steel = mat(0xccd1d6, 0.24, 0.92, { envMapIntensity: 1 });
    const face = B2 ? dark : body;       // 扉のまわりの板の色
    const G = {}; for (const k of ['front', 'left', 'right', 'back', 'roof']) { G[k] = new THREE.Group(); scene.add(G[k]); }
    const stand = new THREE.Group(); scene.add(stand);   // カバーではないもの（いつも見える）

    // ================= 形の道具 =================
    function round(w, h, r, C = THREE.Shape) {
      const s = new C(), a = w / 2, b = h / 2;
      s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
      s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
      return s;
    }
    const ext = (sh, d, bev = 4) => new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 10 });
    /** 立てた板：(x, z) の輪郭を手前（−y）へ d だけ押し出す */
    const plate = (g, sh, d, m, p, bev) => edge(mk(ext(sh, d, bev).rotateX(Math.PI / 2), m, p, g));
    const sidePlate = (g, w, h, d, m, p, dirX) => edge(mk(ext(round(w, h, 24), d, 3).rotateX(Math.PI / 2).rotateZ(dirX > 0 ? Math.PI / 2 : -Math.PI / 2), m, p, g));
    const slats = (g, n, at) => { for (let i = 0; i < n; i++) { const [a, b] = at(i); bx(g, a, b, gray, false); } };

    // ================= 正面 =================
    const F = G.front, dw = DR.w / 2, XI = X - R;
    for (const [s, g, y] of [[-1, F, Y0 + R], [1, F, Y0 + R], [-1, G.back, Y1 - R], [1, G.back, Y1 - R]]) {   // 角の丸い柱
      const x = s * XI;
      mk(cylZ(R, WAIST - 90), body, [x, y, (WAIST + 90) / 2], g); mk(cylZ(R - 25, 90), black, [x, y, 45], g);
      mk(cylZ(R, H - WAIST), body, [x, y, (H + WAIST) / 2], g); mk(cylZ(R + 4, 50), dark, [x, y, WAIST + 25], g); mk(cylZ(R + 4, 26), accent, [x, y, H - 245], g);
    }
    bx(F, [-XI, Y0, 90], [XI, Y0 + 40, WAIST], body); bx(F, [-XI, Y0 - 4, WAIST], [XI, Y0 + 40, WAIST + 50], dark, false);
    bx(F, [-XI, Y0 + 25, 0], [XI, Y0 + 60, 90], black, false);
    bx(F, [-XI, Y0, WAIST + 50], [XI, Y0 + 40, DR.z0], face);
    for (const s of [-1, 1]) bx(F, [Math.min(s * XI, s * dw), Y0, DR.z0], [Math.max(s * XI, s * dw), Y0 + 40, DR.z1], face);
    bx(F, [-XI, Y0, DR.z1], [XI, Y0 + 40, H], body);
    bx(F, [-XI, Y0 - 5, H - 258], [XI, Y0, H - 232], accent, false);
    {
      const t = textPlane(900, 84, (g, W, h) => { g.fillStyle = '#e8eaec'; g.fillRect(0, 0, W, h); g.fillStyle = '#2c333b'; g.font = `bold ${h * 0.6}px "Yu Gothic UI",sans-serif`; g.textBaseline = 'middle'; g.fillText(opt.title, 6, h / 2); }, 1024);
      t.material.toneMapped = true; t.material.dispose(); t.material = mat(0xffffff, 0.42, 0.1, { map: t.material.map }); t.receiveShadow = true;
      t.position.set(-XI + 500, Y0 - 3, H - 135); t.rotation.set(Math.PI / 2, 0, 0); F.add(t);
    }
    // 腰から下の点検扉
    const n = B2 ? 2 : 3, pw = (2 * XI) / n;
    for (let i = 0; i < n; i++) { const x = -XI + pw * (i + 0.5); plate(F, round(pw - 50, 480, 22), 6, body, [x, Y0, 390]); bx(F, [x + pw / 2 - 105, Y0 - 18, 555], [x + pw / 2 - 60, Y0 - 8, 588], dark, false); }
    // 扉：左右に開く 2 枚。レールは上下
    bx(F, [-X + 25, Y0 - 66, DR.z1 + 22], [X - 25, Y0, DR.z1 + 58], dark); bx(F, [-X + 25, Y0 - 66, DR.z0 - 56], [X - 25, Y0, DR.z0 - 26], steel);
    const lw = dw + 12, lh = DR.z1 - DR.z0 + 30, zc = (DR.z0 + DR.z1) / 2, stroke = XI + R - 25 - lw;
    const leaves = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * lw / 2, Y0 - 8, zc); F.add(g);
      const ww = lw - (B2 ? 110 : 170), wh = lh - (B2 ? 240 : 330), wz = B2 ? 40 : 60, sh = round(lw - 4, lh, 26), hole = round(ww, wh, 46, THREE.Path);
      const mv = (pth) => { const q = new THREE.Path(pth.getPoints(10).map((v) => new THREE.Vector2(v.x, v.y + wz))); return q; };
      sh.holes.push(mv(hole)); plate(g, sh, 24, body, [0, 0, 0]);
      const rim = round(ww + 6, wh + 6, 48); rim.holes.push(round(ww - 42, wh - 42, 34, THREE.Path)); plate(g, rim, 30, dark, [0, 0, wz], 2);
      const w = mk(box(ww - 20, 6, wh - 20), M.glass, [0, -14, wz], g); w.castShadow = false;
      const hx = -s * (lw / 2 - (B2 ? 27 : 42));
      mk(cylZ(14, 420), steel, [hx, -82, 20], g); for (const z of [-170, 210]) mk(cylY(10, 54), steel, [hx, -54, z], g);
      return { g, s, x: g.position.x };
    });

    // ================= 左右・背面・天井 =================
    const Ya = Y0 + R, Yb = Y1 - R, Ym = (Y0 + Y1) / 2;
    for (const [s, g] of [[-1, G.left], [1, G.right]]) {
      const xo = s * X, xi = s * (X - 40), a = Math.min(xo, xi), b = Math.max(xo, xi);
      bx(g, [a, Ya, 90], [b, Yb, H], body); bx(g, [a - 4, Ya, WAIST], [b + 4, Yb, WAIST + 50], dark, false); bx(g, [a + 10, Ya, 0], [b - 10, Yb, 90], black, false);
      bx(g, [a - 4, Ya, H - 258], [b + 4, Yb, H - 232], accent, false);
      sidePlate(g, 760, 1150, 8, body, [xo, Ya + 430, 1450], s); sidePlate(g, 400, 620, 12, smoke, [xo, Ya + 430, 1560], s);   // 点検扉と窓
      sidePlate(g, 760, 1150, 8, body, [xo, Yb - 420, 1450], s);
      for (const y of [Ya + 100, Yb - 90]) bx(g, [Math.min(xo + s * 8, xo + s * 34), y - 13, 1330], [Math.max(xo + s * 8, xo + s * 34), y + 13, 1560], dark, false);
      slats(g, 8, (i) => [[Math.min(xo - s * 2, xo + s * 9), Yb - 700, 200 + i * 44], [Math.max(xo - s * 2, xo + s * 9), Yb - 120, 222 + i * 44]]);
    }
    const bk = new THREE.Shape([[-XI, 90], [XI, 90], [XI, H], [-XI, H]].map((q) => new THREE.Vector2(...q)));   // 背面の板。溝の先が出る所は口を空ける
    for (const x of opt.conv ? opt.conv.in : []) bk.holes.push(new THREE.Path([[x - 93, 180], [x - 93, 330], [x + 93, 330], [x + 93, 180]].map((q) => new THREE.Vector2(...q))));
    edge(mk(new THREE.ExtrudeGeometry(bk, { depth: 40, bevelEnabled: false }).rotateX(Math.PI / 2), body, [0, Y1, 0], G.back)); bx(G.back, [-XI, Y1 - 60, 0], [XI, Y1 - 25, 90], black, false);
    edge(mk(ext(round(2 * X, Y1 - Y0, R), 26, 4), body, [0, Ym, H], G.roof));
    edge(mk(ext(round(1080, 1000, 60), 170, 14), body, [0, Y1 - 640, H + 28], G.roof));            // Z 軸モータの上のふくらみ
    slats(G.roof, 3, (i) => [[-460 + i * 320, Y1 - 1158, H + 66], [-180 + i * 320, Y1 - 1150, H + 156]]);
    // ミストコレクタ（ファン一体の横置き）：左の蛇腹ダクトで機内から吸い、胴のフィルタを通して、上の排気口から出す。右端がモータ
    {
      const g = new THREE.Group(), T = H + 30, zc = 232; if (opt.mist) { g.position.set(opt.mist.x, opt.mist.y, T); g.rotation.z = Math.PI / 2; } else g.position.set(-X + 640, Y0 + 430, T); G.roof.add(g);   // opt.mist：右奥（タンクの側）に前後向きで置く
      const fr = (r0, r1, x0, x1, m, s = 48) => mk(new THREE.CylinderGeometry(r1, r0, x1 - x0, s).rotateZ(-Math.PI / 2), m, [(x0 + x1) / 2, 0, zc], g);   // 軸が x の円すい台
      const ring = (r, t, x, m) => mk(new THREE.TorusGeometry(r, t, 8, 48).rotateY(Math.PI / 2), m, [x, 0, zc], g);
      // 蛇腹ダクト（天井の口 → 吸い込み口）
      const V = (x, z) => new THREE.Vector3(x, 0, z), path = new THREE.CurvePath();
      path.add(new THREE.LineCurve3(V(-440, 40), V(-440, zc - 130))); path.add(new THREE.CubicBezierCurve3(V(-440, zc - 130), V(-440, zc - 58), V(-382, zc), V(-310, zc))); path.add(new THREE.LineCurve3(V(-310, zc), V(-268, zc)));
      const N = 132, K = 28, tube = new THREE.TubeGeometry(path, N, 62, K), P = tube.attributes.position, v = new THREE.Vector3();
      for (let a = 0; a <= N; a++) { const c = path.getPointAt(a / N), k = 1 + 0.055 * Math.cos((a / 6) * Math.PI * 2); for (let q = 0; q <= K; q++) { const o = a * (K + 1) + q; v.fromBufferAttribute(P, o).sub(c).multiplyScalar(k).add(c); P.setXYZ(o, v.x, v.y, v.z); } }
      tube.computeVertexNormals(); mk(tube, gray, [0, 0, 0], g);
      mk(cylZ(104, 12), body, [-440, 0, 6], g); mk(cylZ(70, 50), steel, [-440, 0, 32], g); mk(cylZ(73, 12), dark, [-440, 0, 52], g);
      for (let q = 0; q < 6; q++) mk(cylZ(8, 8, 6), steel, [-440 + 88 * Math.cos(q * Math.PI / 3), 88 * Math.sin(q * Math.PI / 3), 16], g);
      fr(70, 70, -276, -262, steel);                                          // ダクトの締めバンド
      // 胴：吸い込みの絞り → フィルタ室 → ファン室
      fr(66, 66, -268, -232, body); fr(76, 138, -232, -186, body); fr(140, 140, -186, 44, body); fr(156, 156, 56, 150, body); fr(140, 156, 44, 56, body); fr(156, 128, 150, 172, body);
      for (const x of [-176, 30]) { fr(147, 147, x - 9, x + 9, steel); ring(143, 5, x - 9, dark); }   // 分割部の締めバンドと留め金
      for (const x of [-176, 30]) for (const q of [-0.5, 0.9, 2.2, 3.7]) { const o = new THREE.Group(); o.position.set(x, 0, zc); o.rotation.x = q; g.add(o); mk(box(44, 20, 9), dark, [0, 0, 151], o); mk(box(26, 10, 12), steel, [0, 0, 156], o); }
      ring(156, 3, 103, gray); fr(141.5, 141.5, -118, -106, accent);
      // モータ：放熱フィン・端子箱・ファンカバー
      fr(112, 112, 172, 184, dark); fr(74, 74, 184, 330, gray); fr(90, 90, 322, 366, dark); fr(90, 78, 366, 378, dark);
      for (let q = 0; q < 28; q++) { const o = new THREE.Group(); o.position.set(253, 0, zc); o.rotation.x = q * Math.PI / 14; g.add(o); mk(box(138, 4, 14), gray, [0, 0, 80], o); }
      for (const r of [22, 40, 58]) ring(r, 3, 379, gray); mk(box(6, 130, 6), gray, [379, 0, zc], g); mk(box(6, 6, 130), gray, [379, 0, zc], g);
      bx(g, [212, -40, zc + 80], [296, 40, zc + 132], gray); bx(g, [208, -44, zc + 132], [300, 44, zc + 138], dark, false);
      const pipe = (pts, r, m) => mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 36, r, 12), m, [0, 0, 0], g);
      pipe([[254, 38, zc + 106], [254, 90, zc + 104], [256, 128, zc + 40], [256, 132, 60], [256, 132, 0]], 9, black); mk(cylZ(20, 16, 6), steel, [256, 132, 8], g);
      // 排気口：上へ向けた角ダクトと羽根
      bx(g, [58, -84, zc + 120], [148, 84, zc + 186], body); bx(g, [50, -92, zc + 186], [156, 92, zc + 196], gray, false); bx(g, [64, -78, zc + 196], [142, 78, zc + 198], black, false);
      for (let q = 0; q < 7; q++) { const o = mk(box(78, 20, 3), gray, [103, -66 + q * 22, zc + 203], g); o.rotation.x = 0.6; }
      // 架台：帯の受けと、防振ゴムの脚
      for (const x of [-120, 104]) {
        const sh = new THREE.Shape(); sh.moveTo(-130, 44); sh.lineTo(130, 44); sh.lineTo(112, 150); const r = x < 0 ? 141 : 157, a0 = Math.asin((zc - 150) / r); sh.lineTo(r * Math.cos(a0) > 112 ? 112 : r * Math.cos(a0), 150);
        const e = Math.acos(112 / r); sh.lineTo(112, zc - r * Math.sin(e)); sh.absarc(0, zc, r, -e, -Math.PI + e, true); sh.lineTo(-112, 150); sh.closePath();
        edge(mk(new THREE.ExtrudeGeometry(sh, { depth: 14, bevelEnabled: false, curveSegments: 24 }).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, x - 7, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)), gray, [0, 0, 0], g));
      }
      for (const y of [-112, 112]) {
        bx(g, [-160, y - 24, 32], [144, y + 24, 44], gray);
        for (const x of [-136, 120]) { mk(cylZ(19, 26, 20), black, [x, y, 16], g); mk(cylZ(24, 5, 20), steel, [x, y, 2.5], g); mk(cylZ(10, 9, 6), steel, [x, y, 48], g); }
      }
      // ドレン：胴の下にたまった油を機内へ戻す
      if (!opt.mist) mk(cylZ(17, 40, 20), steel, [-50, 0, zc - 152], g), pipe([[-50, 0, zc - 165], [-50, -6, 50], [-50, -70, 30], [-50, -170, 34], [-50, -196, 0]], 9, accent), mk(cylZ(18, 14, 6), steel, [-50, -196, 7], g);
    }
    bx(G.roof, [-420, Y0 + 260, H - 8], [420, Y0 + 420, H - 2], M.light, false);                     // 庫内灯

    // ================= カバーではないもの（床に立つ） =================
    const px = X + 95, py = Y0 - 10;       // 操作盤と表示灯の柱（機械の右前）
    bx(stand, [px - 130, py - 130, 0], [px + 130, py + 130, 24], gray); mk(cylZ(42, 2090), gray, [px, py, 1045], stand); mk(cylZ(52, 60), dark, [px, py, 2060], stand);
    for (const [a, b] of [[-95, -95], [95, -95], [-95, 95], [95, 95]]) mk(cylZ(12, 12, 6), dark, [px + a, py + b, 30], stand);
    bx(stand, [px - 34, py - 300, 1985], [px + 34, py, 2050], gray); mk(cylZ(30, 170), gray, [px, py - 266, 1900], stand);
    const pen = new THREE.Group(); pen.position.set(px - 60, py - 270, 1430); pen.rotation.set(-0.1, 0, -0.24, 'ZYX'); scene.add(pen);
    plate(pen, round(560, 800, 34), 90, dark, [0, 45, 0], 8);
    const screen = textPlane(460, 334, opt.drawPendant); screen.rotation.set(Math.PI / 2, 0, 0); screen.position.set(0, -56, 196); pen.add(screen);
    const bGo = mat(0x3ccf7a, 0.4, 0.05), bHold = mat(0xe8b923, 0.4, 0.05);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) mk(box(42, 8, 32), j === 2 && i === 5 ? bGo : j === 2 && i === 6 ? bHold : body, [-200 + i * 56, -56, -25 - j * 48], pen);
    mk(cylY(74, 14), gray, [-130, -58, -270], pen); mk(cylY(60, 12), black, [-130, -68, -270], pen); mk(cylY(9, 14), body, [-130, -78, -232], pen);   // ハンドル
    mk(cylY(46, 10), bHold, [160, -56, -270], pen); mk(cylY(32, 34), red, [160, -74, -270], pen);                                                     // 非常停止
    mk(cylZ(11, 620), steel, [300, -80, 0], pen); for (const z of [-290, 290]) mk(cylX(9, 40), steel, [290, -80, z], pen);
    // 表示灯（緑 = 運転中、黄 = 停止・完了、赤 = アラーム）
    mk(cylZ(15, H + 100 - 2090), steel, [px, py, (H + 100 + 2090) / 2], stand);
    const lamps = [['run', 0x1fc25f], ['stop', 0xf2b20f], ['alarm', 0xe8322a]].map(([k, c], i) => { const m = mat(c, 0.35, 0, { emissive: c, emissiveIntensity: 0 }); mk(cylZ(42, 74), m, [px, py, H + 137 + i * 78], stand); return { k, c, m }; });
    mk(cylZ(44, 16), dark, [px, py, H + 338], stand);
    // 制御盤（背面の左）
    const cx0 = -X + 60, cx1 = -20;
    const cz = opt.conv ? 520 : 120, cl0 = opt.conv ? 640 : 240;   // 横向きコンベヤがあるときは、その上をまたぐ架台に載せる
    bx(stand, [cx0, Y1 + 12, cz], [cx1, Y1 + 400, 2150], body);
    if (opt.conv) {
      for (const x of [cx0 + 10, cx1 - 60]) for (const y of [Y1 + 14, Y1 + 362]) { bx(stand, [x, y, 0], [x + 50, y + 34, cz - 40], dark); bx(stand, [x - 12, y - 8, 0], [x + 62, y + 42, 10], gray, false); }
      for (const y of [Y1 + 14, Y1 + 362]) bx(stand, [cx0 + 4, y, cz - 40], [cx1 - 4, y + 34, cz], dark);
    } else for (const x of [cx0 + 20, cx1 - 80]) bx(stand, [x, Y1 + 40, 0], [x + 60, Y1 + 370, 120], black, false);
    for (let i = 0; i < 2; i++) { const w = (cx1 - cx0) / 2, x = cx0 + i * w; bx(stand, [x + 8, Y1 + 400, cz + 20], [x + w - 8, Y1 + 412, 2130], body); bx(stand, [x + w - 60, Y1 + 412, 1080], [x + w - 32, Y1 + 432, 1300], dark, false); slats(stand, 6, (k) => [[x + 80, Y1 + 412, cl0 + k * 40], [x + w - 100, Y1 + 418, cl0 + 20 + k * 40]]); }
    let belt = null;
    // 横向きのチップコンベヤ（背面）：左右の溝のシュートから受けて右へ送り、機械の右で持ち上げて箱へ落とす。opt.conv.in = シュートの x
    if (opt.conv) {
      const ym = Y1 + 200, w = 140, xa = Math.min(...opt.conv.in) - 128, xb = Math.max(X - 171, Math.max(...opt.conv.in) + 107), k = 1.435, zt = 172, U = (g, a, b, m, e) => bx(g, a, b, m, e);
      const tank = (a, b) => U(stand, a, b, gray);
      tank([xa - 30, ym - w - 13, 0], [X + 400, ym + w + 13, 34]);                                            // コンベヤが浸かるタンク。右の奥のタンクとつながる
      for (const s of [-1, 1]) tank([xa - 30, ym + s * (w + 8) - 5, 34], [X + 20, ym + s * (w + 8) + 5, 150]);
      tank([xa - 30, ym - w - 3, 34], [xa - 20, ym + w + 3, 150]); tank([X + 14, Y1 - 60, 0], [X + 400, ym - w - 13, 300]); U(stand, [X + 8, Y1 - 54, 300], [X + 406, ym - w - 8, 314], dark);
      U(stand, [xa, ym - w, 40], [xb, ym + w, 46], dark, false); U(stand, [xa, ym - w, 40], [xa + 6, ym + w, zt], gray);   // 水平部：底と側板。上はふた（カバー）で、外すとベルトが見える
      for (const s of [-1, 1]) { U(stand, [xa, ym + s * (w - 3) - 3, 40], [xb, ym + s * (w - 3) + 3, zt], gray); U(stand, [xa, ym + s * w - 12, zt - 5], [xb, ym + s * w + 12, zt], gray, false); }
      const x2 = xb + 106, xh = x2 + 575, q = (x, z) => new THREE.Vector2(x, z);                                  // 立ち上がりと頭
      const sh = new THREE.Shape([q(xb, 40), q(x2, 40), q(xh, 40 + 575 * k), q(xh + 240, 40 + 575 * k), q(xh + 240, 1080), q(xb + (1080 - zt) / k, 1080), q(xb, zt)]);
      edge(mk(new THREE.ExtrudeGeometry(sh, { depth: 2 * w, bevelEnabled: true, bevelThickness: 5, bevelSize: 5, bevelSegments: 1 }).rotateX(Math.PI / 2), gray, [0, ym + w, 0], stand));
      for (const t of [0.25, 0.6]) { const x = xb + t * (908 / k), z = zt + t * 908, o = mk(box(300, 2 * w - 60, 8), dark, [x, ym, z], stand); o.rotation.y = -Math.atan(k); o.position.x -= 7; o.position.z += 5; }   // 点検ぶた
      U(stand, [xh + 40, ym - w + 20, 780], [xh + 220, ym + w - 20, 868], dark); mk(cylY(64, 150), dark, [xh + 150, ym + w + 78, 985], stand); mk(cylY(40, 60), black, [xh + 150, ym + w + 180, 985], stand);   // 落とし口・モータ
      for (const s of [-1, 1]) { U(stand, [xh - 170, ym + s * (w - 22) - 20, 0], [xh - 130, ym + s * (w - 22) + 20, 610], gray, false); U(stand, [xh - 200, ym + s * (w - 22) - 34, 0], [xh - 100, ym + s * (w - 22) + 34, 12], gray, false); }
      const a = [xh - 70, ym - 200], b = [xh + 380, ym + 200];                                                   // 切りくずの箱
      for (const [p, r] of [[[a[0], a[1], 40], [a[0] + 16, b[1], 520]], [[b[0] - 16, a[1], 40], [b[0], b[1], 520]], [[a[0], a[1], 40], [b[0], a[1] + 16, 520]], [[a[0], b[1] - 16, 40], [b[0], b[1], 520]], [[a[0], a[1], 40], [b[0], b[1], 56]]]) U(stand, p, r, accent);
      for (const x of [a[0] + 50, b[0] - 50]) for (const y of [a[1] + 50, b[1] - 50]) mk(cylX(22, 24, 16), black, [x, y, 22], stand);
      // ふた：シュートの口の間は平らな板、口の上は箱形のフード
      const xs = opt.conv.in.slice().sort((m, n) => m - n), hw = 104;
      const lid = (l, r) => { if (r - l < 30) return; const n = Math.max(1, Math.round((r - l) / 480)), p = (r - l) / n; for (let i = 0; i < n; i++) { U(G.back, [l + p * i + 2, ym - w - 6, zt], [l + p * (i + 1) - 2, ym + w + 6, zt + 7], gray); U(G.back, [l + p * (i + 0.5) - 45, ym + w - 40, zt + 7], [l + p * (i + 0.5) + 45, ym + w - 26, zt + 22], dark, false); } };
      let from = xa; for (const x of xs) { lid(from, x - hw); from = x + hw; } lid(from, xb);
      const hood = (pts, x, d) => edge(mk(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: d, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, x, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)), body, [0, 0, 0], G.back));
      const ye = ym + w + 6, y0h = Y1 - 2;
      for (const x of xs) {   // 中は空（溝の先と下のベルトがつながる）
        hood([q(ye - 4, zt), q(ye, zt), q(ye, 225), q(ym - 40, 350), q(y0h, 350), q(y0h, 346), q(ym - 41, 346), q(ye - 4, 222)], x - hw, 2 * hw);
        for (const xx of [x - hw, x + hw - 4]) hood([q(y0h, zt), q(ye - 4, zt), q(ye - 4, 222), q(ym - 41, 346), q(y0h, 346)], xx, 4);
      }
      // ベルト（ヒンジの板とさん）。端まで行ったら頭へ戻して、流れ続けて見せる
      const L = xb - xa - 12, n = Math.floor(L / 40 / 6) * 6, pt = L / n, inst = (g, m, c) => { const o = new THREE.InstancedMesh(g, m, c); o.frustumCulled = false; o.receiveShadow = true; scene.add(o); return o; };
      const beltM = mat(0x7d868e, 0.38, 0.85, { envMapIntensity: 0.9 }), sl = inst(box(pt - 5, 2 * w - 22, 5), beltM, n), cl = inst(box(4, 2 * w - 40, 30), beltM, n / 6), pn = inst(cylY(4.5, 2 * w - 14, 8), dark, n), m4 = new THREE.Matrix4();
      let run = 0;
      belt = (d) => {
        run = (run + d) % L;
        for (let i = 0; i < n; i++) { const x = xa + 8 + (pt * i + run) % L; sl.setMatrixAt(i, m4.makeTranslation(x, ym, 92)); pn.setMatrixAt(i, m4.makeTranslation((x + pt / 2 - xa - 8) % L + xa + 8, ym, 92)); if (i % 6 === 0) cl.setMatrixAt(i / 6, m4.makeTranslation(x, ym, 109)); }
        for (const o of [sl, cl, pn]) o.instanceMatrix.needsUpdate = true;
      };
      belt(0);
    } else {   // チップコンベヤ（背面の右）と切りくずの箱
      const cxm = 400, cw = 210, yp = (y, z) => new THREE.Vector2(y, z);
      const sh = new THREE.Shape([yp(Y1 - 60, 120), yp(Y1 + 380, 120), yp(Y1 + 760, 980), yp(Y1 + 1010, 980), yp(Y1 + 1010, 1190), yp(Y1 + 650, 1190), yp(Y1 + 290, 340), yp(Y1 - 60, 340)]);
      edge(mk(new THREE.ExtrudeGeometry(sh, { depth: 2 * cw, bevelEnabled: true, bevelThickness: 6, bevelSize: 6, bevelSegments: 1 }).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, cxm - cw, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)), gray, [0, 0, 0], stand));
      bx(stand, [cxm - cw + 40, Y1 + 840, 830], [cxm + cw - 40, Y1 + 980, 980], dark); mk(cylX(62, 150), dark, [cxm + cw + 80, Y1 + 760, 1100], stand);
      for (const s of [-1, 1]) bx(stand, [cxm + s * (cw - 30) - 20, Y1 + 590, 0], [cxm + s * (cw - 30) + 20, Y1 + 640, 640], gray, false);
      const a = [cxm - 250, Y1 + 690], b = [cxm + 250, Y1 + 1130];
      for (const [p, q] of [[[a[0], a[1], 40], [a[0] + 16, b[1], 520]], [[b[0] - 16, a[1], 40], [b[0], b[1], 520]], [[a[0], a[1], 40], [b[0], a[1] + 16, 520]], [[a[0], b[1] - 16, 40], [b[0], b[1], 520]], [[a[0], a[1], 40], [b[0], b[1], 56]]]) bx(stand, p, q, accent);
      for (const x of [a[0] + 50, b[0] - 50]) for (const y of [a[1] + 50, b[1] - 50]) mk(cylX(22, 24, 16), black, [x, y, 22], stand);
    }
    // クーラントタンクとポンプ（右の奥）
    bx(stand, [X + 14, Y1 - 900, 0], [X + 400, Y1 - 60, 460], gray); bx(stand, [X + 8, Y1 - 906, 460], [X + 406, Y1 - 54, 476], dark);
    for (const y of [Y1 - 720, Y1 - 420]) { mk(cylZ(70, 260), accent, [X + 210, y, 606], stand); mk(cylZ(76, 26), dark, [X + 210, y, 748], stand); mk(cylZ(88, 18), steel, [X + 210, y, 485], stand); }
    mk(cylZ(30, 40), black, [X + 320, Y1 - 180, 496], stand);

    for (const k of ['left', 'right', 'back', 'roof']) pack(G[k]);
    pack(F, leaves.map((l) => l.g)); leaves.forEach((l) => pack(l.g)); pack(pen); pack(stand);

    let mode = 'full', lit = '?';
    return {
      groups: G, stand, pen, screen,
      get mode() { return mode; },
      /** full = 全部、cut = 手前（カメラ側）と天井を外す、none = カバーなし。どれでも構造物・操作盤・表示灯は残る */
      set(v) { mode = v; },
      /** 見えるカバーを決める。変わったら true（影の描き直し用） */
      see(cp) {
        const v = { front: mode === 'full', roof: mode === 'full', left: mode === 'full' || (mode === 'cut' && cp.x > -X), right: mode === 'full' || (mode === 'cut' && cp.x < X), back: mode === 'full' || (mode === 'cut' && cp.y < Y1) };
        let ch = false;
        for (const k in v) if (G[k].visible !== v[k]) { G[k].visible = v[k]; ch = true; }
        return ch;
      },
      /** チップコンベヤのベルトを dt 秒ぶん進める */
      convey(dt) { if (belt) belt(dt * 90); },
      /** d = 0（閉）〜 1（開） */
      door(d) { for (const l of leaves) l.g.position.x = l.x + l.s * stroke * d; },
      lamp(k) {
        if (k === lit) return false; lit = k;
        for (const l of lamps) { const on = l.k === k; l.m.emissiveIntensity = on ? 1.5 : 0; l.m.color.setHex(l.c).multiplyScalar(on ? 1 : 0.22); }
        return true;
      },
    };
  }
  global.MCCOVER = { create, pack };
})(window);
