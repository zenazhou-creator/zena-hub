let DATA, USER = { favorites: [], notes: {} };
let currentCat = '全部', keyword = '';
let LANG = getLang();
let INJECT_JS = '', injectDict = {};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tabs = [];
let activeTab = 'home';

function tr(key) { return t(key, LANG); }
function nameOf(item) { return tt(item.id, 0, LANG) || item.name; }
function descOf(item) {
  if (item.type === 'web') return item.mode === 'local' ? tr('descBuiltin') : (tt(item.id, 1, LANG) || tr('descOnline'));
  return tt(item.id, 1, LANG) || item.note || String(item.content || '').slice(0, 100);
}
function catName(c) {
  const map = {
    '全部': { zh: '全部', en: 'All', de: 'Alle' },
    '收藏': { zh: '收藏', en: 'Starred', de: 'Favoriten' },
    '链接与 UTM': { zh: '链接与 UTM', en: 'Links & UTM', de: 'Links & UTM' },
    'SEO 与分析': { zh: 'SEO 与分析', en: 'SEO & Analytics', de: 'SEO & Analyse' },
    '文章与图片': { zh: '文章与图片', en: 'Articles & Images', de: 'Artikel & Bilder' },
    '邮件模板': { zh: '邮件模板', en: 'Email templates', de: 'E-Mail-Vorlagen' },
    '红人工具': { zh: '红人工具', en: 'Creator tools', de: 'Creator-Tools' },
    '代码片段': { zh: '代码片段', en: 'Code snippets', de: 'Code-Snippets' },
    '素材与娱乐': { zh: '素材与娱乐', en: 'Assets & Fun', de: 'Material & Spaß' }
  };
  return map[c] ? (map[c][LANG] || c) : c;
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
  if (USER.lang && LANGS.includes(USER.lang)) { LANG = USER.lang; setLang(LANG); }
  renderLangSwitch();
  bindStatic();
  applyStaticText();
  render();
}

function renderLangSwitch() {
  $('#langSwitch').innerHTML = LANGS.map(l =>
    `<button data-lang="${l}" class="${l === LANG ? 'active' : ''}">${LANG_LABEL[l]}</button>`).join('');
  document.querySelectorAll('#langSwitch button').forEach(b => b.onclick = () => {
    LANG = b.dataset.lang; setLang(LANG); USER.lang = LANG; saveUser();
    renderLangSwitch(); applyStaticText(); render();
    document.querySelectorAll('.tab').forEach(tab => {
      const entry = tabs.find(x => x.id === tab.dataset.tab);
      if (entry) tab.querySelector('.tab-name').textContent = nameOf(entry.item);
    });
    if (activeTab !== 'home') {
      const entry = tabs.find(x => x.id === activeTab);
      if (entry) activateTab(entry.id);
    }
    toast(LANG === 'zh' ? '已切换为中文' : LANG === 'en' ? 'Switched to English' : 'Auf Deutsch umgestellt');
  });
}

function applyStaticText() {
  $('#brandSub').textContent = tr('brandSub');
  $('#search').placeholder = tr('search');
  $('#exportBtn').textContent = tr('export');
  document.querySelector('.ver').textContent = tr('version');
  document.querySelector('.tab[data-tab="home"] span').textContent = tr('home');
  $('#toolBack').textContent = tr('back');
  $('#toolExternal').textContent = tr('external');
  $('#toolReload').textContent = tr('reload');
}

function bindStatic() {
  $('#search').oninput = e => { keyword = e.target.value.trim().toLowerCase(); render(); };
  $('#exportBtn').onclick = exportData;
  $('#toolBack').onclick = showHome;
  $('#toolReload').onclick = () => {
    const f = $('#toolStage iframe');
    if (f) f.onload();
    const w = $('#toolStage webview');
    if (w) w.reload();
  };
  $('#toolExternal').onclick = () => {
    const it = tabs.find(t => t.id === activeTab);
    if (it && it.item.url) window.api.openExternal(it.item.url);
  };
}

function showHome() {
  activeTab = 'home';
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'home'));
  $('#homeView').classList.add('active');
  $('#toolView').classList.remove('active');
}

function visibleItems() {
  return DATA.items.filter(i => {
    const catOk = currentCat === '全部' || (currentCat === '收藏' ? USER.favorites.includes(i.id) : i.cat === currentCat);
    const hay = [i.name, nameOf(i), descOf(i), i.cat, i.url, i.note, (i.tags || []).join(' '), i.content].join(' ').toLowerCase();
    return catOk && (!keyword || hay.includes(keyword));
  });
}

// 给每个工具分配一个简笔图标（emoji），按 id / 名称匹配
const ICONS = {
  utm:'🔗', track:'🔗', batchopen:'🗂', gistcdn:'🧩', sitemap:'🗺', gsearch:'🔍',
  ga4regex:'📊', videorank:'📈', 'video views':'▶️', ximpression:'𝕏', datastudio:'📊',
  chanid:'🆔', zenatool:'📝', imggroup:'🖼', picturecode:'<>', rename:'🏷', bilder:'👀',
  copytable:'📋', extractimg:'🖼', webp2jpg:'🔄', pickcolor:'🎨', 'creator mail':'✉️',
  blogmail:'✉️', skill:'🛠', finder:'🔎', ytdownload:'⬇️', importrange:'📑', cmdcheck:'✅',
  lofi:'🎵', destroy:'💥', town:'😄', moyu:'🐟', pose:'🧍', costume:'👕', notes:'📓',
  recipe:'🍳', translate:'🌐'
};
const CAT_ICONS = {
  '全部':'◈', '收藏':'★', '链接与 UTM':'🔗', 'SEO 与分析':'📈', '文章与图片':'🖼',
  '邮件模板':'✉️', '红人工具':'🎬', '代码片段':'⌘', '素材与娱乐':'🎲'
};
function iconOf(item) { return ICONS[item.id] || (item.type === 'note' ? '📄' : '🧩'); }

function render() {
  const items = visibleItems();
  $('#count').textContent = `${items.length} ${tr('countSuffix')}`;
  $('#catTitle').textContent = currentCat === '全部' ? tr('catAll') : currentCat === '收藏' ? tr('catFav') : catName(currentCat);
  $('#catDesc').textContent = currentCat === '收藏' ? tr('catFav') : tr('descBuiltin');
  const cats = ['全部', '收藏', ...DATA.categories];
  $('#nav').innerHTML = cats.map(c => {
    const n = c === '全部' ? DATA.items.length : c === '收藏' ? USER.favorites.length : DATA.items.filter(i => i.cat === c).length;
    return `<div class="nav-item${c === currentCat ? ' active' : ''}" data-cat="${esc(c)}"><span class="nav-ico">${CAT_ICONS[c] || '◈'}</span><span class="nav-label">${esc(catName(c))}</span><span class="n">${n}</span></div>`;
  }).join('');
  document.querySelectorAll('.nav-item').forEach(el => el.onclick = () => {
    currentCat = el.dataset.cat;
    document.querySelectorAll('.nav-item').forEach(x => x.classList.toggle('active', x === el));
    showHome(); render();
  });

  $('#grid').innerHTML = items.map(i => {
    const tags = (i.tags || []).slice(0,2).map(t => `<span class="tag">${esc(t)}</span>`).join('');
    const badge = i.mode === 'local' ? tr('builtin') : i.mode === 'online' ? tr('online') : i.type === 'code' ? tr('code') : tr('note');
    return `<div class="card" data-id="${esc(i.id)}" tabindex="0">
      <div class="card-ico">${iconOf(i)}</div>
      <div class="card-body">
        <div class="card-top"><div class="card-name">${esc(nameOf(i))}</div>
          <div class="star${USER.favorites.includes(i.id) ? ' on' : ''}" data-act="star" data-id="${esc(i.id)}" title="${esc(tr('fav'))}">★</div></div>
        <div class="card-meta">${esc(descOf(i))}</div>
        <div class="card-bottom"><span class="badge ${i.mode === 'local' ? 'local' : i.mode === 'online' ? 'online' : esc(i.type)}">${esc(badge)}</span><span class="tags">${tags}</span></div>
      </div>
      <span class="card-arrow">›</span>
    </div>`;
  }).join('') || `<p style="color:var(--muted)">${esc(tr('noMatch'))}</p>`;

  document.querySelectorAll('[data-act="star"]').forEach(el => el.onclick = e => {
    e.stopPropagation();
    const id = el.dataset.id;
    const idx = USER.favorites.indexOf(id);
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

function saveUser() { window.api.saveUserData(USER); }

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(tr('toastCopied')); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); ta.remove(); toast(tr('toastCopied'));
  }
}

function openTool(item) {
  if (!item) return;
  if (tabs.find(t => t.id === item.id)) { activateTab(item.id); return; }
  tabs.push({ id: item.id, item });
  const tab = document.createElement('div');
  tab.className = 'tab'; tab.dataset.tab = item.id;
  tab.innerHTML = `<span class="tab-name">${esc(nameOf(item))}</span><span class="tab-x">×</span>`;
  tab.onclick = e => {
    if (e.target.classList.contains('tab-x')) { e.stopPropagation(); closeTab(item.id); }
    else activateTab(item.id);
  };
  $('#tabs').appendChild(tab);
  activateTab(item.id);
}

function closeTab(id) {
  const idx = tabs.findIndex(t => t.id === id);
  if (idx >= 0) tabs.splice(idx, 1);
  const el = document.querySelector(`.tab[data-tab="${CSS.escape(id)}"]`);
  if (el) el.remove();
  if (activeTab === id) activateTab(tabs.length ? tabs[tabs.length - 1].id : 'home');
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

function activateTab(id) {
  activeTab = id;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
  const entry = tabs.find(t => t.id === id);
  if (!entry) { showHome(); return; }
  $('#homeView').classList.remove('active');
  $('#toolView').classList.add('active');
  $('#toolName').textContent = nameOf(entry.item);
  const item = entry.item;
  const stage = $('#toolStage');
  stage.innerHTML = '';
  stage.classList.remove('panel');
  $('#toolBadge').className = 'badge ' + (item.mode === 'local' ? 'local' : item.mode === 'online' ? 'online' : esc(item.type));
  $('#toolBadge').textContent = item.mode === 'local' ? tr('builtin') : item.mode === 'online' ? tr('online') : item.type === 'code' ? tr('code') : tr('note');
  $('#toolExternal').style.display = item.url ? '' : 'none';
  if (item.type === 'web') {
    if (item.mode === 'local') {
      const f = document.createElement('iframe');
      f.src = item.local;
      f.setAttribute('allow', 'clipboard-read; clipboard-write');
      let tries = 0;
      const tryInject = () => { if (!injectIntoFrame(f) && tries++ < 20) setTimeout(tryInject, 200); };
      f.onload = tryInject;
      setTimeout(tryInject, 100);
      stage.appendChild(f);
    } else {
      const w = document.createElement('webview');
      w.setAttribute('src', item.url);
      w.style.width = '100%'; w.style.height = '100%';
      stage.appendChild(w);
    }
  } else if (['cmdcheck', 'ximpression', 'importrange'].includes(item.id)) {
    renderPanel(stage, item);
  } else {
    renderNote(stage, item);
  }
}

function renderPanel(stage, item) {
  stage.classList.add('panel');
  const p = tr('panel');
  if (item.id === 'cmdcheck') {
    stage.innerHTML = `<div class="panel-box">
      <h3>${esc(p.urlTitle)}</h3><p class="hint">${esc(p.urlHint)}</p>
      <textarea id="urlInput" placeholder="https://example.com/page1&#10;https://example.com/404">${esc(USER.notes['cmdcheck_urls'] || '')}</textarea>
      <div class="panel-actions"><button class="mini" id="runCheck">${esc(p.run)}</button><button class="mini" id="exportCsv">${esc(p.exportCsv)}</button><button class="mini" id="copyResult">${esc(p.copyResult)}</button></div>
      <div id="checkResult" class="result"></div></div>`;
    let last = [];
    const input = $('#urlInput');
    input.oninput = () => { USER.notes['cmdcheck_urls'] = input.value; saveUser(); };
    $('#runCheck').onclick = async () => {
      const urls = input.value.split('\n').map(s => s.trim()).filter(Boolean);
      if (!urls.length) return toast(tr('toastNoUrl'));
      $('#runCheck').textContent = tr('toastChecking');
      last = await window.api.checkUrls(urls);
      $('#runCheck').textContent = p.run;
      $('#checkResult').innerHTML = `<table><thead><tr><th>${esc(p.status)}</th><th>${esc(p.url)}</th></tr></thead><tbody>${last.map(r =>
        `<tr><td class="code-${r.code >= 200 && r.code < 300 ? '400' : r.code >= 300 && r.code < 400 ? '300' : 'err'}">${r.code || p.err}</td><td>${esc(r.url)}</td></tr>`).join('')}</tbody></table>`;
      toast(`${tr('toastDone')} ${last.length}`);
    };
    $('#copyResult').onclick = () => copy(last.map(r => `${r.url}\t${r.code}`).join('\n'));
    $('#exportCsv').onclick = async () => {
      if (!last.length) return toast(tr('toastFirstCheck'));
      const path = await window.api.pickSavePath({ title: p.exportCsv, name: 'url-status.csv', filters: [{ name: 'CSV', extensions: ['csv'] }] });
      if (!path) return;
      await window.api.saveFile(path, 'URL,Status\n' + last.map(r => `"${r.url.replace(/"/g, '""')}",${r.code}`).join('\n'));
      toast(tr('toastExport'));
    };
  } else if (item.id === 'ximpression') {
    const saved = USER.notes['ximp_dates'] || { start: '2026-11-01', end: '2026-11-30' };
    stage.innerHTML = `<div class="panel-box">
      <h3>${esc(p.xTitle)}</h3><p class="hint">${esc(p.xHint)}</p>
      <div class="panel-row">
        <label>${esc(p.startDate)}<input type="date" id="xStart" value="${esc(saved.start)}"></label>
        <label>${esc(p.endDate)}<input type="date" id="xEnd" value="${esc(saved.end)}"></label>
        <label>${esc(p.scrolls)}<input type="number" id="xScroll" value="30" min="1" max="200" style="width:80px"></label>
      </div>
      <div class="panel-actions"><button class="mini" id="genX">${esc(p.genScript)}</button><button class="mini" id="copyX">${esc(p.copyScript)}</button></div>
      <textarea id="xScript" style="min-height:240px;font-family:Consolas,monospace;font-size:11.5px" readonly></textarea></div>`;
    const a = $('#xStart'), b = $('#xEnd'), c = $('#xScroll');
    [a, b, c].forEach(el => el.oninput = () => { USER.notes['ximp_dates'] = { start: a.value, end: b.value }; saveUser(); });
    const build = () => {
      const s = item.content
        .replace(/'2026-11-01T00:00:00\+08:00'/g, `'${a.value}T00:00:00+08:00'`)
        .replace(/'2026-11-30T23:59:59\+08:00'/g, `'${b.value}T23:59:59+08:00'`)
        .replace(/const scrollTimes = 30;/, `const scrollTimes = ${c.value || 30};`);
      $('#xScript').value = s; return s;
    };
    $('#genX').onclick = () => { build(); toast(p.scriptReady); };
    $('#copyX').onclick = () => copy(build());
    build();
  } else {
    stage.innerHTML = `<div class="panel-box">
      <h3>${esc(p.irTitle)}</h3><p class="hint">${esc(p.irHint)}</p>
      <div class="panel-row">
        <label style="flex:1;min-width:280px">${esc(p.sheetUrl)}<input type="text" id="irUrl" value="https://docs.google.com/spreadsheets/d/1EB7y022dmTWqkpC3QBIHffXJ01K9OrIOgFn9w-XUkxU"></label>
        <label>${esc(p.sheetName)}<input type="text" id="irSheet" value="视频渠道上线"></label>
        <label>${esc(p.range)}<input type="text" id="irRange" value="E122:E1000" style="width:100px"></label>
      </div>
      <div class="panel-actions"><button class="mini" id="genIr">${esc(p.genFormula)}</button><button class="mini" id="copyIr">${esc(p.copyFormula)}</button></div>
      <textarea id="irOut" style="min-height:70px;font-family:Consolas,monospace;font-size:11.5px" readonly></textarea></div>`;
    const build = () => {
      const f = `=ARRAYFORMULA(IMPORTRANGE("${$('#irUrl').value.trim()}","${$('#irSheet').value.trim()}!${$('#irRange').value.trim()}"))`;
      $('#irOut').value = f; return f;
    };
    $('#genIr').onclick = () => { build(); toast(p.formulaReady); };
    $('#copyIr').onclick = () => copy(build());
    build();
  }
}

function renderNote(stage, item) {
  stage.classList.add('panel');
  stage.innerHTML = `<div class="panel-box">
    <h3>${esc(nameOf(item))}</h3>
    <p class="hint">${esc(descOf(item))}</p>
    <div class="panel-actions"><button class="mini" id="copyNote">${esc(tr('toastCopied'))}</button></div>
    <div class="note-view">${esc(item.content || item.note || '')}</div>
    <div class="field-note"><label>${esc(tr('myNote'))}</label><textarea id="myNote" placeholder="${esc(tr('placeholderNote'))}">${esc(USER.notes[item.id] || '')}</textarea></div></div>`;
  $('#copyNote').onclick = () => copy(item.content || item.note || '');
  $('#myNote').oninput = e => { USER.notes[item.id] = e.target.value; saveUser(); };
}

async function exportData() {
  const path = await window.api.pickSavePath({ title: tr('export'), name: 'zena-hub-export.json' });
  if (!path) return;
  await window.api.saveFile(path, JSON.stringify({ exportedAt: new Date().toISOString(), data: DATA, user: USER }, null, 2));
  toast(tr('toastExport'));
}

init();
