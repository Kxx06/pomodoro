const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pomodoroAPI', {
  sendNotification: (title, body) =>
    ipcRenderer.invoke('show-notification', { title, body }),
});
