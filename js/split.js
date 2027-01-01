// A series kept from before its sequel was one of its own (parts.js): shared out, with its books, pictures, wishes and
// places on the shelves. Done the same way on each device, and each record keeps when it last changed, so synced devices agree.
import {db, takeIn, touched} from "./store.js";
import {partsFor, partOf, shareOut, movedBook} from "./parts.js";
import {asPart} from "./lookup.js";
import {movePrices} from "./prices.js";

const only = (o, keep) => { const l = Object.entries(o || {}).map(([k, v]) => [keep(k), v]).filter(x => x[0]); return l.length ? Object.fromEntries(l) : undefined; };
export function splitSequels() {
  const olds = db.series.filter(s => !s.part && partsFor(s)), moves = new Map();
  for (const store of ["books", "wants"]) for (const r of db[store]) { const to = movedBook(r.id); if (to !== r.id) moves.set(r.id, to); }
  for (const r of db.photos) { const to = movedBook(r.bid); if (to !== r.bid) moves.set(r.bid, to); }
  const split = olds.map(s => [s, partsFor(s), shareOut(s.eds, partsFor(s))]).filter(([, , x]) => Object.keys(x.parts).length);
  if (!split.length && !moves.size) return false;
  const gone = r => ({id: r.id, gone: true, mod: (r.mod || 0) + 1});
  const move = (store, re) => {
    const have = new Map(db[store].map(r => [r.id, r])), recs = [];
    for (const r of db[store]) { const n = re(r); if (!n) continue; const o = have.get(n.id); if (!o || (o.mod || 0) < (r.mod || 0)) recs.push(n); recs.push(gone(r)); }
    takeIn(store, recs);
  };
  const place = r => { const to = moves.get(r.id); if (!to) return null; const [sid, ed, n] = to.split("/"); return Object.assign({}, r, {id: to, sid, ed, n: +n}); };
  // the series first, so no book is ever without one
  const holds = new Set([...db.books, ...db.wants].map(r => movedBook(r.id).split("/")[0])), recs = [];
  for (const [s, P, x] of split) {
    const keep = Object.keys(x.parts).filter(k => holds.has(s.id + "-" + k));
    for (const k of keep) {
      const id = s.id + "-" + k, m = partOf(P, k), mine = e => e === k ? "std" : e.startsWith(k + "-") ? e.slice(k.length + 1) : null;
      if (!m || db.series.some(y => y.id === id)) continue;
      recs.push(Object.assign({}, s, asPart(s, k), {id, eds: x.parts[k], goal: only(s.goal, mine), look: only(s.look, mine), mod: s.mod}));
    }
    // (the first series stays if it has books, or if you only follow it)
    const its = e => Object.keys(x.parts).some(k => e === k || e.startsWith(k + "-")) ? null : e;
    recs.push(holds.has(s.id) || !keep.length ? Object.assign({}, s, asPart(s, ""), {eds: x.base, goal: only(s.goal, its), look: only(s.look, its), mod: (s.mod || 0) + 1}) : gone(s));
  }
  takeIn("series", recs);
  move("books", place);
  move("wants", place);
  move("photos", r => { const to = moves.get(r.bid); return to ? Object.assign({}, r, {id: r.id.slice(0, r.id.length - r.bid.length) + to, bid: to}) : null; });
  const line = l => l.map(k => moves.get(k) || k);
  takeIn("cases", db.cases.filter(c => [c.shelves, c.back].some(x => (x || []).some(l => l.some(k => moves.has(k))))).map(c => Object.assign({}, c, {shelves: (c.shelves || []).map(line), back: (c.back || []).map(line), mod: (c.mod || 0) + 1})));
  movePrices(moves);
  touched();
  return true;
}
