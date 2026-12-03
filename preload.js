const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  getData: () => ipcRenderer.invoke('get-data'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  loadUserData: () => ipcRenderer.invoke('load-userdata'),
  saveUserData: (data) => ipcRenderer.invoke('save-userdata', data),
  fetchMeta: (url) => ipcRenderer.invoke('fetch-meta', url),
  pickSavePath: () => ipcRenderer.invoke('pick-save-path'),
  exportData: (path, data) => ipcRenderer.invoke('export-data', path, data)
});
