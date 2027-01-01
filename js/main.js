// Manga Vault: the frame. Five tabs (your shelves, your series, the shop, what it's worth, what to read) and the screens
// they open, by the address after # (so the phone's back gesture works): #/shelf, #/series/a30013, #/add/list, #/shop/find.
import {html, render, Component, useState, useEffect, Icon, Toasts} from "./ui.js";
import {load, useDb, db, put} from "./store.js";
import {completed} from "./lookup.js";
import {mergeBooks} from "./books.js";
import {splitSequels} from "./split.js";
import {pageTo, keepPageStill, trackSpots, arrived, takeSpot, returnTo} from "./scroll.js";
import {dress} from "./rooms.js";
import {startSync, onSync} from "./sync.js";
import {startUpdates} from "./update.js";
import {startPhotos} from "./photos.js";
import {startWall} from "./wallpaper.js";
import {colorBooks} from "./spines.js";
import {ShelfScreen} from "./screens/shelf.js";
import {SeriesScreen} from "./screens/series.js";
import {OneScreen, refreshSeries} from "./screens/one.js";
import {AddScreen} from "./screens/add.js";
import {ShopScreen} from "./screens/shop.js";
import {ValueScreen} from "./screens/value.js";
import {PickScreen} from "./screens/pick.js";
import {RoomsScreen} from "./screens/rooms.js";
import {SettingsScreen} from "./screens/settings.js";

const TABS = [["shelf", "Shelves"], ["series", "Series"], ["shop", "Shop"], ["value", "Value"], ["pick", "Pick"]];
const TAB_OF = {add: "series", rooms: "shelf", settings: ""};
const parse = () => { const [path, query] = location.hash.replace(/^#\/?/, "").split("?"), [page, a] = (path || "shelf").split("/").map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } }); return {page, a, q: new URLSearchParams(query || "")}; };
function useRoute() {
  const [r, setR] = useState(parse);
  useEffect(() => { const f = () => { arrived(); setR(parse()); try { sessionStorage.setItem("mgv.nav", "1"); } catch (e) { /* (off) */ } }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { const y = takeSpot(); if (y != null) returnTo(y); else pageTo(0); }, [r.page, r.page === "shop" ? "" : r.a]);
  return r;
}
function Screen({r}) {
  switch (r.page) {
    case "series": return r.a ? html`<${OneScreen} key=${r.a} id=${r.a}/>` : html`<${SeriesScreen}/>`;
    case "add": return html`<${AddScreen} key=${r.a} tab=${r.a} q=${r.q.get("q")}/>`;
    case "shop": return html`<${ShopScreen} tab=${r.a}/>`;
    case "value": return html`<${ValueScreen}/>`;
    case "pick": return html`<${PickScreen}/>`;
    case "rooms": return html`<${RoomsScreen}/>`;
    case "settings": return html`<${SettingsScreen}/>`;
    default: return html`<${ShelfScreen}/>`;
  }
}
// (a screen that can't be drawn says so, instead of leaving the one before it there as if nothing happened)
class Catch extends Component {
  componentDidCatch(e) { console.error(e); this.setState({e, at: this.props.at}); }
  render({children, at}, {e, at: on}) {
    return e && on === at ? html`<div class="page"><section><h2>This screen didn't open</h2><p>Your collection is safe. Try again, and if it keeps happening, send a picture of this message.</p><p class="soft">${String(e.message || e)}</p><div class="acts"><button type="button" class="btn main" onClick=${() => location.reload()}>Try again</button><a class="btn" href="#/shelf">Go to your shelves</a></div></section></div>` : children;
  }
}
function App() {
  const r = useRoute(), store = useDb(), tab = TAB_OF[r.page] ?? r.page;
  useEffect(() => { dress(); }, [store.settings.room, store.settings.ownRoom, store.loaded]);
  if (!store.loaded) return html`<div class="boot"></div>`;
  const shelf = !["series", "add", "shop", "value", "pick", "rooms", "settings"].includes(r.page);
  return html`<div class=${"frame" + (shelf ? " on-shelf" : "")}>
    <nav class="tabs" aria-label="Sections"><b class="brand">Manga Vault</b>${TABS.map(([k, t]) => html`<a href=${"#/" + k} aria-current=${tab === k ? "page" : null}><${Icon} name=${k}/>${t}</a>`)}<a class="gear" href="#/settings" aria-current=${r.page === "settings" ? "page" : null}><${Icon} name="gear"/>Settings</a></nav>
    <main class="shell" id="main"><${Catch} at=${r.page + "/" + (r.a || "")}><${Screen} r=${r}/></${Catch}></main></div>`;
}
// (series not looked at for a week: their lists checked again, a couple each time the app's opened, once it's quiet)
async function freshen() {
  if (navigator.onLine === false) return;
  for (const s of [...db.series].filter(x => Date.now() - (x.looked || 0) > 7 * 864e5).sort((a, b) => (a.looked || 0) - (b.looked || 0)).slice(0, 4)) { try { await refreshSeries(s); await new Promise(r => setTimeout(r, 4000)); } catch (e) { return; } }
  colorBooks();
}
// what's been put right since a series was added (ISBNs, editions) reaches it here, without opening it
function putRight() {
  const key = list => list.map(e => e.id + ":" + e.vols.map(v => v.n + "." + v.isbn).join()).join(), changed = [];
  for (const s of db.series) { const f = completed(s); if (!f) continue; const eds = mergeBooks(s, f); if (key(eds) !== key(s.eds)) changed.push(Object.assign({}, s, {eds})); }
  put("series", changed);
}

onSync(splitSequels);   // (from a device that hasn't got this version yet)
load().then(() => { splitSequels(); putRight(); startWall(); startPhotos(); setTimeout(colorBooks, 1500); setTimeout(freshen, 15000); return startSync(); });

import * as store from "./store.js";
import * as books from "./books.js";
import * as shelves from "./shelves.js";
import * as spines from "./spines.js";
import * as lookup from "./lookup.js";
import * as photos from "./photos.js";
import * as rooms from "./rooms.js";
import * as sync from "./sync.js";
import * as backup from "./backup.js";
import * as prices from "./prices.js";
import * as scan from "./scan.js";
import * as cutter from "./screens/cutter.js";
window.mgv = {store, books, shelves, spines, lookup, photos, rooms, sync, backup, prices, scan, cutter};
keepPageStill();
startUpdates();
trackSpots();
dress();
render(html`<${App}/>`, document.getElementById("app"));
render(html`<${Toasts}/>`, document.body.appendChild(document.createElement("div")));   // (over everything, open panels too)
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1")) navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(() => caches.open("mgv-rooms")).then(async c => { const r = rooms.theRoom(), t = rooms.timeNow(r); for (const u of [rooms.roomPic(r.id, t), rooms.roomLight(r.id, t)]) if (!await c.match(u)) await c.add(u); }).catch(() => {});   // (the room you're in, kept for when there's no connection)
