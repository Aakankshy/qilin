const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  readClipboard: () => ipcRenderer.invoke('clipboard:readClipboard'),
  getAllPaths: () => ipcRenderer.invoke('fs:getAllPaths'),
  clearUserData: () => ipcRenderer.invoke('fs:clearUserData'),
  clearEntry: path => ipcRenderer.invoke('fs:clearEntry', path),
  getFileName: path => ipcRenderer.invoke('fs:getFileName', path),
  getNamePath: name => ipcRenderer.invoke('fs:getNamePath', name),
})