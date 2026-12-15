/* 素材（ワーク）モデル
   上面の高さを格子点ごとに持つ「ハイトマップ」方式で、工具が通った所の高さを下げて切削を表現する。
   ワーク座標: X0〜sx, Y0〜sy, Z -sz〜0（原点は左手前の上面）
   three.js 座標への変換: (x, y, z) → (x, z, -y) */
(function (global) {
  'use strict';

  const COT59 = 1 / Math.tan(59 * Math.PI / 180); // ドリル先端角118°
  const BASE = [0.13, 0.14, 0.15];  // 未加工面（素材のままの少し暗い肌）
  const WALL = [0.11, 0.12, 0.13];  // 側面
  const CUT = [0.29, 0.30, 0.32];   // 加工面（削った明るい金属）

  function hslToRgb(h, s, l, out, o) {
    const k = (n) => (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    out[o] = f(0); out[o + 1] = f(8); out[o + 2] = f(4);
  }

  class Stock {
    constructor(sx, sy, sz, res) {
      this.sx = sx; this.sy = sy; this.sz = sz;
      this.nx = Math.max(2, Math.round(sx / res));
      this.ny = Math.max(2, Math.round(sy / res));
      this.dx = sx / this.nx; this.dy = sy / this.ny;
      this.W = this.nx + 1; this.H = this.ny + 1;
      this.h = new Float32Array(this.W * this.H); // 上面 Z=0
      // 輪郭をなめらかに見せるための、格子点の横ずれ（表示だけ）。壁のすぐ外・すぐ内の点を本当の輪郭（刃の円の縁）まで動かす
      this.ox = new Float32Array(this.W * this.H);
      this.oy = new Float32Array(this.W * this.H);
      this.sIn = new Float32Array(this.W * this.H).fill(-1);       // 削れた点：今の深さで、刃の縁から内側への最大距離
      this.gOut = new Float32Array(this.W * this.H).fill(Infinity); // 残った点：自分を削れる刃の縁までの最小距離
      this.kind = new Uint8Array(this.W * this.H);   // 1 = 壁の上の縁、2 = 壁の下の縁（陰影を輪郭の向きで決める）
      this.nbx = new Float32Array(this.W * this.H);  // 輪郭の向き（削れた側へ向く単位ベクトル）
      this.nby = new Float32Array(this.W * this.H);
      this.depthColor = false;
      this.dirty = null;
      this._build();
    }

    get cell() { return Math.min(this.dx, this.dy); }

    _build() {
      const { W, H, nx, ny, dx, dy, sx, sy, sz } = this;
      const nTop = W * H;
      const nWall = 2 * (2 * W + 2 * H);
      const total = nTop + nWall + 4;
      const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
      const idx = new Uint32Array(nx * ny * 6 + (2 * nx + 2 * ny) * 6 + 6);
      let ii = 0;

      // 上面
      for (let iy = 0; iy < H; iy++) {
        for (let ix = 0; ix < W; ix++) {
          const o = (iy * W + ix) * 3;
          pos[o] = ix * dx; pos[o + 1] = 0; pos[o + 2] = -iy * dy;
          nor[o + 1] = 1;
          col[o] = BASE[0]; col[o + 1] = BASE[1]; col[o + 2] = BASE[2];
        }
      }
      for (let iy = 0; iy < ny; iy++) {
        for (let ix = 0; ix < nx; ix++) {
          const a = iy * W + ix, b = a + 1, c = a + W + 1, d = a + W;
          idx[ii++] = a; idx[ii++] = b; idx[ii++] = c;
          idx[ii++] = a; idx[ii++] = c; idx[ii++] = d;
        }
      }

      // 側面（上端の頂点が上面の高さに追従する）
      this.walls = [];
      let base = nTop;
      const addWall = (count, node, xy, normal, frontWinding) => {
        const wl = { base, count, node };
        for (let k = 0; k < count; k++) {
          const [x, z3] = xy(k);
          for (let r = 0; r < 2; r++) {
            const o = (base + 2 * k + r) * 3;
            pos[o] = x; pos[o + 1] = r ? -sz : 0; pos[o + 2] = z3;
            nor[o] = normal[0]; nor[o + 1] = normal[1]; nor[o + 2] = normal[2];
            col[o] = WALL[0]; col[o + 1] = WALL[1]; col[o + 2] = WALL[2];
          }
        }
        for (let k = 0; k < count - 1; k++) {
          const Tk = base + 2 * k, Bk = Tk + 1, Tn = Tk + 2, Bn = Tk + 3;
          if (frontWinding) { idx[ii++] = Bk; idx[ii++] = Bn; idx[ii++] = Tn; idx[ii++] = Bk; idx[ii++] = Tn; idx[ii++] = Tk; }
          else { idx[ii++] = Bk; idx[ii++] = Tn; idx[ii++] = Bn; idx[ii++] = Bk; idx[ii++] = Tk; idx[ii++] = Tn; }
        }
        this.walls.push(wl);
        base += 2 * count;
      };
      addWall(W, (k) => k, (k) => [k * dx, 0], [0, 0, 1], true);                 // 手前 Y=0
      addWall(W, (k) => ny * W + k, (k) => [k * dx, -sy], [0, 0, -1], false);    // 奥 Y=sy
      addWall(H, (k) => k * W, (k) => [0, -k * dy], [-1, 0, 0], false);          // 左 X=0
      addWall(H, (k) => k * W + nx, (k) => [sx, -k * dy], [1, 0, 0], true);      // 右 X=sx

      // 底面
      const bq = [[0, 0], [sx, 0], [sx, -sy], [0, -sy]];
      for (let k = 0; k < 4; k++) {
        const o = (base + k) * 3;
        pos[o] = bq[k][0]; pos[o + 1] = -sz; pos[o + 2] = bq[k][1];
        nor[o + 1] = -1;
        col[o] = WALL[0]; col[o + 1] = WALL[1]; col[o + 2] = WALL[2];
      }
      idx[ii++] = base; idx[ii++] = base + 2; idx[ii++] = base + 1;
      idx[ii++] = base; idx[ii++] = base + 3; idx[ii++] = base + 2;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.computeBoundingSphere();
      this.pos = pos; this.nor = nor; this.col = col; this.geo = geo;
      this.mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 45, specular: 0x2a2a2a });
      this.mesh = new THREE.Mesh(geo, this.mat);
    }

    _markRect(x0, x1, y0, y1) {
      const D = this.dirty;
      if (!D) this.dirty = { x0, x1, y0, y1 };
      else {
        if (x0 < D.x0) D.x0 = x0; if (x1 > D.x1) D.x1 = x1;
        if (y0 < D.y0) D.y0 = y0; if (y1 > D.y1) D.y1 = y1;
      }
    }
    markAll() { this._markRect(0, this.nx, 0, this.ny); }

    /** 工具先端が (x,y,z) にあるときの切削。除去体積 mm³ を返す
        高さは「削れた／残った」の二択。見た目のために、削れずに残った側で輪郭から 1 目以内の点を、輪郭（刃の円の縁）まで横へずらす。 */
    cut(x, y, z, tool) {
      if (z >= 0) return 0;
      const { dx, dy, W, nx, ny, h, ox, oy, sIn, gOut, kind, nbx, nby } = this;
      const r = tool.dia / 2, r2 = r * r, band = Math.max(dx, dy) * 1.0, ro = r + band, ro2 = ro * ro;
      const ix0 = Math.max(0, Math.ceil((x - ro) / dx)), ix1 = Math.min(nx, Math.floor((x + ro) / dx));
      const iy0 = Math.max(0, Math.ceil((y - ro) / dy)), iy1 = Math.min(ny, Math.floor((y + ro) / dy));
      if (ix0 > ix1 || iy0 > iy1) return 0;
      const type = tool.type, floor = -this.sz;
      const zOf = (dc) => {
        let hz;
        if (type === 'ball') hz = z + r - Math.sqrt(Math.max(0, r2 - dc * dc));
        else if (type === 'drill') hz = z + dc * COT59;
        else if (type === 'spot') hz = z + dc;
        else hz = z;
        return hz < floor ? floor : hz;
      };
      const rimZ = zOf(r);
      // 削れた点：輪郭から 1 目以内なら輪郭のすぐ内側（ほんの少し手前）へ寄せる。それより内側は動かさない
      const setIn = (i, s, ux, uy, edge) => {
        if (s < band && !edge) { const m = s * 0.97; ox[i] = ux * m; oy[i] = uy * m; kind[i] = 2; nbx[i] = -ux; nby[i] = -uy; }
        else { ox[i] = 0; oy[i] = 0; kind[i] = 0; }
      };
      let rem = 0, hit = false, moved = false;
      for (let iy = iy0; iy <= iy1; iy++) {
        const ddy = iy * dy - y, ddy2 = ddy * ddy;
        if (ddy2 > ro2) continue;
        const row = iy * W, edgeY = iy === 0 || iy === ny;
        for (let ix = ix0; ix <= ix1; ix++) {
          const ddx = ix * dx - x, d2 = ddx * ddx + ddy2;
          if (d2 > ro2) continue;
          const i = row + ix, d = Math.sqrt(d2);
          const ux = d > 1e-9 ? ddx / d : 0, uy = d > 1e-9 ? ddy / d : 0;   // 刃の中心から外向き
          const edgeX = edgeY || ix === 0 || ix === nx;   // 素材の外周の点は動かさない（側面とすき間ができないように）
          if (d <= r) {
            const hz = zOf(d);
            if (hz < h[i] - 1e-4) {                       // 削る（新しい深さ）
              rem += h[i] - hz; h[i] = hz; hit = true;
              sIn[i] = r - d; gOut[i] = Infinity;
              setIn(i, r - d, ux, uy, edgeX);
            } else if (hz < h[i] + 1e-3 && r - d > sIn[i]) {  // 同じ深さでもっと内側 → 輪郭から遠くなる
              sIn[i] = r - d;
              setIn(i, r - d, ux, uy, edgeX); moved = true;
            }
          } else if (rimZ < h[i] - 1e-3 && d - r < gOut[i]) { // 削れずに残った点：刃の縁まで内側へ寄せる
            const g = d - r;
            gOut[i] = g;
            ox[i] = edgeX ? 0 : -ux * g; oy[i] = edgeX ? 0 : -uy * g; moved = true;
            kind[i] = edgeX ? 0 : 1; nbx[i] = -ux; nby[i] = -uy;
          }
        }
      }
      if (hit || moved) this._markRect(ix0, ix1, iy0, iy1);
      return rem * dx * dy;
    }

    heightAt(x, y) {
      if (x < 0 || y < 0 || x > this.sx || y > this.sy) return -Infinity;
      return this.h[Math.round(y / this.dy) * this.W + Math.round(x / this.dx)];
    }

    /** 半径 r の球（中心 cx,cy,cz）が材料に食い込むか（タッチプローブの接触判定）。
        格子点（輪郭へ寄せた位置）と、隣り合う 2 点を結ぶ線分を「上面の高さまで立つ縦の壁」として調べる。
        削った壁は格子点が刃の円の縁に乗っているので、格子の細かさ 0.25mm なら誤差は数 µm */
    ballHits(cx, cy, cz, r) {
      if (cz - r >= 0) return false;                         // 上面（Z0）より上
      if (cz + r < -this.sz) return false;
      const { dx, dy, W, nx, ny, h, ox, oy } = this, m = r + Math.max(dx, dy) * 1.5, r2 = r * r;
      const ix0 = Math.max(0, Math.floor((cx - m) / dx)), ix1 = Math.min(nx, Math.ceil((cx + m) / dx));
      const iy0 = Math.max(0, Math.floor((cy - m) / dy)), iy1 = Math.min(ny, Math.ceil((cy + m) / dy));
      if (ix0 > ix1 || iy0 > iy1) return false;
      const test = (ax, ay, bx, by, hh) => {
        const ux = bx - ax, uy = by - ay, L2 = ux * ux + uy * uy;
        let t = L2 > 0 ? ((cx - ax) * ux + (cy - ay) * uy) / L2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = ax + ux * t - cx, qy = ay + uy * t - cy, d2 = qx * qx + qy * qy;
        return d2 < r2 && hh > cz - Math.sqrt(r2 - d2);
      };
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const i = iy * W + ix, px = ix * dx + ox[i], py = iy * dy + oy[i], hi = h[i];
          if (test(px, py, px, py, hi)) return true;
          if (ix < nx) { const j = i + 1; if (test(px, py, (ix + 1) * dx + ox[j], iy * dy + oy[j], Math.min(hi, h[j]))) return true; }
          if (iy < ny) { const j = i + W; if (test(px, py, ix * dx + ox[j], (iy + 1) * dy + oy[j], Math.min(hi, h[j]))) return true; }
          if (ix < nx && iy < ny) {   // 4 点とも残っている目は、いちばん低い点の高さの平らな面（上面を当てたときの誤差をなくす）
            const hm = Math.min(hi, h[i + 1], h[i + W], h[i + W + 1]);
            const qx = Math.max(ix * dx, Math.min(cx, (ix + 1) * dx)) - cx, qy = Math.max(iy * dy, Math.min(cy, (iy + 1) * dy)) - cy;
            const d2 = qx * qx + qy * qy;
            if (d2 < r2 && hm > cz - Math.sqrt(r2 - d2)) return true;
          }
        }
      }
      return false;
    }

    /** 半径 r の円内で一番高い材料の高さ（ホルダ干渉チェック用） */
    maxHeightIn(x, y, r) {
      const { dx, dy, W, nx, ny, h } = this;
      const ix0 = Math.max(0, Math.ceil((x - r) / dx)), ix1 = Math.min(nx, Math.floor((x + r) / dx));
      const iy0 = Math.max(0, Math.ceil((y - r) / dy)), iy1 = Math.min(ny, Math.floor((y + r) / dy));
      let m = -Infinity;
      const r2 = r * r;
      for (let iy = iy0; iy <= iy1; iy++) {
        const ddy = iy * dy - y;
        for (let ix = ix0; ix <= ix1; ix++) {
          const ddx = ix * dx - x;
          if (ddx * ddx + ddy * ddy > r2) continue;
          const v = h[iy * W + ix];
          if (v > m) m = v;
        }
      }
      return m;
    }

    _color(i, out, o) {
      const d = -this.h[i];
      if (d < 0.005) { out[o] = BASE[0]; out[o + 1] = BASE[1]; out[o + 2] = BASE[2]; return; }
      if (this.depthColor) hslToRgb(0.55 * (1 - Math.min(1, d / this.sz)), 0.7, 0.55, out, o);
      else {
        const k = 1 - 0.35 * Math.min(1, d / Math.max(10, this.sz * 0.6));   // 深い所ほど少し暗く（段の違いが分かるように）
        out[o] = CUT[0] * k; out[o + 1] = CUT[1] * k; out[o + 2] = CUT[2] * k;
      }
    }

    /** 変更のあった範囲だけ頂点を更新（面の向きは、ずらした後の三角形から面積の重みで求める） */
    update() {
      const D = this.dirty;
      if (!D) return;
      this.dirty = null;
      const { W, h, pos, nor, col, dx, dy, nx, ny, ox, oy } = this;
      const x0 = Math.max(0, D.x0 - 1), x1 = Math.min(nx, D.x1 + 1);
      const y0 = Math.max(0, D.y0 - 1), y1 = Math.min(ny, D.y1 + 1);
      for (let iy = y0; iy <= y1; iy++) {
        for (let ix = x0; ix <= x1; ix++) {
          const i = iy * W + ix, o = i * 3;
          pos[o] = ix * dx + ox[i]; pos[o + 1] = h[i]; pos[o + 2] = -(iy * dy + oy[i]);
          nor[o] = 0; nor[o + 1] = 0; nor[o + 2] = 0;
          this._color(i, col, o);
        }
      }
      // 横ずれで三角形が折れた（裏返った）所は、その 3 点のずれを半分に戻す（3 回まで）
      {
        const fx0 = Math.max(0, x0 - 1), fx1 = Math.min(nx - 1, x1), fy0 = Math.max(0, y0 - 1), fy1 = Math.min(ny - 1, y1);
        const P = pos;
        const bad = (a, b, c) => (P[b * 3] - P[a * 3]) * (P[c * 3 + 2] - P[a * 3 + 2]) - (P[b * 3 + 2] - P[a * 3 + 2]) * (P[c * 3] - P[a * 3]) > -1e-6;
        const KIND = this.kind;
        let force = false;
        const shrink = (k) => {
          if (KIND[k] === 1 && !force) return;     // 上の縁（一番目立つ）は最後まで動かさない
          const kx = k % W, ky = (k - kx) / W;
          const cx = kx * dx, cz = -ky * dy;
          P[k * 3] = cx + (P[k * 3] - cx) * 0.5; P[k * 3 + 2] = cz + (P[k * 3 + 2] - cz) * 0.5;
        };
        for (let it = 0; it < 6; it++) {
          let any = false;
          force = it >= 4;
          for (let qy = fy0; qy <= fy1; qy++) {
            for (let qx = fx0; qx <= fx1; qx++) {
              const a = qy * W + qx, b = a + 1, c = a + W + 1, d = a + W;
              if (bad(a, b, c)) { shrink(a); shrink(b); shrink(c); any = true; }
              if (bad(a, c, d)) { shrink(a); shrink(c); shrink(d); any = true; }
            }
          }
          if (!any) break;
        }
      }
      // 範囲の点に接する四角（2 枚の三角形）の法線を足す
      const qx0 = Math.max(0, x0 - 1), qx1 = Math.min(nx - 1, x1), qy0 = Math.max(0, y0 - 1), qy1 = Math.min(ny - 1, y1);
      const inR = (ix, iy) => ix >= x0 && ix <= x1 && iy >= y0 && iy <= y1;
      const addTri = (a, b, c, ia, ib, ic) => {
        const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
        const ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az;
        const vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
        const nx_ = uy * vz - uz * vy, ny_ = uz * vx - ux * vz, nz_ = ux * vy - uy * vx;
        for (const [k, ok] of [[a, ia], [b, ib], [c, ic]]) if (ok) { nor[k * 3] += nx_; nor[k * 3 + 1] += ny_; nor[k * 3 + 2] += nz_; }
      };
      for (let qy = qy0; qy <= qy1; qy++) {
        for (let qx = qx0; qx <= qx1; qx++) {
          const a = qy * W + qx, b = a + 1, c = a + W + 1, d = a + W;
          const ia = inR(qx, qy), ib = inR(qx + 1, qy), ic = inR(qx + 1, qy + 1), id = inR(qx, qy + 1);
          if (!(ia || ib || ic || id)) continue;
          addTri(a, b, c, ia, ib, ic);
          addTri(a, c, d, ia, ic, id);
        }
      }
      const { kind, nbx, nby } = this;
      for (let iy = y0; iy <= y1; iy++) {
        for (let ix = x0; ix <= x1; ix++) {
          const i = iy * W + ix, o = i * 3;
          // まわり 8 点との段差で「壁の上の縁」「壁の下の縁」を見分ける（なだらかな面はそのまま）
          let up = 0, down = 0;
          for (let jy = Math.max(0, iy - 1); jy <= Math.min(ny, iy + 1); jy++) {
            for (let jx = Math.max(0, ix - 1); jx <= Math.min(nx, ix + 1); jx++) {
              const dh = h[jy * W + jx] - h[i];
              if (dh > up) up = dh; else if (-dh > down) down = -dh;
            }
          }
          const step = Math.max(dx, dy) * 1.5;
          // 2 目先までの段差（輪郭線を 2 目の太さにする）
          let down2 = 0;
          if (down <= step) {
            for (let jy = Math.max(0, iy - 2); jy <= Math.min(ny, iy + 2); jy++) {
              for (let jx = Math.max(0, ix - 2); jx <= Math.min(nx, ix + 2); jx++) {
                const dh = h[i] - h[jy * W + jx];
                if (dh > down2) down2 = dh;
              }
            }
          }
          let k = 1;
          if (down > step) k = down > 1.5 ? 0.22 : 0.45;        // 壁の上の縁 → 輪郭線（暗い線）
          else if (down2 > 1.5) k = 0.55;                          // 輪郭線の外側の 1 目（線を太く）
          else if (up > step) k = 0.4;                             // 壁のふもと → 隅の影（壁全体が暗く見える）
          if (k < 1) { col[o] *= k; col[o + 1] *= k; col[o + 2] *= k; }
          if (down > step && kind[i] === 1) {   // 壁の上の縁：上と輪郭の向きの中間（角が少し光る）
            nor[o] = nbx[i] * 0.5; nor[o + 1] = 0.87; nor[o + 2] = -nby[i] * 0.5;
          } else if (down > step) {              // 輪郭に寄せていない上の点：上向き（暗いすじを出さない）
            nor[o] = 0; nor[o + 1] = 1; nor[o + 2] = 0;
          } else if (up > step && down <= step) { // 壁の下の縁：床と同じ上向き
            nor[o] = 0; nor[o + 1] = 1; nor[o + 2] = 0;
          }
          const l = Math.hypot(nor[o], nor[o + 1], nor[o + 2]);
          if (l > 1e-12) { nor[o] /= l; nor[o + 1] /= l; nor[o + 2] /= l; } else nor[o + 1] = 1;
        }
      }
      for (const wl of this.walls) {
        for (let k = 0; k < wl.count; k++) pos[(wl.base + 2 * k) * 3 + 1] = h[wl.node(k)];
      }
      const a = this.geo.attributes;
      a.position.needsUpdate = true; a.normal.needsUpdate = true; a.color.needsUpdate = true;
    }

    dispose() { this.geo.dispose(); this.mat.dispose(); }
  }

  global.Stock = Stock;
})(window);
