let DATA, USER = { favorites: [], notes: {} };
let currentCat = '全部', keyword = '';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const metaCache = {};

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
    render();
  });
  $('#search').oninput = e => { keyword = e.target.value.trim().toLowerCase(); render(); };
  $('#exportBtn').onclick = exportData;
  $('#dClose').onclick = () => $('#detail').classList.add('hidden');
  $('#detail').onclick = e => { if (e.target.id === 'detail') $('#detail').classList.add('hidden'); };
  render();
  prefetchMeta();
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
  $('#catDesc').textContent = currentCat === '收藏' ? '你收藏的常用工具' : '点击卡片打开工具，代码片段一键复制';
  $('#grid').innerHTML = items.map(i => {
    const m = metaCache[i.id] || {};
    const desc = i.type === 'web' ? (m.description || i.note || '点击打开工具') : (i.note || String(i.content).slice(0, 100));
    const domain = i.url ? (() => { try { return new URL(i.url).hostname; } catch { return i.url; } })() : '';
    const tags = (i.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('');
    const typeLabel = i.type === 'web' ? '网页' : i.type === 'code' ? '代码' : '笔记';
    let foot = '';
    if (i.type === 'web') {
      foot = `<button class="btn primary" data-act="open" data-id="${esc(i.id)}">打开工具</button>
              <button class="btn" data-act="detail" data-id="${esc(i.id)}">预览 / 详情</button>`;
    } else {
      foot = `<button class="btn primary" data-act="detail" data-id="${esc(i.id)}">查看${typeLabel}</button>
              <button class="btn" data-act="copy" data-id="${esc(i.id)}">复制</button>`;
    }
    return `<div class="card" data-id="${esc(i.id)}">
      <div class="card-top"><div class="card-name">${esc(i.name)}</div>
        <div class="star${USER.favorites.includes(i.id) ? ' on' : ''}" data-act="star" data-id="${esc(i.id)}" title="收藏">★</div></div>
      <div><span class="badge ${esc(i.type)}">${typeLabel}</span></div>
      <div class="card-meta">${esc(desc)}</div>
      ${domain ? `<div class="domain">${esc(domain)}</div>` : ''}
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
    } else if (el.dataset.act === 'open') window.api.openExternal(item.url);
    else if (el.dataset.act === 'copy') copy(item.content);
    else if (el.dataset.act === 'detail') showDetail(item);
  });
  document.querySelectorAll('.card').forEach(c => c.onclick = () => {
    const i = DATA.items.find(x => x.id === c.dataset.id);
    if (i.type === 'web') window.api.openExternal(i.url); else showDetail(i);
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

function showDetail(i) {
  $('#dTitle').textContent = i.name;
  let html = '';
  if (i.type === 'code') {
    html = `<div class="mactions"><button class="mini" id="copyCode">复制代码</button></div>
      <pre><code>${esc(i.content)}</code></pre>`;
    if (i.note) html += `<p style="margin-top:14px;color:#6b7280">${esc(i.note)}</p>`;
  } else if (i.type === 'note') {
    html = `<div class="mactions"><button class="mini" id="copyNote">复制内容</button></div>
      <div class="note-text">${esc(i.content)}</div>`;
  } else {
    const m = metaCache[i.id] || {};
    html = `<div class="mactions"><button class="mini" id="openBrowser">在浏览器打开</button></div>
      <p style="color:#6b7280;margin-bottom:12px">${esc(m.title || i.name)}${m.description ? ' · ' + esc(m.description) : ''}</p>
      <iframe id="previewFrame" src="${esc(i.url)}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
      <p style="color:#9ca3af;font-size:12px;margin-top:8px">若页面空白，是目标网站禁止嵌入，请用「在浏览器打开」。</p>`;
  }
  // 个人备注
  html += `<div style="margin-top:18px"><label style="font-size:12px;color:#6b7280">我的备注（本地保存）</label>
    <textarea id="myNote" style="width:100%;min-height:70px;margin-top:6px;padding:9px;border:1px solid var(--line);border-radius:8px;font-size:13px" placeholder="写点什么…">${esc(USER.notes[i.id] || '')}</textarea></div>`;
  $('#dBody').innerHTML = html;
  $('#detail').classList.remove('hidden');
  $('#myNote').oninput = e => { USER.notes[i.id] = e.target.value; saveUser(); };
  const cc = $('#copyCode'); if (cc) cc.onclick = () => copy(i.content);
  const cn = $('#copyNote'); if (cn) cn.onclick = () => copy(i.content);
  const ob = $('#openBrowser'); if (ob) ob.onclick = () => window.api.openExternal(i.url);
}

async function prefetchMeta() {
  for (const i of DATA.items.filter(x => x.type === 'web')) {
    metaCache[i.id] = await window.api.fetchMeta(i.url);
  }
  render();
}

async function exportData() {
  const p = await window.api.pickSavePath();
  if (!p) return;
  await window.api.exportData(p, { exportedAt: new Date().toISOString(), data: DATA, user: USER });
  toast('已导出');
}

init();
