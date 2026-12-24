// 文章元数据 + X 推文提取 Worker（文章：H1 / 描述 / 封面；X：正文 / 作者 / 日期）
// 免费公开接口，无需 API Key；Cloudflare Workers 部署：粘贴本文件内容即可
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const reply = (data, status = 200) => Response.json(data, { status, headers: CORS });
const unesc = s => (s || "")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&nbsp;/gi, " ")
  .replace(/&hellip;/gi, "…").replace(/&mdash;/gi, "—").replace(/&ndash;/gi, "–")
  .replace(/&rsquo;/gi, "’").replace(/&lsquo;/gi, "‘")
  .replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">");
const decode = s => unesc(String(s || "").replace(/<[^>]*>/g, " "))
  .replace(/\s+/g, " ")
  .trim();

const X_STATUS = /^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/[^/?#]+\/status(?:es)?\/(\d+)/i;

function parseOembedHtml(html) {
  const body = html.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i)?.[1] || html;
  const ps = [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1]);
  const src = ps.length ? ps.join("\n\n") : body;
  const links = [];
  let text = unesc(src
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
      const l = unesc(label).replace(/<[^>]*>/g, "").trim();
      // 末尾媒体链接（pic.twitter.com 视频/图片）保留原 URL，方便直接取用媒体
      if (/^pic\.twitter\.com\//i.test(l)) return "https://" + l;
      if (/^https?:\/\/(?:www\.)?pic\.twitter\.com\//i.test(href)) return href;
      // 正文 t.co 短链换成 [link] 占位；多条时编号
      if (/^https?:\/\/(?:www\.)?t\.co\//i.test(href)) {
        const tok = "\u0001L" + (links.length + 1) + "\u0002";
        links.push(tok);
        return tok;
      }
      return l;
    })
    .replace(/<[^>]*>/g, ""))
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map(l => l.replace(/[ \t\u00a0]+/g, " ").replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .replace(/\u0001L(\d+)\u0002/g, (_, i) => links.length > 1 ? "[link" + i + "]" : "[link]");
  const date = (body.match(/<a\b[^>]*>([^<]*(?:20\d{2})[^<]*)<\/a>/i) || [])[1]?.trim() || "";
  const handle = (decode(body).match(/\(@([A-Za-z0-9_]+)\)/) || [])[1] || "";
  return { text, date, handle };
}
function isoDate(s) {
  const m = String(s || "").match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  const d = new Date(m ? `${m[1]} ${m[2]}, ${m[3]} 12:00:00 GMT` : s);
  return isNaN(d) ? s : d.toISOString().slice(0, 10);
}

// 拆分同一个 <script> 内连续拼接的多个 JSON 对象
function jsonObjects(text) {
  const out = [];
  let depth = 0, start = -1, inStr = false, esc = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; continue; }
    if (c === "{") { if (depth === 0) start = i; depth++; }
    else if (c === "}" && depth > 0) {
      depth--;
      if (depth === 0 && start >= 0) {
        try { out.push(JSON.parse(text.slice(start, i + 1))); } catch {}
        start = -1;
      }
    }
  }
  return out;
}

function pick(jsonld, key) {
  const v = jsonld.get(key);
  return typeof v === "string" ? decode(v) : "";
}

function extract(html, baseUrl) {
  const meta = {};
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const k = (tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i) || [])[1];
    const v = (tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i) || [])[1];
    if (k && v != null) {
      const key = k.toLowerCase();
      if (!meta[key]) meta[key] = decode(v);
    }
  }

  const h1m = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = h1m ? decode(h1m[1]) : "";
  const title = decode((html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");

  const jsonld = new Map();
  for (const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    for (const obj of jsonObjects(m[1])) {
      if (!obj || typeof obj !== "object") continue;
      const type = Array.isArray(obj["@type"]) ? obj["@type"].join(",") : String(obj["@type"] || "");
      if (/Article|BlogPosting|NewsArticle/.test(type)) {
        for (const k of ["headline", "description", "image", "datePublished", "dateModified", "author"]) {
          if (obj[k] && !jsonld.has(k)) jsonld.set(k, obj[k]);
        }
      }
    }
  }
  const ldImage = jsonld.get("image");
  const ldImgUrl = typeof ldImage === "string" ? ldImage
    : (ldImage && typeof ldImage === "object" ? (ldImage.url || (Array.isArray(ldImage) ? ldImage[0] : "")) : "");

  const abs = u => {
    try { return new URL(String(u).replace(/&amp;/g, "&"), baseUrl).href; } catch { return ""; }
  };
  const isBadCover = u => /\.(ico|svg)(\?|$)/i.test(u) || /loading\.svg|logo/i.test(u);

  let image = "", imageSource = "";
  for (const [src, val] of [
    ["json-ld", ldImgUrl],
    ["og:image", meta["og:image"]],
    ["twitter:image", meta["twitter:image"]],
    ["first-img", (html.match(/<article\b[\s\S]*?<img\b[^>]*>/i) || [])[0]?.match(/\b(?:data-src|src)\s*=\s*["']([^"']+)["']/i)?.[1] || ""]
  ]) {
    const u = abs(val);
    if (u && !isBadCover(u)) { image = u; imageSource = src; break; }
  }

  return {
    h1: h1 || pick(jsonld, "headline") || meta["og:title"] || title,
    title: meta["og:title"] || title,
    description: meta["og:description"] || meta["description"] || pick(jsonld, "description") || meta["twitter:description"] || "",
    image,
    imageSource,
    author: (() => { const a = jsonld.get("author"); return typeof a === "object" ? a.name : a; })() || ""
  };
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const raw = new URL(request.url).searchParams.get("url");
    if (!raw) return reply({ ok: true, service: "zena-link-meta", usage: "?url=<encoded target URL>" });
    let target;
    try { target = new URL(raw); }
    catch { return reply({ error: "链接格式错误" }, 400); }
    if (!/^https?:$/.test(target.protocol)) return reply({ error: "只支持 http/https" }, 400);

    // X / Twitter 帖子：走官方公开 oEmbed，免费无需 API Key
    if (X_STATUS.test(target.href)) {
      let lastErr = "";
      for (const host of ["publish.x.com", "publish.twitter.com"]) {
        try {
          const api = `https://${host}/oembed?url=${encodeURIComponent(target.href)}&omit_script=1&dnt=true`;
          const res = await fetch(api, {
            headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)" },
            signal: AbortSignal.timeout(12000)
          });
          if (!res.ok) throw new Error("oEmbed " + res.status);
          const d = await res.json();
          const p = parseOembedHtml(d.html || "");
          return reply({
            kind: "x",
            url: d.url || target.href,
            author: d.author_name || "",
            handle: p.handle || (d.author_url ? d.author_url.split("/").pop() : ""),
            date: isoDate(p.date),
            dateRaw: p.date,
            text: p.text,
            h1: p.text,
            title: "",
            description: p.text,
            image: ""
          });
        } catch (e) { lastErr = e?.message || "Error"; }
      }
      return reply({ error: "X 帖子读取失败（可能已删除、受保护或 oEmbed 不可用）：" + lastErr }, 502);
    }

    try {
      const res = await fetch(target, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)", "Accept": "text/html" },
        signal: AbortSignal.timeout(12000)
      });
      if (!res.ok) return reply({ error: `目标网站返回 ${res.status}` }, 502);
      if (!(res.headers.get("content-type") || "").includes("text/html"))
        return reply({ error: "不是网页" }, 415);
      return reply({ url: res.url, ...extract(await res.text(), res.url) });
    } catch (e) {
      return reply({ error: "读取失败或超时：" + (e?.name || "Error") }, 502);
    }
  }
};
