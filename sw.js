// Manga Vault works offline once opened, and opens instantly: its own files come from the copy kept here. A new version is
// a new APP name (the website's build puts one in): every file of it is fetched together, and it switches over whole.
// Covers are kept as you see them, so your shelves look the same without a connection.
const APP = "mgv-app-1", COVERS = "mgv-covers", ROOMS = "mgv-rooms", MOST = 2500;
const FILES = ["./", "index.html", "app.css", "manifest.webmanifest", "js/backup.js", "js/books.js", "js/formats.js", "js/google.js", "js/lookup.js", "js/main.js", "js/nav.js", "js/objects.js", "js/photos.js", "js/prices.js", "js/rooms.js", "js/scan.js", "js/scene.js", "js/scroll.js", "js/shelves.js", "js/shops.js", "js/spines.js", "js/store.js", "js/sync.js", "js/ui.js", "js/wallpaper.js", "js/screens/add.js", "js/screens/book.js", "js/screens/cutter.js", "js/screens/one.js", "js/screens/pick.js", "js/screens/rooms.js", "js/screens/series.js", "js/screens/settings.js", "js/screens/shelf.js", "js/screens/shop.js", "js/screens/value.js", "vendor/hooks.js", "vendor/htm.js", "vendor/preact.js", "fonts/anton-400.woff2", "fonts/bangers-400.woff2", "fonts/bebas-neue-400.woff2", "fonts/bowlby-one-400.woff2", "fonts/bungee-400.woff2", "fonts/cinzel-800.woff2", "fonts/dela-gothic-one-400.woff2", "fonts/metamorphous-400.woff2", "fonts/oswald-500.woff2", "fonts/potta-one-400.woff2", "fonts/reggae-one-400.woff2", "fonts/righteous-400.woff2", "fonts/rocknroll-one-400.woff2", "fonts/shippori-mincho-b1-800.woff2", "fonts/unifrakturcook-700.woff2", "fonts/zen-antique-400.woff2", "fonts/zen-kaku-gothic-new-400.woff2", "fonts/zen-kaku-gothic-new-500.woff2", "fonts/zen-kaku-gothic-new-700.woff2", "fonts/zen-kaku-gothic-new-900.woff2", "icons/icon-192.png", "rooms/grain-v.webp", "rooms/grain-h.webp"];
const PICS = /^https:\/\/(?:covers\.openlibrary\.org|is\d-ssl\.mzstatic\.com|images\.penguinrandomhouse\.com|s4\.anilist\.co)\//;

self.addEventListener("install", e => { e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("mgv-app-") && k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (PICS.test(req.url)) { e.respondWith(cover(req)); return; }
  const url = new URL(req.url), scope = new URL(self.registration.scope).pathname;
  if (url.origin !== location.origin || !url.pathname.startsWith(scope)) return;
  if (["oauth.html", "privacy.html"].includes(url.pathname.slice(scope.length))) return;
  // (the rooms' pictures: kept as each is used; a new picture comes at a new address)
  if (/^(rooms|things)\//.test(url.pathname.slice(scope.length))) { e.respondWith(roomFile(req)); return; }
  e.respondWith(appFile(req));
});
async function appFile(req) {
  const c = await caches.open(APP), hit = await c.match(req.mode === "navigate" ? "./" : req, {ignoreSearch: true});
  return hit || fetch(req);
}
async function roomFile(req) {
  const hit = await caches.match(req.url);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) (await caches.open(ROOMS)).put(req.url, r.clone());
  return r;
}
let since = 0;
async function cover(req) {
  const c = await caches.open(COVERS), hit = await c.match(req.url);
  if (hit) return hit;
  try {
    const r = await fetch(req.url, {mode: "cors", credentials: "omit"});
    if (r.ok) { c.put(req.url, r.clone()); if (++since % 200 === 0) tidy(c); }
    return r;
  } catch (e) { return fetch(req); }   // (a shop that won't share its pictures with other sites: shown, not kept)
}
async function tidy(c) { const k = await c.keys(); for (const x of k.slice(0, Math.max(0, k.length - MOST))) await c.delete(x); }
