"""Draws the app's icons (icons/*.png): a shelf of manga spines, one pulled forward."""
import os
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def svg(scale, r):
    books = [(74, 70, 268, "#f6f4ee", "#c8352c", "1"), (150, 62, 254, "#24527a", "#ffffff", "2"), (218, 86, 300, "#c8352c", "#ffffff", "3"), (310, 60, 262, "#f0b23c", "#1c2422", "4"), (376, 66, 272, "#1c2422", "#7fd6c2", "5")]
    art = ""
    for x, w, h, bg, ink, n in books:
        y = 404 - h + (18 if n == "3" else 0)
        art += ('<rect x="%d" y="%d" width="%d" height="%d" rx="5" fill="%s"/><rect x="%d" y="%d" width="%d" height="%d" fill="url(#round)"/>' % (x, y, w, h, bg, x, y, w, h)
            + '<circle cx="%.1f" cy="%d" r="%.1f" fill="%s"/>' % (x + w / 2, y + 36, w * .28, ink)
            + '<rect x="%.1f" y="%d" width="%.1f" height="%d" rx="3" fill="%s"/>' % (x + w * .34, y + 76, w * .32, h * .42, ink)
            + '<rect x="%d" y="%d" width="%d" height="8" fill="%s" opacity=".7"/>' % (x, y + h - 30, w, ink))
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="round"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>'
        '<rect width="512" height="512" rx="%d" fill="#dfe9e4"/><g transform="translate(256 256) scale(%s) translate(-256 -256)"><rect x="20" y="404" width="472" height="30" fill="#fff"/><rect x="20" y="434" width="472" height="12" fill="#a9bbb3"/>%s</g></svg>' % (r, scale, art))
os.makedirs(os.path.join(ROOT, "icons"), exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get("CHROME") or "/usr/bin/google-chrome")
    for name, size, scale, r in (("icon-192", 192, 1, 104), ("icon-512", 512, 1, 104), ("maskable-512", 512, .76, 0), ("apple-touch-icon", 180, .92, 0)):
        p = b.new_page(viewport={"width": size, "height": size})
        p.set_content('<style>body{margin:0}svg{display:block;width:%dpx;height:%dpx}</style>%s' % (size, size, svg(scale, r)))
        p.screenshot(path=os.path.join(ROOT, "icons", name + ".png"), omit_background=True)
    b.close()
