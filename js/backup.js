// A copy of everything you keep, as one file, and bringing one back in. Nothing here is ever replaced by something older:
// each record keeps the newer of the two.
import {db, everything, takeIn, STORE_NAMES, sharedSettings, takeInSettings, takeInWorth, touched} from "./store.js";
import {merge} from "./sync.js";
import {plural, today} from "./ui.js";
import {splitSequels} from "./split.js";

export const APP = "Manga Vault";
export function backupNow() {
  const stores = {};
  for (const s of STORE_NAMES) if (s !== "photos") stores[s] = everything(s);
  return {app: APP, format: 1, saved: new Date().toISOString(), stores, settings: sharedSettings(), worth: db.worth};
}
export async function saveFile(blob, name) {
  const file = typeof File === "function" ? new File([blob], name, {type: blob.type}) : null;
  if (file && navigator.canShare && navigator.canShare({files: [file]}) && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({files: [file]}); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export const saveBackup = () => saveFile(new Blob([JSON.stringify(backupNow())], {type: "application/json"}), "Manga Vault backup " + today() + ".json");
export async function takeFile(file) {
  let o = null;
  try { o = JSON.parse(await file.text()); } catch (e) { /* (below) */ }
  return takeBackup(o);
}
export function takeBackup(o) {
  if (!o || o.app !== APP || !o.stores) throw new Error("That isn't a Manga Vault backup.");
  const said = [], words = {series: "series", books: "book", cases: "bookcase", wants: "want"};
  for (const s of STORE_NAMES) {
    const recs = Array.isArray(o.stores[s]) ? o.stores[s].filter(r => r && r.id) : [];
    if (s === "photos" || !recs.length) continue;
    const fresh = merge(everything(s), recs).toHere;
    takeIn(s, fresh);
    const n = fresh.filter(r => !r.gone).length;
    if (n) said.push(s === "series" ? n + " series" : plural(n, words[s]));
  }
  splitSequels();
  if (o.settings) takeInSettings(o.settings);
  if (o.worth) takeInWorth(o.worth);
  touched();
  return said.length ? "Added " + said.join(", ") : "Everything in that file is here already";
}
