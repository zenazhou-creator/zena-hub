let DATA, USER = { favorites: [], notes: {} };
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

function tr(key) { return t(key, LANG); }
function nameOf(item) { return tt(item.id, 0, LANG) || item.name; }
function descOf(item) {
  if (item.type === 'web') return item.mode === 'local' ? tr('descBuiltin') : (tt(item.id, 1, LANG) || tr('descOnline'));
  return tt(item.id, 1, LANG) || item.note || String(item.content || '').slice(0, 100);
}
function srcOf(item) {
  if (item.mode === 'local') return 'local';
  if (item.mode === 'online') return 'online';
  if (item.type === 'code') return 'code';
  return 'note';
}
function catName(c) {
  const srcKeys = { '__src_local': 'srcLocal', '__src_online': 'srcOnline', '__src_code': 'srcCode', '__src_note': 'srcNote' };
  if (srcKeys[c]) return tr(srcKeys[c]);
  const trKey = { '全部': 'all', '收藏': 'fav' }[c];
  return trKey ? tr(trKey) : c;
}
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 1800);
}

async function init() {
  DATA = await window.api.getData();
  INJECT_JS = await window.api.getInject();
  injectDict = await window.api.getDict();
  try { USER = await window.api.loadUserData(); } catch { USER = { favorites: [], notes: {} }; }
  if (!USER.favorites) USER.favorites = [];
  if (!USER.notes) USER.notes = {};
  if (USER.lang && LANGS.includes(USER.lang)) LANG = USER.lang;
  if (USER.theme && THEMES.includes(USER.theme)) THEME = USER.theme;
  applyTheme(); setLang(LANG);
  bindStatic(); applyStaticText();
  renderLangMenu(); renderThemeMenu(); renderTabs(); renderNav(); render();
}
function saveUser() { window.api.saveUserData(USER); }
function applyTheme() { document.documentElement.setAttribute('data-theme', THEME); }
function closeMenus() { $('#langMenu').classList.remove('open'); $('#themeMenu').classList.remove('open'); }

function renderLangMenu() {
  $('#langCur').textContent = { zh: '中', en: 'EN', de: 'DE' }[LANG];
  $('#langMenu').innerHTML = LANGS.map(l =>
    `<button data-lang="${l}" class="${l === LANG ? 'active' : ''}">${LANG_LABEL[l]} · ${({ zh: '中文', en: 'English', de: 'Deutsch' })[l]}</button>`).join('');
  document.querySelectorAll('#langMenu button').forEach(b => b.onclick = () => {
    LANG = b.dataset.lang; USER.lang = LANG; setLang(LANG); saveUser();
    closeMenus(); renderLangMenu(); renderThemeMenu(); applyStaticText(); renderNav(); renderTabs(); render();
    panes.forEach(p => { if (p.itemId) renderPaneContent(p); });
    toast(LANG === 'zh' ? '已切换为中文' : LANG === 'en' ? 'Switched to English' : 'Auf Deutsch umgestellt');
  });
}
function renderThemeMenu() {
  $('#themeMenu').innerHTML = THEMES.map(th =>
    `<button data-theme="${th}" class="${th === THEME ? 'active' : ''}"><span class="sw-dot d-${th}"></span>${THEME_LABEL[LANG][th]}</button>`).join('');
  document.querySelectorAll('#themeMenu button').forEach(b => b.onclick = () => {
    THEME = b.dataset.theme; USER.theme = THEME; saveUser();
    applyTheme(); closeMenus(); renderThemeMenu();
    toast(LANG === 'zh' ? '皮肤已切换' : LANG === 'en' ? 'Theme switched' : 'Design geändert');
  });
}
function applyStaticText() {
  $('#search').placeholder = tr('search');
  $('#ver').textContent = tr('version');
  document.querySelector('.tab[data-tab="home"] .tab-name').textContent = tr('home');
  $('#splitBtn').title = tr('split') || '分屏';
  $('#exportBtn').title = tr('export');
  $('#langBtn').title = tr('langTitle');
  $('#themeBtn').title = tr('theme') || '皮肤';
}
function bindStatic() {
  $('#search').oninput = e => { keyword = e.target.value.trim().toLowerCase(); render(); };
  $('#exportBtn').onclick = exportData;
  $('#splitBtn').onclick = splitPane;
  $('#langBtn').onclick = e => { e.stopPropagation(); const m = $('#langMenu'), open = !m.classList.contains('open'); closeMenus(); m.classList.toggle('open', open); };
  $('#themeBtn').onclick = e => { e.stopPropagation(); const m = $('#themeMenu'), open = !m.classList.contains('open'); closeMenus(); m.classList.toggle('open', open); };
  document.addEventListener('click', e => { if (!e.target.closest('.tb-menu-wrap')) closeMenus(); });
  $('#winMin').onclick = () => window.api.winMin();
  $('#winMax').onclick = () => window.api.winMax();
  $('#winClose').onclick = () => window.api.winClose();
}
function showHome() {
  activeTab = 'home'; renderTabs();
  $('#homeView').classList.add('active');
  $('#toolView').classList.remove('active');
}

function visibleItems() {
  return DATA.items.filter(i => {
    let catOk = true;
    if (currentCat === '收藏') catOk = USER.favorites.includes(i.id);
    else if (currentCat === '全部') catOk = true;
    else if (currentCat.startsWith('__src_')) catOk = srcOf(i) === currentCat.slice(6);
    else catOk = i.cat === currentCat;
    const hay = [i.name, nameOf(i), descOf(i), i.cat, i.url, i.note, (i.tags || []).join(' '), i.content].join(' ').toLowerCase();
    return catOk && (!keyword || hay.includes(keyword));
  });
}
function renderNav() {
  const g1 = ['全部', '收藏'];
  const g2 = DATA.categories.slice();
  const g3 = ['__src_local', '__src_online', '__src_code', '__src_note'];
  const groups = [g1, g2, g3], titles = [tr('groupWork'), tr('groupTopic'), tr('groupSource')];
  $('#nav').innerHTML = groups.map((g, gi) => {
    const items = g.map(c => {
      let n, ico;
      if (c === '全部') { n = DATA.items.length; ico = svgIcon('grid'); }
      else if (c === '收藏') { n = USER.favorites.length; ico = svgIcon('star'); }
      else if (c.startsWith('__src_')) { n = DATA.items.filter(i => srcOf(i) === c.slice(6)).length; ico = `<span class="src-dot-sm" style="background:var(--src-${c.slice(6)})"></span>`; }
      else { n = DATA.items.filter(i => i.cat === c).length; ico = svgIcon(NAV_ICONS[c] || 'grid'); }
      return `<div class="nav-item${c === currentCat ? ' active' : ''}" data-cat="${esc(c)}"><span class="nav-ico">${ico}</span><span class="nav-label">${esc(catName(c))}</span><span class="n">${n}</span></div>`;
    }).join('');
    return `<div class="nav-group"><div class="nav-group-title">${esc(titles[gi])}</div>${items}</div>`;
  }).join('');
  document.querySelectorAll('.nav-item').forEach(el => el.onclick = () => {
    currentCat = el.dataset.cat;
    document.querySelectorAll('.nav-item').forEach(x => x.classList.toggle('active', x === el));
    showHome(); render();
  });
}
function render() {
  const items = visibleItems();
  $('#count').textContent = `${items.length} ${tr('countSuffix')}`;
  $('#catTitle').textContent = catName(currentCat);
  $('#catDesc').textContent = currentCat === '收藏' ? tr('catFav') : tr('descBuiltin');
  $('#grid').innerHTML = items.map(i => {
    const src = srcOf(i);
    return `<div class="card src-${src}" data-id="${esc(i.id)}" tabindex="0" title="${esc(descOf(i))}">
      <div class="card-ico">${svgIcon(TOOL_ICONS[i.id] || (i.type === 'note' ? 'note' : 'grid'))}</div>
      <div class="card-body"><div class="card-top"><div class="card-name">${esc(nameOf(i))}</div><div class="star${USER.favorites.includes(i.id) ? ' on' : ''}" data-act="star" data-id="${esc(i.id)}" title="${esc(tr('fav'))}">★</div></div><div class="card-meta">${esc(descOf(i))}</div></div>
      <span class="card-arrow">›</span></div>`;
  }).join('') || `<p style="color:var(--muted)">${esc(tr('noMatch'))}</p>`;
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
      renderTabs();
    };
  });
}
function openTool(item) {
  if (!item) return;
  let t = tabs.find(x => x.id === item.id);
  if (!t) { t = { id: item.id, item, panes: [] }; tabs.push(t); }
  const p = panes.find(x => x.id === activePane) || panes[0];
  p.itemId = item.id;
  activeTab = item.id;
  $('#homeView').classList.remove('active'); $('#toolView').classList.add('active');
  renderTabs(); renderWorkspace();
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
  renderTabs(); renderWorkspace();
}
function closeTab(id) {
  tabs = tabs.filter(x => x.id !== id);
  panes.forEach(p => { if (p.itemId === id) p.itemId = null; });
  if (activeTab === id) activeTab = 'home';
  renderTabs(); renderWorkspace();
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
  addPane(); renderWorkspace();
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
      renderWorkspace();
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
  const up = () => { sp.classList.remove('drag'); document.body.style.cursor = ''; document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
}
function injectIntoFrame(f) {
  try {
    const d = f.contentDocument;
    if (!d || !d.body) return false;
    if (d.querySelector('style[data-zena-theme]')) return true;
    const s = d.createElement('script');
    s.textContent = `window.__ZENA_LANG__=${JSON.stringify(LANG)};window.__ZENA_DICT__=${JSON.stringify(injectDict)};` + INJECT_JS;
    (d.head || d.documentElement).appendChild(s);
    return true;
  } catch (e) { return false; }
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
      f.src = item.local; f.setAttribute('allow', 'clipboard-read; clipboard-write');
      let tries = 0;
      const tryInject = () => { if (!injectIntoFrame(f) && tries++ < 20) setTimeout(tryInject, 200); };
      f.onload = tryInject; setTimeout(tryInject, 100);
      stage.appendChild(f);
    } else {
      const w = document.createElement('webview');
      w.setAttribute('src', item.url); w.style.width = '100%'; w.style.height = '100%';
      stage.appendChild(w);
    }
  } else if (['cmdcheck', 'ximpression', 'importrange'].includes(item.id)) renderPanel(stage, item);
  else renderNote(stage, item);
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
async function exportData() {
  const path = await window.api.pickSavePath({ title: tr('export'), name: 'zena-hub-export.json' });
  if (!path) return;
  await window.api.saveFile(path, JSON.stringify({ exportedAt: new Date().toISOString(), data: DATA, user: USER }, null, 2));
  toast(tr('toastExport'));
}
init();
