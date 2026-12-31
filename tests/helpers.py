"""Opens the app in a real browser from a copy on this computer, with stand-ins for the sites it asks: no test ever goes
out to them. The books here are made up from a small table; the pictures are plain colors with a number on."""
import colorsys
import functools
import http.server
import json
import os
import re
import threading
from urllib.parse import parse_qs, urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# id: (title, kind, volumes, publisher's ISBN start, author, genres, editions {name: count}, relations, status)
SERIES = {
    101: ("Harbor Lights", "MANGA", 14, "978197471", "Aki Mori", ["Action", "Adventure"], {}, [(("SIDE_STORY"), 102), ("SOURCE", 103)], "FINISHED"),
    102: ("Harbor Lights: Low Tide", "MANGA", 2, "978197472", "Aki Mori", ["Adventure"], {}, [("PARENT", 101)], "FINISHED"),
    103: ("Harbor Lights", "NOVEL", 6, "978197532", "Aki Mori", ["Adventure"], {}, [("ADAPTATION", 101)], "RELEASING"),
    104: ("Iron Orchard", "MANGA", 9, "978163236", "Ren Saito", ["Sci-Fi"], {"Omnibus": 3}, [], "FINISHED"),
    105: ("Moth Queen", "MANGA", 7, "97815067", "Yui Kanda", ["Horror"], {"Deluxe": 2}, [], "FINISHED"),
    106: ("Paper Tigers", "MANGA", 31, "978197473", "Jun Oda", ["Sports", "Comedy"], {}, [], "RELEASING"),
    107: ("Quiet Kitchen", "MANGA", 5, "978164827", "Sora Ito", ["Slice of Life"], {}, [], "RELEASING"),
    108: ("Vending Machine Knight", "MANGA", 12, "97819753", "Kei Abe", ["Fantasy", "Comedy"], {}, [], "RELEASING"),
}
def check(d12):
    return d12 + str((10 - sum(int(c) * (3 if i % 2 else 1) for i, c in enumerate(d12)) % 10) % 10)
def isbn(start, seed, n):
    room = 12 - len(start)
    return check(start + str(((seed % 97) * 41 + n) % 10 ** room).zfill(room))
def picture(seed, n, w=200, h=300):
    """a made-up cover (JPEG): two colors, a figure and a band"""
    from io import BytesIO
    from PIL import Image, ImageDraw
    c = lambda hue, l, sat=0.68: tuple(int(x * 255) for x in colorsys.hls_to_rgb(hue % 1, l, sat))
    hue = seed * 0.171 + n * 0.043
    im = Image.new("RGB", (w, h), c(hue, 0.5))
    d = ImageDraw.Draw(im)
    for y in range(h):
        d.line([(0, y), (w, y)], fill=c(hue + y / h * 0.09, 0.62 - 0.34 * y / h))
    x = 100 + (n * 37) % 40 - 20
    d.polygon([(x - 70, 300), (x - 46, 170), (x + 46, 170), (x + 70, 300)], fill=c(hue + 0.5, 0.36))
    d.ellipse([x - 40, 84, x + 40, 176], fill=(246, 222, 200))
    d.pieslice([x - 50, 66, x + 50, 170], 170, 372, fill=c(hue + 0.42, 0.24))
    d.rectangle([x - 22, 128, x - 12, 142], fill=(30, 26, 30)); d.rectangle([x + 12, 128, x + 22, 142], fill=(30, 26, 30))
    d.rectangle([12, 16, 188, 50], fill=(250, 248, 242)); d.rectangle([24, 26, 24 + 20 + (seed * 31) % 110, 40], fill=c(hue, 0.3))
    out = BytesIO()
    im.save(out, "JPEG", quality=80)
    return out.getvalue()
def media(i, full):
    t, kind, vols, start, who, genres, eds, rel, status = SERIES[i]
    m = {"id": i, "format": kind, "status": status, "volumes": vols if status == "FINISHED" else None, "chapters": None, "title": {"romaji": t, "english": t, "native": None}, "synonyms": [], "startDate": {"year": 2010 + i % 10}, "genres": genres, "averageScore": 80,
         "popularity": 200000 - i * 500 - (40000 if kind == "NOVEL" else 0), "coverImage": {"extraLarge": "https://s4.anilist.co/c/%d-0" % i, "large": "https://s4.anilist.co/c/%d-0" % i, "color": "#3a7ca5"}, "bannerImage": None, "countryOfOrigin": "JP", "isAdult": False}
    if full:
        m["description"] = "A story about " + t.lower() + "."
        m["staff"] = {"edges": [{"role": "Story & Art", "node": {"name": {"full": who}}}]}
        m["relations"] = {"edges": [{"relationType": r, "node": dict(media(j, False), type="MANGA")} for r, j in rel]}
    return m
def find(q, novel=None):
    q = re.sub(r"[^a-z0-9 ]", "", q.lower())
    hits = [i for i, s in SERIES.items() if q and q in re.sub(r"[^a-z0-9 ]", "", s[0].lower())]
    return hits
def answer(req):
    """what each site would say: (status, type, body), or None"""
    u = urlparse(req.url)
    q = {k: v[0] for k, v in parse_qs(u.query).items()}
    js = lambda o: (200, "application/json", json.dumps(o).encode())
    if u.netloc == "graphql.anilist.co":
        b = json.loads(req.post_data)
        v, query = b.get("variables") or {}, b["query"]
        if "recommendations" in query:
            return js({"data": {"Page": {"media": [{"id": i, "title": {"romaji": SERIES[i][0], "english": SERIES[i][0]}, "recommendations": {"nodes": [{"rating": 50, "mediaRecommendation": dict(media(107, False), type="MANGA")}]}} for i in v["ids"] if i in SERIES]}}})
        if "ids" in v:
            return js({"data": {"Page": {"media": [media(i, True) for i in v["ids"] if i in SERIES]}}})
        if "q0" in v:
            return js({"data": {"m%d" % n: {"media": [media(i, False) for i in find(v["q%d" % n])]} for n in range(len(v))}})
        if "q" in v:
            return js({"data": {"Page": {"pageInfo": {"hasNextPage": False}, "media": [media(i, False) for i in find(v["q"])]}}})
        return js({"data": {"Page": {"media": [media(i, False) for i in SERIES if SERIES[i][1] in v["f"]]}}})
    if u.netloc == "openlibrary.org":
        docs = []
        if "isbn" in q:
            for i, s in SERIES.items():
                for n in range(1, s[2] + 1):
                    if isbn(s[3], i, n) == q["isbn"]:
                        docs.append({"title": "%s, Vol. %d" % (s[0], n), "isbn": [q["isbn"]], "publisher": ["VIZ Media"], "cover_i": i * 1000 + n, "author_name": [s[4]], "number_of_pages_median": 200})
            return js({"docs": docs, "numFound": len(docs)})
        want = re.search(r"title:\(([^)]*)\)", q["q"]).group(1).lower().split()
        for i, s in SERIES.items():
            if not all(w in s[0].lower() for w in want):
                continue
            tail = " (light novel)" if s[1] == "NOVEL" else ""
            for n in range(1, s[2] + 1):
                docs.append({"title": "%s, Vol. %d%s" % (s[0], n, tail), "isbn": [isbn(s[3], i, n)], "publisher": ["VIZ Media"], "cover_i": i * 1000 + n, "first_publish_year": 2015, "number_of_pages_median": 184 + n * 3 % 40})
            for name, c in s[6].items():
                for n in range(1, c + 1):
                    docs.append({"title": "%s %s %d%s" % (s[0], name, n, " (Vol. %d-%d)" % (n * 3 - 2, n * 3) if name == "Omnibus" else ""), "isbn": [isbn(s[3], i + 500, n)], "publisher": ["VIZ Media"], "cover_i": i * 1000 + 500 + n, "first_publish_year": 2021, "number_of_pages_median": 620})
        docs += [{"title": "Harbor Lights Coloring Book", "isbn": ["9798600000000"], "publisher": ["Independently published"]}]
        return js({"docs": docs, "numFound": len(docs)})
    if u.netloc == "en.wikipedia.org":
        pages = []
        for i, s in SERIES.items():
            if s[1] == "MANGA" and "List of %s chapters" % s[0] in q["titles"].split("|"):
                rows = "".join("{{Graphic novel list\n| VolumeNumber = %d\n| LicensedISBN = %s\n| LicensedRelDate = %s\n}}\n" % (n, isbn(s[3], i, n), "March %d, 2016" % (n % 28 + 1) if n <= s[2] else "June 3, 2099") for n in range(1, s[2] + (2 if s[8] == "RELEASING" else 1)))
                pages.append({"title": "List of %s chapters" % s[0], "revisions": [{"slots": {"main": {"content": "==Volumes==\n" + rows}}}]})
        return js({"query": {"pages": pages}})
    if u.netloc == "itunes.apple.com":
        return js({"results": []})
    if u.netloc == "kitsu.io":
        return js({"data": [{"attributes": {"canonicalTitle": "Paper Tigers"}}] if "tig" in q["filter[text]"].lower() else []})
    m = re.search(r"covers\.openlibrary\.org/b/id/(\d+)", req.url)
    if m:
        k = int(m.group(1))
        return (200, "image/jpeg", picture(k // 1000, k % 1000))
    m = re.search(r"s4\.anilist\.co/c/(\d+)-(\d+)", req.url)
    if m:
        return (200, "image/jpeg", picture(int(m.group(1)), int(m.group(2))))
    return None

class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2"}
    def log_message(self, *a):
        pass
def site(root=ROOT):
    http.server.ThreadingHTTPServer.request_queue_size = 128
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d/" % s.server_port, lambda: (s.shutdown(), s.server_close())
def launch(pw):
    return pw.chromium.launch(executable_path=os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None), args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
def stand_in(ctx, down=()):
    def handle(route):
        host = urlparse(route.request.url).netloc
        if host.startswith("127.0.0.1"):
            return route.continue_()
        if any(d in host for d in down):
            return route.abort()
        a = answer(route.request)
        if not a:
            return route.fulfill(status=404, body="")
        route.fulfill(status=a[0], content_type=a[1], body=a[2], headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*"})
    ctx.route("**/*", handle)
LIST = "Harbor Lights 1-14, Iron Orchard 1-4 and 6, Moth Queen Deluxe 1-2, Paper Tigrs 1-22 Quiet Kitchen 1-3, Vending Machine Knight 1-12, Harbor Lights light novel 1-5, Harbor Lights: Low Tide 1"
