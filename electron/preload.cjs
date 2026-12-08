const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('haBridge', {
  request: (opts) => ipcRenderer.invoke('ha:request', opts),
  encrypt: (text) => ipcRenderer.invoke('secret:encrypt', text),
  decrypt: (data) => ipcRenderer.invoke('secret:decrypt', data),
})
