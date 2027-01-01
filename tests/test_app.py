"""The app in a real browser: adding by list and by search, the sets and what's missing, the bookcases and arranging them,
real spines from a photo, value, buying, the picker, the rooms, backups, syncing two devices, and working offline.
Run: python -m unittest discover -s tests"""
import os
import base64
import io
import json
import re
import shutil
import tempfile
import time
import unittest
from urllib.parse import parse_qs, urlparse

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

from helpers import LIST, ROOT, launch, site, stand_in

PHONE, DUO, OPEN, PC = (393, 852), (461, 957), (957, 922), (1440, 900)


class App(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.url, cls.stop = site()
        cls.pw = sync_playwright().start()
        cls.browser = launch(cls.pw)
        p = cls.page(cls)
        p.evaluate("location.hash = '#/add/list'")
        p.fill("textarea", LIST)
        p.click("text=Find them")
        p.click(".match ~ .acts .main")
        p.wait_for_selector(".done", timeout=30000)
        cls.saved = p.evaluate("mgv.backup.backupNow()")
        p.context.close()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.stop()

    def page(self, size=PC, start=None, down=(), helper=False):
        c = self.browser.new_context(viewport={"width": size[0], "height": size[1]}, service_workers="allow" if helper else "block", reduced_motion="reduce", has_touch=size[0] < 1000)
        if not helper:
            stand_in(c, down)
        p = c.new_page()
        p.errors = []
        p.on("pageerror", lambda e: p.errors.append(str(e)))
        p.goto(self.url)
        p.wait_for_function("window.mgv && mgv.store.db.loaded", timeout=20000)
        if start:
            p.evaluate("o => mgv.backup.takeBackup(o)", start)
        return p

    def open(self, size=PC, hash="#/shelf", start=True, **k):
        p = self.page(size, self.saved if start is True else start, **k)
        self.addCleanup(p.context.close)
        self.addCleanup(lambda: self.assertEqual(p.errors, []))
        p.evaluate("h => { location.hash = h; }", hash)
        p.wait_for_timeout(350)
        return p

    # ---------- adding ----------
    def test_list_added(self):
        db = {s["id"]: s for s in self.saved["stores"]["series"]}
        books = self.saved["stores"]["books"]
        self.assertEqual(len(db), 8)
        self.assertEqual(len(books), 14 + 5 + 2 + 22 + 3 + 12 + 5 + 1)
        self.assertEqual({b["ed"] for b in books if b["sid"] == "a105"}, {"deluxe"})
        self.assertEqual(sorted(b["n"] for b in books if b["sid"] == "a104"), [1, 2, 3, 4, 6])
        self.assertIn("a103", db)   # (the light novel, not the manga of the same name)
        self.assertIn("a106", db)   # (spelled wrong in the list)

    def test_search_and_add(self):
        p = self.open(PHONE, "#/add", start=False)
        p.fill("input[type=search]", "harbor")
        p.click(".tile:has-text('Low Tide')")
        p.wait_for_selector(".pips")
        p.fill(".sheet input", "1-2")
        p.click("text=Put 2 volumes on my shelf")
        self.assertEqual(p.evaluate("mgv.store.db.books.map(b => b.id)"), ["a102/std/1", "a102/std/2"])

    def test_lists_unreachable(self):
        p = self.open(PHONE, "#/add", start=False, down=("anilist",))
        p.fill("input[type=search]", "harbor")
        p.wait_for_selector("text=can't be reached", timeout=15000)

    # ---------- sets ----------
    def test_missing(self):
        p = self.open(PC, "#/series/a106")
        self.assertEqual(p.inner_text(".needs .need-list"), "23–31")
        b = p.locator(".vol >> nth=22").locator(".cover").bounding_box()   # (a missing volume's faded cover is in its place)
        self.assertGreater(b["width"], 60)
        p.click(".vol >> nth=22 >> .vol-b")
        self.assertEqual(p.inner_text(".needs .need-list"), "24–31")
        p.click(".toast button")
        self.assertEqual(p.inner_text(".needs .need-list"), "23–31")

    def test_lists_looked_at_again(self):
        """new volumes come in; ones that were a slip go; yours, and what you've set, stay"""
        p = self.open(PC, "#/series")
        r = p.evaluate("""() => { const B = mgv.books, s = B.seriesOf('a106'), e = s.eds[0], f = {editions: [Object.assign({}, e, {vols: [...e.vols.filter(v => v.n !== 5 && v.n !== 31), {n: 40, date: '2020-01-01'}]})]};
          const out = B.mergeBooks(Object.assign({}, s, {eds: [Object.assign({}, e, {vols: e.vols.map(v => v.n === 6 ? Object.assign({}, v, {price: 99}) : v)})]}), f)[0].vols; return {five: out.some(v => v.n === 5), last: out.some(v => v.n === 31), more: out.some(v => v.n === 40), price: out.find(v => v.n === 6).price}; }""")
        self.assertEqual((r["five"], r["last"], r["more"], r["price"]), (True, False, True, 99))

    def test_sort_and_filter(self):
        p = self.open(PC, "#/series")
        titles = lambda: p.eval_on_selector_all(".tile-t", "l => l.map(x => x.textContent)")
        self.assertEqual(titles()[0], "Harbor Lights")
        p.select_option("[aria-label='Sort by']", "have")
        self.assertEqual(titles()[0], "Paper Tigers")
        p.click("text=Filter")
        p.click(".sheet >> text=Light novels")
        p.click(".sheet >> text=/^Show 1 series/")
        self.assertEqual(titles(), ["Harbor Lights"])

    def test_quantity_value_and_printing(self):
        p = self.open(PC, "#/series/a105")
        p.click(".eds >> text=Deluxe Edition")
        p.click(".vol >> nth=0 >> .vol-b")
        p.click(".sheet [aria-label='One more']")
        p.click(".sheet >> text=First printing")
        p.fill(".sheet .two label:nth-child(2) input", "80")
        p.keyboard.press("Tab")
        b = p.evaluate("mgv.store.db.books.find(b => b.id === 'a105/deluxe/1')")
        self.assertEqual((b["qty"], b["val"], b["print"]), (2, 80, "first"))
        self.assertEqual(p.evaluate("mgv.books.totalOf(mgv.store.db.books.find(b => b.id === 'a105/deluxe/1'))"), 160)

    # ---------- the bookcases ----------
    def test_every_book_fits(self):
        p = self.open()
        for size in ("80x202", "40x202", "80x237", "40x237", "80x106", "40x106"):
            for deep in (1, 2):
                for inside in ("", "fit"):
                  r = p.evaluate("""([size, deep, inside]) => { mgv.store.setSetting('unit', {size, deep, inside, finish: '', doors: false}); const S = mgv.shelves, {cases} = S.bookcases(), on = cases.flatMap(c => c.rows.flatMap(r => [...r.front, ...r.back]));
                  return {n: on.length, once: new Set(on).size, wide: cases.every(c => c.rows.every(r => S.widthOf(r.front) <= S.innerWidth(size) + .02 && S.widthOf(r.back) <= S.innerWidth(size) + .02)), tall: cases.every(c => c.rows.every(r => S.tallest([...r.front, ...r.back]) <= r.h + .01)),
                    sum: cases.map(c => c.rows.reduce((t, r) => t + r.h, 0) + (c.rows.length - 1) * 2), clear: S.parts(size).reduce((t, x) => t + x, 0) + (S.parts(size).length - 1) * 2}; }""", [size, deep, inside])
                  self.assertEqual((r["n"], r["once"]), (64, 64), (size, deep))
                  self.assertTrue(r["wide"] and r["tall"], (size, deep, r))
                  for s in r["sum"]:
                    self.assertAlmostEqual(s, r["clear"], delta=0.1, msg=str((size, deep)))

    def test_holds_what_a_real_one_holds(self):
        p = self.open()
        fill = "() => { const S = mgv.shelves, c = S.bookcases().cases[0]; return [c.rows.length, S.usualFull(), mgv.shelves.sizeOf('a101/std/6').w]; }"
        rows, full, w = p.evaluate(fill)
        self.assertEqual(rows, 6)                 # (one fixed shelf, four on pegs and the bottom)
        self.assertTrue(40 <= full <= 45, full)   # (volumes of ordinary manga side by side on 76 cm)
        self.assertAlmostEqual(w, 1.84, delta=0.03)   # (202 pages)
        p.evaluate("mgv.store.setSetting('unit', {full: 38})")
        self.assertAlmostEqual(p.evaluate(fill)[2] / w, 76 / (38 * 1.77 + .4), delta=0.02)

    def test_billy_rows(self):
        p = self.open()
        self.assertEqual([round(h, 1) for h in p.evaluate("mgv.shelves.evenRows('80x202', 6)")], [30.2] * 6)
        self.assertGreater(min(p.evaluate("mgv.shelves.evenRows('80x202', 8)")), 19.4)   # (eight rows of ordinary manga)

    def test_move_a_set_by_hand(self):
        p = self.open()
        p.click("[aria-label='Arrange the shelves']")
        p.click("text=I'll arrange it")
        p.click(".zoom .fit")
        p.wait_for_timeout(300)
        p.click(".sp[data-k='a106/std/2']")
        self.assertIn("22 books in hand", p.inner_text(".mover p"))
        p.evaluate("document.querySelectorAll('.row')[3].scrollIntoView({block: 'center'})")
        p.evaluate("document.querySelectorAll('.row')[3].click()")
        self.assertEqual(p.evaluate("mgv.store.db.cases[0].shelves[3].length"), 22)
        p.click(".toast button")
        self.assertEqual(p.evaluate("mgv.store.db.cases[0].shelves[3].length"), 0)
        # (a new volume finds its place beside its set)
        p.click(".mover >> text=Done")
        p.evaluate("void mgv.books.addVolumes(mgv.books.seriesOf('a106'), 'std', [23])")
        p.wait_for_timeout(300)
        self.assertTrue(p.evaluate("(() => { const s = mgv.store.db.cases[0].shelves.find(x => x.includes('a106/std/23')); return s.indexOf('a106/std/23') === s.indexOf('a106/std/22') + 1; })()"))

    def test_shelf_too_low(self):
        p = self.open()
        p.evaluate("mgv.store.setSetting('unit', {inside: '8'})")
        p.click("[aria-label='Arrange the shelves']")
        p.click("text=I'll arrange it")
        p.click(".zoom .fit")
        p.wait_for_timeout(300)
        p.evaluate("document.querySelector('.sp[data-k=\"a105/deluxe/1\"]').click()")
        p.evaluate("document.querySelectorAll('.row')[2].click()")
        self.assertIn("cm tall", p.inner_text(".toast"))

    # ---------- real spines ----------
    def test_spines_from_a_photo(self):
        im = Image.new("RGB", (1300, 900), (70, 60, 50))
        d = ImageDraw.Draw(im)
        widths, colors, x = [80, 95, 70, 88, 102], [(200, 40, 40), (40, 90, 200), (240, 190, 40), (30, 140, 90), (240, 240, 235)], 200
        for w, c in zip(widths, colors):
            d.rectangle([x, 60, x + w - 1, 840], fill=c)
            d.rectangle([x + w // 3, 200, x + w * 2 // 3, 520], fill=(20, 20, 20))
            x += w
        out = io.BytesIO()
        im.save(out, "PNG")
        p = self.open(PC, "#/series/a106")
        p.click("[aria-label='More for this series']")
        p.click("text=Real spines from a photo")
        p.fill(".cutter .field input", "1-5")
        p.set_input_files(".cutter input[type=file]", {"name": "shelf.png", "mimeType": "image/png", "buffer": out.getvalue()})
        p.wait_for_selector(".corner")
        box = p.query_selector(".corners").bounding_box()
        # taking hold of a corner off center doesn't make it jump; a magnifier shows the spot until you let go
        mark = p.locator(".corner").first
        was, b = mark.get_attribute("style"), mark.bounding_box()
        p.mouse.move(b["x"] + 6, b["y"] + 8)
        p.mouse.down()
        self.assertEqual(mark.get_attribute("style"), was)
        p.wait_for_selector(".loupe")
        p.mouse.up()
        p.wait_for_selector(".loupe", state="detached")
        for i, (cx, cy) in enumerate([(200, 60), (x, 60), (x, 840), (200, 840)]):
            b = p.query_selector_all(".corner")[i].bounding_box()
            p.mouse.move(b["x"] + 22, b["y"] + 22)
            p.mouse.down()
            p.mouse.move(box["x"] + box["width"] * cx / 1300, box["y"] + box["height"] * cy / 900, steps=4)
            p.mouse.up()
        p.click("text=Find the 5 spines")
        p.wait_for_selector(".cut")
        cuts = [float(re.search(r"([\d.]+)%", s).group(1)) for s in p.eval_on_selector_all(".cut", "l => l.map(x => x.getAttribute('style'))")]
        at, want = 0, []
        for w in widths[:-1]:
            at += w
            want.append(at / sum(widths) * 100)
        for a, b in zip(cuts, want):
            self.assertAlmostEqual(a, b, delta=0.9)
        p.click("text=Use these 5 spines")
        p.wait_for_function("mgv.store.db.photos.length === 5")
        p.evaluate("location.hash = '#/shelf'")
        p.wait_for_selector(".sp.real")
        self.assertEqual(p.locator(".sp.real").count(), 5)
        t = p.evaluate("mgv.books.seriesOf('a106').eds[0].vols.slice(0, 5).map(v => v.t)")
        self.assertAlmostEqual(t[1] / t[2], 95 / 70, delta=0.12)

    # ---------- buying, value, picking ----------
    def test_shop_tabs(self):
        """Tapping the Shop's tabs changes the screen, not only the address."""
        for size in (PHONE, (461, 678), (951, 669), PC):
            p = self.open(size, "#/value")
            p.click(".tabs a[href='#/shop']")
            for name, shows in (("Coming soon", ".soon-list, .empty"), ("Wish list", ".empty:has-text('wish list')"), ("Discover", ".find-all input"), ("Finish sets", ".set-card")):
                p.click(".shop-tabs a:has-text('%s')" % name)
                p.wait_for_selector(".shop " + shows.replace(", ", ", .shop "), timeout=3000)
                self.assertEqual(p.locator(".shop-tabs [aria-current]").inner_text().strip(), name)
            p.go_back()
            p.wait_for_selector(".total", timeout=3000)   # (one step back leaves the Shop, not a tab)

    def test_shop_links(self):
        p = self.open(PHONE, "#/shop")
        p.click(".set-card:has-text('Quiet Kitchen') >> text=/^Shop for/")
        links = []
        for shop in p.locator(".buy-at button").all():   # (pick a shop once: every button goes there)
            shop.click()
            links += p.eval_on_selector_all(".sheet a[target]", "l => l.map(a => a.href)")
        self.assertGreater(len({urlparse(u).netloc for u in links}), 4)
        found = [parse_qs(urlparse(u).query)["_nkw"][0] for u in links if "ebay" in u]
        self.assertIn("Quiet Kitchen vol 4 manga", found)
        self.assertTrue(all(u.startswith("https://") for u in links))

    def test_value_adds_up(self):
        p = self.open(PC, "#/value")
        total = p.evaluate("mgv.store.db.books.reduce((t, b) => t + mgv.books.totalOf(b), 0)")
        self.assertEqual(p.inner_text(".total b").replace(",", ""), "$%.2f" % total)

    def test_picker(self):
        p = self.open(PHONE, "#/pick")
        seen = set()
        for _ in range(4):
            p.click(".btn.big")
            p.wait_for_selector(".chosen h2")
            seen.add(p.evaluate("mgv.store.db.settings.picks[0]"))
        self.assertGreaterEqual(len(seen), 3)

    # ---------- rooms, sizes, copies ----------
    def test_rooms(self):
        p = self.open(PC, "#/rooms")
        n = p.locator(".room").count()
        self.assertGreaterEqual(n, 14)
        for i in range(n):
            p.locator(".room").nth(i).click()
            v = p.evaluate("""() => { const g = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), c = mgv.spines.contrast; return [document.documentElement.dataset.room, c(g('--ink'), g('--bg')), c(g('--soft'), g('--panel')), c(g('--accent-text'), g('--panel')), c(g('--on-accent'), g('--accent'))]; }""")
            for x, need in zip(v[1:], (7, 4.5, 4.5, 4.2)):
                self.assertGreaterEqual(round(x, 2), need, v)

    def test_room_pictures(self):
        p = self.open(PC)
        urls = p.evaluate("""() => mgv.rooms.ROOMS.flatMap(r => (r.time === 'own' ? ['own'] : ['day', 'evening', 'night']).flatMap(t => [mgv.rooms.roomPic(r.id, t), mgv.rooms.roomPic(r.id, t, true), mgv.rooms.roomLight(r.id, t)])).concat(Object.values(mgv.rooms.MASKS).flat())""")
        root = os.path.join(os.path.dirname(__file__), "..")
        for u in urls:
            self.assertTrue(os.path.exists(os.path.join(root, u.split("?")[0])), u)
        self.assertGreater(len(urls), 90)

    def test_longer_wall(self):
        """With more bookcases the room's picture gets longer, with no gap in it and the bookcases in the middle."""
        p = self.open(PC)
        for deep, size in ((1, "80x202"), (1, "40x106")):
            p.evaluate("([size]) => mgv.store.setSetting('unit', {size, inside: '3'})", [size])
            p.wait_for_timeout(250)
            r = p.evaluate("""() => { const s = document.querySelector('.scene'), k = parseFloat(getComputedStyle(s).getPropertyValue('--cm')), b = [...s.querySelectorAll('.photo .bit')].map(x => [x.offsetLeft / k, x.offsetWidth / k]), c = [...s.querySelectorAll('.case')].map(x => [x.offsetLeft / k, x.offsetWidth / k]); return {w: s.offsetWidth / k, b, c}; }""")
            at = 0
            for x, w in r["b"]:
                self.assertAlmostEqual(x, at, delta=1)
                at = x + w - 1 / 2.9
            self.assertAlmostEqual(at, r["w"], delta=1.5)
            left, right = r["c"][0][0], r["w"] - sum(r["c"][-1])
            self.assertAlmostEqual(left, right, delta=1.5)
            self.assertGreater(left, 360)   # (the furniture at both ends stays clear)

    def test_nothing_too_wide(self):
        for size in (PHONE, (360, 740), DUO, OPEN, PC):
            p = self.open(size)
            for h in ("series", "series/a106", "shop", "shop/soon", "shop/wish", "shop/find", "value", "pick", "rooms", "settings", "add", "add/list"):
                p.evaluate("h => { location.hash = '#/' + h; }", h)
                p.wait_for_timeout(120)
                self.assertLessEqual(p.evaluate("document.querySelector('.shell').scrollWidth"), p.evaluate("document.querySelector('.shell').clientWidth"), (size, h))

    def test_clear_of_the_clock(self):
        """The iPhone Duo shows its clock and battery over the page, up the right-hand side: nothing to tap goes under it, whatever room the phone says to leave, and a panel is in the middle, over the menu."""
        under = """([w, h]) => { const x = innerWidth - w; return [...document.querySelectorAll(".page a, .page button, .page input, .page select, .shelf-bar button, .finder input, .sheet button, .sheet input, .sheet select")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > x + .5 && r.top < h && r.bottom > 0 && !e.closest("[aria-hidden=true]") && !(document.querySelector(".sheet") && !e.closest(".sheet")); }).map(e => e.getAttribute("aria-label") || e.textContent || e.placeholder); }"""
        panel = """() => { const s = document.querySelector(".sheet"), r = s.getBoundingClientRect(), b = s.querySelector("[aria-label=Close]").getBoundingClientRect(), on = (x, y, q) => !!document.elementFromPoint(x, y).closest(q), t = document.querySelector(".tabs").getBoundingClientRect();
            return {off: Math.abs(r.left - (innerWidth - r.right)), close: on(b.x + b.width / 2, b.y + b.height / 2, ".sheet [aria-label=Close]"), over: on(t.x + 30, t.bottom - 30, ".sheet-back"), inside: r.top >= 0 && r.bottom <= innerHeight + 1}; }"""
        for (w, h), clock in (((461, 678), (75, 165)), ((951, 669), (75, 112))):
            for room in (0, 59, 84, 100):
                p = self.open((w, h), "#/shop")
                p.context.new_cdp_session(p).send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 0, "left": 0, "right": room, "bottom": 21}})
                one = "series/" + p.evaluate("mgv.store.db.series[0].id")
                for at in ("shop/gaps", "shop/soon", "shop/wish", "shop/find", "shelf", "series", "value", "pick", "rooms", "settings", "add", one):
                    p.evaluate("h => { location.hash = '#/' + h; }", at)
                    p.wait_for_timeout(200)
                    self.assertEqual(p.evaluate(under, clock), [], (w, room, at))
                for at, tap, middle in (("shop/gaps", ".set-foot .btn", True), (one, "[aria-label='More for this series']", True), ("series", ".tools .btn", False), ("shelf", "[aria-label='Arrange the shelves']", False)):
                    p.evaluate("h => { location.hash = '#/' + h; }", at)
                    p.locator(tap).first.click()
                    p.wait_for_selector(".sheet")
                    p.wait_for_timeout(350)
                    self.assertEqual(p.evaluate(under, clock), [], (w, room, at, "panel"))
                    is_ = p.evaluate(panel)
                    self.assertTrue(is_["close"] and is_["over"] and is_["inside"], (w, room, at, is_))
                    if middle or w < 760:
                        self.assertLess(is_["off"], 1.5, (w, room, at))
                    p.click(".sheet [aria-label=Close]")
                    p.wait_for_selector(".sheet", state="detached")

    def test_backup_and_two_devices(self):
        a, b = self.open(), self.open(start=False)
        a.evaluate("void mgv.books.setBook(mgv.store.db.books[0], {note: 'signed'})")
        b.evaluate("o => mgv.backup.takeBackup(o)", a.evaluate("mgv.backup.backupNow()"))
        self.assertEqual(b.evaluate("mgv.store.db.books.length"), 64)
        self.assertEqual(b.evaluate("mgv.store.db.books.filter(x => x.note === 'signed').length"), 1)
        b.evaluate("void mgv.books.dropBook('a106/std/1')")
        a.evaluate("o => mgv.backup.takeBackup(o)", b.evaluate("mgv.backup.backupNow()"))
        self.assertFalse(a.evaluate("mgv.store.db.books.some(x => x.id === 'a106/std/1')"))

    def test_offline(self):
        p = self.open(start=False, helper=True)
        p.wait_for_function("navigator.serviceWorker.controller", timeout=20000)
        p.context.set_offline(True)
        p.reload()
        p.wait_for_function("window.mgv && mgv.store.db.loaded", timeout=20000)
        p.wait_for_selector(".case")

    def test_new_version_comes_by_itself(self):
        """A new version replaces the one on screen without closing the app: when nothing's open, and on a copy from before it could do that too."""
        def write(path, old, new):
            f = os.path.join(root, path)
            with open(f, encoding="utf-8") as h:
                text = h.read()
            self.assertIn(old, text)
            with open(f, "w", encoding="utf-8") as h:
                h.write(text.replace(old, new))
            later = time.time() + 5   # (the test server goes by the second: a change within the same one looks like none)
            os.utime(f, (later, later))
        for before in ("knows how", "doesn't"):
            root = tempfile.mkdtemp()
            self.addCleanup(shutil.rmtree, root, True)
            for x in ("index.html", "app.css", "manifest.webmanifest", "sw.js", "js", "vendor", "fonts", "icons", "rooms", "things"):
                (shutil.copytree if os.path.isdir(os.path.join(ROOT, x)) else shutil.copy)(os.path.join(ROOT, x), os.path.join(root, x))
            if before == "doesn't":
                write("js/main.js", "startUpdates();", "")
            url, stop = site(root)
            self.addCleanup(stop)
            c = self.browser.new_context(viewport={"width": 461, "height": 678}, has_touch=True)
            self.addCleanup(c.close)
            p = c.new_page()
            p.goto(url + "#/settings")
            p.wait_for_function("navigator.serviceWorker.controller", timeout=20000)
            p.wait_for_selector("h1:text-is('Settings')")
            p.wait_for_timeout(500)
            loads = []
            p.on("load", lambda _: loads.append(1))
            write("js/screens/settings.js", "<h1>Settings</h1>", "<h1>Newer settings</h1>")
            if before == "doesn't":
                shutil.copy(os.path.join(ROOT, "js/main.js"), os.path.join(root, "js/main.js"))
            write("sw.js", "mgv-app-1", "mgv-app-2")   # (last: the browser may look for a new version at any moment, and the website changes all at once)
            if before == "knows how":
                p.evaluate("document.body.insertAdjacentHTML('beforeend', '<i class=sheet></i>')")   # (something's open)
                p.click("text=Look for an update")
                p.wait_for_function("caches.has('mgv-app-1').then(x => !x)", timeout=20000)
                p.wait_for_timeout(3500)
                self.assertEqual(p.locator("h1").inner_text(), "Settings")
                p.evaluate("document.querySelector('i.sheet').remove()")
            else:
                p.evaluate("history.replaceState(history.state, '', '#/settings/')")   # (moved about since it was opened)
                # (a check the browser had already begun, on the old files, can swallow this one: ask until the new version is seen)
                for _ in range(10):
                    p.evaluate("navigator.serviceWorker.getRegistration().then(r => { r.update(); })")
                    p.wait_for_timeout(1000)
                    if p.evaluate("caches.has('mgv-app-2')"):
                        break
            try:
                p.wait_for_selector("h1:text-is('Newer settings')", timeout=20000)
            except Exception:
                state = p.evaluate("""async () => { const r = await navigator.serviceWorker.getRegistration(), out = {h1: document.querySelector('h1')?.textContent, url: location.href, caches: {}, workers: [r?.installing?.state, r?.waiting?.state, r?.active?.state]};
                    for (const k of await caches.keys()) { const c = await caches.open(k), hit = await c.match('js/screens/settings.js'); out.caches[k] = [(await c.keys()).length, hit ? (await hit.text()).includes('Newer settings') : null]; } return out; }""")
                self.fail("the new version didn't show (%s): %s, loads %d" % (before, state, len(loads)))
            p.wait_for_selector(".toast:has-text('newest version')")
            self.assertNotIn("?", p.url)
            p.wait_for_timeout(2500)   # (once, not over and over)
            self.assertEqual(len(loads), 1)

    def test_series_added_before_is_completed_when_opened(self):
        p = self.open(PHONE, "#/series")
        p.wait_for_function("mgv.store.db.loaded && mgv.store.db.series.length", timeout=20000)
        p.wait_for_timeout(1500)   # (the sample shelves are done being put up)
        p.evaluate("mgv.store.put('series', {id: 'se', al: null, title: 'Soul Eater', kind: 'manga', names: [], genres: [], related: [], added: '2026-01-01', eds: [{id: 'std', name: 'Volumes', kind: 'manga', h: 19, d: 12.7, t: 1.7, price: 10, vols: [{n: 1, isbn: '9780759530010'}]}]}), 1")   # (put gives back its Undo, which would otherwise be run)
        # (first the Add screen's panel, for a series followed from before: the new edition is offered and can be saved)
        p.evaluate("mgv.store.put('series', Object.assign({}, mgv.store.db.series.find(s => s.id === 'se'), {id: 'x-soul-eater'})), 1")
        p.evaluate("mgv.store.remove('series', 'se'), 1")
        p.evaluate("location.hash = '#/add'")
        p.fill("input[type=search]", "Soul Eater")
        p.click("text=Look for books called")
        p.click(".sheet .eds button:has-text('Perfect Edition')")
        p.fill(".sheet input", "1")
        p.click("text=Put 1 volume on my shelf")
        self.assertEqual(p.evaluate("mgv.store.db.series.find(s => s.id === 'x-soul-eater').eds.map(e => e.id)"), ["std", "deluxe"])
        p.evaluate("location.hash = '#/series/x-soul-eater'")
        p.wait_for_selector(".eds button:has-text('Perfect Edition')")
        self.assertIn("1 of 17", p.locator(".eds button:has-text('Perfect Edition')").inner_text())

    def test_wrong_isbns_put_right_at_start(self):
        p = self.open(PHONE, "#/series")
        p.wait_for_function("mgv.store.db.loaded && mgv.store.db.series.length", timeout=20000)
        p.wait_for_timeout(1500)
        p.evaluate("mgv.store.put('series', {id: 'ov', al: null, title: 'Overlord', kind: 'manga', names: [], genres: [], related: [], added: '2026-01-01', eds: [{id: 'std', name: 'Volumes', kind: 'single', h: 19, d: 12.7, t: 1.7, price: 13, vols: [{n: 1, isbn: '9780316363907', img: 'ap:wrong.jpg', c: ['#000000', '#111111']}]}]}), 1")
        p.wait_for_timeout(500)
        p.reload()
        p.wait_for_function("window.mgv && mgv.store.db.loaded && (mgv.store.db.series.find(s => s.id === 'ov') || {eds: [{vols: [{}]}]}).eds[0].vols[0].isbn === '9780316272278'", timeout=20000)
        self.assertNotEqual(p.evaluate("mgv.store.db.series.find(s => s.id === 'ov').eds[0].vols[0].img"), "ap:wrong.jpg")

    def test_carry_on_across_bookcases_and_measured_books(self):
        p = self.open(PHONE, "#/shelf")
        p.wait_for_function("window.mgv && mgv.store.db.loaded && mgv.store.db.books.length", timeout=20000)
        p.wait_for_timeout(1500)
        first = p.evaluate("mgv.store.db.books[0].id")
        p.evaluate("mgv.store.put('books', Object.assign({}, mgv.store.db.books[0], {size: {t: 5, h: 20}})), 1")
        self.assertEqual(p.evaluate("(z => [z.w, z.h])(mgv.shelves.sizeOf('%s'))" % first), [5, 20])
        # two empty bookcases but for one long run of books: what doesn't fit goes to the same shelf of the second
        p.evaluate("""(() => { const s = mgv.store; s.remove('cases', s.db.cases.map(c => c.id));
          const all = s.db.books.map(b => b.id), h = [30, 30, 30], empty = () => [[], [], []];
          s.put('cases', [0, 1].map(i => ({id: 'k' + i, name: '', order: i, size: '40x106', finish: '', doors: false, deep: 1, heights: h, shelves: empty(), back: empty()})));
          s.setSetting('arrange', {mode: 'own', by: 'title'}); })(), 1""")
        p.wait_for_timeout(500)
        p.click("[aria-label='Arrange the shelves']")
        p.click("text=Move books, shelves and bookcases")
        self.assertTrue(p.is_visible("text=To the next bookcase"))
        p.click("text=To the next bookcase")
        self.assertEqual(p.evaluate("mgv.store.db.settings.flow"), "across")

    def test_listed_sizes_and_spine_photos_together(self):
        p = self.open(PHONE, "#/shelf")
        p.wait_for_function("window.mgv && mgv.store.db.loaded && mgv.store.db.books.length", timeout=20000)
        p.wait_for_timeout(1500)
        p.evaluate("""(() => { const s = mgv.store;
          s.put('series', {id: 'tg', al: null, title: 'Tokyo Ghoul', kind: 'manga', names: [], genres: [], related: [], added: '2026-01-01', eds: [{id: 'std', name: 'Volumes', kind: 'single', h: 19, d: 12.7, t: 1.7, tv: 2, price: 13, vols: [{n: 1, t: 1.8}, {n: 2, t: 1.7}, {n: 3, pages: 224}]}]});
          s.put('books', [1, 2, 3].map(n => ({id: 'tg/std/' + n, sid: 'tg', ed: 'std', n, qty: 1, added: '2026-01-01'}))); })(), 1""")
        z = lambda n: p.evaluate("(z => [z.h, Math.round(z.w * 100) / 100])(mgv.shelves.sizeOf('tg/std/%d'))" % n)
        self.assertEqual([z(1), z(2), z(3)], [[21, 1.99], [21, 1.88], [21, 2]])
        # looking the set up again keeps what the photos measured
        self.assertEqual(p.evaluate("(s => mgv.books.mergeBooks(s, {editions: [{id: 'std', vols: [{n: 1, isbn: '9781421580364'}]}]})[0].vols[0].t)(mgv.store.db.series.find(s => s.id === 'tg'))"), 1.8)

    def test_sequel_kept_with_its_first_series_becomes_its_own(self):
        p = self.open(PHONE, "#/series")
        p.wait_for_function("window.mgv && mgv.store.db.loaded && mgv.store.db.series.length", timeout=20000)
        p.wait_for_timeout(1500)
        p.evaluate("""(async () => { const s = mgv.store, v = n => Array.from({length: n}, (_, i) => ({n: i + 1, t: 1.5}));
          const ed = (id, name, n) => ({id, name, kind: 'single', h: 19, d: 12.7, t: 1.6, tv: 2, price: 12, vols: v(n)});
          s.put('series', {id: 'a30042', al: 30042, title: 'Dragon Ball', kind: 'manga', names: ['Dragon Ball'], genres: [], related: [], stars: 5, looked: Date.now(), added: '2026-01-01', goal: {z: true}, look: {z: {color: '#123456'}}, eds: [ed('std', 'Dragon Ball', 16), ed('z', 'Dragon Ball Z', 26), ed('3in1', '3-in-1 Edition', 3)]});
          s.put('books', [1, 2, 3].map(n => ({id: 'a30042/z/' + n, sid: 'a30042', ed: 'z', n, qty: n, note: 'mine', added: '2026-01-01'})));
          s.put('wants', {id: 'a30042/z/9', sid: 'a30042', ed: 'z', n: 9, added: '2026-01-01'});
          s.put('cases', {id: 'dbz', name: '', order: 9, size: '80x202', finish: '', doors: false, deep: 1, heights: [30], shelves: [['a30042/z/2', 'obj:cat:1', 'a30042/z/1']], back: [['a30042/z/3']]});
          const c = document.createElement('canvas'); c.width = 20; c.height = 200; c.getContext('2d').fillRect(0, 0, 20, 200);
          mgv.photos.savePictures([{kind: 'sp', bid: 'a30042/z/1', blob: await new Promise(r => c.toBlob(r)), name: 'x', ar: 0.1}]); })()""")
        p.wait_for_timeout(800)
        p.reload()
        p.wait_for_function("window.mgv && mgv.store.db.loaded && mgv.store.db.series.some(s => s.id === 'a30042-z') && mgv.photos.spinePic('a30042-z/std/1')", timeout=20000)
        r = p.evaluate("""(() => { const d = mgv.store.db, z = d.series.find(s => s.id === 'a30042-z'), c = d.cases.find(x => x.id === 'dbz');
          return {title: z.title, stars: z.stars, goal: z.goal, look: z.look.std.color, eds: z.eds.map(e => e.id + e.vols.length), t: z.eds[0].vols[0].t, first: d.series.some(s => s.id === 'a30042'),
            books: d.books.filter(b => /^a30042/.test(b.id)).map(b => [b.id, b.sid, b.ed, b.n, b.qty, b.note]).sort(), wants: d.wants.map(w => w.id), shelves: c.shelves, back: c.back, photos: d.photos.map(x => [x.id, x.bid])}; })()""")
        self.assertEqual([r["title"], r["stars"], r["goal"], r["look"], r["eds"], r["t"], r["first"]], ["Dragon Ball Z", 5, {"std": True}, "#123456", ["std26"], 1.5, False])
        self.assertEqual(r["books"], [["a30042-z/std/%d" % n, "a30042-z", "std", n, n, "mine"] for n in (1, 2, 3)])
        self.assertEqual([r["wants"], r["shelves"], r["back"], r["photos"]], [["a30042-z/std/9"], [["a30042-z/std/2", "obj:cat:1", "a30042-z/std/1"]], [["a30042-z/std/3"]], [["sp:a30042-z/std/1", "a30042-z/std/1"]]])
        # a second time, nothing more to do; and the picture is still there
        p.wait_for_timeout(500)
        p.reload()
        p.wait_for_function("window.mgv && mgv.store.db.loaded && mgv.photos.spinePic('a30042-z/std/1')", timeout=20000)
        self.assertEqual(p.evaluate("mgv.store.db.books.filter(b => /^a30042/.test(b.id)).length"), 3)
        p.evaluate("location.hash = '#/series/a30042-z'")
        p.wait_for_selector("h1:has-text('Dragon Ball Z')")
        self.assertTrue(p.is_visible("text=In the same story"))

    def test_broken_screen_says_so(self):
        p = self.open(PHONE, "#/shop")
        p.evaluate("mgv.store.db.wants = [{id: 'x', sid: null}]; Object.defineProperty(mgv.store.db, 'wants', {get() { throw new Error('made up'); }, configurable: true})")
        p.click(".shop-tabs a:has-text('Wish list')")
        p.wait_for_selector("text=This screen didn't open")
        p.click("text=Go to your shelves")
        p.wait_for_selector(".case")
        p.click(".tabs a[href='#/shop']")
        p.wait_for_selector(".set-card")


if __name__ == "__main__":
    unittest.main()
