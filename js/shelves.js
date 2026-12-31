// IKEA's BILLY, to the centimeter: how the shelves sit, what fits, and what goes where.
//   Outside: 80 or 40 cm wide, 28 deep, 202 or 106 tall, and 35 more with the height extension. A shelf is 76 (or 36) x 26 cm.
//   The tall one has a fixed shelf in the middle and the rest move on pegs; a shelf holds 30 kg (14 on the narrow one).
import {db} from "./store.js";
import {whole, sortSeries, seriesOf, KIND_ORDER} from "./books.js";
import {weightOf, PER_PAGE, USUAL} from "./formats.js";
import {OBJECTS} from "./objects.js";
import {knownSize} from "./known.js";

export const SIZES = {"80x202": {t: "Tall, wide", w: 80, h: 202, rows: 6}, "40x202": {t: "Tall, narrow", w: 40, h: 202, rows: 6}, "80x237": {t: "Tall, wide, with height extension", w: 80, h: 237, rows: 7}, "40x237": {t: "Tall, narrow, with height extension", w: 40, h: 237, rows: 7}, "80x106": {t: "Low, wide", w: 80, h: 106, rows: 3}, "40x106": {t: "Low, narrow", w: 40, h: 106, rows: 3}};
export const FINISHES = {white: {t: "White", face: "#f3f2ee", in: "#e4e2dc", back: "#d9d7d0", edge: "#c9c6be"}, oak: {t: "Oak effect", wood: 1, face: "#c9a677", in: "#b8935f", back: "#a98553", edge: "#93713f"}, walnut: {t: "Brown walnut effect", wood: 1, face: "#7a5238", in: "#66432d", back: "#583926", edge: "#432a1b"},
  darkoak: {t: "Dark-brown oak effect", wood: 1, face: "#4e382b", in: "#402d22", back: "#36261d", edge: "#271a13"}, black: {t: "Black oak effect", wood: 1, face: "#2f2c2b", in: "#262322", back: "#1e1c1b", edge: "#121110"},
  red: {t: "Painted red", face: "#a83632", in: "#8f2c29", back: "#7c2522", edge: "#5e1a18"}, green: {t: "Painted green", face: "#3f6050", in: "#345144", back: "#2c463a", edge: "#1f342b"}, blue: {t: "Painted blue", face: "#3c5878", in: "#314a67", back: "#294058", edge: "#1d2f43"}, pink: {t: "Painted pink", face: "#e2a9b2", in: "#d1939d", back: "#c2838e", edge: "#a86a75"}};
export const SIDE = 2, BOARD = 2, TOP = 2, PLINTH = 6.5, EXT = 35;
const LOAD = {80: 30, 40: 14};
export const innerWidth = size => SIZES[size].w - 2 * SIDE;
export const loadOf = size => LOAD[SIZES[size].w];
// the height there is for books: one part above the fixed shelf and one below it (and the extension on top)
export function parts(size) {
  const H = SIZES[size].h, body = H === 237 ? 202 : H, clear = body - TOP - BOARD - PLINTH;
  const p = body === 106 ? [clear] : [(clear - BOARD) / 2, (clear - BOARD) / 2];
  return H === 237 ? [EXT - TOP, ...p] : p;
}
// n rows spread evenly over the parts, top to bottom: their heights
export function evenRows(size, n) {
  const ps = parts(size), ext = SIZES[size].h === 237 ? 1 : 0, two = ps.length - ext === 2;
  n = Math.max(ps.length, n);
  const rest = n - ext, counts = ext ? [1] : [];
  if (two) counts.push(Math.floor(rest / 2), rest - Math.floor(rest / 2)); else counts.push(rest);
  return counts.flatMap((c, i) => Array(c).fill((ps[i] - (c - 1) * BOARD) / c));
}
// how many rows a part or a case can have with books this tall
export const maxRows = size => ({202: 8, 237: 9, 106: 4})[SIZES[size].h];
const FINGER = 1.4;   // (room to get a book out)

// ---------- what's on a shelf ----------
const isObj = k => k.startsWith("obj:");
// how big a thing on a shelf is: {w, h, d, kg}
export function sizeOf(key) {
  if (isObj(key)) { const o = OBJECTS[key.split(":")[1]]; return o ? {w: o.w, h: o.h, d: 12, kg: 0.3} : {w: 0, h: 0, d: 0, kg: 0}; }
  const b = memo().get(key);
  if (!b) return {w: 0, h: 0, d: 0, kg: 0};
  // (a book you've measured yourself is drawn just as you measured it)
  const {s, e, v} = whole(b), m = b.size || {}, k = s && e && !e.own ? knownSize(s.kind, s.title, e.id) : null, h = m.h || (k || e || {}).h || 19, d = m.d || (k || e || {}).d || 12.7;
  const t = m.t || (k ? thickKnown(k, e, v) : v && v.t ? v.t : e ? (v && v.pages > 100 && !(e.kind === "single" && v.pages > 280) && !e.own ? thick(e, v.pages) : thickOf(e)) : USUAL) * likeYours();
  // (a big or boxed book faces out? No: spine out, always)
  return {w: t, h, d, kg: weightOf(e ? e.kind : "single", h, d, t)};
}
// (a spine photo gives the thickness for the height the book was taken to be, so it grows with it. Stores say how thick one
// volume is: a photo far from that was cut crooked. Without a photo, the others go by their pages)
function thickKnown(k, e, v) {
  const seen = v && v.t ? v.t * k.h / e.h : 0;
  if (v && v.n === k.n) return seen && Math.abs(seen - k.t) <= k.t * 0.15 ? seen : k.t;
  return seen || k.t * Math.min(1.35, Math.max(0.7, v && v.pages > 100 ? v.pages / k.p : 1));
}
// (a page count far from the rest of its set is a slip in the lists, not a fat book)
// (the first lists had ordinary volumes a little too thin: those are put right here till they're looked at again)
export const thickOf = e => !e.own && e.tv !== 2 && (e.kind === "single" || e.kind === "novel") ? Math.round(e.t * PER_PAGE / 0.0082 * 100) / 100 : e.t;
// how many ordinary volumes fill one of your own shelves, when you've counted: everything is drawn to match
export const usualFull = () => Math.floor(innerWidth("80x202") / USUAL);
let lk0 = null, lk1 = 1;
export const likeYours = () => { if (lk0 !== db.settings) { lk0 = db.settings; lk1 = measured(unit().full); } return lk1; };
const measured = n => { return n ? Math.min(1.7, Math.max(0.5, innerWidth("80x202") / (n * USUAL + 0.4))) : 1; };
const thick = (e, p) => e.kind === "single" ? Math.min(thickOf(e) * 1.2, Math.max(thickOf(e) * 0.82, p * PER_PAGE)) : Math.max(0.9, Math.round((p <= 280 ? p * PER_PAGE : 2.55 + (p - 280) * 0.0062) * 100) / 100 + (e.kind === "deluxe" ? 0.35 : 0));
let m0 = null, m1 = new Map();
function memo() { if (m0 !== db.books) { m0 = db.books; m1 = new Map(db.books.map(b => [b.id, b])); } return m1; }
export const widthOf = keys => keys.reduce((t, k) => t + sizeOf(k).w, 0);
export const kgOf = keys => keys.reduce((t, k) => t + sizeOf(k).kg, 0);
export const tallest = keys => keys.reduce((t, k) => Math.max(t, sizeOf(k).h), 0);

// ---------- by itself: sets in order, as many bookcases as it takes ----------
export const ORDERS = [["title", "Title"], ["author", "Author"], ["pub", "Publisher"], ["kind", "Kind of book"], ["size", "Size"], ["color", "Color"], ["have", "Longest sets first"], ["worth", "Worth most first"], ["added", "Added lately first"], ["stars", "Your rating"]];
const hue = c => { const m = /^#(..)(..)(..)$/.exec(c || ""); if (!m) return 999; const [r, g, b] = m.slice(1).map(x => parseInt(x, 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.08) return 400 + mx * 100; const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return h * 60; };
export function setsInOrder(by) {
  const sids = [...new Set(db.books.map(b => b.sid))].map(seriesOf).filter(Boolean), order = sortSeries(sids, ["kind", "size", "color"].includes(by) ? "title" : by);
  const sets = [];
  for (const s of order) for (const e of s.eds) { const ks = db.books.filter(b => b.sid === s.id && b.ed === e.id).sort((a, b) => a.n - b.n).map(b => b.id); if (ks.length) sets.push({s, e, ks}); }
  if (by === "kind") sets.sort((a, b) => KIND_ORDER.indexOf(a.e.kind) - KIND_ORDER.indexOf(b.e.kind));
  if (by === "size") sets.sort((a, b) => b.e.h - a.e.h);
  if (by === "color") sets.sort((a, b) => hue(a.s.color) - hue(b.s.color));
  return sets;
}
// opts: {by, size, deep (2: a second row behind), rows (how many; 0: as many shelves as the books leave room for)}. Returns [{rows: [{h, front, back}]}]
export function arrange(sets, opts) {
  const {size, deep} = opts, W = innerWidth(size), ps = parts(size), max = loadOf(size), bay = opts.rows ? Math.min(...evenRows(size, opts.rows)) : 0;
  // first, rows as full as they go, each as tall as its tallest book; a set carries on to the next row
  const rows = [];
  let cur = null;
  const fresh = () => { cur = {front: [], back: [], w: 0, bw: 0, h: 0, kg: 0}; rows.push(cur); };
  for (const {ks} of sets) for (const k of ks) {
    const z = sizeOf(k);
    if (!cur) fresh();
    // (books of quite different heights don't share a shelf: a deluxe edition would cost a whole row of manga its place)
    const clash = Math.max(cur.h, z.h) + 0.5 > bay && cur.h && Math.abs(cur.h - z.h) > 4 && cur.w > W * 0.55, heavy = cur.kg + z.kg > max;
    if (!heavy && !clash && cur.w + z.w <= W) { cur.front.push(k); cur.w += z.w; }
    else if (!heavy && !clash && deep === 2 && z.d <= 13.2 && cur.front.every(f => sizeOf(f).d <= 13.2) && cur.bw + z.w <= W) { cur.back.push(k); cur.bw += z.w; }
    else { fresh(); cur.front.push(k); cur.w = z.w; }
    cur.kg += z.kg;
    cur.h = Math.max(cur.h, z.h);
  }
  // then the rows into bookcases: each part takes as many as fit, and what's left over is shared out between them
  const cases = [];
  let i = 0;
  do {
    const c = {rows: []};
    if (opts.rows) {
      // (books too tall for one: the shelf above them comes out, except the fixed one in the middle)
      const hs = evenRows(size, opts.rows), ends = [];
      ps.reduce((t, P) => { ends.push(t + P); return t + P + BOARD; }, 0);
      for (let j = 0, y = 0; j < hs.length; j++) {
        const r = rows[i], end = ends.find(x => y < x - 0.1);
        let h = hs[j];
        while (r && r.h + 0.5 > h && j + 1 < hs.length && y + h + BOARD + hs[j + 1] <= end + 0.1) h += BOARD + hs[++j];
        if (r && r.h + 0.5 <= h) { c.rows.push({h, front: r.front, back: r.back}); i++; } else c.rows.push({h, front: [], back: []});
        y += h + BOARD;
      }
      if (!c.rows.some(r => r.front.length) && i < rows.length) { c.rows = evenRows(size, ps.length).map(h => ({h, front: [], back: []})); const r = rows[i++]; c.rows[0].front = r.front; c.rows[0].back = r.back; }
    } else for (const P of ps) {
      const here = [];
      let used = 0;
      while (i < rows.length) { const need = rows[i].h + FINGER + (here.length ? BOARD : 0); if (used + need > P + 0.01 && here.length) break; used += need; here.push(rows[i++]); if (used >= P) break; }
      const empty = !here.length ? Math.max(1, P > 80 ? 3 : 1) : 0;
      // (room for one more shelf like the last: put it in, empty and ready)
      if (here.length) while (used + BOARD + 19 + FINGER <= P) { here.push({front: [], back: [], h: 19}); used += BOARD + 19 + FINGER; }
      if (empty) for (let j = 0; j < empty; j++) c.rows.push({h: (P - (empty - 1) * BOARD) / empty, front: [], back: []});
      else { const spare = Math.max(0, P - used) / here.length; for (const r of here) c.rows.push({h: r.h + FINGER + spare, front: r.front, back: r.back}); }
    }
    cases.push(c);
  } while (i < rows.length && cases.length < 60);
  return cases;
}

// ---------- the bookcases as they stand ----------
// (inside: "" as IKEA sells it, "fit" with extra shelves wherever the books leave room, or a number of rows. full: how many
// ordinary volumes fill one of your real shelves, once you've counted)
export const UNIT = {size: "80x202", finish: "", doors: false, deep: 1, inside: "", full: 0};
export const unit = () => Object.assign({}, UNIT, db.settings.unit);
export const rowsOf = u => u.inside === "fit" ? 0 : +u.inside || SIZES[u.size].rows;
export const arrangement = () => Object.assign({mode: "auto", by: "title"}, db.settings.arrange);
let last = null;
export function bookcases() {
  const u = unit(), a = arrangement(), sig = [db.books, db.cases, db.series, db.settings.unit, db.settings.arrange];
  if (last && last.sig.every((x, i) => x === sig[i])) return last.out;
  let out;
  if (a.mode === "own" && db.cases.length) {
    const have = memo(), ok = k => isObj(k) || have.has(k), on = new Set();
    const cases = [...db.cases].sort((x, y) => x.order - y.order).map(c => ({id: c.id, rec: c, name: c.name, size: c.size, finish: c.finish, doors: c.doors, deep: c.deep || 1,
      rows: c.heights.map((h, i) => { const r = {h, front: (c.shelves[i] || []).filter(ok), back: ((c.back || [])[i] || []).filter(ok)}; for (const k of [...r.front, ...r.back]) on.add(k); return r; })}));
    out = {cases, pile: db.books.filter(b => !on.has(b.id)).map(b => b.id), own: true};
  } else {
    const list = arrange(setsInOrder(a.by), {size: u.size, deep: u.deep, rows: rowsOf(u)});
    out = {cases: list.map((c, i) => Object.assign(c, {id: "auto" + i, name: "", size: u.size, finish: u.finish, doors: u.doors, deep: u.deep})), pile: [], own: false};
  }
  last = {sig, out};
  return out;
}
// room left, in volumes of ordinary manga
export function room(list) {
  let left = 0, used = 0, all = 0;
  for (const c of list) for (const r of c.rows) { const W = innerWidth(c.size) * (c.deep === 2 ? 2 : 1), w = widthOf(r.front) + widthOf(r.back); used += w; all += W; if (r.h >= 19.3) left += Math.floor(Math.max(0, W - w) / (USUAL * likeYours())); }
  return {left, used, all};
}
// taking over from the automatic arrangement: the bookcases as they stand now, yours to change
export const asRecords = list => list.map((c, i) => ({id: c.rec ? c.id : "c" + Date.now().toString(36) + i, name: c.name || "", order: i, size: c.size, finish: c.finish || "", doors: !!c.doors, deep: c.deep || 1, heights: c.rows.map(r => r.h), shelves: c.rows.map(r => r.front), back: c.rows.map(r => r.back)}));
// New books in your own arrangement: next to the rest of their set where there's room. [cases changed, how many placed]
export function placeNew(cases, keys) {
  const cs = cases.map(c => Object.assign({}, c, {shelves: c.shelves.map(s => [...s]), back: (c.back || c.shelves.map(() => [])).map(s => [...s])})), touched = new Set();
  let placed = 0;
  const setOf = k => k.slice(0, k.lastIndexOf("/")), num = k => +k.slice(k.lastIndexOf("/") + 1);
  for (const k of keys) {
    const z = sizeOf(k);
    let best = null;
    for (const c of cs) c.shelves.forEach((sh, i) => { sh.forEach((x, j) => { if (!isObj(x) && setOf(x) === setOf(k)) { const d = num(k) - num(x), score = d > 0 ? d : 1000 - d; if (!best || score < best.score) best = {c, i, j: d > 0 ? j + 1 : j, score}; } }); });
    const fits = (c, i) => c.heights[i] >= z.h + 0.3 && widthOf(c.shelves[i]) + z.w <= innerWidth(c.size) + 0.01;
    if (best && fits(best.c, best.i)) { best.c.shelves[best.i].splice(best.j, 0, k); touched.add(best.c); placed++; continue; }
    // (no room beside its set: the next shelf along with room, starting from there)
    const spots = cs.flatMap(c => c.shelves.map((_, i) => [c, i])), from = best ? spots.findIndex(([c, i]) => c === best.c && i === best.i) : 0, turn = spots.slice(from).concat(spots.slice(0, from)), go = turn.find(([c, i]) => fits(c, i));
    if (go) { go[0].shelves[go[1]].push(k); touched.add(go[0]); placed++; }
  }
  return [[...touched], placed];
}
