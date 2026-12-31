// Everything you keep, on this device (IndexedDB), and in memory while the app is open.
//   series  a series you collect: what it is (lookup.js), its English editions and their volumes, and what you've set for it:
//           {id: "a" + its AniList number (or "x-" + a name), title, author, kind, eds: [{id, name, kind, pub, h, d, t, price, vols}],
//           goal: {edition: false when you're not collecting it}, look (its spines: spines.js), reading, stars, tags, looked (when its books were last checked)}
//   books   a volume you have: {id: series/edition/number, sid, ed, n, qty, cond, paid, val (your own value), print, note, read, added}
//   cases   a bookcase: {id, name, order, size, rows, finish, doors, deep, shelves: [[what's on it]], back: [[...]]} (shelves.js)
//   wants   a volume you're after: {id (as a book's), sid, ed, n, target, note}
//   photos  your own pictures of spines and covers (photos.js)
// A removed record stays as {id, gone: true, mod} so another device can learn it went (sync).
import {useState, useEffect} from "../vendor/hooks.js";

const DB_NAME = "manga-vault", STORES = ["series", "books", "cases", "wants", "photos"];
const PHOTO_DB = "manga-vault-pictures";   // (pictures: a database of their own)
export const db = {series: [], books: [], cases: [], wants: [], photos: [], settings: {}, worth: {}, loaded: false};
const gone = Object.fromEntries(STORES.map(s => [s, new Map()]));
const GONE_KEEP = 120 * 864e5;
export const STORE_NAMES = STORES;
let idb = null, pdb = null, version = 0;
const home = s => s === "photos" ? pdb : idb;
const subs = new Set();
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
const changed = () => { version++; subs.forEach(f => f()); };
export const nudge = changed;
export const dbVersion = () => version;
export function useDb() {
  const [, force] = useState(0);
  const seen = version;
  useEffect(() => { const off = subscribe(() => force(v => v + 1)); if (version !== seen) force(v => v + 1); return off; }, []);
  return db;
}

const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
function openDb(name, stores) {
  return new Promise((res, rej) => {
    const r = indexedDB.open(name, 1);
    r.onupgradeneeded = () => { for (const s of stores) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, {keyPath: s === "meta" ? "k" : "id"}); };
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); res(r.result); };
    r.onerror = () => rej(r.error);
  });
}
const old = () => Date.now() - GONE_KEEP;
function takeLoaded(s, recs) {
  db[s] = recs.filter(x => !x.gone);
  for (const x of recs) if (x.gone && x.mod > old()) gone[s].set(x.id, x);
}
export async function load() {
  const main = STORES.filter(s => s !== "photos");
  try {
    idb = await openDb(DB_NAME, [...main, "meta"]);
    const tx = idb.transaction([...main, "meta"]);
    const [lists, meta] = await Promise.all([Promise.all(main.map(s => req(tx.objectStore(s).getAll()))), req(tx.objectStore("meta").getAll())]);
    main.forEach((s, i) => takeLoaded(s, lists[i]));
    for (const m of meta) if (m.k === "settings") db.settings = m.v || {}; else if (m.k === "worth") db.worth = m.v || {};
  } catch (e) { console.warn("Manga Vault: saving is off on this device", e); }   // (private browsing on some phones: works for this visit only)
  try {
    pdb = await openDb(PHOTO_DB, ["photos", "pics"]);
    takeLoaded("photos", await req(pdb.transaction("photos").objectStore("photos").getAll()));
  } catch (e) { console.warn("Manga Vault: your pictures aren't kept on this device", e); }
  db.loaded = true;
  changed();
}
export async function picsAll() { try { return pdb ? await req(pdb.transaction("pics").objectStore("pics").getAll()) : []; } catch (e) { return []; } }
export function picKeep(pic) { if (pdb) try { pdb.transaction("pics", "readwrite").objectStore("pics").put(pic); } catch (e) { console.warn("Manga Vault: couldn't keep a picture", e); } }
export function picDrop(id) { if (pdb) try { pdb.transaction("pics", "readwrite").objectStore("pics").delete(id); } catch (e) { /* (gone already) */ } }
function write(store, recs) {
  const d = home(store);
  if (!d) return;
  try {
    const tx = d.transaction(store, "readwrite"), os = tx.objectStore(store);
    for (const r of recs) os.put(r);
    if (tx.commit) tx.commit();
  } catch (e) { console.warn("Manga Vault: couldn't save", e); }
}
// Adds or changes records; returns an Undo
export function put(store, recs, quiet) {
  recs = Array.isArray(recs) ? recs : [recs];
  if (!recs.length) return () => {};
  const at = new Map(db[store].map(x => [x.id, x])), before = recs.map(r => at.get(r.id) || null), now = Date.now();
  const saved = recs.map(r => Object.assign({}, r, {mod: now}));
  for (const r of saved) { at.set(r.id, r); gone[store].delete(r.id); }
  db[store] = [...at.values()];
  write(store, saved);
  changed();
  if (!quiet) edits.forEach(f => f());
  return () => {
    const t = Date.now(), back = saved.map((r, i) => before[i] ? Object.assign({}, before[i], {mod: t}) : {id: r.id, gone: true, mod: t}), m = new Map(db[store].map(x => [x.id, x]));
    for (const x of back) if (x.gone) { m.delete(x.id); gone[store].set(x.id, x); } else m.set(x.id, x);
    db[store] = [...m.values()];
    write(store, back);
    changed();
    edits.forEach(f => f());
  };
}
export function remove(store, ids) {
  ids = new Set(Array.isArray(ids) ? ids : [ids]);
  const went = db[store].filter(x => ids.has(x.id)), now = Date.now();
  db[store] = db[store].filter(x => !ids.has(x.id));
  const marks = went.map(x => ({id: x.id, gone: true, mod: now}));
  for (const m of marks) gone[store].set(m.id, m);
  write(store, marks);
  changed();
  edits.forEach(f => f());
  return () => put(store, went);
}
function writeMeta(k, v) { if (!idb) return; try { idb.transaction("meta", "readwrite").objectStore("meta").put({k, v}); } catch (e) { /* (saving off) */ } }
export function setSetting(k, v) {
  const shared = SHARED.includes(k);
  db.settings = Object.assign({}, db.settings, {[k]: v}, shared ? {[k + "Mod"]: Date.now()} : {});
  writeMeta("settings", db.settings);
  changed();
  if (shared) edits.forEach(f => f());
}
// the collection's value each day it was opened (for the line on the Value screen)
export function noteWorth(day, value) {
  if (db.worth[day] === value) return;
  const w = Object.assign({}, db.worth, {[day]: value}), days = Object.keys(w).sort();
  while (days.length > 400) delete w[days.shift()];
  db.worth = w;
  writeMeta("worth", w);
}
const DAY = /^\d{4}-\d\d-\d\d$/;
export function takeInWorth(w) {
  if (!w || typeof w !== "object") return;
  let add = null;
  for (const [d, v] of Object.entries(w)) if (DAY.test(d) && typeof v === "number" && isFinite(v) && db.worth[d] == null) (add = add || {})[d] = v;
  if (!add) return;
  const all = Object.assign({}, db.worth, add), days = Object.keys(all).sort();
  while (days.length > 400) delete all[days.shift()];
  db.worth = all;
  writeMeta("worth", all);
  changed();
}
export const worthNewerHere = w => Object.keys(db.worth).some(d => !w || typeof w !== "object" || w[d] == null);

// ---------- for sync.js ----------
export const everything = store => db[store].concat([...gone[store].values()]);
export function takeIn(store, recs) {
  if (!recs.length) return;
  const m = new Map(db[store].map(x => [x.id, x]));
  for (const r of recs) if (r.gone) { m.delete(r.id); gone[store].set(r.id, r); } else { m.set(r.id, r); gone[store].delete(r.id); }
  db[store] = [...m.values()];
  write(store, recs);
  changed();
}
// settings both devices share, each with when it last changed (the newer one wins)
const SHARED = ["room", "ownRoom", "arrange", "unit", "shops", "worthBy", "picks"];
export const sharedSettings = () => {
  const o = {};
  for (const k of SHARED) { o[k] = db.settings[k]; o[k + "Mod"] = db.settings[k + "Mod"] || 0; }
  return o;
};
export function takeInSettings(s) {
  if (!s) return;
  let next = null;
  for (const k of SHARED) if (s[k] && (s[k + "Mod"] || 0) > (db.settings[k + "Mod"] || 0)) next = Object.assign(next || Object.assign({}, db.settings), {[k]: s[k], [k + "Mod"]: s[k + "Mod"]});
  if (next) { db.settings = next; writeMeta("settings", db.settings); changed(); }
}
export const newerHere = s => SHARED.some(k => (db.settings[k + "Mod"] || 0) > ((s || {})[k + "Mod"] || 0));
const edits = new Set();
export const touched = () => edits.forEach(f => f());
export const onEdit = f => { edits.add(f); return () => edits.delete(f); };
