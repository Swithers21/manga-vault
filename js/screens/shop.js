// Buying: what your sets are missing, what's coming out, your wish list, and finding something new.
import {html, useState, useEffect, Icon, Cover, plural, money, moneyAbout, toast, copyText, today, daysFrom, Empty} from "../ui.js";
import {db, useDb, put, remove} from "../store.js";
import {seriesState, seriesOf, edOf, volOf, missingText, volWords, volTitle, addVolumes, booksOf} from "../books.js";
import {browse, moreLike, searchSeries} from "../lookup.js";
import {wantList} from "../shops.js";
import {Tile, AddSheet} from "./add.js";
import {BuySheet} from "./one.js";
import {go} from "../nav.js";

const GENRES = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mystery", "Psychological", "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller"];
const TABS = [["gaps", "Finish sets", "series"], ["soon", "Coming soon", "calendar"], ["wish", "Wish list", "heart"], ["find", "Discover", "search"]];
export function ShopScreen({tab}) {
  useDb();
  const t = TABS.some(x => x[0] === tab) ? tab : "gaps";
  return html`<div class="page wide shop"><header class="page-head"><h1>Shop</h1></header>
    <nav class="shop-tabs" aria-label="Shop">${TABS.map(([k, name, icon]) => html`<a href=${"#/shop/" + k} aria-current=${k === t ? "page" : null} onClick=${e => { e.preventDefault(); go("shop/" + k, true); }}><${Icon} name=${icon}/><span>${name}</span></a>`)}</nav>
    ${t === "gaps" ? html`<${Gaps}/>` : t === "soon" ? html`<${Soon}/>` : t === "wish" ? html`<${Wish}/>` : html`<${Find}/>`}</div>`;
}
// one series, one card: how far along it is, what it needs, and one button
function SetCard({x, onBuy}) {
  const all = x.have + x.missing.length;
  return html`<li class="set-card"><a class="set-top" href=${"#/series/" + x.s.id}><${Cover} s=${x.s} ed=${x.e} v=${x.missing[0]} w=${160}/><span class="set-t"><b>${x.s.title}</b>${x.e.id === "std" ? null : html`<small>${x.e.name}</small>`}
      <span class="meter" role="img" aria-label=${"You have " + x.have + " of " + all}><i style=${"width:" + Math.max(4, x.have / all * 100).toFixed(1) + "%"}></i></span><small>You have ${x.have} of ${all}</small><span class="set-need">Need <b>${missingText(x)}</b></span></span></a>
    <div class="set-foot"><span>${plural(x.missing.length, "volume")}<br/>about ${moneyAbout(x.cost)}</span><button type="button" class="btn main" onClick=${() => onBuy(x)}>Shop for ${x.missing.length === 1 ? "it" : "these"}</button></div></li>`;
}
const GROUPS = [["Almost finished", n => n <= 5], ["On the way", n => n > 5 && n <= 15], ["Long sets", n => n > 15]];
function Gaps() {
  const [buy, setBuy] = useState(null), [by, setBy] = useState("near");
  const list = db.series.flatMap(s => { const st = seriesState(s); return st.books ? st.eds.filter(x => x.missing.length && x.have.length).map(x => ({s, e: x.e, missing: x.missing, have: x.have.length, cost: x.missing.reduce((t, v) => t + (v.price || x.e.price || 0), 0)})) : []; }).sort({near: (a, b) => a.missing.length - b.missing.length || a.s.title.localeCompare(b.s.title), cheap: (a, b) => a.cost - b.cost, title: (a, b) => a.s.title.localeCompare(b.s.title), many: (a, b) => b.missing.length - a.missing.length}[by]);
  if (!list.length) return html`<${Empty} title=${db.books.length ? "Nothing missing" : "Your gaps will show up here"}><p>${db.books.length ? "Every set you're collecting is up to date." : "Add the volumes you have, and this lists the ones you still need."}</p><a class="btn main" href=${db.books.length ? "#/shop/find" : "#/add/list"}>${db.books.length ? "Discover something new" : "Add your manga"}</a></${Empty}>`;
  const n = list.reduce((t, x) => t + x.missing.length, 0), cost = list.reduce((t, x) => t + x.cost, 0);
  const groups = by === "near" ? GROUPS.map(([t, f]) => [t, list.filter(x => f(x.missing.length))]).filter(g => g[1].length) : [["", list]];
  return html`<div class="stack"><div class="shop-sum"><p><b>${plural(list.length, "set")} to finish</b><span>${plural(n, "volume")}, about ${moneyAbout(cost)} new</span></p>
      <label class="sorter"><span>Sort by</span><select value=${by} onChange=${e => setBy(e.target.value)}><option value="near">Closest to finished</option><option value="cheap">Lowest cost</option><option value="title">Title</option><option value="many">Most missing</option></select></label>
      <button type="button" class="btn" onClick=${() => copyText(wantList(list), "Copied everything you need")}><${Icon} name="copy"/>Copy the list</button></div>
    ${groups.map(([t, l]) => html`<section key=${t || "all"} class="shop-group">${t ? html`<h2>${t}<small>${plural(l.length, "set")}</small></h2>` : null}<ul class="set-grid">${l.map(x => html`<${SetCard} key=${x.s.id + x.e.id} x=${x} onBuy=${setBuy}/>`)}</ul></section>`)}
    ${buy ? html`<${BuySheet} s=${buy.s} e=${buy.e} list=${seriesState(buy.s).eds.filter(z => z.e.id === buy.e.id).flatMap(z => z.missing)} onClose=${() => setBuy(null)}/>` : null}</div>`;
}
const days = d => Math.round((new Date(d + "T12:00") - new Date(today() + "T12:00")) / 864e5);
const when = d => { const n = days(d); return n === 0 ? "today" : n === 1 ? "tomorrow" : n < 0 ? plural(-n, "day") + " ago" : n < 60 ? "in " + n + " days" : "in " + Math.round(n / 30.4) + " months"; };
function Soon() {
  const [buy, setBuy] = useState(null), t = today(), late = daysFrom(-45);
  const all = db.series.flatMap(s => s.eds.filter(e => seriesState(s).eds.some(x => x.e.id === e.id) || !booksOf(s.id).length).flatMap(e => e.vols.filter(v => v.date && v.date.length === 10 && v.date >= late).map(v => ({s, e, v, got: db.books.some(b => b.sid === s.id && b.ed === e.id && b.n === v.n)})))).sort((a, b) => a.v.date.localeCompare(b.v.date));
  const next = all.filter(x => x.v.date > t), just = all.filter(x => x.v.date <= t && !x.got).reverse();
  const Row = x => html`<li key=${x.s.id + x.e.id + x.v.n} class="soon-row"><${Cover} s=${x.s} ed=${x.e} v=${x.v} w=${120}/><span class="row-t"><b>${x.s.title}</b><span>${x.e.id === "std" ? volTitle(x.e, x.v) : x.e.name + ", " + volWords(x.e, x.v)}</span><span class="soon-when"><b>${new Date(x.v.date + "T12:00").toLocaleDateString("en-US", {weekday: "short", month: "short", day: "numeric", year: x.v.date.slice(0, 4) === t.slice(0, 4) ? undefined : "numeric"})}</b> ${when(x.v.date)}</span></span><button type="button" class="btn" onClick=${() => setBuy(x)}>${x.v.date > t ? "Pre-order" : "Shop"}</button></li>`;
  if (!next.length && !just.length) return html`<${Empty} title="No dates yet"><p>When a series you collect has a new volume announced in English, its date shows up here. Lists are checked again every week.</p></${Empty}>`;
  return html`<div class="stack">${just.length ? html`<section class="shop-group"><h2>Out now, and you don't have it</h2><ul class="soon-list">${just.map(Row)}</ul></section>` : null}${next.length ? html`<section class="shop-group"><h2>Coming soon<small>for series you collect</small></h2><ul class="soon-list">${next.map(Row)}</ul></section>` : null}${buy ? html`<${BuySheet} s=${buy.s} e=${buy.e} list=${[buy.v]} onClose=${() => setBuy(null)}/>` : null}</div>`;
}
function Wish() {
  const [buy, setBuy] = useState(null), list = db.wants.map(w => { const s = seriesOf(w.sid), e = edOf(s, w.ed); return {w, s, e, v: volOf(e, w.n) || {n: w.n}}; }).filter(x => x.e).sort((a, b) => a.s.title.localeCompare(b.s.title) || a.w.n - b.w.n), follow = db.series.filter(s => !booksOf(s.id).length);
  if (!list.length && !follow.length) return html`<${Empty} title="Nothing on your wish list"><p>Tap the heart on a volume you don't have, or follow a series you'd like to start.</p><a class="btn main" href="#/shop/find">Discover manga</a></${Empty}>`;
  return html`<div class="stack">${list.length ? html`<ul class="soon-list wishes">${list.map(x => html`<li key=${x.w.id} class="soon-row"><${Cover} s=${x.s} ed=${x.e} v=${x.v} w=${120}/><span class="row-t"><b>${x.s.title}</b><span>${x.e.id === "std" ? volTitle(x.e, x.v) : x.e.name + ", " + volWords(x.e, x.v)}</span><label class="mini">Pay up to <input inputmode="decimal" placeholder=${money(x.v.price || x.e.price)} value=${x.w.target ?? ""} onChange=${ev => { const n = parseFloat(ev.target.value.replace(/[^\d.]/g, "")); put("wants", Object.assign({}, x.w, {target: isFinite(n) ? n : null})); }}/></label></span>
      <span class="wish-b"><button type="button" class="btn main" onClick=${() => setBuy(x)}>Shop</button><button type="button" class="btn" onClick=${() => { const undo = addVolumes(x.s, x.e.id, [x.w.n]); toast("On your shelf", undo); }}>Got it</button><button type="button" class="btn quiet" onClick=${() => toast("Off your wish list", remove("wants", x.w.id))}>Remove</button></span></li>`)}</ul>` : null}
    ${follow.length ? html`<section class="shop-group"><h2>Series you're following</h2><div class="tiles">${follow.map(s => html`<a class="tile" href=${"#/series/" + s.id}><${Cover} s=${s} w=${200}/><b class="tile-t">${s.title}</b><small>${plural((s.eds[0] || {vols: []}).vols.length, "volume")}</small></a>`)}</div></section>` : null}
    ${buy ? html`<${BuySheet} s=${buy.s} e=${buy.e} list=${[buy.v]} onClose=${() => setBuy(null)}/>` : null}</div>`;
}
const seen = new Map();
function Find() {
  const has = db.series.filter(s => s.al && booksOf(s.id).length), [by, setBy] = useState(has.length > 2 ? "like" : "TRENDING_DESC"), [genre, setGenre] = useState(""), [kind, setKind] = useState("manga"), [page, setPage] = useState(1), [res, setRes] = useState(null), [err, setErr] = useState(""), [pick, setPick] = useState(null), [q, setQ] = useState("");
  useEffect(() => {
    let on = true;
    const key = [by, genre, kind, page, q].join("|"), join = r => on && setRes(o => page > 1 && o ? [...o, ...r.filter(x => !o.some(y => y.al === x.al && y.part === x.part))] : r);
    setErr("");
    if (seen.has(key)) { join(seen.get(key)); return; }
    if (page === 1) setRes(null);
    const k = setTimeout(() => (q.trim().length > 1 ? searchSeries(q, {page, kind}) : by === "like" ? moreLike([...has].sort((a, b) => (b.stars || 0) - (a.stars || 0) || booksOf(b.id).length - booksOf(a.id).length).map(s => s.al)) : by === "ended" ? browse({sort: "POPULARITY_DESC", status: "FINISHED", genre, kind, page}) : browse({sort: by, genre, kind, page})).then(r => { seen.set(key, r); join(r); }, e => on && (setRes(r => r || []), setErr(e.status === 429 ? "Too many lookups at once. Give it a minute, then try again." : "The series list can't be reached right now."))), q ? 380 : 0);
    return () => { on = false; clearTimeout(k); };
  }, [by, genre, kind, page, q]);
  const to = f => v => { setPage(1); f(v); };
  return html`<div class="stack"><div class="searchbox find-all"><${Icon} name="search"/><input type="search" placeholder="Search every manga and light novel" aria-label="Search every manga" value=${q} onInput=${e => to(setQ)(e.target.value)}/></div>
    ${q.trim().length > 1 ? null : html`<div class="finds"><div class="chips slide" role="group" aria-label="List">${[...(has.length > 2 ? [["like", "For you"]] : []), ["TRENDING_DESC", "Popular now"], ["POPULARITY_DESC", "All-time favorites"], ["SCORE_DESC", "Highest rated"], ["ended", "Finished series"]].map(([k, name]) => html`<button type="button" aria-pressed=${k === by} onClick=${() => to(setBy)(k)}>${name}</button>`)}</div>
      ${by === "like" ? html`<p class="soft">Picked from the series you own.</p>` : html`<div class="find-by"><select aria-label="Kind" value=${kind} onChange=${e => to(setKind)(e.target.value)}><option value="manga">Manga</option><option value="novel">Light novels</option></select><select aria-label="Genre" value=${genre} onChange=${e => to(setGenre)(e.target.value)}><option value="">Any genre</option>${GENRES.map(g => html`<option>${g}</option>`)}</select></div>`}</div>`}
    ${err ? html`<p class="soft" role="status">${err}</p>` : null}
    ${res ? html`<div class="tiles">${res.map(r => html`<${Tile} key=${r.al + (r.part || "")} r=${r} note=${r.because ? "Like " + r.because : null} onPick=${setPick}/>`)}</div>${by !== "like" && res.length >= 20 || q ? html`<button type="button" class="btn more" onClick=${() => setPage(page + 1)}>Show more</button>` : null}` : err ? null : html`<p class="soft" role="status">Looking…</p>`}
    ${pick ? html`<${AddSheet} r=${pick} onClose=${() => setPick(null)}/>` : null}</div>`;
}
