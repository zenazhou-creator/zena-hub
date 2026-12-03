let DATA, USER = { favorites: [], notes: {}, usage: {}, history: {}, memos: [], todos: [], scenes: [], quicklinks: [], customItems: [], overrides: {}, metaOverrides: {}, tabs: null, panes: null };
let currentCat = '全部', keyword = '';
let LANG = getLang(), THEME = 'lilac';
const LOCALE = { zh: 'zh-CN', en: 'en-US', de: 'de-DE' };
function locale() { return LOCALE[LANG] || 'zh-CN'; }
let INJECT_JS = '', injectDict = {};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let tabs = [{ id: 'home', item: null }];
let panes = [{ id: 'p1', itemId: null }];
let activePane = 'p1', activeTab = 'home';

const THEMES = ['lilac', 'dopamine', 'mono', 'cny'];
const THEME_LABEL = {
  zh: { lilac: '淡紫（默认）', dopamine: '多巴胺', mono: '黑白', cny: '春节红' },
  en: { lilac: 'Lilac (default)', dopamine: 'Dopamine', mono: 'Mono', cny: 'CNY red' },
  de: { lilac: 'Flieder (Standard)', dopamine: 'Dopamin', mono: 'Schwarz/Weiß', cny: 'Neujahr rot' }
};
// 与 styles.css / inject-theme.js 对应的主题变量，用于穿透到工具页 iframe
const THEME_VARS = {
  lilac:    { bg:'#FAF9FC', panel:'#FFFFFF', line:'#E4E0EC', ink:'#3B3745', muted:'#7A7488', primary:'#8574A8', deep:'#6D5C90', soft:'#EDE9F5' },
  dopamine: { bg:'#FFFBF0', panel:'#FFFFFF', line:'#F0E1B8', ink:'#3E3324', muted:'#8B7959', primary:'#F0729E', deep:'#D95483', soft:'#FFE3EE' },
  mono:     { bg:'#FFFFFF', panel:'#FFFFFF', line:'#DEDEDE', ink:'#1A1A1A', muted:'#6B6B6B', primary:'#3D3D3D', deep:'#111111', soft:'#EDEDED' },
  cny:      { bg:'#FFF9F3', panel:'#FFFEFA', line:'#EBD0BF', ink:'#4A251C', muted:'#9A6150', primary:'#C7362C', deep:'#A82A22', soft:'#F9DED3' }
};

function tr(key) { return t(key, LANG); }
function nameOf(item) {
  if (item.metaEdited && item.name) return item.name;
  if (item.custom && item.name) return item.name;
  return tt(item.id, 0, LANG) || item.name;
}
function descOf(item) {
  if (item.metaEdited || item.custom) return item.desc || item.note || '';
  if (item.type === 'web') return item.mode === 'local' ? (tt(item.id, 1, LANG) || '') : (tt(item.id, 1, LANG) || tr('descOnline'));
  return tt(item.id, 1, LANG) || item.note || String(item.content || '').slice(0, 100);
}
function srcOf(item) {
  if (item.type === 'panel') return 'local';
  if (item.mode === 'local') return 'local';
  if (item.mode === 'online') return 'online';
  if (item.type === 'code' || item.type === 'memo') return 'code';
  return 'note';
}
function catName(c) {
  const srcKeys = { '__src_local': 'srcLocal', '__src_online': 'srcOnline', '__src_code': 'srcCode', '__src_note': 'srcNote' };
  if (srcKeys[c]) return tr(srcKeys[c]);
  const trKey = { '全部': 'all', '收藏': 'fav', '__recent': 'recent', '__frequent': 'frequent' }[c];
  if (trKey) return tr(trKey);
  return tc(c, LANG);
}
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 1800);
}

async function init() {
  DATA = await window.api.getData();
  INJECT_JS = await window.api.getInject();
  injectDict = await window.api.getDict();
  try { USER = await window.api.loadUserData(); } catch { USER = {}; }
  USER = USER || {};
  if (!Array.isArray(USER.favorites)) USER.favorites = [];
  if (!USER.notes || typeof USER.notes !== 'object') USER.notes = {};
  if (!USER.usage || typeof USER.usage !== 'object') USER.usage = {};
  if (!Array.isArray(USER.memos)) USER.memos = [];
  if (!Array.isArray(USER.customItems)) USER.customItems = [];
  if (!USER.overrides || typeof USER.overrides !== 'object') USER.overrides = {};
  if (!USER.metaOverrides || typeof USER.metaOverrides !== 'object') USER.metaOverrides = {};
  if (!USER.history || typeof USER.history !== 'object') USER.history = {};
  if (!Array.isArray(USER.todos)) USER.todos = [];
  if (!Array.isArray(USER.scenes)) USER.scenes = [];
  if (USER.lang && LANGS.includes(USER.lang)) LANG = USER.lang;
  else { LANG = 'zh'; setLang('zh'); }
  if (USER.theme && THEMES.includes(USER.theme)) THEME = USER.theme;
  // 恢复上次打开的标签与分屏
  if (Array.isArray(USER.tabs) && USER.tabs.length) {
    tabs = USER.tabs.filter(x => x === 'home' || DATA.items.some(i => i.id === x))
      .map(id => ({ id, item: DATA.items.find(i => i.id === id) || null }));
    if (!tabs.some(x => x.id === 'home')) tabs.unshift({ id: 'home', item: null });
  }
  if (Array.isArray(USER.panes) && USER.panes.length && USER.panes.length <= 3) {
    panes = USER.panes.filter(p => p && p.id && (!p.itemId || DATA.items.some(i => i.id === p.itemId)));
    if (!panes.length) panes = [{ id: 'p1', itemId: null }];
  }
  if (!panes.some(p => p.id === activePane)) activePane = panes[0].id;
  applyTheme(); setLang(LANG);
  const tbLogo = $('#tbLogo');
  if (tbLogo) tbLogo.innerHTML = svgIcon('fish');
  bindStatic(); applyStaticText();
  renderLangMenu(); renderThemeMenu(); renderTabs(); renderNav(); render();
  if (tabs.length > 1) {
    $('#homeView').classList.remove('active'); $('#toolView').classList.add('active');
    renderWorkspace();
  }
}
function saveUser() {
  try {
    USER.tabs = tabs.map(x => x.id);
    USER.panes = panes.map(p => ({ id: p.id, itemId: p.itemId || null, ratio: p.ratio || null }));
  } catch {}
  window.api.saveUserData(USER);
}
function applyTheme() { document.documentElement.setAttribute('data-theme', THEME); }
function closeMenus() { $('#langMenu').classList.remove('open'); $('#themeMenu').classList.remove('open'); $('#addMenu').classList.remove('open'); $('#ctxMenu').classList.remove('open'); }

function renderLangMenu() {
  $('#langCur').textContent = { zh: '中', en: 'EN', de: 'DE' }[LANG];
  $('#langMenu').innerHTML = LANGS.map(l =>
    `<button data-lang="${l}" class="${l === LANG ? 'active' : ''}">${LANG_LABEL[l]} · ${({ zh: '中文', en: 'English', de: 'Deutsch' })[l]}</button>`).join('');
  document.querySelectorAll('#langMenu button').forEach(b => b.onclick = () => {
    const old = LANG;
    LANG = b.dataset.lang; USER.lang = LANG; setLang(LANG); saveUser();
    closeMenus(); renderLangMenu(); renderThemeMenu(); applyStaticText(); renderNav(); renderTabs(); render();
    // 不重建面板，避免丢失工具页里已填的内容；只更新注入层的语言
    updateFramesLang(old, LANG);
    toast(LANG === 'zh' ? '已切换为中文' : LANG === 'en' ? 'Switched to English' : 'Auf Deutsch umgestellt');
  });
}
function renderThemeMenu() {
  $('#themeMenu').innerHTML = THEMES.map(th =>
    `<button data-theme="${th}" class="${th === THEME ? 'active' : ''}"><span class="sw-dot d-${th}"></span>${THEME_LABEL[LANG][th]}</button>`).join('');
  document.querySelectorAll('#themeMenu button').forEach(b => b.onclick = () => {
    THEME = b.dataset.theme; USER.theme = THEME; saveUser();
    applyTheme(); closeMenus(); renderThemeMenu();
    updateFramesTheme();
    toast(LANG === 'zh' ? '皮肤已切换' : LANG === 'en' ? 'Theme switched' : 'Design geändert');
  });
}
function applyStaticText() {
  $('#search').placeholder = tr('search');
  $('#ver').textContent = tr('version');
  document.querySelector('.tab[data-tab="home"] .tab-name').textContent = tr('home');
  $('#splitBtn').title = tr('split') || '分屏';
  $('#addBtn').title = tr('addTool') || '添加工具';
  $('#langBtn').title = tr('langTitle');
  $('#themeBtn').title = tr('theme') || '皮肤';
}
function bindStatic() {
  $('#search').oninput = e => { keyword = e.target.value.trim().toLowerCase(); render(); };
  $('#addBtn').onclick = e => { e.stopPropagation(); const m = $('#addMenu'), open = !m.classList.contains('open'); closeMenus(); m.classList.toggle('open', open); };
  $('#splitBtn').onclick = splitPane;
  $('#langBtn').onclick = e => { e.stopPropagation(); const m = $('#langMenu'), open = !m.classList.contains('open'); closeMenus(); m.classList.toggle('open', open); };
  $('#themeBtn').onclick = e => { e.stopPropagation(); const m = $('#themeMenu'), open = !m.classList.contains('open'); closeMenus(); m.classList.toggle('open', open); };
  document.addEventListener('click', e => { if (!e.target.closest('.tb-menu-wrap') && !e.target.closest('#ctxMenu')) closeMenus(); });
  bindToolManager();
  $('#winMin').onclick = () => window.api.winMin();
  $('#winMax').onclick = () => window.api.winMax();
  $('#winClose').onclick = () => window.api.winClose();
  // 双击标题栏空白处最大化/还原（避开按钮、标签、搜索框）
  $('#titlebar').ondblclick = e => {
    if (e.target.closest('button, input, .tab, .tb-menu, .tb-search')) return;
    window.api.winMax();
  };
  // 全局快捷键
  document.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); showHome(); $('#search').focus(); $('#search').select(); }
    else if (mod && e.key.toLowerCase() === 'w') { e.preventDefault(); if (activeTab !== 'home') closeTab(activeTab); }
    else if (mod && e.key === 'Tab') { e.preventDefault(); cycleTab(e.shiftKey ? -1 : 1); }
    else if (e.key === 'Escape') { if (!e.target.matches('input, textarea')) showHome(); }
  });
}
function cycleTab(dir) {
  const real = tabs.filter(x => x.id !== 'home');
  if (!real.length) return;
  const idx = real.findIndex(x => x.id === activeTab);
  const next = real[(idx + dir + real.length) % real.length];
  activateTab(next.id);
}
function showHome() {
  activeTab = 'home'; renderTabs();
  $('#homeView').classList.add('active');
  $('#toolView').classList.remove('active');
  saveUser();
}

function recordUsage(id) {
  const u = USER.usage[id] || { count: 0, last: 0 };
  u.count++; u.last = Date.now();
  USER.usage[id] = u;
  const d = new Date(), key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  USER.history[key] = (USER.history[key] || 0) + 1;
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 60);
  Object.keys(USER.history).forEach(k => { if (new Date(k) < cutoff) delete USER.history[k]; });
}
function recentIds() {
  return Object.entries(USER.usage).sort((a, b) => (b[1].last || 0) - (a[1].last || 0)).slice(0, 8).map(x => x[0]);
}
function visibleItems() {
  // 搜索时全局匹配，不再受当前分类限制
  const searching = !!keyword;
  const recent = searching ? [] : recentIds();
  const list = DATA.items.filter(i => {
    let catOk = true;
    if (!searching) {
      if (currentCat === '收藏') catOk = USER.favorites.includes(i.id);
      else if (currentCat === '全部') catOk = true;
      else if (currentCat === '__recent') catOk = recent.includes(i.id);
      else if (currentCat === '__frequent') catOk = USER.usage[i.id]?.count > 2;
      else if (currentCat.startsWith('__src_')) catOk = srcOf(i) === currentCat.slice(6);
      else catOk = i.cat === currentCat;
    }
    const hay = [i.name, nameOf(i), descOf(i), tc(i.cat, LANG), tc(i.cat, 'zh'), i.url, i.note, (i.tags || []).join(' '), i.content].join(' ').toLowerCase();
    if (catOk && searching) catOk = hay.includes(keyword);
    return catOk;
  });
  if (currentCat === '__recent' && !searching) list.sort((a, b) => (USER.usage[b.id]?.last || 0) - (USER.usage[a.id]?.last || 0));
  if (currentCat === '__frequent' && !searching) list.sort((a, b) => (USER.usage[b.id]?.count || 0) - (USER.usage[a.id]?.count || 0));
  return list;
}
function renderNav() {
  const g0 = ['全部', '收藏', '__recent', '__frequent'];
  const g1 = DATA.categories.slice();
  const g2 = ['__src_local', '__src_online', '__src_code'];
  const groups = [g0, g1, g2], titles = [tr('groupWork'), tr('groupTopic'), tr('groupSource')];
  $('#nav').innerHTML = groups.map((g, gi) => {
    const items = g.map(c => {
      let n, ico;
      if (c === '全部') { n = DATA.items.length; ico = svgIcon('grid'); }
      else if (c === '收藏') { n = USER.favorites.length; ico = svgIcon('star'); }
      else if (c === '__recent') { n = Math.min(8, Object.keys(USER.usage).length); ico = svgIcon('refresh'); }
      else if (c === '__frequent') { n = Object.values(USER.usage).filter(u => u.count > 2).length; ico = svgIcon('star'); }
      else if (c.startsWith('__src_')) { n = DATA.items.filter(i => srcOf(i) === c.slice(6)).length; ico = `<span class="src-dot-sm" style="background:var(--src-${c.slice(6)})"></span>`; }
      else { n = DATA.items.filter(i => i.cat === c).length; ico = svgIcon(NAV_ICONS[c] || 'grid'); }
      return `<div class="nav-item${c === currentCat ? ' active' : ''}" data-cat="${esc(c)}"><span class="nav-ico">${ico}</span><span class="nav-label">${esc(catName(c))}</span><span class="n">${n}</span></div>`;
    }).join('');
    return `<div class="nav-group"><div class="nav-group-title">${esc(titles[gi])}</div>${items}</div>`;
  }).join('');
  document.querySelectorAll('.nav-item').forEach(el => el.onclick = () => {
    currentCat = el.dataset.cat; keyword = ''; $('#search').value = '';
    document.querySelectorAll('.nav-item').forEach(x => x.classList.toggle('active', x === el));
    showHome(); render();
  });
}
function render() {
  const items = visibleItems();
  $('#count').textContent = `${items.length} ${tr('countSuffix')}`;
  $('#catTitle').textContent = keyword ? tr('search') : catName(currentCat);
  let desc;
  if (keyword) desc = `${items.length} ${tr('countSuffix')}`;
  else if (currentCat === '收藏') desc = tr('catFav');
  else if (currentCat === '__recent') desc = tr('catRecent');
  else if (currentCat === '__frequent') desc = tr('catFrequent');
  else desc = '';
  $('#catDesc').textContent = desc;
  $('#grid').innerHTML = items.map(i => {
    const src = srcOf(i), d = descOf(i);
    const times = USER.usage[i.id]?.count || 0;
    return `<div class="card src-${src}" data-id="${esc(i.id)}" tabindex="0"${d ? ` title="${esc(d)}"` : ''}>
      <div class="card-ico">${svgIcon(TOOL_ICONS[i.id] || (i.type === 'memo' ? 'note' : 'grid'))}</div>
      <div class="card-body"><div class="card-top"><div class="card-name">${esc(nameOf(i))}</div>${times > 2 ? `<span class="use-n">×${times}</span>` : ''}<div class="star${USER.favorites.includes(i.id) ? ' on' : ''}" data-act="star" data-id="${esc(i.id)}" title="${esc(tr('fav'))}">★</div></div>${d ? `<div class="card-meta">${esc(d)}</div>` : ''}</div>
      <span class="card-arrow">›</span></div>`;
  }).join('') || `<p style="color:var(--muted)">${esc(tr(currentCat === '__recent' ? 'toastNoRecent' : 'noMatch'))}</p>`;
  document.querySelectorAll('[data-act="star"]').forEach(el => el.onclick = e => {
    e.stopPropagation();
    const id = el.dataset.id, idx = USER.favorites.indexOf(id);
    idx >= 0 ? USER.favorites.splice(idx, 1) : USER.favorites.push(id);
    saveUser(); if (currentCat === '收藏') render(); else el.classList.toggle('on');
    toast(idx >= 0 ? tr('toastUnfaved') : tr('toastFaved'));
  });
  document.querySelectorAll('.card').forEach(c => {
    const open = () => openTool(DATA.items.find(x => x.id === c.dataset.id));
    c.onclick = open;
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
  });
}

/* ===== 标签（可拖拽排序） ===== */
function renderTabs() {
  $('#tabs').innerHTML = tabs.map(t => {
    if (t.id === 'home') return `<div class="tab${activeTab === 'home' ? ' active' : ''}" data-tab="home"><span class="tab-name">${esc(tr('home'))}</span></div>`;
    return `<div class="tab${activeTab === t.id ? ' active' : ''}" data-tab="${esc(t.id)}" draggable="true"><span class="tab-name">${esc(nameOf(t.item))}</span><span class="tab-x" data-close="${esc(t.id)}">×</span></div>`;
  }).join('');
  document.querySelectorAll('.tab').forEach(el => {
    el.onclick = e => {
      if (e.target.dataset.close) { e.stopPropagation(); closeTab(el.dataset.tab); return; }
      activateTab(el.dataset.tab);
    };
    el.ondragstart = e => { e.dataTransfer.setData('text/plain', el.dataset.tab); el.classList.add('dragging'); };
    el.ondragend = () => { el.classList.remove('dragging'); document.querySelectorAll('.tab').forEach(x => x.classList.remove('drop-before', 'drop-after')); };
    el.ondragover = e => { e.preventDefault(); const r = el.getBoundingClientRect(); el.classList.toggle('drop-after', e.clientX > r.left + r.width / 2); el.classList.toggle('drop-before', e.clientX <= r.left + r.width / 2); };
    el.ondragleave = () => el.classList.remove('drop-before', 'drop-after');
    el.ondrop = e => {
      e.preventDefault();
      const from = e.dataTransfer.getData('text/plain'), to = el.dataset.tab;
      if (!from || from === to || from === 'home' || to === 'home') return;
      const fi = tabs.findIndex(x => x.id === from);
      if (fi < 0) return;
      const r = el.getBoundingClientRect(), after = e.clientX > r.left + r.width / 2;
      const [m] = tabs.splice(fi, 1);
      const idx = tabs.findIndex(x => x.id === to);
      tabs.splice(after ? idx + 1 : idx, 0, m);
      renderTabs(); saveUser();
    };
  });
}
/* ===== 面板复用：切换工具不销毁未变化的 iframe / webview ===== */
const paneCache = new Map();
let splitterNodes = [];

function paneOf(id) { return panes.find(p => p.id === id); }
function showToolInPane(id) {
  const existing = panes.find(p => p.itemId === id);
  if (existing) { activePane = existing.id; return 'reuse'; }
  const p = paneOf(activePane) || panes[0];
  if (!p) return 'none';
  if (!p.itemId) { p.itemId = id; return 'empty'; }
  if (panes.length < 3) { const np = addPane(); np.itemId = id; return 'new'; }
  p.itemId = id; return 'replace';
}
function replacedPaneToast(how) {
  if (how !== 'replace') return;
  toast(LANG === 'zh' ? '最多 3 个面板，已替换当前面板' : LANG === 'en' ? 'Max 3 panes, current pane replaced' : 'Max. 3 Bereiche, aktueller Bereich ersetzt');
}
function openTool(item) {
  if (!item) return;
  recordUsage(item.id);
  if (!tabs.some(x => x.id === item.id)) tabs.push({ id: item.id, item, panes: [] });
  const how = showToolInPane(item.id);
  activeTab = item.id;
  $('#homeView').classList.remove('active'); $('#toolView').classList.add('active');
  renderTabs(); renderWorkspace(); saveUser(); renderNav();
  replacedPaneToast(how);
}
function activateTab(id) {
  if (id === 'home') { showHome(); return; }
  if (!tabs.some(x => x.id === id)) return;
  activeTab = id;
  const how = showToolInPane(id);
  $('#homeView').classList.remove('active'); $('#toolView').classList.add('active');
  renderTabs(); renderWorkspace(); saveUser();
  replacedPaneToast(how);
}
function closeTab(id) {
  tabs = tabs.filter(x => x.id !== id);
  panes.forEach(p => { if (p.itemId === id) p.itemId = null; });
  if (activeTab === id) activeTab = 'home';
  renderTabs(); renderWorkspace(); saveUser();
  if (panes.every(p => !p.itemId)) showHome();
}

/* ===== 分屏工作区 ===== */
function addPane() {
  const id = 'p' + (Math.max(0, ...panes.map(p => parseInt(p.id.slice(1)) || 0)) + 1);
  panes.push({ id, itemId: null }); activePane = id;
  return panes[panes.length - 1];
}
function splitPane() {
  if (!$('#toolView').classList.contains('active')) { toast(tr('toastFirstOpen') || '先打开一个工具'); return; }
  if (panes.length >= 3) { toast(LANG === 'zh' ? '最多 3 个面板' : LANG === 'en' ? 'Max 3 panes' : 'Max 3 Bereiche'); return; }
  addPane(); renderWorkspace(); saveUser();
  toast(LANG === 'zh' ? '已新增面板，点标签选择工具' : LANG === 'en' ? 'Pane added, pick a tool tab' : 'Bereich hinzugefügt');
}
function makeSplitter(idx) {
  const sp = document.createElement('div');
  sp.className = 'splitter'; sp.dataset.split = idx;
  sp.onmousedown = startSplit;
  return sp;
}
function buildPaneNode(p) {
  const pid = p.id;
  const pane = document.createElement('div');
  pane.className = 'pane'; pane.dataset.pane = pid;
  if (p.ratio) pane.style.flex = p.ratio;
  pane.onclick = () => { activePane = pid; };
  const item = p.itemId ? DATA.items.find(x => x.id === p.itemId) : null;
  const bar = document.createElement('div'); bar.className = 'pane-bar';
  bar.innerHTML = `<div class="pane-title"><span class="src-dot-sm" style="background:${item ? 'var(--src-' + srcOf(item) + ')' : 'var(--line)'}"></span><h2>${item ? esc(nameOf(item)) : esc(tr('emptyPane') || '空面板')}</h2></div><div class="pane-actions"><button class="pmini" data-act="home">${esc(tr('back'))}</button><button class="pmini" data-act="close">×</button></div>`;
  bar.querySelector('[data-act="home"]').onclick = e => { e.stopPropagation(); showHome(); };
  bar.querySelector('[data-act="close"]').onclick = e => {
    e.stopPropagation();
    const cur = paneOf(pid) || p;
    if (panes.length === 1) { cur.itemId = null; renderWorkspace(); showHome(); return; }
    panes = panes.filter(x => x.id !== pid);
    if (activePane === pid) activePane = panes[0].id;
    renderWorkspace(); saveUser();
  };
  const stage = document.createElement('div'); stage.className = 'pane-stage'; stage.dataset.stage = pid;
  pane.appendChild(bar); pane.appendChild(stage);
  // 先挂到 DOM，面板内部用全局 $('#id') 取元素时才不会为空
  $('#workspace').appendChild(pane);
  if (item) renderPaneContent(p, stage);
  else stage.innerHTML = `<div class="pane-empty">${svgIcon('grid')}<span>${esc(tr('emptyPaneHint') || '点击上方标签，在此面板打开工具')}</span></div>`;
  return { pane, stage, itemId: p.itemId };
}
function renderWorkspace(opts = {}) {
  const ws = $('#workspace');
  const force = new Set(opts.force || []);
  const wanted = [];
  panes.forEach((p, i) => {
    let e = paneCache.get(p.id);
    if (!e || e.itemId !== p.itemId || force.has(p.itemId)) {
      if (e) e.pane.remove();
      e = buildPaneNode(p);
      paneCache.set(p.id, e);
    } else {
      e.pane.style.flex = p.ratio || '';
      e.itemId = p.itemId;
    }
    wanted.push(e.pane);
    if (i < panes.length - 1) {
      if (!splitterNodes[i]) splitterNodes[i] = makeSplitter(i);
      splitterNodes[i].dataset.split = i;
      splitterNodes[i].onmousedown = startSplit;
      wanted.push(splitterNodes[i]);
    }
  });
  for (const [id, e] of paneCache) {
    if (!panes.some(p => p.id === id)) { e.pane.remove(); paneCache.delete(id); }
  }
  splitterNodes.slice(Math.max(0, panes.length - 1)).forEach(sp => { if (sp) sp.remove(); });
  splitterNodes = splitterNodes.slice(0, Math.max(0, panes.length - 1));
  let ref = null;
  for (let i = wanted.length - 1; i >= 0; i--) {
    const node = wanted[i];
    if (node.parentNode !== ws || node.nextSibling !== ref) ws.insertBefore(node, ref);
    ref = node;
  }
  Array.from(ws.children).forEach(ch => { if (!wanted.includes(ch)) ch.remove(); });
}
function startSplit(e) {
  const sp = e.currentTarget, idx = parseInt(sp.dataset.split);
  sp.classList.add('drag'); document.body.style.cursor = 'col-resize';
  const ws = $('#workspace'), box = ws.getBoundingClientRect();
  const move = ev => {
    const pct = Math.max(15, Math.min(85, (ev.clientX - box.left) / box.width * 100));
    panes[idx].ratio = pct + '%'; panes[idx + 1].ratio = (100 - pct) + '%';
    ws.children[idx * 2].style.flex = panes[idx].ratio;
    ws.children[idx * 2 + 2].style.flex = panes[idx + 1].ratio;
    if (panes.length === 3 && idx === 1) ws.children[4].style.flex = panes[1].ratio;
  };
  const up = () => {
    sp.classList.remove('drag'); document.body.style.cursor = '';
    document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
    saveUser();
  };
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
}

/* ===== 工具页注入：主题 + 语言（不重建 iframe，保留表单内容） ===== */
function themePreamble() { return `window.__ZENA_THEME_VARS__=${JSON.stringify(THEME_VARS[THEME] || THEME_VARS.lilac)};`; }
function langPreamble() { return `window.__ZENA_LANG__=${JSON.stringify(LANG)};window.__ZENA_DICT__=${JSON.stringify(injectDict)};`; }
function injectIntoFrame(f) {
  try {
    const d = f.contentDocument;
    if (!d || !d.body) return false;
    if (d.querySelector('style[data-zena-theme]')) return true;
    const s = d.createElement('script');
    s.textContent = themePreamble() + langPreamble() + INJECT_JS;
    (d.head || d.documentElement).appendChild(s);
    return true;
  } catch (e) { return false; }
}
function updateFramesLang(oldLang) {
  document.querySelectorAll('#workspace .pane-stage iframe').forEach(f => {
    try {
      const w = f.contentWindow;
      if (!w || !w.document || !w.document.querySelector('style[data-zena-theme]')) return;
      if (typeof w.__zenaSetLang === 'function') w.__zenaSetLang(oldLang, LANG, injectDict);
    } catch {}
  });
}
function updateFramesTheme() {
  document.querySelectorAll('#workspace .pane-stage iframe').forEach(f => {
    try {
      const w = f.contentWindow;
      if (!w || typeof w.__zenaSetStyle !== 'function') return;
      w.__ZENA_THEME_VARS__ = THEME_VARS[THEME] || THEME_VARS.lilac;
      w.__zenaSetStyle();
    } catch {}
  });
}
function renderPaneContent(p, stageArg) {
  const stage = stageArg || $(`#workspace .pane-stage[data-stage="${p.id}"]`);
  if (!stage) return;
  const item = DATA.items.find(x => x.id === p.itemId);
  if (!item) return;
  stage.innerHTML = ''; stage.classList.remove('panel');
  if (item.type === 'web') {
    if (item.mode === 'local') {
      const f = document.createElement('iframe');
      f.setAttribute('allow', 'clipboard-read; clipboard-write');
      let tries = 0;
      const tryInject = () => { if (!injectIntoFrame(f) && tries++ < 20) setTimeout(tryInject, 200); };
      f.onload = tryInject; setTimeout(tryInject, 100);
      stage.appendChild(f);
      if (item.userOwned) {
        window.api.readUserTool(item.id).then(html => {
          f.srcdoc = html || `<div style="padding:24px;color:#888">${esc(tr('loadFail'))}</div>`;
        });
      } else f.src = item.local;
    } else {
      // 在线服务：加载提示 + 失败重试 + 浏览器打开
      const holder = document.createElement('div'); holder.className = 'webview-wrap';
      holder.innerHTML = `<div class="webv-loading"><span class="webv-spin"></span><span>${esc(tr('loading'))}</span></div>`;
      const w = document.createElement('webview');
      w.setAttribute('src', item.url); w.style.width = '100%'; w.style.height = '100%';
      const loading = holder.querySelector('.webv-loading');
      w.addEventListener('did-finish-load', () => { loading.style.display = 'none'; });
      w.addEventListener('did-fail-load', () => {
        loading.innerHTML = `<div class="webv-fail"><span>${esc(tr('loadFail'))}</span><button class="pmini" data-act="retry">${esc(tr('retry'))}</button><button class="pmini" data-act="external">${esc(tr('external'))}</button></div>`;
        loading.querySelector('[data-act="retry"]').onclick = () => { loading.innerHTML = `<span>${esc(tr('loading'))}</span>`; w.reload(); };
        loading.querySelector('[data-act="external"]').onclick = () => window.api.openExternal(item.url);
        loading.style.display = 'flex';
      });
      holder.appendChild(w); stage.appendChild(holder);
    }
  } else if (item.type === 'memo') renderMemos(stage, item);
  else if (item.type === 'panel') renderBuiltinPanel(stage, item);
  else if (['cmdcheck', 'ximpression', 'importrange'].includes(item.id)) renderPanel(stage, item);
  else renderNote(stage, item);
}

/* ===== 速记面板 ===== */
function renderMemos(stage, item) {
  stage.classList.add('panel');
  const render = () => {
    const list = USER.memos.slice().sort((a, b) => (b.at || 0) - (a.at || 0));
    stage.innerHTML = `<div class="panel-box"><h3>${esc(nameOf(item))}</h3><p class="hint">${esc(tr('memoTip'))}</p>
      <div class="panel-actions"><button class="pmini" id="newMemo">+ ${esc(tr('newMemo'))}</button></div>
      ${list.length ? list.map(m => `<div class="memo-item" data-id="${esc(m.id)}">
        <div class="memo-head"><b>${esc(m.title || tr('memoTitle'))}</b><span>${new Date(m.at || Date.now()).toLocaleString()}</span></div>
        <div class="memo-body">${esc(m.content || tr('emptyMemo'))}</div>
        <div class="memo-actions"><button class="pmini" data-act="edit">${esc(tr('memoSave'))}</button><button class="pmini" data-act="del">${esc(tr('memoDelete'))}</button></div>
        <div class="memo-editor" style="display:none"><input class="memo-title-edit" value="${esc(m.title || '')}" placeholder="${esc(tr('memoTitle'))}"><textarea class="memo-edit">${esc(m.content || '')}</textarea></div>
      </div>`).join('') : `<p class="hint">${esc(tr('emptyMemo'))}</p>`}
      </div>`;
    stage.querySelector('#newMemo').onclick = () => {
      const m = { id: 'm' + Date.now(), title: tr('newMemo'), content: '', at: Date.now() };
      USER.memos.push(m); saveUser(); render();
      const el = stage.querySelector(`[data-id="${m.id}"]`);
      if (el) el.querySelector('[data-act="edit"]').click();
    };
    stage.querySelectorAll('.memo-item').forEach(el => {
      const m = USER.memos.find(x => x.id === el.dataset.id);
      const editBtn = el.querySelector('[data-act="edit"]');
      const editor = el.querySelector('.memo-editor'), area = el.querySelector('.memo-edit'), titleInput = el.querySelector('.memo-title-edit');
      editBtn.onclick = () => {
        if (editor.style.display === 'none') {
          editor.style.display = 'block'; area.focus();
        } else {
          m.title = titleInput.value.trim() || tr('memoTitle'); m.content = area.value; m.at = Date.now();
          saveUser(); render();
        }
      };
      el.querySelector('[data-act="del"]').onclick = () => {
        USER.memos = USER.memos.filter(x => x.id !== m.id); saveUser(); render();
      };
    });
  };
  render();
}

function renderPanel(stage, item) {
  stage.classList.add('panel');
  const p = tr('panel');
  if (item.id === 'cmdcheck') {
    stage.innerHTML = `<div class="panel-box"><h3>${esc(p.urlTitle)}</h3><p class="hint">${esc(p.urlHint)}</p>
      <textarea id="urlInput_${item.id}" placeholder="https://example.com/page1&#10;https://example.com/404">${esc(USER.notes['cmdcheck_urls'] || '')}</textarea>
      <div class="panel-actions"><button class="pmini" id="runCheck_${item.id}">${esc(p.run)}</button><button class="pmini" id="exportCsv_${item.id}">${esc(p.exportCsv)}</button><button class="pmini" id="copyResult_${item.id}">${esc(p.copyResult)}</button></div><div id="result_${item.id}" class="result"></div></div>`;
    let last = [];
    const input = $(`#urlInput_${item.id}`);
    input.oninput = () => { USER.notes['cmdcheck_urls'] = input.value; saveUser(); };
    $(`#runCheck_${item.id}`).onclick = async () => {
      const urls = input.value.split('\n').map(s => s.trim()).filter(Boolean);
      if (!urls.length) return toast(tr('toastNoUrl'));
      $(`#runCheck_${item.id}`).textContent = tr('toastChecking');
      last = await window.api.checkUrls(urls);
      $(`#runCheck_${item.id}`).textContent = p.run;
      $(`#result_${item.id}`).innerHTML = `<table><thead><tr><th>${esc(p.status)}</th><th>${esc(p.url)}</th></tr></thead><tbody>${last.map(r => `<tr><td class="code-${r.code >= 200 && r.code < 300 ? '400' : r.code >= 300 && r.code < 400 ? '300' : 'err'}">${r.code || p.err}</td><td>${esc(r.url)}</td></tr>`).join('')}</tbody></table>`;
      toast(`${tr('toastDone')} ${last.length}`);
    };
    $(`#copyResult_${item.id}`).onclick = () => copy(last.map(r => `${r.url}\t${r.code}`).join('\n'));
    $(`#exportCsv_${item.id}`).onclick = async () => {
      if (!last.length) return toast(tr('toastFirstCheck'));
      const path = await window.api.pickSavePath({ title: p.exportCsv, name: 'url-status.csv', filters: [{ name: 'CSV', extensions: ['csv'] }] });
      if (!path) return;
      await window.api.saveFile(path, 'URL,Status\n' + last.map(r => `"${r.url.replace(/"/g, '""')}",${r.code}`).join('\n'));
      toast(tr('toastExport'));
    };
  } else if (item.id === 'ximpression') {
    const saved = USER.notes['ximp_dates'] || { start: '2026-11-01', end: '2026-11-30' };
    stage.innerHTML = `<div class="panel-box"><h3>${esc(p.xTitle)}</h3><p class="hint">${esc(p.xHint)}</p>
      <div class="panel-row"><label>${esc(p.startDate)}<input type="date" id="xs_${item.id}" value="${esc(saved.start)}"></label><label>${esc(p.endDate)}<input type="date" id="xe_${item.id}" value="${esc(saved.end)}"></label><label>${esc(p.scrolls)}<input type="number" id="xc_${item.id}" value="${esc(USER.notes['ximp_scrolls'] || 30)}" min="1" max="200" style="width:70px"></label></div>
      <div class="panel-actions"><button class="pmini" id="xg_${item.id}">${esc(p.genScript)}</button><button class="pmini" id="xo_${item.id}">${esc(p.copyScript)}</button></div>
      <textarea id="xt_${item.id}" style="min-height:220px;font-family:Consolas,monospace;font-size:11px" readonly>${esc(USER.notes['ximp_script'] || '')}</textarea></div>`;
    const a = $(`#xs_${item.id}`), b = $(`#xe_${item.id}`), c = $(`#xc_${item.id}`);
    [a, b, c].forEach(el => el.oninput = () => { USER.notes['ximp_dates'] = { start: a.value, end: b.value }; USER.notes['ximp_scrolls'] = c.value; saveUser(); });
    const build = () => {
      const s = item.content.replace(/'2026-11-01T00:00:00\+08:00'/g, `'${a.value}T00:00:00+08:00'`).replace(/'2026-11-30T23:59:59\+08:00'/g, `'${b.value}T23:59:59+08:00'`).replace(/const scrollTimes = 30;/, `const scrollTimes = ${c.value || 30};`);
      USER.notes['ximp_script'] = s; $(`#xt_${item.id}`).value = s; saveUser(); return s;
    };
    $(`#xg_${item.id}`).onclick = () => { build(); toast(p.scriptReady); };
    $(`#xo_${item.id}`).onclick = () => copy(build()); build();
  } else {
    stage.innerHTML = `<div class="panel-box"><h3>${esc(p.irTitle)}</h3><p class="hint">${esc(p.irHint)}</p>
      <div class="panel-row"><label style="flex:1;min-width:240px">${esc(p.sheetUrl)}<input type="text" id="iu_${item.id}" value="${esc(USER.notes['imp_url'] || 'https://docs.google.com/spreadsheets/d/1EB7y022dmTWqkpC3QBIHffXJ01K9OrIOgFn9w-XUkxU')}"></label><label>${esc(p.sheetName)}<input type="text" id="is_${item.id}" value="${esc(USER.notes['imp_sheet'] || '视频渠道上线')}"></label><label>${esc(p.range)}<input type="text" id="ir_${item.id}" value="${esc(USER.notes['imp_range'] || 'E122:E1000')}" style="width:90px"></label></div>
      <div class="panel-actions"><button class="pmini" id="ig_${item.id}">${esc(p.genFormula)}</button><button class="pmini" id="io_${item.id}">${esc(p.copyFormula)}</button></div>
      <textarea id="it_${item.id}" style="min-height:60px;font-family:Consolas,monospace;font-size:11px" readonly>${esc(USER.notes['imp_formula'] || '')}</textarea></div>`;
    const iu = $(`#iu_${item.id}`), is = $(`#is_${item.id}`), ir = $(`#ir_${item.id}`);
    [iu, is, ir].forEach(el => el.oninput = () => { USER.notes['imp_url'] = iu.value; USER.notes['imp_sheet'] = is.value; USER.notes['imp_range'] = ir.value; saveUser(); });
    const build = () => { const f = `=ARRAYFORMULA(IMPORTRANGE("${iu.value.trim()}","${is.value.trim()}!${ir.value.trim()}"))`; USER.notes['imp_formula'] = f; $(`#it_${item.id}`).value = f; saveUser(); return f; };
    $(`#ig_${item.id}`).onclick = () => { build(); toast(p.formulaReady); };
    $(`#io_${item.id}`).onclick = () => copy(build()); build();
  }
}
function renderNote(stage, item) {
  stage.classList.add('panel');
  stage.innerHTML = `<div class="panel-box"><h3>${esc(nameOf(item))}</h3><p class="hint">${esc(descOf(item))}</p>
    <div class="panel-actions"><button class="pmini" id="cn_${item.id}">${esc(tr('toastCopied'))}</button></div>
    <div class="note-view">${esc(item.content || item.note || '')}</div>
    <div class="field-note"><label>${esc(tr('myNote'))}</label><textarea id="mn_${item.id}" placeholder="${esc(tr('placeholderNote'))}">${esc(USER.notes[item.id] || '')}</textarea></div></div>`;
  $(`#cn_${item.id}`).onclick = () => copy(item.content || item.note || '');
  $(`#mn_${item.id}`).oninput = e => { USER.notes[item.id] = e.target.value; saveUser(); };
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(tr('toastCopied')); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(tr('toastCopied')); }
}
/* ===== 内置功能面板（文本/命令/热力图/待办/时区/导入/场景/入口/图片） ===== */
function panelShell(stage, title, tip, body, extra = '') {
  stage.classList.add('panel');
  stage.innerHTML = `<div class="panel-box wide"><h3>${esc(title)}</h3><p class="hint">${esc(tip)}</p>${extra}${body}</div>`;
}
function renderBuiltinPanel(stage, item) {
  const map = {
    textkit: renderTextKit, cmdcheat: renderCmdCheat, heatmap: renderHeatmap,
    todo: renderTodo, timezone: renderTimezone, bookmarks: renderBookmarkImport,
    scenes: renderScenes, quicklinks: renderQuickLinks, imagekit: renderImageKit
  };
  const fn = map[item.id];
  if (fn) fn(stage, item); else renderNote(stage, item);
}

function renderTextKit(stage) {
  const p = tr('tk'), tabs = ['regex', 'json', 'dedupe', 'stamp'];
  let cur = USER.notes.tk_tab && tabs.includes(USER.notes.tk_tab) ? USER.notes.tk_tab : 'regex';
  const body = `<div class="tk-tabs">${tabs.map(k => `<button data-tk="${k}" class="${k === cur ? 'active' : ''}">${esc(p[k])}</button>`).join('')}</div><div id="tkBody"></div>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'textkit')), descOf(DATA.items.find(x => x.id === 'textkit')), body);
  const show = () => {
    stage.querySelectorAll('[data-tk]').forEach(b => b.classList.toggle('active', b.dataset.tk === cur));
    const b = $('#tkBody');
    if (cur === 'regex') {
      b.innerHTML = `<div class="tk-row"><label>${esc(p.pattern)}<input id="tkPat" type="text" value="${esc(USER.notes.tk_pat || '')}" placeholder="\\d+"></label><label style="width:90px">${esc(p.flags)}<input id="tkFlags" type="text" value="${esc(USER.notes.tk_flags || '')}" placeholder="gi" style="width:80px"></label></div>
        <textarea id="tkText" placeholder="${esc(p.tkInput)}">${esc(USER.notes.tk_text || '')}</textarea>
        <div class="panel-actions"><button class="pmini" id="tkRun">${esc(p.tkMatch)}</button><button class="pmini" id="tkCopy">${esc(p.tkCopy)}</button></div><div id="tkOut" class="result">${esc(USER.notes.tk_regex_out || '')}</div>`;
      const pat = $('#tkPat'), flags = $('#tkFlags'), text = $('#tkText');
      pat.oninput = () => { USER.notes.tk_pat = pat.value; saveUser(); };
      flags.oninput = () => { USER.notes.tk_flags = flags.value; saveUser(); };
      text.oninput = () => { USER.notes.tk_text = text.value; saveUser(); };
      const run = () => {
        try {
          const re = new RegExp(pat.value, flags.value.includes('g') ? flags.value : flags.value + 'g');
          const out = [...text.value.matchAll(re)].map((m, i) => `${i + 1}. ${m[0]}  @${m.index}`);
          USER.notes.tk_regex_out = out.length ? out.join('\n') : p.tkNoMatch;
          $('#tkOut').textContent = USER.notes.tk_regex_out;
        } catch (e) { USER.notes.tk_regex_out = e.message; $('#tkOut').textContent = e.message; }
        saveUser();
      };
      $('#tkRun').onclick = run; $('#tkCopy').onclick = () => copy($('#tkOut').textContent);
    } else if (cur === 'json') {
      b.innerHTML = `<textarea id="tkJson" style="min-height:230px;font-family:Consolas,monospace;font-size:11.5px" placeholder='{"key": "value"}'>${esc(USER.notes.tk_json || '')}</textarea>
        <div class="panel-actions"><button class="pmini" id="tkPretty">${esc(p.tkFormat)}</button><button class="pmini" id="tkMin">${esc(p.tkMin || 'Minify')}</button><button class="pmini" id="tkJsonCopy">${esc(p.tkCopy)}</button></div><div id="tkJsonOut" class="result">${esc(USER.notes.tk_json_out || '')}</div>`;
      const ta = $('#tkJson'); ta.oninput = () => { USER.notes.tk_json = ta.value; saveUser(); };
      const fmt = min => { try { const o = JSON.parse(ta.value); USER.notes.tk_json_out = min ? JSON.stringify(o) : JSON.stringify(o, null, 2); } catch (e) { USER.notes.tk_json_out = e.message; } $('#tkJsonOut').textContent = USER.notes.tk_json_out; saveUser(); };
      $('#tkPretty').onclick = () => fmt(false); $('#tkMin').onclick = () => fmt(true);
      $('#tkJsonCopy').onclick = () => copy($('#tkJsonOut').textContent);
    } else if (cur === 'dedupe') {
      b.innerHTML = `<p class="hint">${esc(p.tkDedupeTip)}</p><textarea id="tkDed" style="min-height:230px">${esc(USER.notes.tk_dedupe || '')}</textarea>
        <div class="panel-actions"><button class="pmini" id="tkDedRun">${esc(p.tkDedupeRun)}</button><button class="pmini" id="tkDedCopy">${esc(p.tkCopy)}</button></div><div id="tkDedOut" class="result">${esc(USER.notes.tk_dedupe_out || '')}</div>`;
      const ta = $('#tkDed'); ta.oninput = () => { USER.notes.tk_dedupe = ta.value; saveUser(); };
      $('#tkDedRun').onclick = () => { const seen = new Set(); USER.notes.tk_dedupe_out = ta.value.split('\n').filter(x => { const k = x.trim(); if (!k || seen.has(k)) return false; seen.add(k); return true; }).join('\n'); $('#tkDedOut').textContent = USER.notes.tk_dedupe_out; saveUser(); };
      $('#tkDedCopy').onclick = () => copy($('#tkDedOut').textContent);
    } else {
      b.innerHTML = `<p class="hint">${esc(p.tkStampTip)}</p><div class="tk-row"><label>${esc(p.tkStampToDate)}<input id="tsIn" type="text" placeholder="1764748800"></label><label style="width:60px">&nbsp;</label></div>
        <div class="tk-row"><label>${esc(p.tkDateToStamp)}<input id="tdIn" type="text" placeholder="2026-12-03 12:00:00"></label></div>
        <div class="panel-actions"><button class="pmini" id="tsRun">${esc(p.tkStamp)}</button><button class="pmini" id="tsNow">${esc(p.tkStampNow)}</button><button class="pmini" id="tsCopy">${esc(p.tkCopy)}</button></div><div id="tsOut" class="result">${esc(USER.notes.tk_stamp_out || '')}</div>`;
      $('#tsRun').onclick = () => {
        const v = $('#tsIn').value.trim(), lines = [];
        if (v) { const n = Number(v), ms = v.length >= 13 ? n : n * 1000; lines.push(`${esc(p.tkStampToDate)}: ${new Date(ms).toLocaleString(locale())}`); }
        const d = new Date($('#tdIn').value.trim().replace(/-/g, '/'));
        if (!isNaN(d.getTime())) lines.push(`${esc(p.tkDateToStamp)}: ${Math.floor(d.getTime() / 1000)} / ${d.getTime()}`);
        USER.notes.tk_stamp_out = lines.join('\n') || '—'; $('#tsOut').textContent = USER.notes.tk_stamp_out; saveUser();
      };
      $('#tsNow').onclick = () => { USER.notes.tk_stamp_out = `${Date.now()} ms\n${Math.floor(Date.now() / 1000)} s\n${new Date().toLocaleString(locale())}`; $('#tsOut').textContent = USER.notes.tk_stamp_out; saveUser(); };
      $('#tsCopy').onclick = () => copy($('#tsOut').textContent);
    }
  };
  stage.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { cur = b.dataset.tk; USER.notes.tk_tab = cur; saveUser(); show(); });
  show();
}

const CMD_GROUPS = [
  { group: 'yt-dlp', items: [
    ['下载单个视频', 'yt-dlp "URL"'],
    ['下载并转为 MP3', 'yt-dlp -x --audio-format mp3 "URL"'],
    ['下载最高画质', 'yt-dlp -f "bestvideo+bestaudio/best" --merge-output-format mp4 "URL"'],
    ['下载字幕', 'yt-dlp --write-subs --sub-langs "de,en" --skip-download "URL"'],
    ['下载播放列表', 'yt-dlp --yes-playlist "URL"'],
    ['只列格式不下载', 'yt-dlp -F "URL"']
  ]},
  { group: 'ffmpeg', items: [
    ['压缩视频 (H.264)', 'ffmpeg -i in.mp4 -c:v libx264 -crf 28 -c:a copy out.mp4'],
    ['转为 WebP', 'ffmpeg -i in.png -c:v libwebp -quality 80 out.webp'],
    ['图片改尺寸', 'ffmpeg -i in.png -vf scale=1280:-1 out.png'],
    ['去音频', 'ffmpeg -i in.mp4 -an -c copy out.mp4'],
    ['提取音频', 'ffmpeg -i in.mp4 -vn -c:a copy out.m4a'],
    ['GIF 转 MP4', 'ffmpeg -i in.gif -movflags faststart -pix_fmt yuv420p out.mp4']
  ]},
  { group: 'git', items: [
    ['查看状态', 'git status --short'],
    ['撤销未提交改动', 'git checkout -- .'],
    ['查看最近提交', 'git log --oneline -5'],
    ['强制推送', 'git push -f origin main'],
    ['同步远程并变基', 'git pull --rebase'],
    ['清理已合并分支', 'git branch --merged | grep -v "*" | xargs git branch -d']
  ]},
  { group: 'npm / node', items: [
    ['换国内源安装', 'npm install --registry=https://registry.npmmirror.com'],
    ['清缓存', 'npm cache clean --force'],
    ['查看全局包', 'npm ls -g --depth=0'],
    ['用 npx 运行', 'npx package-name'],
    ['清 Electron 缓存', 'npm run build -- --clean']
  ]}
];
function renderCmdCheat(stage) {
  const p = tr('cc');
  const savedKw = USER.notes.cc_kw || '';
  const body = `<input id="ccSearch" type="text" value="${esc(savedKw)}" placeholder="${esc(p.ccSearch)}" style="width:100%;margin-bottom:10px"><div id="ccList"></div>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'cmdcheat')), descOf(DATA.items.find(x => x.id === 'cmdcheat')), body);
  const draw = kw => {
    kw = kw.trim().toLowerCase();
    let html = '', n = 0;
    CMD_GROUPS.forEach(g => {
      const rows = g.items.filter(([label, cmd]) => !kw || (label + cmd + g.group).toLowerCase().includes(kw));
      if (!rows.length) return;
      n += rows.length;
      html += `<div class="cc-group"><div class="cc-group-title">${esc(g.group)}</div>${rows.map(([label, cmd]) => `<div class="cc-row"><div><div class="cc-label">${esc(label)}</div><code>${esc(cmd)}</code></div><button class="pmini" data-cmd="${esc(cmd)}">${esc(p.ccCopy)}</button></div>`).join('')}</div>`;
    });
    $('#ccList').innerHTML = html || `<p class="hint">${esc(p.ccEmpty)}</p>`;
    $('#ccList').querySelectorAll('[data-cmd]').forEach(b => b.onclick = () => copy(b.dataset.cmd));
  };
  $('#ccSearch').oninput = e => { USER.notes.cc_kw = e.target.value; saveUser(); draw(e.target.value); };
  draw(savedKw);
}

function renderHeatmap(stage) {
  const p = tr('hm'), usage = USER.usage || {};
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    days.push({ key, count: (USER.history && USER.history[key]) || 0, label: `${d.getMonth() + 1}/${d.getDate()}` });
  }
  const total = days.reduce((s, d) => s + d.count, 0), active = days.filter(d => d.count > 0).length;
  const top = Object.entries(usage).sort((a, b) => (b[1].count || 0) - (a[1].count || 0)).slice(0, 5);
  const max = Math.max(1, ...days.map(d => d.count));
  const body = total
    ? `<div class="hm-stats"><span>${esc(p.hmTotal)} <b>${total}</b></span><span>${esc(p.hmDays)} <b>${active}</b></span></div>
       <div class="hm-grid">${days.map(d => `<div class="hm-cell" style="opacity:${d.count ? 0.25 + 0.75 * d.count / max : 0.08}" title="${d.key}: ${d.count}">${d.label}</div>`).join('')}</div>
       <div class="hm-top"><div class="cc-group-title">${esc(p.hmTop)}</div>${top.map(([id, u]) => `<div class="hm-top-row"><span>${esc(nameOf(DATA.items.find(x => x.id === id) || { id, name: id }))}</span><b>${u.count}</b></div>`).join('')}</div>`
    : `<p class="hint">${esc(p.hmNone)}</p>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'heatmap')), p.hmTip, body);
}

function renderTodo(stage) {
  const p = tr('todo');
  if (!Array.isArray(USER.todos)) USER.todos = [];
  const body = `<div class="todo-add"><input id="todoIn" type="text" value="${esc(USER.notes.todo_draft || '')}" placeholder="${esc(p.todoPlaceholder)}"><button class="pmini" id="todoAdd">${esc(p.todoNew)}</button></div><div id="todoList"></div>`;
  const extra = `<div class="panel-actions"><button class="pmini" id="todoClear">${esc(p.todoClear)}</button></div>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'todo')), '', body, extra);
  const draw = () => {
    const list = USER.todos;
    $('#todoList').innerHTML = list.length ? list.map((t, i) => `<div class="todo-row${t.done ? ' done' : ''}"><span class="todo-check" data-i="${i}">${t.done ? '✓' : ''}</span><span class="todo-text">${esc(t.text)}</span><button class="pmini" data-del="${i}">×</button></div>`).join('') : `<p class="hint">${esc(p.todoEmpty)}</p>`;
    $('#todoList').querySelectorAll('[data-i]').forEach(el => el.onclick = () => { USER.todos[+el.dataset.i].done = !USER.todos[+el.dataset.i].done; saveUser(); draw(); });
    $('#todoList').querySelectorAll('[data-del]').forEach(el => el.onclick = () => { USER.todos.splice(+el.dataset.del, 1); saveUser(); draw(); });
  };
  $('#todoAdd').onclick = () => { const v = $('#todoIn').value.trim(); if (!v) return; USER.todos.push({ text: v, done: false, at: Date.now() }); $('#todoIn').value = ''; USER.notes.todo_draft = ''; saveUser(); draw(); };
  $('#todoIn').oninput = e => { USER.notes.todo_draft = e.target.value; saveUser(); };
  $('#todoIn').onkeydown = e => { if (e.key === 'Enter') $('#todoAdd').click(); };
  $('#todoClear').onclick = () => { USER.todos = USER.todos.filter(t => !t.done); saveUser(); draw(); };
  draw();
}

function renderTimezone(stage) {
  const p = tr('tz');
  const body = `<div class="tz-grid"><div class="tz-card"><div class="tz-city">${esc(p.tzCn)}</div><div class="tz-time" id="tzCn">--:--:--</div><div class="tz-date" id="tzCnDate"></div></div><div class="tz-card"><div class="tz-city">${esc(p.tzDe)}</div><div class="tz-time" id="tzDe">--:--:--</div><div class="tz-date" id="tzDeDate"></div><div class="tz-season" id="tzSeason"></div></div></div><div class="tz-diff">${esc(p.tzDiff)} <b id="tzDiff">—</b></div><p class="hint">${esc(p.tzHint)}</p>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'timezone')), '', body);
  const tick = () => {
    const now = new Date();
    const cn = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
    const de = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
    const cnDate = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).format(now);
    const deDate = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).format(now);
    const off = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Berlin', timeZoneName: 'shortOffset' }).formatToParts(now).find(x => x.type === 'timeZoneName')?.value || '';
    $('#tzCn').textContent = cn; $('#tzDe').textContent = de;
    $('#tzCnDate').textContent = cnDate; $('#tzDeDate').textContent = deDate;
    $('#tzSeason').textContent = off.includes('+2') ? p.tzSummer : p.tzWinter;
    $('#tzDiff').textContent = off.includes('+2') ? '6h' : '7h';
  };
  tick();
  if (stage._tzTimer) clearInterval(stage._tzTimer);
  stage._tzTimer = setInterval(() => { if (document.body.contains(stage)) tick(); else clearInterval(stage._tzTimer); }, 1000);
}

function renderBookmarkImport(stage) {
  const p = tr('bm');
  const body = `<button class="pmini" id="bmPick">${esc(p.bmPick)}</button><p class="hint" id="bmStatus">${esc(p.bmTip)}</p><div id="bmList"></div><div class="panel-actions"><button class="pmini primary" id="bmRun" style="display:none"></button></div>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'bookmarks')), '', body);
  let found = [];
  $('#bmPick').onclick = async () => {
    const path = await window.api.pickHtmlPath();
    if (!path) return;
    const html = await window.api.readFile(path) || '';
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const existing = new Set(DATA.items.map(i => i.url).filter(Boolean));
    found = [...doc.querySelectorAll('a[href]')].map(a => ({ name: (a.textContent || '').trim().slice(0, 60) || a.href, url: a.href }))
      .filter(x => /^https?:/i.test(x.url) && !existing.has(x.url));
    const seen = new Set(); found = found.filter(x => { if (seen.has(x.url)) return false; seen.add(x.url); return true; });
    $('#bmStatus').textContent = found.length ? p.bmFound.replace('N', found.length) : p.bmNone;
    $('#bmList').innerHTML = found.slice(0, 200).map((x, i) => `<div class="bm-row"><input type="checkbox" data-bm="${i}" checked><span>${esc(x.name)}</span><code>${esc(x.url.slice(0, 80))}</code></div>`).join('');
    const run = $('#bmRun'); run.style.display = found.length ? '' : 'none'; run.textContent = p.bmImport.replace('N', found.length);
  };
  $('#bmRun').onclick = async () => {
    const picked = [...$('#bmList').querySelectorAll('[data-bm]:checked')].map(el => found[+el.dataset.bm]);
    if (!picked.length) return;
    for (const x of picked) {
      const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
      USER.customItems.push({ id, name: x.name, cat: '链接与 UTM', type: 'web', url: x.url, tags: ['书签导入'], mode: 'online', custom: true });
    }
    saveUser(); await reloadData(); toast(p.bmDone.replace('N', picked.length));
    $('#bmList').innerHTML = ''; $('#bmRun').style.display = 'none';
  };
}

function renderScenes(stage) {
  const p = tr('sc');
  if (!Array.isArray(USER.scenes)) USER.scenes = [];
  const body = `<div class="sc-add"><input id="scName" type="text" value="${esc(USER.notes.sc_draft || '')}" placeholder="${esc(p.scName)}"><button class="pmini" id="scSave">${esc(p.scNew)}</button></div><div id="scList"></div>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'scenes')), p.scTip, body);
  const draw = () => {
    $('#scList').innerHTML = USER.scenes.length ? USER.scenes.map((s, i) => `<div class="sc-row"><div><b>${esc(s.name)}</b><span class="sc-meta">${(s.tabs || []).length} ${esc(p.scTabs)} · ${(s.panes || []).length} ${esc(p.scPanes)}</span></div><div><button class="pmini" data-load="${i}">${esc(p.scLoad)}</button><button class="pmini" data-del="${i}">${esc(p.scDel)}</button></div></div>`).join('') : `<p class="hint">${esc(p.scEmpty)}</p>`;
    $('#scList').querySelectorAll('[data-load]').forEach(el => el.onclick = () => {
      const s = USER.scenes[+el.dataset.load];
      tabs = s.tabs.filter(id => id === 'home' || DATA.items.some(i => i.id === id)).map(id => ({ id, item: DATA.items.find(i => i.id === id) || null }));
      if (!tabs.some(t => t.id === 'home')) tabs.unshift({ id: 'home', item: null });
      panes = (s.panes || []).filter(pn => pn && pn.id);
      if (!panes.length) panes = [{ id: 'p1', itemId: null }];
      activeTab = tabs.length > 1 ? tabs[1].id : 'home'; activePane = panes[0].id;
      saveUser(); renderTabs(); renderWorkspace(); toast(p.scLoaded);
    });
    $('#scList').querySelectorAll('[data-del]').forEach(el => el.onclick = () => { USER.scenes.splice(+el.dataset.del, 1); saveUser(); draw(); });
  };
  $('#scSave').onclick = () => {
    const name = $('#scName').value.trim() || new Date().toLocaleString(locale());
    USER.scenes.push({ name, tabs: tabs.map(t => t.id), panes: panes.map(pn => ({ ...pn })), at: Date.now() });
    $('#scName').value = ''; USER.notes.sc_draft = ''; saveUser(); draw(); toast(p.scSaved);
  };
  $('#scName').oninput = e => { USER.notes.sc_draft = e.target.value; saveUser(); };
  draw();
}

const DEFAULT_LINKS = [
  ['Google Analytics', 'https://analytics.google.com/'],
  ['Google Search Console', 'https://search.google.com/search-console'],
  ['YouTube Studio', 'https://studio.youtube.com/'],
  ['Google Ads', 'https://ads.google.com/'],
  ['Gmail', 'https://mail.google.com/'],
  ['Looker Studio', 'https://lookerstudio.google.com/'],
  ['ChatGPT', 'https://chatgpt.com/'],
  ['GitHub', 'https://github.com/']
];
function renderQuickLinks(stage) {
  const p = tr('ql');
  if (!Array.isArray(USER.quicklinks)) USER.quicklinks = DEFAULT_LINKS.map(([name, url]) => ({ name, url }));
  const body = `<div id="qlGrid" class="ql-grid"></div><div class="ql-web"><div id="qlWebHead"></div><div id="qlWebBox"></div></div>`;
  const extra = `<div class="panel-actions"><button class="pmini" id="qlAdd">${esc(p.qlAdd)}</button></div>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'quicklinks')), p.qlTip, body, extra);
  const lastOpen = USER.notes.ql_open && USER.quicklinks.find(l => l.url === USER.notes.ql_open);
  if (lastOpen) {
    $('#qlWebHead').textContent = lastOpen.name;
    $('#qlWebBox').innerHTML = `<webview src="${esc(lastOpen.url)}" style="width:100%;height:100%;border:0"></webview>`;
  }
  const draw = () => {
    $('#qlGrid').innerHTML = USER.quicklinks.map((l, i) => `<button class="ql-item" data-i="${i}"><span>${esc(l.name)}</span><small>${esc(l.url.replace(/^https?:\/\//, '').split('/')[0])}</small><span class="ql-del" data-del="${i}">×</span></button>`).join('') || `<p class="hint">${esc(p.qlEmpty)}</p>`;
    $('#qlGrid').querySelectorAll('.ql-item').forEach(el => el.onclick = e => {
      if (e.target.dataset.del !== undefined) { USER.quicklinks.splice(+e.target.dataset.del, 1); saveUser(); draw(); return; }
      const l = USER.quicklinks[+el.dataset.i];
      USER.notes.ql_open = l.url; saveUser();
      $('#qlWebHead').textContent = l.name;
      $('#qlWebBox').innerHTML = `<webview src="${esc(l.url)}" style="width:100%;height:100%;border:0"></webview>`;
    });
  };
  $('#qlAdd').onclick = () => { const name = prompt(tr('lblName')); const url = prompt(tr('lblUrl')); if (name && url) { USER.quicklinks.push({ name, url: /^https?:/i.test(url) ? url : 'https://' + url }); saveUser(); draw(); } };
  draw();
}

function renderImageKit(stage) {
  const p = tr('ik');
  const qv = Number(USER.notes.ik_q || 80), sv = Number(USER.notes.ik_s || 100), fv = USER.notes.ik_f || 'image/webp';
  const body = `<div class="ik-row"><button class="pmini" id="ikPick">${esc(p.ikPick)}</button><label>${esc(p.ikQuality)} <input type="range" id="ikQ" min="30" max="100" value="${qv}"><span id="ikQv">${qv}</span></label><label>${esc(p.ikScale)} <input type="range" id="ikS" min="20" max="100" value="${sv}"><span id="ikSv">${sv}%</span></label><label>${esc(p.ikFormat)} <select id="ikF">${['image/webp', 'image/jpeg', 'image/png'].map(f => `<option${f === fv ? ' selected' : ''}>${f}</option>`).join('')}</select></label></div>
    <div class="panel-actions"><button class="pmini primary" id="ikRun">${esc(p.ikRun)}</button></div><div id="ikOut" class="ik-out"><p class="hint">${esc(p.ikEmpty)}</p></div>`;
  panelShell(stage, nameOf(DATA.items.find(x => x.id === 'imagekit')), p.ikTip, body);
  let img = null;
  $('#ikQ').oninput = e => { $('#ikQv').textContent = e.target.value; USER.notes.ik_q = e.target.value; saveUser(); };
  $('#ikS').oninput = e => { $('#ikSv').textContent = e.target.value + '%'; USER.notes.ik_s = e.target.value; saveUser(); };
  $('#ikF').onchange = e => { USER.notes.ik_f = e.target.value; saveUser(); };
  $('#ikPick').onclick = () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const fr = new FileReader();
      fr.onload = () => { const im = new Image(); im.onload = () => { img = im; $('#ikOut').innerHTML = `<div class="ik-compare"><div><span>${esc(p.ikOriginal)}</span><img src="${fr.result}"></div><div><span>${esc(p.ikPreview)}</span><img id="ikPreview"></div></div>`; }; im.src = fr.result; };
      fr.readAsDataURL(f);
    };
    inp.click();
  };
  $('#ikRun').onclick = () => {
    if (!img) return toast(p.ikEmpty);
    const fmt = $('#ikF').value, q = +$('#ikQ').value / 100, s = +$('#ikS').value / 100;
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    const data = cv.toDataURL(fmt, q);
    $('#ikPreview').src = data;
    $('#ikOut').insertAdjacentHTML('beforeend', `<div class="panel-actions"><span class="hint">${esc(p.ikResult)} · ${Math.round(data.length * 0.75 / 1024)} KB</span><a class="pmini" download="zena-image.${fmt.includes('png') ? 'png' : fmt.includes('webp') ? 'webp' : 'jpg'}" href="${data}">${esc(p.ikDownload)}</a></div>`);
    toast(p.ikDone);
  };
}

/* ===== 工具管理：添加 / 更新 / 编辑 / 删除 + 速记备份 ===== */
let addMode = 'url', editingItem = null, pickedHtml = '';

function bindToolManager() {
  $('#addMenu').innerHTML = `<button data-act="add">＋ ${esc(tr('addTool'))}</button><div class="sep"></div><button data-act="backup">${esc(tr('backupMemos'))}</button><button data-act="restore">${esc(tr('restoreMemos'))}</button>`;
  $('#addMenu').querySelectorAll('button').forEach(b => b.onclick = async () => {
    closeMenus();
    if (b.dataset.act === 'add') openAddDialog();
    else if (b.dataset.act === 'backup') await backupMemos();
    else await restoreMemos();
  });
  $('#addTabs').querySelectorAll('button').forEach(b => b.onclick = () => setAddMode(b.dataset.mode));
  $('#addClose').onclick = closeAddDialog;
  $('#fCancel').onclick = closeAddDialog;
  $('#fSave').onclick = saveToolFromDialog;
  $('#addOverlay').onclick = e => { if (e.target.id === 'addOverlay') closeAddDialog(); };
  $('#fFetch').onclick = fetchInfo;
  $('#fPick').onclick = pickHtmlFile;
  document.addEventListener('contextmenu', e => {
    const card = e.target.closest('.card');
    if (!card) return;
    e.preventDefault();
    showCtxMenu(e, card.dataset.id);
  });
}
function closeAddDialog() { $('#addOverlay').classList.remove('open'); editingItem = null; }
function setAddMode(mode) {
  addMode = mode;
  $('#addTabs').querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  $('#rowUrl').style.display = mode === 'url' ? '' : 'none';
  $('#rowFile').style.display = mode === 'file' ? '' : 'none';
  $('#fFetch').style.display = mode === 'url' ? '' : 'none';
  $('#rowMode').style.display = (mode === 'file' || (editingItem && !editingItem.custom)) ? 'none' : '';
  if (mode === 'file') document.querySelector('input[name="fMode"][value="local"]').checked = true;
}
function openAddDialog(item = null) {
  editingItem = item; pickedHtml = '';
  $('#addModalTitle').textContent = item ? tr('editTitle') : tr('addTitle');
  const tabs = $('#addTabs').querySelectorAll('button');
  tabs[0].textContent = tr('addByUrl'); tabs[1].textContent = tr('addByFile'); tabs[2].textContent = tr('addManual');
  $('#lblUrl').textContent = tr('lblUrl'); $('#lblFile').textContent = tr('lblFile');
  $('#lblName').textContent = tr('lblName'); $('#lblCat').textContent = tr('lblCat');
  $('#lblTags').textContent = tr('lblTags'); $('#lblDesc').textContent = tr('lblDesc');
  $('#lblMode').textContent = tr('lblMode'); $('#lblLocal').textContent = tr('localSrc'); $('#lblOnline').textContent = tr('onlineOpen');
  $('#fFetch').textContent = tr('fetchInfo'); $('#fPick').textContent = tr('pickFile');
  $('#fFileName').textContent = tr('noFile'); $('#fCancel').textContent = tr('btnCancel'); $('#fSave').textContent = tr('btnSave');
  $('#fUrl').placeholder = tr('urlPlaceholder');
  $('#fUrl').value = item ? (item.url || '') : '';
  $('#fName').value = item ? nameOf(item) : '';
  $('#fTags').value = item ? (item.tags || []).join(', ') : '';
  $('#fDesc').value = item ? descOf(item) : '';
  $('#fCat').innerHTML = DATA.categories.map(c => `<option value="${esc(c)}">${esc(catName(c))}</option>`).join('');
  $('#fCat').value = item ? item.cat : (DATA.categories.includes(currentCat) ? currentCat : DATA.categories[0]);
  tabs.forEach(b => { b.disabled = !!item; });
  setAddMode(item ? (item.mode === 'local' ? 'manual' : 'url') : 'url');
  $('#addOverlay').classList.add('open');
}
async function fetchInfo() {
  const url = $('#fUrl').value.trim();
  if (!url) return toast(tr('toastNeedUrl'));
  const meta = await window.api.fetchMeta(url);
  if (!meta || !meta.title) return toast(tr('toastFetchFail'));
  if (!$('#fName').value.trim()) $('#fName').value = meta.title.slice(0, 60);
  if (!$('#fDesc').value.trim()) $('#fDesc').value = meta.description || '';
}
async function pickHtmlFile() {
  const p = await window.api.pickHtmlPath();
  if (!p) return;
  pickedHtml = await window.api.readFile(p) || '';
  const base = p.split(/[\\/]/).pop();
  $('#fFileName').textContent = base;
  if (!$('#fName').value.trim()) $('#fName').value = base.replace(/\.html?$/i, '');
}
async function saveToolFromDialog() {
  const name = $('#fName').value.trim();
  if (!name) return toast(tr('toastNeedUrl'));
  const cat = $('#fCat').value;
  const tags = $('#fTags').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
  const desc = $('#fDesc').value.trim();
  const url = $('#fUrl').value.trim();
  if (editingItem) {
    USER.metaOverrides[editingItem.id] = { name, desc, tags, cat };
    saveUser(); await reloadData({ force: [editingItem.id] });
    closeAddDialog(); toast(tr('toastUpdated')); return;
  }
  const id = 'u' + Date.now().toString(36);
  let mode = document.querySelector('input[name="fMode"]:checked').value;
  if (addMode === 'file') {
    if (!pickedHtml) return toast(tr('toastFetchFail'));
    mode = 'local';
  } else if (mode === 'local') {
    if (!url) return toast(tr('toastNeedUrl'));
    const r = await window.api.fetchSource(url);
    if (r && r.html) pickedHtml = r.html;
    else { toast(tr('toastFetchFail')); mode = 'online'; }
  }
  if (mode === 'local') await window.api.saveUserTool(id, pickedHtml, {});
  USER.customItems.push({ id, name, cat, type: 'web', url, tags, desc, mode, custom: true });
  saveUser(); await reloadData();
  closeAddDialog(); toast(tr('toastAdded'));
}
async function reloadData(opts = {}) {
  DATA = await window.api.getData();
  tabs.forEach(t => { if (t.id !== 'home') t.item = DATA.items.find(x => x.id === t.id) || t.item; });
  applyStaticText(); renderLangMenu(); renderThemeMenu(); renderNav(); renderTabs(); render(); renderWorkspace(opts);
}
function showCtxMenu(e, id) {
  const item = DATA.items.find(x => x.id === id);
  if (!item) return;
  const m = $('#ctxMenu');
  const updatable = item.userOwned || item.custom || (item.type === 'web' && item.url && item.mode === 'local');
  m.innerHTML = `${updatable ? `<button data-act="update">${esc(tr('ctxUpdate'))}</button>` : ''}
    <button data-act="edit">${esc(tr('ctxEdit'))}</button><div class="sep"></div>
    ${item.custom ? `<button data-act="delete" class="danger">${esc(tr('ctxDelete'))}</button>` : item.userOwned ? `<button data-act="reset" class="danger">${esc(tr('ctxReset'))}</button>` : ''}`;
  m.style.left = Math.min(e.clientX, window.innerWidth - 180) + 'px';
  m.style.top = Math.min(e.clientY, window.innerHeight - 130) + 'px';
  m.classList.add('open');
  m.querySelectorAll('button').forEach(b => b.onclick = async () => { closeMenus(); await ctxAction(b.dataset.act, item); });
}
async function ctxAction(act, item) {
  if (act === 'edit') return openAddDialog(item);
  if (act === 'update') {
    if (!item.url) return toast(tr('toastFetchFail'));
    const r = await window.api.fetchSource(item.url);
    if (!r || !r.html) return toast(tr('toastFetchFail'));
    await window.api.saveUserTool(item.id, r.html, { overrides: !item.custom });
    if (item.custom) {
      const c = USER.customItems.find(x => x.id === item.id); if (c) c.mode = 'local';
    } else USER.overrides[item.id] = true;
    saveUser(); await reloadData({ force: [item.id] }); toast(tr('toastUpdated'));
  } else if (act === 'delete' || act === 'reset') {
    await window.api.deleteUserTool(item.id, !!item.custom);
    if (act === 'delete') USER.customItems = USER.customItems.filter(x => x.id !== item.id);
    else { delete USER.overrides[item.id]; if (USER.metaOverrides) delete USER.metaOverrides[item.id]; }
    tabs = tabs.filter(x => x.id !== item.id);
    panes.forEach(p => { if (p.itemId === item.id) p.itemId = null; });
    if (activeTab === item.id) activeTab = 'home';
    saveUser(); await reloadData();
    toast(act === 'delete' ? tr('toastDeleted') : tr('toastReset'));
  }
}
async function backupMemos() {
  const p = await window.api.pickSavePath({ title: tr('backupMemos'), name: 'zena-memos.json' });
  if (!p) return;
  await window.api.saveFile(p, JSON.stringify({ app: 'Zena Hub', memos: USER.memos, favorites: USER.favorites, notes: USER.notes, exportedAt: new Date().toISOString() }, null, 2));
  toast(tr('toastBackedUp'));
}
async function restoreMemos() {
  const p = await window.api.pickOpenPath();
  if (!p) return;
  const raw = await window.api.readFile(p);
  try {
    const o = JSON.parse(raw);
    if (!o || !Array.isArray(o.memos)) throw new Error('bad');
    USER.memos = o.memos;
    if (Array.isArray(o.favorites)) USER.favorites = o.favorites;
    if (o.notes && typeof o.notes === 'object') USER.notes = o.notes;
    saveUser(); renderNav(); render(); toast(tr('toastRestored'));
  } catch { toast(tr('toastImportFail')); }
}
init();
