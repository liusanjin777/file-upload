import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // 平台信息
  platform: process.platform,

  // 获取启动参数
  getStartupParams: () => ipcRenderer.invoke('get-startup-params'),

  // 打开文件对话框
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),

  // 监听启动参数
  onStartupParams: (callback: (params: any) => void) => {
    ipcRenderer.on('startup-params', (_, params) => callback(params))
  },
}) 