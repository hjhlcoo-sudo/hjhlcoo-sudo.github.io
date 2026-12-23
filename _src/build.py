#!/usr/bin/env python3
"""딱계산 정적 사이트 빌더.

src/pages/*.html  →  docs/<path>/index.html
각 페이지 파일 맨 위에 '키: 값' 머리말, '---' 다음에 본문, '<!--script-->' 다음에 페이지 스크립트.
사용: python3 build.py   (config.json 의 site_url 등을 바꾼 뒤 다시 실행)
"""
import json, re, shutil, datetime, html, sys, subprocess
from pathlib import Path

ROOT = Path(__file__).parent
PREVIEW = "--preview" in sys.argv
SRC, OUT = ROOT / "src", ROOT / ("preview" if PREVIEW else "docs")
CFG = json.loads((ROOT / "config.json").read_text(encoding="utf-8"))


def parse(path):
    text = path.read_text(encoding="utf-8")
    head, body = text.split("\n---\n", 1)
    meta = {}
    for line in head.strip().splitlines():
        k, v = line.split(":", 1)
        meta[k.strip()] = v.strip()
    script = ""
    if "<!--script-->" in body:
        body, script = body.split("<!--script-->", 1)
    meta["body"], meta["script"] = body.strip(), script.strip()
    return meta


def faq_jsonld(body):
    qs = re.findall(r"<details><summary>(.*?)</summary>(.*?)</details>", body, re.S)
    if not qs:
        return ""
    strip = lambda s: html.unescape(re.sub(r"<[^>]+>", "", s)).strip()
    data = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": strip(q),
         "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in qs]}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>"


def git_date(path):
    """소스 파일의 마지막 커밋 날짜 (없으면 오늘)."""
    try:
        out = subprocess.run(["git", "log", "-1", "--format=%cI", "--", str(path)], cwd=ROOT,
                             capture_output=True, text=True, timeout=10).stdout.strip()
        if out:
            return datetime.datetime.fromisoformat(out)
    except Exception:
        pass
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))


def short_title(p):
    return p["title"].split(" | ")[0].split(" — ")[0].strip()


def page_jsonld(p, base, site_name):
    """빵부스러기 + 페이지 종류별 구조화 데이터."""
    url = base + p["path"]
    items = []
    if p["path"] == "/":
        items.append({"@context": "https://schema.org", "@type": "WebSite", "name": site_name,
                      "url": base + "/", "inLanguage": "ko-KR",
                      "description": p["description"]})
    else:
        items.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": site_name, "item": base + "/"},
            {"@type": "ListItem", "position": 2, "name": p.get("tile") or short_title(p), "item": url}]})
        kind = p.get("kind", "calc" if p.get("tile") else "")
        if kind == "guide":
            items.append({"@context": "https://schema.org", "@type": "Article",
                          "headline": short_title(p)[:110], "description": p["description"],
                          "inLanguage": "ko-KR", "mainEntityOfPage": url,
                          "datePublished": p["date"].isoformat(), "dateModified": p["date"].isoformat(),
                          "image": base + "/assets/og.png",
                          "author": {"@type": "Organization", "name": site_name, "url": base + "/"},
                          "publisher": {"@type": "Organization", "name": site_name, "url": base + "/"}})
        elif kind in ("calc", "form"):
            items.append({"@context": "https://schema.org", "@type": "WebApplication",
                          "name": short_title(p), "url": url, "description": p["description"],
                          "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any",
                          "inLanguage": "ko-KR",
                          "offers": {"@type": "Offer", "price": "0", "priceCurrency": "KRW"}})
    return "".join('<script type="application/ld+json">' + json.dumps(i, ensure_ascii=False) + "</script>"
                   for i in items)


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(SRC / "assets", OUT / "assets")
    for f in (SRC / "static").glob("*"):  # 루트에 그대로 둘 파일 (구글 소유권 확인 등)
        shutil.copy2(f, OUT / f.name)
    layout = (SRC / "layout.html").read_text(encoding="utf-8")
    pages = []
    for f in sorted((SRC / "pages").glob("*.html")):
        m = parse(f)
        m["date"] = git_date(f)
        pages.append(m)
    pages.sort(key=lambda m: int(m.get("order", 99)))
    tools = [p for p in pages if p.get("tile")]
    games = []
    game_files = sorted((SRC / "games").glob("*.html"))
    if PREVIEW and "--wip" in sys.argv:  # 만드는 중인 게임은 미리보기에서만
        game_files += sorted((ROOT / "wip").glob("*.html"))
    for f in game_files:
        m = parse(f)
        m["date"] = git_date(f)
        m["path"] = "/games/" + m["slug"] + "/"
        if "<!--info-->" in m["body"]:
            m["body"], m["info"] = [x.strip() for x in m["body"].split("<!--info-->", 1)]
        else:
            m["info"] = ""
        games.append(m)
    games.sort(key=lambda m: int(m.get("order", 99)))

    def game_tiles(root, skip=None):
        return "".join(
            f'<a class="tile" href="{root}{g["path"].lstrip("/")}"><span class="ico">{g["icon"]}</span>'
            f'<b>{g["name"]}</b><span>{g["tagline"]}</span></a>' for g in games if g["path"] != skip)

    ad = ""
    if CFG.get("adsense_client"):
        ad = ('<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='
              + CFG["adsense_client"] + '" crossorigin="anonymous"></script>')

    version = datetime.datetime.now().strftime("%Y%m%d%H%M")
    for p in pages:
        path = p["path"]
        depth = len([s for s in path.strip("/").split("/") if s])
        root = "../" * depth if depth else "./"
        related = "".join(
            f'<a class="tile" href="{root}{t["path"].lstrip("/")}"><span class="ico">{t["icon"]}</span>'
            f'<b>{t["tile"]}</b><span>{t["tagline"]}</span></a>'
            for t in tools if t["path"] != path and t.get("kind") != "guide")
        related_guides = "".join(
            f'<a class="tile" href="{root}{t["path"].lstrip("/")}"><span class="ico">{t["icon"]}</span>'
            f'<b>{t["tile"]}</b><span>{t["tagline"]}</span></a>'
            for t in tools if t["path"] != path and t.get("kind") == "guide")
        body = p["body"].replace("{{root}}", root).replace("{{contact}}", CFG["contact_email"])
        body = body.replace("{{game_tiles}}", game_tiles(root))
        if "{{tiles}}" in body:
            tile = lambda t: (f'<a class="tile" href="{root}{t["path"].lstrip("/")}"><span class="ico">{t["icon"]}</span>'
                              f'<b>{t["tile"]}</b><span>{t["tagline"]}</span></a>')
            body = body.replace("{{tiles}}", "".join(tile(t) for t in tools if t.get("kind", "calc") == "calc"))
            body = body.replace("{{form_tiles}}", "".join(tile(t) for t in tools if t.get("kind") == "form"))
            body = body.replace("{{guide_tiles}}", "".join(tile(t) for t in tools if t.get("kind") == "guide"))
            related = ""
        out = layout
        rep = {
            "title": p["title"], "description": p["description"], "path": path,
            "site_url": CFG["site_url"].rstrip("/"), "site_name": CFG["site_name"],
            "root": root, "version": version, "adsense_head": ad,
            "jsonld": page_jsonld(p, CFG["site_url"].rstrip("/"), CFG["site_name"]) + faq_jsonld(p["body"]),
            "og_type": "article" if p.get("kind") == "guide" else "website",
            "related_guides": related_guides, "body": body, "script": p["script"],
            "related": related, "rates_as_of": CFG["rates_as_of"],
            "year": str(datetime.date.today().year),
        }
        for k, v in rep.items():
            out = out.replace("{{" + k + "}}", v)
        if not related:
            out = re.sub(r'<div class="related">.*?</div>\s*</div>', "", out, flags=re.S)
        if PREVIEW:  # 폴더 링크를 index.html 로 (미리보기 호스팅용)
            out = re.sub(r'href="((?:\.\./|\./)[^"]*/)"', r'href="\1index.html"', out)
            out = re.sub(r'href="((?:\.\./)+|\./)"', r'href="\1index.html"', out)
        dest = OUT / path.strip("/") / "index.html" if path.strip("/") else OUT / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(out, encoding="utf-8")

    # 미니게임 페이지
    glayout = (SRC / "game_layout.html").read_text(encoding="utf-8")
    base = CFG["site_url"].rstrip("/")
    for g in games:
        root = "../../"
        url = base + g["path"]
        ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": CFG["site_name"], "item": base + "/"},
                  {"@type": "ListItem", "position": 2, "name": "미니게임", "item": base + "/games/"},
                  {"@type": "ListItem", "position": 3, "name": g["name"], "item": url}]},
              {"@context": "https://schema.org", "@type": "WebApplication", "name": g["name"], "url": url,
               "description": g["description"], "applicationCategory": "GameApplication",
               "operatingSystem": "Any", "inLanguage": "ko-KR",
               "offers": {"@type": "Offer", "price": "0", "priceCurrency": "KRW"}}]
        rep = {
            "title": g["title"], "description": g["description"], "path": g["path"],
            "site_url": base, "site_name": CFG["site_name"], "root": root, "version": version,
            "adsense_head": ad, "icon": g["icon"], "name": g["name"], "h1": g.get("h1", g["name"]),
            "jsonld": "".join('<script type="application/ld+json">' + json.dumps(i, ensure_ascii=False) + "</script>" for i in ld)
                      + faq_jsonld(g["info"]),
            "body": g["body"], "info": g["info"].replace("{{root}}", root),
            "game_tiles": game_tiles(root, g["path"]), "script": g["script"],
            "year": str(datetime.date.today().year),
        }
        out = glayout
        for k, v in rep.items():
            out = out.replace("{{" + k + "}}", v)
        if PREVIEW:
            out = re.sub(r'href="((?:\.\./|\./)[^"]*/)"', r'href="\1index.html"', out)
            out = re.sub(r'href="((?:\.\./)+|\./)"', r'href="\1index.html"', out)
        dest = OUT / g["path"].strip("/") / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(out, encoding="utf-8")
    pages = pages + games

    # sitemap / robots / ads.txt / .nojekyll
    today = datetime.date.today().isoformat()
    urls = "".join(f"<url><loc>{base}{p['path']}</loc><lastmod>{p['date'].date().isoformat()}</lastmod></url>"
                   for p in pages)
    # RSS (네이버 서치어드바이저에 제출용): 가이드·비교 글
    esc = lambda x: html.escape(x, quote=False)
    feed = sorted([p for p in pages if p.get("kind") == "guide"], key=lambda p: p["date"], reverse=True)
    rss_items = "".join(
        f"<item><title>{esc(short_title(p))}</title><link>{base}{p['path']}</link>"
        f"<guid>{base}{p['path']}</guid><description>{esc(p['description'])}</description>"
        f"<pubDate>{p['date'].strftime('%a, %d %b %Y %H:%M:%S %z')}</pubDate></item>" for p in feed)
    (OUT / "rss.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>'
        f"<title>{esc(CFG['site_name'])} 생활 정보 가이드</title><link>{base}/</link>"
        f"<description>{esc(CFG['site_name'])}의 생활 정보 가이드와 비교 글</description><language>ko</language>"
        + rss_items + "</channel></rss>", encoding="utf-8")
    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + urls + "</urlset>", encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {base}/sitemap.xml\n", encoding="utf-8")
    if CFG.get("adsense_client"):
        pub = CFG["adsense_client"].replace("ca-", "")
        (OUT / "ads.txt").write_text(f"google.com, {pub}, DIRECT, f08c47fec0942fa0\n", encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    print(f"built {len(pages)} pages ({len(games)} games) → {OUT}")


if __name__ == "__main__":
    main()
