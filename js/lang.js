/* 画面の文字の辞書：'日本語': ['English', '中文']
   {0} {1} … には値が入る。用語は一般的な CNC の英語表記・中国の現場で一般的な表記に合わせた。 */
window.I18N_DICT = {
  // ===== ページ・上の帯 =====
  'マシニングセンタ シミュレータ v2': ['Machining Center Simulator v2', '加工中心模拟器 v2'],
  '3D 表示の部品（three.js）を読み込んでいます…': ['Loading 3D components (three.js)…', '正在加载 3D 组件（three.js）…'],
  '初回はインターネット接続が必要です': ['An internet connection is required the first time', '首次使用需要联网'],
  '{0} を読み込めませんでした': ['Could not load {0}', '无法加载 {0}'],
  'マシニングセンタ シミュレータ': ['Machining Center Simulator', '加工中心模拟器'],
  '立形 V-560 ・ BT40 ・ ATC 14本': ['Vertical V-560 · BT40 · ATC 14 tools', '立式 V-560 · BT40 · 刀库 14 把'],
  '開く': ['Open', '打开'],
  '保存': ['Save', '保存'],
  'ワーク交換': ['New Workpiece', '更换工件'],
  'G/M コード': ['G/M Codes', 'G/M 代码'],
  '使い方': ['How to Use', '使用说明'],
  'サンプルプログラム（編集モードで読み込み）': ['Sample programs (loaded in EDIT mode)', '示例程序（在编辑模式下载入）'],
  '素材を新品に交換（停止中のみ）': ['Replace the stock with a new one (only when stopped)', '更换为新毛坯（仅停止时）'],
  '使える G コード・M コードの一覧': ['List of supported G and M codes', '可用的 G 代码・M 代码一览'],
  '<option value="">サンプルを選ぶ…</option>': ['<option value="">Choose a sample…</option>', '<option value="">选择示例…</option>'],
  '閉じる': ['Close', '关闭'],
  '運転中です。言語を切り替えると、電源の入れ直しと同じく運転が止まります。切り替えますか？': ['The machine is running. Switching the language restarts the page like a power cycle and stops operation. Switch anyway?', '正在运行。切换语言相当于重新上电，运行将停止。确定切换吗？'],

  // ===== 左：プログラム =====
  'NC のメモリにあるプログラム（選んだものがメモリ運転の対象）': ['Programs in CNC memory (the selected one runs in MEMORY mode)', 'CNC 存储器中的程序（所选程序用于自动运行）'],
  '新規': ['New', '新建'],
  'コピー': ['Copy', '复制'],
  '削除': ['Delete', '删除'],
  '新しいプログラムを作る': ['Create a new program', '新建程序'],
  '今のプログラムを別の O 番号でコピー': ['Copy the current program to another O number', '将当前程序复制为其他 O 号'],
  '今のプログラムを削除': ['Delete the current program', '删除当前程序'],
  '編集するときはモードを［編集］にします': ['Switch the mode to [EDIT] to edit', '编辑时请将方式切换为［编辑］'],
  'MDI（入力したブロックをサイクルスタートで実行）': ['MDI (entered blocks run with CYCLE START)', 'MDI（输入的程序段按循环启动执行）'],
  '例: G91 G28 Z0.\nT1 M6\nS1000 M3': ['e.g. G91 G28 Z0.\nT1 M6\nS1000 M3', '例: G91 G28 Z0.\nT1 M6\nS1000 M3'],
  'メッセージ': ['Messages', '信息'],
  'クリア': ['Clear', '清除'],
  '{0}行': ['L{0}', '{0}行'],
  '{0} {1}行': ['{0} L{1}', '{0} {1}行'],
  '{0}行:  ': ['L{0}:  ', '{0}行:  '],
  '{0} ブロック ・ 予測 {1} ・ 切削 {2} m': ['{0} blocks · est. {1} · cutting {2} m', '{0} 段 · 预计 {1} · 切削 {2} m'],
  'プログラムチェック: 問題は見つかりませんでした': ['Program check: no problems found', '程序检查：未发现问题'],
  'ほか {0} 件': ['{0} more', '另有 {0} 条'],

  // ===== 中央：3D 表示 =====
  '実行ブロック': ['Block', '执行段'],
  '経路 表示': ['Path ON', '路径 显示'],
  '経路 なし': ['Path OFF', '路径 隐藏'],
  '工具経路（早送り＝橙の点線、切削送り＝水色）の表示を切り替え（キー P）': ['Show/hide the tool path (rapid = orange dotted, cutting feed = light blue) (key P)', '切换刀具路径显示（快移＝橙色虚线，切削进给＝浅蓝色）（P 键）'],
  '早送り': ['Rapid', '快移'],
  '切削送り': ['Cutting feed', '切削进给'],
  '左ドラッグ: 回転 ／ 右ドラッグ: 移動 ／ ホイール: ズーム': ['Left drag: rotate / Right drag: pan / Wheel: zoom', '左键拖动：旋转 ／ 右键拖动：平移 ／ 滚轮：缩放'],
  '外観': ['Exterior', '外观'],
  'カバー': ['Covers', '护罩'],
  '全部': ['All', '全部'],
  '手前を外す': ['Front off', '拆前侧'],
  '機内': ['Inside', '机内'],
  '工具アップ': ['Tool close-up', '刀具特写'],
  'ワーク': ['Workpiece', '工件'],
  '正面': ['Front', '正面'],

  // ===== CNC 画面 =====
  '位置（総合）': ['POSITION (ALL)', '位置（综合）'],
  'オフセット（工具補正）': ['OFFSET (TOOL)', '偏置（刀具补偿）'],
  'ワーク座標系設定': ['WORK COORDINATES', '工件坐标系设定'],
  '工具マガジン': ['TOOL MAGAZINE', '刀库'],
  'アラームメッセージ': ['ALARM MESSAGE', '报警信息'],
  '相対座標': ['Relative', '相对坐标'],
  '絶対座標': ['Absolute', '绝对坐标'],
  '機械座標': ['Machine', '机械坐标'],
  '残移動量': ['Distance to go', '剩余移动量'],
  '実送り': ['Act. feed', '实际进给'],
  '実主軸': ['Act. spindle', '实际转速'],
  'サイクル': ['Cycle', '循环'],
  '加工数': ['Parts', '加工数'],
  '原点復帰': ['Ref. return', '回零'],
  '相対を 0 に': ['Zero relative', '相对清零'],
  '相対座標を 0 にする（オリジン）': ['Set the relative coordinates to 0 (ORIGIN)', '相对坐标清零（ORIGIN）'],
  '相対座標を 0 にしました': ['Relative coordinates set to 0', '相对坐标已清零'],
  '番号': ['No.', '号'],
  '長さ形状 H': ['Length geom. H', '长度形状 H'],
  '長さ摩耗': ['Length wear', '长度磨损'],
  '径形状 D': ['Radius geom. D', '半径形状 D'],
  '径摩耗': ['Radius wear', '半径磨损'],
  '工具表から測定し直す': ['Re-measure from tool table', '按刀具表重新测量'],
  '工具表（実際の工具）から長さと径を測り直して入れる': ['Re-measure length and diameter from the tool table (the actual tools)', '按刀具表（实际刀具）重新测量长度和直径并输入'],
  '工具表から工具長（H）と工具径（D）を測り直しました（摩耗は 0）': ['Tool lengths (H) and radii (D) re-measured from the tool table (wear reset to 0)', '已按刀具表重新测量刀长（H）和刀具半径（D）（磨损清零）'],
  'G54 を素材の左手前上面に合わせる': ['Set G54 to front-left top of stock', '将 G54 设在毛坯左前上表面'],
  '素材の左手前・上面を G54 の原点にする（芯出し・測定の代わり）': ['Use the front-left top corner of the stock as the G54 origin (instead of probing)', '以毛坯左前上表面为 G54 原点（代替找正・测量）'],
  'G54 を素材の左手前・上面に合わせました（X{0} Y{1} Z{2}）': ['G54 set to the front-left top of the stock (X{0} Y{1} Z{2})', 'G54 已设在毛坯左前上表面（X{0} Y{1} Z{2}）'],
  'ポット': ['Pot', '刀套'],
  '工具': ['Tool', '刀具'],
  '種類': ['Type', '类型'],
  '径': ['Dia.', '直径'],
  '突出し': ['Stickout', '伸出'],
  'ランダムポット式：外した工具は、次の工具が入っていたポットに戻ります。': ['Random pot type: the removed tool goes back into the pot the next tool came from.', '随机刀套式：卸下的刀具放回下一把刀具原来所在的刀套。'],
  '<tr class="spn"><th>主軸</th><td>T{0}</td>{1}</tr>': ['<tr class="spn"><th>Spindle</th><td>T{0}</td>{1}</tr>', '<tr class="spn"><th>主轴</th><td>T{0}</td>{1}</tr>'],
  '<li class="none">アラームはありません</li>': ['<li class="none">No alarms</li>', '<li class="none">无报警</li>'],
  '<li class="sep">履歴</li>': ['<li class="sep">History</li>', '<li class="sep">履历</li>'],
  '位置': ['POS', '位置'],
  '工具補正': ['OFFSET', '刀补'],
  'ワーク座標': ['WORK', '工件坐标'],
  'マガジン': ['MAGAZINE', '刀库'],
  'アラーム': ['ALARM', '报警'],
  'なし': ['none', '无'],

  // ===== 機械操作盤 =====
  '編集': ['Edit', '编辑'],
  'メモリ': ['Memory', '自动'],
  'ジョグ': ['Jog', '点动'],
  'ハンドル': ['Handle', '手轮'],
  'スタート': ['Start', '启动'],
  'フィード': ['Feed', '进给'],
  'ホールド': ['Hold', '保持'],
  '非常停止': ['E-STOP', '急停'],
  '非常停止（押すとロック、もう一度で解除）': ['Emergency stop (press to lock, press again to release)', '急停（按下锁定，再按一次解除）'],
  'シングル': ['Single', '单段'],
  'ブロック': ['Block', ''],
  'スキップ': ['Skip', '跳段'],
  'オプショナル': ['Optional', '选择'],
  'ストップ': ['Stop', '停止'],
  '扉': ['Door', '门'],
  '開／閉': ['Open/Close', '开／关'],
  '送りオーバライド': ['Feed override', '进给倍率'],
  '早送りオーバライド': ['Rapid override', '快移倍率'],
  '主軸オーバライド': ['Spindle override', '主轴倍率'],
  'ジョグ送り': ['Jog feed', '点动进给'],
  '押しながらジョグで早送り': ['Hold together with a jog key for rapid traverse', '同时按点动键进行快移'],
  '主軸': ['Spindle', '主轴'],
  '正転': ['CW', '正转'],
  '停止': ['Stop', '停止'],
  '逆転': ['CCW', '反转'],
  'クーラント': ['Coolant', '冷却液'],

  // ===== シミュレータの設定 =====
  'シミュレータの設定': ['Simulator settings', '模拟器设置'],
  'シミュレーション速度': ['Simulation speed', '模拟速度'],
  '最大': ['Max', '最快'],
  '工具表': ['Tools', '刀具表'],
  '素材': ['Stock', '毛坯'],
  '表示': ['View', '显示'],
  'パラメータ': ['Parameters', '参数'],
  '＋ 工具を追加': ['+ Add tool', '＋ 添加刀具'],
  '初期値に戻す': ['Reset to defaults', '恢复默认'],
  '実際に付いている工具です。工具長 = ホルダ 65mm ＋ 突出し。変えると補正画面の H・D も測り直します（マガジンは 14 本まで）。': ['These are the tools actually loaded. Tool length = holder 65 mm + stickout. Changing them re-measures H and D on the offset screen (up to 14 tools in the magazine).', '这是实际装载的刀具。刀长 = 刀柄 65mm ＋ 伸出。修改后会重新测量刀补画面的 H・D（刀库最多 14 把）。'],
  '<td><input type="number" min="1" max="99" step="1" value="{0}" data-k="t" title="工具番号"></td>': ['<td><input type="number" min="1" max="99" step="1" value="{0}" data-k="t" title="Tool number"></td>', '<td><input type="number" min="1" max="99" step="1" value="{0}" data-k="t" title="刀具号"></td>'],
  '<td><input type="number" min="0.5" max="125" step="0.1" value="{0}" data-k="dia" title="工具径 mm"></td>': ['<td><input type="number" min="0.5" max="125" step="0.1" value="{0}" data-k="dia" title="Tool diameter mm"></td>', '<td><input type="number" min="0.5" max="125" step="0.1" value="{0}" data-k="dia" title="刀具直径 mm"></td>'],
  '<td><input type="number" min="5" max="250" step="1" value="{0}" data-k="len" title="ホルダからの突出し mm"></td>': ['<td><input type="number" min="5" max="250" step="1" value="{0}" data-k="len" title="Stickout from holder mm"></td>', '<td><input type="number" min="5" max="250" step="1" value="{0}" data-k="len" title="刀柄伸出长度 mm"></td>'],
  '<td><button class="mini del" title="削除">×</button></td>': ['<td><button class="mini del" title="Delete">×</button></td>', '<td><button class="mini del" title="删除">×</button></td>'],
  'フラットエンドミル': ['Flat end mill', '平底立铣刀'],
  'ボールエンドミル': ['Ball end mill', '球头立铣刀'],
  'ドリル(118°)': ['Drill (118°)', '钻头(118°)'],
  'センタードリル(90°)': ['Spot drill (90°)', '定心钻(90°)'],
  'フェイスミル': ['Face mill', '面铣刀'],
  'タップ': ['Tap', '丝锥'],
  'X 幅': ['X width', 'X 宽'],
  'Y 奥行': ['Y depth', 'Y 深'],
  'Z 高さ': ['Z height', 'Z 高'],
  'つかみ代': ['Grip', '夹持量'],
  '分解能': ['Resolution', '分辨率'],
  '0.25 mm（標準）': ['0.25 mm (standard)', '0.25 mm（标准）'],
  '0.5 mm（軽量）': ['0.5 mm (light)', '0.5 mm（轻量）'],
  '1.0 mm（とても軽い）': ['1.0 mm (very light)', '1.0 mm（非常轻）'],
  '素材を変えたら G54 も合わせる': ['Also update G54 when the stock changes', '更换毛坯时同时调整 G54'],
  '適用してワーク交換': ['Apply and replace workpiece', '应用并更换工件'],
  '素材はバイスで手前と奥からつかみます（口金の高さ 45mm、上面から下へ「つかみ代」だけ口金がかかる）。': ['The stock is clamped front and back in a vise (jaw height 45 mm; the jaws cover the "grip" depth down from the top face).', '毛坯用虎钳前后夹紧（钳口高 45mm，从上表面向下夹持“夹持量”的深度）。'],
  '工具経路を表示': ['Show tool path', '显示刀具路径'],
  'カメラ側のカバーを隠す': ['Hide covers on the camera side', '隐藏镜头一侧的护罩'],
  '加工面を深さで色分け': ['Color machined surface by depth', '按深度为加工面着色'],
  '切りくずを残す': ['Keep chips', '保留切屑'],
  '切りくずを掃除': ['Clean chips', '清理切屑'],
  '早送りを直線補間型にする（オフ＝各軸が別々に動く非直線型）': ['Linear-interpolation rapid (off = non-linear, each axis moves independently)', '快移采用直线插补型（关＝各轴独立移动的非直线型）'],
  '電源投入後は原点復帰が必要（インクリメンタル検出器）。オフ＝アブソリュート検出器で原点復帰は不要': ['Reference return required after power-on (incremental encoder). Off = absolute encoder, no reference return needed', '上电后需要回零（增量式编码器）。关＝绝对式编码器，无需回零'],
  '早送り 36,000 mm/min・加速度 4,000 mm/s²、ATC 1.8 秒、主軸の加速 6,000 min⁻¹/秒、ストローク X600 / Y400 / Z510。': ['Rapid 36,000 mm/min, acceleration 4,000 mm/s², ATC 1.8 s, spindle acceleration 6,000 min⁻¹/s, travel X600 / Y400 / Z510.', '快移 36,000 mm/min・加速度 4,000 mm/s²，换刀 1.8 秒，主轴加速 6,000 min⁻¹/秒，行程 X600 / Y400 / Z510。'],
  '次に開いたとき（電源投入）から原点復帰が必要になります': ['Reference return will be required from the next start (power-on)', '下次打开（上电）起需要回零'],
  '次に開いたときから原点復帰なしで運転できます': ['From the next start, the machine can run without reference return', '下次打开起无需回零即可运行'],

  // ===== 使い方 =====
  '<b>原点復帰</b>：アブソリュート検出器の設定（既定）なので、電源を入れてすぐ運転できます。パラメータで「原点復帰が必要」にした場合は、モード［原点復帰］→ ジョグの <b>+Z</b> → <b>+X</b> → <b>+Y</b>（Z を先に上げる）。':
    ['<b>Reference return</b>: with the absolute encoder setting (default) you can run right after power-on. If you set "reference return required" in Parameters: mode [Ref. return] → jog <b>+Z</b> → <b>+X</b> → <b>+Y</b> (raise Z first).',
     '<b>回零</b>：默认为绝对式编码器，上电后即可运行。若在参数中设为“需要回零”，则选择方式［回零］→ 点动 <b>+Z</b> → <b>+X</b> → <b>+Y</b>（先抬起 Z）。'],
  '<b>プログラム</b>：モード［編集］で左の欄に入力（上の「サンプル」も編集モードで読めます）。':
    ['<b>Program</b>: type it in the left pane in [Edit] mode (the samples at the top are also loaded in Edit mode).',
     '<b>程序</b>：在［编辑］方式下于左栏输入（上方的“示例”也在编辑方式下载入）。'],
  '<b>自動運転</b>：モード［メモリ］→ 扉を閉める → ［サイクルスタート］。［フィードホールド］で一時停止、［RESET］で止めて先頭に戻ります（機械の位置はそのまま）。':
    ['<b>Automatic operation</b>: mode [Memory] → close the door → [Cycle Start]. [Feed Hold] pauses; [RESET] stops and returns to the top of the program (the machine stays where it is).',
     '<b>自动运行</b>：方式［自动］→ 关门 → ［循环启动］。［进给保持］暂停，［RESET］停止并返回程序开头（机床位置不变）。'],
  '<b>手動</b>：［ジョグ］は押している間だけ動きます（［早送り］を ON で早送り）。［ハンドル］は軸と倍率を選んでハンドルを回します（ドラッグ・マウスホイール・±ボタン）。':
    ['<b>Manual</b>: [Jog] moves only while the key is held ([Rapid] ON for rapid traverse). [Handle]: choose the axis and multiplier, then turn the handwheel (drag, mouse wheel, or ± buttons).',
     '<b>手动</b>：［点动］仅在按住时移动（［快移］ON 时快速移动）。［手轮］选择轴和倍率后转动手轮（拖动・鼠标滚轮・±按钮）。'],
  '<b>MDI</b>：モード［MDI］で入力欄に数ブロック書いて［サイクルスタート］（例: <code>G91 G28 Z0.</code>、<code>T3 M6</code>）。':
    ['<b>MDI</b>: in [MDI] mode, type a few blocks into the box and press [Cycle Start] (e.g. <code>G91 G28 Z0.</code>, <code>T3 M6</code>).',
     '<b>MDI</b>：在［MDI］方式下于输入栏写入几段程序后按［循环启动］（例: <code>G91 G28 Z0.</code>、<code>T3 M6</code>）。'],
  '<b>補正</b>：CNC 画面の［工具補正］で H（工具長）・D（工具径）、［ワーク座標］で G54〜G59 を入れます。<b>H が実際の工具長と違うと、そのまま本当に削り込み・衝突します。</b>':
    ['<b>Offsets</b>: enter H (tool length) and D (tool radius) on the CNC [OFFSET] screen, and G54–G59 on the [WORK] screen. <b>If H differs from the actual tool length, the tool really will over-cut or crash.</b>',
     '<b>补偿</b>：在 CNC 画面［刀补］中输入 H（刀长）・D（刀具半径），在［工件坐标］中输入 G54〜G59。<b>H 与实际刀长不符时，会真实地过切・碰撞。</b>'],
  'アラームは CNC 画面の［アラーム］に出ます。原因を直して［RESET］。':
    ['Alarms appear on the CNC [ALARM] screen. Fix the cause and press [RESET].',
     '报警显示在 CNC 画面的［报警］中。排除原因后按［RESET］。'],
  '工具経路（早送り＝橙の点線、切削送り＝水色）は、3D 画面右の［経路］ボタンかキー <b>P</b> で表示・非表示を切り替えます。':
    ['Toggle the tool path (rapid = orange dotted, cutting feed = light blue) with the [Path] button at the right of the 3D view or the <b>P</b> key.',
     '刀具路径（快移＝橙色虚线，切削进给＝浅蓝色）可用 3D 画面右侧的［路径］按钮或 <b>P</b> 键切换显示。'],
  'プログラム': ['Programs', '程序'],
  '左上の一覧で O 番号ごとに何本でも持てます（［新規］［コピー］［削除］）。選んでいるものがメモリ運転の対象です。サンプル・ファイルを読み込むと一覧に追加されます。M98 P□□□□ で一覧の別のプログラムを呼べます。':
    ['The list at the top left holds any number of programs by O number ([New] [Copy] [Delete]). The selected one runs in Memory mode. Loading a sample or a file adds it to the list. M98 P□□□□ calls another program in the list.',
     '左上列表可按 O 号保存任意数量的程序（［新建］［复制］［删除］）。所选程序用于自动运行。载入示例或文件会加入列表。用 M98 P□□□□ 可调用列表中的其他程序。'],
  '使える G・M コードは上の［G/M コード］ボタンで見られます。': ['See the supported G and M codes with the [G/M Codes] button at the top.', '可用的 G・M 代码请点击上方［G/M 代码］按钮查看。'],
  '前提と簡略化': ['Assumptions and simplifications', '前提与简化'],
  'アラーム番号は一般的な CNC に似せたものです（PS・OT など）。「SIM」が付くものは衝突などシミュレータ独自の検出です。':
    ['Alarm numbers imitate those of common CNCs (PS, OT, etc.). Those marked "SIM" are simulator-specific checks such as collisions.',
     '报警号仿照常见数控系统（PS・OT 等）。带“SIM”的为碰撞等模拟器自有的检测。'],
  '工具径補正は、外側のかどを円弧でつなぎ、スタートアップ・キャンセルは直線（タイプA 相当）で計算します。':
    ['Cutter radius compensation joins outer corners with arcs; start-up and cancel are computed as straight moves (equivalent to type A).',
     '刀具半径补偿在外侧拐角用圆弧连接，建立・取消按直线（相当于 A 型）计算。'],
  '素材は「上面の高さ」だけを持つ方式のため、横穴・アンダーカットは表現できません。':
    ['The stock only stores the height of its top surface, so side holes and undercuts cannot be represented.',
     '毛坯仅记录“上表面高度”，因此无法表现横孔・底切。'],

  // ===== G/M コード一覧 =====
  '使える G コード・M コード': ['Supported G and M codes', '可用的 G 代码・M 代码'],
  'G コード': ['G codes', 'G 代码'],
  '位置決め（早送り）。既定は各軸が別々に動く非直線型': ['Positioning (rapid). Default is non-linear: each axis moves independently', '定位（快移）。默认为各轴独立移动的非直线型'],
  '直線補間（F 送り）': ['Linear interpolation (feed F)', '直线插补（F 进给）'],
  '円弧補間 時計回り / 反時計回り（I J K または R。Z を入れるとヘリカル）': ['Circular interpolation CW / CCW (I J K or R; add Z for helical)', '圆弧插补 顺时针 / 逆时针（I J K 或 R。加 Z 为螺旋）'],
  'ドウェル（P ミリ秒 または X 秒）': ['Dwell (P in ms or X in s)', '暂停（P 毫秒 或 X 秒）'],
  '平面選択 XY / ZX / YZ': ['Plane selection XY / ZX / YZ', '平面选择 XY / ZX / YZ'],
  'インチ / ミリ': ['Inch / mm', '英制 / 公制'],
  '中間点を経由してリファレンス点（機械原点）へ（例: G91 G28 Z0.）': ['Return to reference point (machine zero) via an intermediate point (e.g. G91 G28 Z0.)', '经中间点返回参考点（机械原点）（例: G91 G28 Z0.）'],
  '工具径補正 取消し': ['Cutter radius compensation cancel', '刀具半径补偿 取消'],
  '工具径補正 左 / 右（G17 平面。D は補正画面の番号）': ['Cutter radius compensation left / right (G17 plane; D is the offset number)', '刀具半径补偿 左 / 右（G17 平面。D 为刀补画面的号）'],
  '工具長補正 ＋ / −（H は補正画面の番号）': ['Tool length compensation + / − (H is the offset number)', '刀具长度补偿 ＋ / −（H 为刀补画面的号）'],
  '工具長補正 取消し': ['Tool length compensation cancel', '刀具长度补偿 取消'],
  '機械座標で位置決め（1 ブロックだけ）': ['Positioning in machine coordinates (one block only)', '按机械坐标定位（仅 1 段）'],
  'ワーク座標系 1〜6（ワーク座標画面の値）': ['Work coordinate systems 1–6 (values on the WORK screen)', '工件坐标系 1〜6（工件坐标画面的值）'],
  '高速深穴サイクル（Q ごとに少し戻す）': ['High-speed peck drilling (small retract every Q)', '高速深孔循环（每 Q 稍微退回）'],
  '極座標指令 取消し / 開始（G17 平面。X = 半径、Y = 角度。G90 はワーク原点が中心、G91 の X は今の位置が中心）': ['Polar coordinates cancel / start (G17 plane. X = radius, Y = angle. G90: centered on the work origin; X in G91: centered on the current position)', '极坐标 取消 / 开始（G17 平面。X = 半径，Y = 角度。G90 以工件原点为中心，G91 的 X 以当前位置为中心）'],
  'ローカル座標系（ワーク座標の原点をずらす。G52 X0 Y0 Z0 で取消し）': ['Local coordinate system (shifts the work origin. Cancel with G52 X0 Y0 Z0)', '局部坐标系（偏移工件原点。用 G52 X0 Y0 Z0 取消）'],
  '座標回転（X Y = 中心、R = 角度。反時計回りが ＋。G17 平面）/ 取消し': ['Coordinate rotation (X Y = center, R = angle, CCW is +. G17 plane) / cancel', '坐标旋转（X Y = 中心，R = 角度，逆时针为 ＋。G17 平面）/ 取消'],
  '左ねじタッピング（主軸が逆転で入り、穴底で正転して戻る。同期は G84 と同じ）': ['Left-hand tapping (in with the spindle CCW, reverses to CW at the bottom. Synchronized like G84)', '左旋攻丝（主轴反转进入，孔底正转退回。同步方式与 G84 相同）'],
  'ファインボーリング（穴底で主軸の向きを合わせて止め、Q だけ逃げて早送りで戻る）': ['Fine boring (orients and stops the spindle at the bottom, shifts by Q, then retracts at rapid)', '精镗（孔底主轴定向停止，偏移 Q 后快速退回）'],
  'K（固定サイクル）': ['K (canned cycles)', 'K（固定循环）'],
  '繰り返し回数（例: G91 X10. K5 で 10mm おきに 5 穴）': ['Number of repeats (e.g. G91 X10. K5 = 5 holes every 10 mm)', '重复次数（例：G91 X10. K5 为每隔 10mm 共 5 孔）'],
  'リジッドタップの指令。ふつうは不要（G84 / G74 だけで同期）。パラメータ「M29 が必要」がオンのときだけ要る': ['Rigid tapping command. Normally not needed (G84 / G74 synchronize by themselves). Required only when the “M29 required” parameter is on', '刚性攻丝指令。通常不需要（仅 G84 / G74 即同步）。仅在参数“需要 M29”开启时需要'],
  'リジッドタップに M29 が必要（オフ＝G84・G74 だけで主軸と同期）': ['M29 required for rigid tapping (off = G84/G74 alone synchronize the spindle)', '刚性攻丝需要 M29（关 = 仅 G84、G74 即与主轴同步）'],
  'M29 がないので、主軸と同期しない従来のタップになります（伸び縮みするタップホルダが必要。パラメータ「M29 が必要」がオン）': ['No M29: conventional tapping without spindle synchronization (needs a floating tap holder; the “M29 required” parameter is on)', '没有 M29，按不与主轴同步的普通攻丝处理（需要浮动攻丝夹头；参数“需要 M29”已开启）'],
  'リジッドタップ G84・左ねじ G74・ファインボーリング G76': ['Rigid tap G84, left-hand tap G74, fine boring G76', '刚性攻丝 G84、左旋攻丝 G74、精镗 G76'],
  '座標回転 G68・極座標 G16・ローカル座標 G52': ['Rotation G68, polar G16, local coordinates G52', '坐标旋转 G68、极坐标 G16、局部坐标 G52'],
  '座標回転中（G68）は G17 以外の円弧を使えません': ['Arcs outside G17 cannot be used during rotation (G68)', '坐标旋转（G68）中不能使用 G17 以外的圆弧'],
  'タップサイクルに主軸回転数 S がありません': ['The tapping cycle has no spindle speed S', '攻丝循环没有主轴转速 S'],
  'G74 左ねじタッピングは主軸逆転（M04）で指令してください': ['Command G74 left-hand tapping with the spindle CCW (M04)', 'G74 左旋攻丝请在主轴反转（M04）时指令'],
  'G76 に逃げ量 Q がありません（逃げずに戻るので、壁に戻りの傷が付きます）': ['G76 has no shift amount Q (it retracts without shifting and will mark the wall)', 'G76 没有偏移量 Q（不偏移直接退回，会划伤孔壁）'],
  'G76 の逃げ量 Q{0} が大きすぎます（反対側の壁に当たるおそれ。ふつうは 0.1〜0.5mm）': ['G76 shift Q{0} is too large (may hit the opposite wall; usually 0.1–0.5 mm)', 'G76 的偏移量 Q{0} 过大（可能碰到对侧孔壁，通常为 0.1〜0.5mm）'],
  '極座標指令（G16）は G17（XY 平面）で使ってください': ['Use polar coordinates (G16) in G17 (XY plane)', '极坐标指令（G16）请在 G17（XY 平面）中使用'],
  '工具径補正中に G68/G69 を指令しています（G40 で取り消してから使います）': ['G68/G69 is commanded during cutter compensation (cancel with G40 first)', '在刀具半径补偿中指令了 G68/G69（请先用 G40 取消）'],
  'G52 に X・Y・Z の指令がありません': ['G52 has no X, Y or Z', 'G52 没有 X、Y、Z 指令'],
  '座標回転（G68）は G17（XY 平面）で使ってください': ['Use rotation (G68) in G17 (XY plane)', '坐标旋转（G68）请在 G17（XY 平面）中使用'],
  'G68 に回転角度 R がありません': ['G68 has no rotation angle R', 'G68 没有旋转角度 R'],
  '座標回転中（G68）の G28 です。G69 で取り消してから使ってください': ['G28 during rotation (G68). Cancel with G69 first', '坐标旋转（G68）中的 G28。请先用 G69 取消'],
  'ボーリング（G86 と同じ動きで代用）': ['Boring (simulated with the same motion as G86)', '镗孔（用与 G86 相同的动作代替）'],
  '固定サイクル 取消し': ['Canned cycle cancel', '固定循环 取消'],
  'ドリル / ドリル（穴底ドウェル P）': ['Drilling / drilling with dwell at bottom (P)', '钻孔 / 钻孔（孔底暂停 P）'],
  '深穴サイクル（Q ごとに R 点まで戻る）': ['Peck drilling (retract to R point every Q)', '深孔循环（每 Q 退回 R 点）'],
  'タッピング（主軸と Z 軸が同期。穴底で主軸逆転。F = S × ピッチ。M03 は不要）': ['Tapping (spindle and Z axis synchronized, spindle reverses at the bottom. F = S × pitch. M03 not needed)', '攻丝（主轴与 Z 轴同步，孔底主轴反转。F = S × 螺距。不需要 M03）'],
  'ボーリング（送りで戻る / 穴底ドウェル）': ['Boring (feed out / dwell at bottom)', '镗孔（进给退回 / 孔底暂停）'],
  'ボーリング（穴底で主軸停止 → 早送りで戻る）': ['Boring (spindle stops at bottom → rapid out)', '镗孔（孔底主轴停止 → 快速退回）'],
  '絶対指令 / 相対指令': ['Absolute / incremental', '绝对指令 / 增量指令'],
  '毎分送り mm/min / 毎回転送り mm/rev': ['Feed per minute mm/min / feed per revolution mm/rev', '每分进给 mm/min / 每转进给 mm/rev'],
  '固定サイクルの復帰点 イニシャル点 / R 点': ['Canned cycle return to initial point / R point', '固定循环返回 初始点 / R 点'],
  'M コード': ['M codes', 'M 代码'],
  'プログラムストップ（サイクルスタートで再開）': ['Program stop (resume with Cycle Start)', '程序停止（按循环启动继续）'],
  'オプショナルストップ（スイッチ ON のときだけ止まる）': ['Optional stop (stops only when the switch is ON)', '选择停止（仅开关 ON 时停止）'],
  'プログラム終了（M30 で加工数 ＋1・モーダルを初期化）': ['Program end (M30 adds 1 to the part count and resets modal states)', '程序结束（M30 加工数 ＋1・模态初始化）'],
  '主軸 正転 / 逆転 / 停止（S で回転数）': ['Spindle CW / CCW / stop (S = speed)', '主轴 正转 / 反转 / 停止（S 为转速）'],
  '工具交換（T で選んだ工具。主軸と同じ工具なら何もしない）': ['Tool change (to the tool selected by T; nothing happens if it is already in the spindle)', '换刀（换为 T 指定的刀具。若与主轴刀具相同则不动作）'],
  'クーラント ON / OFF（M07 も ON）': ['Coolant ON / OFF (M07 also ON)', '冷却液 ON / OFF（M07 也为 ON）'],
  '主軸オリエンテーション': ['Spindle orientation', '主轴定向'],
  'サブプログラム呼び出し（P1000 L3 または P31000 ＝ O1000 を 3 回）。10 重まで': ['Subprogram call (P1000 L3 or P31000 = O1000 three times). Up to 10 levels', '子程序调用（P1000 L3 或 P31000 ＝ 调用 O1000 3 次）。最多 10 重'],
  'サブプログラムから戻る': ['Return from subprogram', '从子程序返回'],
  'カスタムマクロ': ['Custom macro', '用户宏'],
  'G65 P L 引数': ['G65 P L arguments', 'G65 P L 自变量'],
  'マクロ呼び出し（P 番号、L 回数）。引数 A→#1 B→#2 C→#3 I→#4 J→#5 K→#6 D→#7 E→#8 F→#9 H→#11 M→#13 Q→#17 R→#18 S→#19 T→#20 U→#21 V→#22 W→#23 X→#24 Y→#25 Z→#26。呼ぶたびに新しいローカル変数':
    ['Macro call (P number, L repeat count). Arguments A→#1 B→#2 C→#3 I→#4 J→#5 K→#6 D→#7 E→#8 F→#9 H→#11 M→#13 Q→#17 R→#18 S→#19 T→#20 U→#21 V→#22 W→#23 X→#24 Y→#25 Z→#26. Each call gets new local variables',
     '宏调用（P 程序号、L 次数）。自变量 A→#1 B→#2 C→#3 I→#4 J→#5 K→#6 D→#7 E→#8 F→#9 H→#11 M→#13 Q→#17 R→#18 S→#19 T→#20 U→#21 V→#22 W→#23 X→#24 Y→#25 Z→#26。每次调用使用新的局部变量'],
  'ローカル変数（G65 の引数）。#0 は空': ['Local variables (G65 arguments). #0 is null', '局部变量（G65 的自变量）。#0 为空'],
  'コモン変数（次の運転にも残る。電源を切ると空。手入力もできる）': ['Common variables (kept for the next run, cleared at power off, can be entered by hand)', '公共变量（保留到下次运行，断电后清空，可手动输入）'],
  '保持型コモン変数（ブラウザに保存）': ['Retained common variables (saved in the browser)', '保持型公共变量（保存在浏览器中）'],
  '今のワーク座標 / 機械座標（読むだけ）': ['Current work / machine coordinates (read only)', '当前工件坐标 / 机械坐标（只读）'],
  'モーダル情報（#4001 G00〜03、#4003 G90/91、#4014 G54〜、#4109 F、#4111 H、#4119 S、#4120 T など）': ['Modal information (#4001 G00–03, #4003 G90/91, #4014 G54–, #4109 F, #4111 H, #4119 S, #4120 T, etc.)', '模态信息（#4001 G00〜03、#4003 G90/91、#4014 G54〜、#4109 F、#4111 H、#4119 S、#4120 T 等）'],
  '#3000 = n (文)': ['#3000 = n (text)', '#3000 = n (文本)'],
  'アラーム MC3000+n で止める': ['Stop with alarm MC3000+n', '以报警 MC3000+n 停止'],
  '#3006 = 1 (文)': ['#3006 = 1 (text)', '#3006 = 1 (文本)'],
  'メッセージを出して止める（サイクルスタートで再開）': ['Show a message and stop (resume with Cycle Start)', '显示信息并停止（按循环启动继续）'],
  '#i = 式': ['#i = expr', '#i = 表达式'],
  '代入。+ − * / 、[ ]、MOD AND OR XOR、SIN COS TAN ASIN ACOS ATAN（ATAN[a]/[b]）SQRT ABS ROUND FIX FUP LN EXP': ['Assignment. + − * /, [ ], MOD AND OR XOR, SIN COS TAN ASIN ACOS ATAN (ATAN[a]/[b]) SQRT ABS ROUND FIX FUP LN EXP', '赋值。+ − * / 、[ ]、MOD AND OR XOR、SIN COS TAN ASIN ACOS ATAN（ATAN[a]/[b]）SQRT ABS ROUND FIX FUP LN EXP'],
  'アドレスに式。空の変数のアドレスは無視': ['Expression in an address. Addresses with null variables are ignored', '地址中使用表达式。变量为空的地址被忽略'],
  'IF [条件] GOTO n': ['IF [cond] GOTO n', 'IF [条件] GOTO n'],
  '条件 EQ NE GT LT GE LE（同じプログラムの N n へ）': ['Conditions EQ NE GT LT GE LE (jump to N n in the same program)', '条件 EQ NE GT LT GE LE（跳到同一程序的 N n）'],
  'IF [条件] THEN #i = 式': ['IF [cond] THEN #i = expr', 'IF [条件] THEN #i = 表达式'],
  '条件が成り立つときだけ代入': ['Assign only when the condition is true', '条件成立时才赋值'],
  'N n へ飛ぶ': ['Jump to N n', '跳到 N n'],
  'WHILE [条件] DO m ... END m': ['WHILE [cond] DO m ... END m', 'WHILE [条件] DO m ... END m'],
  'くり返し（入れ子可）': ['Loop (can be nested)', '循环（可嵌套）'],
  'そのほか': ['Others', '其他'],
  '送り速度 / 主軸回転数 / 工具番号（T だけ指令するとマガジンを先に割り出す）': ['Feedrate / spindle speed / tool number (T alone pre-indexes the magazine)', '进给速度 / 主轴转速 / 刀具号（仅指令 T 时刀库预先分度）'],
  'シーケンス番号 / プログラム番号': ['Sequence number / program number', '顺序号 / 程序号'],
  'コメント（( ) の入れ子はできません）': ['Comment (( ) cannot be nested)', '注释（( ) 不可嵌套）'],
  '/（行の先頭）': ['/ (at line start)', '/（行首）'],
  'ブロックスキップ（スイッチ ON のとき読み飛ばす）': ['Block skip (skipped when the switch is ON)', '跳段（开关 ON 时跳过）'],

  // ===== 運転・メッセージ =====
  'アラーム: ': ['Alarm: ', '报警: '],
  'プログラム終了（M{0}）　サイクルタイム {1}　除去体積 {2} cm³': ['Program end (M{0})   Cycle time {1}   Removed volume {2} cm³', '程序结束（M{0}）　循环时间 {1}　去除体积 {2} cm³'],
  'プログラムの最後に到達しました（M30 がありません）': ['Reached the end of the program (no M30)', '已到达程序末尾（没有 M30）'],
  'MDI の実行が終わりました': ['MDI execution finished', 'MDI 执行完毕'],
  '工具交換できません: T{0} がマガジンにありません': ['Cannot change tool: T{0} is not in the magazine', '无法换刀：刀库中没有 T{0}'],
  '工具交換: ': ['Tool change: ', '换刀: '],
  'PS0011 送り速度が 0 です': ['PS0011 Feedrate is 0', 'PS0011 进给速度为 0'],
  'EX1001 扉が開いているため主軸を回せません': ['EX1001 Cannot rotate the spindle: door is open', 'EX1001 门打开，主轴无法旋转'],
  'メッセージ（#3006）: {0} — サイクルスタートで再開': ['Message (#3006): {0} — press Cycle Start to resume', '信息（#3006）: {0} — 按循环启动继续'],
  'オプショナルストップ（M01）— サイクルスタートで再開': ['Optional stop (M01) — press Cycle Start to resume', '选择停止（M01）— 按循环启动继续'],
  'プログラムストップ（M00）— サイクルスタートで再開': ['Program stop (M00) — press Cycle Start to resume', '程序停止（M00）— 按循环启动继续'],
  'オーバトラベル（ソフト）': ['OVERTRAVEL (SOFT)', '超程（软限位）'],
  'オーバトラベル（ハード）': ['OVERTRAVEL (HARD)', '超程（硬限位）'],
  'ホルダが材料に衝突しました（工具の突出しが足りません）': ['The holder collided with the stock (tool stickout too short)', '刀柄撞到毛坯（刀具伸出不足）'],
  '工具がバイスの口金に衝突しました': ['The tool collided with the vise jaw', '刀具撞到虎钳钳口'],
  'ホルダがバイスの口金に衝突しました': ['The holder collided with the vise jaw', '刀柄撞到虎钳钳口'],
  '工具がバイスの本体に衝突しました': ['The tool collided with the vise body', '刀具撞到虎钳本体'],
  '工具がテーブルに衝突しました': ['The tool collided with the table', '刀具撞到工作台'],
  '工具の付いていない主軸が材料に衝突しました（T□ M06 を確認）': ['The spindle with no tool collided with the stock (check T□ M06)', '未装刀的主轴撞到毛坯（请检查 T□ M06）'],
  '主軸がバイスの口金に衝突しました': ['The spindle collided with the vise jaw', '主轴撞到虎钳钳口'],
  'SIM 早送り（G00）のまま材料に切り込みました': ['SIM Cut into the stock in rapid (G00)', 'SIM 以快移（G00）切入了毛坯'],
  'SIM 主軸が止まったまま材料に切り込みました（M03 を確認）': ['SIM Cut into the stock with the spindle stopped (check M03)', 'SIM 主轴停止状态下切入了毛坯（请检查 M03）'],
  'SIM 主軸逆転（M04）のまま削りました（右刃の工具です）': ['SIM Cut with the spindle reversed (M04) (the tool is right-hand cutting)', 'SIM 主轴反转（M04）状态下切削（刀具为右旋切削）'],
  'SIM ドリル・タップで横方向に削りました（工具折損）': ['SIM Cut sideways with a drill or tap (tool broken)', 'SIM 用钻头・丝锥横向切削（刀具折断）'],
  '{0} 軸 原点復帰 完了': ['{0} axis reference return complete', '{0} 轴 回零 完成'],
  '全軸の原点復帰が終わりました': ['Reference return of all axes complete', '所有轴回零完成'],
  '非常停止中です': ['Emergency stop is active', '急停中'],
  'アラーム中です。原因を直して［RESET］を押してください': ['Alarm active. Fix the cause and press [RESET]', '报警中。请排除原因后按［RESET］'],
  'サイクルスタートはモード［メモリ］か［MDI］で押します': ['Press Cycle Start in [Memory] or [MDI] mode', '请在［自动］或［MDI］方式下按循环启动'],
  'EX1001 扉が開いています（扉を閉めてからサイクルスタート）': ['EX1001 Door is open (close the door, then Cycle Start)', 'EX1001 门已打开（关门后再循环启动）'],
  'PS0224 原点復帰が完了していません（モード［原点復帰］で +Z → +X → +Y）': ['PS0224 Reference return not complete (mode [Ref. return]: +Z → +X → +Y)', 'PS0224 未完成回零（方式［回零］: +Z → +X → +Y）'],
  'MDI に入力がありません': ['MDI is empty', 'MDI 无输入'],
  'プログラムが空です': ['The program is empty', '程序为空'],
  '実行するブロックがありません': ['No blocks to execute', '没有可执行的程序段'],
  'MDI 運転開始': ['MDI operation started', 'MDI 运行开始'],
  'メモリ運転開始 {0}': ['Memory operation started {0}', '自动运行开始 {0}'],
  'EMG 非常停止中': ['EMG Emergency stop active', 'EMG 急停中'],
  'EMG 非常停止': ['EMG Emergency stop', 'EMG 急停'],
  'モードを切り替えたのでフィードホールドしました': ['Mode changed, so feed hold was applied', '已切换方式，进入进给保持'],
  '非常停止を解除しました。［RESET］を押してください': ['Emergency stop released. Press [RESET]', '急停已解除。请按［RESET］'],
  '運転中・主軸回転中は扉がロックされています（フィードホールドして主軸を止めると開きます）': ['The door is locked while running or while the spindle turns (feed hold and stop the spindle to open it)', '运行中・主轴旋转中门被锁定（进给保持并停止主轴后可打开）'],
  '自動運転中は手動で主軸を操作できません（RESET してから）': ['Cannot operate the spindle manually during automatic operation (RESET first)', '自动运行中不能手动操作主轴（请先 RESET）'],
  '手動の主軸操作はモード［ジョグ］［ハンドル］で行います': ['Manual spindle control works in [Jog] or [Handle] mode', '手动主轴操作请在［点动］［手轮］方式下进行'],
  '扉を閉めてください': ['Please close the door', '请关门'],
  '主軸に工具が付いていません': ['No tool in the spindle', '主轴上没有刀具'],
  '自動運転中は手動でクーラントを操作できません': ['Cannot operate the coolant manually during automatic operation', '自动运行中不能手动操作冷却液'],
  'モード［編集］で編集できます': ['You can edit in [Edit] mode', '请在［编辑］方式下编辑'],
  'リセットしました': ['Reset done', '已复位'],
  'アラーム中です。［RESET］を押してください': ['Alarm active. Press [RESET]', '报警中。请按［RESET］'],
  '原点復帰は ＋ 方向のボタンで行います': ['Reference return uses the + direction keys', '回零请按 ＋ 方向键'],
  '先に Z 軸を原点復帰すると安全です': ['It is safer to return the Z axis first', '先让 Z 轴回零更安全'],
  'ジョグはモード［ジョグ］、原点復帰はモード［原点復帰］で行います': ['Jog in [Jog] mode; reference return in [Ref. return] mode', '点动请用［点动］方式，回零请用［回零］方式'],
  'ハンドルはモード［ハンドル］で使います': ['Use the handwheel in [Handle] mode', '手轮请在［手轮］方式下使用'],
  '自動運転中': ['AUTO RUNNING', '自动运行中'],
  'フィードホールド': ['FEED HOLD', '进给保持'],
  '電源投入（インクリメンタル検出器）。まず原点復帰：モード［原点復帰］で ＋Z → ＋X → ＋Y を押します': ['Power on (incremental encoder). Do a reference return first: in [Ref. return] mode press +Z → +X → +Y', '已上电（增量式编码器）。请先回零：在［回零］方式下按 ＋Z → ＋X → ＋Y'],
  '電源投入。アブソリュート検出器なので、電源を切る前の位置から原点復帰なしで運転できます': ['Power on. With the absolute encoder, you can run from the position before power-off without a reference return', '已上电。绝对式编码器，可从断电前的位置直接运行，无需回零'],

  // ===== 工具表・ワーク =====
  '運転中は工具表を変えられません': ['Cannot change the tool table while running', '运行中不能修改刀具表'],
  'T{0} はすでに登録されています': ['T{0} is already registered', 'T{0} 已登记'],
  '主軸に付いている工具は削除できません': ['Cannot delete the tool in the spindle', '不能删除主轴上的刀具'],
  'マガジンは {0} 本（＋主軸 1 本）までです': ['The magazine holds up to {0} tools (+1 in the spindle)', '刀库最多 {0} 把（＋主轴 1 把）'],
  '運転中はワークを交換できません（RESET してから）': ['Cannot replace the workpiece while running (RESET first)', '运行中不能更换工件（请先 RESET）'],
  'ワークを交換するときは、主軸を上へ逃がしてください（ジョグで +Z、または MDI で G91 G28 Z0.）': ['Move the spindle up before replacing the workpiece (jog +Z, or MDI G91 G28 Z0.)', '更换工件前请将主轴向上退开（点动 +Z，或 MDI 执行 G91 G28 Z0.）'],
  '素材寸法は X 10〜500、Y 10〜300、Z 5〜200 mm、つかみ代は 2〜40 mm で入力してください': ['Enter stock size X 10–500, Y 10–300, Z 5–200 mm and grip 2–40 mm', '毛坯尺寸请输入 X 10〜500、Y 10〜300、Z 5〜200 mm，夹持量 2〜40 mm'],
  '素材が大きいため分解能を {0} mm にしました': ['Resolution set to {0} mm because the stock is large', '毛坯较大，分辨率已设为 {0} mm'],
  '素材を {0}×{1}×{2} mm（つかみ代 {3} mm）にしました': ['Stock set to {0}×{1}×{2} mm (grip {3} mm)', '毛坯已设为 {0}×{1}×{2} mm（夹持量 {3} mm）'],
  'ワークを新品に交換しました': ['Workpiece replaced with a new one', '已更换为新工件'],

  // ===== プログラムの一覧 =====
  '{0} はすでに一覧にあります（番号は {1} のまま）': ['{0} is already in the list (number stays {1})', '{0} 已在列表中（号仍为 {1}）'],
  '運転中はプログラムを切り替えられません（RESET してから）': ['Cannot switch programs while running (RESET first)', '运行中不能切换程序（请先 RESET）'],
  '{0} はすでに一覧にあります。上書きしますか？': ['{0} is already in the list. Overwrite?', '{0} 已在列表中。要覆盖吗？'],
  'O 番号は 1〜9999 で入れてください': ['Enter an O number from 1 to 9999', 'O 号请输入 1〜9999'],
  '{0} はすでに一覧にあります': ['{0} is already in the list', '{0} 已在列表中'],
  '新しいプログラムの O 番号（1〜9999）': ['O number for the new program (1–9999)', '新程序的 O 号（1〜9999）'],
  '{0} を作りました（モード［編集］）': ['Created {0} (mode [Edit])', '已新建 {0}（方式［编辑］）'],
  '{0} をコピーする先の O 番号': ['O number to copy {0} to', '{0} 复制到的 O 号'],
  '{0} にコピーしました': ['Copied to {0}', '已复制到 {0}'],
  '最後の 1 本は削除できません': ['Cannot delete the last program', '不能删除最后 1 个程序'],
  '{0} を削除しますか？（元に戻せません）': ['Delete {0}? (cannot be undone)', '要删除 {0} 吗？（无法恢复）'],
  '{0} を削除しました': ['Deleted {0}', '已删除 {0}'],
  '運転中はプログラムを読み込めません（RESET してから）': ['Cannot load a program while running (RESET first)', '运行中不能载入程序（请先 RESET）'],
  'サンプルを {0} として一覧に入れました: {1}（モードを［編集］にしました）': ['Sample added to the list as {0}: {1} (mode set to [Edit])', '已将示例作为 {0} 加入列表: {1}（方式已设为［编辑］）'],
  '運転中は読み込めません': ['Cannot load while running', '运行中不能载入'],
  'ファイル {0} を {1} として一覧に入れました': ['File {0} added to the list as {1}', '已将文件 {0} 作为 {1} 加入列表'],

  // ===== サンプル名 =====
  '総合加工（正面削り・輪郭・ポケット・穴あけ）': ['Combined machining (facing, contour, pocket, drilling)', '综合加工（端面铣・轮廓・型腔・钻孔）'],
  '工具径補正 G41（外形＋円ポケット）': ['Cutter comp. G41 (outer profile + round pocket)', '刀具半径补偿 G41（外形＋圆形型腔）'],
  'サブプログラム M98（ポケットを 1mm ずつ 5 段）': ['Subprogram M98 (pocket in 5 steps of 1 mm)', '子程序 M98（型腔每次 1mm 共 5 层）'],
  'タップ M8（センタ穴 → 下穴 G83 → G84）': ['Tap M8 (spot → pilot hole G83 → G84)', '攻丝 M8（中心孔 → 底孔 G83 → G84）'],
  'G65 マクロ（ボルト穴円を引数で 2 回）': ['G65 macro (bolt hole circle twice with arguments)', 'G65 宏（用自变量加工 2 次螺栓孔圆）'],
  '矩形ポケット（ランピング＋ジグザグ）': ['Rectangular pocket (ramping + zigzag)', '矩形型腔（斜线下刀＋往复）'],
  '穴あけサイクル（G81 / G83 / G73）': ['Drilling cycles (G81 / G83 / G73)', '钻孔循环（G81 / G83 / G73）'],
  '3D曲面（ボールエンドミル走査線）': ['3D surface (ball end mill raster)', '3D 曲面（球头立铣刀行切）'],
  '文字彫刻「CNC」': ['Engraving "CNC"', '文字雕刻“CNC”'],
  'アラームの例（早送りで干渉）': ['Alarm example (rapid into stock)', '报警示例（快移干涉）'],
  'アラームの例（工具長補正の番号ちがい）': ['Alarm example (wrong tool length offset number)', '报警示例（刀长补偿号错误）'],

  // ===== プログラムのチェック（G コード解析） =====
  'R指定では全円を指令できません（I・J で中心を指令してください）': ['A full circle cannot be commanded with R (command the center with I and J)', '用 R 指定不能指令整圆（请用 I・J 指令圆心）'],
  'PS0020 円弧の半径 R が小さすぎます（始点と終点の距離が直径より大きい）': ['PS0020 Arc radius R is too small (distance between start and end exceeds the diameter)', 'PS0020 圆弧半径 R 过小（起点与终点距离大于直径）'],
  '円弧の中心（I・J・K）または半径 R がありません': ['Missing arc center (I, J, K) or radius R', '缺少圆弧圆心（I・J・K）或半径 R'],
  '円弧の中心が始点と一致しています': ['The arc center coincides with the start point', '圆弧圆心与起点重合'],
  'PS0020 円弧の終点が半径と合いません（始点側 R{0} / 終点側 R{1}）': ['PS0020 Arc end point does not match the radius (start R{0} / end R{1})', 'PS0020 圆弧终点与半径不符（起点侧 R{0} / 终点侧 R{1}）'],
  '] がありません': ['Missing ]', '缺少 ]'],
  ' の後に [ が必要です': [' must be followed by [', ' 后需要 ['],
  '式を読めません: ': ['Cannot read expression: ', '无法解析表达式: '],
  '0 で割りました': ['Division by 0', '除数为 0'],
  '解釈できない文字があります: ': ['Unrecognized characters: ', '有无法解析的字符: '],
  '#{0} は使えない変数番号です': ['#{0} is not a usable variable number', '#{0} 为不可用的变量号'],
  'ブロック数が多すぎます（M99 の無限ループなど）': ['Too many blocks (endless M99 loop, etc.)', '程序段过多（M99 无限循环等）'],
  'プログラム終了（M30）がないまま次のプログラム（O 番号）に来ました': ['Reached the next program (O number) without a program end (M30)', '没有程序结束（M30）就到了下一个程序（O 号）'],
  'サブプログラムに M99 がありません': ['The subprogram has no M99', '子程序中没有 M99'],
  '= がありません': ['Missing =', '缺少 ='],
  'マクロのアラーム': ['Macro alarm', '宏报警'],
  '#{0} には書き込めません': ['Cannot write to #{0}', '不能写入 #{0}'],
  'GOTO の飛び先 N{0} が見つかりません': ['GOTO target N{0} not found', '找不到 GOTO 目标 N{0}'],
  'IF の後は GOTO か THEN です': ['IF must be followed by GOTO or THEN', 'IF 之后应为 GOTO 或 THEN'],
  'WHILE の後に DO 番号がありません': ['WHILE has no DO number', 'WHILE 之后没有 DO 号'],
  'WHILE ... DO{0} に対応する END{1} がありません': ['No END{1} matching WHILE ... DO{0}', '没有与 WHILE ... DO{0} 对应的 END{1}'],
  'END{0} に対応する DO{1} がありません': ['No DO{1} matching END{0}', '没有与 END{0} 对应的 DO{1}'],
  'PS0114 マクロの書き方が正しくありません: ': ['PS0114 Macro format error: ', 'PS0114 宏格式错误: '],
  'アドレス {0} が重複しています': ['Address {0} is duplicated', '地址 {0} 重复'],
  '工具が付いていない状態で切削送りを指令しています': ['Cutting feed commanded with no tool in the spindle', '未装刀状态下指令了切削进给'],
  'PS0011 毎回転送り（G95）で主軸回転数 S が 0 です': ['PS0011 Spindle speed S is 0 in feed per revolution (G95)', 'PS0011 每转进给（G95）下主轴转速 S 为 0'],
  'PS0011 送り速度 F が指令されていません': ['PS0011 Feedrate F not commanded', 'PS0011 未指令进给速度 F'],
  '工具交換できません: T{0} が工具表（マガジン）にありません': ['Cannot change tool: T{0} is not in the tool table (magazine)', '无法换刀：刀具表（刀库）中没有 T{0}'],
  '工具径補正中に工具交換しています（G40 で取り消してください）': ['Tool change during cutter radius compensation (cancel with G40)', '刀具半径补偿中进行了换刀（请用 G40 取消）'],
  '固定サイクルに R点 または Z点 の指令がありません': ['Canned cycle has no R point or Z point', '固定循环缺少 R 点或 Z 点指令'],
  '工具径補正中（G41/G42）は固定サイクルを使えません（G40 で取り消してください）': ['Canned cycles cannot be used during cutter radius compensation (G41/G42) (cancel with G40)', '刀具半径补偿中（G41/G42）不能使用固定循环（请用 G40 取消）'],
  '固定サイクルの Z点 が R点 より上にあります': ['Canned cycle Z point is above the R point', '固定循环的 Z 点高于 R 点'],
  'PS0045 G{0} には切込み量 Q が必要です': ['PS0045 G{0} requires a peck depth Q', 'PS0045 G{0} 需要切深 Q'],
  'G84 タッピングは主軸正転（M03）で指令してください': ['Command G84 tapping with the spindle CW (M03)', 'G84 攻丝请在主轴正转（M03）时指令'],
  'G{0} は G86（送りで切削→主軸停止→早送りで戻る）として扱います': ['G{0} is treated as G86 (feed in → spindle stop → rapid out)', 'G{0} 按 G86（进给切削→主轴停止→快速退回）处理'],
  'PS0010 G{0} は使えない G コードです': ['PS0010 G{0} is not a supported G code', 'PS0010 G{0} 为不可用的 G 代码'],
  'G{0} に H 番号がありません（H{1} のまま）': ['G{0} has no H number (H{1} kept)', 'G{0} 没有 H 号（保持 H{1}）'],
  'PS0030 補正番号 H{0} が範囲外です（0〜99）': ['PS0030 Offset number H{0} out of range (0–99)', 'PS0030 补偿号 H{0} 超出范围（0〜99）'],
  'G43 の H{0} が主軸の工具 T{1} と違います（H{2} の工具長で補正します）': ['G43 H{0} differs from the spindle tool T{1} (compensating with the length of H{2})', 'G43 的 H{0} 与主轴刀具 T{1} 不一致（按 H{2} 的刀长补偿）'],
  'H{0} の工具長補正量が 0 です（補正画面を確認）': ['Tool length offset H{0} is 0 (check the offset screen)', 'H{0} 的刀长补偿量为 0（请检查刀补画面）'],
  'PS0030 補正番号 D{0} が範囲外です（0〜99）': ['PS0030 Offset number D{0} out of range (0–99)', 'PS0030 补偿号 D{0} 超出范围（0〜99）'],
  'G65 に呼び出すプログラム番号 P がありません': ['G65 has no program number P to call', 'G65 缺少调用的程序号 P'],
  'PS0078 プログラム O{0} が見つかりません': ['PS0078 Program O{0} not found', 'PS0078 找不到程序 O{0}'],
  'PS0077 マクロ・サブプログラムの呼び出しが多すぎます（10 重まで）': ['PS0077 Too many nested macro/subprogram calls (up to 10)', 'PS0077 宏・子程序调用嵌套过多（最多 10 重）'],
  'G65 の引数 {0} は使えません': ['G65 argument {0} cannot be used', 'G65 的自变量 {0} 不可用'],
  'T{0} は工具表（マガジン）にありません': ['T{0} is not in the tool table (magazine)', '刀具表（刀库）中没有 T{0}'],
  '主軸回転数 S が指令されていません': ['Spindle speed S not commanded', '未指令主轴转速 S'],
  'M98 に呼び出すプログラム番号 P がありません': ['M98 has no program number P to call', 'M98 缺少调用的程序号 P'],
  'PS0077 サブプログラムの呼び出しが多すぎます（10 重まで）': ['PS0077 Too many nested subprogram calls (up to 10)', 'PS0077 子程序调用嵌套过多（最多 10 重）'],
  'M{0} は未対応のため無視します': ['M{0} is not supported and is ignored', 'M{0} 不支持，已忽略'],
  '工具径補正（G41/G42）は G17（XY 平面）で使ってください': ['Use cutter radius compensation (G41/G42) in G17 (XY plane)', '刀具半径补偿（G41/G42）请在 G17（XY 平面）中使用'],
  'G{0} の D{1} の補正量が 0 です（補正画面を確認）': ['G{0} D{1} offset is 0 (check the offset screen)', 'G{0} 的 D{1} 补偿量为 0（请检查刀补画面）'],
  'G28 に軸の指令がありません': ['G28 has no axis command', 'G28 没有轴指令'],
  '工具径補正中の G28 です。補正を取り消してから使ってください': ['G28 during cutter radius compensation. Cancel compensation first', '刀具半径补偿中使用了 G28。请先取消补偿'],
  'G53 は G90（絶対指令）で使ってください': ['Use G53 with G90 (absolute)', 'G53 请在 G90（绝对指令）下使用'],
  '工具径補正中は G17 以外の円弧を使えません': ['Arcs outside G17 cannot be used during cutter radius compensation', '刀具半径补偿中不能使用 G17 以外的圆弧'],
  'M{0} がサブプログラムの中にあります': ['M{0} is inside a subprogram', 'M{0} 位于子程序中'],
  'メインプログラムの M99 です（先頭に戻る繰り返しはしません。プログラム終了として扱います）': ['M99 in the main program (it does not loop back to the top; treated as program end)', '主程序中的 M99（不返回开头循环，按程序结束处理）'],
  'プログラム終了（M30）がありません': ['No program end (M30)', '没有程序结束（M30）'],
  'PS0034 工具径補正の取消し（G40）のブロックに円弧は使えません': ['PS0034 Arcs cannot be used in the cutter compensation cancel (G40) block', 'PS0034 刀具半径补偿取消（G40）段中不能使用圆弧'],
  'PS0034 工具径補正のスタートアップ（G41/G42 の最初の移動）に円弧は使えません': ['PS0034 Arcs cannot be used in the cutter compensation start-up (first G41/G42 move)', 'PS0034 刀具半径补偿建立（G41/G42 的第一次移动）中不能使用圆弧'],
  'PS0041 工具径補正で干渉（円弧の半径が工具半径より小さい）': ['PS0041 Interference in cutter compensation (arc radius smaller than tool radius)', 'PS0041 刀具半径补偿干涉（圆弧半径小于刀具半径）'],
  'PS0033 工具径補正の交点が求まりません': ['PS0033 No intersection found in cutter compensation', 'PS0033 刀具半径补偿无法求得交点'],
  'PS0041 工具径補正で干渉（補正すると経路が逆向きになり、削り込みます）': ['PS0041 Interference in cutter compensation (the path reverses and would over-cut)', 'PS0041 刀具半径补偿干涉（补偿后路径反向，将会过切）'],
  'PS0041 工具径補正で干渉（円弧が短すぎて補正できません）': ['PS0041 Interference in cutter compensation (arc too short to compensate)', 'PS0041 刀具半径补偿干涉（圆弧过短无法补偿）'],
  // ===== タッチプローブ・G31・G10 =====
  '<b>手動</b>：<code>T20 M6</code> でプローブを付け、ジョグ・ハンドルで面に当てます（触れると軸が止まり、LED が赤）。CNC 画面［ワーク座標］で G5□ の軸のセルを選び、<code>X-3.</code>（球の半径の分）や <code>Z0</code> を入れて［測定］。':
    ['<b>Manual</b>: mount the probe with <code>T20 M6</code> and touch the face with Jog or Handle (the axis stops on contact and the LED turns red). On the CNC [WORK] screen select the axis cell of G5□, enter <code>X-3.</code> (the ball radius) or <code>Z0</code>, then [Measure].',
     '<b>手动</b>：用 <code>T20 M6</code> 装上测头，用点动・手轮碰触工件面（接触后轴停止，LED 变红）。在 CNC 画面［工件坐标］选择 G5□ 的轴单元格，输入 <code>X-3.</code>（球半径）或 <code>Z0</code> 后按［测量］。'],
  '<b>プログラム</b>：測定マクロ <code>G65 P9702 Z0. S1</code>（片面）、<code>P9703</code>（穴）、<code>P9704</code>（ボス）、<code>P9705</code>（外側の角）、<code>P9708</code>（幅の中心：ウェブ・溝）。CNC 画面［プローブ］で種類を選ぶと MDI に入れられます。中身は G31（スキップ）とマクロで書いてあり、一覧の O9701〜O9708 で読めます。':
    ['<b>Program</b>: probing macros <code>G65 P9702 Z0. S1</code> (single surface), <code>P9703</code> (bore), <code>P9704</code> (boss), <code>P9705</code> (outside corner), <code>P9708</code> (width center: web/slot). On the CNC [PROBE] screen, choose a type to put it into MDI. They are written with G31 (skip) and macro statements; read them as O9701–O9708 in the list.',
     '<b>程序</b>：测量宏 <code>G65 P9702 Z0. S1</code>（单面）、<code>P9703</code>（孔）、<code>P9704</code>（凸台）、<code>P9705</code>（外角）、<code>P9708</code>（宽度中心：凸台条・槽）。在 CNC 画面［测头］选择种类即可放入 MDI。宏由 G31（跳跃）和宏语句编写，可在列表的 O9701〜O9708 中查看。'],
  '切削送りの加減速・先読みは省略（早送りだけ台形の加減速）。G51、G66 などは未対応です。カスタムマクロ（G65）は先読みで計算します。G31 の結果は、運転中に実際の素材で確かめ、予測と違えばそこから計算し直します。':
    ['Acceleration and look-ahead for cutting feed are omitted (trapezoidal acceleration for rapid only). G51, G66, etc. are not supported. Custom macros (G65) are evaluated by reading ahead. G31 results are checked against the actual stock during operation, and the program is recomputed from there if they differ from the prediction.',
     '省略切削进给的加减速和预读（仅快移为梯形加减速）。不支持 G51、G66 等。用户宏（G65）通过预读计算。G31 的结果在运行中按实际毛坯确认，与预测不同时从该处重新计算。'],
  'タッチプローブは主軸に付けるだけで有効（実機の電源 ON の M コードは省略）。球は真球で、触れた位置ちょうどで止まります（実機のプリトラベル・行き過ぎは省略）。測定の誤差は格子の細かさで数 µm です。測定マクロ O9701〜O9708 はこのシミュレータ独自のものです。':
    ['The touch probe is active as soon as it is in the spindle (the M code that switches a real probe on is omitted). The ball is a perfect sphere and stops exactly at the contact point (pre-travel and overshoot of a real probe are omitted). Measuring error is a few µm due to the grid size. Probing macros O9701–O9708 are specific to this simulator.',
     '测头装到主轴上即生效（省略实机中开启测头的 M 代码）。测球为理想球体，在接触位置准确停止（省略实机的预行程・过冲）。测量误差因网格精度约为几 µm。测量宏 O9701〜O9708 为本模拟器自有。'],
  '値は機械座標（ゲージラインの位置）です。Z は「工具長 0 の刃先がワーク上面に来る機械座標」。手動で原点を取るとき：表のセルを選び（カーソル）、工具を面に当てた位置で「X0」などを入れて［測定］。プローブの球を側面に当てたときは半径の分を入れる（左の面に当てたら X-3.）。':
    ['Values are machine coordinates (gauge line position). Z is "the machine coordinate where a zero-length tool tip reaches the top of the work". To set the origin manually: select a cell (cursor), touch the face with the tool, enter e.g. "X0" and press [Measure]. When the probe ball touches a side face, enter the radius (X-3. when touching the left face).',
     '数值为机械坐标（刀柄基准线位置）。Z 为“长度为 0 的刀尖到达工件上表面时的机械坐标”。手动设定原点：选择单元格（光标），在刀具碰到工件面的位置输入“X0”等后按［测量］。用测球碰侧面时输入球半径（碰左侧面输入 X-3.）。'],
  '手順：T20 M06 でプローブを付け、ジョグ・ハンドルで測る面の近くへ（側面・穴・ボスは深さまで下げなくてよい種類もあります）→ 種類を選んで［MDI に入れる］→ 扉を閉めて［サイクルスタート］。設定先を選ぶと、面は「面の位置」の値に、穴・ボス・幅・溝は中心が 0 に、角は「角 X=Y」の値になるよう原点を書き換えます。LED は緑＝待機、赤＝接触。':
    ['Steps: mount the probe with T20 M06 and move it near the face with Jog/Handle (some types do not need lowering to depth) → choose a type and [To MDI] → close the door and [Cycle Start]. With a target set, the origin is rewritten so that a face becomes the "Face pos." value, a bore/boss/width/slot center becomes 0, and a corner becomes the "Corner X=Y" value. LED: green = ready, red = contact.',
     '步骤：用 T20 M06 装上测头，用点动・手轮移到被测面附近（有些种类不必下降到测量深度）→ 选择种类后按［放入 MDI］→ 关门后按［循环启动］。选择设定对象后，单面设为“面位置”的值，孔・凸台・宽度・槽的中心设为 0，外角设为“角 X=Y”的值。LED 绿＝待机，红＝接触。'],
  'ワーク座標の設定（P1〜6 ＝ G54〜G59。G91 なら加算）。L10/L11/L12/L13 P R で工具補正（H 形状・H 摩耗・D 形状・D 摩耗）':
    ['Set work offsets (P1–6 = G54–G59; added in G91). L10/L11/L12/L13 P R set tool offsets (H geometry, H wear, D geometry, D wear)',
     '设定工件坐标（P1〜6 ＝ G54〜G59，G91 时为增量）。L10/L11/L12/L13 P R 设定刀补（H 形状・H 磨损・D 形状・D 磨损）'],
  '工具補正（#2001〜 H 摩耗、#2201〜 H 形状、#2401〜 D 摩耗、#2601〜 D 形状。#10001〜#13999 も同じ）':
    ['Tool offsets (#2001– H wear, #2201– H geometry, #2401– D wear, #2601– D geometry; also #10001–#13999)',
     '刀补（#2001〜 H 磨损、#2201〜 H 形状、#2401〜 D 磨损、#2601〜 D 形状。#10001〜#13999 同样）'],
  'マクロはプログラム全体を先読みして計算するので、#5021 などは「その時点の指令位置」です。未対応：G66 モーダル呼び出し、G51 スケーリング、G50.1/G51.1 ミラーイメージ、G41/G42・G16・G68 の G18/G19 平面。数値は小数点の有無にかかわらず mm として扱います。':
    ['Macros are evaluated by reading the whole program ahead, so #5021 etc. give the commanded position at that point. Not supported: G66 modal call, G51 scaling, G50.1/G51.1 mirror image, G41/G42, G16 and G68 in the G18/G19 planes. Numbers are treated as mm with or without a decimal point.',
     '宏通过预读整个程序计算，因此 #5021 等为“该时刻的指令位置”。不支持：G66 模态调用、G51 缩放、G50.1/G51.1 镜像、G18/G19 平面的 G41/G42、G16、G68。数值无论有无小数点均按 mm 处理。'],
  'タッチプローブで原点を取る':
    ['Setting the origin with the touch probe',
     '用测头设定原点'],
  'サンプル「タッチプローブ：…」に、測ってから加工する例、加工した穴を測る例、ワーク寸法を変数（#101〜）にして中心を原点にする例があります。':
    ['The "Touch probe: …" samples show measuring before machining, measuring a machined bore, and setting the center as origin with the work size in variables (#101–).',
     '示例“测头：…”中有先测量再加工、测量已加工孔、以及用变量（#101〜）指定工件尺寸并以中心为原点的例子。'],
  '測定':
    ['Measure',
     '测量'],
  'プローブ':
    ['PROBE',
     '测头'],
  '+入力':
    ['+Input',
     '+输入'],
  '入力':
    ['Input',
     '输入'],
  '接触 機械':
    ['Contact mach.',
     '接触 机械'],
  '上面 Z（真下を測る）':
    ['Top face Z (straight down)',
     '上表面 Z（向正下方测量）'],
  'X 面：左の面（+X 方向へ当てる）':
    ['X face: left face (touch toward +X)',
     'X 面：左侧面（向 +X 方向碰触）'],
  'X 面：右の面（−X 方向へ当てる）':
    ['X face: right face (touch toward −X)',
     'X 面：右侧面（向 −X 方向碰触）'],
  'Y 面：手前の面（+Y 方向へ当てる）':
    ['Y face: front face (touch toward +Y)',
     'Y 面：前侧面（向 +Y 方向碰触）'],
  'Y 面：奥の面（−Y 方向へ当てる）':
    ['Y face: back face (touch toward −Y)',
     'Y 面：后侧面（向 −Y 方向碰触）'],
  '穴の中心と径':
    ['Bore center and dia.',
     '孔的中心和直径'],
  'ボスの中心と径':
    ['Boss center and dia.',
     '凸台的中心和直径'],
  '外側の角（左手前）':
    ['Outside corner (front left)',
     '外角（左前）'],
  '面の位置':
    ['Face pos.',
     '面位置'],
  '深さ Z':
    ['Depth Z',
     '深度 Z'],
  '設定先':
    ['Set to',
     '设定到'],
  '設定しない':
    ['Do not set',
     '不设定'],
  'MDI に入れる':
    ['To MDI',
     '放入 MDI'],
  '測定マクロ O9701〜O9708 を入れ直す':
    ['Reinstall probing macros O9701–O9708',
     '重新装入测量宏 O9701〜O9708'],
  'スキップ（タッチプローブが触れたら止まって次のブロックへ。止まった位置は #5061〜#5063。触れなければ終点まで）':
    ['Skip (stops when the touch probe makes contact and goes to the next block; the stop position is in #5061–#5063; without contact it moves to the end point)',
     '跳跃（测头接触后停止并转到下一程序段。停止位置在 #5061〜#5063。未接触则移动到终点）'],
  'G31 で止まった位置（ワーク座標）':
    ['Position where G31 stopped (work coordinates)',
     'G31 停止的位置（工件坐标）'],
  'ワーク座標 G54〜G59 の X Y Z（#5221 = G54 X、20 番ずつ。書き込むと画面の値も変わる）':
    ['X Y Z of work offsets G54–G59 (#5221 = G54 X, steps of 20; writing also changes the screen values)',
     '工件坐标 G54〜G59 的 X Y Z（#5221 = G54 X，每 20 号一组。写入后画面值也会改变）'],
  '測定マクロ（保護移動・片面・穴・ボス・外側の角・幅の中心）。結果は #130〜#133。S1〜S6 で G54〜G59 を書き換え':
    ['Probing macros (protected move, single surface, bore, boss, outside corner, width center). Results in #130–#133. S1–S6 rewrites G54–G59',
     '测量宏（保护移动・单面・孔・凸台・外角・宽度中心）。结果在 #130〜#133。S1〜S6 改写 G54〜G59'],
  'キー入力（アドレスを省くとカーソルの軸）':
    ['Key input (without an address, the cursor axis is used)',
     '键入（省略地址时为光标所在轴）'],
  '例: X0  Z0  X-3.':
    ['e.g. X0  Z0  X-3.',
     '例: X0  Z0  X-3.'],
  '今の位置がこの値になるように原点を設定（Z は主軸工具の H を引く）':
    ['Set the origin so that the current position becomes this value (Z subtracts H of the spindle tool)',
     '设定原点使当前位置成为该值（Z 减去主轴刀具的 H）'],
  '今の値に足す':
    ['Add to the current value',
     '加到当前值'],
  'この値にする':
    ['Set this value',
     '设为该值'],
  '最後にプローブが触れた位置（機械座標）':
    ['Last position where the probe made contact (machine coordinates)',
     '测头最后接触的位置（机械坐标）'],
  'この測定の G65 のブロックを MDI に入れる（サイクルスタートで実行）':
    ['Put the G65 block for this measurement into MDI (run with Cycle Start)',
     '将此测量的 G65 程序段放入 MDI（按循环启动执行）'],
  'プログラム一覧に O9701〜O9708 を入れ直す':
    ['Reinstall O9701–O9708 in the program list',
     '在程序列表中重新装入 O9701〜O9708'],
  'タッチプローブ':
    ['Touch probe',
     '测头'],
  'SIM タッチプローブを付けたまま主軸を回そうとしました（プローブに M03/M04 は使えません）':
    ['SIM Tried to rotate the spindle with the touch probe mounted (M03/M04 cannot be used with the probe)',
     'SIM 装着测头时试图旋转主轴（测头不能使用 M03/M04）'],
  'ワーク座標 G{0} の {1} を {2} にしました':
    ['Work offset G{0} {1} set to {2}',
     '工件坐标 G{0} 的 {1} 已设为 {2}'],
  'SIM プローブの本体が材料に衝突しました（下げすぎ。スタイラスの長さは {0}mm）':
    ['SIM The probe body collided with the stock (too low; stylus length is {0} mm)',
     'SIM 测头本体与毛坯碰撞（下降过多。测针长度为 {0}mm）'],
  'SIM プローブの本体がバイスの口金に衝突しました':
    ['SIM The probe body collided with the vise jaw',
     'SIM 测头本体与虎钳钳口碰撞'],
  'プローブが接触しました — 軸を止めました（機械座標 X{0} Y{1} Z{2}）':
    ['Probe contact — axis stopped (machine X{0} Y{1} Z{2})',
     '测头接触 — 轴已停止（机械坐标 X{0} Y{1} Z{2}）'],
  'SIM G31 以外の移動でプローブが当たりました（スタイラス破損のおそれ。当てる移動は G31 か測定マクロで）':
    ['SIM The probe made contact in a move other than G31 (stylus may break; touch with G31 or a probing macro)',
     'SIM 在 G31 以外的移动中测头碰到工件（测针可能损坏。碰触请用 G31 或测量宏）'],
  'SIM G31 の結果でプログラムを計算し直せませんでした':
    ['SIM Could not recompute the program with the G31 result',
     'SIM 无法用 G31 的结果重新计算程序'],
  'タッチプローブが付いているので主軸は回せません':
    ['The spindle cannot rotate with the touch probe mounted',
     '装着测头时主轴不能旋转'],
  'キー入力が読めません（例: X0  Z0  X-3.）':
    ['Cannot read the key input (e.g. X0  Z0  X-3.)',
     '无法读取键入（例: X0  Z0  X-3.）'],
  '運転中はワーク座標を変えられません（RESET してから）':
    ['Work offsets cannot be changed during operation (RESET first)',
     '运行中不能更改工件坐标（请先 RESET）'],
  '主軸の工具 T{0} の H{1} が 0 です（工具長を入れてから測定）':
    ['H{1} of spindle tool T{0} is 0 (enter the tool length before measuring)',
     '主轴刀具 T{0} 的 H{1} 为 0（请先输入刀长再测量）'],
  'G{0} {1}: {2} → {3}（{4}）':
    ['G{0} {1}: {2} → {3} ({4})',
     'G{0} {1}: {2} → {3}（{4}）'],
  ' 今の位置がワーク座標 {0}{1} になりました':
    [' The current position is now work {0}{1}',
     ' 当前位置现为工件坐标 {0}{1}'],
  'T{0} タッチプローブ　球 φ{1}（D{2} = {3}）　{4}':
    ['T{0} Touch probe  ball φ{1} (D{2} = {3})  {4}',
     'T{0} 测头　测球 φ{1}（D{2} = {3}）　{4}'],
  '接触中':
    ['contact',
     '接触中'],
  '待機':
    ['ready',
     '待机'],
  '主軸にプローブがありません（T{0} M06 で付けます）':
    ['No probe in the spindle (mount it with T{0} M06)',
     '主轴上没有测头（用 T{0} M06 装上）'],
  '工具表にタッチプローブがありません（工具表で種類を「タッチプローブ」に）':
    ['No touch probe in the tool table (set a tool type to "Touch probe")',
     '刀具表中没有测头（在刀具表中将种类设为“测头”）'],
  '結果 #130 {0}  #131 {1}\n     #132 {2}  #133 {3}':
    ['Result #130 {0}  #131 {1}\n       #132 {2}  #133 {3}',
     '结果 #130 {0}  #131 {1}\n     #132 {2}  #133 {3}'],
  '穴径 D':
    ['Bore dia. D',
     '孔径 D'],
  'ボス径 D':
    ['Boss dia. D',
     '凸台径 D'],
  '角 X=Y':
    ['Corner X=Y',
     '角 X=Y'],
  '先に T{0} M06 でプローブを主軸に付けて、測る所の近くへ動かしてください':
    ['First mount the probe with T{0} M06 and move it near the place to measure',
     '请先用 T{0} M06 将测头装到主轴上，并移到被测位置附近'],
  '工具表にタッチプローブがありません':
    ['No touch probe in the tool table',
     '刀具表中没有测头'],
  '運転中は入れられません（RESET してから）':
    ['Cannot insert during operation (RESET first)',
     '运行中不能放入（请先 RESET）'],
  'MDI に入れました: {0}　（扉を閉めて［サイクルスタート］）':
    ['Put into MDI: {0}  (close the door and [Cycle Start])',
     '已放入 MDI: {0}　（关门后按［循环启动］）'],
  'プログラム一覧の O9701〜O9708 を、元の測定マクロで上書きします。よろしいですか？':
    ['Overwrite O9701–O9708 in the program list with the original probing macros?',
     '用原始测量宏覆盖程序列表中的 O9701〜O9708，可以吗？'],
  '測定マクロ O9701〜O9708 を入れ直しました':
    ['Reinstalled probing macros O9701–O9708',
     '已重新装入测量宏 O9701〜O9708'],
  '測定（タッチプローブ）':
    ['Probe (touch probe)',
     '测量（测头）'],
  'G31 の測定結果しだいで「MC{0} {1}」になります（ここから先は運転時に実際の素材で計算）':
    ['Depending on the G31 result this may become "MC{0} {1}" (from here on it is computed with the actual stock during operation)',
     '根据 G31 的测量结果可能出现“MC{0} {1}”（此后在运行时按实际毛坯计算）'],
  'PS0032 G10 L2 の P は 1〜6（G54〜G59）です':
    ['PS0032 P of G10 L2 must be 1–6 (G54–G59)',
     'PS0032 G10 L2 的 P 为 1〜6（G54〜G59）'],
  'PS0032 G10 L{0} の P は 1〜99 です':
    ['PS0032 P of G10 L{0} must be 1–99',
     'PS0032 G10 L{0} 的 P 为 1〜99'],
  'G10 L{0} に補正量 R がありません':
    ['G10 L{0} has no offset value R',
     'G10 L{0} 没有补偿量 R'],
  'G10 の工具補正はこの画面では使えません':
    ['G10 tool offsets cannot be used here',
     '此处不能使用 G10 刀补'],
  'PS0032 G10 の L{0} は未対応です（L2、L10〜L13 が使えます）':
    ['PS0032 G10 L{0} is not supported (L2 and L10–L13 can be used)',
     'PS0032 不支持 G10 的 L{0}（可用 L2、L10〜L13）'],
  'PS0035 工具径補正中（G41/G42）は G31 を使えません':
    ['PS0035 G31 cannot be used during cutter compensation (G41/G42)',
     'PS0035 刀具半径补偿中（G41/G42）不能使用 G31'],
  'G31 に移動の指令がありません':
    ['G31 has no axis command',
     'G31 没有移动指令'],
  'G31：主軸の工具がタッチプローブではありません（スキップ信号が入らず終点まで動きます）':
    ['G31: the spindle tool is not a touch probe (no skip signal; it moves to the end point)',
     'G31：主轴刀具不是测头（没有跳跃信号，将移动到终点）'],
  'タッチプローブ：G54 を測ってから加工（上面＋左手前の角）':
    ['Touch probe: measure G54, then machine (top + front-left corner)',
     '测头：测量 G54 后加工（上表面＋左前角）'],
  'タッチプローブ：加工した穴の中心と径を測る（機内計測）':
    ['Touch probe: measure center and dia. of a machined bore (in-process)',
     '测头：测量已加工孔的中心和直径（机内测量）'],
  'X 幅の中心（ウェブ：外側の 2 面）': ['X width center (web: 2 outer faces)', 'X 宽度中心（凸台条：外侧 2 面）'],
  'Y 幅の中心（ウェブ：外側の 2 面）': ['Y width center (web: 2 outer faces)', 'Y 宽度中心（凸台条：外侧 2 面）'],
  'X 溝の中心（内側の 2 面）': ['X slot center (2 inner faces)', 'X 槽中心（内侧 2 面）'],
  'Y 溝の中心（内側の 2 面）': ['Y slot center (2 inner faces)', 'Y 槽中心（内侧 2 面）'],
  '幅 W': ['Width W', '宽度 W'],
  '径・幅は 0 より大きい値を入れてください': ['Enter a diameter/width greater than 0', '直径・宽度请输入大于 0 的值'],
  'タッチプローブ：ワーク寸法を変数で（中心・上面を G55 に写す、幅を確認）': ['Touch probe: work size in variables (copy center/top to G55, check widths)', '测头：用变量指定工件尺寸（将中心・上表面写入 G55，确认宽度）'],
  // ===== プローブ画面（ボタン測定・測定プログラム）・状態の保存 =====
  'タッチプローブで原点を取る・測る':
    ['Setting the origin and measuring with the touch probe',
     '用测头设定原点・测量'],
  'やり方は 4 通りあります。A はボタンだけで試せます。実機と同じ練習は B（測定プログラムを走らせる）です。':
    ['There are 4 ways. A can be tried with buttons only. B (running a measuring program) is the same practice as on a real machine.',
     '共有 4 种方法。A 只需按钮即可尝试。与实机相同的练习是 B（运行测量程序）。'],
  '<b>A. ［プローブ］画面のボタンで測る</b>':
    ['<b>A. Measure with the buttons on the [PROBE] screen</b>',
     '<b>A. 用［测头］画面的按钮测量</b>'],
  'CNC 画面の下の［プローブ］を押し、［プローブを付ける］（扉は閉めておく。T20 M06 が動きます）。':
    ['Press [PROBE] under the CNC screen, then [Mount probe] (keep the door closed; T20 M06 runs).',
     '按 CNC 画面下方的［测头］，再按［装上测头］（门要关好。会执行 T20 M06）。'],
  '<b>1 測るもの</b>を選ぶと、図と説明が出ます（上面・左右前後の面・外側の角・穴・ボス・幅・溝）。':
    ['Choose <b>1 What to measure</b> to see a figure and explanation (top, left/right/front/back faces, outside corner, bore, boss, width, slot).',
     '选择<b>1 测量对象</b>后会显示图和说明（上表面・左右前后面・外角・孔・凸台・宽度・槽）。'],
  '<b>2 近づけ方</b>：「自動」は素材の寸法と今のワーク座標から近くまで動いてから測ります（ワーク座標がだいたい合っていればよい）。「今の位置から」は、ジョグ・ハンドルで先に測る所の近くへ置いておきます（実機と同じやり方）。':
    ['<b>2 Approach</b>: "Auto" moves near the place using the stock size and the current work offset, then measures (the work offset only needs to be roughly right). "From current position": first place the probe near the place with Jog/Handle (same as a real machine).',
     '<b>2 接近方式</b>：“自动”根据毛坯尺寸和当前工件坐标移到附近后测量（工件坐标大致正确即可）。“从当前位置”需先用点动・手轮把测头放到被测处附近（与实机相同）。'],
  '<b>3 値</b>：面の予定の位置（ふつう 0、右の面なら素材の幅）、穴やボスの径、溝や幅の寸法、側面を測る深さ Z。<b>設定先</b>を選ぶと、測った面がその値に、穴・ボス・幅・溝は中心が 0 になるよう原点を書き換えます。':
    ['<b>3 Values</b>: the expected face position (usually 0; the stock width for the right face), bore/boss diameter, slot/width size, depth Z for side faces. With a <b>Set to</b> target, the origin is rewritten so the measured face becomes that value, and bore/boss/width/slot centers become 0.',
     '<b>3 数值</b>：面的预定位置（通常为 0，右侧面为毛坯宽度）、孔或凸台的直径、槽或宽度尺寸、测量侧面的深度 Z。选择<b>设定到</b>后，原点会改写为测得面等于该值，孔・凸台・宽度・槽的中心为 0。'],
  '［測定開始］で動きます。結果は画面の下に「面の位置」「中心」「径」「幅」と予定との差で出ます。［MDI に入れる］なら、中身（G65 の行）を見てから自分でサイクルスタートできます。':
    ['[Start measuring] runs it. The result appears below as "face position", "center", "dia.", "width" and the difference from the expected value. With [To MDI] you can check the content (G65 lines) and press Cycle Start yourself.',
     '按［开始测量］即运行。结果在画面下方以“面位置”“中心”“直径”“宽度”及与预定值之差显示。用［放入 MDI］可以先查看内容（G65 行）再自己按循环启动。'],
  '<b>B. 実機と同じ「測定プログラム」を走らせる</b>（現場でいちばん多いやり方）':
    ['<b>B. Run a "measuring program" just like on a real machine</b> (the most common way in the shop)',
     '<b>B. 像实机一样运行“测量程序”</b>（现场最常用的方法）'],
  '<b>段取り</b>：ワークをバイスに付け、ワーク座標（G54）に<b>だいたいの値</b>を入れておく（図面の寸法から、または C の手当てで）。プローブはその近くへ自動で動くので、数 mm ずれていてかまいません。':
    ['<b>Setup</b>: clamp the work in the vise and enter <b>rough values</b> in the work offset (G54) (from the drawing, or by touching by hand as in C). The probe moves near it automatically, so a few mm off is fine.',
     '<b>准备</b>：把工件装到虎钳上，在工件坐标（G54）中输入<b>大致的值</b>（按图纸尺寸，或用 C 的手动碰触）。测头会自动移到附近，偏差几 mm 也没关系。'],
  '<b>測定プログラムを作る</b>：［プローブ］画面で測るものと値を選び［プログラムにする］→ 一覧に O1200 番台ができます。実機の測定プログラムと同じく、頭で<b>マクロ変数</b>に値を書き、下はその変数だけで動きます：#101・#102＝近づく位置、#103＝保護移動で下ろす Z、#104＝測る深さ、#105〜＝予定の値（原点にする値）や径・幅、#109＝設定先（1＝G54、#0＝設定しない）。測った結果は #120〜 に残ります。ワークが変わったら頭の変数だけ書き換えます。自分で書いても、サンプル「タッチプローブ：…」を読んでもかまいません。':
    ['<b>Make the measuring program</b>: on the [PROBE] screen choose what to measure and the values, then [Make program] → an O1200-series program appears in the list. As in real measuring programs, values are written to <b>macro variables</b> at the top and the rest uses only those variables: #101/#102 = approach position, #103 = Z to lower with protected move, #104 = measuring depth, #105– = expected values (values for the origin) or dia./width, #109 = set target (1 = G54, #0 = do not set). Results remain in #120–. When the work changes, rewrite only the variables at the top. You can also write it yourself or load a "Touch probe: …" sample.',
     '<b>编写测量程序</b>：在［测头］画面选择测量对象和数值后按［生成程序］→ 列表中生成 O1200 号段的程序。与实机的测量程序一样，开头把数值写入<b>宏变量</b>，下面只用这些变量运行：#101・#102＝接近位置，#103＝保护移动下降到的 Z，#104＝测量深度，#105〜＝预定值（设为原点的值）或直径・宽度，#109＝设定对象（1＝G54，#0＝不设定）。测量结果保留在 #120〜。工件变化时只需改开头的变量。也可以自己编写，或载入示例“测头：…”。'],
  '<b>走らせる</b>：モード［メモリ］→ 扉を閉める →［サイクルスタート］。はじめは［シングルブロック］を ON にして 1 行ずつ確かめると、どこで何をしているか分かります（マクロの中は O9701〜O9708 の行が光ります）。':
    ['<b>Run it</b>: mode [Memory] → close the door → [Cycle Start]. At first turn [Single Block] ON and go line by line to see what happens where (inside the macros, lines of O9701–O9708 are highlighted).',
     '<b>运行</b>：模式［自动］→ 关门 →［循环启动］。开始时打开［单段］逐行确认，就能看清每处在做什么（宏内部会高亮 O9701〜O9708 的行）。'],
  '<b>結果を見る</b>：［プローブ］画面の結果、［ワーク座標］画面（設定先を選んだら G54 が書き換わっている）、メッセージ欄。':
    ['<b>Check the result</b>: the result on the [PROBE] screen, the [WORK] screen (G54 is rewritten if a target was set), and the message area.',
     '<b>查看结果</b>：［测头］画面的结果、［工件坐标］画面（选了设定对象时 G54 已被改写）、消息栏。'],
  '<b>加工する</b>：続けて加工プログラムを走らせます。慣れたら、測定の行を加工プログラムの頭に入れて、1 本で「測ってから削る」にします（サンプル O1100 の形）。':
    ['<b>Machine</b>: then run the machining program. Once used to it, put the measuring lines at the head of the machining program to "measure, then cut" in one program (like sample O1100).',
     '<b>加工</b>：接着运行加工程序。熟练后把测量的行放到加工程序开头，一个程序完成“先测量再切削”（示例 O1100 的形式）。'],
  '<b>C. 手で当てて原点を入れる</b>：ジョグ・ハンドルで面に当てます（触れると軸が止まり、LED が赤）。CNC 画面［ワーク座標］で G5□ の軸のセルを選び、<code>X-3.</code>（左の面に球を当てたとき、球の半径の分）や <code>Z0</code> を入れて［測定］。':
    ['<b>C. Touch by hand and enter the origin</b>: touch the face with Jog/Handle (the axis stops on contact and the LED turns red). On the CNC [WORK] screen select the axis cell of G5□, enter <code>X-3.</code> (the ball radius when the ball touches the left face) or <code>Z0</code>, then [Measure].',
     '<b>C. 手动碰触后输入原点</b>：用点动・手轮碰触工件面（接触后轴停止，LED 变红）。在 CNC 画面［工件坐标］选择 G5□ 的轴单元格，输入 <code>X-3.</code>（测球碰左侧面时为球半径）或 <code>Z0</code> 后按［测量］。'],
  '<b>D. 自分のプログラムに書く</b>：プローブを付けて G43 H で工具長補正をしてから、測定マクロを G65 で呼びます。':
    ['<b>D. Write it in your own program</b>: mount the probe, apply tool length compensation with G43 H, then call a probing macro with G65.',
     '<b>D. 写进自己的程序</b>：装上测头，用 G43 H 进行刀长补偿后，用 G65 调用测量宏。'],
  '状態の保存・読み込み・初期化':
    ['Saving, loading and initializing the state',
     '状态的保存・读取・初始化'],
  '工具表・補正・ワーク座標・プログラム一覧・マクロ変数・機械の位置と主軸の工具・設定は、ブラウザに自動で保存されています。上の［状態 保存］で 1 つのファイル（.json）にダウンロードし、［読込］でそのファイルから戻せます（別の PC やブラウザへ持っていくときにも）。削ったワークの形は入りません（読み込むと新品）。［初期化］は機械の位置・ワーク・ワーク座標・工具補正・マクロ変数・加工数を最初の状態に戻します。プログラムと工具表は消えません。':
    ['The tool table, offsets, work offsets, program list, macro variables, machine position and spindle tool, and settings are saved in the browser automatically. [State Save] at the top downloads them as one file (.json), and [Load] restores from that file (also for moving to another PC or browser). The shape of the machined work is not included (it is new after loading). [Init] returns the machine position, work, work offsets, tool offsets, macro variables and part count to the initial state. Programs and the tool table are kept.',
     '刀具表・补偿・工件坐标・程序列表・宏变量・机械位置和主轴刀具・设置会自动保存在浏览器中。用上方的［状态 保存］可下载为一个文件（.json），用［读取］可从该文件恢复（也可用于换到别的电脑或浏览器）。不包含已切削工件的形状（读取后为新工件）。［初始化］会把机械位置・工件・工件坐标・刀补・宏变量・加工数恢复到初始状态。程序和刀具表不会被删除。'],
  '状態':
    ['State',
     '状态'],
  '読込':
    ['Load',
     '读取'],
  '初期化':
    ['Init',
     '初始化'],
  'プローブを付ける':
    ['Mount probe',
     '装上测头'],
  'Z を上へ':
    ['Z up',
     'Z 向上'],
  '測るもの':
    ['What to measure',
     '测量对象'],
  '近づけ方':
    ['Approach',
     '接近方式'],
  '自動（素材の寸法から）':
    ['Auto (from stock size)',
     '自动（按毛坯尺寸）'],
  '今の位置から':
    ['From current position',
     '从当前位置'],
  '中心 X':
    ['Center X',
     '中心 X'],
  '中心 Y':
    ['Center Y',
     '中心 Y'],
  '測定開始':
    ['Start measuring',
     '开始测量'],
  'プログラムにする':
    ['Make program',
     '生成程序'],
  '接触位置・測定マクロ':
    ['Contact position / probing macros',
     '接触位置・测量宏'],
  'T20 M6\nG54 G90 G0 X50. Y40.\nG43 H20 Z30.\nG65 P9701 Z5.            (保護移動：途中で当たれば止まる)\nG65 P9702 Z0. S1         (上面を測って G54 の Z を合わせる)\nG65 P9705 X0. Y0. Z-5. S1 (左手前の角 → G54 の X Y)\nG65 P9703 D30. Z-5.      (穴の径と中心を測るだけ)':
    ['T20 M6\nG54 G90 G0 X50. Y40.\nG43 H20 Z30.\nG65 P9701 Z5.            (protected move: stops if it touches on the way)\nG65 P9702 Z0. S1         (measure the top and set G54 Z)\nG65 P9705 X0. Y0. Z-5. S1 (front-left corner -> G54 X Y)\nG65 P9703 D30. Z-5.      (only measure bore dia. and center)',
     'T20 M6\nG54 G90 G0 X50. Y40.\nG43 H20 Z30.\nG65 P9701 Z5.            (保护移动：途中碰到则停止)\nG65 P9702 Z0. S1         (测量上表面并设定 G54 的 Z)\nG65 P9705 X0. Y0. Z-5. S1 (左前角 → G54 的 X Y)\nG65 P9703 D30. Z-5.      (只测量孔径和中心)'],
  '片面。X・Y・Z のどれか 1 つに面の予定位置。プローブは面の近く（10mm 以内）に置いて呼ぶ':
    ['Single surface. Expected face position in one of X/Y/Z. Call with the probe near the face (within 10 mm)',
     '单面。在 X・Y・Z 之一指定面的预定位置。测头放在面附近（10mm 以内）再调用'],
  '穴 / ボス。D＝径、Z＝測る深さ、X Y＝中心の予定（S を付けると中心がこの値になる）':
    ['Bore / boss. D = dia., Z = measuring depth, X Y = expected center (with S, the center becomes this value)',
     '孔 / 凸台。D＝直径，Z＝测量深度，X Y＝预定中心（加 S 时中心设为该值）'],
  '外側の角。角の近くの上（材料の上）に置いて呼ぶ。X Y＝角の予定、Z＝深さ':
    ['Outside corner. Call with the probe above the material near the corner. X Y = expected corner, Z = depth',
     '外角。测头放在角附近的材料上方再调用。X Y＝预定角位置，Z＝深度'],
  '幅の中心。X か Y に幅、Z＝深さ、I1 で溝、C＝中心の予定':
    ['Width center. Width in X or Y, Z = depth, I1 for a slot, C = expected center',
     '宽度中心。X 或 Y 指定宽度，Z＝深度，I1 为槽，C＝预定中心'],
  '共通':
    ['Common',
     '通用'],
  'S1〜S6 ＝ G54〜G59 を書き換え、Q＝いき過ぎ量。結果 #130〜#133。中身は一覧の O9701〜O9708 で読めます':
    ['S1–S6 = rewrite G54–G59, Q = overtravel. Results in #130–#133. Read the content as O9701–O9708 in the list',
     'S1〜S6 ＝ 改写 G54〜G59，Q＝超程量。结果在 #130〜#133。内容可在列表的 O9701〜O9708 中查看'],
  'NC プログラムのファイル（.nc など）を読み込んで一覧に入れる':
    ['Load an NC program file (.nc etc.) into the list',
     '读取 NC 程序文件（.nc 等）加入列表'],
  '左の欄のプログラムを .nc ファイルとしてダウンロード':
    ['Download the program in the left pane as an .nc file',
     '将左栏程序下载为 .nc 文件'],
  '工具表・補正・ワーク座標・プログラム一覧・機械の位置・設定をまとめて 1 つのファイル（.json）にダウンロード':
    ['Download the tool table, offsets, work offsets, program list, machine position and settings together as one file (.json)',
     '将刀具表・补偿・工件坐标・程序列表・机械位置・设置一起下载为一个文件（.json）'],
  '保存した状態のファイル（.json）を読み込んで、その状態から始める':
    ['Load a saved state file (.json) and start from that state',
     '读取保存的状态文件（.json），从该状态开始'],
  '機械の位置・ワーク・ワーク座標・補正などを初期の状態に戻す（プログラムと工具表はそのまま）':
    ['Return the machine position, work, work offsets, tool offsets etc. to the initial state (programs and the tool table are kept)',
     '把机械位置・工件・工件坐标・补偿等恢复为初始状态（程序和刀具表保持不变）'],
  'Z を上げてからタッチプローブに交換（T□ M06 を MDI で実行。扉は閉めておく）':
    ['Raise Z, then change to the touch probe (runs T□ M06 in MDI; keep the door closed)',
     '抬起 Z 后换成测头（在 MDI 执行 T□ M06。门要关好）'],
  'G91 G28 Z0. で Z を上へ逃がす':
    ['Retract Z with G91 G28 Z0.',
     '用 G91 G28 Z0. 将 Z 向上退回'],
  'タッチプローブの使い方':
    ['How to use the touch probe',
     '测头的使用方法'],
  '測定のプログラムを MDI に入れて、そのままサイクルスタート':
    ['Put the measuring program into MDI and start the cycle right away',
     '把测量程序放入 MDI 并直接循环启动'],
  '測定のプログラムを MDI に入れるだけ（中身を見てから自分でサイクルスタート）':
    ['Only put the measuring program into MDI (check it, then press Cycle Start yourself)',
     '只把测量程序放入 MDI（查看内容后自己按循环启动）'],
  'この測定を、実機と同じ測定プログラム（プローブ交換〜M30）として一覧に作る。メモリ運転で走らせる':
    ['Create this measurement in the list as a measuring program like on a real machine (probe change to M30). Run it in Memory mode',
     '把此测量生成为与实机相同的测量程序（换测头〜M30）加入列表。用自动运行执行'],
  '面の位置 Z':
    ['Face pos. Z',
     '面位置 Z'],
  '上面を<b>真下へ</b>当てて、Z の高さを測ります。':
    ['Touches the top <b>straight down</b> to measure the Z height.',
     '向<b>正下方</b>碰触上表面，测量 Z 高度。'],
  '測る所の<b>真上</b>、上面から 5〜10mm 上に置きます。':
    ['Place it <b>directly above</b> the point, 5–10 mm above the top.',
     '放在测量点的<b>正上方</b>，距上表面 5〜10mm。'],
  '面の位置＝上面の予定の Z（ふつう 0）':
    ['Face pos. = expected Z of the top (usually 0)',
     '面位置＝上表面的预定 Z（通常为 0）'],
  '面の位置 X':
    ['Face pos. X',
     '面位置 X'],
  '<b>左の面</b>へ +X 方向に当てます。':
    ['Touches the <b>left face</b> in +X.',
     '向 +X 方向碰触<b>左侧面</b>。'],
  '左の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。':
    ['Place it 5–10 mm from the left face, <b>lowered to the measuring depth</b>.',
     '离左侧面 5〜10mm，<b>下降到测量深度</b>后放置。'],
  '面の位置＝左の面の予定の X（ふつう 0）':
    ['Face pos. = expected X of the left face (usually 0)',
     '面位置＝左侧面的预定 X（通常为 0）'],
  '<b>右の面</b>へ −X 方向に当てます。':
    ['Touches the <b>right face</b> in −X.',
     '向 −X 方向碰触<b>右侧面</b>。'],
  '右の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。':
    ['Place it 5–10 mm from the right face, <b>lowered to the measuring depth</b>.',
     '离右侧面 5〜10mm，<b>下降到测量深度</b>后放置。'],
  '面の位置＝右の面の予定の X（ふつう素材の幅）':
    ['Face pos. = expected X of the right face (usually the stock width)',
     '面位置＝右侧面的预定 X（通常为毛坯宽度）'],
  '面の位置 Y':
    ['Face pos. Y',
     '面位置 Y'],
  '<b>手前の面</b>へ +Y 方向に当てます。':
    ['Touches the <b>front face</b> in +Y.',
     '向 +Y 方向碰触<b>前侧面</b>。'],
  '手前の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。':
    ['Place it 5–10 mm from the front face, <b>lowered to the measuring depth</b>.',
     '离前侧面 5〜10mm，<b>下降到测量深度</b>后放置。'],
  '面の位置＝手前の面の予定の Y（ふつう 0）':
    ['Face pos. = expected Y of the front face (usually 0)',
     '面位置＝前侧面的预定 Y（通常为 0）'],
  '<b>奥の面</b>へ −Y 方向に当てます。':
    ['Touches the <b>back face</b> in −Y.',
     '向 −Y 方向碰触<b>后侧面</b>。'],
  '奥の面から 5〜10mm 離し、<b>測る深さまで下げて</b>置きます。':
    ['Place it 5–10 mm from the back face, <b>lowered to the measuring depth</b>.',
     '离后侧面 5〜10mm，<b>下降到测量深度</b>后放置。'],
  '面の位置＝奥の面の予定の Y（ふつう素材の奥行）':
    ['Face pos. = expected Y of the back face (usually the stock depth)',
     '面位置＝后侧面的预定 Y（通常为毛坯深度）'],
  '左の面と手前の面を測り、<b>左手前の角</b>の X・Y を出します。':
    ['Measures the left and front faces to get X/Y of the <b>front-left corner</b>.',
     '测量左侧面和前侧面，求出<b>左前角</b>的 X・Y。'],
  '角から 5〜10mm 内側の<b>材料の上</b>（上面より上）に置きます。':
    ['Place it <b>above the material</b> (above the top), 5–10 mm inside the corner.',
     '放在角内侧 5〜10mm 的<b>材料上方</b>（高于上表面）。'],
  '角＝角の予定の X・Y（ふつう 0）':
    ['Corner = expected X/Y of the corner (usually 0)',
     '角＝角的预定 X・Y（通常为 0）'],
  '穴の内側を 4 方向から当てて、<b>中心と径</b>を出します。':
    ['Touches the inside of the bore from 4 directions to get the <b>center and diameter</b>.',
     '从 4 个方向碰触孔的内侧，求出<b>中心和直径</b>。'],
  '穴の<b>中心の真上</b>に置きます（深さ Z まで自分で下がります）。':
    ['Place it <b>directly above the center</b> of the bore (it lowers to depth Z by itself).',
     '放在孔<b>中心的正上方</b>（会自己下降到深度 Z）。'],
  '穴径＝予定の径、深さ Z＝測る高さ':
    ['Bore dia. = expected dia., depth Z = measuring height',
     '孔径＝预定直径，深度 Z＝测量高度'],
  'ボスの外側を 4 方向から当てて、<b>中心と径</b>を出します。':
    ['Touches the outside of the boss from 4 directions to get the <b>center and diameter</b>.',
     '从 4 个方向碰触凸台外侧，求出<b>中心和直径</b>。'],
  'ボスの<b>中心の真上</b>、ボスより高い所に置きます。':
    ['Place it <b>directly above the center</b> of the boss, higher than the boss.',
     '放在凸台<b>中心的正上方</b>，高于凸台。'],
  'ボス径＝予定の径、深さ Z＝測る高さ':
    ['Boss dia. = expected dia., depth Z = measuring height',
     '凸台径＝预定直径，深度 Z＝测量高度'],
  '左右の 2 面を外側から当てて、X の<b>幅と中心</b>を出します。':
    ['Touches the left and right faces from outside to get the X <b>width and center</b>.',
     '从外侧碰触左右 2 面，求出 X 的<b>宽度和中心</b>。'],
  '幅の<b>中心の真上</b>、材料より高い所に置きます。':
    ['Place it <b>directly above the center</b> of the width, higher than the material.',
     '放在宽度<b>中心的正上方</b>，高于材料。'],
  '幅＝予定の X 幅、深さ Z＝測る高さ':
    ['Width = expected X width, depth Z = measuring height',
     '宽度＝预定 X 宽度，深度 Z＝测量高度'],
  '手前と奥の 2 面を外側から当てて、Y の<b>幅と中心</b>を出します。':
    ['Touches the front and back faces from outside to get the Y <b>width and center</b>.',
     '从外侧碰触前后 2 面，求出 Y 的<b>宽度和中心</b>。'],
  '幅＝予定の Y 幅、深さ Z＝測る高さ':
    ['Width = expected Y width, depth Z = measuring height',
     '宽度＝预定 Y 宽度，深度 Z＝测量高度'],
  '溝の左右の内側を当てて、X の<b>幅と中心</b>を出します。':
    ['Touches the left and right insides of the slot to get the X <b>width and center</b>.',
     '碰触槽的左右内侧，求出 X 的<b>宽度和中心</b>。'],
  '溝の<b>中心の真上</b>に置きます（深さ Z まで自分で下がります）。':
    ['Place it <b>directly above the center</b> of the slot (it lowers to depth Z by itself).',
     '放在槽<b>中心的正上方</b>（会自己下降到深度 Z）。'],
  '幅＝予定の溝幅、深さ Z＝測る高さ':
    ['Width = expected slot width, depth Z = measuring height',
     '宽度＝预定槽宽，深度 Z＝测量高度'],
  '溝の手前と奥の内側を当てて、Y の<b>幅と中心</b>を出します。':
    ['Touches the front and back insides of the slot to get the Y <b>width and center</b>.',
     '碰触槽的前后内侧，求出 Y 的<b>宽度和中心</b>。'],
  '上から見た図':
    ['Top view',
     '俯视图'],
  '横から見た図':
    ['Side view',
     '侧视图'],
  '<b>自動</b>：素材 {0}×{1} と今の {2}（左手前・上面が原点のつもり）から、近くまで動いてから測ります。':
    ['<b>Auto</b>: moves near the place using stock {0}×{1} and the current {2} (assuming the front-left top is the origin), then measures.',
     '<b>自动</b>：根据毛坯 {0}×{1} 和当前 {2}（假定左前上表面为原点）移到附近后测量。'],
  '中心 X・Y に、だいたいの中心の位置を入れます。':
    ['Enter the rough center position in Center X/Y.',
     '在中心 X・Y 中输入大致的中心位置。'],
  '<b>今の位置から</b>：':
    ['<b>From current position</b>: ',
     '<b>从当前位置</b>：'],
  '、深さ Z＝側面を当てる高さ（上面が 0 なら −5 など）':
    ['; depth Z = height to touch the side (e.g. −5 if the top is 0)',
     '，深度 Z＝碰触侧面的高度（上表面为 0 时如 −5）'],
  '主軸にプローブがありません（［プローブを付ける］）':
    ['No probe in the spindle ([Mount probe])',
     '主轴上没有测头（［装上测头］）'],
  '測定が止まりました（アラーム）。原因を直して［RESET］':
    ['Measurement stopped (alarm). Fix the cause and press [RESET]',
     '测量已停止（报警）。排除原因后按［RESET］'],
  '測定中…':
    ['Measuring…',
     '测量中…'],
  '面の位置 {0} = {1}（予定との差 {2}）':
    ['Face pos. {0} = {1} (diff. from expected {2})',
     '面位置 {0} = {1}（与预定之差 {2}）'],
  '角 X = {0}　Y = {1}':
    ['Corner X = {0}  Y = {1}',
     '角 X = {0}　Y = {1}'],
  '中心 X = {0}　Y = {1}\n径 = {2}（予定との差 {3}）':
    ['Center X = {0}  Y = {1}\nDia. = {2} (diff. from expected {3})',
     '中心 X = {0}　Y = {1}\n直径 = {2}（与预定之差 {3}）'],
  '中心 {0} = {1}\n幅 = {2}（予定との差 {3}）':
    ['Center {0} = {1}\nWidth = {2} (diff. from expected {3})',
     '中心 {0} = {1}\n宽度 = {2}（与预定之差 {3}）'],
  '→ G{0} の原点を書き換えました（［ワーク座標］で確認）':
    ['→ G{0} origin rewritten (check on [WORK])',
     '→ 已改写 G{0} 的原点（在［工件坐标］确认）'],
  '測定結果（測ったときのワーク座標）':
    ['Result (work coordinates at the time of measuring)',
     '测量结果（测量时的工件坐标）'],
  '深さ Z は上面より下（マイナス）にします':
    ['Depth Z should be below the top (negative)',
     '深度 Z 应低于上表面（负值）'],
  '上へ':
    ['up',
     '向上'],
  '先に［プローブを付ける］でプローブを主軸に付けてください':
    ['First mount the probe in the spindle with [Mount probe]',
     '请先用［装上测头］把测头装到主轴上'],
  '扉を閉めてから押してください（MDI には入れてあります）':
    ['Close the door before pressing (it is already in MDI)',
     '请关门后再按（已放入 MDI）'],
  '測定開始: {0}':
    ['Measuring started: {0}',
     '开始测量: {0}'],
  '面の予定の {0}（原点にする値）':
    ['expected {0} of the face (value for the origin)',
     '面的预定 {0}（设为原点的值）'],
  '測った面の位置':
    ['measured face position',
     '测得的面位置'],
  '予定との差':
    ['diff. from expected',
     '与预定之差'],
  '側面を測る深さ':
    ['depth for measuring the sides',
     '测量侧面的深度'],
  '角の予定の X（原点にする値）':
    ['expected X of the corner (value for the origin)',
     '角的预定 X（设为原点的值）'],
  '角の予定の Y（原点にする値）':
    ['expected Y of the corner (value for the origin)',
     '角的预定 Y（设为原点的值）'],
  '角の X':
    ['corner X',
     '角的 X'],
  '角の Y':
    ['corner Y',
     '角的 Y'],
  '測る深さ':
    ['measuring depth',
     '测量深度'],
  '予定の径':
    ['expected diameter',
     '预定直径'],
  '中心を原点の X いくつにするか':
    ['X value the center should become',
     '中心设为原点的 X 值'],
  '中心を原点の Y いくつにするか':
    ['Y value the center should become',
     '中心设为原点的 Y 值'],
  '径の予定との差':
    ['diameter diff. from expected',
     '直径与预定之差'],
  '予定の幅':
    ['expected width',
     '预定宽度'],
  '中心を原点のいくつにするか':
    ['value the center should become',
     '中心设为原点的值'],
  '中心':
    ['center',
     '中心'],
  '幅':
    ['width',
     '宽度'],
  '幅の予定との差':
    ['width diff. from expected',
     '宽度与预定之差'],
  '近づく位置 X':
    ['approach position X',
     '接近位置 X'],
  '近づく位置 Y':
    ['approach position Y',
     '接近位置 Y'],
  '保護移動で下ろす Z':
    ['Z to lower to with protected move',
     '保护移动下降到的 Z'],
  'タッチプローブ測定プログラム':
    ['Touch probe measuring program',
     '测头测量程序'],
  '手順: モード メモリ → 扉を閉める → サイクルスタート。シングルブロックで 1 行ずつ確かめられる':
    ['Steps: mode MEMORY -> close the door -> CYCLE START. Single Block lets you check line by line',
     '步骤: 模式 自动 → 关门 → 循环启动。用单段可逐行确认'],
  'ここを書き換える。ワーク座標 G{0} で、左手前・上面が原点のつもり':
    ['edit here. Work offset G{0}, assuming the front-left top is the origin',
     '修改这里。工件坐标 G{0}，假定左前上表面为原点'],
  '設定先 1〜6 ＝ G54〜G59。設定しないときは #109=#0':
    ['target 1-6 = G54-G59. To not set, #109=#0',
     '设定对象 1〜6 ＝ G54〜G59。不设定时 #109=#0'],
  '設定しない。G54 にするなら #109=1':
    ['do not set. For G54, #109=1',
     '不设定。设为 G54 时 #109=1'],
  'ここから下は変えなくてよい':
    ['no need to change below',
     '以下无需修改'],
  'タッチプローブに交換':
    ['change to the touch probe',
     '换成测头'],
  '工具長補正をして上へ':
    ['tool length comp. and up',
     '刀长补偿并向上'],
  '近づく位置へ':
    ['to the approach position',
     '到接近位置'],
  '保護移動で下ろす':
    ['lower with protected move',
     '用保护移动下降'],
  '測定。結果は #130〜#133':
    ['measure. Results in #130-#133',
     '测量。结果在 #130〜#133'],
  '測定プログラム {0} を作りました。頭の #101〜#109 で位置・深さ・予定の値・設定先を変えられます。モード［メモリ］→ 扉を閉める →［サイクルスタート］で走らせます':
    ['Created measuring program {0}. Change positions, depth, expected values and target with #101–#109 at the top. Run with mode [Memory] → close the door → [Cycle Start]',
     '已生成测量程序 {0}。可用开头的 #101〜#109 修改位置・深度・预定值・设定对象。用模式［自动］→ 关门 →［循环启动］运行'],
  'もう付いています':
    ['Already mounted',
     '已经装上'],
  'プローブ T{0} に交換します':
    ['Changing to probe T{0}',
     '换成测头 T{0}'],
  '状態をファイルに保存しました（工具表・補正・ワーク座標・プログラム {0} 本・機械の位置・設定）':
    ['Saved the state to a file (tool table, offsets, work offsets, {0} programs, machine position, settings)',
     '已将状态保存为文件（刀具表・补偿・工件坐标・程序 {0} 个・机械位置・设置）'],
  '運転中は読み込めません（RESET してから）':
    ['Cannot load during operation (RESET first)',
     '运行中不能读取（请先 RESET）'],
  '{0} はこのシミュレータの状態ファイルではありません':
    ['{0} is not a state file of this simulator',
     '{0} 不是本模拟器的状态文件'],
  '{0} の状態を読み込みます。今の工具表・補正・ワーク座標・プログラム一覧は置き換わります（ページを開き直します）。よろしいですか？':
    ['Load the state from {0}? The current tool table, offsets, work offsets and program list will be replaced (the page reopens).',
     '读取 {0} 的状态。当前的刀具表・补偿・工件坐标・程序列表将被替换（页面会重新打开）。可以吗？'],
  '状態ファイル {0} を読み込みました（保存 {1}）。ワークは新品です':
    ['Loaded state file {0} (saved {1}). The work is new',
     '已读取状态文件 {0}（保存于 {1}）。工件为新工件'],
  '初期化します：機械の位置・主軸の工具（T1）・ワーク（新品）・ワーク座標（G54 は素材の左手前上面、ほかは 0）・工具補正（工具表から測り直し）・マクロ変数 #500〜・加工数を最初の状態に戻します。\nプログラム一覧と工具表、素材の寸法、表示やパラメータの設定はそのままです。よろしいですか？':
    ['Initialize: machine position, spindle tool (T1), work (new), work offsets (G54 = front-left top of the stock, others 0), tool offsets (re-measured from the tool table), macro variables #500– and part count return to the initial state.\nThe program list, tool table, stock size, display and parameter settings are kept. OK?',
     '初始化：将机械位置・主轴刀具（T1）・工件（新）・工件坐标（G54 为毛坯左前上表面，其他为 0）・刀补（按刀具表重新测量）・宏变量 #500〜・加工数恢复到初始状态。\n程序列表和刀具表、毛坯尺寸、显示和参数设置保持不变。可以吗？'],
  '初期化しました（機械の位置・ワーク・ワーク座標・工具補正・マクロ変数）':
    ['Initialized (machine position, work, work offsets, tool offsets, macro variables)',
     '已初始化（机械位置・工件・工件坐标・刀补・宏变量）'],
  // ===== プローブ画面のタブ（今の位置から・プログラム作成・おまかせ） =====
  '［プローブ］画面の上の 3 つのタブで、実機の場面に合わせたやり方を選べます。':
    ['Choose a method that matches the situation on a real machine with the 3 tabs at the top of the [PROBE] screen.',
     '用［测头］画面上方的 3 个标签，选择与实机场景相符的方法。'],
  '<b>A. ボタンで測る</b>（「今の位置から」「おまかせ」）':
    ['<b>A. Measure with buttons</b> ("From current position", "Auto")',
     '<b>A. 用按钮测量</b>（“从当前位置”“自动”）'],
  '「今の位置から」なら、ジョグ・ハンドルで測る所の近くへプローブを置きます（置く所は画面の説明に出ます）。':
    ['For "From current position", place the probe near the place with Jog/Handle (where to place it is shown on the screen).',
     '选“从当前位置”时，用点动・手轮把测头放到被测处附近（放置位置在画面说明中显示）。'],
  '<b>1 測るもの</b>を選び、<b>2 値</b>（面の予定の位置、穴・ボスの径、幅、測る深さ、設定先）を入れます。設定先を選ぶと、測った面がその値に、穴・ボス・幅・溝は中心が 0 になるよう原点を書き換えます。':
    ['Choose <b>1 What to measure</b> and enter <b>2 Values</b> (expected face position, bore/boss dia., width, measuring depth, set target). With a target, the origin is rewritten so the measured face becomes that value, and bore/boss/width/slot centers become 0.',
     '选择<b>1 测量对象</b>，输入<b>2 数值</b>（面的预定位置、孔・凸台直径、宽度、测量深度、设定对象）。选择设定对象后，原点会改写为测得面等于该值，孔・凸台・宽度・槽的中心为 0。'],
  '<b>近づく位置を決める</b>：［プローブ］画面の「プログラム作成」タブで測るものを選び、ジョグでプローブを測る所の近くへ持っていって［今の位置を読み取る］（または図面から座標を入れる）。':
    ['<b>Decide the approach position</b>: on the "Make program" tab of the [PROBE] screen choose what to measure, jog the probe near the place and press [Read current position] (or enter coordinates from the drawing).',
     '<b>确定接近位置</b>：在［测头］画面的“生成程序”标签选择测量对象，用点动把测头移到被测处附近后按［读取当前位置］（或按图纸输入坐标）。'],
  '<b>測定プログラムを作る</b>：値と設定先を入れて［プログラムにする］→ 一覧に O1200 番台ができます。実機の測定プログラムと同じく、頭で<b>マクロ変数</b>に値を書き、下はその変数だけで動きます：#101・#102＝近づく位置、#103＝保護移動で下ろす Z、#104＝測る深さ、#105〜＝予定の値（原点にする値）や径・幅、#109＝設定先（1＝G54、#0＝設定しない）。測った結果は #120〜 に残ります。ワークが変わったら頭の変数だけ書き換えます。自分で書いても、サンプル「タッチプローブ：…」を読んでもかまいません。':
    ['<b>Make the measuring program</b>: enter the values and target, then [Make program] → an O1200-series program appears in the list. As in real measuring programs, values are written to <b>macro variables</b> at the top and the rest uses only those variables: #101/#102 = approach position, #103 = Z to lower with protected move, #104 = measuring depth, #105– = expected values (values for the origin) or dia./width, #109 = set target (1 = G54, #0 = do not set). Results remain in #120–. When the work changes, rewrite only the variables at the top. You can also write it yourself or load a "Touch probe: …" sample.',
     '<b>编写测量程序</b>：输入数值和设定对象后按［生成程序］→ 列表中生成 O1200 号段的程序。与实机的测量程序一样，开头把数值写入<b>宏变量</b>，下面只用这些变量运行：#101・#102＝接近位置，#103＝保护移动下降到的 Z，#104＝测量深度，#105〜＝预定值（设为原点的值）或直径・宽度，#109＝设定对象（1＝G54，#0＝不设定）。测量结果保留在 #120〜。工件变化时只需改开头的变量。也可以自己编写，或载入示例“测头：…”。'],
  'プログラム作成':
    ['Make program',
     '生成程序'],
  'おまかせ':
    ['Auto',
     '自动'],
  '近づく位置':
    ['Approach pos.',
     '接近位置'],
  '今の位置を読み取る':
    ['Read current position',
     '读取当前位置'],
  'ジョグ・ハンドルで測る所の近くへ置いてから測る。一品もの・段取りでいちばん手軽（実機でもよく使う）':
    ['Place the probe near the place with Jog/Handle, then measure. The easiest for one-offs and setups (also common on real machines)',
     '用点动・手轮放到被测处附近后测量。单件・准备时最方便（实机也常用）'],
  '近づく位置の座標を入れて、測定プログラムを作る（下の B）。一度作れば、次からは座標を入れずにサイクルスタートだけ（量産）':
    ['Enter approach coordinates and make a measuring program (B below). Once made, next time just press Cycle Start without entering coordinates (mass production)',
     '输入接近位置坐标，生成测量程序（下面的 B）。生成一次后，以后不用输入坐标，只需循环启动（批量生产）'],
  'シミュレータが素材の寸法から近づく位置を決める。試しに動きを見るとき用（実機にはない手助け）':
    ['The simulator decides the approach position from the stock size. For trying out the motion (a helper a real machine does not have)',
     '模拟器根据毛坯尺寸决定接近位置。用于试看动作（实机没有的辅助功能）'],
  'ジョグ・ハンドルで近くへ置いてから測る（一品もの・段取りでいちばん手軽）':
    ['Place it nearby with Jog/Handle, then measure (the easiest for one-offs and setups)',
     '用点动・手轮放到附近后测量（单件・准备时最方便）'],
  '近づく位置の座標を入れて測定プログラムを作る（一度作れば次からは入力なし）':
    ['Enter approach coordinates and make a measuring program (once made, no input next time)',
     '输入接近位置坐标生成测量程序（生成一次后无需再输入）'],
  'シミュレータが素材の寸法から近づく位置を決める（実機にはない手助け）':
    ['The simulator decides the approach position from the stock size (a helper a real machine does not have)',
     '模拟器根据毛坯尺寸决定接近位置（实机没有的辅助功能）'],
  '今のプローブの位置（今のワーク座標、Z は球の下端）を近づく位置に入れる':
    ['Put the current probe position (current work coordinates, Z = bottom of the ball) into the approach position',
     '把当前测头位置（当前工件坐标，Z 为球的下端）填入接近位置'],
  'ジョグ・ハンドルで近くへ置いてから測る。一品もの・段取りでいちばん手軽':
    ['Place it nearby with Jog/Handle, then measure. The easiest for one-offs and setups',
     '用点动・手轮放到附近后测量。单件・准备时最方便'],
  '近づく位置の座標を入れて、測定プログラムを作る。一度作れば次からは入力なし（量産）':
    ['Enter approach coordinates and make a measuring program. Once made, no input next time (mass production)',
     '输入接近位置坐标，生成测量程序。生成一次后无需再输入（批量生产）'],
  '<b>おまかせ</b>：素材 {0}×{1} と今の {2}（左手前・上面が原点のつもり）から、近くまで動いてから測ります。':
    ['<b>Auto</b>: moves near the place using stock {0}×{1} and the current {2} (assuming the front-left top is the origin), then measures.',
     '<b>自动</b>：根据毛坯 {0}×{1} 和当前 {2}（假定左前上表面为原点）移到附近后测量。'],
  '<b>プログラム作成</b>：近づく位置 X・Y・Z に、プローブを置く所の座標（今の {0}、Z は球の下端）を入れます。ジョグで近づけて［今の位置を読み取る］が楽です。置く所：':
    ['<b>Make program</b>: enter the coordinates where the probe is placed (current {0}, Z = bottom of the ball) in Approach pos. X/Y/Z. Jogging there and pressing [Read current position] is easiest. Where to place: ',
     '<b>生成程序</b>：在接近位置 X・Y・Z 输入放置测头处的坐标（当前 {0}，Z 为球的下端）。用点动移过去再按［读取当前位置］最方便。放置位置：'],
  '主軸の工具がタッチプローブではありません（読み取りはできますが、Z は T{0} の工具長で計算）':
    ['The spindle tool is not a touch probe (it can still read, but Z uses the tool length of T{0})',
     '主轴刀具不是测头（可以读取，但 Z 按 T{0} 的刀长计算）'],
  '近づく位置に今の位置を入れました（G{0}  X{1} Y{2} Z{3}）':
    ['Set the approach position to the current position (G{0}  X{1} Y{2} Z{3})',
     '已把当前位置填入接近位置（G{0}  X{1} Y{2} Z{3}）'],
  '近づく位置 X・Y・Z を入れてください（ジョグで近づけて［今の位置を読み取る］でも入ります）':
    ['Enter the approach position X/Y/Z (or jog there and press [Read current position])',
     '请输入接近位置 X・Y・Z（也可点动过去后按［读取当前位置］）'],
  '［今の位置から］では測定プログラムは作れません（近づく位置が要ります）':
    ['A measuring program cannot be made in [From current position] (an approach position is needed)',
     '在［从当前位置］中不能生成测量程序（需要接近位置）'],
  // ===== 左の欄の上の帯（今のプログラム） =====
  '→ {0} {1}行': ['→ {0} line {1}', '→ {0} 第{1}行'],
  '実行中': ['running', '运行中'],
  '一時停止': ['feed hold', '暂停'],
  '停止中': ['stopped', '停止中'],
  '{0} {1}': ['{0} {1}', '{0} {1}'],
  'MDI {0}': ['MDI {0}', 'MDI {0}'],
  '{0} 編集中': ['{0} editing', '{0} 编辑中'],
  '{0}（編集はモード［編集］で）': ['{0} (edit in mode [Edit])', '{0}（在模式［编辑］中编辑）'],
  // ===== マクロ変数画面・左の欄の幅 =====
  '今の行': ['Current block', '当前段'],
  '一覧': ['List', '列表'],
  'ローカル #1〜#33': ['Local #1–#33', '局部 #1〜#33'],
  'コモン #100〜#199': ['Common #100–#199', '公共 #100〜#199'],
  '保持型 #500〜#999': ['Retained #500–#999', '保持型 #500〜#999'],
  '今の行で使っている変数': ['Variables used in the current block', '当前段使用的变量'],
  'ローカル変数 #1〜#33': ['Local variables #1–#33', '局部变量 #1〜#33'],
  'コモン変数 #100〜#199': ['Common variables #100–#199', '公共变量 #100〜#199'],
  '位置（ワーク座標）': ['Position (work coordinates)', '位置（工件坐标）'],
  'シングルブロックで止めて見ると追いやすい。値は止まっているブロックの時点。空の変数は出しません。': ['Easier to follow when stopped with Single Block. Values are as of the stopped block. Empty variables are not shown.', '用单段停止后查看更容易跟踪。数值为停止段时的值。不显示空变量。'],
  '変数': ['MACRO', '变量'],
  'ドラッグで左の欄の幅を変える（ダブルクリックで元の幅）': ['Drag to change the width of the left pane (double-click to reset)', '拖动可改变左栏宽度（双击恢复）'],
  '空': ['empty', '空'],
  '運転中は変数を変えられません（RESET してから）': ['Variables cannot be changed during operation (RESET first)', '运行中不能更改变量（请先 RESET）'],
  '#{0} を空にしました': ['#{0} emptied', '已清空 #{0}'],
  '#{0} に {1} を入れました': ['Set #{0} to {1}', '已将 #{0} 设为 {1}'],
  '#1〜#33、#100〜#199、#500〜#999 の番号を入れてください': ['Enter a number in #1–#33, #100–#199 or #500–#999', '请输入 #1〜#33、#100〜#199、#500〜#999 的编号'],
  '運転していません（シングルブロックで止めると、その時点の値が出ます）': ['Not running (stop with Single Block to see the values at that point)', '未运行（用单段停止即可显示该时刻的值）'],
  'この行に # はありません': ['No # in this block', '此段没有 #'],
  'ローカル変数 #1〜#33（{0} の中。右は G65 の引数の文字）': ['Local variables #1–#33 (inside {0}; letters are the G65 argument addresses)', '局部变量 #1〜#33（{0} 内。括号中为 G65 的自变量字母）'],
  'ローカル変数 #1〜#33（メイン）': ['Local variables #1–#33 (main)', '局部变量 #1〜#33（主程序）'],
  '今の X': ['current X', '当前 X'],
  '今の Y': ['current Y', '当前 Y'],
  '今の Z': ['current Z', '当前 Z'],
  '止まった X': ['skip X', '跳跃 X'],
  '止まった Y': ['skip Y', '跳跃 Y'],
  '止まった Z': ['skip Z', '跳跃 Z'],
  'マクロ変数': ['Macro variables', '宏变量'],
  '測定マクロ O9701〜O9708 を、処理のまとまりごとにコメントを入れた版に入れ替えました': ['Replaced probing macros O9701–O9708 with versions commented section by section', '已将测量宏 O9701〜O9708 换成按处理段加注释的版本'],
  // ===== コモン変数の手入力・RESET のパラメータ =====
  '番号順に全部。空欄は「空」（値が入っていない＝null）で、0 とは別です（X#1 の #1 が空なら X は指令しなかったことになる）。#100〜#199・#500〜#999 は運転していないときに値を入れられます。#100〜#199 は次の運転にも残り、電源を切る（ページを開き直す）と空に戻ります（パラメータで RESET でも空にできる）。#500〜#999 は電源を切っても残ります。空にするときは値を消して Enter。': ['All in number order. A blank means "vacant" (no value = null), which is different from 0 (in X#1, if #1 is vacant, X is treated as not commanded). #100–#199 and #500–#999 can be entered when not running. #100–#199 are kept for the next run and become vacant at power off (reopening the page); a parameter can also clear them on RESET. #500–#999 remain after power off. To make one vacant, clear the value and press Enter.', '按编号显示全部。空白表示“空”（没有值＝null），与 0 不同（X#1 中 #1 为空时视为未指令 X）。#100〜#199・#500〜#999 在不运行时可以输入。#100〜#199 保留到下次运行，断电（重新打开页面）后清空（也可用参数在 RESET 时清空）。#500〜#999 断电后仍保留。要清空时删除数值后按 Enter。'],
  'RESET でコモン変数 #100〜#199 を空にする（オフ＝電源を切るまで残る）': ['Clear common variables #100–#199 on RESET (off = kept until power off)', 'RESET 时清空公共变量 #100〜#199（关＝保留到断电）'],
  'RESET で #100〜#199 を空にしました（パラメータ）': ['Cleared #100–#199 on RESET (parameter)', '已在 RESET 时清空 #100〜#199（参数）'],
};
