const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1240,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    title: 'Zena Hub',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('get-data', () => {
  const p = path.join(__dirname, 'data.json');
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
});

ipcMain.handle('open-external', (_e, url) => shell.openExternal(url));

// 本地用户数据（收藏 / 备注）
function userDataPath() {
  return path.join(app.getPath('userData'), 'userdata.json');
}
ipcMain.handle('load-userdata', () => {
  try { return JSON.parse(fs.readFileSync(userDataPath(), 'utf-8')); }
  catch { return { favorites: [], notes: {} }; }
});
ipcMain.handle('save-userdata', (_e, data) => {
  fs.writeFileSync(userDataPath(), JSON.stringify(data, null, 2), 'utf-8');
  return true;
});

// 内容聚合：抓取网页 title / description / 图标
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
        const next = new URL(res.headers.location, url).href;
        return fetchHtml(next, redirects + 1).then(resolve);
      }
      if (res.statusCode !== 200) { res.resume(); return resolve(null); }
      const chunks = [];
      let size = 0;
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
    || html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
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

ipcMain.handle('pick-save-path', async () => {
  const r = await dialog.showSaveDialog(win, {
    title: '导出工作台数据',
    defaultPath: 'zena-hub-export.json',
    filters: [{ name: 'JSON', extensions: ['json'] }]
  });
  return r.canceled ? null : r.filePath;
});
ipcMain.handle('export-data', (_e, filePath, data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  return true;
});
