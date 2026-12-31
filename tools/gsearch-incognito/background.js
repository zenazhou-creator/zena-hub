const ALLOWED = new Set([
  'https://effizienz-kit.pages.dev',
  'https://zenazhou-creator.github.io',
  'http://localhost'
]);

function validUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' && x.hostname === 'www.google.com' && x.pathname === '/search';
  } catch {
    return false;
  }
}

chrome.runtime.onMessageExternal.addListener((msg, sender, sendResponse) => {
  if (!ALLOWED.has(sender.origin)) return false;
  if (msg && msg.type === 'ping') {
    sendResponse({ ok: true });
    return false;
  }
  if (msg && msg.type === 'open' && Array.isArray(msg.urls)) {
    const urls = msg.urls.filter(validUrl).slice(0, 60);
    if (!urls.length) {
      sendResponse({ ok: false, error: 'No valid Google search URLs' });
      return false;
    }
    let created = 0;
    for (let i = 0; i < urls.length; i += 20) {
      chrome.windows.create({ incognito: true, url: urls.slice(i, i + 20) }, w => {
        if (w) created++;
        if (i + 20 >= urls.length) sendResponse({ ok: created > 0, windows: created });
      });
    }
    return true;
  }
  return false;
});
