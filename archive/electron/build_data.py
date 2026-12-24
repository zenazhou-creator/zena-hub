import json

ximpression = r'''(async () => {
  const rows = new Map();
  // ========= 在这里修改【东八区固定起止日期】 =========
  const startDate = new Date('2026-11-01T00:00:00+08:00');
  const endDate   = new Date('2026-11-30T23:59:59+08:00');
  // ====================================================
  const scrollTimes = 30;
  const waitMs = 700;
  let stopFlag = false; // 终止抓取标记

  for (let i = 0; i < scrollTimes; i++) {
    if (stopFlag) break;
    document.querySelectorAll('article[data-testid="tweet"]').forEach(article => {
      const linkEl = article.querySelector('a[href*="/status/"]');
      if (!linkEl) return;
      const link = linkEl.href.split('?')[0];
      if (rows.has(link)) return;

      const timeEl = article.querySelector('time');
      if (!timeEl) return;
      const pubTime = new Date(timeEl.dateTime);

      // 碰到早于起始时间的推文，触发停止
      if (pubTime < startDate) { stopFlag = true; return; }
      // 晚于结束日期的跳过
      if (pubTime > endDate) return;

      // 抓取浏览量 Impression
      const analyticsLink = article.querySelector('a[href*="/analytics"]');
      let imp = 'N/A';
      if (analyticsLink) {
        const txt = analyticsLink.innerText.trim();
        const numMatch = txt.match(/[\d,.]+[KMB]?/);
        if (numMatch) imp = numMatch[0];
      }

      rows.set(link, {
        time: pubTime.toISOString(),
        Impression: imp,
        url: link
      });
    });
    window.scrollBy(0, 1200);
    await new Promise(r => setTimeout(r, waitMs));
  }

  let table = '发布时间\tImpression\t推文链接\n';
  rows.forEach(item => table += `${item.time}\t${item.Impression}\t${item.url}\n`);
  console.log(table);
  alert(`抓取完成！一共抓到 ${rows.size} 条，数据打印在 Console 面板，手动复制`);
})();'''

powerrename = '''【批量给文章图片重命名 / 固定顺序】

1. 微软商店安装 PowerRename（Expressions 扩展工具）：
   https://apps.microsoft.com/detail/xp89dcgq3k6vld?hl=zh-CN&gl=US
2. 在文件资源管理器的「列标题」右键勾选启用【修改日期】，按修改日期排序。
3. Alt+P 打开预览窗格，确认图片顺序正确。
4. 全选图片 → 右键 → 使用 PowerRename 重命名(E)
5. Search for:  .*
   勾选【正则表达式】
6. Replace with: story-to-video-${start=1}
   ${start=1}：从 1 开始自动生成连续数字 1,2,3,4...
7. 其他按需勾选，右侧面板实时预览效果 → 应用。

⚠️ 注意：该软件不能自己读取修改日期。若顺序不对，可先按修改日期排序后
全选随便重命名成「1(1)」这类名字以固定顺序；所有操作 Ctrl+Z 可回退。'''

cmd_check = '''【CMD 批量检测 URL 状态码（404 / 301）】
速度慢，但可后台跑。三个文件放同一文件夹。

新建 urls.txt：
https://site.com/page1
https://site.com/page2
https://site.com/abc-notfound
https://site.com/test

新建 checkurl.bat：
@echo off
echo URL,Status > result.csv
for /f "delims=" %%u in (urls.txt) do (
    echo Checking: %%u
    for /f "delims=" %%s in ('curl.exe -L -s -o nul -w "%%{http_code}" "%%u"') do (
        echo %%u,%%s >> result.csv
    )
)
echo 完成！结果保存在 result.csv
pause

输出：result.csv'''

importrange = '''=ARRAYFORMULA(IMPORTRANGE("https://docs.google.com/spreadsheets/d/1EB7y022dmTWqkpC3QBIHffXJ01K9OrIOgFn9w-XUkxU","视频渠道上线!E122:E1000"))'''

shortlinks = '''短链 / 跟踪链接工具集合（原文未提供具体 URL）：
• Cuttly — URL Shortener, Branded Short Links, QR & Analytics
• Goo.su
• reurl — URL Shortener
• X.gd — URL短縮サービス
• Linktree — Free Link Shortener Tool
• 网址批量打开工具 — AMZ123 跨境导航

其他入口：WordPress · Cloudflare Pages · GA4 · Google 趋势 ·
Google Search Console · 促进收录 · 关键字规划工具'''

gist_note = '''源：Gist / raw.githack CDN 托管，用作静态 HTML 工具的 raw 直链。
自建工具页模板： zenazhou-creator.github.io
相关账号：
• Google Cloud 控制台（YouTube API 凭据）
  https://console.cloud.google.com/apis/api/youtube.googleapis.com/credentials?project=corded-smithy-499202-c1
• Cloudflare Pages 部署'''

items = [
    # 链接与 UTM
    dict(id="utm", name="UTM 生成", cat="链接与 UTM", type="web", url="https://gist.githack.com/zenazhou-creator/5d68c56e27d3b06715ec93afb22b3945/raw/utm.html", tags=["UTM", "追踪"]),
    dict(id="track", name="跟踪链接 / 短链工具集", cat="链接与 UTM", type="note", content=shortlinks, tags=["短链", "跟踪"]),
    dict(id="batchopen", name="网址批量打开工具", cat="链接与 UTM", type="note", content="AMZ123 跨境导航 — 网址批量打开工具（原文未提供 URL）。\n用途：一次打开多个网址做批量检查。", tags=["批量"]),
    dict(id="gistcdn", name="源代码 CDN / 部署账号", cat="链接与 UTM", type="note", content=gist_note, tags=["Gist", "CDN", "部署"]),

    # SEO 与分析
    dict(id="sitemap", name="站点地图更新维护", cat="SEO 与分析", type="web", url="https://zenazhou-creator.github.io/sitemap-tool/", tags=["sitemap"]),
    dict(id="gsearch", name="Google 高级搜索关键字", cat="SEO 与分析", type="web", url="https://zenazhou-creator.github.io/google-search-url/", tags=["Google", "关键词"]),
    dict(id="ga4regex", name="GA4 正则匹配式统计", cat="SEO 与分析", type="web", url="https://zenazhou-creator.github.io/regex/", tags=["GA4", "正则"]),
    dict(id="videorank", name="频道热门播放排行评估", cat="SEO 与分析", type="web", url="https://zenazhou-creator.github.io/video-rank/", tags=["YouTube", "排行"]),
    dict(id="video views", name="视频链接查询播放量统计", cat="SEO 与分析", type="web", url="https://gist.githack.com/zenazhou-creator/0ae22cfd644fe58cc4e25a61805c3578/raw/video-view.html", tags=["YouTube", "播放量"]),
    dict(id="ximpression", name="自动抓取 X Impression 统计", cat="SEO 与分析", type="code", lang="javascript", content=ximpression, tags=["X", "Impression", "书签脚本"], note="在 X 时间线页面打开控制台粘贴运行。修改脚本顶部起止日期即可；日期字符串必须用单引号，避免与 JS 外层双引号冲突。"),
    dict(id="datastudio", name="Looker Studio 数据看板", cat="SEO 与分析", type="web", url="https://datastudio.google.com/u/0/reporting/bd6841f9-2b47-457c-b3be-ee5df60a9281/page/V3ZlF", tags=["报表"]),
    dict(id="chanid", name="Find YouTube Channel ID", cat="SEO 与分析", type="note", content="User & Account Lookup Tool — 查找 YouTube 频道 ID（原文未提供 URL）。", tags=["YouTube"]),

    # 文章与图片
    dict(id="zenatool", name="文章模块 de es / 模块替换", cat="文章与图片", type="web", url="https://zenazhou-creator.github.io/zena-tool/", tags=["文章", "模块"]),
    dict(id="imggroup", name="文章图片分组 / 图片替换", cat="文章与图片", type="web", url="https://gist.githack.com/zenazhou-creator/1b6a2fe14c1743150602d2f57a9d5d60/raw/zena.html", tags=["图片"]),
    dict(id="picturecode", name="图片代码结构 / 优化新增图片", cat="文章与图片", type="web", url="https://gist.githack.com/zenazhou-creator/3c4d274c3e9fcc02fcf403fdba99c2c3/raw/picture-code.html", tags=["图片", "HTML"]),
    dict(id="rename", name="文件命名 / 文章图片命名", cat="文章与图片", type="note", content=powerrename, tags=["PowerRename", "重命名"]),
    dict(id="bilder", name="图片批量预览（活动）", cat="文章与图片", type="web", url="https://gist.githack.com/zenazhou-creator/10a62de01de1508c83d4e9dd002cb2dd/raw/bilder.html", tags=["图片", "预览"]),
    dict(id="copytable", name="任意表格内容复制", cat="文章与图片", type="web", url="https://gist.githack.com/zenazhou-creator/475a06726c4ccbe6692844e477086498/raw/copy.html", tags=["表格"]),
    dict(id="extractimg", name="提取图片", cat="文章与图片", type="web", url="https://extract.pics/", tags=["图片"]),
    dict(id="webp2jpg", name="官号封面 / WebP 转 JPG", cat="文章与图片", type="web", url="https://renzhezhilu.github.io/webp2jpg-online/#/", tags=["封面", "格式转换"]),
    dict(id="pickcolor", name="吸管取色器", cat="文章与图片", type="web", url="https://gist.githack.com/zenazhou-creator/2e6ba79951cd777ae111c97642971915/raw/pickcolor.html", tags=["取色"]),

    # 邮件模板
    dict(id="creator mail", name="红人邮件（合作邀请）", cat="邮件模板", type="web", url="https://gist.githack.com/zenazhou-creator/5b129d9e706fd865875ca8ce1fbc560c/raw/video-kooperation.html", tags=["邮件", "红人"]),
    dict(id="blogmail", name="博客邮件", cat="邮件模板", type="web", url="https://gist.githack.com/zenazhou-creator/7bad790b7c085ac10cd37fbee1a96dc9/raw/blog-kooperation.html", tags=["邮件", "博客"]),
    dict(id="skill", name="合作需求 Skill", cat="邮件模板", type="note", content="本地已安装 Skill：edimakor-collaboration-email\n路径：C:\\Users\\admin\\.workbuddy\\skills\\edimakor-collaboration-email\\\n\n生成德语合作邮件 + Excel Brief；默认 Excel + 邮件，含 POC 规则与官方链接库。", tags=["Skill", "合作"]),

    # 红人工具
    dict(id="finder", name="YouTube Creator Finder", cat="红人工具", type="web", url="https://zenazhou-creator.github.io/youtuber-finder/", tags=["YouTube", "红人"]),
    dict(id="ytdownload", name="YouTube 视频下载", cat="红人工具", type="note", content="YouTube 视频下载（原文未提供具体工具 URL）。", tags=["YouTube", "下载"]),
    dict(id="importrange", name="IMPORTRANGE 公式", cat="红人工具", type="code", lang="excel", content=importrange, tags=["Google Sheets", "公式"]),

    # CMD / 代码片段
    dict(id="cmdcheck", name="CMD 检测 URL 状态码", cat="代码片段", type="code", lang="batch", content=cmd_check, tags=["CMD", "404", "301"]),

    # 素材与娱乐
    dict(id="lofi", name="lofi", cat="素材与娱乐", type="web", url="https://sad-knuth-b86599.netlify.app/", tags=["音乐"]),
    dict(id="destroy", name="网页摧毁", cat="素材与娱乐", type="web", url="https://destroy.spritefusion.com/", tags=["娱乐"]),
    dict(id="town", name="哈哈哈哈哈哈", cat="素材与娱乐", type="web", url="https://zenazhou-creator.github.io/town/", tags=["娱乐"]),
    dict(id="moyu", name="🖐️🐟️ 摸鱼", cat="素材与娱乐", type="web", url="https://zenazhou-creator.github.io/moyu-tool/", tags=["娱乐"]),
    dict(id="pose", name="干净底图姿势", cat="素材与娱乐", type="web", url="https://ai-pose-gallery.pages.dev/", tags=["AI", "素材"]),
    dict(id="costume", name="衣服", cat="素材与娱乐", type="web", url="https://ai-costume-gallery.pages.dev/", tags=["AI", "素材"]),
    dict(id="notes", name="notes", cat="素材与娱乐", type="web", url="https://zenazhou-creator.github.io/notes/", tags=["笔记"]),
    dict(id="recipe", name="做饭 🍳", cat="素材与娱乐", type="web", url="https://recipe-dew.pages.dev/", tags=["生活"]),
    dict(id="translate", name="场景翻译 / scene.pkg", cat="素材与娱乐", type="web", url="https://wetranslate.thiscould.work/scene.pkg/", tags=["翻译"]),
]

data = {
    "title": "Zena Hub",
    "subtitle": "个人工具工作台",
    "categories": ["链接与 UTM", "SEO 与分析", "文章与图片", "邮件模板", "红人工具", "代码片段", "素材与娱乐"],
    "items": items,
}

out = r'C:/Users/admin/WorkBuddy/2026-11-30-12-09-32/workspace/zena-hub/data.json'
with open(out, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print('WROTE', out)
print('ITEMS', len(items))
print('CATS', {c: sum(1 for i in items if i['cat'] == c) for c in data['categories']})
