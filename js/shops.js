// Where to buy: each shop, opened at the right search. On a phone, the link opens the shop's app when it's installed.
import {db, setSetting} from "./store.js";
import {ranges} from "./ui.js";
const E = encodeURIComponent;
export const SHOPS = {
  amazon: ["Amazon", q => "https://www.amazon.com/s?k=" + E(q) + "&i=stripbooks"], ebay: ["eBay", q => "https://www.ebay.com/sch/i.html?_sacat=0&_sop=15&_nkw=" + E(q)],
  bn: ["Barnes & Noble", q => "https://www.barnesandnoble.com/search?q=" + E(q)], bam: ["Books-A-Million", q => "https://www.booksamillion.com/search?query=" + E(q)], kino: ["Kinokuniya", q => "https://usa.kinokuniya.com/search?type=product&q=" + E(q)],
  ist: ["InStockTrades", q => "https://www.instocktrades.com/search?term=" + E(q)], thrift: ["ThriftBooks", q => "https://www.thriftbooks.com/browse/?b.search=" + E(q)], hpb: ["Half Price Books", q => "https://www.hpb.com/search?q=" + E(q)], abe: ["AbeBooks", q => "https://www.abebooks.com/servlet/SearchResults?sts=t&kn=" + E(q)],
  mercari: ["Mercari", q => "https://www.mercari.com/search/?keyword=" + E(q)], target: ["Target", q => "https://www.target.com/s?searchTerm=" + E(q)], walmart: ["Walmart", q => "https://www.walmart.com/search?q=" + E(q)]
};
const FIRST = ["amazon", "ebay", "ist", "bn", "thrift"];
export const myShops = () => (db.settings.shops && db.settings.shops.length ? db.settings.shops : FIRST).filter(k => SHOPS[k]);
export const setShops = l => setSetting("shops", l);
const tidy = s => s.replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}\s'.:&-]/gu, " ").replace(/\s+/g, " ").trim();
const edWords = (s, e) => e.id === "std" ? (e.kind === "novel" ? "light novel" : "manga") : e.name.startsWith(s.title) ? "" : e.name;
const base = (s, e) => e && e.id !== "std" && e.name.startsWith(s.title) ? e.name : s.title;
// one volume; a search by name, which finds every copy (an ISBN misses used ones)
export const volumeQuery = (s, e, v) => tidy(base(s, e) + " " + (e.kind === "omnibus" || e.kind === "deluxe" ? edWords(s, e) + " " : e.kind === "novel" ? "light novel " : "") + (e.kind === "box" ? "box set " : "vol ") + v.n);
export const setQuery = (s, e) => tidy(base(s, e) + " " + edWords(s, e));
// several at once: "Fire Force manga lot"; the volumes wanted in words, for a message
export const lotQuery = (s, e) => tidy(base(s, e) + " " + (e.kind === "single" ? "manga" : edWords(s, e)) + " lot");
// these sell everything: the word "manga" keeps the figures, Blu-rays and fireplaces out
const EVERYTHING = ["ebay", "mercari", "target", "walmart"];
const wide = q => /\b(?:manga|novel|omnibus|edition|box set)\b/i.test(q) ? q : q + " manga";
export const linkTo = (shop, q) => SHOPS[shop][1](EVERYTHING.includes(shop) ? wide(q) : q);
export const soldLink = q => "https://www.ebay.com/sch/i.html?_sacat=0&LH_Sold=1&LH_Complete=1&_sop=13&_nkw=" + E(q);
export const compareLink = isbn => "https://www.bookfinder.com/isbn/" + isbn + "/";
export const wantList = list => list.map(({s, e, missing}) => s.title + (e.id === "std" ? "" : " (" + e.name + ")") + ": " + ranges(missing.map(v => v.n))).join("\n");
