// The shelves: your bookcases in the room you've picked. Walk along, step closer, take a book out, or move things around.
import {html, useState, useEffect, useRef, useLayoutEffect, useMemo, Icon, plural, Sheet, Seg, toast, Switch, Stepper} from "../ui.js";
import {db, useDb, put, remove, setSetting} from "../store.js";
import {bookcases, room as roomLeft, unit, arrangement, asRecords, ORDERS, SIZES, FINISHES, innerWidth, widthOf, kgOf, loadOf, sizeOf, tallest, evenRows, maxRows, parts, placeNew, arrange as layOut, setsInOrder, BOARD, rowsOf, usualFull} from "../shelves.js";
import {Scene, TALL, ROOM} from "../scene.js";
import {theRoom} from "../rooms.js";
import {OBJECTS} from "../objects.js";
import {wallPhoto} from "../wallpaper.js";
import {whole, seriesOf, KINDS, kindsOf, isSide, edOf} from "../books.js";
import {BookSheet} from "./book.js";
import {plain} from "../lookup.js";
import {go} from "../nav.js";

const KEEP = "mgv.shelfSpot", MAX = 30;
const spot = () => { try { return JSON.parse(sessionStorage.getItem(KEEP) || "null"); } catch (e) { return null; } };
const PEG = 3.2;

export function ShelfScreen() {
  useDb();
  const stage = useRef(null), [scale, setScaleRaw] = useState(0), hold = useRef(null), sc = useRef(0);
  const [open, setOpen] = useState(null), [sides, setSides] = useState(new Set()), [mode, setMode] = useState(null), [held, setHeld] = useState([]), [each, setEach] = useState("set"), [caseSheet, setCaseSheet] = useState(null), [tray, setTray] = useState(false), [find, setFind] = useState(null), [show, setShow] = useState("all");
  const all = bookcases(), moving = mode === "move";
  // (only some kinds of book: those, on shelves of their own, till you go back to everything)
  const view = useMemo(() => {
    if (show === "all") return all;
    const u = unit(), ok = ({s, e}) => show === "side" ? isSide(s) : show === "unread" ? true : e.kind === show;
    const sets = setsInOrder(arrangement().by).filter(ok).map(x => show === "unread" ? Object.assign({}, x, {ks: x.ks.filter(k => !(db.books.find(b => b.id === k) || {}).read)}) : x).filter(x => x.ks.length);
    return {cases: layOut(sets, {size: u.size, deep: 1, rows: rowsOf(u)}).map((c, i) => Object.assign(c, {id: "some" + i, name: "", size: u.size, finish: u.finish, doors: false, deep: 1})), pile: [], own: false};
  }, [all, show]);
  const cases = view.cases, theR = theRoom();
  // the bookcases in the middle of the screen, the floor just showing
  const toMiddle = () => { const el = stage.current, n = sc.current, all0 = [...el.querySelectorAll(".case")], a = all0[0], z = all0[all0.length - 1]; if (!a) return; const w = z.offsetLeft + z.offsetWidth - a.offsetLeft; el.scrollLeft = w > el.clientWidth ? a.offsetLeft - 10 : a.offsetLeft + w / 2 - el.clientWidth / 2; el.scrollTop = a.offsetTop + a.offsetHeight + 24 * n - el.clientHeight; };
  // ---------- stepping closer and back ----------
  const setScale = (n, px, py) => {
    const el = stage.current, was = sc.current;
    n = Math.max(el ? back0(el) : 1, Math.min(MAX, n));
    if (!el || Math.abs(n - was) < 0.01) return;
    if (px == null) { px = el.clientWidth / 2; py = el.clientHeight / 2; }
    hold.current = {x: (el.scrollLeft + px) / was, y: (el.scrollTop + py) / was, px, py};
    sc.current = n;
    setScaleRaw(n);
  };
  // (the whole picture, top to bottom, and never narrower than the screen; on a phone it opens nearer, on the bookcases)
  const back0 = el => Math.max(el.clientHeight / TALL, el.clientWidth / ROOM), open0 = el => el.clientWidth > 700 ? Math.max(back0(el), Math.min(el.clientHeight / 330, el.clientWidth / 230)) : Math.max(back0(el), el.clientWidth / 225);
  useLayoutEffect(() => {
    const el = stage.current, was = spot(), s = was && was.v === 2 ? was : null;
    sc.current = s ? Math.max(back0(el), s.scale) : open0(el);
    hold.current = s ? {raw: [s.x, s.y]} : {first: true};
    setScaleRaw(sc.current);
    const save = () => { try { sessionStorage.setItem(KEEP, JSON.stringify({v: 2, scale: sc.current, x: el.scrollLeft, y: el.scrollTop})); } catch (e) { /* (off) */ } };
    el.addEventListener("scroll", save, {passive: true});
    return () => { save(); el.removeEventListener("scroll", save); };
  }, []);
  useLayoutEffect(() => {
    const el = stage.current, h = hold.current;
    if (!scale || !h) return;
    if (h.raw) { el.scrollLeft = h.raw[0]; el.scrollTop = h.raw[1]; }
    else if (h.first) toMiddle();
    else { el.scrollLeft = h.x * scale - h.px; el.scrollTop = h.y * scale - h.py; }
    hold.current = null;
  }, [scale]);
  useEffect(() => {
    const el = stage.current;
    let d0 = 0, s0 = 0, raf = 0;
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const start = e => { if (e.touches.length === 2) { d0 = dist(e.touches); s0 = sc.current; } };
    const move = e => { if (e.touches.length !== 2 || !d0) return; e.preventDefault(); const r = el.getBoundingClientRect(), t = e.touches, n = s0 * dist(t) / d0, x = (t[0].clientX + t[1].clientX) / 2 - r.left, y = (t[0].clientY + t[1].clientY) / 2 - r.top; if (!raf) raf = requestAnimationFrame(() => { raf = 0; setScale(n, x, y); }); };
    const end = () => { d0 = 0; };
    const wheel = e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = el.getBoundingClientRect(); setScale(sc.current * Math.exp(-e.deltaY * 0.004), e.clientX - r.left, e.clientY - r.top); };
    el.addEventListener("touchstart", start, {passive: true}); el.addEventListener("touchmove", move, {passive: false}); el.addEventListener("touchend", end); el.addEventListener("wheel", wheel, {passive: false});
    return () => { el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move); el.removeEventListener("touchend", end); el.removeEventListener("wheel", wheel); cancelAnimationFrame(raf); };
  }, []);
  const near = () => Math.max(11, Math.min(18, stage.current.clientWidth / (stage.current.clientWidth > 700 ? 62 : 27)));
  const goTo = (k, closer) => {
    const c = cases.findIndex(x => x.rows.some(r => r.front.includes(k) || r.back.includes(k)));
    if (c < 0) return false;
    const want = closer ? Math.max(sc.current, near()) : sc.current;
    setScale(want);
    setTimeout(() => { const el = stage.current, box = el && el.querySelectorAll(".case")[c]; if (!box) return; const ri = cases[c].rows.findIndex(r => r.front.includes(k) || r.back.includes(k)), row = cases[c].rows[ri], list = row.front.includes(k) ? row.front : row.back; if (list === row.back) setSides(s => new Set(s).add(cases[c].id + ":" + ri)); let x = 2, y = 2; for (const q of list) { if (q === k) break; x += sizeOf(q).w; } for (let i = 0; i < ri; i++) y += cases[c].rows[i].h + BOARD; el.scrollTo({left: box.offsetLeft + x * want - el.clientWidth / 2, top: box.offsetTop + (y + row.h / 2) * want - el.clientHeight / 2, behavior: "smooth"}); }, 60);
    return true;
  };
  // (the book nearest the middle of what's on screen: what stepping closer steps up to)
  const closest = () => {
    const el = stage.current, mx = el.scrollLeft + el.clientWidth / 2, my = el.scrollTop + el.clientHeight / 2, boxes = [...el.querySelectorAll(".case")];
    let best = null;
    cases.forEach((c, i) => { const b = boxes[i]; if (!b) return; let y = b.offsetTop + 2 * sc.current; c.rows.forEach(r => { const mid = y + r.h * sc.current / 2; if (r.front.length) { const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - mx) + Math.abs(mid - my); if (!best || d < best.d) best = {d, k: r.front[Math.min(r.front.length - 1, 14)]}; } y += (r.h + BOARD) * sc.current; }); });
    return best && best.k;
  };
  // ---------- moving things ----------
  const own = all.own, records = () => [...db.cases].sort((a, b) => a.order - b.order);
  const takeOver = () => { const recs = asRecords(bookcases().cases); if (db.cases.length) remove("cases", db.cases.map(c => c.id)); put("cases", recs); setSetting("arrange", {mode: "own", by: arrangement().by}); };
  const setOf = k => k.slice(0, k.lastIndexOf("/"));
  const press = (e, k) => {
    if (moving) {
      e.stopPropagation();
      if (dragged.current) return;
      const same = k.startsWith("obj:") || each === "one" ? [k] : records().flatMap(c => [...c.shelves.flat(), ...(c.back || []).flat()]).filter(x => !x.startsWith("obj:") && setOf(x) === setOf(k));
      if (!held.length || held.includes(k)) setHeld(held.includes(k) ? held.filter(x => !same.includes(x)) : same);
      else { const el = e.currentTarget, r = el.getBoundingClientRect(), row = el.closest(".row"); drop(row.dataset.c, +row.dataset.r, k, e.clientX > r.left + r.width / 2); }
      return;
    }
    if (scale < 6.5) { const r = stage.current.getBoundingClientRect(); setScale(near(), e.clientX - r.left, e.clientY - r.top); return; }
    setOpen(k);
  };
  // puts what's held on a shelf: before or after a book, or at the end
  const drop = (cid, ri, at, after, keys = held) => {
    if (!keys.length) return;
    const recs = records().map(c => Object.assign({}, c, {shelves: c.shelves.map(s => s.filter(k => !keys.includes(k))), back: (c.back || c.shelves.map(() => [])).map(s => s.filter(k => !keys.includes(k)))}));
    const c = recs.find(x => x.id === cid);
    if (!c) return;
    const behind = sides.has(cid + ":" + ri) && c.deep === 2, tall = tallest(keys);
    if (tall > c.heights[ri] + 0.05) { toast("That shelf is " + c.heights[ri].toFixed(0) + " cm tall and " + (keys.length > 1 ? "these need" : "this needs") + " " + Math.ceil(tall) + ". Move the shelf up or pick a taller one."); return; }
    // (as many as fit here; the rest carry on to the next shelves with room)
    let i = ri, list = (behind ? c.back : c.shelves)[i], put0 = at && list.includes(at) ? list.indexOf(at) + (after ? 1 : 0) : list.length, ci = recs.indexOf(c), left = [...keys], spread = 0;
    const W = () => innerWidth(recs[ci].size), across = db.settings.flow === "across";
    while (left.length && spread < 80) {
      const line = spread ? recs[ci].shelves[i] : list, fits = [];
      let w = widthOf(line);
      if (recs[ci].heights[i] >= tall) while (left.length && w + sizeOf(left[0]).w <= W() + 0.01) { w += sizeOf(left[0]).w; fits.push(left.shift()); }
      // (carried across, they start at the left of the next bookcase, beside where they left off)
      line.splice(spread ? across ? 0 : line.length : put0, 0, ...fits);
      if (!spread && !fits.length) { toast("No room on that shelf. It has " + Math.max(0, W() - widthOf(line)).toFixed(0) + " cm left."); return; }
      if (across) {
        // (the same shelf of the next bookcase; after the last one, a shelf lower from the first)
        do { if (++ci >= recs.length) { ci = 0; i++; } } while (i < Math.max(...recs.map(x => x.heights.length)) && i >= recs[ci].heights.length);
        if (i >= recs[ci].heights.length) break;
      } else {
        if (++i >= recs[ci].heights.length) { i = 0; ci++; }
        if (ci >= recs.length) break;
      }
      spread++;
    }
    if (left.length) { toast("Only " + plural(keys.length - left.length, "book") + " would fit from there. Add a shelf or a bookcase first."); return; }
    const undo = put("cases", recs);
    setHeld([]);
    toast(spread > 1 ? "Moved, carrying on to the next " + (across ? "bookcase" : "shelf") : "Moved", undo);
  };
  const onSpot = (e, c, i) => { if (held.length && !dragged.current) drop(c.id, i, null, false); };
  const dragged = useRef(false), dr = useRef({});
  // (a mouse, or a finger held still a moment: picks up and drags. What's being dragged is kept between drawings)
  useEffect(() => {
    if (!moving) return;
    const el = stage.current, d = dr.current;
    const begin = () => {
      const k = d.from.k;
      dragged.current = true;
      d.keys = held.includes(k) ? held : k.startsWith("obj:") || each === "one" ? [k] : records().flatMap(c => [...c.shelves.flat(), ...(c.back || []).flat()]).filter(x => !x.startsWith("obj:") && setOf(x) === setOf(k));
      d.ghost = document.createElement("div");
      d.ghost.className = "in-hand";
      d.ghost.textContent = d.keys.length > 1 ? plural(d.keys.length, "book") : d.from.label;
      document.body.appendChild(d.ghost);
      setHeld(d.keys);
    };
    const down = e => { const t = e.target.closest(".sp, .thing"); if (!t || e.button) return; d.from = {k: t.dataset.k, x: e.clientX, y: e.clientY, label: t.getAttribute("aria-label"), touch: e.pointerType === "touch"}; if (d.from.touch) d.timer = setTimeout(() => { if (d.from) begin(); }, 320); };
    const move = e => {
      if (!d.from) return;
      const far = Math.hypot(e.clientX - d.from.x, e.clientY - d.from.y);
      if (!d.ghost) { if (d.from.touch) { if (far > 9) { clearTimeout(d.timer); d.from = null; } return; } if (far < 7) return; begin(); }
      d.ghost.style.transform = "translate(" + (e.clientX + 12) + "px," + (e.clientY + 12) + "px)";
      const r = el.getBoundingClientRect();
      if (e.clientX > r.right - 40) el.scrollLeft += 14;
      if (e.clientX < r.left + 40) el.scrollLeft -= 14;
      if (e.clientY > r.bottom - 40) el.scrollTop += 14;
      if (e.clientY < r.top + 40) el.scrollTop -= 14;
    };
    const up = e => {
      clearTimeout(d.timer);
      d.from = null;
      if (!d.ghost) return;
      d.ghost.remove();
      d.ghost = null;
      const t = e.type === "pointerup" && document.elementFromPoint(e.clientX, e.clientY), row = t && t.closest(".row"), b = t && t.closest(".sp, .thing"), on = b && !d.keys.includes(b.dataset.k);
      if (row && (on || !b)) { const r = on && b.getBoundingClientRect(); drop(row.dataset.c, +row.dataset.r, on ? b.dataset.k : null, on && e.clientX > r.left + r.width / 2, d.keys); }
      setTimeout(() => { dragged.current = false; }, 60);
    };
    const hush = e => { if (d.ghost) e.preventDefault(); };
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up); el.addEventListener("touchmove", hush, {passive: false});
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); el.removeEventListener("touchmove", hush); };
  });
  useEffect(() => () => { const d = dr.current; clearTimeout(d.timer); if (d.ghost) d.ghost.remove(); dr.current = {}; dragged.current = false; }, [moving]);
  const nudgeShelf = (c, i, up) => {
    const rec = db.cases.find(x => x.id === c.id), h = [...rec.heights], a = up ? i : i + 1, b = up ? i + 1 : i;   // (up: the row above gets shorter)
    if (h[a] - PEG < Math.max(8, tallest(rec.shelves[a]), tallest((rec.back || [])[a] || []))) { toast("The books on that shelf need the height."); return; }
    h[a] -= PEG; h[b] += PEG;
    put("cases", Object.assign({}, rec, {heights: h}));
  };
  const fixedAt = c => { const ps = parts(c.size), ext = SIZES[c.size].h === 237; let t = 0, i = 0; if (ps.length < 2) return -1; const above = ext ? ps[0] : 0; for (; i < c.rows.length; i++) { t += c.rows[i].h + BOARD; if (t >= above + (ext ? BOARD : 0) + ps[ps.length - 1] - 1) return i; } return -1; };
  const shelfTools = moving && own && scale >= 4 ? (c, r, i) => i < c.rows.length - 1 && i !== fixedAt(c) ? html`<span class="pegs"><button type="button" aria-label="Shelf up" onClick=${e => { e.stopPropagation(); nudgeShelf(c, i, true); }}><${Icon} name="up"/></button><button type="button" aria-label="Shelf down" onClick=${e => { e.stopPropagation(); nudgeShelf(c, i, false); }}><${Icon} name="down"/></button></span>` : null : null;
  const putAway = () => { const [changed, n] = placeNew(records(), all.pile); if (changed.length) { const undo = put("cases", changed); toast(plural(n, "book") + " put on the shelves", undo); } if (n < all.pile.length) toast(plural(all.pile.length - n, "book") + " won't fit. Add a bookcase, or take out a shelf for tall books."); };
  // (new books find their own place in an arrangement of yours, as long as there's room beside their set)
  useEffect(() => { if (own && all.pile.length && !moving) { const [changed] = placeNew(records(), all.pile); if (changed.length) put("cases", changed); } }, [own, all.pile.length, moving]);

  const total = db.books.reduce((t, b) => t + (b.qty || 1), 0), rl = roomLeft(all.cases), kinds = [...new Set(db.books.map(b => (edOf(seriesOf(b.sid), b.ed) || {}).kind))].filter(Boolean);
  const hits = find != null && find.trim().length > 1 ? db.series.filter(s => db.books.some(b => b.sid === s.id) && [s.title, ...(s.names || []), s.author].some(n => plain(n).includes(plain(find)))).slice(0, 6) : [];
  return html`<div class=${"shelf-screen" + (moving ? " arranging" : "")}>
    <header class="shelf-bar"><div class="shelf-say"><h1>${theR.t}</h1><p>${total ? html`${plural(total, "book")} on ${plural(all.cases.length, "BILLY bookcase")}. ${rl.left > 0 ? "Room for about " + rl.left + " more." : "Every shelf is full."}` : "Your bookcase is waiting."}</p></div>
      <div class="bar-btns"><button type="button" class="round" aria-label="Find a book on the shelves" onClick=${() => setFind(find == null ? "" : null)}><${Icon} name="search"/></button>
        <button type="button" class="round" aria-label="Arrange the shelves" aria-pressed=${!!mode} onClick=${() => { setHeld([]); setMode(mode ? null : "options"); }}><${Icon} name="move"/></button>
        <a class="round" aria-label="Rooms and themes" href="#/rooms"><${Icon} name="room"/></a><a class="round main" aria-label="Add manga" href="#/add"><${Icon} name="plus"/></a></div></header>
    ${find != null ? html`<div class="finder"><input type="search" autofocus placeholder="Find a series on your shelves" value=${find} onInput=${e => setFind(e.target.value)} onKeyDown=${e => e.key === "Escape" && setFind(null)}/>
      ${hits.map(s => html`<button type="button" onClick=${() => { setFind(null); setShow("all"); goTo(db.books.filter(b => b.sid === s.id).sort((a, b) => a.n - b.n)[0].id, true); }}>${s.title}<small>${plural(db.books.filter(b => b.sid === s.id).length, "volume")}</small></button>`)}
      ${find.trim().length > 1 && !hits.length ? html`<p>Nothing on your shelves by that name.</p>` : null}</div>` : null}
    <div class="stage" ref=${stage} tabindex="0" aria-label="Your bookcases">
      ${scale ? html`<${Scene} cases=${cases} scale=${scale} press=${press} pickedKeys=${held.length ? new Set(held) : null} arrange=${moving} onSpot=${onSpot} sides=${sides} flip=${k => setSides(s => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; })} shelfTools=${shelfTools} room=${theR} wallPhoto=${theR.id === "own" ? wallPhoto() : null}/>` : null}
      </div>
    ${!db.books.length ? html`<div class="welcome"><h2>Put your first manga on it</h2><p>Paste a list like “One Piece 1–40, Berserk Deluxe 1–6”, search for a series, or scan the barcodes.</p><div><a class="btn main" href="#/add/list">Paste a list</a><a class="btn" href="#/add">Search</a></div></div>` : null}
    <div class="zoom" role="group" aria-label="Step closer or back"><button type="button" class="round" aria-label="Step back" onClick=${() => setScale(sc.current / 1.45)}><${Icon} name="minus"/></button><button type="button" class="fit" onClick=${() => sc.current < 6.5 && closest() ? goTo(closest(), true) : setScale(sc.current < 6.5 ? near() : back0(stage.current))}>${scale < 6.5 ? "Up close" : "Whole room"}</button><button type="button" class="round" aria-label="Step closer" onClick=${() => setScale(sc.current * 1.45)}><${Icon} name="plus"/></button></div>
    ${show !== "all" && !mode ? html`<div class="showing">Showing ${show === "side" ? "side stories" : show === "unread" ? "what you haven't read" : KINDS[show].many.toLowerCase()}<button type="button" onClick=${() => setShow("all")}>Show everything</button></div>` : null}
    ${moving ? html`<div class="mover"><p>${held.length ? html`<b>${plural(held.length, held[0].startsWith("obj:") ? "thing" : "book")} in hand.</b> Tap where ${held.length === 1 ? "it goes" : "they go"}.` : "Tap a book to pick it up, or drag it."}</p>
      <${Seg} small label="Move" options=${[["set", "Whole set"], ["one", "One book"]]} value=${each} onPick=${k => { setEach(k); setHeld([]); }}/>
      <div class="flow"><span>When a shelf fills, carry on</span><${Seg} small label="When a shelf fills, carry on" options=${[["down", "Down a shelf"], ["across", "To the next bookcase"]]} value=${db.settings.flow || "down"} onPick=${k => setSetting("flow", k)}/></div>
      <button type="button" class="btn" onClick=${() => setTray(true)}>Add a thing</button><button type="button" class="btn" onClick=${() => setCaseSheet(all.cases[0].id)}>Bookcases</button>
      ${held.length && held[0].startsWith("obj:") ? html`<button type="button" class="btn danger" onClick=${() => { const undo = put("cases", records().map(c => Object.assign({}, c, {shelves: c.shelves.map(s => s.filter(k => !held.includes(k)))}))); setHeld([]); toast("Put away", undo); }}>Put away</button>` : null}
      ${all.pile.length ? html`<button type="button" class="btn" onClick=${putAway}>${plural(all.pile.length, "book")} not on a shelf: put away</button>` : null}
      <button type="button" class="btn main" onClick=${() => { setHeld([]); setMode(null); }}>Done</button></div>` : null}
    ${mode === "options" ? html`<${Arrange} own=${own} show=${show} setShow=${setShow} kinds=${kinds} onClose=${() => setMode(null)} onMove=${() => { if (!own) takeOver(); setShow("all"); setMode("move"); }} onCases=${id => setCaseSheet(id)} cases=${all.cases} left=${rl}/>` : null}
    ${tray ? html`<${Sheet} title="Things for your shelves" onClose=${() => setTray(false)}><p class="soft">Pick one, then tap the shelf it goes on.</p><div class="tray">${Object.entries(OBJECTS).map(([k, o]) => html`<button type="button" onClick=${() => { setHeld(["obj:" + k + ":" + Date.now().toString(36)]); setTray(false); }}><span dangerouslySetInnerHTML=${{__html: o.svg}}></span>${o.t}</button>`)}</div></${Sheet}>` : null}
    ${caseSheet ? html`<${CaseSheet} id=${caseSheet} setId=${setCaseSheet} onClose=${() => setCaseSheet(null)}/>` : null}
    ${open ? html`<${BookSheet} id=${open} onClose=${() => setOpen(null)} onOpen=${k => { setOpen(k); goTo(k); }}/>` : null}
  </div>`;
}

// how it's all arranged: sorted for you, or your own way; what kinds to show
function Arrange({own, show, setShow, kinds, onClose, onMove, cases, left}) {
  const a = arrangement(), u = unit(), setU = more => setSetting("unit", Object.assign(u, more));
  return html`<${Sheet} title="Arrange the shelves" onClose=${onClose} side>
    <div class="field"><span>Show</span><${Seg} small label="Show" options=${[["all", "Everything"], ...kinds.map(k => [k, KINDS[k].many]), ["side", "Side stories"], ["unread", "Not read yet"]]} value=${show} onPick=${k => setShow(k)}/></div>
    <div class="field"><span>Who arranges it?</span><${Seg} label="Arranging" options=${[["auto", "Sort it for me"], ["own", "I'll arrange it"]]} value=${a.mode} onPick=${k => { if (k === "own") onMove(); else setSetting("arrange", {mode: "auto", by: a.by}); }}/></div>
    ${a.mode === "auto" ? html`<div class="field"><span>In order of</span><${Seg} small label="Order" options=${ORDERS} value=${a.by} onPick=${by => setSetting("arrange", {mode: "auto", by})}/></div>
      <div class="field"><span>Bookcase</span><select value=${u.size} onChange=${e => setU({size: e.target.value, inside: ""})}>${Object.entries(SIZES).map(([k, s]) => html`<option value=${k}>BILLY ${s.w} × 28 × ${s.h} cm (${s.t.toLowerCase()})</option>`)}</select></div>
      <div class="field"><span>Shelves inside</span><select value=${u.inside} onChange=${e => setU({inside: e.target.value})}><option value="">${SIZES[u.size].rows} rows, the way IKEA sells it</option>${Array.from({length: maxRows(u.size) - parts(u.size).length + 1}, (_, i) => i + parts(u.size).length).filter(n => n !== SIZES[u.size].rows).map(n => html`<option value=${String(n)}>${n} rows, ${evenRows(u.size, n).slice(-1)[0].toFixed(0)} cm each</option>`)}<option value="fit">Extra shelves wherever they fit</option></select></div>
      <${Full}/>
      <${Finish} value=${u.finish} onPick=${finish => setU({finish})}/>
      <${Switch} on=${u.deep === 2} onChange=${x => setU({deep: x ? 2 : 1})}>Two rows deep, one behind the other</${Switch}>
      <${Switch} on=${u.doors} onChange=${doors => setU({doors})}>Glass doors</${Switch}>` : html`<button type="button" class="btn main wide" onClick=${onMove}>Move books, shelves and bookcases</button>`}
    <p class="soft">${plural(cases.length, "bookcase")}: ${(left.used / 100).toFixed(1)} m of books on ${(left.all / 100).toFixed(1)} m of shelf.</p>
  </${Sheet}>`;
}
// made to match the real one: how many volumes fill a shelf at home
function Full() {
  const u = unit(), n = u.full || usualFull();
  return html`<div class="field"><div class="line"><span>Volumes on a full shelf</span><${Stepper} label="Volumes on a full shelf" value=${n} min=${26} onChange=${x => x <= 80 && setSetting("unit", Object.assign(u, {full: x === usualFull() ? 0 : x}))}/></div><p class="soft">Count one full row of ordinary manga in your own wide BILLY and set it here. Every shelf in the app then holds what yours does.</p></div>`;
}
export const Finish = ({value, onPick}) => html`<div class="field"><span>Finish</span><div class="finishes">${[["", {t: "To match the room", face: "linear-gradient(135deg,#f3f2ee 0 33%,#c9a677 33% 66%,#2f2c2b 66%)"}], ...Object.entries(FINISHES)].map(([k, f]) => html`<button type="button" aria-pressed=${(value || "") === k} aria-label=${f.t} title=${f.t} style=${"background:" + f.face} onClick=${() => onPick(k)}></button>`)}</div></div>`;

// one bookcase of your own: its size, look and shelves
function CaseSheet({id, setId, onClose}) {
  useDb();
  const list = [...db.cases].sort((a, b) => a.order - b.order), c = list.find(x => x.id === id) || list[0];
  if (!c) return null;
  const at = list.indexOf(c), save = more => put("cases", Object.assign({}, c, more)), books = [...c.shelves.flat(), ...(c.back || []).flat()];
  // (another size or number of shelves: its books go back on in order, as many as fit)
  const refit = (size, n) => {
    const hs = evenRows(size, Math.max(parts(size).length, Math.min(maxRows(size), n))), W = innerWidth(size), shelves = hs.map(() => []), back = hs.map(() => []);
    let i = 0, lost = 0;
    for (const k of [...c.shelves.flat(), ...(c.back || []).flat()]) { const z = sizeOf(k); let j = i, ok = false; for (; j < hs.length; j++) if (hs[j] >= z.h && widthOf(shelves[j]) + z.w <= W) { shelves[j].push(k); ok = true; break; } if (ok && z.h <= 19.1) i = j; if (!ok) lost++; }
    const undo = save({size, heights: hs, shelves, back});
    toast(lost ? plural(lost, "book") + " no longer fit and went to the pile" : "Done", undo);
  };
  const swap = d => { const o = list[at + d]; if (o) put("cases", [Object.assign({}, c, {order: o.order}), Object.assign({}, o, {order: c.order})]); };
  const kg = c.shelves.map((s, i) => kgOf(s) + kgOf((c.back || [])[i] || [])), over = kg.findIndex(x => x > loadOf(c.size));
  return html`<${Sheet} title="Your bookcases" onClose=${onClose} side>
    <div class="chips">${list.map((x, i) => html`<button type="button" aria-pressed=${x === c} onClick=${() => setId(x.id)}>${x.name || "Bookcase " + (i + 1)}</button>`)}<button type="button" onClick=${() => { const n = {id: "c" + Date.now().toString(36), name: "", order: Math.max(-1, ...list.map(x => x.order)) + 1, size: c.size, finish: c.finish, doors: c.doors, deep: c.deep, heights: evenRows(c.size, c.heights.length)}; n.shelves = n.heights.map(() => []); n.back = n.heights.map(() => []); put("cases", n); setId(n.id); }}><${Icon} name="plus"/>Add one</button></div>
    <label class="field"><span>Name</span><input value=${c.name} placeholder=${"Bookcase " + (at + 1)} onChange=${e => save({name: e.target.value.trim()})}/></label>
    <div class="field"><span>Size</span><select value=${c.size} onChange=${e => refit(e.target.value, SIZES[e.target.value].rows)}>${Object.entries(SIZES).map(([k, s]) => html`<option value=${k}>BILLY ${s.w} × 28 × ${s.h} cm (${s.t.toLowerCase()})</option>`)}</select></div>
    <div class="line"><span>Rows of books</span><${Stepper} label="Rows" value=${c.heights.length} min=${parts(c.size).length} onChange=${n => n <= maxRows(c.size) ? refit(c.size, n) : toast("More than " + maxRows(c.size) + " rows would be too low for manga.")}/></div>
    <${Full}/>
    <p class="soft">${c.heights.map(h => h.toFixed(0)).join(", ")} cm tall, top to bottom. Ordinary manga needs 19.</p>
    <${Finish} value=${c.finish} onPick=${finish => save({finish})}/>
    <${Switch} on=${c.deep === 2} onChange=${x => save({deep: x ? 2 : 1})}>Two rows deep</${Switch}><${Switch} on=${c.doors} onChange=${doors => save({doors})}>Glass doors</${Switch}>
    ${over >= 0 ? html`<p class="warn">Shelf ${over + 1} is carrying about ${kg[over].toFixed(0)} kg. BILLY's limit is ${loadOf(c.size)} kg a shelf.</p>` : null}
    <div class="acts"><button type="button" class="btn" disabled=${!at} onClick=${() => swap(-1)}>Move it left</button><button type="button" class="btn" disabled=${at === list.length - 1} onClick=${() => swap(1)}>Move it right</button>
      <button type="button" class="btn danger" disabled=${list.length < 2} onClick=${() => { const undo = remove("cases", c.id); setId(list[at ? at - 1 : 1].id); toast("Bookcase removed" + (books.length ? "; its books are in the pile" : ""), undo); }}>Remove it</button></div>
  </${Sheet}>`;
}
