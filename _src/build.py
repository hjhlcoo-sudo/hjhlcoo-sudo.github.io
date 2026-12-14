#!/usr/bin/env python3
"""딱계산 정적 사이트 빌더.

src/pages/*.html  →  docs/<path>/index.html
각 페이지 파일 맨 위에 '키: 값' 머리말, '---' 다음에 본문, '<!--script-->' 다음에 페이지 스크립트.
사용: python3 build.py   (config.json 의 site_url 등을 바꾼 뒤 다시 실행)
"""
import json, re, shutil, datetime, html, sys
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


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(SRC / "assets", OUT / "assets")
    for f in (SRC / "static").glob("*"):  # 루트에 그대로 둘 파일 (구글 소유권 확인 등)
        shutil.copy2(f, OUT / f.name)
    layout = (SRC / "layout.html").read_text(encoding="utf-8")
    pages = [parse(p) for p in sorted((SRC / "pages").glob("*.html"))]
    pages.sort(key=lambda m: int(m.get("order", 99)))
    tools = [p for p in pages if p.get("tile")]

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
        body = p["body"].replace("{{root}}", root).replace("{{contact}}", CFG["contact_email"])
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
            "jsonld": faq_jsonld(p["body"]), "body": body, "script": p["script"],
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

    # sitemap / robots / ads.txt / .nojekyll
    base = CFG["site_url"].rstrip("/")
    today = datetime.date.today().isoformat()
    urls = "".join(f"<url><loc>{base}{p['path']}</loc><lastmod>{today}</lastmod></url>"
                   for p in pages)
    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + urls + "</urlset>", encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {base}/sitemap.xml\n", encoding="utf-8")
    if CFG.get("adsense_client"):
        pub = CFG["adsense_client"].replace("ca-", "")
        (OUT / "ads.txt").write_text(f"google.com, {pub}, DIRECT, f08c47fec0942fa0\n", encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    print(f"built {len(pages)} pages → {OUT}")


if __name__ == "__main__":
    main()
