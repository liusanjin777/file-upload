# 文件上传系统安装说明

## 安装步骤

### 1. 构建应用

```bash
# 安装依赖
npm install

# 构建应用
npm run electron:build
```

构建完成后，可执行文件将位于 `release` 目录中。

### 2. 安装应用

#### Windows

1. 运行 `release/win-unpacked/vue3-electron-app.exe` 或安装包
2. 系统会自动注册 `fileupload://` 协议
3. 安装完成后，协议调用功能即可使用

#### macOS

1. 运行 `release/mac/vue3-electron-app.app`
2. 系统会自动注册 `fileupload://` 协议
3. 安装完成后，协议调用功能即可使用

#### Linux

1. 运行 `release/linux-unpacked/vue3-electron-app` 或安装包
2. 系统会自动注册 `fileupload://` 协议
3. 安装完成后，协议调用功能即可使用

## 协议调用测试

### 1. 基本测试

在浏览器地址栏输入：

```
fileupload://?token=test-token
```

如果应用正常打开并显示Token参数，说明协议注册成功。

### 2. 完整测试

在浏览器地址栏输入：

```
fileupload://?token=test-token&filePath=C:\test.pdf&uploadUrl=https://api.example.com/upload
```

### 3. 使用测试页面

1. 打开 `protocol-caller.html`
2. 输入测试参数
3. 点击"通过协议调用"按钮

## 协议格式

### 基本格式

```
fileupload://?参数名=参数值&参数名=参数值
```

### 支持的参数

| 参数名    | 必填 | 说明      |
| --------- | ---- | --------- |
| token     | 是   | 认证Token |
| filePath  | 否   | 文件路径  |
| uploadUrl | 否   | 上传地址  |

### 示例

```javascript
// 基本调用
fileupload://?token=your-token-here

// 带文件路径
fileupload://?token=your-token&filePath=C:\test.pdf

// 完整调用
fileupload://?token=your-token&filePath=C:\test.pdf&uploadUrl=https://api.example.com/upload
```

## 故障排除

### 1. 协议调用无响应

**可能原因：**

- 应用未正确安装
- 协议未正确注册
- 防火墙阻止

**解决方法：**

1. 重新安装应用
2. 检查应用是否在系统注册表中正确注册
3. 临时关闭防火墙测试

### 2. 应用打开但参数未传递

**可能原因：**

- 参数格式错误
- URL编码问题

**解决方法：**

1. 检查参数格式是否正确
2. 确保参数值正确编码
3. 查看应用控制台日志

### 3. 权限问题

**可能原因：**

- 应用没有注册协议的权限
- 系统安全策略限制

**解决方法：**

1. 以管理员身份运行安装程序
2. 检查系统安全设置
3. 手动注册协议（高级用户）

## 手动注册协议（高级）

如果自动注册失败，可以手动注册协议：

### Windows

```reg
Windows Registry Editor Version 5.00

[HKEY_CLASSES_ROOT\fileupload]
@="URL:File Upload Protocol"
"URL Protocol"=""

[HKEY_CLASSES_ROOT\fileupload\shell]

[HKEY_CLASSES_ROOT\fileupload\shell\open]

[HKEY_CLASSES_ROOT\fileupload\shell\open\command]
@="\"C:\\Path\\To\\Your\\App\\vue3-electron-app.exe\" \"%1\""
```

### macOS

```bash
# 创建协议处理文件
cat > ~/Library/Preferences/com.example.vue3-electron-app.plist << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleURLTypes</key>
    <array>
        <dict>
            <key>CFBundleURLName</key>
            <string>File Upload Protocol</string>
            <key>CFBundleURLSchemes</key>
            <array>
                <string>fileupload</string>
            </array>
        </dict>
    </array>
</dict>
</plist>
EOF
```

### Linux

```bash
# 创建桌面文件
cat > ~/.local/share/applications/vue3-electron-app.desktop << EOF
[Desktop Entry]
Name=File Upload App
Exec=/path/to/your/app/vue3-electron-app %u
Type=Application
MimeType=x-scheme-handler/fileupload;
EOF

# 更新MIME数据库
update-desktop-database ~/.local/share/applications
```

## 开发模式测试

在开发模式下测试协议调用：

```bash
# 启动开发服务器
npm run dev

# 在另一个终端启动Electron
npm run electron:dev
```

然后使用测试页面或直接在浏览器中测试协议调用。

## 注意事项

1. **安全性**：Token参数包含敏感信息，请确保在安全的环境中使用
2. **编码**：URL参数需要正确编码，特别是包含特殊字符的路径
3. **权限**：某些系统可能需要管理员权限来注册协议
4. **兼容性**：不同操作系统的协议处理方式可能略有不同
