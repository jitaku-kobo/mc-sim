/* サンプルNCプログラム（素材 100×80×30、原点は左手前の上面） */
(function (global) {
  'use strict';

  // 小数点付きの数値表記（例: 25 → "25.", 0.5 → "0.5"）
  function f(v) {
    v = Math.round(v * 1000) / 1000;
    if (Object.is(v, -0)) v = 0;
    return v.toFixed(3).replace(/0+$/, '');
  }

  const SOUGOU = `%
O1000 (SOUGOU KAKOU)
(総合加工サンプル: 正面削り → 外形輪郭 → 円ポケット → センタ穴 → 穴あけ)
(素材 100x80x30 / 原点: 左手前の上面 X0 Y0 Z0)
G21 G17 G40 G49 G80 G90
(--- T4 φ50フェイスミル 正面削り 0.5mm ---)
T4 M6
G54 G90 G0 X-30. Y10. S1500 M3
G43 H4 Z50. M8
Z5.
G1 Z-0.5 F300
X130. F800
G0 Y40.
G1 X-30.
G0 Y70.
G1 X130.
G0 Z50. M9
M5
(--- T1 φ10エンドミル 外形輪郭 コーナR5 深さ10 ---)
T1 M6
G0 X-10. Y10. S3000 M3
G43 H1 Z50. M8
Z2.
G1 Z-5.5 F200
X0. F500
Y70.
G2 X10. Y80. I10. J0.
G1 X90.
G2 X100. Y70. I0. J-10.
G1 Y10.
G2 X90. Y0. I-10. J0.
G1 X10.
G2 X0. Y10. I0. J10.
G1 X-10.
G1 Z-10.5 F200
X0. F500
Y70.
G2 X10. Y80. I10. J0.
G1 X90.
G2 X100. Y70. I0. J-10.
G1 Y10.
G2 X90. Y0. I-10. J0.
G1 X10.
G2 X0. Y10. I0. J10.
G1 X-10.
G0 Z2.
(--- 円ポケット φ40 深さ8 ヘリカル進入 ---)
G0 X55. Y40.
Z1.
G1 Z-0.5 F200
G3 X55. Y40. I-5. J0. Z-2.5 F300
G3 X55. Y40. I-5. J0. Z-4.5
G3 X55. Y40. I-5. J0. Z-6.5
G3 X55. Y40. I-5. J0. Z-8.5
G3 I-5. J0. F500
G1 X60.
G3 I-10. J0.
G1 X65.
G3 I-15. J0.
G1 X50.
G0 Z50. M9
M5
(--- T5 センタードリル 4穴 ---)
T5 M6
G0 X15. Y15. S2000 M3
G43 H5 Z50. M8
G99 G81 Z-5. R2. F150
X85.
Y65.
G98 X15.
G80 M9
M5
(--- T3 φ8ドリル 深穴サイクル G83 ---)
T3 M6
G0 X15. Y15. S1200 M3
G43 H3 Z50. M8
G99 G83 Z-20. R2. Q4. F120
X85.
Y65.
G98 X15.
G80 M9
M5
G91 G28 Z0.
G28 X0. Y0.
G90
M30
%`;

  function genPocket() {
    const L = ['%', 'O2000 (RECT POCKET)',
      '(矩形ポケット 60x40 深さ6 / T1 φ10エンドミル)',
      '(斜め進入（ランピング）→ ジグザグ荒加工 → 輪郭仕上げ を2段で)',
      'G21 G17 G40 G49 G80 G90',
      'T1 M6',
      'G54 G90 G0 X25. Y25. S3000 M3',
      'G43 H1 Z50. M8',
      'Z2.',
      'G1 Z0.5 F300'];
    let prev = 0;
    for (const d of [-3, -6]) {
      L.push(`(--- 深さ Z${f(d)} ---)`);
      if (prev === 0) L.push('G1 Z0. F300');
      L.push(`G1 X45. Z${f(d)} F150`);
      L.push('X25. F500');
      let dir = 1;
      const ys = [25, 32, 39, 46, 53, 55];
      for (let k = 0; k < ys.length; k++) {
        if (k > 0) L.push(`Y${f(ys[k])}`);
        L.push(`X${dir > 0 ? '75.' : '25.'}`);
        dir = -dir;
      }
      L.push('(輪郭仕上げ)');
      L.push('Y25.', 'X75.', 'Y55.', 'X25.', 'Y25.');
      prev = d;
    }
    L.push('G0 Z50. M9', 'M5', 'G91 G28 Z0.', 'G28 X0. Y0.', 'G90', 'M30', '%');
    return L.join('\n');
  }

  const DRILL = `%
O3000 (DRILL CYCLE)
(穴あけサイクル: センタ穴 G81 → 深穴 G83 → 高速深穴 G73)
(素材 100x80x30 / 穴位置 4列x3行 ピッチ20)
G21 G17 G40 G49 G80 G90
(--- T5 センタードリル ---)
T5 M6
G54 G90 G0 X20. Y20. S2000 M3
G43 H5 Z50. M8
G99 G81 Z-4.5 R2. F150
X40.
X60.
X80.
Y40.
X60.
X40.
X20.
Y60.
X40.
X60.
G98 X80.
G80 M9
M5
(--- T3 φ8ドリル 1〜2行目 G83 ペック量5 ---)
T3 M6
G0 X20. Y20. S1200 M3
G43 H3 Z50. M8
G99 G83 Z-22. R2. Q5. F120
X40.
X60.
X80.
Y40.
X60.
X40.
G98 X20.
G80
(--- 3行目 G73 高速深穴 ---)
G99 G73 X20. Y60. Z-15. R2. Q3. F150
X40.
X60.
G98 X80.
G80 M9
M5
G91 G28 Z0.
G28 X0. Y0.
G90
M30
%`;

  function genSurface() {
    const r = 3;
    const surf = (x, y) => -5 + 3 * Math.cos(2 * Math.PI * (x - 50) / 50) * Math.cos(2 * Math.PI * (y - 40) / 40);
    // ボール先端の高さ = 周囲の曲面にボールが食い込まない最も低い位置
    const tip = (x, y) => {
      let z = -1e9;
      for (let ax = -r; ax <= r + 1e-9; ax += 0.5) {
        for (let ay = -r; ay <= r + 1e-9; ay += 0.5) {
          const d2 = ax * ax + ay * ay;
          if (d2 > r * r) continue;
          const v = surf(x + ax, y + ay) - (r - Math.sqrt(r * r - d2));
          if (v > z) z = v;
        }
      }
      return z;
    };
    const L = ['%', 'O4000 (3D SURFACE)',
      '(3D曲面: 波形の面を T2 R3ボールエンドミルで走査線加工)',
      '(素材 100x80x30 / 加工範囲 X5-95 Y5-75 / 荒: 取り代1.0 ピッチ3 → 仕上げ: ピッチ1)',
      'G21 G17 G40 G49 G80 G90',
      'T2 M6',
      'G54 G90 G0 X5. Y5. S8000 M3',
      'G43 H2 Z30. M8'];
    const pass = (title, offset, py, px, feed) => {
      L.push(`(--- ${title} ---)`);
      let lx = null, ly = null, lz = null, first = true, dir = 1;
      for (let j = 0; ; j++) {
        const y = Math.min(75, 5 + j * py);
        const xs = [];
        for (let i = 0; ; i++) { const x = Math.min(95, 5 + i * px); xs.push(x); if (x >= 95) break; }
        if (dir < 0) xs.reverse();
        for (const x of xs) {
          const z = Math.round((tip(x, y) + offset) * 1000) / 1000;
          if (first) {
            L.push(`G0 X${f(x)} Y${f(y)}`, 'Z5.', `G1 Z${f(z)} F300`);
            first = false;
            L.push(`F${feed}`);
          } else {
            const ws = [];
            if (x !== lx) ws.push('X' + f(x));
            if (y !== ly) ws.push('Y' + f(y));
            if (z !== lz) ws.push('Z' + f(z));
            if (ws.length) L.push(ws.join(' '));
          }
          lx = x; ly = y; lz = z;
        }
        dir = -dir;
        if (y >= 75) break;
      }
      L.push('G0 Z5.');
    };
    pass('荒加工', 1.0, 3, 2, 1200);
    pass('仕上げ加工', 0, 1, 1, 1500);
    L.push('G0 Z50. M9', 'M5', 'G91 G28 Z0.', 'G28 X0. Y0.', 'G90', 'M30', '%');
    return L.join('\n');
  }

  const ENGRAVE = `%
O5000 (ENGRAVE CNC)
(文字彫刻: T5 センタードリル 先端90° / 文字は深さ1.0 → 線幅2.0)
(素材 100x80x30)
G21 G17 G40 G49 G80 G90
T5 M6
G54 G90 G0 X4. Y4. S6000 M3
G43 H5 Z30. M8
Z2.
(枠 深さ0.5)
G1 Z-0.5 F100
X96. F400
Y76.
X4.
Y4.
G0 Z2.
(文字 C)
X32.607 Y50.607
G1 Z-1. F100
G3 X32.607 Y29.393 I-10.607 J-10.607 F400
G0 Z2.
(文字 N)
X42. Y25.
G1 Z-1. F100
Y55. F400
X62. Y25.
Y55.
G0 Z2.
(文字 C)
X92.607 Y50.607
G1 Z-1. F100
G3 X92.607 Y29.393 I-10.607 J-10.607 F400
G0 Z30. M9
M5
G91 G28 Z0.
G28 X0. Y0.
G90
M30
%`;

  const ALARM = `%
O9000 (ALARM TEST)
(わざと間違えたプログラム: 早送り G00 で材料に突っ込むとアラームで停止します)
G21 G17 G40 G49 G80 G90
T1 M6
G54 G90 G0 X50. Y40. S3000 M3
G43 H1 Z50.
Z2.
G0 Z-5.
(↑ G01 にすべきところを G00 にしている)
G1 X80. F300
G0 Z50.
M30
%`;

  const CRC = `%
O6000 (CUTTER COMP)
(工具径補正 G41: 部品の形のとおりにプログラムし、工具の半径は補正画面の D でずらす)
(外形 90x70 コーナR8 深さ3 → 内側の円ポケット φ30 深さ5)
G21 G17 G40 G49 G80 G90
(--- T1 φ10エンドミル 外形 D1=5.0 ---)
T1 M6
G54 G90 G0 X-15. Y-10. S3000 M3
G43 H1 Z50. M8
Z2.
G1 Z-3. F300
G41 D1 X5. Y-5. F500
Y67.
G2 X13. Y75. R8.
G1 X87.
G2 X95. Y67. R8.
G1 Y13.
G2 X87. Y5. R8.
G1 X13.
G2 X5. Y13. R8.
G1 Y20.
G40 G1 X-15. Y20.
G0 Z50. M9
M5
(--- T6 φ4エンドミル 円ポケット 荒→仕上げ（G41 D6）---)
T6 M6
G0 X50. Y40. S8000 M3
G43 H6 Z50. M8
Z2.
G1 Z-5. F120
X53.5 F400
G3 I-3.5 J0.
G1 X57.
G3 I-7. J0.
G1 X60.5
G3 I-10.5 J0.
G1 X50.
G41 D6 X65. Y40.
G3 I-15. J0.
G40 G1 X50. Y40.
G0 Z50. M9
M5
G91 G28 Z0.
G28 X0. Y0.
G90
M30
%`;

  const SUB = `%
O7000 (SUB PROGRAM)
(サブプログラム: 1段 1mm のポケットを O1001 に書き、M98 P51001 で 5 回呼ぶ)
(ポケット 50x40 深さ5 / T1 φ10エンドミル)
G21 G17 G40 G49 G80 G90
T1 M6
G54 G90 G0 X30. Y25. S3000 M3
G43 H1 Z50. M8
Z1.
G1 Z0. F300
M98 P51001
G90 G0 Z50. M9
M5
G91 G28 Z0.
G28 X0. Y0.
G90
M30
%
O1001 (1段分 1mm 下げてジグザグ)
G91 G1 Z-1. F150
G90 X70. F600
Y32.
X30.
Y39.
X70.
Y46.
X30.
Y53.
X70.
Y55.
X30.
Y25.
M99
%`;

  const TAP = `%
O8000 (TAP M8)
(めねじ M8x1.25: センタ穴 → 下穴 φ6.8 G83 → タップ G84 / 送り F = S x ピッチ)
G21 G17 G40 G49 G80 G90
(--- T5 センタードリル ---)
T5 M6
G54 G90 G0 X25. Y20. S2000 M3
G43 H5 Z50. M8
G99 G81 Z-4. R2. F150
X75.
Y60.
G98 X25.
G80 M9
M5
(--- T7 φ6.8ドリル ---)
T7 M6
G0 X25. Y20. S1400 M3
G43 H7 Z50. M8
G99 G83 Z-20. R2. Q5. F140
X75.
Y60.
G98 X25.
G80 M9
M5
(--- T8 M8タップ ピッチ1.25 → S500 F625 ---)
T8 M6
G0 X25. Y20. S500 M3
G43 H8 Z50. M8
G99 G84 Z-15. R5. F625
X75.
Y60.
G98 X25.
G80 M9
M5
G91 G28 Z0.
G28 X0. Y0.
G90
M30
%`;

  const ALARM_H = `%
O9001 (H OFFSET MISS)
(わざと間違えたプログラム: T1 を付けたのに G43 H6 で工具長補正している)
(H6 は T6 の工具長 100mm、T1 は 115mm → 刃先が 15mm 下がり、Z2. のつもりが材料の中に早送りで入る)
G21 G17 G40 G49 G80 G90
T1 M6
G54 G90 G0 X50. Y40. S3000 M3
G43 H6 Z50.
G0 Z2.
G1 Z-2. F200
X80.
G0 Z50.
M30
%`;

  const MACRO = `%
O8100 (G65 BOLT HOLE)
(G65 マクロ呼び出し: ボルト穴円を O9100 に書き、引数を変えて 2 回呼ぶ)
(X Y = 円の中心、R = 半径、A = 最初の角度、H = 穴の数、Z = 深さ、F = 送り)
G21 G17 G40 G49 G80 G90
(--- T5 センタードリル ---)
T5 M6
G54 G90 G0 X50. Y40. S2000 M3
G43 H5 Z50. M8
Z5.
G65 P9100 X50. Y40. R30. A0 H8. Z-3. F150.
G65 P9100 X50. Y40. R15. A45. H4. Z-3. F150.
G0 Z50. M9
M5
G91 G28 Z0.
G28 X0. Y0.
G90
M30
%
O9100 (BOLT HOLE CIRCLE)
IF[#11 EQ #0]GOTO900
IF[#11 LE 0]GOTO900
#30=0
WHILE[#30 LT #11]DO1
#31=#1+#30*360/#11
G0 X[#24+#18*COS[#31]] Y[#25+#18*SIN[#31]]
G1 Z#26 F#9
G0 Z5.
#30=#30+1
END1
M99
N900 #3000=1(HOLE COUNT H IS MISSING)
M99
%`;


  const PROBE_SET = `%
O1100 (PROBE SETUP)
(タッチプローブで G54 を測ってから加工する例。素材の左手前・上面を原点にする)
(使うマクロ: O9702 片面 / O9705 外側の角。一覧に無いときは 測定 画面の ボタンで入れ直す)
G21 G17 G40 G49 G80 G90
T20 M6 (タッチプローブ)
G54 G90 G0 X8. Y8.
G43 H20 Z30.
G65 P9701 Z5. (保護移動で上面の 5mm 上へ)
G65 P9702 Z0. S1 (上面を測って G54 の Z を合わせる)
G65 P9705 X0. Y0. Z-5. S1 (左手前の角を測って G54 の X Y を合わせる)
G0 Z50.
(--- 測った原点で加工: T1 φ10 で角から 10mm の所に 深さ 2 の座ぐり ---)
T1 M6
G0 X10. Y10. S3000 M3
G43 H1 Z50. M8
Z2.
G1 Z-2. F150
G0 Z50. M9
M5
G91 G28 Z0.
M30
%`;

  const PROBE_BORE = `%
O1101 (PROBE BORE AFTER MACHINING)
(機内計測の例: φ30 の穴を加工したあと、タッチプローブで中心と径を測る)
(結果は 測定 画面と #130 中心X #131 中心Y #132 径 #133 径の差)
G21 G17 G40 G49 G80 G90
(--- T1 φ10 で φ30 深さ 10 の穴: 中心を螺旋で下げてから 外周を一周 ---)
T1 M6
G54 G90 G0 X50. Y40. S3000 M3
G43 H1 Z5. M8
G1 Z0. F300
X52.5
G2 I-2.5 Z-2.5 F300
G2 I-2.5 Z-5.
G2 I-2.5 Z-7.5
G2 I-2.5 Z-10.
G2 I-2.5
G1 X60. F400
G2 I-10.
G1 X50.
G0 Z50. M9
M5
(--- T20 タッチプローブで穴を測る ---)
T20 M6
G0 X50. Y40.
G43 H20 Z30.
G65 P9701 Z5.
G65 P9703 D30. Z-5.
G0 Z50.
IF[ABS[#133]LE0.02]GOTO100
#3006=1(穴径が公差 ±0.02 の外です 測定画面の結果を確認)
N100 G91 G28 Z0.
M30
%`;


  const PROBE_SIZE = `%
O1102 (PROBE CENTER TO G55)
(ワーク寸法を #101〜#105 に書くだけで、測る位置が決まる例)
(上面と X・Y の幅の中心を測り、ワークの中心・上面 を G55 に写して、幅が公差内か確かめる)
(G54 は 置き場の基準 左手前・上面 のおおよその値。書き換えないので、何回回しても同じ動きになる)
(G55 には毎回 測った中心・上面 が入る。加工は G55 で。O9702 O9708 を使う)
#101=100. (X 幅)
#102=80. (Y 奥行)
#104=5. (側面を測る深さ 上面から)
#105=0.05 (幅の公差 ±)
G21 G17 G40 G49 G80 G90
T20 M6 (タッチプローブ)
G54 G90 G0 X[#101/4] Y[#102/2] (上面を測る所の上へ。中心は加工でセンタ穴があくので外す)
G43 H20 Z30.
G65 P9701 Z5.
G65 P9702 Z0. (上面を測る。#130 = G54 から見た上面の高さ)
#110=#130 (上面 Z)
G0 X[#101/2] Y[#102/2] (幅を測るため G54 から見たワークの中心の上へ)
G65 P9708 X#101 Z[#110-#104] C[#101/2] (X 幅の中心。深さは 測った上面 から)
#106=#130 (X 中心)
#111=#132 (X 幅の実測)
G65 P9708 Y#102 Z[#110-#104] C[#102/2] (Y 幅の中心)
#107=#130 (Y 中心)
#112=#132 (Y 幅の実測)
(--- 測った中心・上面を G55 に写す: G55 = G54 + G54 から見た測定値。#5241〜#5243 = G55 の X Y Z ---)
#5241=#5221+#106
#5242=#5222+#107
#5243=#5223+#110
G0 Z50.
IF[ABS[#111-#101]LE#105]GOTO1
#3006=1(X 幅が公差外です #111 を確認 サイクルスタートで続行)
N1 IF[ABS[#112-#102]LE#105]GOTO2
#3006=1(Y 幅が公差外です #112 を確認 サイクルスタートで続行)
(--- G55 ワーク中心・上面 で加工: T5 センタドリルで中心に印 ---)
N2 T5 M6
G55 G0 X0. Y0. S2000 M3
G43 H5 Z30. M8
G81 Z-3. R2. F100
G80 G0 Z50. M9
M5
G91 G28 Z0.
M30
%`;

  global.SAMPLES = [
    { name: tl('総合加工（正面削り・輪郭・ポケット・穴あけ）'), code: () => SOUGOU },
    { name: tl('工具径補正 G41（外形＋円ポケット）'), code: () => CRC },
    { name: tl('サブプログラム M98（ポケットを 1mm ずつ 5 段）'), code: () => SUB },
    { name: tl('タップ M8（センタ穴 → 下穴 G83 → G84）'), code: () => TAP },
    { name: tl('G65 マクロ（ボルト穴円を引数で 2 回）'), code: () => MACRO },
    { name: tl('矩形ポケット（ランピング＋ジグザグ）'), code: genPocket },
    { name: tl('穴あけサイクル（G81 / G83 / G73）'), code: () => DRILL },
    { name: tl('3D曲面（ボールエンドミル走査線）'), code: genSurface },
    { name: tl('文字彫刻「CNC」'), code: () => ENGRAVE },
    { name: tl('タッチプローブ：G54 を測ってから加工（上面＋左手前の角）'), code: () => PROBE_SET },
    { name: tl('タッチプローブ：加工した穴の中心と径を測る（機内計測）'), code: () => PROBE_BORE },
    { name: tl('タッチプローブ：ワーク寸法を変数で（中心・上面を G55 に写す、幅を確認）'), code: () => PROBE_SIZE },
    { name: tl('アラームの例（早送りで干渉）'), code: () => ALARM },
    { name: tl('アラームの例（工具長補正の番号ちがい）'), code: () => ALARM_H },
  ];
})(window);
