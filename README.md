# Zena Hub

个人工具工作台 — 把常用网页工具、代码片段、操作笔记聚合到一个可安装的桌面应用里。

基于 Electron，Windows x64，离线可用（内容聚合会联网抓取网页标题与描述）。

## 功能

- 7 个分类：链接与 UTM / SEO 与分析 / 文章与图片 / 邮件模板 / 红人工具 / 代码片段 / 素材与娱乐
- 搜索（名称、标签、备注、代码内容）
- 网页卡片：自动抓取标题与描述，一键在浏览器打开，或应用内预览
- 代码片段 / 笔记：全文查看、一键复制
- 收藏（星标）、个人备注（本地保存，不上传）
- 导出工作台数据为 JSON

## 安装

从 [Releases](../../releases) 下载 `ZenaHub-*-Setup-x64.exe`，双击安装。安装后可创建桌面与开始菜单快捷方式。

## 本地开发

```bash
npm install
npm start          # 运行
npm run dist       # 打包 Windows 安装包（输出到 dist/）
```

国内网络可设置镜像：

```bash
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
npm install --registry=https://registry.npmmirror.com
```

## 修改工具清单

编辑 `data.json`。每条记录：

```json
{
  "id": "唯一标识",
  "name": "显示名称",
  "cat": "分类名（需在 categories 中）",
  "type": "web | code | note",
  "url": "网页地址（type=web 时）",
  "content": "代码或笔记正文（type=code/note 时）",
  "lang": "代码语言（可选）",
  "note": "卡片摘要说明（可选）",
  "tags": ["标签"]
}
```

改完重新 `npm run dist` 打包。

## 数据说明

收藏与个人备注保存在本机 `%APPDATA%\zena-hub\userdata.json`，不随安装包分发，也不会上传。
