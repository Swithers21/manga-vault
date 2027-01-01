// How each book's spine looks on the shelf. Your own picture of it, when there is one (photos.js). Until then it's drawn:
// the volume's own cover art and colors, its title and number, laid out the way its publisher does it, at its real size.
import {html, useMemo} from "./ui.js";
import {db, put, nudge} from "./store.js";
import {picture, isbnPicture, amazonPicture} from "./lookup.js";
import {whole, seriesOf} from "./books.js";
import {spinePic, coverPic} from "./photos.js";
import {sizeOf, thickOf, likeYours} from "./shelves.js";

// ---------- lettering ----------
export const FONTS = {dela: ["Dela Gothic One", "Heavy"], anton: ["Anton", "Tall"], bowlby: ["Bowlby One", "Round and loud"], bangers: ["Bangers", "Comic"], reggae: ["Reggae One", "Battle"], rocknroll: ["RocknRoll One", "Upbeat"], potta: ["Potta One", "Brush"], bebas: ["Bebas Neue", "Poster"], oswald: ["Oswald", "Narrow"], bungee: ["Bungee", "Sign"],
  righteous: ["Righteous", "Retro"], cinzel: ["Cinzel", "Roman"], metamorphous: ["Metamorphous", "Fantasy"], antique: ["Zen Antique", "Antique"], shippori: ["Shippori Mincho B1", "Mincho"], fraktur: ["UnifrakturCook", "Blackletter"]};
const BY_GENRE = [[/Horror/, ["shippori", "fraktur", "antique"]], [/Mecha|Sci-Fi/, ["bungee", "oswald", "bebas"]], [/Action|Sports/, ["anton", "dela", "bowlby", "reggae", "bangers"]], [/Fantasy/, ["cinzel", "metamorphous", "antique", "reggae"]], [/Romance|Mahou Shoujo/, ["rocknroll", "righteous", "potta"]], [/Comedy|Slice of Life/, ["rocknroll", "potta", "righteous", "bowlby"]], [/./, ["dela", "oswald", "antique", "bebas"]]];
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const fontFor = s => { const g = (s.genres || []).join(" ") || "x", list = BY_GENRE.find(x => x[0].test(g))[1]; return list[hash(s.part ? s.id.slice(0, -s.part.length - 1) : s.id) % list.length]; };
const ready = new Set();
let ctx = null;
const wide = new Map();
function widthIn(font, text) {
  const key = font + "|" + text;
  if (wide.has(key)) return wide.get(key);
  const fam = FONTS[font][0];
  if (!ready.has(font)) {
    ready.add(font);
    if (document.fonts && document.fonts.load) document.fonts.load("40px '" + fam + "'").then(() => { for (const k of [...wide.keys()]) if (k.startsWith(font + "|")) wide.delete(k); specs.clear(); nudge(); }, () => {});
  }
  ctx = ctx || document.createElement("canvas").getContext("2d");
  ctx.font = "100px '" + fam + "', sans-serif";
  const w = ctx.measureText(text).width / 100;
  wide.set(key, w);
  return w;
}

// ---------- colors ----------
const rgb = c => { const m = /^#(..)(..)(..)/.exec(c || ""); return m ? m.slice(1).map(x => parseInt(x, 16)) : [90, 100, 114]; };
const hex = a => "#" + a.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
const lum = c => { const [r, g, b] = rgb(c).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
// a color that can be read on another: moved toward black or white until it can
export function readable(c, bg, need = 3.2) { const to = lum(bg) > 0.3 ? "#000000" : "#ffffff"; for (let t = 0; t <= 1; t += 0.1) { const m = mix(c, to, t); if (contrast(m, bg) >= need) return m; } return to; }

// ---------- layouts ----------
export const LAYOUTS = {jump: "White, with the cover's art", band: "Color, with the cover's art", dark: "Black, with the cover's art", art: "Cover art all the way", foil: "Cloth and foil", novel: "Light novel", split: "Two colors", strip: "One picture across the set", plain: "Plain"};
const layoutFor = (s, e) => e.kind === "deluxe" && e.id !== "special" ? "foil" : e.kind === "box" ? "art" : e.kind === "novel" ? "novel" : e.kind === "omnibus" ? "band" : ({"VIZ Media": "jump", Kodansha: "band", "Dark Horse": "dark", "Yen Press": "split", "Seven Seas": "art", "Square Enix": "jump", "One Peace Books": "jump", Vertical: "band", TOKYOPOP: "split"})[e.pub] || ["jump", "band", "split"][hash(s.part ? s.id.slice(0, -s.part.length - 1) : s.id) % 3];
export const lookOf = (s, e) => Object.assign({layout: layoutFor(s, e), font: fontFor(s), color: ""}, s.look && s.look[e.id]);
const shortTitle = t => { const m = t.split(/\s*[:–—]\s+|:\s*/)[0]; return m.length >= 4 && t.length > 24 ? m : t; };
// the title in one line or two, as big as fits: {lines, size}
function fit(font, text, len, across) {
  const one = Math.min(across * 0.74, len / Math.max(0.1, widthIn(font, text)));
  const words = text.split(" ");
  let best = {lines: [text], size: one};
  if (words.length > 1 && one < across * 0.5) for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" "), b = words.slice(i).join(" "), size = Math.min(across * 0.4, len / Math.max(widthIn(font, a), widthIn(font, b)));
    if (size > best.size) best = {lines: [a, b], size};
  }
  return best;
}
const specs = new Map();
let specsFor = null, specsAt = 1;
export function specOf(id) {
  if (specsFor !== db.series || specsAt !== likeYours()) { specsFor = db.series; specsAt = likeYours(); specs.clear(); }
  if (specs.has(id)) return specs.get(id);
  const b = db.books.find(x => x.id === id);
  if (!b) return null;
  const {s, e, v} = whole(b), z = sizeOf(id);
  if (!s || !e) return {w: 1.6, h: 19, bg: "#777777", title: "", n: b.n, plain: true};
  const look = lookOf(s, e), own = (v && v.c) || [], main = look.color || own[0] || s.color || "#5b6472", second = own[1] || mix(main, "#000000", 0.45), dark = lum(main) < 0.16;
  const w = z.w, h = z.h, o = {id, w, h, n: v && v.n != null ? v.n : b.n, layout: look.layout, font: FONTS[look.font] ? look.font : "dela", pub: ({"VIZ Media": "VIZ", "Yen Press": "Yen", "Seven Seas": "7 Seas", "Dark Horse": "DH", "One Peace Books": "OPB", "Square Enix": "SQEX", Kodansha: "KC"})[e.pub] || (e.pub || "").split(" ")[0].slice(0, 6), qty: b.qty || 1, title: s.title, vol: v, e};
  const art = {jump: 5, band: 5.6, dark: 6, split: 4.4, novel: 4.6}[look.layout] || 0;
  // (the set's lettering lines up from book to book, though some are thicker than others)
  const et = thickOf(e) * likeYours(), near = et && Math.abs(w - et) / et < 0.4, base = near ? Math.min(et, w * 1.12) : w, even = near ? et : w;
  o.art = Math.min(art, even * 3.4);
  o.numH = Math.min(3, Math.max(1.5, even * 0.95));
  if (look.layout === "jump") Object.assign(o, {bg: "#f6f4ee", ink: readable(main, "#f6f4ee"), numBg: readable(main, "#ffffff", 4), numInk: "#ffffff"});
  else if (look.layout === "band") Object.assign(o, {bg: main, ink: lum(main) > 0.45 ? "#16130f" : "#ffffff", numBg: "transparent", numInk: lum(main) > 0.45 ? "#16130f" : "#ffffff"});
  else if (look.layout === "dark") Object.assign(o, {bg: "#171514", ink: readable(main, "#171514", 4.5), numBg: "transparent", numInk: "#f3efe8"});
  else if (look.layout === "split") Object.assign(o, {bg: "#f4f2ee", ink: "#1a1716", numBg: readable(main, "#ffffff", 3), numInk: "#ffffff", top: readable(main, "#ffffff", 3)});
  else if (look.layout === "novel") Object.assign(o, {bg: mix(main, "#ffffff", 0.86), ink: readable(main, "#ffffff", 6), numBg: "transparent", numInk: readable(main, "#ffffff", 6)});
  else if (look.layout === "foil") { const cloth = dark || look.color ? mix(main, "#000000", 0.35) : mix(main, "#0d0b0a", 0.82); Object.assign(o, {bg: cloth, ink: lum(main) > 0.1 && !dark ? readable(mix(main, "#ffe2a0", 0.35), cloth, 5) : "#d9b765", numBg: "transparent", numInk: "#d9b765", numH: w * 0.8}); }
  else if (look.layout === "plain") Object.assign(o, {bg: main, ink: lum(main) > 0.4 ? "#16130f" : "#ffffff", numBg: "transparent", numInk: lum(main) > 0.4 ? "#16130f" : "#ffffff"});
  else Object.assign(o, {bg: mix(main, "#000000", 0.25), ink: "#ffffff", numBg: "rgba(0,0,0,.55)", numInk: "#ffffff", over: true});
  o.second = second;
  const text = shortTitle(e.id !== "std" && e.name.startsWith(s.title) ? e.name.split(", ")[0] : s.title), len = h - o.numH - 0.9 - o.art - 1.5;
  Object.assign(o, fit(o.font, text, Math.max(3, len), base));
  o.numS = Math.min(even * 0.62, w * 0.8 / Math.max(0.3, widthIn(o.font, String(o.n))));
  o.titleAt = o.numH + 0.7;
  o.titleLen = Math.max(3, len);
  if (look.layout === "strip") {
    // (where in the set's one picture this volume is)
    const set = db.books.filter(x => x.sid === s.id && x.ed === e.id).sort((x, y) => x.n - y.n);
    let at = 0;
    for (const x of set) { if (x.id === id) break; at += sizeOf(x.id).w; }
    o.strip = {url: s.banner || picture((e.vols.find(x => x.img) || {}).img, 500) || s.cover, at, all: set.reduce((t, x) => t + sizeOf(x.id).w, 0), banner: !!s.banner};
  }
  specs.set(id, o);
  return o;
}
export const artOf = o => (coverPic(o.id)) || (o.vol && (amazonPicture(o.vol.isbn) || picture(o.vol.img, 160) || isbnPicture(o.vol.isbn, o.e.pub))) || null;

const css = u => "url(\"" + String(u).replace(/["\\\n]/g, "") + "\")";
// One spine. far: seen from across the room, so only its colors; else its art and lettering
export function Spine({id, far, lean, onPress, picked, lift, label, extra}) {
  const o = specOf(id), pic = spinePic(id);
  if (!o) return null;
  const b = o.e ? o : null, style = "--w:" + o.w + ";--h:" + o.h + ";--bg:" + o.bg + ";--ink:" + (o.ink || "#fff") + ";--num:" + (o.numBg || "transparent") + ";--numi:" + (o.numInk || "#fff") + ";--top:" + (o.top || (o.numBg && o.numBg[0] === "#" ? o.numBg : o.bg)) + ";--c2:" + (o.art || o.layout === "art" ? o.second : o.bg);
  const cls = "sp l-" + (o.layout || "plain") + (far ? " far" : "") + (lean ? " lean" : "") + (picked ? " picked" : "") + (lift ? " lift" : "") + (pic ? " real" : "");
  const inside = pic ? html`<img class="sp-pic" src=${pic} alt="" draggable=${false}/>` : far ? html`<i class="sp-dab" style=${"background:" + o.ink}></i>` : html`<${Drawn} o=${o}/>`;
  return html`<button type="button" class=${cls} style=${style} data-k=${id} aria-label=${label || (b ? o.title + (o.e.id === "std" ? "" : ", " + o.e.name) + ", volume " + o.n : "Book")} onClick=${onPress} ...${extra || {}}>${inside}${o.qty > 1 && !far ? html`<span class="sp-qty">×${o.qty}</span>` : null}</button>`;
}
function Drawn({o}) {
  const art = o.art || o.layout === "art" ? artOf(o) : null, fam = "font-family:'" + FONTS[o.font || "dela"][0] + "'";
  return html`
    ${o.strip ? html`<span class="sp-strip" style=${"background-image:" + css(o.strip.url) + ";--at:" + o.strip.at + ";--all:" + o.strip.all}></span>` : null}
    ${o.layout === "art" && art ? html`<span class="sp-full" style=${"background-image:" + css(art)}></span>` : null}
    ${o.layout === "split" ? html`<span class="sp-top"></span>` : null}
    ${o.art && art ? html`<span class="sp-art" style=${"--a:" + o.art + ";background-image:" + css(art)}></span>` : null}
    <span class="sp-n" style=${"--nh:" + o.numH + ";--ns:" + o.numS + ";" + fam}>${o.n}</span>
    <span class="sp-t" style=${"--at:" + o.titleAt + ";--len:" + o.titleLen + ";--fs:" + o.size + ";" + fam}>${o.lines.map(l => html`<span>${l}</span>`)}</span>
    <span class="sp-p" style=${"--ps:" + Math.min(0.62, o.w * 0.26)}>${o.pub}</span>`;
}

// ---------- each volume's colors, from its cover ----------
// Two: the strongest color on it, and the next one that's different. Kept with the volume.
export function twoColors(data) {
  const bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, k = (r >> 5) + "," + (g >> 5) + "," + (b >> 5);
    const e = bins.get(k) || {r: 0, g: 0, b: 0, n: 0, s: 0};
    e.r += r; e.g += g; e.b += b; e.n++; e.s += sat * (mx / 255);
    bins.set(k, e);
  }
  const list = [...bins.values()].map(e => ({c: [e.r / e.n, e.g / e.n, e.b / e.n], w: Math.sqrt(e.n) * (0.12 + (e.s / e.n) ** 1.3)})).sort((a, b) => b.w - a.w);
  if (!list.length) return null;
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), first = list[0], next = list.find(x => far(x.c, first.c) > 90) || first;
  return [hex(first.c), hex(next.c)];
}
async function colorsOf(url) {
  const r = await fetch(url, {mode: "cors"});
  if (!r.ok) throw new Error("no picture");
  const bmp = await createImageBitmap(await r.blob()), c = document.createElement("canvas");
  c.width = 24; c.height = 36;
  const x = c.getContext("2d", {willReadFrequently: true});
  x.drawImage(bmp, 0, 0, 24, 36);
  return twoColors(x.getImageData(0, 0, 24, 36).data);
}
let coloring = false;
const tried = new Set();
export async function colorBooks() {
  if (coloring || navigator.onLine === false) return;
  coloring = true;
  try {
    for (const s0 of [...db.series]) {
      const want = [];
      for (const b of db.books.filter(x => x.sid === s0.id)) { const {e, v} = whole(b); if (v && !v.c && v.img && !tried.has(v.img)) want.push([e.id, v]); }
      if (!want.length) continue;
      const got = new Map(), work = want.slice();
      await Promise.all(Array.from({length: 5}, async () => { while (work.length) { const [ed, v] = work.shift(); tried.add(v.img); try { const c = await colorsOf(picture(v.img, 100)); if (c) got.set(ed + "/" + v.n, c); } catch (x) { /* (that shop's pictures can't be read: the series' color) */ } } }));
      const s = seriesOf(s0.id);
      if (s && got.size) put("series", Object.assign({}, s, {eds: s.eds.map(e => Object.assign({}, e, {vols: e.vols.map(v => got.has(e.id + "/" + v.n) ? Object.assign({}, v, {c: got.get(e.id + "/" + v.n)}) : v)}))}));
    }
  } finally { coloring = false; }
}
