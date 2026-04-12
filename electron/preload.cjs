const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('minisocDesktop', {
  isDesktop: true,
  apiBaseUrl: process.env.MINISOC_API_BASE_URL || 'http://127.0.0.1:8000/api',
  getSetupStatus: () => ipcRenderer.invoke('desktop:get-setup-status'),
  getDesktopConfig: () => ipcRenderer.invoke('desktop:get-config'),
  saveDesktopConfig: (payload) => ipcRenderer.invoke('desktop:save-config', payload),
  restartBackend: () => ipcRenderer.invoke('desktop:restart-backend'),
})
