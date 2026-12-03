let DATA, USER = { favorites: [], notes: {}, usage: {}, memos: [], customItems: [], overrides: {}, metaOverrides: {}, tabs: null, panes: null };
let currentCat = '全部', keyword = '';
let LANG = getLang(), THEME = 'lilac';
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
function openTool(item) {
  if (!item) return;
  recordUsage(item.id);
  let t = tabs.find(x => x.id === item.id);
  if (!t) { t = { id: item.id, item, panes: [] }; tabs.push(t); }
  const p = panes.find(x => x.id === activePane) || panes[0];
  p.itemId = item.id;
  activeTab = item.id;
  $('#homeView').classList.remove('active'); $('#toolView').classList.add('active');
  renderTabs(); renderWorkspace(); saveUser(); renderNav();
}
function activateTab(id) {
  if (id === 'home') { showHome(); return; }
  activeTab = id;
  const t = tabs.find(x => x.id === id);
  if (!t) return;
  let p = panes.find(x => x.id === activePane);
  if (p && p.itemId && p.itemId !== id && panes.length < 3) p = addPane();
  if (!p) p = panes[0];
  p.itemId = id;
  $('#homeView').classList.remove('active'); $('#toolView').classList.add('active');
  renderTabs(); renderWorkspace(); saveUser();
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
function renderWorkspace() {
  const ws = $('#workspace'); ws.innerHTML = '';
  panes.forEach((p, i) => {
    const pane = document.createElement('div');
    pane.className = 'pane'; pane.dataset.pane = p.id;
    if (p.ratio) pane.style.flex = p.ratio;
    pane.onclick = () => { activePane = p.id; };
    const item = p.itemId ? DATA.items.find(x => x.id === p.itemId) : null;
    const bar = document.createElement('div'); bar.className = 'pane-bar';
    bar.innerHTML = `<div class="pane-title"><span class="src-dot-sm" style="background:${item ? 'var(--src-' + srcOf(item) + ')' : 'var(--line)'}"></span><h2>${item ? esc(nameOf(item)) : esc(tr('emptyPane') || '空面板')}</h2></div><div class="pane-actions"><button class="pmini" data-act="home">${esc(tr('back'))}</button><button class="pmini" data-act="close">×</button></div>`;
    bar.querySelector('[data-act="home"]').onclick = e => { e.stopPropagation(); showHome(); };
    bar.querySelector('[data-act="close"]').onclick = e => {
      e.stopPropagation();
      if (panes.length === 1) { p.itemId = null; renderWorkspace(); showHome(); return; }
      panes = panes.filter(x => x.id !== p.id);
      if (activePane === p.id) activePane = panes[0].id;
      renderWorkspace(); saveUser();
    };
    const stage = document.createElement('div'); stage.className = 'pane-stage'; stage.dataset.stage = p.id;
    pane.appendChild(bar); pane.appendChild(stage); ws.appendChild(pane);
    if (i < panes.length - 1) {
      const sp = document.createElement('div'); sp.className = 'splitter'; sp.dataset.split = i;
      sp.onmousedown = startSplit; ws.appendChild(sp);
    }
    if (item) renderPaneContent(p, stage);
    else stage.innerHTML = `<div class="pane-empty">${svgIcon('grid')}<span>${esc(tr('emptyPaneHint') || '点击上方标签，在此面板打开工具')}</span></div>`;
  });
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
      <div class="panel-row"><label>${esc(p.startDate)}<input type="date" id="xs_${item.id}" value="${esc(saved.start)}"></label><label>${esc(p.endDate)}<input type="date" id="xe_${item.id}" value="${esc(saved.end)}"></label><label>${esc(p.scrolls)}<input type="number" id="xc_${item.id}" value="30" min="1" max="200" style="width:70px"></label></div>
      <div class="panel-actions"><button class="pmini" id="xg_${item.id}">${esc(p.genScript)}</button><button class="pmini" id="xo_${item.id}">${esc(p.copyScript)}</button></div>
      <textarea id="xt_${item.id}" style="min-height:220px;font-family:Consolas,monospace;font-size:11px" readonly></textarea></div>`;
    const a = $(`#xs_${item.id}`), b = $(`#xe_${item.id}`), c = $(`#xc_${item.id}`);
    [a, b, c].forEach(el => el.oninput = () => { USER.notes['ximp_dates'] = { start: a.value, end: b.value }; saveUser(); });
    const build = () => {
      const s = item.content.replace(/'2026-11-01T00:00:00\+08:00'/g, `'${a.value}T00:00:00+08:00'`).replace(/'2026-11-30T23:59:59\+08:00'/g, `'${b.value}T23:59:59+08:00'`).replace(/const scrollTimes = 30;/, `const scrollTimes = ${c.value || 30};`);
      $(`#xt_${item.id}`).value = s; return s;
    };
    $(`#xg_${item.id}`).onclick = () => { build(); toast(p.scriptReady); };
    $(`#xo_${item.id}`).onclick = () => copy(build()); build();
  } else {
    stage.innerHTML = `<div class="panel-box"><h3>${esc(p.irTitle)}</h3><p class="hint">${esc(p.irHint)}</p>
      <div class="panel-row"><label style="flex:1;min-width:240px">${esc(p.sheetUrl)}<input type="text" id="iu_${item.id}" value="https://docs.google.com/spreadsheets/d/1EB7y022dmTWqkpC3QBIHffXJ01K9OrIOgFn9w-XUkxU"></label><label>${esc(p.sheetName)}<input type="text" id="is_${item.id}" value="视频渠道上线"></label><label>${esc(p.range)}<input type="text" id="ir_${item.id}" value="E122:E1000" style="width:90px"></label></div>
      <div class="panel-actions"><button class="pmini" id="ig_${item.id}">${esc(p.genFormula)}</button><button class="pmini" id="io_${item.id}">${esc(p.copyFormula)}</button></div>
      <textarea id="it_${item.id}" style="min-height:60px;font-family:Consolas,monospace;font-size:11px" readonly></textarea></div>`;
    const build = () => { const f = `=ARRAYFORMULA(IMPORTRANGE("${$(`#iu_${item.id}`).value.trim()}","${$(`#is_${item.id}`).value.trim()}!${$(`#ir_${item.id}`).value.trim()}"))`; $(`#it_${item.id}`).value = f; return f; };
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
    saveUser(); await reloadData();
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
async function reloadData() {
  DATA = await window.api.getData();
  tabs.forEach(t => { if (t.id !== 'home') t.item = DATA.items.find(x => x.id === t.id) || t.item; });
  applyStaticText(); renderLangMenu(); renderThemeMenu(); renderNav(); renderTabs(); render(); renderWorkspace();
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
    saveUser(); await reloadData(); toast(tr('toastUpdated'));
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
