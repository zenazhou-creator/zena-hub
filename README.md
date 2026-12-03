# Zena Hub

个人工具工作台 v1.4.0 — 把常用工具**内置成应用功能**，不只是网页跳转。

基于 Electron，Windows x64。25 个离线内置工具页 + 在线工具 + 交互面板，共 39 项。低饱和淡紫主题 + 多巴胺 / 黑白 / 春节红共 4 款皮肤，中 / 英 / 德三语（默认中文）。

## 功能

- **39 项工具**：25 个离线内置页 + 短链集 / Google UTM / Channel ID / 部署入口 / PowerRename 命名 / yt-dlp 下载 / 合作 Skill 等升级工具 + 3 个交互面板 + 在线服务。点击即开，离线工具断网可用。
- **分组**：工作区（全部 / 收藏 / 最近使用 / 常用置顶）、按主题 9 类（含 AI 素材、摸鱼与生活、我的空间）、按来源（内置离线 / 在线服务 / 代码片段）。
- **三语**：右上角 `中 ▾` 切换，外壳、工具名、分类全三语；工具页内部高频标签通过注入层实时翻译。切语言不会丢失页面里已填内容。
- **4 款皮肤**：右上角 ◐ 切换，自动穿透到内嵌工具页。
- **多标签 + 分屏**：标签拖拽排序，最多 3 个面板并排，分隔条可拖拽调宽度。
- **数据安全**：收藏、笔记、速记、使用记录本地保存；支持导出 JSON 备份 + 导入恢复。搜索全局匹配（不受当前分类限制）。
- **快捷键**：`Ctrl+K` 搜索、`Ctrl+W` 关标签、`Ctrl+Tab` 切标签、`Esc` 回工作台；双击标题栏最大化/还原。
- **会话恢复**：窗口位置大小、打开的标签、分屏布局重启后自动恢复。
- **在线服务**：加载中 / 失败提示 + 重试 + 浏览器打开兜底。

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
- 收藏、备注、速记、使用记录和窗口状态保存在本机 `%APPDATA%\zena-hub\userdata.json`，不上传。
- 顶部栏 `↧` 导出全部数据为 JSON，`↥` 导入恢复。

## 更新记录

- **v1.4.0**：分组重排（摸鱼与生活 / AI 素材 / 我的空间）、7 个 note 升级为真实工具、导入数据、搜索全局化、语言/皮肤热切换、快捷键、窗口与会话恢复、在线加载提示、速记面板、LICENSE。
- **v1.3.0**：自绘标题栏、三组分类、图标卡片、4 皮肤、拖拽标签、分屏。
- **v1.2.1**：修复空白页、图标式卡片。
- **v1.2**：低饱和淡紫 UI、三语、工具页主题注入。
- **v1.1**：25 个工具源码内置，离线可用。
