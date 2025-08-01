# 天气查询桌面应用

一个基于 Electron 的跨平台桌面天气查询应用。

## 功能特性

- 🌤️ 实时天气查询
- 🎨 现代化UI设计
- 💻 支持 Windows、macOS、Linux
- 📱 响应式界面
- ⚡ 快速查询响应

## 技术栈

- **Electron** - 桌面应用框架
- **HTML/CSS/JavaScript** - 前端技术
- **高德地图API** - 天气数据来源
- **electron-builder** - 应用打包工具

## 安装和运行

### 前置要求

- Node.js (版本 14 或更高)
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 开发模式运行

```bash
npm run dev
```

### 生产模式运行

```bash
npm start
```

## 打包应用

### 打包所有平台

```bash
npm run dist
```

### 单独打包平台

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## API 配置

应用已配置高德地图天气API，可获取真实天气数据。

**API 特性**：
- 🌤️ 实时天气数据
- 🇨🇳 支持全国城市查询
- 📍 自动城市定位和编码
- 🔄 API调用失败时自动降级到演示数据

**API 流程**：
1. 通过地理编码API获取城市adcode
2. 使用adcode查询实时天气信息
3. 数据格式转换和展示

## 项目结构

```
weather-app/
│
├── main.js              # Electron 主进程
├── package.json         # 项目配置
├── README.md           # 说明文档
│
├── src/                # 源代码目录
│   ├── index.html      # 主页面
│   ├── css/
│   │   └── style.css   # 样式文件
│   └── js/
│       └── weather.js  # 天气查询逻辑
│
├── assets/             # 资源文件
└── dist/              # 打包输出目录
```

## 使用说明

1. 启动应用
2. 在输入框中输入城市名称（如：北京、上海、深圳）
3. 点击"查询"按钮或按回车键
4. 查看天气信息

## 开发说明

### 从 macOS 打包 Windows 应用

本项目已配置好跨平台打包，可直接在 macOS 上打包 Windows 应用：

```bash
npm run build:win
```

打包后的文件将在 `dist/` 目录中。

## 许可证

MIT License