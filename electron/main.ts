import { app, BrowserWindow, ipcMain } from 'electron'
import { join, resolve } from 'path'

const isDev = process.env.NODE_ENV === 'development'

// 存储启动参数
let startupParams: { filePath?: string; uploadUrl?: string; token?: string } = {}
let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'preload.js'),
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'))
  }

  // 等待页面加载完成后发送启动参数
  mainWindow.webContents.on('did-finish-load', () => {
    if (startupParams.filePath || startupParams.uploadUrl || startupParams.token) {
      mainWindow?.webContents.send('startup-params', startupParams)
    }
  })

  return mainWindow
}

// 处理命令行参数
function parseCommandLineArgs() {
  const args = process.argv.slice(2)

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]

    if (arg === '--file-path' && i + 1 < args.length) {
      startupParams.filePath = args[i + 1]
      i++ // 跳过下一个参数
    } else if (arg === '--upload-url' && i + 1 < args.length) {
      startupParams.uploadUrl = args[i + 1]
      i++ // 跳过下一个参数
    } else if (arg === '--token' && i + 1 < args.length) {
      startupParams.token = args[i + 1]
      i++ // 跳过下一个参数
    } else if (arg.startsWith('--file-path=')) {
      startupParams.filePath = arg.split('=')[1]
    } else if (arg.startsWith('--upload-url=')) {
      startupParams.uploadUrl = arg.split('=')[1]
    } else if (arg.startsWith('--token=')) {
      startupParams.token = arg.split('=')[1]
    }
  }
}



// 处理协议调用
function handleProtocolCall(url: string) {
  try {
    const urlObj = new URL(url)
    const params = new URLSearchParams(urlObj.search)

    startupParams = {
      filePath: params.get('filePath') || undefined,
      uploadUrl: params.get('uploadUrl') || undefined,
      token: params.get('token') || undefined,
    }

    // 如果窗口已经存在，发送参数
    if (mainWindow) {
      mainWindow.webContents.send('startup-params', startupParams)
    }

    console.log('协议调用参数:', startupParams)
  } catch (error) {
    console.error('解析协议URL失败:', error)
  }
}

// IPC通信处理
ipcMain.handle('get-startup-params', () => {
  return startupParams
})

ipcMain.handle('open-file-dialog', async () => {
  const { dialog } = require('electron')
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: '所有文件', extensions: ['*'] },
      { name: '文档', extensions: ['pdf', 'doc', 'docx', 'txt'] },
      { name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif'] },
    ],
  })

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0]
  }
  return null
})

app.whenReady().then(() => {
  // 注册自定义协议
  if (process.defaultApp) {
    if (process.argv.length >= 2) {
      app.setAsDefaultProtocolClient('fileupload', process.execPath, [resolve(process.argv[1])])
    }
  } else {
    app.setAsDefaultProtocolClient('fileupload')
  }

  // 解析命令行参数
  parseCommandLineArgs()

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// 处理协议调用（macOS）
app.on('open-url', (event, url) => {
  event.preventDefault()
  handleProtocolCall(url)
})

// 处理协议调用（Windows）
app.on('second-instance', (_, commandLine) => {
  // 有人试图运行第二个实例，我们应该聚焦到我们的窗口
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  }

  // 检查是否有协议调用
  const protocolUrl = commandLine.find(arg => arg.startsWith('fileupload://'))
  if (protocolUrl) {
    handleProtocolCall(protocolUrl)
  }
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit()
}) 