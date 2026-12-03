import json, os, re, urllib.request, ssl

BASE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(BASE, 'tools')
os.makedirs(TOOLS, exist_ok=True)
ctx = ssl.create_default_context(); ctx.check_hostname = False; ctx.verify_mode = ssl.CERT_NONE

data = json.load(open(os.path.join(BASE, 'data.json'), encoding='utf-8'))

def fetch(url, redirects=0):
    if redirects > 5: return None, None
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZenaHub/1.0'})
    with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
        final = r.geturl()
        b = r.read()
        return b, final

def extract_title(html):
    m = re.search(rb'<title[^>]*>(.*?)</title>', html, re.I | re.S)
    if not m: return ''
    return re.sub(rb'<[^>]+>', b'', m.group(1)).decode('utf-8', 'replace').strip()

results = []
for item in data['items']:
    if item.get('type') != 'web' or not item.get('url'): continue
    url = item['url']
    name = item['name']
    try:
        b, final = fetch(url)
        if b is None: raise Exception('empty')
        if len(b) > 3_000_000: raise Exception('too large: %d' % len(b))
        text = b.decode('utf-8', 'replace')
        if '<html' not in text.lower() and '<!doctype html' not in text.lower():
            raise Exception('not html: ' + text[:80])
        fname = re.sub(r'[^a-zA-Z0-9_-]', '_', item['id'])[:60] + '.html'
        path = os.path.join(TOOLS, fname)
        open(path, 'w', encoding='utf-8').write(text)
        results.append({'id': item['id'], 'name': name, 'file': fname, 'bytes': len(b), 'title': extract_title(b), 'final': final, 'ok': True})
        print('OK   %-24s %8d  %s' % (name, len(b), fname))
    except Exception as e:
        results.append({'id': item['id'], 'name': name, 'url': url, 'error': str(e), 'ok': False})
        print('FAIL %-24s %s' % (name, repr(e)))

json.dump(results, open(os.path.join(BASE, 'fetch_results.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('\nTOTAL ok=%d fail=%d' % (sum(1 for r in results if r['ok']), sum(1 for r in results if not r['ok'])))
