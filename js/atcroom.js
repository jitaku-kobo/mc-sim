/* ATC 室：工具マガジンと交換アームを加工室から隔てる箱と、工具交換のときだけ開くシャッター（3 軸・5 軸で共通）。
   見た目だけで、当たり判定・加工には使わない。座標は世界座標（x = 右、y = 奥、z = 上、mm）。
   箱は床から浮かせてあり、下はオイルパンの斜面と溝がそのまま続く。底板は加工室側へ少し下がる。機械の外側の面は外装カバーが兼ねる */
(function (global) {
  'use strict';
  const THREE = global.THREE;
  const T = 5;   // 板の厚み

  /** o: { scene, env, pack, s（箱のある側 +1 右／−1 左）, x（仕切りの位置）, xo（外側の端）, y0, y1（手前・奥）, step:{x,y}（奥でコラムを避ける段）, zi, zo（底の高さ：仕切り側・外側）, top, open:{y,z0,z1}（口。y は半幅。lip = 上の水切りの出） }
      x・xo・step.x は中心からの距離（正の数） */
  function create(o) {
    const { s, x, xo, y0, y1, step, zi, zo, top, open: O } = o;
    const mat = (color, r, m) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, envMap: o.env, envMapIntensity: 0.6, shadowSide: THREE.BackSide });
    const sheet = mat(0xd3d8dc, 0.45, 0.2), frame = mat(0x4a535c, 0.45, 0.35), door = mat(0xaab3bb, 0.34, 0.65), rubber = mat(0x17191c, 0.8, 0.05), bolt = mat(0x33393f, 0.4, 0.8);
    const lineM = new THREE.LineBasicMaterial({ color: 0x3a4248, transparent: true, opacity: 0.4 });
    const all = new THREE.Group(), shell = new THREE.Group(), front = new THREE.Group(), shut = new THREE.Group();
    o.scene.add(all); all.add(shell, front, shut);
    const zf = (ax) => zi + (ax - x) / (xo - x) * (zo - zi);
    const add = (g, geo, m, line = true) => {
      const q = new THREE.Mesh(geo, m); q.castShadow = q.receiveShadow = true;
      if (line) q.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), lineM));
      g.add(q); return q;
    };
    /** 箱。a・b の x は中心からの距離 */
    const box = (g, a, b, m, line) => add(g, new THREE.BoxGeometry(b[0] - a[0], b[1] - a[1], b[2] - a[2]).translate(s * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), m, line);
    const V = (q) => new THREE.Vector2(q[0], q[1]);
    /** (y, z) の輪郭の板を x の位置に立てる */
    const wallX = (g, ax, pts, hole) => {
      const sh = new THREE.Shape(pts.map(V)); if (hole) sh.holes.push(new THREE.Path(hole.map(V)));
      return add(g, new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, s > 0 ? ax : -ax - T, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)), sheet);
    };
    /** (x, z) の輪郭を y の a から b まで押し出す */
    const alongY = (g, pts, a, b) => add(g, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(s * q[0], q[1]))), { depth: b - a, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, b, 0), sheet);
    const cap = (g, p, ax) => { const c = add(g, new THREE.CylinderGeometry(7, 7, 6, 6), bolt, false); if (ax === 'x') c.rotation.z = Math.PI / 2; c.position.set(s * p[0], p[1], p[2]); };

    // 仕切り（口のある面）と、コラムを避ける段、手前・奥の板、底板
    const R = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
    wallX(shell, x, R(y0, step.y, zi - 4, top), R(-O.y, O.y, O.z0, O.z1));
    wallX(shell, step.x, R(step.y, y1, zf(step.x) - 4, top));
    const panel = (g, y, a, b) => alongY(g, [[a, zf(a) - 4], [b, zf(b) - 4], [b, top], [a, top]], y, y + T);
    panel(front, y0 - T, x, xo); panel(shell, step.y, x, step.x + T); panel(shell, y1, step.x, xo);
    const floor = (a, b, c, d) => alongY(shell, [[a, zf(a) - 5], [b, zf(b) - 5], [b, zf(b)], [a, zf(a)]], c, d);
    floor(x, xo, y0, step.y); floor(step.x, xo, step.y, y1);
    // 板の継ぎ目の折り返しとボルト
    for (const z of [1880, 2160]) if (z > O.z1 + 60) box(shell, [x - 7, y0, z], [x, step.y, z + 10], sheet);
    for (const y of [y0 + 22, step.y - 14]) for (let z = zi + 70; z < top - 60; z += 210) cap(shell, [x - 3, y, z], 'x');
    for (let i = 0; i < 4; i++) for (const z of [zo + 40, 1700, 2200]) cap(front, [x + 60 + (xo - x - 200) * i / 3, y0 - T - 3, z], 'y');

    // 口の枠（加工室側）と、上の水切り、下の水返し
    const w = 26, xa = x - 12;
    for (const y of [-O.y - w, O.y]) box(shell, [xa, y, O.z0 - w], [x, y + w, O.z1 + w], frame);
    for (const z of [O.z0 - w, O.z1]) box(shell, [xa, -O.y, z], [x, O.y, z + w], frame);
    box(shell, [x - (O.lip || 34), -O.y - w, O.z1 + w], [x, O.y + w, O.z1 + w + 5], sheet);
    for (const y of [-O.y - w / 2, O.y + w / 2]) for (let i = 0; i < 4; i++) cap(shell, [xa - 2, y, O.z0 + 40 + (O.z1 - O.z0 - 80) * i / 3], 'x');

    // シャッター（仕切りの奥側を上へ滑る）：横の折り目が入った板、下の端のゴム、左右のレール
    const h = O.z1 - O.z0 + 20, xs = x + T + 3, lift = h - 4;
    for (let i = 0; i < 5; i++) box(shut, [xs + (i % 2 ? 1 : 0), -O.y - 10, O.z0 - 10 + h / 5 * i], [xs + 6, O.y + 10, O.z0 - 10 + h / 5 * (i + 1) - 1.5], door);
    box(shut, [xs - 2, -O.y - 8, O.z0 - 16], [xs + 6, O.y + 8, O.z0 - 10], rubber, false);
    for (const y of [-O.y - 24, O.y + 10]) box(shell, [x + T, y, O.z0 - 20], [xs + 9, y + 14, Math.min(top - 10, O.z1 + lift + 14)], frame);
    o.pack(shell); o.pack(front); o.pack(shut);

    let pos = 0, key = '';
    /** want = 開けるか、min = 少なくともここまで開いている（0〜1）、peek = 手前の板を外して中を見せる、show = 箱を付けるか。見た目が変わったら true */
    function set(want, min, peek, show, dt) {
      pos = Math.max(min, Math.min(1, Math.max(0, pos + (want ? 1 : -1) * dt / 0.35)));
      const k = `${pos},${peek},${show}`; if (k === key) return false; key = k;
      all.visible = show; front.visible = !peek; shut.position.z = pos * lift;
      return true;
    }
    /** 箱の中か（液と切りくずは入れない） */
    const inside = (px, y, z) => { const ax = px * s; return all.visible && ax > x - 6 && y > y0 - T && y < y1 + T && (y < step.y + T || ax > step.x) && z > zf(ax) - 10; };
    /** 作り直すとき（底の高さを変えるとき）に片付ける */
    function dispose() { all.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); [sheet, frame, door, rubber, bolt, lineM].forEach((m) => m.dispose()); all.removeFromParent(); }
    return { set, inside, dispose, get open() { return pos; } };
  }
  global.MCATC = { create };
})(window);
