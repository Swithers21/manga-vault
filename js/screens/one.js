// One series: each edition's volumes, the ones you have and the ones you need, where to buy them, and what else there is
// in the same story: side stories, spin-offs and light novels.
import {html, useState, useEffect, Icon, Cover, Seg, Sheet, Switch, plural, ranges, readRanges, money, moneyBig, fmtDate, toast, copyText, Empty} from "../ui.js";
import {db, useDb, put, remove, setSetting} from "../store.js";
import {seriesOf, edState, seriesState, collecting, bookId, owned, booksOf, addVolumes, setSeries, dropBook, mergeBooks, keepInfo, READING, KINDS, volName, volTitle, missingText, isOut, totalOf, volOf} from "../books.js";
import {findBooks, seriesInfo, completed, picture} from "../lookup.js";
import {LAYOUTS, FONTS, lookOf, specOf, Spine} from "../spines.js";
import {thickOf} from "../shelves.js";
import {knownSize} from "../known.js";
import {myShops, SHOPS, linkTo, volumeQuery, lotQuery, setQuery, compareLink} from "../shops.js";
import {back, go} from "../nav.js";
import {BookSheet} from "./book.js";
import {Cutter} from "./cutter.js";
import {AddSheet, KIND_WORD, blankEdition} from "./add.js";
import {Obi} from "./series.js";

let fresh = null;
// the lists looked at again: new volumes, dates and covers (yours stays as you've set it)
export async function refreshSeries(s) {
  const info = s.al ? await seriesInfo(s.al, s.part) : null, f = await findBooks(info || s), now = seriesOf(s.id);
  if (!now) return 0;
  const count = x => x.eds.reduce((t, e) => t + e.vols.length, 0), next = Object.assign({}, now, info ? keepInfo(info) : {}, {eds: mergeBooks(now, f), looked: Date.now()}), more = count(next) - count(now);
  put("series", next);
  return more;
}
export function OneScreen({id}) {
  useDb();
  const s = seriesOf(id), [ed, setEd] = useState(null), [open, setOpen] = useState(null), [sheet, setSheet] = useState(null), [pick, setPick] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { if (s && s.al && Date.now() - (s.looked || 0) > 7 * 864e5 && fresh !== id && navigator.onLine !== false) { fresh = id; refreshSeries(s).catch(() => {}); } }, [id]);
  useEffect(() => {
    const now = seriesOf(id), f = now && completed(now);
    if (!f) return;
    const eds = mergeBooks(now, f), key = list => list.map(e => e.id + ":" + e.vols.map(v => v.n + "." + v.isbn).join()).join();
    if (key(eds) !== key(now.eds)) put("series", Object.assign({}, now, {eds}));
  }, [id]);
  if (!s) return html`<div class="page"><${Empty} title="That series isn't here"><a class="btn" href="#/series">All your series</a></${Empty}></div>`;
  const st = seriesState(s), have = booksOf(id), first = (st.eds.sort((a, b) => b.have.length - a.have.length)[0] || {e: s.eds[0]}).e, e = s.eds.find(x => x.id === ed) || first, x = edState(s, e), own = owned();
  const tap = v => { const k = bookId(id, e.id, v.n); if (own.has(k)) setOpen(k); else if (isOut(v)) { const undo = addVolumes(s, e.id, [v.n]); toast(volName(e, v) + " is on your shelf", undo); } else setSheet({buy: v}); };
  const wish = v => { const k = bookId(id, e.id, v.n); if (db.wants.some(w => w.id === k)) remove("wants", k); else put("wants", {id: k, sid: id, ed: e.id, n: v.n, target: null, note: "", added: new Date().toISOString()}); };
  const shops = myShops(), next = x.missing[0];
  return html`<div class="page wide one" style=${"--c1:" + (s.color || "var(--accent)")}>
    ${s.banner ? html`<div class="banner" style=${"background-image:url(" + s.banner + ")"}></div>` : null}
    <header class="page-head"><button type="button" class="round" aria-label="Back" onClick=${() => back("series")}><${Icon} name="back"/></button><span class="grow"></span><button type="button" class="round" aria-label="More for this series" onClick=${() => setSheet("more")}><${Icon} name="more"/></button></header>
    <div class="one-top"><${Cover} s=${s} w=${420}><${Obi} st=${st}/></${Cover}><div>
      <h1>${s.title}</h1><p class="soft">${[s.author, s.year, (s.genres || []).slice(0, 3).join(", ")].filter(Boolean).join(". ")}</p>
      <div class="starbox" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map(n => html`<button type="button" aria-label=${plural(n, "star")} aria-pressed=${(s.stars || 0) >= n} onClick=${() => setSeries(s, {stars: s.stars === n ? 0 : n})}><${Icon} name="star"/></button>`)}</div>
      <${Seg} small label="Reading" options=${READING} value=${s.reading || ""} onPick=${reading => setSeries(s, {reading})}/>
      ${have.length ? html`<p class="lead">${plural(st.copies, "book")} worth ${moneyBig(st.worth)}</p>` : null}</div></div>
    ${s.eds.length > 1 ? html`<div class="eds">${s.eds.map(z => { const zs = edState(s, z); return html`<button type="button" aria-pressed=${z === e} onClick=${() => setEd(z.id)}><b>${z.name}</b><small>${zs.have.length ? zs.have.length + " of " + zs.total : plural(z.vols.length, z.kind === "box" ? "set" : "volume")}</small></button>`; })}</div>` : null}
    <section class="needs">
      ${x.have.length && !x.missing.length ? html`<h2>${x.coming.length || st.ongoing ? "You're up to date" : "Set complete"}</h2>` : x.missing.length ? html`<h2>${x.have.length ? "You need " + plural(x.missing.length, "volume") : plural(x.missing.length, "volume") + " in all"}</h2><p class="need-list">${missingText(x)}</p>
        <div class="acts">${next ? html`<button type="button" class="btn main" onClick=${() => setSheet("buy")}><${Icon} name="shop"/>Buy what's missing</button>` : null}<button type="button" class="btn" onClick=${() => copyText(s.title + (e.id === "std" ? "" : " (" + e.name + ")") + ": " + missingText(x), "Copied the list")}><${Icon} name="copy"/>Copy the list</button><button type="button" class="btn" onClick=${() => setSheet("add")}><${Icon} name="plus"/>I have some of these</button></div>` : html`<h2>No volumes listed yet</h2><button type="button" class="btn main" onClick=${() => setSheet("add")}>Type the volumes you have</button>`}
      ${x.coming.length ? html`<p class="soft">Next out: ${x.coming.slice(0, 3).map(v => volName(e, v).toLowerCase() + ", " + fmtDate(v.date)).join("; ")}</p>` : null}</section>
    <div class="vols">${e.vols.map(v => { const k = bookId(id, e.id, v.n), b = own.get(k), out = isOut(v), w = db.wants.some(y => y.id === k); return html`<div class=${"vol" + (b ? " has" : "") + (out ? "" : " soon")} key=${k}><button type="button" class="vol-b" onClick=${() => tap(v)} aria-label=${volName(e, v) + (b ? ", on your shelf" : out ? ", missing: tap to add" : ", not out yet")}><${Cover} s=${s} ed=${e} v=${v} bid=${k} w=${170} ghost=${!b}>${b && b.qty > 1 ? html`<span class="qty">×${b.qty}</span>` : null}${b ? null : html`<span class="plus">${out ? html`<${Icon} name="plus"/>` : fmtDate(v.date)}</span>`}</${Cover}><b>${e.kind === "box" ? v.sub || "Box set " + v.n : v.n}</b>${v.sub && e.kind !== "box" ? html`<small>${v.sub}</small>` : b && b.print ? html`<small>${{original: "Original", first: "First", reprint: "Reprint", import: "Import"}[b.print]}</small>` : v.from ? html`<small>${v.from}–${v.to}</small>` : null}</button>
      ${b ? null : html`<button type="button" class="wish" aria-pressed=${w} aria-label=${"Wish list: " + volName(e, v)} onClick=${() => wish(v)}><${Icon} name="heart"/></button>`}</div>`; })}</div>
    ${s.about ? html`<section><h2>The story</h2><p class="about">${s.about}</p></section>` : null}
    ${(s.related || []).length ? html`<section><h2>In the same story</h2><div class="tiles small">${s.related.map(r => { const mine = db.series.find(y => y.al === r.al && (y.part || "") === (r.part || "")), ms = mine && seriesState(mine); return html`<button type="button" class="tile" key=${r.al + (r.part || "") + r.how} onClick=${() => mine ? go("series/" + mine.id) : setPick(r)}><${Cover} s=${{title: r.title, thumb: r.thumb, cover: r.thumb, color: r.color, eds: []}} w=${170}>${ms ? html`<${Obi} st=${ms}/>` : null}</${Cover}><b class="tile-t">${r.title}</b><small>${r.how}</small></button>`; })}</div></section>` : null}
    ${open ? html`<${BookSheet} id=${open} onClose=${() => setOpen(null)} onOpen=${setOpen}/>` : null}
    ${pick ? html`<${AddSheet} r=${pick} onClose=${() => setPick(null)}/>` : null}
    ${sheet === "buy" || sheet && sheet.buy ? html`<${BuySheet} s=${s} e=${e} list=${sheet.buy ? [sheet.buy] : x.missing} onClose=${() => setSheet(null)}/>` : null}
    ${sheet === "add" ? html`<${Have} s=${s} e=${e} onClose=${() => setSheet(null)}/>` : null}
    ${sheet === "spines" ? html`<${SpineSheet} s=${s} e=${e} onClose=${() => setSheet(null)}/>` : null}
    ${sheet === "cut" ? html`<${Cutter} s=${s} e=${e} onClose=${() => setSheet(null)}/>` : null}
    ${sheet === "edit" ? html`<${EditEdition} s=${s} e=${e} onClose=${() => setSheet(null)} onEd=${setEd}/>` : null}
    ${sheet === "more" ? html`<${Sheet} title=${s.title} onClose=${() => setSheet(null)}><div class="menu-list">
      <button type="button" onClick=${() => setSheet("cut")}><${Icon} name="camera"/><span>Real spines from a photo<small>${e.name}</small></span></button>
      <button type="button" onClick=${() => setSheet("spines")}><${Icon} name="palette"/><span>How its spines are drawn<small>Layout, lettering and color</small></span></button>
      <button type="button" onClick=${() => setSheet("edit")}><${Icon} name="book"/><span>Edit this edition, or add one<small>Volumes, size, cover price</small></span></button>
      <button type="button" disabled=${busy} onClick=${async () => { setBusy(true); try { const n = await refreshSeries(s); toast(n > 0 ? plural(n, "new volume") + " listed" : "Everything's up to date"); setSheet(null); } catch (err) { toast("The book lists can't be reached right now."); } setBusy(false); }}><${Icon} name="search"/><span>${busy ? "Checking…" : "Check for new volumes"}<small>Checked ${s.looked ? fmtDate(new Date(s.looked).toISOString()) : "never"}</small></span></button>
      ${have.length ? html`<${Switch} on=${collecting(s, e)} onChange=${on => setSeries(s, {goal: Object.assign({}, s.goal, {[e.id]: on})})}>I'm collecting this edition (${e.name})</${Switch}><${Switch} on=${s.side} onChange=${side => setSeries(s, {side})}>It's a side story</${Switch}>` : null}
      ${x.have.length ? html`<button type="button" onClick=${() => { const ks = x.have.map(v => bookId(id, e.id, v.n)).filter(k => !own.get(k).read), undo = put("books", ks.map(k => Object.assign({}, own.get(k), {read: true}))); toast(ks.length ? "Marked as read" : "Already read", ks.length ? undo : null); }}><${Icon} name="check"/><span>Mark all of these as read</span></button>` : null}
      <button type="button" class="danger" onClick=${() => { const b = remove("books", have.map(y => y.id)), z = remove("series", id); go("series"); toast(s.title + " removed" + (have.length ? " with its " + plural(have.length, "book") : ""), () => { z(); b(); }); }}><${Icon} name="trash"/><span>Remove this series<small>${have.length ? "Takes its " + plural(have.length, "book") + " off your shelves" : ""}</small></span></button></div></${Sheet}>` : null}
  </div>`;
}
// Buying: pick a shop once, then every button goes there
export function BuySheet({s, e, list, onClose}) {
  const shops = myShops(), many = list.length > 1, withIsbn = list.some(v => v.isbn), [at, setAt] = useState(shops.includes(db.settings.shopAt) || db.settings.shopAt === "compare" && withIsbn ? db.settings.shopAt : shops[0] || "amazon");
  const pick = k => { setAt(k); setSetting("shopAt", k); }, lots = at === "ebay" || at === "mercari", name = at === "compare" ? "BookFinder" : SHOPS[at][0], got = v => { const undo = addVolumes(s, e.id, [v.n]); toast(volName(e, v) + " is on your shelf", undo); if (!many) onClose(); };
  const to = v => at === "compare" ? v.isbn ? compareLink(v.isbn) : null : linkTo(at, volumeQuery(s, e, v));
  const Line = v => html`<li key=${v.n}><${Cover} s=${s} ed=${e} v=${v} w=${120}/><span class="row-t"><b>${volTitle(e, v)}</b><small>About ${money(v.price || e.price)} new${v.date && !isOut(v) ? ". Out " + fmtDate(v.date) : ""}</small></span><button type="button" class="btn quiet" onClick=${() => got(v)}>Got it</button>${to(v) ? html`<a class="btn main" target="_blank" rel="noopener" href=${to(v)} aria-label=${"Find " + volName(e, v) + " on " + name}>Find<${Icon} name="link"/></a>` : html`<span class="btn main" aria-disabled="true" style="opacity:.4">Find</span>`}</li>`;
  return html`<${Sheet} title=${s.title} onClose=${onClose}><p class="buy-need">${many ? html`You need <b>${ranges(list.map(v => v.n))}</b> (${plural(list.length, "volume")})` : html`<b>${volTitle(e, list[0])}</b>${e.id === "std" ? "" : ", " + e.name}`}</p>
    <div class="buy-at"><h3>Where to look</h3><div class="chips" role="group" aria-label="Shop">${shops.map(k => html`<button type="button" aria-pressed=${k === at} onClick=${() => pick(k)}>${SHOPS[k][0]}</button>`)}${withIsbn ? html`<button type="button" aria-pressed=${at === "compare"} onClick=${() => pick("compare")}>Compare prices</button>` : null}</div></div>
    ${many && e.kind !== "box" && at !== "compare" ? html`<div class="buy-lot"><h3>${lots ? "Several at once" : "The whole series"}</h3><a class="btn main" target="_blank" rel="noopener" href=${linkTo(at, lots ? lotQuery(s, e) : setQuery(s, e))}>${lots ? "See lots on " + name : "See it all on " + name}<${Icon} name="link"/></a>${lots ? html`<p class="soft">A lot is a bundle of used volumes, often the cheapest way to fill a long gap.</p>` : null}</div>` : null}
    <div class="buy-one">${many ? html`<h3>One at a time</h3>` : null}<ul class="plain buy">${list.map(Line)}</ul></div>
    <p class="soft">Buttons open the search on ${name}. Tap “Got it” once a volume is yours. Choose your shops in <a href="#/settings">Settings</a>.</p></${Sheet}>`;
}
function Have({s, e, onClose}) {
  const [text, setText] = useState(""), ns = readRanges(text).filter(n => !owned().has(bookId(s.id, e.id, n)));
  return html`<${Sheet} title="Which do you have?" onClose=${onClose} foot=${html`<button type="button" class="btn main wide" disabled=${!ns.length} onClick=${() => { const undo = addVolumes(s, e.id, ns); toast(plural(ns.length, "volume") + " on your shelf", undo); onClose(); }}>Add ${plural(ns.length, "volume")}</button>`}><label class="field"><span>${e.name}</span><input autofocus value=${text} placeholder="1-10, 12" onInput=${x => setText(x.target.value)}/></label></${Sheet}>`;
}
// how a series' spines are drawn, tried on its own books
function SpineSheet({s, e, onClose}) {
  const look = lookOf(s, e), set = more => { const now = seriesOf(s.id); setSeries(now, {look: Object.assign({}, now.look, {[e.id]: Object.assign({}, (now.look || {})[e.id], more)})}); }, bs = booksOf(s.id).filter(b => b.ed === e.id).sort((a, b) => a.n - b.n).slice(0, 12);
  return html`<${Sheet} title="Its spines" onClose=${onClose} side>
    <div class="try" style="--cm:9px">${bs.map(b => html`<${Spine} key=${b.id} id=${b.id}/>`)}${!bs.length ? html`<p class="soft">Add a volume to see them.</p>` : null}</div>
    <div class="field"><span>Layout</span><${Seg} small label="Layout" options=${Object.entries(LAYOUTS)} value=${look.layout} onPick=${layout => set({layout})}/></div>
    <div class="field"><span>Lettering</span><div class="fonts">${Object.entries(FONTS).map(([k, f]) => html`<button type="button" aria-pressed=${look.font === k} style=${"font-family:'" + f[0] + "'"} onClick=${() => set({font: k})}>${f[1]}</button>`)}</div></div>
    <div class="field"><span>Color</span><span class="join"><input type="color" value=${look.color || s.color || "#5b6472"} onChange=${x => set({color: x.target.value})}/><button type="button" class="btn" disabled=${!look.color} onClick=${() => set({color: ""})}>From each cover</button></span></div></${Sheet}>`;
}
function EditEdition({s, e, onClose, onEd}) {
  const z0 = e.own ? null : knownSize(s.kind, s.title, e.id), n = e.vols.length ? e.vols[e.vols.length - 1].n : 0, [f, setF] = useState({name: e.name, count: String(n), h: (z0 || e).h, d: (z0 || e).d, t: thickOf(e), price: e.price, kind: e.kind}), [skip, setSkip] = useState(ranges(e.vols.filter(v => v.skip).map(v => v.n)));
  const F = (k, label, more) => html`<label class="field"><span>${label}</span><input value=${f[k]} inputmode=${k === "name" ? "text" : "decimal"} onInput=${x => setF(Object.assign({}, f, {[k]: x.target.value}))} ...${more || {}}/></label>`;
  const save = () => { const c = Math.max(0, Math.min(400, parseInt(f.count) || 0)), sk = new Set(readRanges(skip)), m = new Map(e.vols.map(v => [v.n, v])); for (let i = 1; i <= c; i++) if (!m.has(i)) m.set(i, {n: i, own: true}); const has = new Set(booksOf(s.id).filter(b => b.ed === e.id).map(b => b.n)), vols = [...m.values()].filter(v => v.n <= c || has.has(v.n)).sort((a, b) => a.n - b.n).map(v => { const o = Object.assign({}, v); if (o.t && parseFloat(f.h) > 0) o.t = Math.round(o.t * parseFloat(f.h) / e.h * 100) / 100; if (sk.has(v.n)) o.skip = true; else delete o.skip; return o; }), num = (x, d) => { const y = parseFloat(x); return y > 0 ? y : d; }; setSeries(s, {eds: s.eds.map(z => z.id === e.id ? Object.assign({}, z, {name: f.name.trim() || z.name, kind: f.kind, h: num(f.h, z.h), d: num(f.d, z.d), t: num(f.t, z.t), price: num(f.price, z.price), vols, own: true}) : z)}); toast("Saved"); onClose(); };
  const add = () => { const id = "own" + Date.now().toString(36), b = blankEdition(s.kind, id, "New edition"); setSeries(s, {eds: s.eds.concat(b)}); onEd(id); onClose(); toast("Added. Open “Edit this edition” to set its name and volumes."); };
  return html`<${Sheet} title="Edit this edition" onClose=${onClose} foot=${html`<button type="button" class="btn" onClick=${add}>Add another edition</button><button type="button" class="btn main wide" onClick=${save}>Save</button>`}>
    ${F("name", "Name")}<div class="field"><span>Kind of book</span><${Seg} small label="Kind" options=${Object.entries(KINDS).map(([k, x]) => [k, x.t])} value=${f.kind} onPick=${kind => setF(Object.assign({}, f, {kind}))}/></div>
    <div class="two">${F("count", "Volumes in all")}${F("price", "Cover price, $")}</div><div class="three">${F("h", "Height, cm")}${F("d", "Depth, cm")}${F("t", "Thickness, cm")}</div>
    <label class="field"><span>Volumes you don't need</span><input value=${skip} placeholder="None" onInput=${x => setSkip(x.target.value)}/></label>
    <p class="soft">Sizes start from what's usual for ${e.pub || "this kind of book"}. Measure one and the shelves will match yours exactly.</p></${Sheet}>`;
}
