// 线条风格 SVG 图标库（16x16 viewBox，currentColor 描边）
const ICON_PATHS = {
  link: '<path d="M6.5 9.5l3-3M5 11l-1 1a2.1 2.1 0 01-3-3l2-2a2.1 2.1 0 013 0M11 5l1-1a2.1 2.1 0 013 3l-2 2a2.1 2.1 0 01-3 0"/>',
  folder: '<path d="M2 4.5h4l1.2 1.5H14v6.5H2z"/>',
  search: '<circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2L14 14"/>',
  chart: '<path d="M2 13h12M3.5 10l3-3 2.5 2 4-5"/>',
  globe: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12"/>',
  image: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><circle cx="6" cy="6.5" r="1"/><path d="M3 11l3.5-3 2.5 2.5 2-2L14 11"/>',
  mail: '<rect x="2" y="4" width="12" height="8" rx="1"/><path d="M2 5l6 4 6-4"/>',
  code: '<path d="M6 4L2 8l4 4M10 4l4 4-4 4"/>',
  star: '<path d="M8 2l1.8 3.8 4.2.6-3 3 .7 4.2L8 11.9 4.3 13.6 5 9.4l-3-3 4.2-.6z"/>',
  note: '<path d="M4 2h6l3 3v9H4z"/><path d="M10 2v3h3M6 8h5M6 10.5h4"/>',
  play: '<circle cx="8" cy="8" r="6"/><path d="M6.5 5.5l4 2.5-4 2.5z"/>',
  down: '<path d="M8 2v8M5 7l3 3 3-3M3 13h10"/>',
  doc: '<path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3M6 9h4M6 11h3"/>',
  filter: '<path d="M2 4h12M4.5 8h7M6.5 12h3"/>',
  check: '<path d="M3 8.5l3 3 7-7"/>',
  music: '<path d="M6 11V4l7-1.5V9.5"/><circle cx="4.5" cy="11" r="1.7"/><circle cx="11.5" cy="9.5" r="1.7"/>',
  spark: '<path d="M8 1.5l1.2 4.3L13.5 7l-4.3 1.2L8 12.5 6.8 8.2 2.5 7l4.3-1.2z"/>',
  tool: '<path d="M9.5 3a3 3 0 00-3.8 3.8L2 10.5 5.5 14l3.7-3.7A3 3 0 0013 6.5L10.8 8.7 8.5 6.4z"/>',
  palette: '<path d="M8 2a6 6 0 000 12c1 0 1.5-.8 1.2-1.6-.3-.9.3-1.6 1.2-1.6H12a2 2 0 002-2A6 6 0 008 2z"/><circle cx="5" cy="7" r=".7"/><circle cx="7" cy="4.5" r=".7"/><circle cx="10.5" cy="5" r=".7"/>',
  split: '<rect x="2" y="3" width="5" height="10" rx="1"/><rect x="9" y="3" width="5" height="10" rx="1"/>',
  grid: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>',
  eye: '<path d="M1.5 8S4 4 8 4s6.5 4 6.5 4-2.5 4-6.5 4S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
  refresh: '<path d="M13 6A5.2 5.2 0 004 4.5M3 10a5.2 5.2 0 009 1.5"/><path d="M13 2.5V6H9.5M3 13.5V10h3.5"/>',
  // 摸鱼专用：一条小鱼
  fish: '<path d="M2 8c2-3 6-4 9-1l3-2v6l-3-2c-3 3-7 2-9-1z"/><circle cx="5" cy="7.2" r=".6" fill="currentColor" stroke="none"/><path d="M8 5.2v5.6"/>',
  terminal: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M4.5 6.5l2 1.5-2 1.5M8 9.5h3.5"/>',
  clock: '<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/>',
  bookmark: '<path d="M4 2.5h8v11l-4-2.5-4 2.5z"/>',
  layers: '<path d="M8 2l6 3-6 3-6-3z"/><path d="M2 8l6 3 6-3M2 11l6 3 6-3"/>'
};

const NAV_ICONS = {
  '全部': 'grid', '收藏': 'star', '内置离线': 'grid', '在线服务': 'globe',
  '代码片段': 'code', '我的笔记': 'note', '最近使用': 'refresh', '常用置顶': 'star',
  '链接与 UTM': 'link', 'SEO 与分析': 'chart', '文章与图片': 'image',
  '邮件模板': 'mail', '红人工具': 'play', '代码片段类': 'code',
  'AI 素材': 'spark', '摸鱼与生活': 'fish', '我的空间': 'note'
};

const TOOL_ICONS = {
  utm: 'link', gautm: 'link', track: 'link', batchopen: 'folder', gistcdn: 'code',
  sitemap: 'globe', gsearch: 'search', ga4regex: 'chart', videorank: 'chart',
  videoviews: 'play', ximpression: 'chart', datastudio: 'chart', chanid: 'search',
  zenatool: 'doc', imggroup: 'image', picturecode: 'code', rename: 'folder',
  bilder: 'eye', copytable: 'grid', extractimg: 'image', webp2jpg: 'image',
  pickcolor: 'palette', creatormail: 'mail', blogmail: 'mail', skill: 'tool',
  finder: 'search', ytdownload: 'down', importrange: 'doc', cmdcheck: 'check',
  lofi: 'music', destroy: 'spark', town: 'spark', moyu: 'fish', pose: 'image',
  costume: 'image', notes: 'note', recipe: 'doc', translate: 'globe', memos: 'note',
  textkit: 'code', cmdcheat: 'terminal', heatmap: 'chart', todo: 'check',
  timezone: 'clock', bookmarks: 'bookmark', scenes: 'layers', quicklinks: 'link', imagekit: 'image'
};

function svgIcon(name, cls = '') {
  const p = ICON_PATHS[name] || ICON_PATHS.grid;
  return `<svg class="${cls}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
}
