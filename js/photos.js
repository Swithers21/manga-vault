// Your own pictures of your books: real spines, cut from a photo of your shelf (cutter.js), and covers. Each is kept on
// this device and, with sync on, in a "Manga Vault pictures" folder in your Google Drive, so your other devices show it too.
//   db.photos: {id: "sp:" + book (a spine) or "cv:" + book (a cover), bid, v (which picture), file (its Drive copy), name, ar (width over height)}
import {db, subscribe, nudge, put, remove, picsAll, picKeep, picDrop} from "./store.js";
import {movedBook} from "./parts.js";

const TRASH_KEY = "mgv.photoTrash", pics = new Map(), urls = new Map();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const spinePic = bid => { const u = urls.get("sp:" + bid); return u ? u.url : null; };
export const coverPic = bid => { const u = urls.get("cv:" + bid); return u ? u.url : null; };
export const spineShape = bid => { const u = urls.get("sp:" + bid); return u ? u.ar : null; };
let seen = null;
function refresh() {
  if (seen === db.photos && ![...pics.values()].some(p => p.fresh)) return;
  seen = db.photos;
  const recs = new Map(db.photos.map(r => [r.id, r]));
  for (const [id, pic] of [...pics]) if (!recs.has(id)) {
    // (a book that's now in a series of its own takes its picture along: split.js)
    const to = id.slice(0, 3) + movedBook(id.slice(3)), r = to !== id && recs.get(to);
    if (r && r.v === pic.v && !pics.has(to)) { pics.set(to, {id: to, v: pic.v, blob: pic.blob}); picKeep({id: to, v: pic.v, blob: pic.blob}); }
    pics.delete(id); picDrop(id);
  }
  for (const [id, u] of [...urls]) { const pic = pics.get(id); if (!pic || pic.v !== u.v) { URL.revokeObjectURL(u.url); urls.delete(id); } }
  for (const r of db.photos) { const pic = pics.get(r.id); if (pic) delete pic.fresh; if (pic && !urls.has(r.id)) urls.set(r.id, {v: pic.v, ar: r.ar || null, url: URL.createObjectURL(pic.blob)}); }
}
let started = false;
export async function startPhotos() {
  if (started) return;
  started = true;
  for (const pic of await picsAll()) if (pic.id !== "wall") pics.set(pic.id, pic);   // (the wall: wallpaper.js)
  subscribe(refresh);
  seen = null;
  refresh();
  nudge();
}
// new pictures: [{kind: "sp" | "cv", bid, blob, name, ar}]; returns an Undo
export function savePictures(list) {
  const recs = [];
  for (const p of list) {
    const id = p.kind + ":" + p.bid, before = db.photos.find(r => r.id === id), pic = {id, v: uid(), blob: p.blob};
    if (before && before.file) trashLater(before.file);
    pics.set(id, Object.assign({fresh: true}, pic));
    picKeep(pic);
    recs.push({id, bid: p.bid, v: pic.v, file: null, name: p.name || p.bid, ar: p.ar || null});
  }
  put("photos", recs);
  return () => remove("photos", recs.map(r => r.id));
}
export function removePictures(ids) {
  for (const id of ids) { const r = db.photos.find(x => x.id === id); if (r && r.file) trashLater(r.file); }
  remove("photos", ids);
}
// ---------- for sync.js ----------
const readTrash = () => { try { return JSON.parse(localStorage.getItem(TRASH_KEY) || "[]"); } catch (e) { return []; } };
const keepTrash = l => { try { localStorage.setItem(TRASH_KEY, JSON.stringify(l)); } catch (e) { /* (storage off) */ } };
function trashLater(file) { const l = readTrash(); if (!l.includes(file)) keepTrash(l.concat(file)); }
export const toTrash = readTrash;
export const trashDone = file => keepTrash(readTrash().filter(f => f !== file));
export const toSend = () => db.photos.filter(r => !r.file && pics.has(r.id) && pics.get(r.id).v === r.v).map(r => ({rec: r, blob: pics.get(r.id).blob}));
export function sent(rec, file) {
  const now = db.photos.find(r => r.id === rec.id);
  if (now && now.v === rec.v) put("photos", Object.assign({}, now, {file})); else trashLater(file);
}
export function sendAgain() { const l = db.photos.filter(r => r.file && pics.has(r.id) && pics.get(r.id).v === r.v); if (l.length) put("photos", l.map(r => Object.assign({}, r, {file: null}))); }
export const toFetch = () => db.photos.filter(r => r.file && (!pics.has(r.id) || pics.get(r.id).v !== r.v));
export function fetched(rec, blob) {
  const now = db.photos.find(r => r.id === rec.id);
  if (!now || now.v !== rec.v) return;
  pics.set(rec.id, {id: rec.id, v: rec.v, blob, fresh: true});
  picKeep({id: rec.id, v: rec.v, blob});
  nudge();
}
