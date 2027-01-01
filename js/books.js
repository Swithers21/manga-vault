// What you have, what you're missing, and what it's worth.
import {db, put, remove} from "./store.js";
import {KIND_ORDER, KINDS} from "./formats.js";
import {today, ranges, uid} from "./ui.js";
import {marketOf} from "./prices.js";

export const bookId = (sid, ed, n) => sid + "/" + ed + "/" + n;
export const splitId = id => { const p = id.split("/"); return {sid: p[0], ed: p[1], n: +p[2]}; };
let memoB = null, mapB = new Map(), memoS = null, mapS = new Map(), bySid = new Map();
export function owned() { if (memoB !== db.books) { memoB = db.books; mapB = new Map(db.books.map(b => [b.id, b])); bySid = new Map(); for (const b of db.books) { if (!bySid.has(b.sid)) bySid.set(b.sid, []); bySid.get(b.sid).push(b); } } return mapB; }
export const booksOf = sid => { owned(); return bySid.get(sid) || []; };
export function seriesMap() { if (memoS !== db.series) { memoS = db.series; mapS = new Map(db.series.map(s => [s.id, s])); } return mapS; }
export const seriesOf = sid => seriesMap().get(sid);
export const edOf = (s, id) => s && s.eds.find(e => e.id === id);
export const volOf = (e, n) => e && e.vols.find(v => v.n === n);
export function whole(b) { const s = seriesOf(b.sid), e = edOf(s, b.ed); return {b, s, e, v: volOf(e, b.n)}; }

export const CONDS = [["new", "New", 1], ["like", "Like new", 0.85], ["good", "Good", 0.65], ["fair", "Worn", 0.45], ["poor", "Damaged", 0.25]];
export const PRINTS = [["original", "Original printing"], ["first", "First printing"], ["reprint", "Reprint"], ["import", "Import"]];
export const READING = [["", "Not started"], ["now", "Reading"], ["done", "Finished"], ["hold", "On hold"]];
export const volName = (e, v) => e && e.kind === "box" ? "Box set " + v.n : "Vol. " + v.n;
// written out: "volume 8"
export const volWords = (e, v) => e && e.kind === "box" ? "box set " + v.n : "volume " + v.n;
export const volTitle = (e, v) => { const t = volWords(e, v); return t[0].toUpperCase() + t.slice(1); };
export const fullName = (s, e, v) => s.title + (e.id === "std" ? "" : ", " + (e.name.startsWith(s.title) ? e.name.slice(s.title.length).trim() || e.name : e.name)) + ", " + volName(e, v);

// what one copy is worth: [amount, where that's from]. Your own number; the market price; or the cover price, less for wear
export function worthOf(b) {
  if (b.val != null) return [b.val, "yours"];
  const {s, e, v} = whole(b);
  if (!e) return [0, "none"];
  const m = marketOf(b.id);
  if (m != null) return [m, "market"];
  const c = CONDS.find(x => x[0] === b.cond);
  return [((v && v.price) || e.price || 0) * (c ? c[2] : 1), "cover"];
}
export const totalOf = b => worthOf(b)[0] * (b.qty || 1);
export const isOut = (v, t = today()) => !v.date || (v.date.length === 4 ? v.date <= t.slice(0, 4) : v.date <= t);
// is this edition one you're collecting? Any you have a volume of, unless you've said not
export function collecting(s, e) {
  if (s.goal && s.goal[e.id] != null) return s.goal[e.id];
  const have = booksOf(s.id);
  return have.length ? have.some(b => b.ed === e.id) && e.kind !== "box" && e.id !== "special" : e === s.eds[0];
}
export function edState(s, e) {
  const own = owned(), t = today(), have = [], missing = [], coming = [];
  for (const v of e.vols) { if (own.has(bookId(s.id, e.id, v.n))) have.push(v); else if (isOut(v, t)) missing.push(v); else coming.push(v); }
  // (volume 0 is an extra: a prequel, not needed for a full set unless you have it)
  const need = missing.filter(v => v.n !== 0 && !v.skip);
  return {e, have, missing: need, extra: missing.filter(v => v.n === 0 || v.skip), coming, total: have.length + need.length};
}
let memoSt = null, stateMap = new Map();
export function seriesState(s) {
  if (!memoSt || memoSt[0] !== db.books || memoSt[1] !== db.series) { memoSt = [db.books, db.series]; stateMap = new Map(); }
  if (stateMap.has(s.id)) return stateMap.get(s.id);
  const eds = s.eds.filter(e => collecting(s, e)).map(e => edState(s, e)), sum = k => eds.reduce((t, x) => t + (Array.isArray(x[k]) ? x[k].length : x[k]), 0), books = booksOf(s.id);
  const ongoing = s.status === "RELEASING" || eds.some(x => x.coming.length) || (s.jp && eds.some(x => x.e.id === "std" && x.total < s.jp));
  const st = {eds, have: sum("have"), total: sum("total"), missing: sum("missing"), coming: eds.flatMap(x => x.coming.map(v => ({e: x.e, v}))), books: books.length, copies: books.reduce((t, b) => t + (b.qty || 1), 0), worth: books.reduce((t, b) => t + totalOf(b), 0), ongoing};
  st.full = st.total > 0 && !st.missing;
  stateMap.set(s.id, st);
  return st;
}
export const missingText = x => ranges(x.missing.map(v => v.n));
// what kind of series this is to you, for filters: the kinds of books you have, and whether it's a side story
export const kindsOf = s => { const have = booksOf(s.id); return [...new Set(have.length ? have.map(b => (edOf(s, b.ed) || {}).kind) : s.eds.slice(0, 1).map(e => e.kind))].filter(Boolean); };
export const isSide = s => !!s.side || (s.related || []).some(r => r.how === "Main story");

export function addVolumes(s, edId, ns, more) {
  const own = owned(), at = new Date().toISOString();
  const recs = ns.filter(n => !own.has(bookId(s.id, edId, n))).map(n => Object.assign({id: bookId(s.id, edId, n), sid: s.id, ed: edId, n, qty: 1, cond: null, paid: null, val: null, print: null, note: "", read: false, added: at}, more || {}));
  // (a volume the lists don't have yet: added to the edition)
  const e = edOf(s, edId), lost = e ? ns.filter(n => !volOf(e, n)) : [];
  if (lost.length) put("series", Object.assign({}, s, {eds: s.eds.map(x => x.id === edId ? Object.assign({}, x, {vols: x.vols.concat(lost.map(n => ({n}))).sort((a, b) => a.n - b.n)}) : x)}));
  const undo = put("books", recs), wants = db.wants.filter(w => recs.some(r => r.id === w.id));
  if (wants.length) remove("wants", wants.map(w => w.id));
  return undo;
}
export const dropBook = id => remove("books", id);
export const setBook = (b, more) => put("books", Object.assign({}, b, more));
export const setSeries = (s, more) => put("series", Object.assign({}, seriesOf(s.id) || s, more));

// a series from the lookup, as it's kept
export const seriesId = (al, part) => "a" + al + (part ? "-" + part : "");
export const keepInfo = i => ({al: i.al, part: i.part || undefined, title: i.title, names: i.names.slice(0, 6), native: i.native, author: i.author, kind: i.kind, status: i.status, jp: i.jp, year: i.year, genres: i.genres, score: i.score, cover: i.cover, thumb: i.thumb, color: i.color, banner: i.banner, country: i.country, about: String(i.about || "").slice(0, 700), related: i.related || []});
// new lists for a series you have: what you've set yourself stays (its sizes, prices, volumes you added)
export function mergeBooks(s, found) {
  const eds = s.eds.map(e => {
    const f = found.editions.find(x => x.id === e.id);
    if (!f) return e;
    // (a volume the lists no longer have is let go, unless it's yours: on your shelf, on your wish list, or added by you)
    const own = owned(), now = new Set(f.vols.map(v => v.n)), m = new Map(e.vols.filter(v => now.has(v.n) || v.own || e.own || own.has(bookId(s.id, e.id, v.n)) || db.wants.some(w => w.id === bookId(s.id, e.id, v.n))).map(v => [v.n, v]));
    for (const v of f.vols) { const o = m.get(v.n), same = o && !(v.isbn && o.isbn !== v.isbn); m.set(v.n, o ? Object.assign({}, v, o.own ? o : {}, o.price ? {price: o.price} : {}, o.t ? {t: o.t} : {}, e.own ? {skip: o.skip} : {}, same && o.c ? {c: o.c} : {}, same && o.img && !v.img ? {img: o.img} : {}) : v); }
    return Object.assign({}, f, {vols: [...m.values()].sort((a, b) => a.n - b.n)}, e.own ? {name: e.name, h: e.h, d: e.d, t: e.t, price: e.price, own: true} : {});
  });
  // a listing that turned out not to be a real edition goes, unless something in it is yours
  const mine = e => e.own || e.vols.some(v => v.own || owned().has(bookId(s.id, e.id, v.n)) || db.wants.some(w => w.id === bookId(s.id, e.id, v.n)));
  for (let i = eds.length - 1; i >= 0; i--) if ((found.drop || []).includes(eds[i].id) && !mine(eds[i])) eds.splice(i, 1);
  for (const f of found.editions) if (!eds.some(e => e.id === f.id)) eds.push(f);
  return eds;
}
export function sortSeries(list, by) {
  const st = seriesState, name = s => s.title.replace(/^(?:the|a|an) /i, "").toLowerCase(), A = (a, b) => name(a) < name(b) ? -1 : 1;
  const added = s => booksOf(s.id).reduce((m, b) => b.added > m ? b.added : m, s.added || "");
  const F = {title: A, author: (a, b) => (a.author || "~").localeCompare(b.author || "~") || A(a, b), have: (a, b) => st(b).books - st(a).books || A(a, b), missing: (a, b) => st(b).missing - st(a).missing || A(a, b),
    close: (a, b) => (st(a).full ? 1 : 0) - (st(b).full ? 1 : 0) || st(a).missing - st(b).missing || A(a, b), worth: (a, b) => st(b).worth - st(a).worth || A(a, b), added: (a, b) => added(b).localeCompare(added(a)) || A(a, b),
    stars: (a, b) => (b.stars || 0) - (a.stars || 0) || A(a, b), pub: (a, b) => ((a.eds[0] || {}).pub || "~").localeCompare((b.eds[0] || {}).pub || "~") || A(a, b), year: (a, b) => (a.year || 9999) - (b.year || 9999) || A(a, b)};
  return [...list].sort(F[by] || A);
}
export const SORTS = [["title", "Title"], ["author", "Author"], ["pub", "Publisher"], ["have", "Most volumes"], ["close", "Closest to complete"], ["missing", "Most missing"], ["worth", "Worth most"], ["added", "Added lately"], ["stars", "Your rating"], ["year", "First published"]];
export {KIND_ORDER, KINDS};
