const I18N = {
  zh: {
    cats: {
      '链接与 UTM': '链接与 UTM', 'SEO 与分析': 'SEO 与分析', '文章与图片': '文章与图片', '邮件模板': '邮件模板', '红人工具': '红人工具', '代码片段': '代码片段', 'AI 素材': 'AI 素材', '摸鱼与生活': '摸鱼与生活', '我的空间': '我的空间'
    },
    ui: {
      brandSub: '个人工具工作台', search: '搜索工具 / 标签', all: '全部', fav: '收藏',
      importData: '导入数据', recent: '最近使用', frequent: '常用置顶', catRecent: '最近打开的工具', catFrequent: '按打开次数排序', toastImported: '数据已导入', toastImportFail: '文件格式不正确', toastNoRecent: '还没有打开记录', loadFail: '加载失败', retry: '重试', loading: '加载中…', emptyMemo: '还没有速记', newMemo: '新建速记', memoTitle: '标题', memoBody: '内容', memoSave: '保存', memoDelete: '删除', memoTip: '速记保存在本地，不会上传',
      home: '工作台', export: '导出数据', version: 'v1.6.4',
      groupWork: '工作区', groupTopic: '按主题', groupSource: '按来源',
      split: '分屏', theme: '皮肤', splitPane: '分屏对比', emptyPane: '空面板', emptyPaneHint: '点击顶部标签，在此面板打开工具', toastFirstOpen: '请先打开一个工具', fav: '收藏',
      srcLocal: '内置离线', srcOnline: '在线服务', srcCode: '代码片段', srcNote: '我的笔记',
      langTitle: '显示语言', minimize: '最小化', maximize: '最大化', close: '关闭',
      catAll: '全部工具', catFav: '你收藏的常用工具', countSuffix: '项',
      noMatch: '没有匹配的项目', openTool: '打开工具', useTool: '使用工具',
      builtin: '内置工具', online: '在线', code: '代码', note: '笔记',
      back: '返回列表', external: '浏览器打开', reload: '刷新',
      addTool: '添加工具', addTitle: '添加新工具', editTitle: '编辑工具', addByUrl: '贴网址', addByFile: '选 HTML', addManual: '手填',
      lblUrl: '网址', lblFile: '本地文件', lblName: '名称', lblCat: '分类', lblTags: '标签（逗号分隔）', lblDesc: '描述（可不填）', lblMode: '保存为',
      localSrc: '内置源码（离线可用）', onlineOpen: '在线打开', fetchInfo: '抓取信息', pickFile: '选择文件', noFile: '未选择文件',
      btnCancel: '取消', btnSave: '保存', ctxUpdate: '重新抓取源码', ctxEdit: '编辑', ctxDelete: '删除', ctxReset: '恢复内置版本',
      toastAdded: '工具已添加', toastUpdated: '源码已更新', toastDeleted: '已删除', toastReset: '已恢复内置版本',
      toastFetchFail: '抓取失败，请手动填写', toastNeedUrl: '请先填网址', backupMemos: '备份速记到文件', restoreMemos: '从文件恢复速记',
      toastBackedUp: '速记已备份', toastRestored: '速记已恢复', urlPlaceholder: 'https://example.com/tool.html',
      tkRegex: '正则测试', tkJson: 'JSON 格式化', tkDedupe: '文本去重', tkStamp: '时间戳转换', tkInput: '输入内容', tkPattern: '正则表达式', tkFlags: '标志位', tkMatch: '匹配结果', tkNoMatch: '无匹配', tkFormat: '格式化 / 压缩', tkDedupeTip: '每行一条，保留首次出现', tkDedupeRun: '去重', tkStampNow: '当前时间戳', tkStampToDate: '时间戳 → 日期', tkDateToStamp: '日期 → 时间戳', tkStampTip: '秒 / 毫秒自动识别', tkCopy: '复制结果', tkMin: '压缩',
      ccSearch: '搜索命令…', ccCopy: '复制', ccEmpty: '没有匹配的命令',
      hmTitle: '最近 30 天使用热力图', hmTip: '颜色越深表示当天打开次数越多', hmTotal: '总打开次数', hmDays: '活跃天数', hmTop: '最常用工具', hmNone: '还没有使用记录',
      todoTitle: '我的待办', todoNew: '添加任务', todoPlaceholder: '要做什么？', todoEmpty: '还没有任务', todoDone: '完成', todoUndo: '撤销', todoClear: '清除已完成',
      tzNow: '当前时间', tzCn: '中国 · 北京', tzDe: '德国 · 柏林', tzDiff: '时差', tzSummer: '夏令时', tzWinter: '冬令时', tzHint: '德国时间会自动按夏令时/冬令时切换',
      bmTitle: '从书签导入工具', bmTip: '选择 Chrome / Edge 导出的书签 HTML 文件，自动识别链接并生成工具卡片', bmPick: '选择书签文件', bmFound: '找到 N 个链接', bmImport: '导入 N 个工具', bmSkip: '已跳过重复', bmDone: '已导入 N 个工具', bmNone: '没有找到可用链接', bmFilters: 'HTML 文件',
      scTitle: '工作场景', scTip: '保存当前打开的标签和分屏布局，一键恢复', scNew: '保存当前场景', scName: '场景名称', scEmpty: '还没有保存的场景', scLoad: '切换', scDel: '删除', scSaved: '场景已保存', scLoaded: '场景已切换', scTabs: '标签', scPanes: '面板',
      qlTitle: '常用平台入口', qlTip: '点击直接在应用内打开，登录状态会保留', qlEmpty: '还没有入口', qlAdd: '添加入口',
      ikTitle: '图片压缩与转换', ikTip: '图片只在本地处理，不会上传', ikPick: '选择图片', ikQuality: '压缩质量', ikScale: '缩放比例', ikFormat: '输出格式', ikRun: '开始处理', ikResult: '处理结果', ikDownload: '下载', ikEmpty: '先选择一张图片', ikDone: '处理完成', ikOriginal: '原图', ikPreview: '预览',
      descBuiltin: '已内置 · 离线可用', descOnline: '在线工具',
      toastCopied: '已复制到剪贴板', toastFaved: '已收藏', toastUnfaved: '已取消收藏',
      toastNoUrl: '先输入网址', toastChecking: '检测中…', toastDone: '完成',
      toastGen: '已生成', toastExport: '已导出', toastFirstCheck: '先检测',
      myNote: '我的备注（本地保存）', placeholderNote: '写点什么…',
      panel: {
        urlTitle: '批量检测 URL 状态码',
        urlHint: '每行一个网址，自动跟随跳转，结果可导出 CSV。替代原来的 CMD 脚本。',
        run: '开始检测', exportCsv: '导出 CSV', copyResult: '复制结果',
        status: '状态码', url: '网址', err: 'ERR',
        xTitle: 'X / Twitter 推文 Impression 抓取',
        xHint: '选好日期 → 复制脚本 → 在 X 时间线页面按 F12 打开控制台粘贴运行。结果是制表符文本，直接粘进表格。',
        startDate: '起始日期', endDate: '结束日期', scrolls: '滚动次数',
        genScript: '生成脚本', copyScript: '复制脚本', scriptReady: '脚本已生成',
        irTitle: 'IMPORTRANGE 公式生成',
        irHint: '填入 Google Sheets 地址和范围，自动生成公式。',
        sheetUrl: '表格地址', sheetName: '工作表名称', range: '范围',
        genFormula: '生成公式', copyFormula: '复制公式', formulaReady: '公式已生成'
      }
    },
    tools: {
      textkit: ['文本工具箱', '正则测试 · JSON 格式化 · 去重 · 时间戳'],
      cmdcheat: ['命令速查', 'yt-dlp / ffmpeg / git 常用命令可搜索复制'],
      heatmap: ['使用热力图', '查看最近 30 天工具使用分布'],
      todo: ['轻待办', '本地保存的简单任务清单'],
      timezone: ['中德时区换算', '中国与德国时间实时对照'],
      bookmarks: ['书签批量导入', '从 Chrome / Edge 书签一次导入工具'],
      scenes: ['工作场景快照', '保存并一键切换标签与分屏布局'],
      quicklinks: ['常用入口', '常用平台后台一键打开'],
      imagekit: ['图片压缩转换', '本地压缩、转换格式与调整尺寸'],
      gautm: ['Google UTM 生成器', 'Google 官方 campaign URL builder'],
      memos: ['我的速记', '多条速记，本地保存'],
      utm: ['UTM 生成', '生成带 UTM 参数的追踪链接'],
      track: ['跟踪链接 / 短链工具集', '短链与跟踪链接工具入口汇总'],
      batchopen: ['网址批量打开工具', '一次打开多个网址做批量检查'],
      gistcdn: ['源代码 CDN / 部署账号', 'Gist 直链与静态页部署入口'],
      sitemap: ['站点地图更新维护', '生成与维护 sitemap.xml'],
      gsearch: ['Google 高级搜索关键字', '构造 Google 高级搜索语句'],
      ga4regex: ['GA4 正则匹配', '按正则规则统计 GA4 事件'],
      videorank: ['频道播放排行', '评估频道视频播放排行'],
      videoviews: ['视频播放量查询', '按链接查询视频播放量'],
      ximpression: ['X Impression 抓取', '抓取 X 推文展示量并导出'],
      datastudio: ['Looker Studio 数据看板', '可视化数据报表看板'],
      chanid: ['Find YouTube Channel ID', '查找 YouTube 频道 ID'],
      zenatool: ['文章模块 / 模块替换', '文章模块语言变体与替换'],
      imggroup: ['文章图片分组 / 图片替换', '文章图片批量分组与替换'],
      picturecode: ['图片代码结构 / 优化新增图片', '生成图片 HTML 代码结构'],
      rename: ['文件命名 / 文章图片命名', '批量重命名文章图片'],
      bilder: ['图片批量预览', '批量预览图片效果'],
      copytable: ['任意表格内容复制', '从网页表格提取并复制内容'],
      extractimg: ['提取图片', '从页面批量提取图片'],
      webp2jpg: ['官号封面 / WebP 转 JPG', 'WebP 图片转 JPG 格式'],
      pickcolor: ['吸管取色器', '屏幕取色与色值复制'],
      creatormail: ['红人邮件（合作邀请）', '红人合作邀请邮件模板'],
      blogmail: ['博客邮件', '博客合作邮件模板'],
      skill: ['合作需求 Skill', '合作邮件与 Brief 生成技能'],
      finder: ['YouTube Creator Finder', '按主题查找 YouTube 红人'],
      ytdownload: ['YouTube 视频下载', 'YouTube 视频下载入口'],
      importrange: ['IMPORTRANGE 公式', '跨表格引用公式生成'],
      cmdcheck: ['CMD 检测 URL 状态码', '批量检测网址状态码'],
      lofi: ['lofi', '背景音乐播放器'],
      destroy: ['网页摧毁', '网页破坏效果娱乐工具'],
      town: ['哈哈哈哈哈哈', '趣味互动页面'],
      moyu: ['摸鱼', '摸鱼放松小工具'],
      pose: ['干净底图姿势', 'AI 姿势素材图库'],
      costume: ['衣服', 'AI 服装素材图库'],
      notes: ['notes', '在线笔记页面'],
      recipe: ['做饭', '菜谱与生活工具'],
      translate: ['场景翻译 / scene.pkg', '场景包翻译工具']
    }
  },
  en: {
    cats: {
      '链接与 UTM': 'Links & UTM', 'SEO 与分析': 'SEO & Analytics', '文章与图片': 'Articles & Images', '邮件模板': 'Email templates', '红人工具': 'Creator tools', '代码片段': 'Code snippets', 'AI 素材': 'AI assets', '摸鱼与生活': 'Fun & life', '我的空间': 'My space'
    },
    ui: {
      brandSub: 'Personal toolkit', search: 'Search tools / tags', all: 'All', fav: 'Starred',
      importData: 'Import data', recent: 'Recent', frequent: 'Most used', catRecent: 'Recently opened tools', catFrequent: 'Sorted by usage', toastImported: 'Data imported', toastImportFail: 'Invalid file format', toastNoRecent: 'No history yet', loadFail: 'Failed to load', retry: 'Retry', loading: 'Loading…', emptyMemo: 'No memos yet', newMemo: 'New memo', memoTitle: 'Title', memoBody: 'Content', memoSave: 'Save', memoDelete: 'Delete', memoTip: 'Memos are saved locally, never uploaded',
      home: 'Workspace', export: 'Export data', version: 'v1.6.4',
      groupWork: 'Workspace', groupTopic: 'By topic', groupSource: 'By source',
      split: 'Split view', theme: 'Theme', splitPane: 'Split compare', emptyPane: 'Empty pane', emptyPaneHint: 'Click a tab above to open a tool here', toastFirstOpen: 'Open a tool first', fav: 'Star',
      srcLocal: 'Built-in offline', srcOnline: 'Online', srcCode: 'Code', srcNote: 'My notes',
      langTitle: 'Display language', minimize: 'Minimize', maximize: 'Maximize', close: 'Close',
      catAll: 'All tools', catFav: 'Your starred tools', countSuffix: 'items',
      noMatch: 'No matching items', openTool: 'Open tool', useTool: 'Use tool',
      builtin: 'Built-in', online: 'Online', code: 'Code', note: 'Note',
      back: 'Back to list', external: 'Open in browser', reload: 'Reload',
      addTool: 'Add tool', addTitle: 'Add a new tool', editTitle: 'Edit tool', addByUrl: 'Paste URL', addByFile: 'Pick HTML', addManual: 'Fill manually',
      lblUrl: 'URL', lblFile: 'Local file', lblName: 'Name', lblCat: 'Category', lblTags: 'Tags (comma separated)', lblDesc: 'Description (optional)', lblMode: 'Save as',
      localSrc: 'Embedded source (offline)', onlineOpen: 'Open online', fetchInfo: 'Fetch info', pickFile: 'Choose file', noFile: 'No file chosen',
      btnCancel: 'Cancel', btnSave: 'Save', ctxUpdate: 'Refresh source', ctxEdit: 'Edit', ctxDelete: 'Delete', ctxReset: 'Restore built-in',
      toastAdded: 'Tool added', toastUpdated: 'Source updated', toastDeleted: 'Deleted', toastReset: 'Built-in restored',
      toastFetchFail: 'Fetch failed, fill manually', toastNeedUrl: 'Enter a URL first', backupMemos: 'Back up memos', restoreMemos: 'Restore memos',
      toastBackedUp: 'Memos backed up', toastRestored: 'Memos restored', urlPlaceholder: 'https://example.com/tool.html',
      tkRegex: 'Regex tester', tkJson: 'JSON format', tkDedupe: 'Dedupe lines', tkStamp: 'Timestamp converter', tkInput: 'Input', tkPattern: 'Pattern', tkFlags: 'Flags', tkMatch: 'Matches', tkNoMatch: 'No match', tkFormat: 'Format / minify', tkDedupeTip: 'One item per line, keep first occurrence', tkDedupeRun: 'Dedupe', tkStampNow: 'Current timestamp', tkStampToDate: 'Timestamp → date', tkDateToStamp: 'Date → timestamp', tkStampTip: 'Seconds / milliseconds auto-detected', tkCopy: 'Copy result', tkMin: 'Minify',
      ccSearch: 'Search commands…', ccCopy: 'Copy', ccEmpty: 'No matching commands',
      hmTitle: 'Usage heatmap, last 30 days', hmTip: 'Darker means more opens that day', hmTotal: 'Total opens', hmDays: 'Active days', hmTop: 'Most used', hmNone: 'No usage yet',
      todoTitle: 'My to-do list', todoNew: 'Add task', todoPlaceholder: 'What needs doing?', todoEmpty: 'No tasks yet', todoDone: 'Done', todoUndo: 'Undo', todoClear: 'Clear completed',
      tzNow: 'Current time', tzCn: 'China · Beijing', tzDe: 'Germany · Berlin', tzDiff: 'Time difference', tzSummer: 'Summer time', tzWinter: 'Winter time', tzHint: 'Germany switches between CEST and CET automatically',
      bmTitle: 'Import tools from bookmarks', bmTip: 'Choose a Chrome / Edge bookmarks HTML file; links become tool cards', bmPick: 'Choose bookmarks file', bmFound: 'N links found', bmImport: 'Import N tools', bmSkip: 'Duplicates skipped', bmDone: 'N tools imported', bmNone: 'No links found', bmFilters: 'HTML files',
      scTitle: 'Workspace scenes', scTip: 'Save current tabs and split layout, restore with one click', scNew: 'Save current scene', scName: 'Scene name', scEmpty: 'No saved scenes', scLoad: 'Switch', scDel: 'Delete', scSaved: 'Scene saved', scLoaded: 'Scene switched', scTabs: 'tabs', scPanes: 'panes',
      qlTitle: 'Quick links', qlTip: 'Open inside the app; login state is kept', qlEmpty: 'No links yet', qlAdd: 'Add link',
      ikTitle: 'Image compression & conversion', ikTip: 'Images are processed locally, never uploaded', ikPick: 'Choose image', ikQuality: 'Quality', ikScale: 'Scale', ikFormat: 'Output format', ikRun: 'Process', ikResult: 'Result', ikDownload: 'Download', ikEmpty: 'Choose an image first', ikDone: 'Done', ikOriginal: 'Original', ikPreview: 'Preview',
      descBuiltin: 'Built in · works offline', descOnline: 'Online tool',
      toastCopied: 'Copied to clipboard', toastFaved: 'Starred', toastUnfaved: 'Unstarred',
      toastNoUrl: 'Enter URLs first', toastChecking: 'Checking…', toastDone: 'Done',
      toastGen: 'Generated', toastExport: 'Exported', toastFirstCheck: 'Run a check first',
      myNote: 'My note (saved locally)', placeholderNote: 'Write something…',
      panel: {
        urlTitle: 'Batch URL status checker',
        urlHint: 'One URL per line. Follows redirects, exports to CSV. Replaces the old CMD script.',
        run: 'Check', exportCsv: 'Export CSV', copyResult: 'Copy results',
        status: 'Status', url: 'URL', err: 'ERR',
        xTitle: 'X / Twitter impression scraper',
        xHint: 'Pick dates → copy script → paste in X timeline console (F12). Output is tab-separated.',
        startDate: 'Start date', endDate: 'End date', scrolls: 'Scrolls',
        genScript: 'Generate script', copyScript: 'Copy script', scriptReady: 'Script generated',
        irTitle: 'IMPORTRANGE formula builder',
        irHint: 'Enter Sheet URL and range to generate the formula.',
        sheetUrl: 'Sheet URL', sheetName: 'Sheet name', range: 'Range',
        genFormula: 'Generate formula', copyFormula: 'Copy formula', formulaReady: 'Formula generated'
      }
    },
    tools: {
      textkit: ['Text toolkit', 'Regex, JSON format, dedupe, timestamp'],
      cmdcheat: ['Command cheat sheet', 'Searchable yt-dlp / ffmpeg / git commands'],
      heatmap: ['Usage heatmap', 'Tool usage over the last 30 days'],
      todo: ['Quick to-do', 'Simple task list saved locally'],
      timezone: ['CN/DE time', 'Live China and Germany time converter'],
      bookmarks: ['Import bookmarks', 'Import tools from Chrome / Edge bookmarks'],
      scenes: ['Workspace scenes', 'Save and switch tabs and split layouts'],
      quicklinks: ['Quick links', 'One-click access to frequently used dashboards'],
      imagekit: ['Image converter', 'Local compression, format and resize'],
      gautm: ['Google UTM builder', 'Official Google campaign URL builder'],
      memos: ['My memos', 'Multiple notes saved locally'],
      utm: ['UTM generator', 'Build tracking links with UTM parameters'],
      track: ['Tracking / short link tools', 'Collection of short link and tracking tools'],
      batchopen: ['Batch URL opener', 'Open multiple URLs at once for bulk checks'],
      gistcdn: ['Source CDN / deploy accounts', 'Gist raw links and static page deployment'],
      sitemap: ['Sitemap maintenance', 'Generate and maintain sitemap.xml'],
      gsearch: ['Google advanced search', 'Build Google advanced search queries'],
      ga4regex: ['GA4 regex matcher', 'Match and count GA4 events by regex'],
      videorank: ['Channel view ranking', 'Evaluate channel video view rankings'],
      videoviews: ['Video view lookup', 'Check view counts by video URL'],
      ximpression: ['X impression scraper', 'Scrape X post impressions and export'],
      datastudio: ['Looker Studio dashboard', 'Data visualization dashboard'],
      chanid: ['Find YouTube Channel ID', 'Look up a YouTube channel ID'],
      zenatool: ['Article module / replace', 'Article language variants and replacements'],
      imggroup: ['Article image grouping', 'Batch group and replace article images'],
      picturecode: ['Image HTML structure', 'Generate image HTML code structure'],
      rename: ['File / image renaming', 'Batch rename article images'],
      bilder: ['Image batch preview', 'Preview images in bulk'],
      copytable: ['Table content copier', 'Extract and copy content from web tables'],
      extractimg: ['Image extractor', 'Batch extract images from pages'],
      webp2jpg: ['Cover / WebP to JPG', 'Convert WebP images to JPG'],
      pickcolor: ['Color picker', 'Screen color picker and hex copy'],
      creatormail: ['Creator outreach email', 'Creator collaboration invitation template'],
      blogmail: ['Blog outreach email', 'Blog collaboration email template'],
      skill: ['Collaboration skill', 'Outreach email and brief generator'],
      finder: ['YouTube Creator Finder', 'Find YouTube creators by topic'],
      ytdownload: ['YouTube video download', 'YouTube video download entry'],
      importrange: ['IMPORTRANGE formula', 'Cross-sheet reference formula builder'],
      cmdcheck: ['CMD URL status check', 'Batch check URL status codes'],
      lofi: ['lofi', 'Background music player'],
      destroy: ['Destroy webpage', 'Fun page destruction effect'],
      town: ['Haha', 'Interactive fun page'],
      moyu: ['Slack off', 'Relaxing mini tool'],
      pose: ['Clean pose images', 'AI pose image gallery'],
      costume: ['Costumes', 'AI costume image gallery'],
      notes: ['notes', 'Online notes page'],
      recipe: ['Cooking', 'Recipes and life tools'],
      translate: ['Scene translation / scene.pkg', 'Scene package translation tool']
    }
  },
  de: {
    cats: {
      '链接与 UTM': 'Links & UTM', 'SEO 与分析': 'SEO & Analyse', '文章与图片': 'Artikel & Bilder', '邮件模板': 'E-Mail-Vorlagen', '红人工具': 'Creator-Tools', '代码片段': 'Codeschnipsel', 'AI 素材': 'KI-Assets', '摸鱼与生活': 'Spaß & Alltag', '我的空间': 'Mein Bereich'
    },
    ui: {
      brandSub: 'Persönliches Werkzeugset', search: 'Werkzeuge / Tags suchen', all: 'Alle', fav: 'Favoriten',
      importData: 'Daten importieren', recent: 'Zuletzt', frequent: 'Häufig', catRecent: 'Kürzlich geöffnete Werkzeuge', catFrequent: 'Nach Nutzung sortiert', toastImported: 'Daten importiert', toastImportFail: 'Ungültiges Dateiformat', toastNoRecent: 'Noch kein Verlauf', loadFail: 'Laden fehlgeschlagen', retry: 'Erneut versuchen', loading: 'Lädt…', emptyMemo: 'Noch keine Notizen', newMemo: 'Neue Notiz', memoTitle: 'Titel', memoBody: 'Inhalt', memoSave: 'Speichern', memoDelete: 'Löschen', memoTip: 'Notizen bleiben lokal und werden nie hochgeladen',
      home: 'Arbeitsbereich', export: 'Daten exportieren', version: 'v1.6.4',
      groupWork: 'Arbeitsbereich', groupTopic: 'Nach Thema', groupSource: 'Nach Quelle',
      split: 'Geteilt', theme: 'Design', splitPane: 'Vergleich', emptyPane: 'Leerer Bereich', emptyPaneHint: 'Oben ein Tab wählen, um ein Werkzeug zu öffnen', toastFirstOpen: 'Zuerst ein Werkzeug öffnen', fav: 'Favorit',
      srcLocal: 'Integriert offline', srcOnline: 'Online', srcCode: 'Code', srcNote: 'Meine Notizen',
      langTitle: 'Anzeigesprache', minimize: 'Minimieren', maximize: 'Maximieren', close: 'Schließen',
      catAll: 'Alle Werkzeuge', catFav: 'Deine Favoriten', countSuffix: 'Einträge',
      noMatch: 'Keine passenden Einträge', openTool: 'Werkzeug öffnen', useTool: 'Werkzeug nutzen',
      builtin: 'Integriert', online: 'Online', code: 'Code', note: 'Notiz',
      back: 'Zurück zur Liste', external: 'Im Browser öffnen', reload: 'Neu laden',
      addTool: 'Werkzeug hinzufügen', addTitle: 'Neues Werkzeug', editTitle: 'Werkzeug bearbeiten', addByUrl: 'URL einfügen', addByFile: 'HTML wählen', addManual: 'Manuell',
      lblUrl: 'URL', lblFile: 'Lokale Datei', lblName: 'Name', lblCat: 'Kategorie', lblTags: 'Schlagwörter (kommagetrennt)', lblDesc: 'Beschreibung (optional)', lblMode: 'Speichern als',
      localSrc: 'Quelle einbetten (offline)', onlineOpen: 'Online öffnen', fetchInfo: 'Infos abrufen', pickFile: 'Datei wählen', noFile: 'Keine Datei gewählt',
      btnCancel: 'Abbrechen', btnSave: 'Speichern', ctxUpdate: 'Quelle aktualisieren', ctxEdit: 'Bearbeiten', ctxDelete: 'Löschen', ctxReset: 'Standard wiederherstellen',
      toastAdded: 'Werkzeug hinzugefügt', toastUpdated: 'Quelle aktualisiert', toastDeleted: 'Gelöscht', toastReset: 'Standard wiederhergestellt',
      toastFetchFail: 'Abruf fehlgeschlagen, bitte manuell füllen', toastNeedUrl: 'Zuerst URL eingeben', backupMemos: 'Notizen sichern', restoreMemos: 'Notizen wiederherstellen',
      toastBackedUp: 'Notizen gesichert', toastRestored: 'Notizen wiederhergestellt', urlPlaceholder: 'https://example.com/tool.html',
      tkRegex: 'Regex-Test', tkJson: 'JSON formatieren', tkDedupe: 'Zeilen entduplizieren', tkStamp: 'Zeitstempel umrechnen', tkInput: 'Eingabe', tkPattern: 'Muster', tkFlags: 'Flags', tkMatch: 'Treffer', tkNoMatch: 'Kein Treffer', tkFormat: 'Formatieren / minimieren', tkDedupeTip: 'Ein Eintrag pro Zeile, erste Beibehaltung', tkDedupeRun: 'Entfernen', tkStampNow: 'Aktueller Zeitstempel', tkStampToDate: 'Zeitstempel → Datum', tkDateToStamp: 'Datum → Zeitstempel', tkStampTip: 'Sekunden / Millisekunden automatisch erkannt', tkCopy: 'Ergebnis kopieren', tkMin: 'Minimieren',
      ccSearch: 'Befehle suchen…', ccCopy: 'Kopieren', ccEmpty: 'Keine passenden Befehle',
      hmTitle: 'Nutzungs-Heatmap, letzte 30 Tage', hmTip: 'Dunkler = mehr Öffnungen an diesem Tag', hmTotal: 'Öffnungen gesamt', hmDays: 'Aktive Tage', hmTop: 'Meist genutzt', hmNone: 'Noch keine Nutzung',
      todoTitle: 'Meine Aufgaben', todoNew: 'Aufgabe hinzufügen', todoPlaceholder: 'Was ist zu tun?', todoEmpty: 'Noch keine Aufgaben', todoDone: 'Erledigt', todoUndo: 'Rückgängig', todoClear: 'Erledigte löschen',
      tzNow: 'Aktuelle Zeit', tzCn: 'China · Peking', tzDe: 'Deutschland · Berlin', tzDiff: 'Zeitunterschied', tzSummer: 'Sommerzeit', tzWinter: 'Winterzeit', tzHint: 'Deutschland wechselt automatisch zwischen CEST und CET',
      bmTitle: 'Werkzeuge aus Lesezeichen importieren', bmTip: 'Chrome / Edge Lesezeichen-HTML wählen, Links werden zu Werkzeugkarten', bmPick: 'Lesezeichen-Datei wählen', bmFound: 'N Links gefunden', bmImport: 'N Werkzeuge importieren', bmSkip: 'Duplikate übersprungen', bmDone: 'N Werkzeuge importiert', bmNone: 'Keine Links gefunden', bmFilters: 'HTML-Dateien',
      scTitle: 'Arbeits-Szenarien', scTip: 'Aktuelle Tabs und Aufteilung speichern, mit einem Klick wiederherstellen', scNew: 'Aktuelles Szenario speichern', scName: 'Szenario-Name', scEmpty: 'Keine gespeicherten Szenarien', scLoad: 'Wechseln', scDel: 'Löschen', scSaved: 'Szenario gespeichert', scLoaded: 'Szenario gewechselt', scTabs: 'Tabs', scPanes: 'Bereiche',
      qlTitle: 'Schnellzugriff', qlTip: 'Direkt in der App öffnen, Anmeldung bleibt erhalten', qlEmpty: 'Noch keine Einträge', qlAdd: 'Eintrag hinzufügen',
      ikTitle: 'Bildkomprimierung & -konvertierung', ikTip: 'Bilder werden lokal verarbeitet und nie hochgeladen', ikPick: 'Bild wählen', ikQuality: 'Qualität', ikScale: 'Skalierung', ikFormat: 'Ausgabeformat', ikRun: 'Verarbeiten', ikResult: 'Ergebnis', ikDownload: 'Herunterladen', ikEmpty: 'Zuerst ein Bild wählen', ikDone: 'Fertig', ikOriginal: 'Original', ikPreview: 'Vorschau',
      descBuiltin: 'Integriert · offline nutzbar', descOnline: 'Online-Werkzeug',
      toastCopied: 'In die Zwischenablage kopiert', toastFaved: 'Zu Favoriten hinzugefügt', toastUnfaved: 'Aus Favoriten entfernt',
      toastNoUrl: 'Zuerst URLs eingeben', toastChecking: 'Prüfe…', toastDone: 'Fertig',
      toastGen: 'Erzeugt', toastExport: 'Exportiert', toastFirstCheck: 'Zuerst prüfen',
      myNote: 'Meine Notiz (lokal gespeichert)', placeholderNote: 'Schreib etwas…',
      panel: {
        urlTitle: 'URL-Status批量prüfung',
        urlHint: 'Eine URL pro Zeile. Folgt Weiterleitungen, CSV-Export. Ersetzt das alte CMD-Skript.',
        run: 'Prüfen', exportCsv: 'CSV exportieren', copyResult: 'Ergebnis kopieren',
        status: 'Status', url: 'URL', err: 'ERR',
        xTitle: 'X / Twitter Impression-Scraper',
        xHint: 'Datum wählen → Skript kopieren → in X-Timeline-Konsole (F12) einfügen. Ausgabe ist tab-getrennt.',
        startDate: 'Startdatum', endDate: 'Enddatum', scrolls: 'Scrolls',
        genScript: 'Skript erzeugen', copyScript: 'Skript kopieren', scriptReady: 'Skript erzeugt',
        irTitle: 'IMPORTRANGE-Formelgenerator',
        irHint: 'Sheet-URL und Bereich eingeben, um die Formel zu erzeugen.',
        sheetUrl: 'Sheet-URL', sheetName: 'Sheet-Name', range: 'Bereich',
        genFormula: 'Formel erzeugen', copyFormula: 'Formel kopieren', formulaReady: 'Formel erzeugt'
      }
    },
    tools: {
      textkit: ['Text-Werkzeugkiste', 'Regex, JSON, Duplikate, Zeitstempel'],
      cmdcheat: ['Befehle nachschlagen', 'Durchsuchbare yt-dlp / ffmpeg / git Befehle'],
      heatmap: ['Nutzungs-Heatmap', 'Werkzeugnutzung der letzten 30 Tage'],
      todo: ['Kleine Aufgaben', 'Einfache Aufgabenliste, lokal gespeichert'],
      timezone: ['CN/DE Zeit', 'Live-Umrechnung China und Deutschland'],
      bookmarks: ['Lesezeichen importieren', 'Werkzeuge aus Chrome / Edge Lesezeichen'],
      scenes: ['Arbeits-Szenarien', 'Tabs und geteilte Layouts speichern und wechseln'],
      quicklinks: ['Schnellzugriff', 'Häufig genutzte Dashboards direkt öffnen'],
      imagekit: ['Bildkonverter', 'Lokal komprimieren, konvertieren, skalieren'],
      gautm: ['Google UTM-Generator', 'Offizieller Google Campaign-URL-Builder'],
      memos: ['Meine Notizen', 'Mehrere Notizen, lokal gespeichert'],
      utm: ['UTM-Generator', 'Tracking-Links mit UTM-Parametern erzeugen'],
      track: ['Tracking- / Kurzlink-Tools', 'Sammlung von Kurzlink- und Tracking-Tools'],
      batchopen: ['URL-Batch-Öffner', 'Mehrere URLs gleichzeitig öffnen'],
      gistcdn: ['Source-CDN / Deploy-Konten', 'Gist-Raw-Links und statisches Hosting'],
      sitemap: ['Sitemap-Pflege', 'sitemap.xml erzeugen und pflegen'],
      gsearch: ['Google-Suche erweitert', 'Google-Suchanfragen konstruieren'],
      ga4regex: ['GA4-Regex-Matcher', 'GA4-Ereignisse per Regex abgleichen'],
      videorank: ['Kanal-Aufrufrangliste', 'Aufruf-Rangliste eines Kanals bewerten'],
      videoviews: ['Videoaufrufe abfragen', 'Aufrufe pro Video-URL abfragen'],
      ximpression: ['X-Impression-Scraper', 'X-Impressionen erfassen und exportieren'],
      datastudio: ['Looker Studio Dashboard', 'Datenvisualisierungs-Dashboard'],
      chanid: ['YouTube-Kanal-ID finden', 'YouTube-Kanal-ID nachschlagen'],
      zenatool: ['Artikelmodul / ersetzen', 'Sprachvarianten für Artikel'],
      imggroup: ['Artikelbilder gruppieren', 'Artikelbilder批量 gruppieren und ersetzen'],
      picturecode: ['Bild-HTML-Struktur', 'HTML-Codestruktur für Bilder erzeugen'],
      rename: ['Datei- / Bildumbenennung', 'Artikelbilder批量 umbenennen'],
      bilder: ['Bilder-Batchvorschau', 'Bilder in Massen ansehen'],
      copytable: ['Tabelleninhalte kopieren', 'Inhalte aus Webs Tabellen extrahieren'],
      extractimg: ['Bilder extrahieren', 'Bilder批量 von Seiten extrahieren'],
      webp2jpg: ['Cover / WebP zu JPG', 'WebP-Bilder in JPG umwandeln'],
      pickcolor: ['Farbpicker', 'Bildschirmfarbe wählen und kopieren'],
      creatormail: ['Creator-E-Mail', 'Vorlage für Kooperationsanfragen'],
      blogmail: ['Blog-E-Mail', 'Vorlage für Blog-Kooperationen'],
      skill: ['Kooperations-Skill', 'E-Mail- und Brief-Generator'],
      finder: ['YouTube Creator Finder', 'YouTube-Creators nach Thema finden'],
      ytdownload: ['YouTube-Video-Download', 'YouTube-Download-Eingang'],
      importrange: ['IMPORTRANGE-Formel', 'Formel für tabellenübergreifende Verweise'],
      cmdcheck: ['CMD-URL-Statusprüfung', 'Statuscodes批量 prüfen'],
      lofi: ['lofi', 'Hintergrundmusik-Player'],
      destroy: ['Webseite zerstören', 'Spaß-Effekt für Webseiten'],
      town: ['Haha', 'Interaktive Spaßseite'],
      moyu: ['Faulenzen', 'Entspannungs-Minitool'],
      pose: ['Saubere Posen-Bilder', 'KI-Posen-Bildgalerie'],
      costume: ['Kostüme', 'KI-Kostüm-Bildgalerie'],
      notes: ['notes', 'Online-Notizseite'],
      recipe: ['Kochen', 'Rezepte und Alltagstools'],
      translate: ['Szenenübersetzung / scene.pkg', 'Scene-Package-Übersetzungstool']
    }
  }
};

// v1.6.4 新增文案（分屏/备份/命令速查三语等），统一在此补齐，避免散落在三处大词典里。
const EXTRA_UI = {
  zh: {
    unsplit: '取消分屏', closePane: '关闭面板',
    toastSplitOn: '已分屏，点标签在空面板打开工具',
    toastSplitOff: '已取消分屏，其他工具保留在后台',
    toastPaneClosed: '面板已关闭',
    backupMemos: '备份全部数据到文件', restoreMemos: '从备份文件恢复',
    toastBackedUp: '全部数据已备份', toastRestored: '全部数据已恢复',
    cmdGroupYt: 'yt-dlp', cmdGroupFf: 'ffmpeg', cmdGroupGit: 'git', cmdGroupNode: 'npm / node',
    cmdYtOne: '下载单个视频', cmdYtMp3: '下载并转为 MP3', cmdYtBest: '下载最高画质',
    cmdYtSubs: '下载字幕', cmdYtList: '下载播放列表', cmdYtInspect: '只列格式不下载',
    cmdFfCompress: '压缩视频 (H.264)', cmdFfWebp: '转为 WebP', cmdFfScale: '图片改尺寸',
    cmdFfNoAudio: '去音频', cmdFfAudio: '提取音频', cmdFfGif: 'GIF 转 MP4',
    cmdGitStatus: '查看状态', cmdGitUndo: '撤销未提交改动', cmdGitLog: '查看最近提交',
    cmdGitForce: '强制推送', cmdGitRebase: '同步远程并变基', cmdGitClean: '清理已合并分支',
    cmdNodeInstall: '换国内源安装', cmdNodeCache: '清缓存', cmdNodeGlobal: '查看全局包',
    cmdNodeNpx: '用 npx 运行', cmdNodeElectron: '清 Electron 缓存',
    downloads: '下载', dlEmpty: '还没有下载记录', dlClear: '清空记录', dlFolder: '导出文件夹',
    dlOpenFolder: '打开文件夹', dlPickFolder: '更换文件夹', dlDone: '已完成', dlFailed: '失败', dlCanceled: '已取消', dlDownloading: '下载中',
    dlSaved: '已导出到', dlTapOpen: '打开', dlNow: '刚刚', dlNotifyTitle: '导出完成',
    dlHourAgo: '小时前', dlDayAgo: '天前'
  },
  en: {
    unsplit: 'Exit split view', closePane: 'Close pane',
    toastSplitOn: 'Split view on — click a tab to open a tool in the empty pane',
    toastSplitOff: 'Split view off — other tools keep running in the background',
    toastPaneClosed: 'Pane closed',
    backupMemos: 'Back up all data', restoreMemos: 'Restore from backup',
    toastBackedUp: 'All data backed up', toastRestored: 'All data restored',
    cmdGroupYt: 'yt-dlp', cmdGroupFf: 'ffmpeg', cmdGroupGit: 'git', cmdGroupNode: 'npm / node',
    cmdYtOne: 'Download a single video', cmdYtMp3: 'Download as MP3', cmdYtBest: 'Best quality',
    cmdYtSubs: 'Download subtitles', cmdYtList: 'Download playlist', cmdYtInspect: 'List formats only',
    cmdFfCompress: 'Compress video (H.264)', cmdFfWebp: 'Convert to WebP', cmdFfScale: 'Resize image',
    cmdFfNoAudio: 'Remove audio', cmdFfAudio: 'Extract audio', cmdFfGif: 'GIF to MP4',
    cmdGitStatus: 'Show status', cmdGitUndo: 'Discard local changes', cmdGitLog: 'Recent commits',
    cmdGitForce: 'Force push', cmdGitRebase: 'Sync and rebase', cmdGitClean: 'Delete merged branches',
    cmdNodeInstall: 'Install from China mirror', cmdNodeCache: 'Clear cache', cmdNodeGlobal: 'List global packages',
    cmdNodeNpx: 'Run with npx', cmdNodeElectron: 'Clear Electron cache',
    downloads: 'Downloads', dlEmpty: 'No downloads yet', dlClear: 'Clear history', dlFolder: 'Export folder',
    dlOpenFolder: 'Open folder', dlPickFolder: 'Change folder', dlDone: 'Done', dlFailed: 'Failed', dlCanceled: 'Canceled', dlDownloading: 'Downloading',
    dlSaved: 'Exported to', dlTapOpen: 'Open', dlNow: 'just now', dlNotifyTitle: 'Export complete',
    dlHourAgo: 'h ago', dlDayAgo: 'd ago'
  },
  de: {
    unsplit: 'Geteilte Ansicht beenden', closePane: 'Bereich schließen',
    toastSplitOn: 'Geteilte Ansicht — Tab wählen, um ein Werkzeug im leeren Bereich zu öffnen',
    toastSplitOff: 'Geteilte Ansicht beendet — andere Werkzeuge laufen im Hintergrund weiter',
    toastPaneClosed: 'Bereich geschlossen',
    backupMemos: 'Alle Daten sichern', restoreMemos: 'Aus Sicherung wiederherstellen',
    toastBackedUp: 'Alle Daten gesichert', toastRestored: 'Alle Daten wiederhergestellt',
    cmdGroupYt: 'yt-dlp', cmdGroupFf: 'ffmpeg', cmdGroupGit: 'git', cmdGroupNode: 'npm / node',
    cmdYtOne: 'Einzelnes Video herunterladen', cmdYtMp3: 'Als MP3 herunterladen', cmdYtBest: 'Beste Qualität',
    cmdYtSubs: 'Untertitel herunterladen', cmdYtList: 'Playlist herunterladen', cmdYtInspect: 'Nur Formate anzeigen',
    cmdFfCompress: 'Video komprimieren (H.264)', cmdFfWebp: 'Zu WebP konvertieren', cmdFfScale: 'Bildgröße ändern',
    cmdFfNoAudio: 'Ton entfernen', cmdFfAudio: 'Ton extrahieren', cmdFfGif: 'GIF zu MP4',
    cmdGitStatus: 'Status anzeigen', cmdGitUndo: 'Lokale Änderungen verwerfen', cmdGitLog: 'Letzte Commits',
    cmdGitForce: 'Force-Push', cmdGitRebase: 'Synchronisieren und rebasen', cmdGitClean: 'Zusammengeführte Branches löschen',
    cmdNodeInstall: 'Mit China-Mirror installieren', cmdNodeCache: 'Cache leeren', cmdNodeGlobal: 'Globale Pakete anzeigen',
    cmdNodeNpx: 'Mit npx ausführen', cmdNodeElectron: 'Electron-Cache leeren',
    downloads: 'Downloads', dlEmpty: 'Noch keine Downloads', dlClear: 'Verlauf löschen', dlFolder: 'Exportordner',
    dlOpenFolder: 'Ordner öffnen', dlPickFolder: 'Ordner ändern', dlDone: 'Fertig', dlFailed: 'Fehlgeschlagen', dlCanceled: 'Abgebrochen', dlDownloading: 'Wird heruntergeladen',
    dlSaved: 'Exportiert nach', dlTapOpen: 'Öffnen', dlNow: 'gerade eben', dlNotifyTitle: 'Export abgeschlossen',
    dlHourAgo: 'Std. zuvor', dlDayAgo: 'Tagen zuvor'
  }
};
['zh', 'en', 'de'].forEach(lang => Object.assign(I18N[lang].ui, EXTRA_UI[lang]));
Object.assign(I18N.de.ui.panel, { urlTitle: 'URL-Status-Batchprüfung' });
I18N.de.tools.imggroup[1] = 'Artikelbilder stapelweise gruppieren und ersetzen';
I18N.de.tools.rename[1] = 'Artikelbilder stapelweise umbenennen';
I18N.de.tools.extractimg[1] = 'Bilder stapelweise von Seiten extrahieren';
I18N.de.tools.cmdcheck[1] = 'Statuscodes stapelweise prüfen';

// renderer.js 的面板会同时用 tr('tk').tkInput 和 tr('tk').input 两种写法。
// 这里按前缀从已有扁平键自动生成对象词典，三语文案仍只维护一处。
const PANEL_PREFIXES = ['tk', 'cc', 'hm', 'todo', 'tz', 'bm', 'sc', 'ql', 'ik'];
['zh', 'en', 'de'].forEach(lang => {
  const ui = I18N[lang].ui;
  PANEL_PREFIXES.forEach(prefix => {
    const group = {};
    Object.keys(ui).forEach(key => {
      if (!key.startsWith(prefix) || key.length <= prefix.length) return;
      const rest = key.slice(prefix.length);
      const short = rest[0].toLowerCase() + rest.slice(1);
      group[key] = ui[key];
      group[short] = ui[key];
    });
    ui[prefix] = group;
  });
});

// 页面层翻译词典：中文标签 -> {en, de}
// 用于注入工具页，替换 DOM 文本节点与动态生成的文字。
const PAGE_DICT = {
  '生成': { en: 'Generate', de: 'Erzeugen' },
  '预览': { en: 'Preview', de: 'Vorschau' },
  '复制': { en: 'Copy', de: 'Kopieren' },
  '点击复制': { en: 'Click to copy', de: 'Zum Kopieren klicken' },
  '已复制': { en: 'Copied', de: 'Kopiert' },
  '清空': { en: 'Clear', de: 'Leeren' },
  '清空输入': { en: 'Clear input', de: 'Eingabe leeren' },
  '清空全部': { en: 'Clear all', de: 'Alle leeren' },
  '下载': { en: 'Download', de: 'Herunterladen' },
  '保存': { en: 'Save', de: 'Speichern' },
  '保存修改': { en: 'Save changes', de: 'Änderungen speichern' },
  '编辑': { en: 'Edit', de: 'Bearbeiten' },
  '关闭': { en: 'Close', de: 'Schließen' },
  '重置': { en: 'Reset', de: 'Zurücksetzen' },
  '名称': { en: 'Name', de: 'Name' },
  '格式': { en: 'Format', de: 'Format' },
  '尺寸': { en: 'Size', de: 'Größe' },
  '路径': { en: 'Path', de: 'Pfad' },
  '变量': { en: 'Variable', de: 'Variable' },
  '分组': { en: 'Group', de: 'Gruppe' },
  '规则': { en: 'Rule', de: 'Regel' },
  '基础': { en: 'Basic', de: 'Grundlegend' },
  '背景': { en: 'Background', de: 'Hintergrund' },
  '链接地址': { en: 'Link URL', de: 'Link-URL' },
  '频道名称': { en: 'Channel name', de: 'Kanalname' },
  '博客名称': { en: 'Blog name', de: 'Blogname' },
  '博客': { en: 'Blog', de: 'Blog' },
  '频道': { en: 'Channel', de: 'Kanal' },
  '联系方式': { en: 'Contact', de: 'Kontakt' },
  '报价': { en: 'Quote', de: 'Angebot' },
  '价格': { en: 'Price', de: 'Preis' },
  '无报价': { en: 'No quote', de: 'Kein Angebot' },
  '带报价': { en: 'With quote', de: 'Mit Angebot' },
  '用途': { en: 'Usage', de: 'Verwendung' },
  '注意点': { en: 'Notes', de: 'Hinweise' },
  '分隔符': { en: 'Separator', de: 'Trennzeichen' },
  '制表符': { en: 'Tab', de: 'Tabulator' },
  '连续多空格': { en: 'Multiple spaces', de: 'Mehrere Leerzeichen' },
  '文本转表格': { en: 'Text to table', de: 'Text zu Tabelle' },
  '解析生成表格': { en: 'Parse to table', de: 'Zu Tabelle parsen' },
  '列顺序': { en: 'Column order', de: 'Spaltenreihenfolge' },
  '批量录入': { en: 'Batch input', de: 'Stapel-Eingabe' },
  '生成列表': { en: 'Generate list', de: 'Liste erzeugen' },
  '邮件预览': { en: 'Email preview', de: 'E-Mail-Vorschau' },
  '复制邮件': { en: 'Copy email', de: 'E-Mail kopieren' },
  '应用模板到全部': { en: 'Apply to all', de: 'Auf alle anwenden' },
  '重置选中预设模板': { en: 'Reset selected preset', de: 'Ausgewählte Vorlage zurücksetzen' },
  '暂无图片': { en: 'No images', de: 'Keine Bilder' },
  '联系方式不能为空': { en: 'Contact is required', de: 'Kontakt ist erforderlich' },
  '图片链接高级预览工具': { en: 'Advanced image link preview', de: 'Erweiterte Bildlink-Vorschau' },
  '图片批量预览': { en: 'Image batch preview', de: 'Bilder-Batchvorschau' }
};

const LANGS = ['zh', 'en', 'de'];
const LANG_LABEL = { zh: '中', en: 'EN', de: 'DE' };

function getLang() {
  try { return localStorage.getItem('zena-lang') || 'zh'; } catch { return 'zh'; }
}
function setLang(lang) {
  try { localStorage.setItem('zena-lang', lang); } catch {}
}
function t(key, lang = getLang()) {
  const keys = key.split('.');
  let v = I18N[lang].ui;
  for (const k of keys) v = v && v[k];
  return v === undefined ? (I18N.zh.ui[key] || key) : v;
}
function tc(cat, lang = getLang()) {
  const m = I18N[lang].cats || {};
  return m[cat] || (I18N.zh.cats || {})[cat] || cat;
}
function tt(id, field = 0, lang = getLang()) {
  const v = I18N[lang].tools[id];
  return v ? v[field] : (I18N.zh.tools[id] ? I18N.zh.tools[id][field] : id);
}
