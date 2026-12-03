const I18N = {
  zh: {
    cats: {
      '链接与 UTM': '链接与 UTM', 'SEO 与分析': 'SEO 与分析', '文章与图片': '文章与图片', '邮件模板': '邮件模板', '红人工具': '红人工具', '代码片段': '代码片段', 'AI 素材': 'AI 素材', '摸鱼与生活': '摸鱼与生活', '我的空间': '我的空间'
    },
    ui: {
      brandSub: '个人工具工作台', search: '搜索工具 / 标签', all: '全部', fav: '收藏',
      importData: '导入数据', recent: '最近使用', frequent: '常用置顶', catRecent: '最近打开的工具', catFrequent: '按打开次数排序', toastImported: '数据已导入', toastImportFail: '文件格式不正确', toastNoRecent: '还没有打开记录', loadFail: '加载失败', retry: '重试', loading: '加载中…', emptyMemo: '还没有速记', newMemo: '新建速记', memoTitle: '标题', memoBody: '内容', memoSave: '保存', memoDelete: '删除', memoTip: '速记保存在本地，不会上传',
      home: '工作台', export: '导出数据', version: 'v1.4 · 三语版',
      groupWork: '工作区', groupTopic: '按主题', groupSource: '按来源',
      split: '分屏', theme: '皮肤', splitPane: '分屏对比', emptyPane: '空面板', emptyPaneHint: '点击顶部标签，在此面板打开工具', toastFirstOpen: '请先打开一个工具', fav: '收藏',
      srcLocal: '内置离线', srcOnline: '在线服务', srcCode: '代码片段', srcNote: '我的笔记',
      langTitle: '显示语言', minimize: '最小化', maximize: '最大化', close: '关闭',
      catAll: '全部工具', catFav: '你收藏的常用工具', countSuffix: '项',
      noMatch: '没有匹配的项目', openTool: '打开工具', useTool: '使用工具',
      builtin: '内置工具', online: '在线', code: '代码', note: '笔记',
      back: '返回列表', external: '浏览器打开', reload: '刷新',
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
      gautm: ['Google UTM 生成器', 'Google 官方 campaign URL builder'],
      memos: ['我的速记', '多条速记，本地保存'],
      utm: ['UTM 生成', '生成带 UTM 参数的追踪链接'],
      track: ['跟踪链接 / 短链工具集', '短链与跟踪链接工具入口汇总'],
      batchopen: ['网址批量打开工具', '一次打开多个网址做批量检查'],
      gistcdn: ['源代码 CDN / 部署账号', 'Gist 直链与静态页部署入口'],
      sitemap: ['站点地图更新维护', '生成与维护 sitemap.xml'],
      gsearch: ['Google 高级搜索关键字', '构造 Google 高级搜索语句'],
      ga4regex: ['GA4 正则匹配式统计', 'GA4 正则表达式匹配与统计'],
      videorank: ['频道热门播放排行评估', '评估频道视频播放排行'],
      videoviews: ['视频链接查询播放量统计', '按链接查询视频播放量'],
      ximpression: ['自动抓取 X Impression 统计', '抓取 X 推文展示量并导出'],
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
      home: 'Workspace', export: 'Export data', version: 'v1.4 · Trilingual',
      groupWork: 'Workspace', groupTopic: 'By topic', groupSource: 'By source',
      split: 'Split view', theme: 'Theme', splitPane: 'Split compare', emptyPane: 'Empty pane', emptyPaneHint: 'Click a tab above to open a tool here', toastFirstOpen: 'Open a tool first', fav: 'Star',
      srcLocal: 'Built-in offline', srcOnline: 'Online', srcCode: 'Code', srcNote: 'My notes',
      langTitle: 'Display language', minimize: 'Minimize', maximize: 'Maximize', close: 'Close',
      catAll: 'All tools', catFav: 'Your starred tools', countSuffix: 'items',
      noMatch: 'No matching items', openTool: 'Open tool', useTool: 'Use tool',
      builtin: 'Built-in', online: 'Online', code: 'Code', note: 'Note',
      back: 'Back to list', external: 'Open in browser', reload: 'Reload',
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
      gautm: ['Google UTM builder', 'Official Google campaign URL builder'],
      memos: ['My memos', 'Multiple notes saved locally'],
      utm: ['UTM generator', 'Build tracking links with UTM parameters'],
      track: ['Tracking / short link tools', 'Collection of short link and tracking tools'],
      batchopen: ['Batch URL opener', 'Open multiple URLs at once for bulk checks'],
      gistcdn: ['Source CDN / deploy accounts', 'Gist raw links and static page deployment'],
      sitemap: ['Sitemap maintenance', 'Generate and maintain sitemap.xml'],
      gsearch: ['Google advanced search', 'Build Google advanced search queries'],
      ga4regex: ['GA4 regex statistics', 'Regex matching and stats for GA4'],
      videorank: ['Channel video rank evaluator', 'Evaluate channel video view rankings'],
      videoviews: ['Video view counter', 'Check view counts by video URL'],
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
      home: 'Arbeitsbereich', export: 'Daten exportieren', version: 'v1.4 · Dreisprachig',
      groupWork: 'Arbeitsbereich', groupTopic: 'Nach Thema', groupSource: 'Nach Quelle',
      split: 'Geteilt', theme: 'Design', splitPane: 'Vergleich', emptyPane: 'Leerer Bereich', emptyPaneHint: 'Oben ein Tab wählen, um ein Werkzeug zu öffnen', toastFirstOpen: 'Zuerst ein Werkzeug öffnen', fav: 'Favorit',
      srcLocal: 'Integriert offline', srcOnline: 'Online', srcCode: 'Code', srcNote: 'Meine Notizen',
      langTitle: 'Anzeigesprache', minimize: 'Minimieren', maximize: 'Maximieren', close: 'Schließen',
      catAll: 'Alle Werkzeuge', catFav: 'Deine Favoriten', countSuffix: 'Einträge',
      noMatch: 'Keine passenden Einträge', openTool: 'Werkzeug öffnen', useTool: 'Werkzeug nutzen',
      builtin: 'Integriert', online: 'Online', code: 'Code', note: 'Notiz',
      back: 'Zurück zur Liste', external: 'Im Browser öffnen', reload: 'Neu laden',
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
      gautm: ['Google UTM-Generator', 'Offizieller Google Campaign-URL-Builder'],
      memos: ['Meine Notizen', 'Mehrere Notizen, lokal gespeichert'],
      utm: ['UTM-Generator', 'Tracking-Links mit UTM-Parametern erzeugen'],
      track: ['Tracking- / Kurzlink-Tools', 'Sammlung von Kurzlink- und Tracking-Tools'],
      batchopen: ['URL-Batch-Öffner', 'Mehrere URLs gleichzeitig öffnen'],
      gistcdn: ['Source-CDN / Deploy-Konten', 'Gist-Raw-Links und statisches Hosting'],
      sitemap: ['Sitemap-Pflege', 'sitemap.xml erzeugen und pflegen'],
      gsearch: ['Google-Suche erweitert', 'Google-Suchanfragen konstruieren'],
      ga4regex: ['GA4-Regex-Statistik', 'Regex-Matching und Statistik für GA4'],
      videorank: ['Video-Rangbewertung', 'Aufruf-Rangliste eines Kanals bewerten'],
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
