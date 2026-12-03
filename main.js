const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');

let win;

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

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('get-data', () => JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf-8')));
ipcMain.handle('open-external', (_e, url) => shell.openExternal(url));

// 自绘标题栏的窗口控制
ipcMain.handle('win-min', () => { if (win) win.minimize(); });
ipcMain.handle('win-max', () => { if (win) { win.isMaximized() ? win.unmaximize() : win.maximize(); } });
ipcMain.handle('win-close', () => { if (win) win.close(); });
ipcMain.handle('win-is-max', () => !!(win && win.isMaximized()));

function userDataPath() { return path.join(app.getPath('userData'), 'userdata.json'); }
ipcMain.handle('load-userdata', () => {
  try { return JSON.parse(fs.readFileSync(userDataPath(), 'utf-8')); }
  catch { return { favorites: [], notes: {} }; }
});
ipcMain.handle('save-userdata', (_e, data) => {
  fs.writeFileSync(userDataPath(), JSON.stringify(data, null, 2), 'utf-8');
  return true;
});

function fetchHtml(url, redirects = 0) {
  return new Promise((resolve) => {
    if (redirects > 4) return resolve(null);
    let lib = url.startsWith('https:') ? https : http;
    const req = lib.get(url, {
      timeout: 9000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZenaHub/1.0' }
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return fetchHtml(new URL(res.headers.location, url).href, redirects + 1).then(resolve);
      }
      if (res.statusCode !== 200) { res.resume(); return resolve(null); }
      const chunks = []; let size = 0;
      res.on('data', c => { size += c.length; if (size > 900000) { res.destroy(); return; } chunks.push(c); });
      res.on('end', () => resolve({ html: Buffer.concat(chunks).toString('utf-8'), finalUrl: url }));
      res.on('error', () => resolve(null));
    });
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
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

// 批量检测 URL 状态码（CMD 工具内置版）
function checkUrl(url, redirects = 0) {
  return new Promise(resolve => {
    if (redirects > 5) return resolve({ code: 0, final: url });
    let lib = url.startsWith('https:') ? https : http;
    const req = lib.request(url, {
      method: 'GET', timeout: 12000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZenaHub/1.0' }
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return checkUrl(new URL(res.headers.location, url).href, redirects + 1).then(resolve);
      }
      res.resume();
      resolve({ code: res.statusCode, final: url });
    });
    req.on('timeout', () => { req.destroy(); resolve({ code: 0, final: url }); });
    req.on('error', () => resolve({ code: 0, final: url }));
    req.end();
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
