"""把 zena-hub/tools/ 中的 11 个真源同步到 9 个独立 Pages 仓库。

用法：
  set GITHUB_TOKEN=你的PAT      (Windows CMD)
  $env:GITHUB_TOKEN="你的PAT"   (PowerShell)
  export GITHUB_TOKEN=你的PAT   (bash)
  python sync.py [--dry-run]

PAT 只需 zena-hub 及下列 9 个仓库的 Contents 读写权限，不落盘。
注意：这 9 个仓库已于 2026-12-24 归档（只读），归档状态下同步会 403；
需先在 GitHub 取消目标仓库归档再运行。日常改工具只推 zena-hub 即可。
"""
import os, sys, json, base64, subprocess, urllib.request, urllib.error

OWNER = "zenazhou-creator"
HUB = "zena-hub"
SYNC = {
    "sitemap.html": ("sitemap-tool", "index.html"),
    "gsearch.html": ("google-search-url", "index.html"),
    "zenatool.html": ("zena-tool", "index.html"),
    "ga4regex.html": ("regex", "index.html"),
    "finder.html": ("youtuber-finder", "index.html"),
    "videorank.html": ("video-rank", "index.html"),
    "video_views.html": ("video-rank", "video-view.html"),
    "localize-export.html": ("video-rank", "localize-export.html"),
    "town.html": ("town", "index.html"),
    "moyu.html": ("moyu-tool", "index.html"),
    "notes.html": ("notes", "index.html"),
}
BASE = os.path.dirname(os.path.abspath(__file__))


def api(method, path, payload=None):
    url = "https://api.github.com/repos/" + path
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "zena-tools-sync"}
    if TOKEN:
        headers["Authorization"] = "Bearer " + TOKEN
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def main():
    dry = "--dry-run" in sys.argv
    ok = fail = skip = 0
    cache = {}
    for src, (repo, dst) in SYNC.items():
        local = os.path.join(BASE, "tools", src)
        content = open(local, "rb").read()
        target = repo + "/contents/" + dst
        if dry:
            print("DRY  %-22s -> %s:%s (%d bytes)" % (src, repo, dst, len(content)))
            ok += 1
            continue
        try:
            existing = cache.get(repo)
            if existing is None:
                try:
                    existing = api("GET", repo + "/contents")
                    cache[repo] = existing
                except urllib.error.HTTPError as e:
                    if e.code == 404:
                        existing = []
                        cache[repo] = existing
                    else:
                        raise
            sha = next((x["sha"] for x in existing if x.get("path") == dst), None)
            payload = {
                "message": "sync: update %s from %s/tools/%s" % (dst, HUB, src),
                "content": base64.b64encode(content).decode("ascii"),
                "branch": "main",
            }
            if sha:
                payload["sha"] = sha
            api("PUT", target, payload)
            print("OK   %-22s -> %s:%s (%d bytes)" % (src, repo, dst, len(content)))
            ok += 1
        except Exception as e:
            print("FAIL %-22s -> %s:%s  %s" % (src, repo, dst, e))
            fail += 1
    print("\nok=%d fail=%d dry=%s" % (ok, fail, dry))
    return 1 if fail else 0


def git_credential_token():
    try:
        out = subprocess.check_output(
            ["git", "credential", "fill"],
            input=b"protocol=https\nhost=github.com\n\n",
            stderr=subprocess.DEVNULL,
            timeout=15,
        ).decode("utf-8", "replace")
        for line in out.splitlines():
            if line.startswith("password="):
                return line[len("password="):].strip()
    except Exception:
        pass
    return ""


if __name__ == "__main__":
    TOKEN = os.environ.get("GITHUB_TOKEN", "") or git_credential_token()
    if not TOKEN and "--dry-run" not in sys.argv:
        print("missing GITHUB_TOKEN (and no cached git credential)")
        sys.exit(1)
    sys.exit(main())
