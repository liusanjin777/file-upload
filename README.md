# Vue3 + Electron + Ant Design Vue 桌面应用

这是一个基于 Vue3 + Electron + Ant Design Vue + TypeScript + Less 技术栈构建的桌面应用。

## 技术栈

- **Vue 3**: 渐进式 JavaScript 框架
- **Electron**: 跨平台桌面应用开发框架
- **Ant Design Vue**: 企业级 UI 设计语言和 Vue 组件库
- **@ant-design/icons-vue**: Ant Design 图标库
- **TypeScript**: JavaScript 的超集，提供类型安全
- **Less**: CSS 预处理器
- **Vite**: 下一代前端构建工具

## 项目结构

```
├── electron/          # Electron 主进程和预加载脚本
│   ├── main.ts       # 主进程入口
│   └── preload.ts    # 预加载脚本
├── src/              # Vue 应用源码
│   ├── App.vue       # 主组件
│   ├── main.ts       # Vue 应用入口
│   ├── style.less    # 全局样式
│   └── vite-env.d.ts # 类型声明
├── index.html        # HTML 入口文件
├── package.json      # 项目配置和依赖
├── tsconfig.json     # TypeScript 配置
├── vite.config.ts    # Vite 配置
└── README.md         # 项目说明
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

启动开发服务器：

```bash
npm run electron:dev
```

这将同时启动：

- Vite 开发服务器 (http://localhost:5173)
- Electron 应用

### 构建应用

构建生产版本：

```bash
npm run electron:build
```

构建后的应用将输出到 `release` 目录。

### 其他命令

```bash
# 仅启动 Vite 开发服务器
npm run dev

# 构建 Vue 应用
npm run build

# 预览构建结果
npm run preview

# 类型检查
npm run type-check

# 代码格式化
npm run format

# 代码检查
npm run lint
```

## 功能特性

- ✅ Vue 3 Composition API
- ✅ TypeScript 支持
- ✅ Electron 桌面应用
- ✅ Ant Design Vue UI 组件
- ✅ Ant Design 图标库
- ✅ Less 样式预处理
- ✅ 热重载开发体验
- ✅ 跨平台构建支持

## 开发说明

1. 主页面包含一个 "Hello World" 欢迎区域
2. 展示了技术栈功能特性卡片
3. 使用了 Ant Design Vue 的布局和组件
4. 集成了 Ant Design 图标库
5. 支持 TypeScript 类型检查
6. 使用 Less 进行样式开发

## 许可证

MIT
