"""生成 sitemap.xml（网站地图），告诉搜索引擎网站里有哪些页面。

每天 fetch.py 抓完新闻后会自动调用一次；也可以单独运行：python sitemap.py
"""
import os
import re

BASE = "https://news.cleararc.llc"


def write_sitemap():
    dates = sorted(
        (f.removesuffix(".json") for f in os.listdir("archive") if re.fullmatch(r"\d{4}-\d{2}-\d{2}\.json", f)),
        reverse=True,
    )
    newest = dates[0] if dates else None
    urls = [
        (f"{BASE}/", newest, "daily", "1.0"),
        (f"{BASE}/archive.html", newest, "daily", "0.8"),
    ]
    urls += [(f"{BASE}/index.html?date={d}", d, "never", "0.6") for d in dates]

    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, lastmod, freq, prio in urls:
        lines.append("  <url>")
        lines.append(f"    <loc>{loc}</loc>")
        if lastmod:
            lines.append(f"    <lastmod>{lastmod}</lastmod>")
        lines.append(f"    <changefreq>{freq}</changefreq>")
        lines.append(f"    <priority>{prio}</priority>")
        lines.append("  </url>")
    lines.append("</urlset>")
    with open("sitemap.xml", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"已更新 sitemap.xml（{len(urls)} 个网址）")


if __name__ == "__main__":
    write_sitemap()
