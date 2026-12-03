(function () {
  var lang = window.__ZENA_LANG__ || 'zh';
  var dict = window.__ZENA_DICT__ || {};

  var css = `
  :root {
    --zena-bg: #FAF9FC; --zena-panel: #FFFFFF; --zena-line: #E4E0EC;
    --zena-ink: #3B3745; --zena-muted: #7A7488; --zena-primary: #8574A8;
    --zena-primary-deep: #6D5C90; --zena-soft: #EDE9F5;
  }
  html { font-size: 13px !important; }
  body, input, textarea, select, button {
    font-family: -apple-system, "Segoe UI", "Microsoft YaHei", system-ui, sans-serif !important;
    font-size: 12.5px !important;
    line-height: 1.5 !important;
    color: var(--zena-ink) !important;
  }
  body { background: var(--zena-bg) !important; }
  button, .btn {
    border-radius: 8px !important; border: 1px solid var(--zena-line) !important;
    background: var(--zena-panel) !important; color: var(--zena-ink) !important;
    padding: 7px 12px !important; cursor: pointer !important;
    box-shadow: none !important; transition: background .15s, border-color .15s !important;
  }
  button:hover, .btn:hover { border-color: var(--zena-primary) !important; background: var(--zena-soft) !important; }
  input, textarea, select {
    background: var(--zena-panel) !important; border: 1px solid var(--zena-line) !important;
    border-radius: 8px !important; padding: 8px 10px !important; outline: none !important;
  }
  input:focus, textarea:focus, select:focus { border-color: var(--zena-primary) !important; }
  ::-webkit-scrollbar { width: 8px; } ::-webkit-scrollbar-thumb { background: #D8D3E2; border-radius: 8px; }
  `;
  var style = document.createElement('style');
  style.setAttribute('data-zena-theme', '1');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  if (lang === 'zh') return;

  var replaced = new Map();
  function translateNode(node) {
    if (!node || !node.nodeValue) return;
    var raw = node.nodeValue;
    var trimmed = raw.trim();
    if (!trimmed || trimmed.length > 80) return;
    var entry = dict[trimmed];
    if (!entry || !entry[lang]) return;
    var replacement = raw.replace(trimmed, entry[lang]);
    if (replacement !== raw) {
      if (!replaced.has(node)) replaced.set(node, raw);
      node.nodeValue = replacement;
    }
  }
  function translateText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var child = el.childNodes[i];
      if (child.nodeType === 3) translateNode(child);
    }
  }
  function walk(root) {
    if (!root) return;
    translateText(root);
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.hasAttribute && el.hasAttribute('data-zena-skip')) continue;
      translateText(el);
      if (el.getAttribute && el.getAttribute('placeholder')) {
        var p = el.getAttribute('placeholder');
        var pe = dict[p.trim()];
        if (pe && pe[lang]) el.setAttribute('placeholder', p.replace(p.trim(), pe[lang]));
      }
      if (el.getAttribute && el.getAttribute('title')) {
        var ti = el.getAttribute('title');
        var te = dict[ti.trim()];
        if (te && te[lang]) el.setAttribute('title', ti.replace(ti.trim(), te[lang]));
      }
    }
  }
  function apply() { walk(document.body); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();

  var mo = new MutationObserver(function (records) {
    var pending = false;
    for (var i = 0; i < records.length; i++) {
      if (records[i].type === 'childList' || records[i].type === 'characterData') { pending = true; break; }
    }
    if (pending) { clearTimeout(window.__zenaMoTimer); window.__zenaMoTimer = setTimeout(apply, 120); }
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });

  window.__zenaApplyTranslation = apply;
})();
