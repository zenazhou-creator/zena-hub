# Zena Hub

个人工具工作台 v1.2.1 — 把常用工具**内置成应用功能**，不只是网页跳转。

基于 Electron，Windows x64。25 个工具类页面已抓取源码内置，离线可用；2 个需登录/在线的服务在应用内以 Webview 打开。低饱和淡紫主题，中 / 英 / 德三语（默认中文，可随时切换）。

## 功能

- **内置工具页（25 个）**：UTM 生成、站点地图、Google 搜索关键字、GA4 正则、视频排行/播放量、文章模块替换、图片分组/代码结构/批量预览、表格复制、取色器、红人/博客邮件模板、YouTube Creator Finder、摸鱼、lofi、笔记、菜谱、场景翻译等。点击即开，不跳浏览器，断网可用。
- **交互工具面板**：批量 URL 状态码检测（替代 CMD 脚本，可导出 CSV）、X Impression 抓取（日期可配）、IMPORTRANGE 公式生成。
- **在线服务（2 个）**：Looker Studio、网页摧毁，在应用内 Webview 打开。
- 7 个分类、全文搜索、标签筛选、收藏、个人备注（本地保存）、导出数据。
- 多标签页：可同时打开多个工具来回切换。
- **三语**：侧栏顶部 `中 / EN / DE` 切换，外壳文案与工具名同步翻译；工具页内部高频标签通过注入层翻译，并统一为淡紫低饱和配色与更小字号。语言选择本地保存。

## 安装

从 [Releases](../../releases) 下载 `ZenaHub-*-Setup-x64.exe`，双击安装。

## 本地开发

```bash
npm install
npm start          # 运行
npm run dist       # 打包 Windows 安装包（输出到 dist/）
```

国内网络镜像：

```bash
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
npm install --registry=https://registry.npmmirror.com
```

## 内置工具怎么更新

每个工具是 `tools/<id>.html`，由 `fetch_tools.py` 从原始网址抓取。要更新：

```bash
python fetch_tools.py
```

外部 JS 依赖放在 `vendor/`，HTML 里已改成相对路径引用。抓到新工具后，`data.json` 里对应条目加 `mode: "local"` 和 `local: "tools/<文件名>"`。

## 数据说明

- `data.json` — 工具清单。字段：`mode`（`local` 内置 / `online` 在线）、`local`（内置 HTML 路径）。
- 收藏与个人备注保存在本机 `%APPDATA%\zena-hub\userdata.json`，不上传。
