(function () {
  var lang = window.__ZENA_LANG__ || 'zh';
  var dict = window.__ZENA_DICT__ || {};
  var V = window.__ZENA_THEME_VARS__ || {};

  function themeCss() {
    var bg = V.bg || '#FAF9FC', panel = V.panel || '#FFFFFF', line = V.line || '#E4E0EC';
    var ink = V.ink || '#3B3745', muted = V.muted || '#7A7488';
    var primary = V.primary || '#8574A8', deep = V.deep || '#6D5C90', soft = V.soft || '#EDE9F5';
    return `
    :root {
      --zena-bg: ${bg}; --zena-panel: ${panel}; --zena-line: ${line};
      --zena-ink: ${ink}; --zena-muted: ${muted}; --zena-primary: ${primary};
      --zena-primary-deep: ${deep}; --zena-soft: ${soft};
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
    ::-webkit-scrollbar { width: 8px; } ::-webkit-scrollbar-thumb { background: var(--zena-line); border-radius: 8px; }
    `;
  }

  var style = document.createElement('style');
  style.setAttribute('data-zena-theme', '1');
  style.textContent = themeCss();
  (document.head || document.documentElement).appendChild(style);

  // 主题热切换：外壳换皮肤时调用，无需重载页面
  window.__zenaSetStyle = function () {
    V = window.__ZENA_THEME_VARS__ || V;
    style.textContent = themeCss();
  };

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

  // 语言热切换：先还原译文，再按新语言重新翻译（保留表单已填内容）
  window.__zenaSetLang = function (oldLang, newLang, newDict) {
    lang = newLang; dict = newDict || dict;
    replaced.forEach(function (raw, node) {
      try { node.nodeValue = raw; } catch (e) {}
    });
    replaced.clear();
    apply();
  };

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
