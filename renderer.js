let DATA, USER = { favorites: [], notes: {} };
let currentCat = '全部', keyword = '';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const metaCache = {};
const tabs = [];
let activeTab = 'home';

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 1800);
}

async function init() {
  DATA = await window.api.getData();
  try { USER = await window.api.loadUserData(); } catch { USER = { favorites: [], notes: {} }; }
  if (!USER.favorites) USER.favorites = [];
  if (!USER.notes) USER.notes = {};
  const cats = ['全部', '收藏', ...DATA.categories];
  $('#nav').innerHTML = cats.map(c => {
    const n = c === '全部' ? DATA.items.length : c === '收藏' ? USER.favorites.length : DATA.items.filter(i => i.cat === c).length;
    return `<div class="nav-item${c === currentCat ? ' active' : ''}" data-cat="${esc(c)}"><span>${esc(c)}</span><span class="n">${n}</span></div>`;
  }).join('');
  document.querySelectorAll('.nav-item').forEach(el => el.onclick = () => {
    currentCat = el.dataset.cat;
    document.querySelectorAll('.nav-item').forEach(x => x.classList.toggle('active', x === el));
    showHome(); render();
  });
  $('#search').oninput = e => { keyword = e.target.value.trim().toLowerCase(); render(); };
  $('#exportBtn').onclick = exportData;
  $('#toolBack').onclick = showHome;
  $('#toolReload').onclick = () => {
    const f = $('#toolStage webview, #toolStage iframe');
    if (f && f.reload) f.reload();
  };
  $('#toolExternal').onclick = () => {
    const it = tabs.find(t => t.id === activeTab);
    if (it && it.url) window.api.openExternal(it.url);
  };
  render();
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
    const hay = [i.name, i.cat, i.url, i.note, (i.tags || []).join(' '), i.content].join(' ').toLowerCase();
    return catOk && (!keyword || hay.includes(keyword));
  });
}

function render() {
  const items = visibleItems();
  $('#count').textContent = `${items.length} 项`;
  $('#catTitle').textContent = currentCat === '全部' ? '全部工具' : currentCat;
  $('#catDesc').textContent = currentCat === '收藏' ? '你收藏的常用工具' : '点击卡片，工具直接在应用内打开';
  $('#grid').innerHTML = items.map(i => {
    const desc = i.type === 'web' ? (i.mode === 'local' ? '已内置 · 离线可用' : (i.note || '在线工具')) : (i.note || String(i.content).slice(0, 100));
    const tags = (i.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('');
    const typeLabel = i.type === 'web' ? (i.mode === 'local' ? '内置工具' : '在线') : i.type === 'code' ? '代码' : '笔记';
    let foot = '';
    if (i.type === 'web') {
      foot = `<button class="btn primary" data-act="open" data-id="${esc(i.id)}">打开工具</button>`;
    } else {
      foot = `<button class="btn primary" data-act="open" data-id="${esc(i.id)}">使用工具</button>`;
    }
    return `<div class="card" data-id="${esc(i.id)}">
      <div class="card-top"><div class="card-name">${esc(i.name)}</div>
        <div class="star${USER.favorites.includes(i.id) ? ' on' : ''}" data-act="star" data-id="${esc(i.id)}" title="收藏">★</div></div>
      <div><span class="badge ${i.mode === 'local' ? 'local' : i.mode === 'online' ? 'online' : esc(i.type)}">${esc(typeLabel)}</span></div>
      <div class="card-meta">${esc(desc)}</div>
      <div class="tags">${tags}</div>
      <div class="card-foot">${foot}</div>
    </div>`;
  }).join('') || '<p style="color:#6b7280">没有匹配的项目</p>';

  document.querySelectorAll('[data-act]').forEach(el => el.onclick = e => {
    e.stopPropagation();
    const id = el.dataset.id, item = DATA.items.find(x => x.id === id);
    if (el.dataset.act === 'star') {
      const idx = USER.favorites.indexOf(id);
      idx >= 0 ? USER.favorites.splice(idx, 1) : USER.favorites.push(id);
      saveUser(); if (currentCat === '收藏') render(); else el.classList.toggle('on');
      refreshNavCounts(); toast(idx >= 0 ? '已取消收藏' : '已收藏');
    } else if (el.dataset.act === 'open') openTool(item);
  });
  document.querySelectorAll('.card').forEach(c => c.onclick = () => {
    openTool(DATA.items.find(x => x.id === c.dataset.id));
  });
}

function refreshNavCounts() {
  document.querySelectorAll('.nav-item').forEach(el => {
    const c = el.dataset.cat;
    const n = c === '全部' ? DATA.items.length : c === '收藏' ? USER.favorites.length : DATA.items.filter(i => i.cat === c).length;
    el.querySelector('.n').textContent = n;
  });
}
function saveUser() { window.api.saveUserData(USER); }

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('已复制到剪贴板'); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); ta.remove(); toast('已复制到剪贴板');
  }
}

function openTool(item) {
  if (!item) return;
  const existing = tabs.find(t => t.id === item.id);
  if (existing) { activateTab(item.id); return; }
  tabs.push({ id: item.id, name: item.name, item });
  const tab = document.createElement('div');
  tab.className = 'tab'; tab.dataset.tab = item.id;
  tab.innerHTML = `<span class="tab-name">${esc(item.name)}</span><span class="tab-x">×</span>`;
  tab.onclick = e => {
    if (e.target.classList.contains('tab-x')) { closeTab(item.id, e); }
    else activateTab(item.id);
  };
  $('#tabs').appendChild(tab);
  activateTab(item.id);
}

function closeTab(id, e) {
  if (e) e.stopPropagation();
  const idx = tabs.findIndex(t => t.id === id);
  if (idx >= 0) tabs.splice(idx, 1);
  const el = document.querySelector(`.tab[data-tab="${CSS.escape(id)}"]`);
  if (el) el.remove();
  if (activeTab === id) {
    const prev = tabs.length ? tabs[tabs.length - 1].id : 'home';
    activateTab(prev);
  }
}

function activateTab(id) {
  activeTab = id;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
  const entry = tabs.find(t => t.id === id);
  if (!entry) { showHome(); return; }
  $('#homeView').classList.remove('active');
  $('#toolView').classList.add('active');
  $('#toolName').textContent = entry.name;
  const item = entry.item;
  const stage = $('#toolStage');
  stage.innerHTML = '';
  stage.classList.remove('panel');
  $('#toolBadge').className = 'badge ' + (item.mode === 'local' ? 'local' : item.mode === 'online' ? 'online' : esc(item.type));
  $('#toolBadge').textContent = item.mode === 'local' ? '内置' : item.mode === 'online' ? '在线' : item.type === 'code' ? '代码' : '笔记';
  $('#toolExternal').style.display = item.url ? '' : 'none';
  if (item.type === 'web') {
    if (item.mode === 'local') {
      const f = document.createElement('iframe');
      f.src = item.local;
      f.setAttribute('allow', 'clipboard-read; clipboard-write');
      stage.appendChild(f);
    } else {
      const w = document.createElement('webview');
      w.setAttribute('src', item.url);
      w.style.width = '100%'; w.style.height = '100%';
      stage.appendChild(w);
    }
  } else if (item.id === 'cmdcheck') {
    renderUrlChecker(stage, item);
  } else if (item.id === 'ximpression') {
    renderXImpression(stage, item);
  } else if (item.id === 'importrange') {
    renderImportRange(stage, item);
  } else {
    renderNotePanel(stage, item);
  }
}

function renderUrlChecker(stage, item) {
  stage.classList.add('panel');
  stage.innerHTML = `<div class="panel-box">
    <h3>批量检测 URL 状态码</h3>
    <p class="hint">每行一个网址，自动跟随跳转，结果可导出 CSV。替代原来的 CMD 脚本。</p>
    <textarea id="urlInput" placeholder="https://example.com/page1&#10;https://example.com/404&#10;https://example.com/redirect">${esc(USER.notes['cmdcheck_urls'] || '')}</textarea>
    <div class="panel-actions"><button class="mini" id="runCheck">开始检测</button><button class="mini" id="exportCsv">导出 CSV</button><button class="mini" id="copyUrls">复制结果</button></div>
    <div id="checkResult" class="result"></div>
  </div>`;
  let last = [];
  const input = $('#urlInput');
  input.oninput = () => { USER.notes['cmdcheck_urls'] = input.value; saveUser(); };
  $('#runCheck').onclick = async () => {
    const urls = input.value.split('\n').map(s => s.trim()).filter(Boolean);
    if (!urls.length) return toast('先输入网址');
    $('#runCheck').textContent = '检测中…';
    last = await window.api.checkUrls(urls);
    $('#runCheck').textContent = '开始检测';
    $('#checkResult').innerHTML = `<table><thead><tr><th>状态码</th><th>网址</th></tr></thead><tbody>${last.map(r =>
      `<tr><td class="code-${r.code >= 200 && r.code < 300 ? '400' : r.code >= 300 && r.code < 400 ? '300' : 'err'}">${r.code || 'ERR'}</td><td>${esc(r.url)}</td></tr>`).join('')}</tbody></table>`;
    toast(`完成 ${last.length} 个`);
  };
  $('#copyUrls').onclick = () => copy(last.map(r => `${r.url}\t${r.code}`).join('\n'));
  $('#exportCsv').onclick = async () => {
    if (!last.length) return toast('先检测');
    const p = await window.api.pickSavePath({ title: '导出检测结果', name: 'url-status.csv', filters: [{ name: 'CSV', extensions: ['csv'] }] });
    if (!p) return;
    await window.api.saveFile(p, 'URL,Status\n' + last.map(r => `"${r.url.replace(/"/g, '""')}",${r.code}`).join('\n'));
    toast('已导出');
  };
}

function renderXImpression(stage, item) {
  stage.classList.add('panel');
  const saved = USER.notes['ximp_dates'] || { start: '2026-11-01', end: '2026-11-30' };
  stage.innerHTML = `<div class="panel-box">
    <h3>X / Twitter 推文 Impression 抓取</h3>
    <p class="hint">选好日期 → 复制脚本 → 在 X 时间线页面按 F12 打开控制台粘贴运行。结果是制表符文本，直接粘进表格。</p>
    <div class="panel-row">
      <label>起始日期<input type="date" id="xStart" value="${esc(saved.start)}"></label>
      <label>结束日期<input type="date" id="xEnd" value="${esc(saved.end)}"></label>
      <label>滚动次数<input type="number" id="xScroll" value="30" min="1" max="200" style="width:90px"></label>
    </div>
    <div class="panel-actions"><button class="mini" id="genX">生成脚本</button><button class="mini" id="copyX">复制脚本</button></div>
    <textarea id="xScript" style="min-height:260px;font-family:Consolas,monospace;font-size:12px" readonly></textarea>
  </div>`;
  const start = $('#xStart'), end = $('#xEnd'), scroll = $('#xScroll');
  [start, end, scroll].forEach(el => el.oninput = () => {
    USER.notes['ximp_dates'] = { start: start.value, end: end.value }; saveUser();
  });
  const build = () => {
    const s = item.content
      .replace(/'2026-11-01T00:00:00\+08:00'/g, `'${start.value}T00:00:00+08:00'`)
      .replace(/'2026-11-30T23:59:59\+08:00'/g, `'${end.value}T23:59:59+08:00'`)
      .replace(/const scrollTimes = 30;/, `const scrollTimes = ${scroll.value || 30};`);
    $('#xScript').value = s; return s;
  };
  $('#genX').onclick = () => { build(); toast('脚本已生成'); };
  $('#copyX').onclick = () => copy(build());
  build();
}

function renderImportRange(stage, item) {
  stage.classList.add('panel');
  stage.innerHTML = `<div class="panel-box">
    <h3>IMPORTRANGE 公式生成</h3>
    <p class="hint">填入 Google Sheets 地址和范围，自动生成公式。</p>
    <div class="panel-row">
      <label style="flex:1;min-width:300px">表格地址<input type="text" id="irUrl" placeholder="https://docs.google.com/spreadsheets/d/..." value="https://docs.google.com/spreadsheets/d/1EB7y022dmTWqkpC3QBIHffXJ01K9OrIOgFn9w-XUkxU"></label>
      <label>工作表名称<input type="text" id="irSheet" value="视频渠道上线"></label>
      <label>范围<input type="text" id="irRange" value="E122:E1000" style="width:110px"></label>
    </div>
    <div class="panel-actions"><button class="mini" id="genIr">生成公式</button><button class="mini" id="copyIr">复制公式</button></div>
    <textarea id="irOut" style="min-height:80px;font-family:Consolas,monospace" readonly></textarea>
  </div>`;
  const build = () => {
    const f = `=ARRAYFORMULA(IMPORTRANGE("${$('#irUrl').value.trim()}","${$('#irSheet').value.trim()}!${$('#irRange').value.trim()}"))`;
    $('#irOut').value = f; return f;
  };
  $('#genIr').onclick = () => { build(); toast('公式已生成'); };
  $('#copyIr').onclick = () => copy(build());
  build();
}

function renderNotePanel(stage, item) {
  stage.classList.add('panel');
  stage.innerHTML = `<div class="panel-box">
    <h3>${esc(item.name)}</h3>
    <p class="hint">${esc(item.note || '本地内容，可直接复制使用')}</p>
    <div class="panel-actions"><button class="mini" id="copyNote">复制内容</button></div>
    <div class="note-view">${esc(item.content || '')}</div>
    <div class="field-note"><label>我的备注（本地保存）</label><textarea id="myNote" placeholder="写点什么…">${esc(USER.notes[item.id] || '')}</textarea></div>
  </div>`;
  $('#copyNote').onclick = () => copy(item.content);
  $('#myNote').oninput = e => { USER.notes[item.id] = e.target.value; saveUser(); };
}

async function exportData() {
  const p = await window.api.pickSavePath({ title: '导出工作台数据', name: 'zena-hub-export.json' });
  if (!p) return;
  await window.api.saveFile(p, JSON.stringify({ exportedAt: new Date().toISOString(), data: DATA, user: USER }, null, 2));
  toast('已导出');
}

init();
