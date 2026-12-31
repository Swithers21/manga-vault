// Every series you collect: how far along each set is, sorted and filtered how you like.
import {html, useState, useMemo, Icon, Cover, Seg, Sheet, plural, ranges, moneyBig, Empty} from "../ui.js";
import {db, useDb} from "../store.js";
import {seriesState, sortSeries, SORTS, kindsOf, isSide, KINDS, KIND_ORDER, booksOf, missingText, READING, PRINTS} from "../books.js";
import {plain} from "../lookup.js";

const KEEP = "mgv.seriesView", NONE = {sort: "title", view: "grid", kind: [], state: "", pub: "", genre: "", reading: "", stars: 0, print: "", dup: false, side: false};
const read = () => { try { return Object.assign({}, NONE, JSON.parse(localStorage.getItem(KEEP) || "{}")); } catch (e) { return {...NONE}; } };
const STATES = [["", "Any"], ["missing", "Missing volumes"], ["full", "Complete"], ["ongoing", "Still coming out"], ["ended", "Finished series"], ["wish", "Following, none yet"]];
export function SeriesScreen() {
  useDb();
  const [o, setO] = useState(read), [text, setText] = useState(""), [open, setOpen] = useState(false);
  const set = more => setO(p => { const n = Object.assign({}, p, more); try { localStorage.setItem(KEEP, JSON.stringify(n)); } catch (e) { /* (off) */ } return n; });
  const t = plain(text), list = sortSeries(db.series.filter(s => {
    const st = seriesState(s), ks = kindsOf(s), bs = booksOf(s.id);
    return (!t || [s.title, s.author, ...(s.names || [])].some(x => plain(x).includes(t))) && (!o.kind.length || o.kind.some(k => ks.includes(k))) && (!o.side || isSide(s)) && (!o.pub || s.eds.some(e => e.pub === o.pub && (!bs.length || bs.some(b => b.ed === e.id)))) && (!o.genre || (s.genres || []).includes(o.genre)) && (!o.reading || (s.reading || "") === (o.reading === "none" ? "" : o.reading)) && (s.stars || 0) >= o.stars && (!o.print || bs.some(b => b.print === o.print)) && (!o.dup || bs.some(b => b.qty > 1))
      && ({"": true, missing: st.missing > 0 && st.books > 0, full: st.full, ongoing: st.ongoing, ended: !st.ongoing, wish: !st.books})[o.state];
  }), o.sort);
  const count = [o.kind.length, o.state, o.pub, o.genre, o.reading, o.stars, o.print, o.dup, o.side].filter(Boolean).length, all = db.series.map(seriesState), full = all.filter(x => x.full).length, miss = all.reduce((n, x) => n + (x.books ? x.missing : 0), 0);
  const pubs = [...new Set(db.series.flatMap(s => s.eds.map(e => e.pub)).filter(Boolean))].sort(), genres = [...new Set(db.series.flatMap(s => s.genres || []))].sort(), kinds = KIND_ORDER.filter(k => db.series.some(s => kindsOf(s).includes(k)));
  return html`<div class="page wide">
    <header class="page-head"><h1>Series</h1><a class="round main" href="#/add" aria-label="Add manga"><${Icon} name="plus"/></a></header>
    ${db.series.length ? html`<p class="lead">${plural(db.series.length, "series", "series")}, ${full} complete${miss ? ", " + plural(miss, "volume") + " to go" : ""}.</p>
      <div class="tools"><div class="searchbox"><${Icon} name="search"/><input type="search" placeholder="Title or author" aria-label="Search your series" value=${text} onInput=${e => setText(e.target.value)}/></div>
        <label class="pickbox"><${Icon} name="sort"/><select aria-label="Sort by" value=${o.sort} onChange=${e => set({sort: e.target.value})}>${SORTS.map(([k, n]) => html`<option value=${k}>${n}</option>`)}</select></label>
        <button type="button" class="btn" onClick=${() => setOpen(true)}><${Icon} name="filter"/>Filter${count ? html`<b class="count">${count}</b>` : null}</button>
        <${Seg} small label="View" options=${[["grid", html`<${Icon} name="grid"/>`], ["list", html`<${Icon} name="list"/>`]]} value=${o.view} onPick=${view => set({view})}/></div>
      ${!list.length ? html`<${Empty} title="No series match"><button type="button" class="btn" onClick=${() => { set({...NONE, sort: o.sort, view: o.view}); setText(""); }}>Clear the filters</button></${Empty}>` : o.view === "grid" ? html`<div class="tiles">${list.map(s => html`<${Card} key=${s.id} s=${s}/>`)}</div>` : html`<ul class="rows">${list.map(s => html`<${Line} key=${s.id} s=${s}/>`)}</ul>`}` : html`<${Empty} title="No series yet"><p>Add the manga you have and each set's missing volumes show up here.</p><a class="btn main" href="#/add/list">Paste a list</a> <a class="btn" href="#/add">Search</a></${Empty}>`}
    ${open ? html`<${Sheet} title="Filter" side onClose=${() => setOpen(false)} foot=${html`<button type="button" class="btn" onClick=${() => set({...NONE, sort: o.sort, view: o.view})}>Clear</button><button type="button" class="btn main wide" onClick=${() => setOpen(false)}>Show ${plural(list.length, "series", "series")}</button>`}>
      <div class="field"><span>Kind</span><div class="chips">${kinds.map(k => html`<button type="button" aria-pressed=${o.kind.includes(k)} onClick=${() => set({kind: o.kind.includes(k) ? o.kind.filter(x => x !== k) : [...o.kind, k]})}>${KINDS[k].many}</button>`)}<button type="button" aria-pressed=${o.side} onClick=${() => set({side: !o.side})}>Side stories</button></div></div>
      <div class="field"><span>Your set</span><${Seg} small label="Your set" options=${STATES} value=${o.state} onPick=${state => set({state})}/></div>
      <div class="field"><span>Reading</span><${Seg} small label="Reading" options=${[["", "Any"], ["none", "Not started"], ...READING.slice(1)]} value=${o.reading} onPick=${reading => set({reading})}/></div>
      <div class="field"><span>Publisher</span><select value=${o.pub} onChange=${e => set({pub: e.target.value})}><option value="">Any</option>${pubs.map(p => html`<option>${p}</option>`)}</select></div>
      <div class="field"><span>Genre</span><select value=${o.genre} onChange=${e => set({genre: e.target.value})}><option value="">Any</option>${genres.map(p => html`<option>${p}</option>`)}</select></div>
      <div class="field"><span>Printing</span><${Seg} small label="Printing" options=${[["", "Any"], ...PRINTS]} value=${o.print} onPick=${print => set({print})}/></div>
      <div class="field"><span>Your rating</span><${Seg} small label="Rating" options=${[[0, "Any"], [3, "3 and up"], [4, "4 and up"], [5, "5"]]} value=${o.stars} onPick=${stars => set({stars})}/></div>
      <label class="check"><input type="checkbox" checked=${o.dup} onChange=${e => set({dup: e.target.checked})}/>Only sets with doubles</label></${Sheet}>` : null}
  </div>`;
}
// the band around a cover, like the paper one on a new volume: how much of the set you have
export const Obi = ({st}) => st.books ? html`<span class=${"obi" + (st.full ? " full" : "")} style=${"--p:" + (st.total ? st.have / st.total * 100 : 0) + "%"}><b>${st.have}</b> of ${st.total}</span>` : html`<span class="obi none">None yet</span>`;
const say = (s, st) => !st.books ? "Following" : st.full ? (st.ongoing ? "Up to date" : "Complete") : "Needs " + (st.eds.length === 1 ? missingText(st.eds[0]) : plural(st.missing, "volume"));
const Card = ({s}) => { const st = seriesState(s); return html`<a class="tile" href=${"#/series/" + s.id}><${Cover} s=${s} w=${200}><${Obi} st=${st}/></${Cover}><b class="tile-t">${s.title}</b><small>${say(s, st)}</small></a>`; };
const Line = ({s}) => { const st = seriesState(s); return html`<li><a href=${"#/series/" + s.id}><${Cover} s=${s} w=${80}/><span class="row-t"><b>${s.title}</b><small>${[s.author, kindsOf(s).map(k => KINDS[k].t.toLowerCase()).join(", ")].filter(Boolean).join(", ")}</small><small class=${st.full ? "" : "need"}>${say(s, st)}</small></span><span class="meter"><b>${st.have}</b>/${st.total}<i style=${"--p:" + (st.total ? st.have / st.total * 100 : 0) + "%"}></i></span><span class="row-v">${moneyBig(st.worth)}</span></a></li>`; };
