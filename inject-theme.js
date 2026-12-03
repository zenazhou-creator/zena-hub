(function () {
  var lang = window.__ZENA_LANG__ || 'zh';
  var dict = window.__ZENA_DICT__ || {};
  var V = window.__ZENA_THEME_VARS__ || {};
  var toolId = window.__ZENA_TOOL_ID__ || 'zena';

  /* 1. 每个工具页独立的存储命名空间：避免工具之间串设置 / 明文共享 token */
  function isolate(storage, prefix) {
    if (!storage) return;
    try {
      var op = Object.getPrototypeOf(storage);
      var og = op.getItem, os = op.setItem, orm = op.removeItem;
      op.getItem = function (k) { return og.call(this, prefix + k); };
      op.setItem = function (k, v) { return os.call(this, prefix + k, v); };
      op.removeItem = function (k) { return orm.call(this, prefix + k); };
      op.clear = function () {
        for (var i = this.length - 1; i >= 0; i--) {
          var key = this.key(i);
          if (key && key.indexOf(prefix) === 0) orm.call(this, key);
        }
      };
    } catch (e) {}
  }
  isolate(window.localStorage, 'zena:' + toolId + ':');
  isolate(window.sessionStorage, 'zena:s:' + toolId + ':');

  /* 2. 轻量主题：只提供变量与少量颜色，不强制字体/尺寸，保留工具原设计 */
  function themeCss() {
    var bg = V.bg || '#FAF9FC', panel = V.panel || '#FFFFFF', line = V.line || '#E4E0EC';
    var ink = V.ink || '#3B3745', muted = V.muted || '#7A7488';
    var primary = V.primary || '#8574A8', deep = V.deep || '#6D5C90', soft = V.soft || '#EDE9F5';
    return [
      ':root {',
      ' --zena-bg:' + bg + '; --zena-panel:' + panel + '; --zena-line:' + line + ';',
      ' --zena-ink:' + ink + '; --zena-muted:' + muted + '; --zena-primary:' + primary + ';',
      ' --zena-primary-deep:' + deep + '; --zena-soft:' + soft + ';',
      '}',
      'body { background: var(--zena-bg); color: var(--zena-ink); }',
      'a { color: var(--zena-primary-deep); }',
      '::selection { background: var(--zena-soft); }',
      '::-webkit-scrollbar { width: 8px; height: 8px; }',
      '::-webkit-scrollbar-thumb { background: var(--zena-line); border-radius: 8px; }'
    ].join('\n');
  }
  var style = document.createElement('style');
  style.setAttribute('data-zena-theme', '1');
  style.textContent = themeCss();
  (document.head || document.documentElement).appendChild(style);

  window.__zenaSetStyle = function () {
    V = window.__ZENA_THEME_VARS__ || V;
    style.textContent = themeCss();
  };

  /* 3. 翻译只覆盖页面初始静态文本；动态生成的用户数据（频道名、结果等）不再被改写 */
  var recorded = [];
  function walk(root) {
    if (!root || root.nodeType !== 1) return;
    var all = [root].concat([].slice.call(root.querySelectorAll('*')));
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!el.hasAttribute || el.hasAttribute('data-zena-skip')) continue;
      if (el.closest && el.closest('[data-zena-skip], .result, .output, pre, code, textarea, script, style, tbody')) continue;
      for (var j = 0; j < el.childNodes.length; j++) {
        var n = el.childNodes[j];
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length <= 40) {
          recorded.push({ node: n, raw: n.nodeValue });
        }
      }
      if (el.getAttribute) {
        ['placeholder', 'title'].forEach(function (attr) {
          var v = el.getAttribute(attr);
          if (v && v.trim().length <= 40) recorded.push({ el: el, attr: attr, raw: v });
        });
      }
    }
  }
  function restore() {
    recorded.forEach(function (r) {
      try {
        if (r.node) r.node.nodeValue = r.raw;
        else r.el.setAttribute(r.attr, r.raw);
      } catch (e) {}
    });
  }
  function translate() {
    recorded.forEach(function (r) {
      var key = r.raw.trim(), entry = dict[key];
      if (!entry || !entry[lang]) return;
      var replacement = r.raw.replace(key, entry[lang]);
      try {
        if (r.node) r.node.nodeValue = replacement;
        else r.el.setAttribute(r.attr, replacement);
      } catch (e) {}
    });
  }
  function apply() { restore(); translate(); }

  window.__zenaSetLang = function (oldLang, newLang, newDict) {
    lang = newLang;
    dict = newDict || dict;
    apply();
  };
  window.__zenaApplyTranslation = function () { recorded = []; walk(document.body); apply(); };

  function init() {
    walk(document.body);
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
