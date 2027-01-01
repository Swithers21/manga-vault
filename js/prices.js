// Market prices, from PriceCharting (what books really sold for on eBay), asked from this device with your own key. The
// key stays on this device. A call a second; answers are kept a month. Without a key: cover prices, or your own numbers.
import {useState, useEffect} from "../vendor/hooks.js";
const KEY = "mgv.pcKey", CACHE = "mgv.pc", TTL = 30 * 864e5;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
let cache = null;
const all = () => cache || (cache = read(CACHE, {}) || {});
export const pcKey = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
export function setPcKey(k) { try { if (k) localStorage.setItem(KEY, k.trim()); else localStorage.removeItem(KEY); } catch (e) { /* (storage off) */ } status.bad = ""; tell(); }
export const status = {busy: 0, done: 0, of: 0, bad: ""};
const subs = new Set(), tell = () => subs.forEach(f => f());
export function usePrices() { const [, f] = useState(0); useEffect(() => { const g = () => f(v => v + 1); subs.add(g); return () => subs.delete(g); }, []); return status; }
export const marketOf = id => { const c = all()[id]; return c && c.p != null ? c.p : null; };
export function movePrices(moves) { const c = all(); let n = 0; for (const [a, b] of moves) if (c[a]) { c[b] = c[a]; delete c[a]; n++; } if (n) try { localStorage.setItem(CACHE, JSON.stringify(c)); } catch (e) { /* (full) */ } }
export const marketInfo = id => all()[id] || null;
const plain = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
// the right one of PriceCharting's answers: same series, same volume, same edition, a comic book rather than a game or card
export function matchPrice(list, {title, n, edition}) {
  const t = plain(title), num = new RegExp("(?:vol|volume|omnibus|book|#)\\s*0*" + n + "(?:\\s|$)"), wants = /omnibus|3 in 1|2 in 1|vizbig|black/.test(plain(edition)) ? "omnibus" : /deluxe|collector|definitive|perfect|colossal|fullmetal|hardcover/.test(plain(edition)) ? "deluxe" : "";
  const good = (list || []).filter(p => /comic/i.test(p["console-name"] || p.genre || "")).map(p => ({p, name: plain(p["product-name"]), con: plain(p["console-name"])}))
    .filter(x => (x.con.includes(t) || x.name.includes(t)) && num.test(x.name.replace(/\b(19|20)\d\d\b/g, "")) && !/japanese/.test(x.name + x.con))
    .filter(x => { const o = /omnibus|3 in 1|vizbig/.test(x.name + x.con), d = /deluxe|hardcover|collector/.test(x.name + x.con); return wants === "omnibus" ? o : wants === "deluxe" ? d : !o && !d; });
  const priced = good.filter(x => +x.p["loose-price"] > 0);
  // (more than one printing: the cheapest, since the dear one is a first printing)
  return priced.sort((a, b) => a.p["loose-price"] - b.p["loose-price"])[0] || null;
}
let at = 0;
async function ask(q) {
  const wait = at + 1100 - Date.now();
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  at = Date.now();
  const r = await fetch("https://www.pricecharting.com/api/products?q=" + encodeURIComponent(q) + "&t=" + encodeURIComponent(pcKey())), j = await r.json().catch(() => null);
  if (j && /token|subscri/i.test(String(j["error-message"] || ""))) { const e = new Error("PriceCharting didn't accept your key."); e.key = true; throw e; }
  if (!r.ok || !j) throw new Error("PriceCharting didn't answer.");
  return j.products || [];
}
let stop = false;
export const stopPrices = () => { stop = true; };
// books: [{id, title, n, edition}]; only those not asked about this month, unless fresh
export async function fetchPrices(books, fresh) {
  if (status.busy || !pcKey()) return;
  const c = all(), due = books.filter(b => fresh || !c[b.id] || Date.now() - c[b.id].t > TTL);
  Object.assign(status, {busy: 1, done: 0, of: due.length, bad: ""});
  stop = false; tell();
  try {
    for (const b of due) {
      if (stop) break;
      const m = matchPrice(await ask(b.title + " " + (/^volumes$|^light novel$/i.test(b.edition) ? "" : b.edition + " ") + "vol " + b.n), b);
      c[b.id] = m ? {t: Date.now(), p: Math.round(+m.p["loose-price"]) / 100, name: m.p["product-name"], pc: m.p.id} : {t: Date.now(), p: null};
      status.done++; tell();
    }
  } catch (e) { status.bad = e.message; }
  try { localStorage.setItem(CACHE, JSON.stringify(c)); } catch (e) { /* (full: kept for this visit) */ }
  status.busy = 0; tell();
}
