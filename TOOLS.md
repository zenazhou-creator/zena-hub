# Zena 在用网页清单与维护说明

更新日期：2026-12-24

## 结构

```
zena-hub/                 ← 唯一真源仓库
  index.html              ← 20 个在用网页总入口（读 manifest.json 渲染）
  manifest.json           ← 工具目录唯一清单（新增工具只改这里 + 放 tools/ 文件）
  TOOLS.md                ← 本文件
  sync.py                 ← 把 11 个页面同步到 9 个旧仓库（已归档，默认不用跑）
  article-worker.js       ← 文章元数据提取 Worker 源码（部署到 Cloudflare）
  tools/                  ← 20 个在用网页真源（只改这里）
  archive/                ← Zena Hub 桌面端遗留，不维护、不删除
    electron/             ← Electron 源码、旧 data.json、fetch_tools.py 等
    tools/                ← 13 个桌面端独有页面
    vendor/               ← 旧第三方库
```

## 维护规则

1. **新增工具 2 步**：把 HTML 放进 `tools/<文件名>` → 在 `manifest.json` 对应分类加一行 `["名称","文件名.html"]`。总入口自动更新，不用改 `index.html`。
2. **改工具只改 `tools/<文件名>`**，一份源码对应所有线上入口。
3. 9 个工具的线上地址直接指向 `https://zenazhou-creator.github.io/zena-hub/tools/<文件名>`，推送即生效。
4. 9 个独立仓库已于 2026-12-24 **归档（Archived，只读）**，11 条旧地址仍 200 但停在归档时版本；日常改工具只推 `zena-hub`，从总入口访问。若必须刷新某条旧地址，先在 GitHub 取消该仓库归档，再跑 `python sync.py`。
5. **不要运行 `archive/electron/fetch_tools.py`**，它按旧的 Gist 地址抓取，会覆盖新版。
6. 16 个旧 Gist 原件保留作备份，已不在任何在用链接中。
7. Pages 有 CDN 缓存，刚推送后可加 `?v=1` 强制看新版。

## 1. 直接用 zena-hub/tools/ 的 9 个

| 名称 | 线上地址 | 真源 |
|---|---|---|
| utm生成 | `zena-hub/tools/utm.html` | `tools/utm.html` |
| 文章图片分组替换 | `zena-hub/tools/imggroup.html` | `tools/imggroup.html` |
| 图片代码结构 / 优化新增图片 | `zena-hub/tools/picturecode.html` | `tools/picturecode.html` |
| 红人邮件 | `zena-hub/tools/creator_mail.html` | `tools/creator_mail.html` |
| 博客邮件 | `zena-hub/tools/blogmail.html` | `tools/blogmail.html` |
| 图片批量预览（活动） | `zena-hub/tools/bilder.html` | `tools/bilder.html` |
| 任意表格内容复制 | `zena-hub/tools/copytable.html` | `tools/copytable.html` |
| 吸管取色器 | `zena-hub/tools/pickcolor.html` | `tools/pickcolor.html` |
| 文章 / X 推文待译稿 | `zena-hub/tools/article-export.html` | `tools/article-export.html` |

线上前缀统一为 `https://zenazhou-creator.github.io/`。

`article-export.html` 内置 Cloudflare Worker `https://zena-link-meta.zenazhouedimakor.workers.dev/`（源码 = 仓库根目录 `article-worker.js`），页面不显示地址，失败时统一提示 Worker 故障；如需迁移，改 `tools/article-export.html` 的 `DEFAULT_WORKER` 常量即可。Worker 两个分支：
- **文章链接**：抓 H1 / TITLE / 描述 / JSON-LD 封面图（源站不给 CORS，纯前端直连不可用）；导出 2 列，A 列一个单元格 = 1 篇文章，B 列留空写 X 推文。
- **X 帖子链接**（`x.com` / `twitter.com/.../status/<id>`）：走免费公开 `publish.x.com/oembed`（无需 API Key），从 `html` 拆出作者、日期、正文；导出 3 列「链接 / 英语 / 德语（留空）」，链接列用 `[link]` 占位；保留原文换行与段落格式；列宽限制（38/52/52）。

## 2. 旧独立仓库的 11 个页面（已归档，链接仍可用）

| 名称 | 真源 | 同步目标（仓库:路径） | 在用链接 |
|---|---|---|---|
| 站点地图更新维护 | `tools/sitemap.html` | `sitemap-tool:index.html` | `sitemap-tool/` |
| google高级搜索关键字 | `tools/gsearch.html` | `google-search-url:index.html` | `google-search-url/` |
| 文章模块替换 | `tools/zenatool.html` | `zena-tool:index.html` | `zena-tool/` |
| GA4正则匹配式统计 | `tools/ga4regex.html` | `regex:index.html` | `regex/` |
| youtube-creator-finder | `tools/finder.html` | `youtuber-finder:index.html` | `youtuber-finder/` |
| 频道热门播放排行评估 | `tools/videorank.html` | `video-rank:index.html` | `video-rank/` |
| 视频链接查询播放量统计 | `tools/video_views.html` | `video-rank:video-view.html` | `video-rank/video-view.html` |
| 社媒批量获取 | `tools/localize-export.html` | `video-rank:localize-export.html` | `video-rank/localize-export.html` |
| 哈哈哈哈哈哈 | `tools/town.html` | `town:index.html` | `town/` |
| 🖐️🐟️ | `tools/moyu.html` | `moyu-tool:index.html` | `moyu-tool/` |
| notes | `tools/notes.html` | `notes:index.html` | `notes/` |

## 3. 不在这套仓库内的在用项

Netlify / Cloudflare Pages / 第三方站与本地脚本各自独立维护：lofi、干净底图姿势、衣服、做饭🍳、网页摧毁、提取图片、转换、看书、合作需求skills（云盘），以及 PowerRename、X Impression、IMPORTRANGE、CMD 检测 URL 四段文本流程。
