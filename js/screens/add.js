// Adding manga: search every series there is, paste a list of what you have, or scan the barcodes on the backs.
import {html, useState, useEffect, useRef, Icon, Sheet, Cover, Seg, plural, toast, ranges, readRanges, Empty} from "../ui.js";
import {db, useDb, put} from "../store.js";
import {searchSeries, seriesInfo, seriesInfos, asPart, findBooks, searchMany, completed, readList, plain, bookByIsbn, seriesFromTitle, okIsbn, isbn13, publisherOf, partName} from "../lookup.js";
import {seriesId, seriesOf, keepInfo, addVolumes, owned, bookId, edState, setSeries, mergeBooks, KINDS, volOf, PRINTS} from "../books.js";
import {sizeFor, thicknessFor, listPriceFor} from "../formats.js";
import {go, back} from "../nav.js";
import {colorBooks} from "../spines.js";
import {startScan} from "../scan.js";

export const KIND_WORD = {manga: "Manga", novel: "Light novel", oneshot: "One-shot"};
export const Tile = ({r, onPick, note}) => { const have = db.series.find(s => r.al ? s.al === r.al && (s.part || "") === (r.part || "") : s.title === r.title), n = have ? db.books.filter(b => b.sid === have.id).length : 0; return html`<button type="button" class="tile" onClick=${() => onPick(r)}><${Cover} s=${{title: r.title, cover: r.cover, thumb: r.thumb, color: r.color, eds: []}} w=${200}>${n ? html`<span class="obi"><b>${n}</b> on your shelf</span>` : null}</${Cover}><b class="tile-t">${r.title}</b><small>${note || [KIND_WORD[r.kind], r.year].filter(Boolean).join(", ")}</small></button>`; };

export function AddScreen({tab, q}) {
  useDb();
  const [t, setT] = useState(tab || "search"), [text, setText] = useState(tab === "list" ? "" : q || ""), [kind, setKind] = useState("all"), [res, setRes] = useState(null), [err, setErr] = useState(""), [pick, setPick] = useState(null), turn = useRef(0);
  useEffect(() => {
    const x = text.trim(), me = ++turn.current;
    if (t !== "search" || x.length < 2) { setRes(null); setErr(""); return; }
    const k = setTimeout(async () => {
      if (okIsbn(isbn13(x)) && /^[\d\s-]{10,}X?$/i.test(x)) { setErr("Looking up that ISBN…"); try { const b = await bookByIsbn(x); if (me === turn.current) { if (b) setText(seriesFromTitle(b.title)); else setErr("No book found with that ISBN."); } } catch (e) { if (me === turn.current) setErr("Couldn't look that up right now."); } return; }
      setErr("");
      try { const r = await searchSeries(x, {kind: kind === "all" ? null : kind}); if (me === turn.current) setRes(r); } catch (e) { if (me === turn.current) { setRes([]); setErr(e.status === 429 ? "Too many searches at once. Give it a minute, then try again." : "The series list can't be reached right now. Check your connection and try again."); } }
    }, 380);
    return () => clearTimeout(k);
  }, [text, kind, t]);
  return html`<div class="page">
    <header class="page-head"><button type="button" class="round" aria-label="Back" onClick=${() => back("shelf")}><${Icon} name="back"/></button><h1>Add manga</h1></header>
    <${Seg} label="How to add" options=${[["search", "Search"], ["list", "Paste a list"], ["scan", "Scan barcodes"]]} value=${t} onPick=${setT}/>
    ${t === "search" ? html`<div class="searchbox"><${Icon} name="search"/><input type="search" autofocus placeholder="Title or ISBN" aria-label="Title or ISBN" value=${text} onInput=${e => setText(e.target.value)}/></div>
      <${Seg} small label="Kind" options=${[["all", "Everything"], ["manga", "Manga"], ["novel", "Light novels"]]} value=${kind} onPick=${setKind}/>
      ${err ? html`<p class="soft" role="status">${err}</p>` : null}
      ${res ? html`<div class="tiles">${res.map(r => html`<${Tile} key=${r.al ? r.al + (r.part || "") : r.title} r=${r} onPick=${setPick}/>`)}</div>
        ${text.trim() ? html`<p class="soft">Not here? <button type="button" class="link" onClick=${() => setPick({al: null, title: text.trim(), names: [], kind: kind === "novel" ? "novel" : "manga"})}>Look for books called “${text.trim()}”</button></p>` : null}` : !text ? html`<p class="soft">Side stories, spin-offs and light novels have their own entries. Omnibuses and deluxe editions are inside each series.</p>` : null}` : null}
    ${t === "list" ? html`<${FromList} first=${tab === "list" ? q : ""}/>` : null}
    ${t === "scan" ? html`<${Scan}/>` : null}
    ${pick ? html`<${AddSheet} r=${pick} onClose=${() => setPick(null)}/>` : null}
  </div>`;
}

// a series' details and its books, looked up and kept. Returns the series as it's kept
export async function bringIn(r, info) {
  const id = r.al ? seriesId(r.al, r.part) : "x-" + plain(r.title).replace(/[^\p{L}\p{N}]+/gu, "-"), had = seriesOf(id);
  // (already kept: with any editions it has gained since)
  if (had && had.eds.length) { const f = completed(had); return f ? Object.assign({}, had, {eds: mergeBooks(had, f)}) : had; }
  const i = info || (r.al ? await seriesInfo(r.al, r.part) : {al: null, title: r.title, names: [], native: "", author: r.author || "", kind: r.kind || "manga", genres: [], related: []});
  const f = await findBooks(i);
  if (!r.al) { const v = (f.editions[0] || {vols: []}).vols.find(x => x.img); i.coverImg = v ? v.img : null; i.author = i.author || f.author; }
  const eds = f.editions.length ? f.editions : [blankEdition(i.kind)];
  return Object.assign(keepInfo(i), {id, eds, looked: Date.now(), added: new Date().toISOString(), none: !f.editions.length});
}
export const blankEdition = (kind, id = "std", name) => { const k = kind === "novel" ? "novel" : "single", z = sizeFor(k, "", id); return {id, name: name || (k === "novel" ? "Light novel" : "Volumes"), kind: k, pub: "", h: z.h, d: z.d, t: thicknessFor(k, null, id), price: listPriceFor(k, "", id), vols: [], own: true}; };

export function AddSheet({r, onClose}) {
  const [s, setS] = useState(null), [err, setErr] = useState(""), [ed, setEd] = useState(null), [text, setText] = useState(""), [print, setPrint] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { let on = true; bringIn(r).then(x => { if (!on) return; setS(x); setEd(x.eds[0].id); }, e => on && setErr(e.offline || e.status !== 429 ? "The book lists can't be reached right now. Try again in a moment." : "Too many lookups at once. Give it a minute, then try again.")); return () => { on = false; }; }, []);
  const e = s && s.eds.find(x => x.id === ed), st = e && edState(seriesOf(s.id) || s, e), ns = readRanges(text), fresh = s ? ns.filter(n => !owned().has(bookId(s.id, ed, n))) : [];
  const save = async want => {
    setBusy(true);
    const kept = seriesOf(s.id);
    if (!kept || s.eds.some(x => !kept.eds.some(y => y.id === x.id))) put("series", kept ? Object.assign({}, kept, {eds: s.eds}) : s);
    const now = seriesOf(s.id);
    if (want) { const l = (fresh.length ? fresh : st.missing.map(v => v.n)).map(n => ({id: bookId(s.id, ed, n), sid: s.id, ed, n, target: null, note: "", added: new Date().toISOString()})); if (l.length) put("wants", l); toast(l.length ? plural(l.length, "volume") + " on your wish list" : s.title + " is in your series"); }
    else { const undo = addVolumes(now, ed, fresh, print ? {print} : null); toast(plural(fresh.length, "volume") + " of " + s.title + " on your shelf", undo); }
    colorBooks();
    onClose(true);
  };
  return html`<${Sheet} title=${r.title} onClose=${() => onClose()} foot=${s ? html`<button type="button" class="btn" disabled=${busy} onClick=${() => save(true)}>${fresh.length ? "Add to wish list" : "Follow it"}</button><button type="button" class="btn main wide" disabled=${!fresh.length || busy} onClick=${() => save(false)}>${fresh.length ? "Put " + plural(fresh.length, "volume") + " on my shelf" : "Which volumes do you have?"}</button>` : null}>
    ${err ? html`<p role="alert">${err}</p>` : !s ? html`<div class="looking"><${Cover} s=${{title: r.title, cover: r.cover, thumb: r.thumb, color: r.color, eds: []}} w=${200}/><p role="status">Looking up its English volumes, omnibuses and special editions…</p></div>` : html`
      <div class="book-top"><${Cover} s=${s} v=${r.al ? null : e && e.vols[0]} w=${260}/><div><p class="soft">${[s.author, s.year].filter(Boolean).join(", ")}</p><p class="about">${s.about}</p></div></div>
      ${s.none ? html`<p class="soft">No English books were found for this one. You can still add it: type the volumes you have.</p>` : null}
      ${s.eds.length > 1 ? html`<div class="field"><span>Which edition?</span><div class="eds">${s.eds.map(x => html`<button type="button" aria-pressed=${x.id === ed} onClick=${() => { setEd(x.id); setText(""); }}><b>${x.name}</b><small>${x.kind === "box" ? plural(x.vols.length, "set") : plural(x.vols.length, "volume")}${x.pub ? ", " + x.pub : ""}</small></button>`)}</div></div>` : null}
      <label class="field"><span>Which do you have?</span><input value=${text} placeholder=${e.vols.length > 1 ? "Like 1-" + Math.min(10, e.vols[e.vols.length - 1].n) + ", 12" : "1"} inputmode="text" onInput=${x => setText(x.target.value)}/></label>
      <div class="chips"><button type="button" onClick=${() => setText(ranges(st.e.vols.filter(v => v.n > 0 && !st.coming.includes(v)).map(v => v.n)))}>All of them</button><button type="button" onClick=${() => setText("")}>None yet</button></div>
      <div class="pips" role="group" aria-label="Volumes">${e.vols.map(v => { const has = owned().has(bookId(s.id, ed, v.n)), on = has || ns.includes(v.n); return html`<button type="button" aria-pressed=${on} disabled=${has} class=${st.coming.includes(v) ? "soon" : ""} onClick=${() => setText(ranges(ns.includes(v.n) ? ns.filter(x => x !== v.n) : [...ns, v.n]))}>${v.n}</button>`; })}</div>
      <div class="field"><span>Printing</span><${Seg} small label="Printing" options=${PRINTS} value=${print} onPick=${p => setPrint(p === print ? null : p)}/></div>
      ${e.digital && !s.none ? html`<p class="soft">Only digital listings turned up for this one, so check the volume count against your own books.</p>` : null}`}
  </${Sheet}>`;
}

// ---------- a pasted list ----------
export const pickEdition = (s, item) => {
  if (item.ed) { const k = {omnibus: ["omnibus", "3in1", "2in1", "vizbig", "black"], "3in1": ["3in1", "omnibus", "vizbig"], "2in1": ["2in1", "omnibus"], deluxe: ["deluxe", "definitive", "perfect", "collectors", "fullmetal"], collectors: ["collectors", "perfect", "fullmetal", "deluxe"]}[item.ed] || [item.ed]; const e = k.map(x => s.eds.find(y => y.id === x)).find(Boolean); return e ? e.id : null; }
  const part = s.eds.find(e => e.id !== "std" && plain(e.name) === plain(item.title));
  return part ? part.id : "std";
};
function FromList({first}) {
  const [text, setText] = useState(() => { if (first) return first; try { return sessionStorage.getItem("mgv.list") || ""; } catch (e) { return ""; } }), [items, setItems] = useState(null), [state, setState] = useState(""), [done, setDone] = useState(null), [prog, setProg] = useState([0, 0]);
  const read = async () => {
    const l = readList(text);
    if (!l.length) { setState("Write each series with its volume numbers, like “One Piece 1-40”."); return; }
    setState("Finding " + plural(l.length, "series", "series") + "…");
    try { const found = await searchMany(l); setItems(l.map((x, i) => Object.assign(x, {found: found[i], pick: found[i].length ? 0 : -1, on: true}))); setState(""); }
    catch (e) { setState(e.status === 429 ? "Too many searches at once. Give it a minute, then try again." : "The series list can't be reached right now. Try again in a moment."); }
  };
  const addAll = async () => {
    const work = items.filter(x => x.on && x.ns.length);
    setProg([0, work.length]);
    setState("adding");
    const missed = [], said = [];
    let infos = new Map();
    try { const ids = [...new Set(work.filter(x => x.pick >= 0).map(x => x.found[x.pick].al).filter(Boolean))]; for (let i = 0; i < ids.length; i += 50) for (const s of await seriesInfos(ids.slice(i, i + 50))) infos.set(s.al, s); } catch (e) { setState("The series list can't be reached right now. Try again in a moment."); return; }
    let n = 0;
    const queue = [...work];
    // (three at a time: quick, without asking any one of the book lists too often)
    await Promise.all([0, 1, 2].map(async () => { while (queue.length) {
      const x = queue.shift();
      try {
        const r = x.pick >= 0 ? x.found[x.pick] : {al: null, title: x.title, names: [], kind: x.novel ? "novel" : "manga"}, s = await bringIn(r, infos.has(r.al) ? asPart(infos.get(r.al), r.part) : null);
        let keep = seriesOf(s.id) || s, ed = pickEdition(keep, x);
        if (!ed) { const b = blankEdition(keep.kind, x.ed, x.raw.slice(x.title.length).trim() || "Special edition"); keep = Object.assign({}, keep, {eds: keep.eds.concat(b)}); ed = b.id; }
        put("series", keep);
        const printOf = v => { const f = x.notes.find(y => y[0].includes(v)); return f ? {reprint: "reprint", original: "original", first: "first", import: "import"}[f[1]] || null : null; };
        for (const p of new Set(x.ns.map(printOf))) addVolumes(seriesOf(s.id), ed, x.ns.filter(v => printOf(v) === p), p ? {print: p} : null);
        n += x.ns.length;
        const e = keep.eds.find(y => y.id === ed);
        said.push({t: keep.title + (ed === "std" ? "" : ", " + e.name), ns: x.ns, id: keep.id, pic: keep});
      } catch (e) { missed.push(x.title); }
      setProg(p => [p[0] + 1, p[1]]);
    } }));
    colorBooks();
    try { sessionStorage.removeItem("mgv.list"); } catch (e) { /* (off) */ }
    setDone({n, said, missed});
    setState("");
  };
  if (done) return html`<div class="done"><h2>${plural(done.n, "volume")} on your shelves</h2>
    ${done.missed.length ? html`<p class="warn">Couldn't look up ${done.missed.join(", ")}. Paste ${done.missed.length > 1 ? "those" : "that"} again in a minute.</p>` : null}
    <a class="btn main" href="#/shelf">See the bookcases</a><ul class="plain">${done.said.map(x => html`<li><a href=${"#/series/" + x.id}><${Cover} s=${x.pic} w=${60}/><span><b>${x.t}</b><small>${x.ns.length > 1 ? "Volumes" : "Volume"} ${ranges(x.ns)}</small></span></a></li>`)}</ul></div>`;
  if (state === "adding") return html`<div class="looking"><p role="status">Looking up every volume: ${prog[0]} of ${prog[1]} series</p><progress max=${prog[1]} value=${prog[0]}></progress><p class="soft">Finding each volume's cover, size and date. This takes a few seconds a series.</p></div>`;
  if (items) return html`<div class="stack"><p class="soft">Check these are the right ones, then add them.</p><ul class="plain match">${items.map((x, i) => { const r = x.found[x.pick], up = more => setItems(items.map((y, j) => j === i ? Object.assign({}, y, more) : y)); return html`<li class=${x.on ? "" : "off"}><${Cover} s=${{title: r ? r.title : x.title, thumb: r && r.thumb, cover: r && r.thumb, color: r && r.color, eds: []}} w=${60}/>
      <span>${x.found.length ? html`<select aria-label=${"Series for " + x.raw} value=${x.pick} onChange=${e => up({pick: +e.target.value})}>${x.found.map((f, j) => html`<option value=${j}>${f.title} (${KIND_WORD[f.kind].toLowerCase()})</option>`)}<option value="-1">Look for books called “${x.title}”</option></select>` : html`<b>${x.title}</b>`}
        <small>${x.ed ? x.raw.slice(x.title.length).trim() + ", " : ""}${x.ns.length > 1 ? "volumes" : "volume"} ${ranges(x.ns)}${x.notes.map(n => ", " + ranges(n[0]) + " " + (n[1] === "first" ? "first printing" : n[1]))}</small></span>
      <input type="checkbox" aria-label=${"Add " + x.raw} checked=${x.on} onChange=${e => up({on: e.target.checked})}/></li>`; })}</ul>
      ${state ? html`<p class="soft" role="status">${state}</p>` : null}
      <div class="acts"><button type="button" class="btn" onClick=${() => setItems(null)}>Change the list</button><button type="button" class="btn main" onClick=${addAll}>Add ${plural(items.filter(x => x.on).reduce((t, x) => t + x.ns.length, 0), "volume")}</button></div></div>`;
  return html`<div class="stack"><label class="field"><span>Your manga, with the volumes you have</span><textarea rows="8" placeholder=${"One Piece 1-40\nBerserk Deluxe 1-6\nOverlord light novel 1-4\nYu Yu Hakusho 1-4 (1-2 are reprints)"} value=${text} onInput=${e => { setText(e.target.value); try { sessionStorage.setItem("mgv.list", e.target.value); } catch (x) { /* (off) */ } }}></textarea></label>
    ${state ? html`<p class="soft" role="status">${state}</p>` : null}<button type="button" class="btn main" disabled=${!text.trim() || /^Finding/.test(state)} onClick=${read}>Find them</button></div>`;
}

// ---------- barcodes ----------
function Scan() {
  const vid = useRef(null), [say, setSay] = useState("Point the camera at the barcode on the back."), [got, setGot] = useState([]), seen = useRef(new Set()), stop = useRef(null);
  useEffect(() => {
    let off = false;
    const found = async code => {
      if (seen.current.has(code)) return;
      seen.current.add(code);
      if (navigator.vibrate) navigator.vibrate(40);
      setSay("Got " + code + ". Looking it up…");
      try {
        // (one you have a series for already: known by its ISBN)
        for (const s of db.series) for (const e of s.eds) { const v = e.vols.find(x => x.isbn === code); if (v) { const undo = addVolumes(s, e.id, [v.n]); setGot(g => [{t: s.title, sub: (e.id === "std" ? "" : e.name + ", ") + "volume " + v.n, undo}, ...g]); setSay("Added. Next one."); return; } }
        const b = await bookByIsbn(code);
        if (!b) { setSay("No book found for " + code + ". Try adding it by name."); return; }
        const title = seriesFromTitle(b.title), item = readList(b.title.replace(/[,:]?\s*(?:vol(?:ume)?\.?)\s*(\d+)/i, " $1"))[0] || {title, ns: [1], ed: null, novel: /novel/i.test(b.title), notes: []}, res = (await searchMany([{title, novel: item.novel}]))[0];
        const s = await bringIn(res[0] || {al: null, title, kind: item.novel ? "novel" : "manga", author: b.author});
        if (!seriesOf(s.id)) put("series", s);
        const now = seriesOf(s.id), hit = now.eds.flatMap(e => e.vols.filter(v => v.isbn === code).map(v => [e, v.n]))[0], ed = hit ? hit[0].id : pickEdition(now, item) || "std", n = hit ? hit[1] : item.ns[0];
        const undo = addVolumes(now, ed, [n]);
        setGot(g => [{t: now.title, sub: "volume " + n, undo}, ...g]);
        setSay("Added. Next one.");
        colorBooks();
      } catch (e) { seen.current.delete(code); setSay("Couldn't look that one up. Try it again in a moment."); }
    };
    startScan(vid.current, found).then(s => { if (off) s(); else stop.current = s; }, () => setSay("The camera isn't available. Allow it in your browser's settings, or type the ISBN in Search."));
    return () => { off = true; if (stop.current) stop.current(); };
  }, []);
  return html`<div class="scan"><div class="scan-view"><video ref=${vid} playsinline muted></video><i></i></div><p role="status">${say}</p><ul class="plain">${got.map((g, i) => html`<li key=${got.length - i}><span><b>${g.t}</b><small>${g.sub}</small></span><button type="button" class="link" onClick=${() => { g.undo(); setGot(l => l.filter(x => x !== g)); }}>Undo</button></li>`)}</ul></div>`;
}
