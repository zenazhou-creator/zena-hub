// 文章元数据提取 Worker：H1 / 描述 / 封面图（适配 HitPaw Edimakor 文章站）
// Cloudflare Workers 部署：粘贴本文件内容，路由任意路径即可
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const reply = (data, status = 200) => Response.json(data, { status, headers: CORS });
const decode = s => (s || "")
  .replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/\s+/g, " ")
  .trim();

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
    let target;
    try { target = new URL(new URL(request.url).searchParams.get("url")); }
    catch { return reply({ error: "链接格式错误" }, 400); }
    if (!/^https?:$/.test(target.protocol)) return reply({ error: "只支持 http/https" }, 400);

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
