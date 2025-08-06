# Vue3 + Electron + Ant Design Vue 文件上传系统

一个现代化的文件上传系统，支持大文件上传、断点续传、批量上传等功能。

## 功能特性

- ✅ 大文件分片上传
- ✅ 断点续传
- ✅ 批量上传
- ✅ 上传进度显示
- ✅ 暂停/继续/取消上传
- ✅ 上传速度显示
- ✅ 文件大小限制
- ✅ 现代化UI界面
- ✅ **从外部页面自动调用**
- ✅ **URL参数传递**

## 新增功能：外部调用支持

### 使用场景

您的系统现在支持从另一个页面自动打开并接收参数进行上传：

1. **用户在另一个页面上点击上传**
2. **自动打开本系统**
3. **接收另一个页面的参数**
4. **开始进行上传**

### 调用方式

#### 1. 协议调用（推荐）

这是最标准的方式，通过自定义协议 `fileupload://` 调用应用：

```javascript
// 基本协议调用
const token = 'your-auth-token-here'
const url = `fileupload://?token=${encodeURIComponent(token)}`
window.location.href = url

// 带文件路径的协议调用
const url = `fileupload://?token=${encodeURIComponent(token)}&filePath=${encodeURIComponent('C:\\test.pdf')}`

// 完整的协议调用
const url = `fileupload://?token=${encodeURIComponent(token)}&filePath=${encodeURIComponent('C:\\test.pdf')}&uploadUrl=${encodeURIComponent('https://api.example.com/upload')}`
```

#### 2. 命令行参数启动

```bash
# 开发模式启动
npm run electron:dev -- --file-path="C:\test.pdf"

# 带上传地址启动
npm run electron:dev -- --file-path="C:\test.pdf" --upload-url="https://api.example.com/upload"

# 生产模式启动（需要先构建）
./vue3-electron-app.exe --file-path="C:\test.pdf"
```

#### 2. JavaScript调用

```javascript
const { spawn } = require('child_process')

// 启动应用并传递参数
function startUploadApp(filePath, uploadUrl) {
  const args = ['run', 'electron:dev', '--']

  if (filePath) {
    args.push('--file-path', filePath)
  }

  if (uploadUrl) {
    args.push('--upload-url', uploadUrl)
  }

  spawn('npm', args, { stdio: 'inherit' })
}

// 使用示例
startUploadApp('C:\\test.pdf', 'https://api.example.com/upload')
```

#### 3. 使用提供的调用类

```javascript
const FileUploadCaller = require('./example-caller.js')

const caller = new FileUploadCaller()

// 启动应用并上传文件
caller.startWithNpm('C:\\test.pdf', 'https://api.example.com/upload')
```

#### 4. URL参数调用（Web模式）

```javascript
// 基本调用
const url = `http://localhost:5173/?filePath=${encodeURIComponent('C:\\test.pdf')}`
window.open(url, '_blank')

// 带上传地址的调用
const url = `http://localhost:5173/?filePath=${encodeURIComponent('C:\\test.pdf')}&uploadUrl=${encodeURIComponent('https://api.example.com/upload')}`
window.open(url, '_blank')
```

### 支持的参数

| 参数名      | 类型   | 必填 | 说明                           |
| ----------- | ------ | ---- | ------------------------------ |
| `token`     | string | 是   | 认证Token，用于身份验证        |
| `filePath`  | string | 否   | 文件路径，系统会自动提取文件名 |
| `uploadUrl` | string | 否   | 上传服务器地址                 |

### 示例和工具

#### 1. 启动脚本

- `start-app.bat` - Windows批处理启动脚本
- `start-app.ps1` - PowerShell启动脚本

#### 2. 调用示例

- `protocol-caller.html` - 协议调用示例页面
- `example-caller.js` - JavaScript调用类
- `example-caller.html` - Web调用示例页面
- `test-call.html` - 简单测试页面

#### 3. 使用示例

**Windows批处理脚本：**

```bash
# 双击运行 start-app.bat
# 或命令行运行
start-app.bat
```

**PowerShell脚本：**

```powershell
# 运行PowerShell脚本
.\start-app.ps1
```

**JavaScript调用：**

```javascript
// 运行调用示例
node example-caller.js
```

**协议调用：**

1. 打开 `protocol-caller.html`
2. 输入Token和其他参数
3. 点击"通过协议调用"按钮
4. 系统会自动打开文件上传应用

**Web页面调用：**

1. 打开 `example-caller.html`
2. 输入文件路径和上传地址
3. 点击"打开上传系统"按钮
4. 查看系统如何自动接收参数并准备上传

## 安装和运行

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# 启动Vue开发服务器
npm run dev

# 启动Electron应用
npm run electron:dev
```

### 构建应用

```bash
# 构建Web版本
npm run build

# 构建Electron应用
npm run electron:build
```

## 项目结构

```
file-upload/
├── electron/           # Electron主进程文件
│   ├── main.ts        # 主进程入口
│   └── preload.ts     # 预加载脚本
├── src/               # Vue应用源码
│   ├── components/    # Vue组件
│   │   └── FileUpload.vue  # 文件上传组件
│   ├── App.vue        # 主应用组件
│   └── main.ts        # Vue应用入口
├── example-caller.html # 外部调用示例页面
├── package.json       # 项目配置
└── README.md          # 项目说明
```

## 技术栈

- **前端框架**: Vue 3 + TypeScript
- **UI组件库**: Ant Design Vue 4
- **桌面应用**: Electron
- **构建工具**: Vite
- **样式**: Less

## 开发说明

### 文件上传流程

1. 用户选择文件或通过URL参数传入文件路径
2. 系统验证文件大小和类型
3. 将文件分片（默认1MB每片）
4. 逐个上传分片，显示进度
5. 支持暂停、继续、取消操作
6. 上传完成后显示下载链接

### 外部调用流程

1. 外部页面通过URL参数调用系统
2. 系统自动解析URL参数
3. 显示检测到的参数信息
4. 用户点击"开始自动上传"按钮
5. 系统根据参数开始上传流程

## 注意事项

1. **文件路径处理**: 在Web环境中，由于安全限制，无法直接访问本地文件路径。实际使用时需要根据具体环境调整文件获取方式。

2. **跨域问题**: 如果从不同域名的页面调用，需要注意浏览器的跨域限制。

3. **Electron环境**: 在Electron环境中，可以通过IPC通信获取真实的文件路径和内容。

4. **安全性**: 建议对传入的参数进行验证和过滤，防止恶意输入。

## 许可证

MIT License
