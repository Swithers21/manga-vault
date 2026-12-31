// Buying: what your sets are missing, what's coming out, your wish list, and finding something new.
import {html, useState, useEffect, useMemo, Icon, Cover, Seg, plural, ranges, money, fmtDate, toast, copyText, today, daysFrom, Empty} from "../ui.js";
import {db, useDb, put, remove} from "../store.js";
import {seriesState, seriesOf, edOf, volOf, missingText, volName, addVolumes, booksOf, isOut} from "../books.js";
import {browse, moreLike, searchSeries} from "../lookup.js";
import {linkTo, lotQuery, volumeQuery, wantList, myShops, SHOPS} from "../shops.js";
import {Tile, AddSheet} from "./add.js";
import {BuySheet} from "./one.js";
import {go} from "../nav.js";

const GENRES = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mystery", "Psychological", "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller"];
export function ShopScreen({tab}) {
  useDb();
  const [t, setT] = useState(tab || "gaps");
  return html`<div class="page wide"><header class="page-head"><h1>Shop</h1></header>
    <${Seg} label="Shop" options=${[["gaps", "Missing volumes"], ["soon", "Coming out"], ["wish", "Wish list"], ["find", "Find manga"]]} value=${t} onPick=${k => { setT(k); go("shop/" + k, true); }}/>
    ${t === "gaps" ? html`<${Gaps}/>` : t === "soon" ? html`<${Soon}/>` : t === "wish" ? html`<${Wish}/>` : html`<${Find}/>`}</div>`;
}
function Gaps() {
  const [buy, setBuy] = useState(null), [by, setBy] = useState("near");
  const list = db.series.flatMap(s => { const st = seriesState(s); return st.books ? st.eds.filter(x => x.missing.length && x.have.length).map(x => ({s, e: x.e, missing: x.missing, have: x.have.length, cost: x.missing.reduce((t, v) => t + (v.price || x.e.price || 0), 0)})) : []; }).sort({near: (a, b) => a.missing.length - b.missing.length || a.s.title.localeCompare(b.s.title), cheap: (a, b) => a.cost - b.cost, title: (a, b) => a.s.title.localeCompare(b.s.title), many: (a, b) => b.missing.length - a.missing.length}[by]);
  if (!list.length) return html`<${Empty} title=${db.books.length ? "Nothing missing" : "Your gaps will show up here"}><p>${db.books.length ? "Every set you're collecting is up to date." : "Add the volumes you have, and this lists the ones you still need."}</p><a class="btn main" href=${db.books.length ? "#/shop/find" : "#/add/list"}>${db.books.length ? "Find something new" : "Add your manga"}</a></${Empty}>`;
  const n = list.reduce((t, x) => t + x.missing.length, 0), cost = list.reduce((t, x) => t + x.cost, 0);
  return html`<div class="stack"><p class="lead">${plural(n, "volume")} to finish ${plural(list.length, "set")}, about ${money(cost)} at cover price.</p>
    <div class="tools"><${Seg} small label="Order" options=${[["near", "Closest to complete"], ["cheap", "Least to spend"], ["title", "Title"], ["many", "Most missing"]]} value=${by} onPick=${setBy}/><button type="button" class="btn" onClick=${() => copyText(wantList(list), "Copied your whole want list")}><${Icon} name="copy"/>Copy it all</button></div>
    <ul class="rows gaps">${list.map(x => html`<li key=${x.s.id + x.e.id}><div class="gap"><a href=${"#/series/" + x.s.id}><${Cover} s=${x.s} ed=${x.e} v=${x.missing[0]} w=${120}/></a><span class="row-t"><b>${x.s.title}</b>${x.e.id === "std" ? null : html`<small>${x.e.name}</small>`}<span class="need-list">${missingText(x)}</span><small>Have ${x.have}, need ${x.missing.length}. About ${money(x.cost)} new.</small></span>
      <span class="gap-b"><button type="button" class="btn main" onClick=${() => setBuy(x)}>Buy</button><a class="btn" target="_blank" rel="noopener" href=${x.missing.length > 1 ? linkTo("ebay", lotQuery(x.s, x.e)) : linkTo("ebay", volumeQuery(x.s, x.e, x.missing[0]))}>${x.missing.length > 1 ? "eBay lots" : "eBay"}</a></span></div></li>`)}</ul>
    ${buy ? html`<${BuySheet} s=${buy.s} e=${buy.e} list=${seriesState(buy.s).eds.filter(z => z.e.id === buy.e.id).flatMap(z => z.missing)} onClose=${() => setBuy(null)}/>` : null}</div>`;
}
function Soon() {
  const [buy, setBuy] = useState(null), t = today(), late = daysFrom(-45);
  const all = db.series.flatMap(s => s.eds.filter(e => seriesState(s).eds.some(x => x.e.id === e.id) || !booksOf(s.id).length).flatMap(e => e.vols.filter(v => v.date && v.date.length === 10 && v.date >= late).map(v => ({s, e, v, got: db.books.some(b => b.sid === s.id && b.ed === e.id && b.n === v.n)})))).sort((a, b) => a.v.date.localeCompare(b.v.date));
  const next = all.filter(x => x.v.date > t), just = all.filter(x => x.v.date <= t && !x.got).reverse(), months = [...new Set(next.map(x => x.v.date.slice(0, 7)))];
  const Row = x => html`<li key=${x.s.id + x.e.id + x.v.n}><button type="button" class="soon-r" onClick=${() => setBuy(x)}><${Cover} s=${x.s} ed=${x.e} v=${x.v} w=${80}/><span class="row-t"><b>${x.s.title}</b><small>${x.e.id === "std" ? "" : x.e.name + ", "}${volName(x.e, x.v).toLowerCase()}</small></span><span class="date"><b>${+x.v.date.slice(8)}</b>${new Date(x.v.date + "T12:00").toLocaleDateString("en-US", {month: "short"})}</span></button></li>`;
  if (!next.length && !just.length) return html`<${Empty} title="No dates yet"><p>When a series you collect has a new volume announced in English, its date shows up here. Lists are checked again every week.</p></${Empty}>`;
  return html`<div class="stack">${just.length ? html`<h2>Just out, and you don't have it</h2><ul class="rows">${just.map(Row)}</ul>` : null}${months.map(m => html`<h2>${new Date(m + "-15T12:00").toLocaleDateString("en-US", {month: "long", year: "numeric"})}</h2><ul class="rows">${next.filter(x => x.v.date.startsWith(m)).map(Row)}</ul>`)}${buy ? html`<${BuySheet} s=${buy.s} e=${buy.e} list=${[buy.v]} onClose=${() => setBuy(null)}/>` : null}</div>`;
}
function Wish() {
  const [buy, setBuy] = useState(null), list = db.wants.map(w => { const s = seriesOf(w.sid), e = edOf(s, w.ed); return {w, s, e, v: volOf(e, w.n) || {n: w.n}}; }).filter(x => x.e).sort((a, b) => a.s.title.localeCompare(b.s.title) || a.w.n - b.w.n), follow = db.series.filter(s => !booksOf(s.id).length);
  if (!list.length && !follow.length) return html`<${Empty} title="Nothing on your wish list"><p>Tap the heart on a volume you don't have, or follow a series you'd like to start.</p><a class="btn main" href="#/shop/find">Find manga</a></${Empty}>`;
  return html`<div class="stack">${list.length ? html`<ul class="rows">${list.map(x => html`<li key=${x.w.id}><div class="gap"><${Cover} s=${x.s} ed=${x.e} v=${x.v} w=${80}/><span class="row-t"><b>${x.s.title}</b><small>${x.e.id === "std" ? "" : x.e.name + ", "}${volName(x.e, x.v).toLowerCase()}</small><label class="mini">Pay up to <input inputmode="decimal" placeholder=${money(x.v.price || x.e.price)} value=${x.w.target ?? ""} onChange=${ev => { const n = parseFloat(ev.target.value.replace(/[^\d.]/g, "")); put("wants", Object.assign({}, x.w, {target: isFinite(n) ? n : null})); }}/></label></span>
      <span class="gap-b"><button type="button" class="btn main" onClick=${() => setBuy(x)}>Buy</button><button type="button" class="btn" onClick=${() => { const undo = addVolumes(x.s, x.e.id, [x.w.n]); toast("On your shelf", undo); }}>Got it</button><button type="button" class="round" aria-label="Take off the wish list" onClick=${() => toast("Off your wish list", remove("wants", x.w.id))}><${Icon} name="close"/></button></span></div></li>`)}</ul>` : null}
    ${follow.length ? html`<h2>Series you're following</h2><div class="tiles">${follow.map(s => html`<a class="tile" href=${"#/series/" + s.id}><${Cover} s=${s} w=${200}/><b class="tile-t">${s.title}</b><small>${plural((s.eds[0] || {vols: []}).vols.length, "volume")}</small></a>`)}</div>` : null}
    ${buy ? html`<${BuySheet} s=${buy.s} e=${buy.e} list=${[buy.v]} onClose=${() => setBuy(null)}/>` : null}</div>`;
}
const seen = new Map();
function Find() {
  const has = db.series.filter(s => s.al && booksOf(s.id).length), [by, setBy] = useState(has.length > 2 ? "like" : "TRENDING_DESC"), [genre, setGenre] = useState(""), [kind, setKind] = useState("manga"), [page, setPage] = useState(1), [res, setRes] = useState(null), [err, setErr] = useState(""), [pick, setPick] = useState(null), [q, setQ] = useState("");
  useEffect(() => {
    let on = true;
    const key = [by, genre, kind, page, q].join("|"), join = r => on && setRes(o => page > 1 && o ? [...o, ...r.filter(x => !o.some(y => y.al === x.al))] : r);
    setErr("");
    if (seen.has(key)) { join(seen.get(key)); return; }
    if (page === 1) setRes(null);
    const k = setTimeout(() => (q.trim().length > 1 ? searchSeries(q, {page, kind}) : by === "like" ? moreLike([...has].sort((a, b) => (b.stars || 0) - (a.stars || 0) || booksOf(b.id).length - booksOf(a.id).length).map(s => s.al)) : by === "ended" ? browse({sort: "POPULARITY_DESC", status: "FINISHED", genre, kind, page}) : browse({sort: by, genre, kind, page})).then(r => { seen.set(key, r); join(r); }, e => on && (setRes(r => r || []), setErr(e.status === 429 ? "Too many lookups at once. Give it a minute, then try again." : "The series list can't be reached right now."))), q ? 380 : 0);
    return () => { on = false; clearTimeout(k); };
  }, [by, genre, kind, page, q]);
  const to = f => v => { setPage(1); f(v); };
  return html`<div class="stack"><div class="searchbox find-all"><${Icon} name="search"/><input type="search" placeholder="Search every manga and light novel" aria-label="Search every manga" value=${q} onInput=${e => to(setQ)(e.target.value)}/></div>
    ${q.trim().length > 1 ? null : html`<div class="tools"><${Seg} small label="List" options=${[...(has.length > 2 ? [["like", "Because of what you own"]] : []), ["TRENDING_DESC", "Popular now"], ["POPULARITY_DESC", "All-time favorites"], ["SCORE_DESC", "Highest rated"], ["ended", "Finished series"]]} value=${by} onPick=${to(setBy)}/>
      ${by === "like" ? null : html`<${Seg} small label="Kind" options=${[["manga", "Manga"], ["novel", "Light novels"]]} value=${kind} onPick=${to(setKind)}/><label class="pickbox"><select aria-label="Genre" value=${genre} onChange=${e => to(setGenre)(e.target.value)}><option value="">Any genre</option>${GENRES.map(g => html`<option>${g}</option>`)}</select></label>`}</div>`}
    ${err ? html`<p class="soft" role="status">${err}</p>` : null}
    ${res ? html`<div class="tiles">${res.map(r => html`<${Tile} key=${r.al} r=${r} note=${r.because ? "Like " + r.because : null} onPick=${setPick}/>`)}</div>${by !== "like" && res.length >= 20 || q ? html`<button type="button" class="btn more" onClick=${() => setPage(page + 1)}>Show more</button>` : null}` : err ? null : html`<p class="soft" role="status">Looking…</p>`}
    ${pick ? html`<${AddSheet} r=${pick} onClose=${() => setPick(null)}/>` : null}</div>`;
}
