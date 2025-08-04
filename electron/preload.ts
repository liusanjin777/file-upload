import { contextBridge } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // 这里可以暴露一些安全的API给渲染进程
  platform: process.platform,
}) 