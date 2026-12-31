/* マシニングセンタ本体の 3D（立形・BT40・ダブルアーム ATC・スライド扉）
   座標は「世界座標」Z が上、単位 mm。主軸の中心は世界の (0, 0)、オペレータ側（正面）が -Y。
   軸構成：テーブルが X（左右）、サドルが Y（前後）、主軸頭が Z（上下）。
   NC の機械座標（ゲージライン位置）→ 世界：テーブルは -(機械X - XC)、サドル・テーブルは -(機械Y - YC)、主軸頭は +機械Z だけ動く。 */
(function (global) {
  'use strict';
  const THREE = global.THREE;

  // ================= 機械の仕様 =================
  const SPEC = {
    travel: { x: [-600, 0], y: [-400, 0], z: [-510, 0] },  // ストローク（機械座標、原点は＋端）
    XC: -300, YC: -200,          // テーブル中央が主軸の真下に来る機械座標
    TT: 940,                     // テーブル上面の高さ（床から）
    ZH: 1600,                    // 機械 Z0 のときのゲージラインの高さ（テーブル上面から 660）
    HOLDER_L: 65,                // ゲージラインからコレットナットの面までの長さ（BT40 コレットホルダ）
    table: { w: 900, d: 420 },
    rapid: 36000,                // 早送り mm/min
    accel: 4000,                 // 早送りの加速度 mm/s²
    atcTime: 1.8,                // 工具交換（アームの動き）秒
    pots: 14,                    // マガジンのポット数
    vise: { floor: 70, jawH: 45, jawW: 160, jawT: 40 },   // バイス：平行台を置く面の高さ、口金の高さ・幅・厚み
    probe: { stylus: 50, bodyR: 20, bodyH: 45, stemR: 2 }, // タッチプローブ：球の先から本体の下面まで・本体の半径と高さ・スタイラスの軸の半径
  };
  const FRONT = 560;             // 主軸の中心から正面パネルまで
  const THROAT = 450;            // 主軸の中心からコラム前面まで
  const W2 = 1050;               // 機械の半幅
  const DEP = 1950;              // 機械の奥行き（正面パネルから）
  const H = 2500;                // カバーの高さ
  const DOOR = { w: 1160, z0: 880, z1: 2150 };

  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const cylZ = (r, h, s = 36) => new THREE.CylinderGeometry(r, r, h, s).rotateX(Math.PI / 2);
  const cylX = (r, h, s = 36) => new THREE.CylinderGeometry(r, r, h, s).rotateZ(Math.PI / 2);
  function mk(geo, m, pos = [0, 0, 0]) {
    const o = new THREE.Mesh(geo, m);
    o.position.set(...pos); o.castShadow = true; o.receiveShadow = true;
    return o;
  }
  function outline(mesh, color = 0x111111) {
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 })));
    return mesh;
  }
  function boxAt(parent, mn, mx, m, edge) {
    const o = mk(box(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]), m, [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2]);
    if (edge) outline(o, edge);
    parent.add(o); return o;
  }

  // ねじれ刃（刃数 nf、溝の深さ depth（半径に対する割合）、リード lead mm）の円柱。Z 方向、中心が原点
  function fluteGeo(r, len, nf, depth, lead) {
    const g = new THREE.CylinderGeometry(r, r, len, 48, Math.max(10, Math.round(len / 2)));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rad = Math.hypot(x, z);
      if (rad < 1e-6) continue;
      const th = Math.atan2(z, x), k = 0.5 + 0.5 * Math.cos(nf * (th + (y / lead) * Math.PI * 2));
      const f = 1 - depth * Math.pow(k, 2.5);
      p.setX(i, x * f); p.setZ(i, z * f);
    }
    g.computeVertexNormals();
    return g.rotateX(Math.PI / 2);
  }

  function create(host) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;           // 影は動いたときだけ描き直す（render）
    let redraw = true, shadowOld = true, moveKey = '', coolWas = 0;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);
    const ENV = new THREE.PMREMGenerator(renderer).fromScene(new global.RoomEnvironment(renderer), 0.04).texture;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2a3038);
    scene.fog = new THREE.Fog(0x2a3038, 9000, 22000);
    const camera = new THREE.PerspectiveCamera(38, 1, 5, 60000);
    camera.up.set(0, 0, 1);
    const controls = new global.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x50555c, 1.3));
    const sun = new THREE.DirectionalLight(0xffffff, 2.0);
    sun.position.set(-1800, -2600, 4200);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    Object.assign(sun.shadow.camera, { left: -1700, right: 1700, top: 1700, bottom: -1700, near: 500, far: 9000 });
    scene.add(sun);
    // 庫内灯（主軸のまわりを明るく）
    const inLamp = new THREE.PointLight(0xfff4e0, 1.2, 2200, 1.2);
    inLamp.position.set(0, -200, 2350); scene.add(inLamp);

    const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.2 }, o));
    const M = {
      body: std(0xe8eaec, { roughness: 0.42, metalness: 0.1, envMap: ENV, envMapIntensity: 0.6 }), dark: std(0x2b3440, { roughness: 0.5, metalness: 0.35 }),
      gray: std(0x6c7782, { roughness: 0.55, metalness: 0.4 }), accent: std(0x1f6fb2, { roughness: 0.4, metalness: 0.2 }),
      cast: std(0x99a3a5, { roughness: 0.6, metalness: 0.2, envMap: ENV, envMapIntensity: 0.6 }), steel: std(0xc9ced4, { roughness: 0.25, metalness: 0.9, envMap: ENV }),
      black: std(0x15181c, { roughness: 0.6 }),
      glass: new THREE.MeshStandardMaterial({ color: 0xa9cfe6, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, depthWrite: false, envMap: ENV, envMapIntensity: 0.7 }),
      light: std(0xffffff, { emissive: 0xfff6dd, emissiveIntensity: 1.4 }),
      chip: new THREE.MeshStandardMaterial({ color: 0xa9b0b8, metalness: 1, roughness: 0.38, envMap: ENV }),
      floor: std(0x5b6168, { roughness: 0.9, metalness: 0.05 }),
    };
    const TM = {   // 工具まわり（映り込みあり）
      carbide: new THREE.MeshStandardMaterial({ color: 0xc4cad1, metalness: 1, roughness: 0.25, envMap: ENV }),
      hss: new THREE.MeshStandardMaterial({ color: 0xb9a98a, metalness: 1, roughness: 0.3, envMap: ENV }),       // TiN 風（ドリル）
      holder: new THREE.MeshStandardMaterial({ color: 0x3d444c, metalness: 0.85, roughness: 0.3, envMap: ENV }),
      bright: new THREE.MeshStandardMaterial({ color: 0xdfe3e7, metalness: 1, roughness: 0.18, envMap: ENV }),
      insert: new THREE.MeshStandardMaterial({ color: 0xd9b54a, metalness: 0.9, roughness: 0.3, envMap: ENV }),
      probe: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.7, roughness: 0.35, envMap: ENV }),
      stem: new THREE.MeshStandardMaterial({ color: 0xe8e8e2, metalness: 0.1, roughness: 0.5 }),
      ruby: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.2, roughness: 0.15, envMap: ENV }),
      body: new THREE.MeshStandardMaterial({ color: 0x23282e, metalness: 0.6, roughness: 0.45, envMap: ENV }),
      mark: new THREE.MeshStandardMaterial({ color: 0xff8a1f, roughness: 0.5 }),
    };

    // 床
    const floor = mk(new THREE.PlaneGeometry(14000, 14000), M.floor, [0, 0, 0]);
    floor.castShadow = false; scene.add(floor);
    const grid = new THREE.GridHelper(14000, 28, 0x6f767e, 0x646a71);
    grid.rotation.x = Math.PI / 2; grid.position.z = 0.5; scene.add(grid);

    // 動かない構造物（ベッド・コラム・受け皿など）。最後に材料ごとにまとめる。カバーとは別なので、カバーを外しても消えない
    const fix = new THREE.Group(); scene.add(fix);
    const yy = (d) => -FRONT + d;     // 正面パネルから奥へ d mm の Y
    const B = (parent, xa, xb, d0, d1, za, zb, m, edge) => boxAt(parent, [xa, yy(d0), za], [xb, yy(d1), zb], m, edge);
    const x0 = -W2, x1 = W2;
    /** (x, y) の輪郭を上へ押し出す／(y, z) の輪郭を x の向きに押し出す（鋳物・テーブル用。角は少し丸める） */
    const prof = (parent, pts, a, b, m, bev, alongX) => {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0], q[1]))), { depth: b - a, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2 });
      if (alongX) g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, a, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); else g.translate(0, 0, a);
      const o = mk(g, m); o.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 25), new THREE.LineBasicMaterial({ color: 0x3a4248, transparent: true, opacity: 0.4 })));
      parent.add(o); return o;
    };
    // --- ベッド・パン・サドル・送り・テレスコカバーは js/bed.js。ここではテーブルと、コラムから上を作る ---
    const TT = SPEC.TT, BT = TT - 380;
    const saddleG = new THREE.Group(); scene.add(saddleG);
    const tableG = new THREE.Group(); scene.add(tableG);
    const tw = SPEC.table.w, td = SPEC.table.d;
    const tableB = new THREE.Group(); tableG.add(tableB);
    {   // テーブル：T 溝を 3 本切った断面を X の向きに押し出す
      const cy = yy(FRONT), pts = [[cy - td / 2, TT - 95], [cy - td / 2, TT]];
      for (const c of [-125, 0, 125]) pts.push([cy + c - 9, TT], [cy + c - 9, TT - 18], [cy + c - 16, TT - 18], [cy + c - 16, TT - 32], [cy + c + 16, TT - 32], [cy + c + 16, TT - 18], [cy + c + 9, TT - 18], [cy + c + 9, TT]);
      pts.push([cy + td / 2, TT], [cy + td / 2, TT - 95]);
      prof(tableB, pts, -tw / 2, tw / 2, new THREE.MeshStandardMaterial({ color: 0x8f979e, metalness: 0.75, roughness: 0.4, envMap: ENV, envMapIntensity: 0.7 }), 0, true);
    }
    const bed = global.MCBED.create({ scene, fix, saddleG, tableG, tableB, M, env: ENV, mk, boxAt, pack: global.MCCOVER.pack, TT, yEnd: yy(DEP - 60) });
    global.MCCOVER.pack(tableB); global.MCCOVER.pack(saddleG, saddleG.children.filter((c) => c.isGroup));
    // --- コラム・主軸頭 ---
    const COL = FRONT + THROAT;   // コラム前面（正面パネルからの奥行き）
    {   // コラム（鋳物）：左右の柱でガイドを受け、中央のくぼみにボールねじが通る
      const y0 = yy(COL), y1 = y0 + 640;
      prof(fix, [[-334, y0 + 6], [-150, y0 + 6], [-150, y0 + 130], [150, y0 + 130], [150, y0 + 6], [334, y0 + 6], [334, y0 + 330], [270, y1], [-270, y1], [-334, y0 + 330]], BT + 6, 2434, M.cast, 6);
      prof(fix, [[-430, y0 - 4], [430, y0 - 4], [430, y1 + 230], [-430, y1 + 230]], BT, BT + 60, M.cast, 6);       // 足元のフランジとボルト
      for (const sx of [-1, 1]) for (const d of [70, 270, 470, 670]) fix.add(mk(cylZ(20, 26, 6), M.dark, [sx * 392, y0 + d, BT + 78]));
      prof(fix, [[y1 - 20, BT + 60], [y1 + 220, BT + 60], [y1 + 60, 1500], [y1 - 20, 1650]], -250, 250, M.cast, 6, true);   // 後ろの控え
      for (const sx of [-1, 1]) for (const z of [1050, 1500, 1950]) B(fix, Math.min(sx * 336, sx * 352), Math.max(sx * 336, sx * 352), COL + 30, COL + 320, z, z + 34, M.cast);   // 横のリブ
      fix.add(mk(cylZ(20, 1420, 24), M.steel, [0, y0 + 62, 1690]));                                             // Z のボールねじと軸受台
      for (const z of [1010, 2392]) { fix.add(mk(cylZ(48, 60, 28), M.dark, [0, y0 + 62, z])); boxAt(fix, [-100, y0 + 40, z - 30], [100, y0 + 135, z + 30], M.cast, 0x3a4248); }
      boxAt(fix, [-120, y0 - 10, 2434], [120, y0 + 160, 2456], M.cast, 0x3a4248);
      fix.add(mk(cylZ(70, 90), M.dark, [0, y0 + 62, 2501])); fix.add(mk(cylZ(58, 40), M.black, [0, y0 + 62, 2566]));   // Z 軸モータ
      for (const sx of [-1, 1]) B(fix, sx * 210 - 24, sx * 210 + 24, COL - 14, COL, TT + 80, 2420, M.steel);       // Z のガイド
    }
    const head = new THREE.Group(); scene.add(head);
    const ZH = SPEC.ZH;
    {
      const hb = (xa, xb, d0, d1, za, zb, mt) => head.add(outline(mk(box(xb - xa, Math.abs(yy(d1) - yy(d0)), zb - za), mt, [(xa + xb) / 2, (yy(d0) + yy(d1)) / 2, (za + zb) / 2]), 0x1e2630));
      hb(-250, 250, FRONT + 300, COL - 32, ZH + 120, ZH + 700, M.cast);   // Z サドル
      hb(-70, 70, COL - 32, COL + 20, ZH + 380, ZH + 470, M.cast); head.add(mk(cylZ(42, 110), M.steel, [0, yy(COL + 62), ZH + 425]));   // ボールねじのナット
      for (const sx of [-1, 1]) for (const dz of [ZH + 180, ZH + 640]) hb(sx * 210 - 32, sx * 210 + 32, COL - 32, COL - 14, dz - 32, dz + 32, M.dark);   // ガイドのブロック
      // 主軸頭のケース（角を丸めた箱。下は鋳物のハウジング、上はカバー）
      const ya = -160, yb = 300, w = 360, r = 50, xa = -w / 2, sh = new THREE.Shape();
      sh.moveTo(xa + r, ya); sh.lineTo(xa + w - r, ya); sh.quadraticCurveTo(xa + w, ya, xa + w, ya + r); sh.lineTo(xa + w, yb - r);
      sh.quadraticCurveTo(xa + w, yb, xa + w - r, yb); sh.lineTo(xa + r, yb); sh.quadraticCurveTo(xa, yb, xa, yb - r); sh.lineTo(xa, ya + r); sh.quadraticCurveTo(xa, ya, xa + r, ya);
      const ext = (z0, hh, bv) => new THREE.ExtrudeGeometry(sh, { depth: hh, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, z0);
      const castM = new THREE.MeshStandardMaterial({ color: 0x5b646d, metalness: 0.55, roughness: 0.45, envMap: ENV, envMapIntensity: 0.6 });
      head.add(mk(ext(ZH + 122, 150, 12), castM));
      head.add(mk(ext(ZH + 302, 318, 8), M.body));
      head.add(mk(new THREE.CylinderGeometry(150, 122, 26, 48).rotateX(Math.PI / 2), castM, [0, 0, ZH + 100]));
      for (const sx of [-1, 1]) for (const dz of [ZH + 160, ZH + 240]) for (const dd of [0.2, 0.5, 0.8]) head.add(mk(cylX(7, 6), M.dark, [sx * (w / 2 + 12), ya + (yb - ya) * dd, dz]));
      head.add(mk(box(256, 6, 120), M.accent, [0, ya - 12, ZH + 480]));
      head.add(mk(box(256, 6, 14), M.dark, [0, ya - 12, ZH + 405]));
      head.add(mk(box(120, 70, 50), M.dark, [0, yb - 30, ZH + 640]));
      head.add(mk(cylZ(95, 130), M.dark, [0, 70, ZH + 700]));               // 主軸モータ
      // 主軸（カートリッジ・主軸端・ドライブキー）
      const SPM = new THREE.MeshStandardMaterial({ color: 0x8d969f, metalness: 0.85, roughness: 0.32, envMap: ENV });
      const SPN = new THREE.MeshStandardMaterial({ color: 0xd5dade, metalness: 1, roughness: 0.22, envMap: ENV });
      head.add(mk(cylZ(118, 24), M.dark, [0, 0, ZH + 100]));
      head.add(mk(new THREE.CylinderGeometry(96, 100, 70, 48).rotateX(Math.PI / 2), SPM, [0, 0, ZH + 53]));
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; head.add(mk(cylZ(6, 6), M.dark, [Math.cos(a) * 108, Math.sin(a) * 108, ZH + 115])); }
      head.add(mk(new THREE.CylinderGeometry(82, 90, 12, 48).rotateX(Math.PI / 2), SPN, [0, 0, ZH + 12]));
      head.add(mk(cylZ(70, 6), SPN, [0, 0, ZH + 3]));
    }
    // 主軸と一緒に回る部分（ドライブキー・工具）
    const spinG = new THREE.Group(); spinG.position.set(0, 0, ZH); head.add(spinG);
    for (const sx of [-1, 1]) spinG.add(mk(box(16, 26, 12), TM.bright, [sx * 50, 0, -4]));
    const toolG = new THREE.Group(); spinG.add(toolG);
    // クーラントホース（玉連結ホース 3 本＋オレンジのノズル）。ATC のアームが来る左側は空ける
    const nozzles = [];
    head.add(mk(new THREE.TorusGeometry(116, 10, 10, 40), M.dark, [0, 0, ZH + 68]));
    {
      const hoseM = std(0x2f7fd0, { roughness: 0.35, metalness: 0.1 }), tipM = std(0xff8a1f, { roughness: 0.4 });
      for (const ang of [Math.PI + 1.75, 0, Math.PI + 4.53]) {
        const c = Math.cos(ang), sn = Math.sin(ang);
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(c * 116, sn * 116, ZH + 60), new THREE.Vector3(c * 160, sn * 160, ZH + 30),
          new THREE.Vector3(c * 170, sn * 170, ZH - 35), new THREE.Vector3(c * 115, sn * 115, ZH - 75)]);
        const N = 9;
        for (let k = 0; k <= N; k++) {
          const p = curve.getPoint(k / N);
          head.add(mk(new THREE.SphereGeometry(11, 10, 8), hoseM, [p.x, p.y, p.z]));
          if (k < N) {
            const q = curve.getPoint((k + 0.5) / N), t = curve.getTangent((k + 0.5) / N);
            const cy = mk(new THREE.CylinderGeometry(8, 8, 14, 10), hoseM, [q.x, q.y, q.z]);
            cy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t); head.add(cy);
          }
        }
        const end = curve.getPoint(1);
        nozzles.push({ end, tipM, nz: null });
      }
    }
    // --- ATC（ダブルアーム式・円盤マガジン） ---
    const atc = (() => {
      const AH = 340, AZ = ZH - 9, piv = [-AH, 0];
      const R = 200, NP = SPEC.pots, mc0 = [-2 * AH, R];   // マガジンは受け渡しのポットの奥。待機中のアームが主軸頭から離れ、間に仕切りとシャッターが入る
      const potM = new THREE.MeshStandardMaterial({ color: 0x3d444c, metalness: 0.7, roughness: 0.4, envMap: ENV });
      const armM = new THREE.MeshStandardMaterial({ color: 0x59636d, metalness: 0.8, roughness: 0.32, envMap: ENV });
      const disc = new THREE.Group(); disc.position.set(mc0[0], mc0[1], 0); scene.add(disc);
      disc.add(mk(cylZ(R - 30, 12), potM, [0, 0, ZH + 12]));
      disc.add(mk(cylZ(60, 70), M.dark, [0, 0, ZH + 50]));
      const pots = [];
      for (let k = 0; k < NP; k++) {
        const th = (k / NP) * Math.PI * 2, px = Math.cos(th) * R, py = Math.sin(th) * R;
        disc.add(mk(new THREE.CylinderGeometry(40, 40, 22, 24, 1, true).rotateX(Math.PI / 2), potM, [px, py, ZH + 11]));
        const lbl = mk(box(16, 6, 12), k === 0 ? std(0xf2c200) : M.gray, [Math.cos(th) * (R + 48), Math.sin(th) * (R + 48), ZH + 11]); lbl.rotation.z = th; disc.add(lbl);
        const tg = new THREE.Group(); tg.position.set(px, py, ZH); disc.add(tg);
        pots.push({ th, tg, T: -1 });
      }
      {   // マガジンとアームの台。外壁ではなく、コラムの左の側面から張り出して支える
        const yc = yy(COL), c = 0x3a4248;
        fix.add(mk(cylZ(70, 120), M.dark, [mc0[0], mc0[1], ZH + 145]));                                   // 割出しモータ
        boxAt(fix, [mc0[0] - 80, mc0[1] - 80, ZH + 205], [mc0[0] + 80, yc + 200, ZH + 275], M.cast, c);             // マガジンの上を通る腕
        boxAt(fix, [mc0[0] - 80, yc + 60, ZH + 205], [-340, yc + 200, ZH + 275], M.cast, c);               // コラムへ渡す梁
        boxAt(fix, [-366, yc + 20, ZH + 60], [-336, yc + 310, ZH + 420], M.cast, c);                       // コラムへの取付け板とボルト
        for (const y of [60, 270]) for (const z of [100, 380]) fix.add(mk(cylX(13, 14, 6), M.dark, [-372, yc + y, ZH + z]));
        prof(fix, [[-560, ZH + 205], [-366, ZH + 205], [-366, ZH + 75]].map(([x, z]) => [x, z]), 0, 24, M.cast, 0).applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, yc + 142, 0, 1, 0, 0, 0, 0, 0, 1));   // 斜めの控え
      }
      boxAt(fix, [-AH - 40, -40, ZH + 100], [-AH + 40, 40, ZH + 260], M.cast, 0x3d463f);       // ギヤボックス
      boxAt(fix, [-AH - 20, 0, ZH + 200], [-AH + 38, yy(COL), ZH + 260], M.cast, 0x3d463f);             // コラムへの腕
      const arm = new THREE.Group(); arm.position.set(piv[0], piv[1], 0); scene.add(arm);
      arm.add(mk(cylZ(14, 100), M.steel, [0, 0, AZ + 55]));
      arm.add(mk(cylZ(46, 50), armM, [0, 0, AZ + 5]));
      arm.add(mk(box(2 * AH - 70, 46, 30), armM, [0, 0, AZ]));
      for (const e of [1, -1]) {
        const c = mk(new THREE.TorusGeometry(34, 9, 8, 20, Math.PI * 1.25), armM, [e * AH, 0, AZ]); c.rotation.z = e > 0 ? Math.PI * 0.375 : Math.PI * 1.375; arm.add(c);
        arm.add(mk(box(16, 20, 26), M.dark, [e * (AH - 30), 0, AZ]));
      }
      const ends = [1, -1].map((e) => { const g = new THREE.Group(); g.position.set(e * AH, 0, ZH); arm.add(g); return g; });
      return { AH, NP, disc, pots, arm, ends, content: [], rot: 0, ex: null, face: -Math.PI / 2 };   // face = 交換するポットの向き（手前＝−Y）
    })();
    // --- ATC 室（マガジンとアームを囲う箱とシャッター。js/atcroom.js）。テーブルとワークは箱の下を通る ---
    let room = null, roomZ = 0;
    /** 箱の底と口の下端の高さを段取りに合わせる。top = 素材の上面、len = いちばん長い工具の突出し。
        ふだんは 1272。素材が高ければ上げ、工具が長ければ下げる（両方は無理なら素材を優先） */
    function fitRoom(top, len) {
      const z = Math.round(Math.max(top + 52, Math.min(1272, ZH - 110 - SPEC.HOLDER_L - len - 15)));   // 110 = 工具を抜く下降量
      if (z === roomZ) return false;
      if (room) room.dispose();
      roomZ = z;
      room = global.MCATC.create({ scene, env: ENV, pack: global.MCCOVER.pack, s: -1, x: 275, xo: 1008, y0: -430, y1: 500, step: { x: 385, y: 428 }, zi: z - 32, zo: z + 13, top: H - 6, open: { y: 402, z0: z, z1: 1720, lip: 18 } });
      return true;
    }
    fitRoom(0, 0);
    let peek = false;   // ［ATC］の視点のときは、手前の板を外して中を見せる
    // --- 外装カバー・操作盤・表示灯・制御盤・コンベヤ・タンク（js/cover.js） ---
    const cover = global.MCCOVER.create({ scene, M, env: ENV, textPlane, drawPendant, X: W2, Y0: yy(0), Y1: yy(DEP), H, door: DOOR, title: 'VERTICAL MACHINING CENTER  V-560', accent: 0x1f6fb2, style: 'a', conv: { in: [-772, 772] }, mist: { x: 802, y: 930 } });
    const screen = cover.screen;

    // ================= ワーク・バイス（テーブルと一緒に動く） =================
    const workG = new THREE.Group(); tableG.add(workG);
    let stockInfo = null;   // { sx, sy, sz, grip, top(世界 Z), bottom }
    let stockMesh = null;
    const pathG = new THREE.Group(); tableG.add(pathG);
    const vm = new THREE.MeshStandardMaterial({ color: 0x2f4a66, metalness: 0.45, roughness: 0.42, envMap: ENV, envMapIntensity: 0.6 });
    const gm = new THREE.MeshStandardMaterial({ color: 0xc9cfd5, metalness: 1, roughness: 0.22, envMap: ENV });
    const pm = new THREE.MeshStandardMaterial({ color: 0xc3c9cf, metalness: 0.9, roughness: 0.35, envMap: ENV });
    function clearGroup(g) {
      while (g.children.length) {
        const c = g.children.pop();
        c.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      }
    }
    /** 素材をバイスに取り付ける。mesh は Stock のメッシュ（Y が上の座標で原点 = 素材の左手前・上面） */
    function setStock(mesh, sx, sy, sz, grip) {
      clearGroup(workG);
      if (stockMesh && stockMesh.parent) stockMesh.parent.remove(stockMesh);
      const V = SPEC.vise, floorZ = TT + V.floor;
      const g = Math.max(0, Math.min(grip, sz - 1, V.jawH - 5));
      const par = V.jawH - g;                         // 平行台の高さ
      const bottom = floorZ + par, top = bottom + sz;
      const cy = yy(FRONT);                           // テーブル中央の Y（世界）
      const y0 = cy - sy / 2, y1 = cy + sy / 2;       // 素材の手前・奥
      const jw = Math.max(V.jawW, Math.min(sx * 0.6, 220)) / 2, JT = V.jawT;
      // 本体（口金の下の台）：手前の移動口金から奥の固定口金まで
      const by0 = y0 - JT - 110, by1 = y1 + JT + 20;
      boxAt(workG, [-jw - 20, by0, TT], [jw + 20, by1, floorZ], vm, 0x1c2a38);
      for (const sxx of [-1, 1]) boxAt(workG, [sxx * (jw + 20) - (sxx > 0 ? 16 : 0), by0, floorZ], [sxx * (jw + 20) + (sxx < 0 ? 16 : 0), by1, floorZ + 4], gm);   // 摺動面
      for (const ex of [-1, 1]) for (const ey of [by0 + 30, by1 - 30]) {   // 取付けの耳とボルト
        boxAt(workG, [ex * (jw + 20) - (ex < 0 ? 28 : 0), ey - 18, TT], [ex * (jw + 20) + (ex > 0 ? 28 : 0), ey + 18, TT + 16], vm);
        workG.add(mk(new THREE.CylinderGeometry(9, 9, 10, 6).rotateX(Math.PI / 2), gm, [ex * (jw + 34), ey, TT + 21]));
      }
      // 平行台（敷板）：口金のすぐ内側に沿って 2 本。長さは口金と同じ、厚み 8。ワークの手前と奥の縁が乗る
      if (par > 0.5) {
        const pt = Math.min(8, sy / 4);
        boxAt(workG, [-jw, y0, floorZ], [jw, y0 + pt, bottom], pm);
        boxAt(workG, [-jw, y1 - pt, floorZ], [jw, y1, bottom], pm);
      }
      // 固定口金（奥）・移動口金（手前）。口金の上面 = 底 + つかみ代
      const jt = floorZ + V.jawH;
      boxAt(workG, [-jw, y1, floorZ], [jw, y1 + JT, jt], vm, 0x1c2a38);
      boxAt(workG, [-jw + 3, y1, jt - 40], [jw - 3, y1 + 6, jt - 2], pm);
      boxAt(workG, [-jw, y0 - JT, floorZ], [jw, y0, jt], vm, 0x1c2a38);
      boxAt(workG, [-jw + 3, y0 - 6, jt - 40], [jw - 3, y0, jt - 2], pm);
      for (const k of [-1, 1]) { workG.add(mk(cylY(5, 3), M.dark, [k * jw * 0.55, y0 - 0.5, jt - 20])); workG.add(mk(cylY(5, 3), M.dark, [k * jw * 0.55, y1 + 0.5, jt - 20])); }
      // 送りねじとハンドル（手前）
      workG.add(mk(cylY(11, 110), gm, [0, y0 - JT - 55, floorZ - 24]));
      workG.add(mk(new THREE.CylinderGeometry(15, 15, 30, 6), M.dark, [0, by0 - 15, floorZ - 24]));
      workG.add(mk(cylX(6, 160), gm, [0, by0 - 32, floorZ - 24]));
      // 素材（Y 上の座標 → Z 上へ回して、左手前・上面に原点を合わせる）
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(-sx / 2, y0, top);
      mesh.castShadow = true; mesh.receiveShadow = true;
      tableG.add(mesh);
      stockMesh = mesh; global.MCCOVER.pack(workG); redraw = shadowOld = true;
      pathG.position.set(-sx / 2, y0, top);
      stockInfo = { sx, sy, sz, grip: g, top, bottom, y0, y1, jw, JT, jawTop: jt, floorZ, by0, by1 };
      return stockInfo;
    }

    // ================= 工具の形 =================
    // gauge = 0（ゲージライン）、刃先 = -(HOLDER_L + 突出し)
    function setToolMesh(g, tool) {
      buildTool(g, tool); shadowOld = true;
      if (tool) global.MCCOVER.pack(g, g.children.filter((o) => g.userData.led && o.material === g.userData.led));
    }
    function buildTool(g, tool) {
      g.userData.led = null;
      while (g.children.length) { const c = g.children.pop(); c.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
      g.userData.key = tool ? JSON.stringify(tool) : '';
      if (!tool) return;
      const r = tool.dia / 2, L = SPEC.HOLDER_L + tool.len, TIP = -L, nut = TIP + tool.len;
      const Z = (geo) => geo.rotateX(Math.PI / 2);
      const addm = (geo, m, z) => { const o = mk(geo, m, [0, 0, z]); g.add(o); return o; };
      // BT40 ホルダ：テーパ（主軸の中）→ フランジ（V 溝）
      addm(Z(new THREE.CylinderGeometry(22, 31.75, 6, 40)), TM.holder, 3);
      addm(Z(new THREE.CylinderGeometry(31.75, 31.75, 7, 40)), TM.holder, -3.5);
      addm(Z(new THREE.CylinderGeometry(31.75, 27, 3.5, 40)), TM.holder, -8.75);
      addm(Z(new THREE.CylinderGeometry(27, 31.75, 3.5, 40)), TM.holder, -12.25);
      addm(Z(new THREE.CylinderGeometry(31.75, 31.75, 4, 40)), TM.holder, -16);
      g.add(mk(box(5, 14, 8), TM.mark, [30.5, 0, -3.5]));                   // 回転が分かる目印
      const hb = -18, face = tool.type === 'face';
      if (tool.type === 'probe') {   // タッチプローブ：シャンク → 本体（LED の帯）→ スタイラス → ルビー球
        const P = SPEC.probe, bot = TIP + Math.min(P.stylus, tool.len - 10), top = Math.min(hb - 4, bot + P.bodyH);
        if (hb - top > 0.5) addm(Z(new THREE.CylinderGeometry(12.5, 12.5, hb - top, 32)), TM.holder, top + (hb - top) / 2);
        addm(Z(new THREE.CylinderGeometry(P.bodyR, P.bodyR, top - bot - 8, 40)), TM.probe, bot + 8 + (top - bot - 8) / 2);
        addm(Z(new THREE.CylinderGeometry(P.bodyR, 9, 8, 40)), TM.probe, bot + 4);
        const led = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, emissive: 0x000000, roughness: 0.4 });
        addm(Z(new THREE.CylinderGeometry(P.bodyR + 0.4, P.bodyR + 0.4, 5, 40)), led, top - 12);
        g.userData.led = led;
        addm(Z(new THREE.CylinderGeometry(P.stemR, P.stemR, bot - (TIP + r), 16)), TM.stem, (bot + TIP + r) / 2);
        addm(new THREE.SphereGeometry(r, 24, 16), TM.ruby, TIP + r);
        return;
      }
      const nutH = face ? 0 : 14, bodyLen = hb - (nut + nutH);
      if (bodyLen > 1) addm(Z(new THREE.CylinderGeometry(25, face ? 22 : Math.max(12, Math.min(18, r + 8)), bodyLen, 36)), TM.holder, nut + nutH + bodyLen / 2);
      if (nutH) addm(Z(new THREE.CylinderGeometry(Math.max(12, Math.min(20, r + 9)), Math.max(12, Math.min(20, r + 9)), nutH, 6)), TM.bright, nut + nutH / 2);
      if (face) {
        const Hh = Math.min(42, tool.len - 5);
        addm(Z(new THREE.CylinderGeometry(r - 4, r - 2, Hh - 6, 48)), TM.body, TIP + 6 + (Hh - 6) / 2);
        addm(Z(new THREE.CylinderGeometry(r - 2, r - 2, 6, 48)), TM.body, TIP + 3);
        const n = Math.max(4, Math.round(tool.dia / 9));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
          const pocket = mk(box(16, 14, 22), TM.holder, [c * (r - 6), sn * (r - 6), TIP + 11]); pocket.rotation.z = a; g.add(pocket);
          const ins = mk(box(3, 12, 12), TM.insert, [c * (r - 2.5), sn * (r - 2.5), TIP + 6]); ins.rotation.z = a + 0.25; g.add(ins);
        }
        if (tool.len - Hh > 1) addm(Z(new THREE.CylinderGeometry(22, 22, tool.len - Hh, 32)), TM.holder, TIP + Hh + (tool.len - Hh) / 2);
      } else if (tool.type === 'spot') {
        const sr = tool.dia >= 10 ? r * 0.8 : r;
        addm(Z(new THREE.ConeGeometry(r, r, 40)).rotateX(Math.PI), TM.bright, TIP + r / 2);
        addm(Z(new THREE.CylinderGeometry(sr, sr, tool.len - r, 32)), TM.carbide, TIP + r + (tool.len - r) / 2);
      } else if (tool.type === 'drill' || tool.type === 'tap') {
        const cone = r * Math.tan((31 * Math.PI) / 180), fl = Math.min(tool.len - 8, Math.max(tool.dia * 3, 30));
        addm(Z(new THREE.ConeGeometry(r, cone, 40)).rotateX(Math.PI), tool.type === 'tap' ? TM.bright : TM.hss, TIP + cone / 2);
        addm(fluteGeo(r, fl - cone, tool.type === 'tap' ? 3 : 2, tool.type === 'tap' ? 0.25 : 0.5, tool.type === 'tap' ? 1.5 * 6 : tool.dia * 4.2), tool.type === 'tap' ? TM.bright : TM.hss, TIP + cone + (fl - cone) / 2);
        addm(Z(new THREE.CylinderGeometry(r, r, tool.len - fl, 32)), tool.type === 'tap' ? TM.bright : TM.hss, TIP + fl + (tool.len - fl) / 2);
      } else {   // エンドミル（4 枚刃）・ボール（2 枚刃）・面取り
        const b = tool.type === 'ball' ? r : 0, fl = Math.max(Math.min(tool.len - 8, tool.dia * 2.5), b + 1);
        if (b) addm(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).rotateX(Math.PI / 2), TM.carbide, TIP + r);
        addm(fluteGeo(r, fl - b, b ? 2 : 4, 0.28, tool.dia * 3.2), TM.carbide, TIP + b + (fl - b) / 2);
        addm(Z(new THREE.CylinderGeometry(r * 0.97, r * 0.97, tool.len - fl, 32)), TM.carbide, TIP + fl + (tool.len - fl) / 2);
      }
    }

    // ================= 工具経路 =================
    function setPath(rap, fed) {
      clearGroup(pathG);
      if (rap.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(rap, 3));
        const l = new THREE.LineSegments(g, new THREE.LineDashedMaterial({ color: 0xff9f43, dashSize: 4, gapSize: 3, transparent: true, opacity: 0.8, depthTest: true }));
        l.computeLineDistances(); pathG.add(l);
      }
      if (fed.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(fed, 3));
        pathG.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x3fd0ff, transparent: true, opacity: 0.9 })));
      }
    }

    // ================= 粒（クーラント） =================
    const dropTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(230,245,255,0.7)'); gr.addColorStop(1, 'rgba(200,230,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();
    class Spray {
      constructor(max, size, color, opacity, streak = 0, streakOpacity = 0.5) {
        this.max = max; this.n = 0; this.streak = streak;
        this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3); this.life = new Float32Array(max); this.kind = new Uint8Array(max);
        this.geo = new THREE.BufferGeometry();
        this.geo.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
        this.geo.setDrawRange(0, 0);
        this.pts = new THREE.Points(this.geo, new THREE.PointsMaterial({ size, map: dropTex, color, transparent: true, opacity, depthWrite: false, sizeAttenuation: true }));
        this.pts.frustumCulled = false; scene.add(this.pts);
        if (streak) {
          this.lp = new Float32Array(max * 6);
          this.lgeo = new THREE.BufferGeometry(); this.lgeo.setAttribute('position', new THREE.BufferAttribute(this.lp, 3)); this.lgeo.setDrawRange(0, 0);
          this.lines = new THREE.LineSegments(this.lgeo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: streakOpacity, depthWrite: false }));
          this.lines.frustumCulled = false; scene.add(this.lines);
        }
      }
      emit(x, y, z, vx, vy, vz, life, kind = 0) {
        if (this.n >= this.max) return;
        const i = this.n++, k = i * 3;
        this.p[k] = x; this.p[k + 1] = y; this.p[k + 2] = z; this.v[k] = vx; this.v[k + 1] = vy; this.v[k + 2] = vz; this.life[i] = life; this.kind[i] = kind;
      }
      update(dt, hit, splash) {
        let j = 0;
        for (let i = 0; i < this.n; i++) {
          const k = i * 3;
          let life = this.life[i] - dt;
          this.v[k + 2] -= 9800 * dt * (this.kind[i] === 2 ? 0.15 : 1);
          const x = this.p[k] + this.v[k] * dt, y = this.p[k + 1] + this.v[k + 1] * dt;
          let z = this.p[k + 2] + this.v[k + 2] * dt;
          const h = hit ? hit(x, y, z) : null;
          if (h !== null && z <= h) {
            if (this.kind[i] === 0 && splash && Math.random() < splash) {
              const a = Math.random() * Math.PI * 2, s = 250 + Math.random() * 550;
              this.v[k] = Math.cos(a) * s; this.v[k + 1] = Math.sin(a) * s; this.v[k + 2] = 250 + Math.random() * 600;
              z = h + 1; this.kind[i] = 1; life = Math.min(life, 0.25 + Math.random() * 0.2);
            } else life = 0;
          }
          if (life <= 0 || y < -515 || Math.abs(x) > 1004 || room.inside(x, y, z)) continue;   // 機内の壁の外と ATC 室の中へは入れない
          const kj = j * 3;
          this.p[kj] = x; this.p[kj + 1] = y; this.p[kj + 2] = z;
          this.v[kj] = this.v[k]; this.v[kj + 1] = this.v[k + 1]; this.v[kj + 2] = this.v[k + 2];
          this.life[j] = life; this.kind[j] = this.kind[i]; j++;
        }
        this.n = j;
        this.geo.setDrawRange(0, j); this.geo.attributes.position.needsUpdate = true;
        if (this.streak) {
          const P = this.p, V = this.v, Lp = this.lp, st = this.streak;
          for (let i = 0; i < j; i++) {
            const k = i * 3, q = i * 6;
            Lp[q] = P[k]; Lp[q + 1] = P[k + 1]; Lp[q + 2] = P[k + 2];
            Lp[q + 3] = P[k] - V[k] * st; Lp[q + 4] = P[k + 1] - V[k + 1] * st; Lp[q + 5] = P[k + 2] - V[k + 2] * st;
          }
          this.lgeo.setDrawRange(0, j * 2); this.lgeo.attributes.position.needsUpdate = true;
        }
      }
    }
    const coolFx = new Spray(2600, 9, 0xf2f8ff, 0.85, 0.014, 0.6);
    const rnd = (a, b) => a + Math.random() * (b - a);
    // ノズルの先（刃先を向く。工具の長さで向きを変える）
    const nozzleMeshes = nozzles.map((n) => { const o = mk(new THREE.CylinderGeometry(5, 10, 30, 10), n.tipM); head.add(o); n.nz = o; return o; });
    let nozzleAimL = -1;
    function aimNozzles(L) {
      if (Math.abs(L - nozzleAimL) < 0.5) return;
      nozzleAimL = L;
      const target = new THREE.Vector3(0, 0, ZH - L + 12);
      for (const n of nozzles) {
        const aim = target.clone().sub(n.end).normalize();
        const tip = n.end.clone().addScaledVector(aim, 22);
        n.nz.position.copy(tip);
        n.nz.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim);
        n.out = n.end.clone().addScaledVector(aim, 38);
        n.aim = aim;
      }
    }

    // ================= 切りくず =================
    const CHIP_GEO = [[4.5, 1.1, 1.5], [6, 1.3, 1.2], [3.5, 0.9, 1.8], [2.5, 0.8, 2.4]].map(([r, t, a]) => new THREE.TorusGeometry(r, t, 5, 12, Math.PI * a));
    const chipSet = (parent, max) => CHIP_GEO.map((geo) => { const o = new THREE.InstancedMesh(geo, M.chip, max); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; parent.add(o); return o; });
    const NG = CHIP_GEO.length, MAX_FLY = 300, MAX_SETTLED = 700;
    const flying = [];   // 飛んでいる切りくず（世界座標。位置だけ持ち、描くのは flyM）
    const flyM = chipSet(scene, MAX_FLY), setM = chipSet(tableG, MAX_SETTLED / NG);   // setM = テーブル・バイスの上にたまった切りくず
    const setN = new Array(NG).fill(0), tmpC = new THREE.Object3D();
    function clearChips() {
      setN.fill(0); setM.forEach((m) => { m.count = 0; });
      for (const c of flying) c.visible = false;
      flyM.forEach((m) => { m.count = 0; }); redraw = true;
    }

    // ================= 文字の板（操作盤の画面） =================
    function textPlane(w, h, draw, cw = 512) {
      const c = document.createElement('canvas'); c.width = cw; c.height = Math.round((cw * h) / w);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      o.userData.redraw = (...a) => { draw(c.getContext('2d'), c.width, c.height, ...a); tex.needsUpdate = true; };
      o.userData.redraw();
      return o;
    }
    function drawPendant(g, W, Hh, st) {
      st = st || {};
      g.fillStyle = '#0b1622'; g.fillRect(0, 0, W, Hh);
      g.fillStyle = st.color || '#3a4a5c'; g.fillRect(0, 0, W, 56);
      g.fillStyle = '#fff'; g.font = "bold 34px 'Yu Gothic UI', Meiryo, sans-serif"; g.textBaseline = 'middle';
      g.fillText(st.title || 'POWER ON', 16, 30);
      g.font = '26px Consolas, monospace'; g.fillStyle = '#ffe680';
      g.fillText(st.o || '', 16, 84);
      g.fillStyle = '#fff'; g.font = "22px Consolas, 'Yu Gothic UI', monospace";
      g.fillText(String(st.block || '').slice(0, 30), 120, 84);
      g.fillStyle = '#9fe0ff'; g.font = '30px Consolas, monospace';
      const f = (v) => (v >= 0 ? ' ' : '-') + Math.abs(v || 0).toFixed(3).padStart(8);
      g.fillText(`X${f(st.x)}`, 16, 130); g.fillText(`Y${f(st.y)}`, 16, 168); g.fillText(`Z${f(st.z)}`, 16, 206);
      g.font = '26px Consolas, monospace';
      g.fillText(`T${String(st.t || 0).padStart(2, '0')}`, 300, 130);
      g.fillText(`S${String(st.s || 0).padStart(5)}`, 300, 168);
      g.fillText(`F${String(Math.round(st.f || 0)).padStart(5)}`, 300, 206);
      g.fillStyle = '#9aa8b6'; g.font = '20px Consolas, monospace';
      g.fillText(st.status || '', 16, Hh - 22);
    }

    // ================= カメラ =================
    const VIEWS = {
      all: { name: tl('外観'), t: [80, 150, 1180], p: [-3100, -5300, 3000] },
      inside: { name: tl('機内'), t: [0, -40, 1060], p: [420, -700, 1420] },
      tool: { name: tl('工具アップ'), t: [0, 0, 1040], p: [170, -330, 1130] },
      atc: { name: 'ATC', t: [-430, 40, 1540], p: [-180, -1400, 2080] },
      work: { name: tl('ワーク'), t: [0, 0, 1070], p: [0, -330, 1330] },
      front: { name: tl('正面'), t: [0, 0, 1050], p: [0, -1250, 1150] },
    };
    function setView(name) {
      const v = VIEWS[name]; if (!v) return;
      peek = name === 'atc';
      cover.set(name === 'all' ? 'full' : 'cut');   // 外観はカバーを全部付け、機内などは手前と天井のカバーだけ外す
      camera.position.set(...v.p); controls.target.set(...v.t); controls.update();
    }

    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix(); redraw = true;
    }
    new ResizeObserver(resize).observe(host);

    // ================= 状態に合わせて動かす =================
    let spinAngle = 0, cutAccum = 0, scrKey = '';
    const _v = new THREE.Vector3();
    /**
     * st: { pos(機械), tool(主軸の工具 {type,dia,len} or null), toolNo, spin(-1/0/1), S, cool, door(0〜1),
     *       atc: {u, prev, next} | null, shutter(0〜1。0 より大きければ ATC のシャッターを開ける。値は少なくとも開いている量), tsel, tools: {T: tool}, removed(このコマに削った体積 mm³), lamp: 'run'|'stop'|'alarm'|'off', screen:{...} }
     */
    function update(st, dt) {
      const P = st.pos;
      const ox = -(P.x - SPEC.XC), oy = -(P.y - SPEC.YC);
      tableG.position.set(ox, oy, 0);
      saddleG.position.set(0, oy, 0);
      if (bed.set(ox, oy, SPEC.ZH + 120 + P.z, SPEC.ZH + 700 + P.z, cover.mode !== 'none')) shadowOld = true;   // 送りのカバーの伸び縮み。［なし］では外して中を見せる
      head.position.z = P.z;
      // 扉
      cover.door(st.door);
      // 主軸の回転（見た目は 1〜3 回/秒。実回転のままだと止まって見える）
      if (st.spin) spinAngle -= st.spin * (1 + (2 * Math.min(st.S || 0, 12000)) / 12000) * Math.PI * 2 * dt;
      spinG.rotation.z = spinAngle;
      // ATC：u = 交換の進み 0〜1（つかむ → 抜く → 180° → 差す → 戻る）
      const A = atc;
      if (!A.content.length || A.content.length !== A.NP) {
        A.content = Array.from({ length: A.NP }, (_, k) => 0);
        const nums = Object.keys(st.tools).map(Number).filter((t) => t !== st.toolNo).sort((a, b) => a - b);
        nums.slice(0, A.NP).forEach((t, k) => { A.content[k] = t; });
      }
      const u = st.atc ? st.atc.u : -1;
      if (!st.atc && fitRoom(stockInfo ? stockInfo.top : 0, Object.values(st.tools).reduce((m, t) => Math.max(m, t.len || 0), 0))) shadowOld = true;
      if (room.set(!!st.shutter, u >= 0 ? 1 : st.shutter || 0, peek, cover.mode !== 'none', dt)) shadowOld = true;   // シャッター：アームが動く前に開き、戻ったら閉じる
      const sm = (w) => { w = Math.min(1, Math.max(0, w)); return w * w * (3 - 2 * w); };
      if (u >= 0 && !A.ex) {
        let k = A.content.indexOf(st.atc.next || 0);
        if (k < 0) k = A.content.indexOf(0);
        A.ex = { k: k >= 0 ? k : 0, prev: st.atc.prev || 0, next: st.atc.next || 0 };
      }
      if (u < 0 && A.ex) { A.content[A.ex.k] = A.ex.prev; A.ex = null; }
      if (!A.ex) {   // 主軸の工具がマガジンにも残っていたら直す・工具表の変更を反映
        const i = A.content.indexOf(st.toolNo);
        if (st.toolNo && i >= 0) A.content[i] = 0;
        for (let k = 0; k < A.NP; k++) if (A.content[k] && !st.tools[A.content[k]]) A.content[k] = 0;
        for (const T of Object.keys(st.tools).map(Number)) {
          if (T !== st.toolNo && !A.content.includes(T)) { const e = A.content.indexOf(0); if (e >= 0) A.content[e] = T; }
        }
      }
      let spT = st.toolNo, ang = Math.PI / 2, dz = 0, carry = [0, 0];
      if (A.ex) {
        const { prev, next } = A.ex;
        if (u < 0.15) {
          ang = Math.PI / 2 * (1 - sm(u / 0.15)); spT = prev;
          let d = A.face - A.pots[A.ex.k].th - A.rot; d = Math.atan2(Math.sin(d), Math.cos(d));
          A.rot += u > 0.1 ? d : Math.sign(d) * Math.min(Math.abs(d), dt * 25);
        } else if (u < 0.8) {
          spT = 0; carry = [prev, next];
          dz = u < 0.3 ? -110 * sm((u - 0.15) / 0.15) : u < 0.65 ? -110 : -110 * (1 - sm((u - 0.65) / 0.15));
          ang = u < 0.3 ? 0 : u < 0.65 ? Math.PI * sm((u - 0.3) / 0.35) : Math.PI;
        } else { ang = Math.PI - (Math.PI / 2) * sm((u - 0.8) / 0.2); spT = next; }
      } else {   // 待機中：次に使う工具のポットを交換位置へ割り出す
        const k = st.tsel ? A.content.indexOf(st.tsel) : -1;
        if (k >= 0) { let d = A.face - A.pots[k].th - A.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); A.rot += Math.sign(d) * Math.min(Math.abs(d), dt * 4); }
      }
      A.disc.rotation.z = A.rot;
      A.arm.rotation.z = ang; A.arm.position.z = dz;
      const toolOf = (T) => (T ? st.tools[T] || null : null);
      const keyOf = (T) => { const t = toolOf(T); return t ? JSON.stringify(t) : ''; };
      A.ends.forEach((g, j) => { if (g.userData.key !== keyOf(carry[j])) setToolMesh(g, toolOf(carry[j])); });
      if (toolG.userData.key !== keyOf(spT)) setToolMesh(toolG, toolOf(spT));
      if (toolG.userData.led) {   // プローブの LED：緑＝待機、赤＝接触（スキップ信号）
        const c = st.probeLed === 'hit' ? 0xff2020 : st.probeLed === 'ready' ? 0x20e040 : 0x000000;
        toolG.userData.led.emissive.setHex(c); toolG.userData.led.color.setHex(c ? c : 0x1a1a1a);
      }
      A.pots.forEach((p, k) => {
        const want = A.ex && k === A.ex.k ? (u < 0.15 ? A.ex.next : u < 0.8 ? 0 : A.ex.prev) : A.content[k];
        const key = keyOf(want);
        if (p.key !== key) { p.key = key; setToolMesh(p.tg, toolOf(want)); }
      });
      // 刃先
      const tool = toolOf(st.toolNo);
      const L = tool ? SPEC.HOLDER_L + tool.len : 0;
      const tipZ = SPEC.ZH + P.z - L;
      aimNozzles(L || 120);
      // クーラント：ノズルから刃先へ
      if (st.cool && st.door < 0.5) {
        for (const n of nozzles) {
          const nx = n.out.x, ny = n.out.y, nz = n.out.z + P.z;
          const dx = 0 - nx, dy = 0 - ny, dzz = tipZ + 14 - nz, L0 = Math.hypot(dx, dy, dzz), sp0 = 2400;
          for (let k = 0; k < 14; k++) {
            const j = rnd(0, dt);
            coolFx.emit(nx + (dx / L0) * sp0 * j, ny + (dy / L0) * sp0 * j, nz + (dzz / L0) * sp0 * j,
              (dx / L0) * sp0 + rnd(-40, 40), (dy / L0) * sp0 + rnd(-40, 40), (dzz / L0) * sp0 + rnd(-40, 40), 0.6);
          }
        }
        for (let k = 0; k < 5; k++) {   // テーブルの縁からの垂れと、パンの洗浄ノズル
          const s = k % 2 ? 1 : -1;
          coolFx.emit(Math.max(ox - 440, Math.min(ox + 440, rnd(-230, 230))), oy + s * (SPEC.table.d / 2 + 3), SPEC.TT - rnd(5, 90), 0, s * rnd(10, 60), 0, 0.5, 1);
          coolFx.emit(s * 940, -400 + 300 * Math.floor(Math.random() * 6) + rnd(-6, 6), 600, -s * rnd(250, 420), rnd(-60, 60), -rnd(200, 400), 0.3, 1);
        }
      }
      const S = stockInfo;
      const surf = (x, y) => {   // 世界の (x,y) での当たる面の高さ
        if (!S) return SPEC.TT;
        const lx = x - ox, ly = y - oy;
        if (Math.abs(lx) <= S.sx / 2 && ly >= S.y0 && ly <= S.y1) return st.heightAt ? S.top + st.heightAt(lx + S.sx / 2, ly - S.y0) : S.top;
        if (Math.abs(lx) <= S.jw && ((ly >= S.y0 - S.JT && ly < S.y0) || (ly > S.y1 && ly <= S.y1 + S.JT))) return S.jawTop;
        if (Math.abs(lx) <= S.jw + 20 && ly >= S.by0 && ly <= S.by1) return S.floorZ;
        if (Math.abs(lx) <= SPEC.table.w / 2 && Math.abs(ly - yy(FRONT)) <= SPEC.table.d / 2) return SPEC.TT;
        return bed.floorAt(x, y, ox, oy);
      };
      coolFx.update(dt, (x, y, z) => { const h = surf(x, y); return z <= h ? h : null; }, 0.35);
      // 切りくず：削った量に応じて刃先から飛ばす
      cutAccum += st.removed || 0;
      if (tool && cutAccum > 0) {
        const per = tool.type === 'face' ? 60 : tool.type === 'drill' ? 25 : 12;
        let n = Math.min(10, Math.floor(cutAccum / per));
        cutAccum -= n * per;
        if (cutAccum > per * 20) cutAccum = per * 20;
        while (n-- > 0) {
          let c = flying.find((o) => !o.visible);
          if (!c && flying.length < MAX_FLY) { c = new THREE.Object3D(); c.userData.k = flying.length % NG; flying.push(c); }
          if (!c) break;
          const rr = tool.dia / 2, a = Math.random() * Math.PI * 2, sp = (tool.type === 'drill' ? 250 : 500) + Math.random() * 900;
          const sc = Math.max(0.22, Math.min(0.6, tool.dia / 28));
          c.scale.setScalar(sc);
          c.position.set(Math.cos(a) * rr, Math.sin(a) * rr, tipZ + 3);
          c.userData.v = [Math.cos(a + 1.2 * (st.spin || 1)) * sp, Math.sin(a + 1.2 * (st.spin || 1)) * sp, 250 + Math.random() * 700];
          c.visible = true; c.userData.slide = 0; c.userData.kept = false;
        }
      } else if (!tool) cutAccum = 0;
      let nSlide = 0;   // パンの上を流れている数。枠（MAX_FLY）を使い切らないよう、増えたら新しく残さない
      for (const c of flying) if (c.visible && c.userData.kept) nSlide++;
      for (const c of flying) {
        if (!c.visible) continue;
        const v = c.userData.v;
        if (c.userData.slide) {   // パンの上：斜面を下り、溝を通って背面の口まで流れる
          const p = c.position, f = bed.drift(p.x, p.y, ox, oy);
          p.x += f[0] * dt; p.y += f[1] * dt; c.rotation.z += dt * 3; c.userData.slide += dt;
          const h = surf(p.x, p.y) + 5;
          if (p.y > 1322 || c.userData.slide > 14) c.visible = false;
          else if (h < p.z - 25) { c.userData.slide = 0; v[0] = f[0]; v[1] = f[1]; v[2] = 0; }   // 段の先から落ちる
          else p.z = h;
          continue;
        }
        v[2] -= 9800 * dt; c.position.x += v[0] * dt; c.position.y += v[1] * dt; c.position.z += v[2] * dt;
        c.rotation.x += dt * 20; c.rotation.y += dt * 13;
        if (room.inside(c.position.x, c.position.y, c.position.z)) { c.position.x -= v[0] * dt; v[0] = Math.abs(v[0]) * 0.25; v[1] *= 0.5; }   // 仕切りに当たって落ちる
        const h = surf(c.position.x, c.position.y);
        if (c.position.z <= h) {
          c.visible = false;
          if (h < SPEC.TT && Math.abs(c.position.x) < 1000 && (c.userData.kept || (nSlide < 200 && Math.random() < 0.4))) { c.visible = c.userData.kept = true; c.userData.slide = 0.001; c.position.z = h + 5; }
          if (h >= SPEC.TT) {   // テーブル・バイス・ワークの上に残す（テーブルと一緒に動く）
            const g = c.userData.k, m = setM[g], i = setN[g]++ % (MAX_SETTLED / NG);   // いっぱいになったら古いものから置き換える
            tmpC.scale.copy(c.scale); tmpC.rotation.set(Math.random() * 0.6, Math.random() * 0.6, Math.random() * 6.28);
            tmpC.position.set(c.position.x - ox, c.position.y - oy, h + 1.2 * c.scale.x); tmpC.updateMatrix();
            m.setMatrixAt(i, tmpC.matrix); m.count = Math.max(m.count, i + 1); m.instanceMatrix.needsUpdate = true;
          }
        }
      }
      flyM.forEach((m) => { m.userData.was = m.count; m.count = 0; });
      for (const c of flying) if (c.visible) { const m = flyM[c.userData.k]; c.updateMatrix(); m.setMatrixAt(m.count++, c.matrix); m.instanceMatrix.needsUpdate = true; }
      const chipsFly = flyM.some((m) => m.count || m.userData.was);
      // 表示灯
      if (cover.lamp(st.lamp)) redraw = true;
      // 操作盤の画面（変わったときだけ描き直す）
      const key = JSON.stringify(st.screen || {});
      if (key !== scrKey) { scrKey = key; screen.userData.redraw(st.screen); redraw = true; }
      // 外して見えなくなるのはカバーだけ（構造物は fix・head などにあり、いつも見える）
      if (cover.see(camera.position)) { shadowOld = true; fitSun(); }
      // 影は、物が動いたとき・削れたときだけ描き直す
      const mv = `${P.x},${P.y},${P.z},${st.door},${u},${A.rot},${toolG.userData.key}`;
      if (mv !== moveKey || st.stockCut) { moveKey = mv; shadowOld = true; }
      const flowing = bed.flow(!!(st.cool && st.door < 0.5), dt);
      if (flowing && st.cool && st.door < 0.5) cover.convey(dt);
      if (flowing || shadowOld || st.spin || coolFx.n || coolWas || chipsFly) redraw = true;
      coolWas = coolFx.n;
    }
    function fitSun() {   // 影の範囲：外観は機械全体、カバーを外したら機内に絞って細かく
      const w = cover.mode === 'full' ? 2500 : 1700, c = sun.shadow.camera;
      if (c.right === w) return;
      Object.assign(c, { left: -w, right: w, top: w, bottom: -w }); c.updateProjectionMatrix();
    }
    let idle = 0;
    const camWas = new THREE.Matrix4();
    function render() {
      controls.update(); camera.updateMatrixWorld();
      if (!camWas.equals(camera.matrixWorld)) { camWas.copy(camera.matrixWorld); redraw = true; }
      if (!redraw && ++idle < 10) return;          // 何も動いていないときは 10 コマに 1 回だけ描く
      renderer.shadowMap.needsUpdate = shadowOld;
      renderer.render(scene, camera);
      redraw = shadowOld = false; idle = 0;
    }
    // 動かない部品・一緒に動く部品を、材料ごとにまとめる
    global.MCCOVER.pack(fix); global.MCCOVER.pack(head, [spinG, ...nozzleMeshes]); global.MCCOVER.pack(atc.arm, atc.ends);
    global.MCCOVER.pack(atc.disc, atc.pots.map((p) => p.tg));

    return {
      SPEC, scene, camera, controls, renderer, setStock, setPath, setView, VIEWS, update, render, resize, clearChips, cover,
      get stockInfo() { return stockInfo; }, atc,
      setPathVisible(v) { pathG.visible = v; redraw = true; },
      envMap: ENV,
    };
  }
  const cylY = (r, h, s = 36) => new THREE.CylinderGeometry(r, r, h, s);

  global.MC3D = { create, SPEC };
})(window);
