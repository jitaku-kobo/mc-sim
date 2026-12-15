/* 言語切替（日本語 / English / 中文）
   画面の文字は日本語のまま書き、表示するときに辞書（js/lang.js の I18N_DICT）で置き換える。
   - HTML の文字：読み込み直後に apply() でまとめて置き換え（テキスト・title・placeholder）
   - JS で作る文字：tl('日本語 {0}', 値) で置き換え（{0} {1} … に値を入れる）
   言語を変えたら、選んだ言語を保存してページを開き直す（電源の入れ直しと同じ扱い）。 */
(function (global) {
  const KEY = 'mcsim2.lang';
  const LANGS = { ja: '日本語', en: 'English', zh: '中文' };
  const D = global.I18N_DICT || {};
  const JP = /[぀-ヿ一-鿿]/;
  const missing = new Set();

  let lang = null;
  try { lang = localStorage.getItem(KEY); } catch (e) { /* 保存できない環境 */ }
  if (!LANGS[lang]) {
    const nav = (navigator.language || 'ja').toLowerCase();
    lang = nav.startsWith('ja') ? 'ja' : nav.startsWith('zh') ? 'zh' : 'en';
  }

  function look(key) {
    if (lang === 'ja') return key;
    const e = D[key];
    if (!e) { if (JP.test(key)) missing.add(key); return key; }
    return e[lang === 'en' ? 0 : 1];
  }
  function tl(key, ...args) {
    let s = look(key);
    if (args.length) s = s.replace(/\{(\d+)\}/g, (m, i) => (args[i] === undefined ? m : args[i]));
    return s;
  }

  const norm = (s) => s.replace(/\s+/g, ' ').trim();

  // HTML の文字を置き換える（keys を渡すと、置き換えずに日本語の文字を集めるだけ）
  function apply(root, keys) {
    const done = new Set();
    // 説明文（太字・コードを含む文）は要素の中身ごと置き換える
    root.querySelectorAll('[data-i18n-html] :is(li, p, h2, h3)').forEach((el) => {
      const k = norm(el.innerHTML);
      if (!JP.test(k)) return;
      done.add(el);
      if (keys) keys.add(k); else if (lang !== 'ja') el.innerHTML = look(k);
    });
    const inDone = (n) => { for (let p = n.parentNode; p; p = p.parentNode) if (done.has(p)) return true; return false; };
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) {
      const t = n.nodeValue, k = t.trim();
      if (!JP.test(k) || inDone(n)) continue;
      const tag = n.parentNode.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') continue;
      if (keys) { keys.add(k); continue; }
      if (lang !== 'ja') n.nodeValue = t.replace(k, look(k));
    }
    root.querySelectorAll('[title], [placeholder]').forEach((el) => {
      for (const a of ['title', 'placeholder']) {
        const v = el.getAttribute(a);
        if (!v || !JP.test(v)) continue;
        if (keys) keys.add(v); else if (lang !== 'ja') el.setAttribute(a, look(v));
      }
    });
  }

  // 言語ボタン（上の帯の右端）
  function addSwitch() {
    const bar = document.querySelector('.tb-actions');
    if (!bar) return;
    const seg = document.createElement('div');
    seg.className = 'seg lang-seg';
    seg.title = 'Language / 言語 / 语言';
    const globe = '<svg class="lang-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19M4.2 7h15.6M4.2 17h15.6"/></g></svg>';
    seg.innerHTML = globe + Object.entries(LANGS).map(([k, v]) => `<button data-l="${k}"${k === lang ? ' class="on"' : ''}>${v}</button>`).join('');
    seg.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || b.dataset.l === lang) return;
      const sim = global.__sim;
      if (sim && sim.run === 'run' && !confirm(tl('運転中です。言語を切り替えると、電源の入れ直しと同じく運転が止まります。切り替えますか？'))) return;
      try { localStorage.setItem(KEY, b.dataset.l); } catch (err) { /* 保存できない環境 */ }
      location.reload();
    };
    bar.appendChild(seg);
  }

  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  document.title = tl(document.title);
  apply(document.body);
  addSwitch();

  global.tl = tl;
  global.I18N = {
    get lang() { return lang; }, LANGS, missing,
    collect() { const s = new Set(); apply(document.body, s); return [...s]; },
  };
})(window);
