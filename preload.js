const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  getData: () => ipcRenderer.invoke('get-data'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  loadUserData: () => ipcRenderer.invoke('load-userdata'),
  saveUserData: (data) => ipcRenderer.invoke('save-userdata', data),
  fetchMeta: (url) => ipcRenderer.invoke('fetch-meta', url),
  pickSavePath: (opts) => ipcRenderer.invoke('pick-save-path', opts),
  pickOpenPath: () => ipcRenderer.invoke('pick-open-path'),
  saveFile: (path, content) => ipcRenderer.invoke('save-file', path, content),
  readFile: (path) => ipcRenderer.invoke('read-file', path),
  readLocalTool: (rel) => ipcRenderer.invoke('read-local-tool', rel),
  getInject: () => ipcRenderer.invoke('get-inject'),
  getDict: () => ipcRenderer.invoke('get-dict'),
  checkUrls: (urls) => ipcRenderer.invoke('check-urls', urls),
  winMin: () => ipcRenderer.invoke('win-min'),
  winMax: () => ipcRenderer.invoke('win-max'),
  winClose: () => ipcRenderer.invoke('win-close'),
  winIsMax: () => ipcRenderer.invoke('win-is-max')
});
