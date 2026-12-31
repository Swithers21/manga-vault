// Pieces every screen uses: the html`` template tag, icons, money and dates, sheets, covers.
import {h, render, Fragment, Component} from "../vendor/preact.js";
import {useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect} from "../vendor/hooks.js";
import htm from "../vendor/htm.js";
import {picture, isbnPicture, amazonPicture} from "./lookup.js";
import {coverPic} from "./photos.js";

export const html = htm.bind(h);
export {h, render, Fragment, Component, useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect};

const usd0 = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", maximumFractionDigits: 0}), usd2 = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
export const money = v => v == null || !isFinite(v) ? "–" : usd2.format(v);
export const moneyBig = v => v == null || !isFinite(v) ? "–" : Math.abs(v) >= 1000 ? usd0.format(v) : usd2.format(v);
export const moneyAbout = v => v == null || !isFinite(v) ? "–" : usd0.format(v);
export const plural = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : (many || one + "s"));
export const round2 = v => Math.round(v * 100) / 100;
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const today = () => iso(new Date());
export const daysFrom = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
export const fmtDate = x => { x = String(x || ""); if (/^\d{4}$/.test(x)) return x; const d = new Date(x.length === 10 ? x + "T12:00:00" : x); return isNaN(d) ? "" : d.toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric"}); };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
// 1, 2, 3, 7: "1–3, 7"; and back
export function ranges(ns) {
  const out = [];
  ns = [...ns].sort((a, b) => a - b);
  for (let i = 0; i < ns.length; i++) { let j = i; while (ns[j + 1] === ns[j] + 1) j++; out.push(j > i + 1 ? ns[i] + "–" + ns[j] : j > i ? ns[i] + ", " + ns[j] : String(ns[i])); i = j; }
  return out.join(", ");
}
export function readRanges(text) {
  const out = new Set();
  for (const m of String(text || "").matchAll(/(\d+(?:\.\d+)?)\s*(?:[-–—~]|to|through)\s*(\d+)|(\d+(?:\.\d+)?)/gi)) {
    if (m[3] != null) out.add(+m[3]); else { const a = +m[1], b = +m[2]; if (b >= a && b - a < 400) for (let n = a; n <= b; n++) out.add(n); }
  }
  return [...out].sort((a, b) => a - b);
}

// ---------- icons (24px, drawn with lines) ----------
const ICONS = {
  shelf: "M4 3.5v17M20 3.5v17M4 11h16M4 19h16M7 11V5.5h2.6V11M9.6 11V4.5h2.8V11M14 11l1.6-5.8 2.4.7L16.6 11M7 19v-5h3v5M10 19v-6h2.6v6",
  series: "M5 4.5h5v15H5zM10 4.5h5v15h-5zM15.6 5.4l3.6-1 3.3 13.9M7.5 8v3M12.5 8v3",
  shop: "M4 8.5h16l-1.3 11a1.5 1.5 0 0 1-1.5 1.3H6.8a1.5 1.5 0 0 1-1.5-1.3zM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5",
  value: "M4 20h16M6.5 16.5l4-5 3.5 3 4.5-7M15 7.5h3.5V11",
  pick: "M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01",
  plus: "M12 5v14M5 12h14", minus: "M5 12h14", search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.8-4.8", back: "M15 5l-7 7 7 7", chevron: "M9 5l7 7-7 7", close: "M6 6l12 12M18 6L6 18",
  room: "M3.5 20.5v-9L12 4l8.5 7.5v9M3.5 20.5h17M9 20.5V14h6v6.5", gear: "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8",
  move: "M12 3v18M3 12h18M12 3l-2.5 2.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5",
  camera: "M4 8.5a1.5 1.5 0 0 1 1.5-1.5h2.3l1.5-2.5h5.4l1.5 2.5h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  barcode: "M4 6v12M7 6v12M10 6v9M12.5 6v9M15 6v12M18 6v9M20 6v12", calendar: "M4.5 6h15v14h-15zM4.5 10h15M8 3.5V7M16 3.5V7M8 13.5h3v3H8z", check: "M5 12.5l4.5 4.5L19 7.5", star: "M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z",
  filter: "M4 5.5h16l-6.2 7.4v5.4l-3.6 1.9v-7.3z", sort: "M8 4.5v15M4.5 16L8 19.5l3.5-3.5M16 19.5v-15M12.5 8L16 4.5l3.5 3.5", link: "M14 5h5v5M19 5l-8 8M10 6H6a1.5 1.5 0 0 0-1.5 1.5V18A1.5 1.5 0 0 0 6 19.5h10.5A1.5 1.5 0 0 0 18 18v-4",
  trash: "M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13", list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01", grid: "M4 4.5h7v7H4zM13 4.5h7v7h-7zM4 13.5h7v7H4zM13 13.5h7v7h-7z", palette: "M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-1 .8-1.7 1.8-1.7h2.2a3.7 3.7 0 0 0 3.7-3.7C20.5 6.9 16.7 3.5 12 3.5zM7.5 11.5h.01M9.5 7.5h.01M14.5 7.5h.01",
  book: "M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13", copy: "M8.5 8.5h11v11h-11zM5 15.5H4.5V4.5h11V5", more: "M6 12h.01M12 12h.01M18 12h.01", up: "M12 19V5M6.5 10.5L12 5l5.5 5.5", down: "M12 5v14M6.5 13.5L12 19l5.5-5.5",
  heart: "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z", zoomin: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.8-4.8M10.5 7.8v5.4M7.8 10.5h5.4", zoomout: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.8-4.8M7.8 10.5h5.4", lamp: "M8 4h8l3 8H5zM12 12v7M8 20h8"
};
export const Icon = ({name}) => html`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${ICONS[name]}/></svg>`;

export function Spark({points, label}) {
  const vals = points.filter(v => v != null);
  if (vals.length < 2) return null;
  const min = Math.min(...vals), max = Math.max(...vals), w = 300, hh = 80, n = points.length - 1, y = v => max === min ? hh / 2 : 6 + (hh - 12) * (1 - (v - min) / (max - min));
  return html`<svg class="spark" viewBox=${"0 0 " + w + " " + hh} preserveAspectRatio="none" role="img" aria-label=${label}><path d=${points.map((v, i) => (i ? "L" : "M") + (i * w / n).toFixed(1) + " " + y(v).toFixed(1)).join(" ")} fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}

let toastSet = null;
export function Toasts() {
  const [t, setT] = useState(null);
  toastSet = setT;
  useEffect(() => { if (!t) return; const k = setTimeout(() => setT(null), t.undo ? 6000 : 3400); return () => clearTimeout(k); }, [t]);
  return t ? html`<div class="toast" role="status">${t.text}${t.undo ? html`<button type="button" onClick=${() => { t.undo(); setT(null); }}>Undo</button>` : null}</div>` : null;
}
export const toast = (text, undo) => toastSet && toastSet({text, undo, k: Math.random()});

// A panel over the screen: from the bottom on a phone, at the side or middle when there's room
// It's put straight on the page, outside the part that scrolls: on an iPhone the tabs would cover it there.
export function Sheet(p) {
  const at = useRef(null);
  if (!at.current) at.current = document.createElement("div");
  useLayoutEffect(() => { const el = at.current; document.body.appendChild(el); return () => { render(null, el); el.remove(); }; }, []);
  useLayoutEffect(() => { render(html`<${Panel} ...${p}/>`, at.current); });
  return null;
}
function Panel({title, onClose, children, wide, side, foot}) {
  const ref = useRef(null), close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const was = document.activeElement, el = ref.current;
    el.focus({preventScroll: true});
    const key = e => {
      if (e.key === "Escape") { e.stopPropagation(); close.current(); }
      if (e.key === "Tab") { const f = [...el.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex='0']")].filter(x => x.offsetParent); if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === el)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
    };
    el.addEventListener("keydown", key);
    return () => { el.removeEventListener("keydown", key); if (was && was.focus && document.contains(was)) was.focus({preventScroll: true}); };
  }, []);
  return html`<div class=${"sheet-back" + (side ? " side" : "")} onClick=${e => { if (e.target === e.currentTarget) onClose(); }}>
    <section class=${"sheet" + (wide ? " wide" : "")} role="dialog" aria-modal="true" aria-label=${title} tabindex="-1" ref=${ref}>
      <header class="sheet-head"><h2>${title}</h2><button type="button" class="round" aria-label="Close" onClick=${onClose}><${Icon} name="close"/></button></header>
      <div class="sheet-body">${children}</div>
      ${foot ? html`<footer class="sheet-foot">${foot}</footer>` : null}
    </section></div>`;
}
// a row of choices, one picked
export const Seg = ({options, value, onPick, label, small}) => html`<div class=${"seg" + (small ? " small" : "")} role="group" aria-label=${label}>${options.map(([k, t]) => html`<button type="button" aria-pressed=${k === value} onClick=${() => onPick(k)}>${t}</button>`)}</div>`;
export const Switch = ({on, onChange, children}) => html`<label class="switch"><input type="checkbox" checked=${!!on} onChange=${e => onChange(e.target.checked)}/><span class="track" aria-hidden="true"></span><span>${children}</span></label>`;
export const Stepper = ({value, onChange, min = 0, label}) => html`<span class="stepper" role="group" aria-label=${label}><button type="button" aria-label="One fewer" disabled=${value <= min} onClick=${() => onChange(value - 1)}><${Icon} name="minus"/></button><output>${value}</output><button type="button" aria-label="One more" onClick=${() => onChange(value + 1)}><${Icon} name="plus"/></button></span>`;

// A volume's cover: your own picture, or the one found for it, or the publisher's; a drawn one when there's none.
// s: its series, v: the volume, w: about how wide it's shown
export function Cover({s, ed, v, w = 160, bid, ghost, children}) {
  const list = [];
  if (bid && coverPic(bid)) list.push(coverPic(bid));
  // (the English book's own cover first: the publisher's or Amazon's by its ISBN, which are of that very book, then the
  // lists' pictures, which volunteers put up and sometimes get wrong. The
  // series' own art, usually the Japanese, only when there is none)
  const english = x => x ? [amazonPicture(x.isbn), x.isbn && isbnPicture(x.isbn, ed && ed.pub), picture(x.img, w), x.isbn && "https://covers.openlibrary.org/b/isbn/" + x.isbn + (w > 180 ? "-L" : "-M") + ".jpg?default=false"] : [];
  const art = s && s.cover ? (w > 240 ? s.cover : s.thumb || s.cover) : null;
  if (v) list.push(...english(v), art);
  else if (s) { const e = (s.eds || []).find(x => x.vols.length); list.push(...english(e && e.vols.find(x => x.img || x.isbn)), art); }
  const src = list.filter(Boolean), key = src.join("|"), [bad, setBad] = useState({key: "", n: 0}), n = bad.key === key ? bad.n : 0;
  return html`<span class=${"cover" + (ghost ? " ghost" : "")} style=${"--c1:" + ((v && v.c && v.c[0]) || (s && s.color) || "#5b6472")}>
    ${src[n] ? html`<img key=${src[n]} src=${src[n]} alt="" loading="lazy" decoding="async" onError=${() => setBad({key, n: n + 1})} onLoad=${e => { const i = e.target; if (i.naturalWidth < 20 || (i.src.includes("penguinrandomhouse") && (i.naturalWidth === i.naturalHeight || (i.naturalWidth === 297 && i.naturalHeight === 449)))   /* (its "coming soon" pictures) */) setBad({key, n: n + 1}); }}/>` : html`<span class="cover-none"><b>${s ? s.title : ""}</b>${v ? html`<i>${v.n}</i>` : null}</span>`}${children}</span>`;
}
export const Empty = ({title, children}) => html`<div class="empty"><h2>${title}</h2>${children}</div>`;
export async function copyText(t, said) { try { await navigator.clipboard.writeText(t); toast(said || "Copied"); } catch (e) { toast("Couldn't copy. Press and hold the text instead."); } }
