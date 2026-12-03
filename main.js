const { app, BrowserWindow, ipcMain, shell, dialog, session, net } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');

let win;
let PROXY = null;

// 探测本机可用代理端口，并让主进程 net 请求与页面 webview 使用同一通道。
function probeProxy(port) {
  return new Promise(resolve => {
    let done = false;
    const finish = ok => { if (!done) { done = true; resolve(ok); } };
    try {
      const req = http.request({ host: '127.0.0.1', port, method: 'CONNECT', path: 'github.com:443', timeout: 2500 });
      req.on('connect', (res, socket) => { try { socket.end(); } catch {} finish(res.statusCode === 200); });
      req.on('timeout', () => { req.destroy(); finish(false); });
      req.on('error', () => finish(false));
      req.end();
    } catch { finish(false); }
  });
}
async function setupProxy() {
  for (const port of [7897, 7890, 10809, 1080, 64545]) {
    if (!(await probeProxy(port))) continue;
    PROXY = { host: '127.0.0.1', port };
    try {
      await session.defaultSession.setProxy({
        proxyRules: `http=http://127.0.0.1:${port};https=http://127.0.0.1:${port}`
      });
    } catch {}
    break;
  }
}
ipcMain.handle('get-proxy', () => PROXY);

function createWindow() {
  let bounds = { x: undefined, y: undefined, width: 1340, height: 880, maximized: false };
  try {
    const u = JSON.parse(fs.readFileSync(userDataPath(), 'utf-8'));
    if (u.bounds && typeof u.bounds.width === 'number') bounds = { ...bounds, ...u.bounds };
  } catch {}
  win = new BrowserWindow({
    x: bounds.x, y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    minWidth: 980,
    minHeight: 640,
    title: 'Zena Hub',
    icon: path.join(__dirname, 'icon.png'),
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });
  if (bounds.maximized) win.maximize();
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.loadFile('index.html');
  const saveBounds = () => {
    try {
      const p = userDataPath();
      let u = {};
      try { u = JSON.parse(fs.readFileSync(p, 'utf-8')); } catch {}
      u.bounds = { ...win.getBounds(), maximized: win.isMaximized() };
      fs.writeFileSync(p, JSON.stringify(u, null, 2), 'utf-8');
    } catch {}
  };
  win.on('close', saveBounds);
  win.on('maximize', saveBounds);
  win.on('unmaximize', saveBounds);
}

app.whenReady().then(async () => {
  await setupProxy();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

function userDataPath() { return path.join(app.getPath('userData'), 'userdata.json'); }
function userToolsDir() { return path.join(app.getPath('userData'), 'userTools'); }
function backupDir() { return path.join(app.getPath('userData'), 'backups'); }
function toolFile(id) { return path.join(userToolsDir(), String(id).replace(/[^a-zA-Z0-9_-]/g, '_') + '.html'); }
function readUser() { try { return JSON.parse(fs.readFileSync(userDataPath(), 'utf-8')); } catch { return {}; } }

ipcMain.handle('get-data', () => {
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf-8'));
  const u = readUser();
  const hidden = new Set(Array.isArray(u.hidden) ? u.hidden : []);
  const overrides = (u.overrides && typeof u.overrides === 'object') ? u.overrides : {};
  const meta = (u.metaOverrides && typeof u.metaOverrides === 'object') ? u.metaOverrides : {};
  const custom = Array.isArray(u.customItems)
    ? u.customItems.map(x => ({ ...x, userOwned: x.mode === 'local', mode: x.mode || 'local' })) : [];
  const items = base.items.filter(i => !hidden.has(i.id))
    .map(i => {
      let x = overrides[i.id] ? { ...i, userOwned: true } : i;
      if (meta[x.id]) x = { ...x, ...meta[x.id], metaEdited: true };
      return x;
    })
    .concat(custom);
  const categories = Array.from(new Set([...base.categories, ...custom.map(i => i.cat)]));
  return { ...base, items, categories };
});
ipcMain.handle('open-external', (_e, url) => shell.openExternal(url));

// 自绘标题栏的窗口控制
ipcMain.handle('win-min', () => { if (win) win.minimize(); });
ipcMain.handle('win-max', () => { if (win) { win.isMaximized() ? win.unmaximize() : win.maximize(); } });
ipcMain.handle('win-close', () => { if (win) win.close(); });
ipcMain.handle('win-is-max', () => !!(win && win.isMaximized()));

ipcMain.handle('load-userdata', () => {
  const u = readUser();
  return Object.keys(u).length ? u : { favorites: [], notes: {} };
});
ipcMain.handle('save-userdata', (_e, data) => {
  fs.writeFileSync(userDataPath(), JSON.stringify(data, null, 2), 'utf-8');
  return true;
});

// 统一用 Electron net：自动沿用 session 代理，webview 与抓取走同一通道
function fetchHtml(url, redirects = 0) {
  return new Promise(resolve => {
    if (redirects > 4) return resolve(null);
    let req;
    try {
      req = net.request({
        url, method: 'GET', session: session.defaultSession,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZenaHub/1.0' }
      });
    } catch { return resolve(null); }
    req.on('response', res => {
      const code = res.statusCode;
      if (code >= 300 && code < 400 && res.headers.location) {
        res.resume();
        return fetchHtml(new URL(res.headers.location, url).href, redirects + 1).then(resolve);
      }
      if (code !== 200) { res.resume(); return resolve(null); }
      const chunks = []; let size = 0, over = false;
      res.on('data', c => {
        size += c.length;
        if (size > 900000) { over = true; try { res.destroy(); } catch {} return; }
        chunks.push(c);
      });
      res.on('end', () => resolve(over ? null : { html: Buffer.concat(chunks).toString('utf-8'), finalUrl: url }));
      res.on('error', () => resolve(null));
    });
    req.on('error', () => resolve(null));
    try { req.end(); } catch { resolve(null); }
  });
}
function decodeEntities(s) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim();
}
function parseMeta(html) {
  const out = { title: '', description: '', icon: '' };
  const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (t) out.title = decodeEntities(t[1].replace(/<[^>]+>/g, ''));
  const d = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)
    || html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i);
  if (d) out.description = decodeEntities(d[1]);
  const i = html.match(/<link[^>]+rel=["'](?:icon|shortcut icon)["'][^>]+href=["']([^"']+)["']/i);
  if (i) out.icon = decodeEntities(i[1]);
  return out;
}
ipcMain.handle('fetch-meta', async (_e, url) => {
  const r = await fetchHtml(url);
  if (!r) return null;
  const meta = parseMeta(r.html);
  if (meta.icon && !/^https?:/i.test(meta.icon)) {
    try { meta.icon = new URL(meta.icon, r.finalUrl).href; } catch { meta.icon = ''; }
  }
  return meta;
});

ipcMain.handle('pick-open-path', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: '导入数据', properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json'] }]
  });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('read-file', (_e, filePath) => {
  try { return fs.readFileSync(filePath, 'utf-8'); } catch { return null; }
});

ipcMain.handle('pick-save-path', async (_e, opts = {}) => {
  const r = await dialog.showSaveDialog(win, {
    title: opts.title || '保存文件',
    defaultPath: opts.name || 'export.json',
    filters: opts.filters || [{ name: 'JSON', extensions: ['json'] }]
  });
  return r.canceled ? null : r.filePath;
});
ipcMain.handle('save-file', (_e, filePath, content) => {
  fs.writeFileSync(filePath, content, 'utf-8');
  return true;
});
ipcMain.handle('read-local-tool', (_e, rel) => {
  const p = path.join(__dirname, rel);
  if (!p.startsWith(__dirname)) return null;
  try { return fs.readFileSync(p, 'utf-8'); } catch { return null; }
});
ipcMain.handle('get-inject', () => fs.readFileSync(path.join(__dirname, 'inject-theme.js'), 'utf-8'));
ipcMain.handle('get-dict', () => JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n-data.json'), 'utf-8')));

// 用户自有工具：源码存到 userData/userTools，覆盖内置工具的本地页
ipcMain.handle('read-user-tool', (_e, id) => {
  try { return fs.readFileSync(toolFile(id), 'utf-8'); } catch { return null; }
});
ipcMain.handle('save-user-tool', (_e, id, html, meta = {}) => {
  try {
    if (!fs.existsSync(userToolsDir())) fs.mkdirSync(userToolsDir(), { recursive: true });
    fs.writeFileSync(toolFile(id), String(html || ''), 'utf-8');
    const u = readUser();
    if (meta.overrides) { u.overrides = u.overrides || {}; u.overrides[id] = true; }
    fs.writeFileSync(userDataPath(), JSON.stringify(u, null, 2), 'utf-8');
    return true;
  } catch { return false; }
});
ipcMain.handle('delete-user-tool', (_e, id, custom) => {
  try { fs.unlinkSync(toolFile(id)); } catch {}
  const u = readUser();
  if (u.overrides) delete u.overrides[id];
  if (custom) u.customItems = (u.customItems || []).filter(x => x.id !== id);
  fs.writeFileSync(userDataPath(), JSON.stringify(u, null, 2), 'utf-8');
  return true;
});
ipcMain.handle('fetch-source', async (_e, url) => {
  const r = await fetchHtml(url);
  return r ? { html: r.html, url: r.finalUrl } : null;
});
ipcMain.handle('pick-html-path', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: '选择工具 HTML 文件', properties: ['openFile'],
    filters: [{ name: 'HTML', extensions: ['html', 'htm'] }]
  });
  return r.canceled ? null : r.filePaths[0];
});

// 退出前自动备份：完整用户数据 + 自定义工具 HTML，保留最近 7 份（含时间戳，同一天不覆盖）
function readUserTools() {
  const out = {};
  try {
    if (!fs.existsSync(userToolsDir())) return out;
    for (const f of fs.readdirSync(userToolsDir())) {
      if (/\.html?$/i.test(f)) out[f] = fs.readFileSync(path.join(userToolsDir(), f), 'utf-8');
    }
  } catch {}
  return out;
}
ipcMain.handle('list-user-tools', () => readUserTools());

function backupUserData() {
  try {
    const u = readUser();
    if (!Object.keys(u).length && !Object.keys(readUserTools()).length) return;
    const dir = backupDir();
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const payload = { app: 'Zena Hub', savedAt: new Date().toISOString(), userdata: u, userTools: readUserTools() };
    fs.writeFileSync(path.join(dir, 'backup-' + Date.now() + '.json'), JSON.stringify(payload, null, 2), 'utf-8');
    const files = fs.readdirSync(dir).filter(f => /^backup-\d+\.json$/.test(f)).sort();
    while (files.length > 7) { try { fs.unlinkSync(path.join(dir, files.shift())); } catch {} }
  } catch {}
}
app.on('before-quit', backupUserData);

// 批量检测 URL 状态码（CMD 工具内置版）
function checkUrl(url, redirects = 0) {
  return new Promise(resolve => {
    if (redirects > 5) return resolve({ code: 0, final: url });
    let req;
    try {
      req = net.request({
        url, method: 'GET', session: session.defaultSession,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZenaHub/1.0' }
      });
    } catch { return resolve({ code: 0, final: url }); }
    req.on('response', res => {
      const code = res.statusCode;
      if (code >= 300 && code < 400 && res.headers.location) {
        res.resume();
        return checkUrl(new URL(res.headers.location, url).href, redirects + 1).then(resolve);
      }
      res.resume();
      resolve({ code, final: url });
    });
    req.on('error', () => resolve({ code: 0, final: url }));
    try { req.end(); } catch { resolve({ code: 0, final: url }); }
  });
}
ipcMain.handle('check-urls', async (_e, urls) => {
  const out = [];
  for (const u of urls) {
    const url = u.trim();
    if (!url) continue;
    const r = await checkUrl(url);
    out.push({ url, code: r.code, final: r.final });
  }
  return out;
});
