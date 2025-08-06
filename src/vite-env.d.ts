/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// Electron API 类型声明
interface ElectronAPI {
  platform: string
  getStartupParams: () => Promise<{ filePath?: string; uploadUrl?: string; token?: string }>
  openFileDialog: () => Promise<string | null>
  onStartupParams: (callback: (params: { filePath?: string; uploadUrl?: string; token?: string }) => void) => void
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
} 