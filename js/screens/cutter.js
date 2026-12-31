// Real spines from a photo: line up the four corners on a row of books, set the cuts between them, and each volume gets
// its own spine picture. One spine works too, and so does a picture saved from the web.
import {html, useState, useEffect, useRef, useLayoutEffect, Icon, Sheet, plural, toast, ranges, readRanges, Seg} from "../ui.js";
import {savePictures} from "../photos.js";
import {bookId, booksOf, setSeries, seriesOf} from "../books.js";
import {put} from "../store.js";
import {sizeOf} from "../shelves.js";

// the map from the flat picture to the photo, for four corners (a flat row of books seen at an angle)
export function mapFrom(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den, a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return (u, v) => { const k = g * u + h * v + 1; return [(a * u + b * v + x0) / k, (d * u + e * v + y0) / k]; };
}
export function flatten(src, sw, sh, q, w, h) {
  const m = mapFrom(q), out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [fx, fy] = m((x + 0.5) / w, (y + 0.5) / h), X = Math.min(sw - 2, Math.max(0, fx - 0.5)), Y = Math.min(sh - 2, Math.max(0, fy - 0.5)), ix = X | 0, iy = Y | 0, ax = X - ix, ay = Y - iy, o = (iy * sw + ix) * 4, k = (y * w + x) * 4;
    for (let c = 0; c < 3; c++) out[k + c] = (src[o + c] * (1 - ax) + src[o + 4 + c] * ax) * (1 - ay) + (src[o + sw * 4 + c] * (1 - ax) + src[o + sw * 4 + 4 + c] * ax) * ay;
    out[k + 3] = 255;
  }
  return out;
}
// where the books meet: even cuts (by how thick each is), each moved to the strongest upright line near it
export function findCuts(px, w, h, shares) {
  const edge = new Float32Array(w), y0 = Math.round(h * 0.06), y1 = Math.round(h * 0.94);
  for (let x = 2; x < w - 2; x++) { let t = 0; for (let y = y0; y < y1; y += 3) { const a = (y * w + x - 2) * 4, b = (y * w + x + 2) * 4; t += Math.min(90, Math.abs(px[a] - px[b]) + Math.abs(px[a + 1] - px[b + 1]) + Math.abs(px[a + 2] - px[b + 2])); } edge[x] = t; }
  const sum = shares.reduce((a, b) => a + b, 0), cuts = [];
  let at = 0;
  for (let i = 0; i < shares.length - 1; i++) {
    at += shares[i] / sum;
    const mid = at * w, reach = Math.min(shares[i], shares[i + 1]) / sum * w * 0.36;
    let best = mid, top = 0;
    for (let x = Math.round(mid - reach); x <= mid + reach; x++) { if (x < 3 || x > w - 3) continue; const v = (edge[x - 1] + edge[x] * 2 + edge[x + 1]) * (1 - 0.45 * Math.abs(x - mid) / (reach || 1)); if (v > top) { top = v; best = x; } }
    cuts.push(best / w);
  }
  return cuts;
}
export function Cutter({s, e, start, onClose}) {
  const mine = booksOf(s.id).filter(b => b.ed === e.id).map(b => b.n).sort((a, b) => a - b);
  const [pic, setPic] = useState(null), [q, setQ] = useState(null), [text, setText] = useState(ranges(start || mine)), [cuts, setCuts] = useState(null), [flat, setFlat] = useState(null), [thick, setThick] = useState(true), [link, setLink] = useState(""), [err, setErr] = useState("");
  const box = useRef(null), ns = readRanges(text), [held, setHeld] = useState(null), loupe = useRef(null);
  useLayoutEffect(() => {
    const c = loupe.current;
    if (!c || !held) return;
    const x = c.getContext("2d"), size = c.width, zoom = size / 140 * held.k * 3, mid = size / 2, p = q[held.i];
    const to = z => [mid + (z[0] - p[0]) * pic.w * zoom, mid + (z[1] - p[1]) * pic.h * zoom];
    x.fillStyle = "#000"; x.fillRect(0, 0, size, size);
    x.drawImage(pic.c, mid - p[0] * pic.w * zoom, mid - p[1] * pic.h * zoom, pic.w * zoom, pic.h * zoom);
    for (const [color, width] of [["#000", 4], ["#fff", 2]]) {   // the two edges that meet at this corner
      x.strokeStyle = color; x.lineWidth = width; x.beginPath();
      x.moveTo(...to(q[(held.i + 1) % 4])); x.lineTo(mid, mid); x.lineTo(...to(q[(held.i + 3) % 4])); x.stroke();
    }
  });
  const open = async blob => {
    setErr("");
    try { const bmp = await createImageBitmap(blob, {imageOrientation: "from-image"}), k = Math.min(1, 2600 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); const x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(bmp, 0, 0, c.width, c.height); setPic({c, w: c.width, h: c.height, url: c.toDataURL("image/jpeg", 0.85)}); setQ(ns.length === 1 && c.height > c.width * 3 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0.06, 0.12], [0.94, 0.12], [0.94, 0.88], [0.06, 0.88]]); setFlat(null); setCuts(null); }
    catch (x) { setErr("That picture couldn't be opened. Try a JPEG or PNG."); }
  };
  const fromLink = async () => { try { const r = await fetch(link); if (!r.ok) throw 0; await open(await r.blob()); } catch (x) { setErr("That site doesn't let its pictures be copied. Save the picture to your device, then choose it here."); } };
  useEffect(() => { const p = ev => { const f = [...(ev.clipboardData ? ev.clipboardData.files : [])].find(x => /^image\//.test(x.type)); if (f) { ev.preventDefault(); open(f); } }; addEventListener("paste", p); return () => removeEventListener("paste", p); });
  // The corner moves as far as the finger does, without jumping to it, and a magnifier shows what's under it.
  const drag = (i, ev) => {
    ev.preventDefault();
    const r = box.current.getBoundingClientRect(), id = ev.pointerId, from = q[i], at = [ev.clientX, ev.clientY];
    const move = m => { if (m.pointerId !== id) return; const x = Math.min(1, Math.max(0, from[0] + (m.clientX - at[0]) / r.width)), y = Math.min(1, Math.max(0, from[1] + (m.clientY - at[1]) / r.height)); setHeld({i, k: r.width / pic.w}); setQ(o => o.map((p, j) => j === i ? [x, y] : p)); };
    const up = m => { if (m.pointerId !== id) return; setHeld(null); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
    setHeld({i, k: r.width / pic.w});
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const cut = () => {
    const pts = q.map(([x, y]) => [x * pic.w, y * pic.h]), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), H = 760, tall = (len(pts[0], pts[3]) + len(pts[1], pts[2])) / 2, wide = (len(pts[0], pts[1]) + len(pts[3], pts[2])) / 2, W = Math.max(20, Math.min(5200, Math.round(H * wide / tall)));
    const src = pic.c.getContext("2d", {willReadFrequently: true}).getImageData(0, 0, pic.w, pic.h).data, px = flatten(src, pic.w, pic.h, pts, W, H), c = document.createElement("canvas");
    c.width = W; c.height = H;
    c.getContext("2d").putImageData(new ImageData(px, W, H), 0, 0);
    setFlat({c, W, H, url: c.toDataURL("image/jpeg", 0.85)});
    setCuts(findCuts(px, W, H, ns.map(n => sizeOf(bookId(s.id, e.id, n)).w || 1.77)));
  };
  const slide = (i, ev) => { ev.preventDefault(); const r = ev.currentTarget.parentNode.getBoundingClientRect(), move = m => setCuts(o => o.map((x, j) => j === i ? Math.min((o[i + 1] ?? 1) - 0.004, Math.max((o[i - 1] ?? 0) + 0.004, (m.clientX - r.left) / r.width)) : x)), up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); }; addEventListener("pointermove", move); addEventListener("pointerup", up); };
  const save = async () => {
    const ed = [0, ...cuts, 1], list = [], widths = new Map();
    for (let i = 0; i < ns.length; i++) {
      const x0 = Math.round(ed[i] * flat.W), w = Math.max(4, Math.round(ed[i + 1] * flat.W) - x0), c = document.createElement("canvas");
      c.width = w; c.height = flat.H;
      c.getContext("2d").drawImage(flat.c, x0, 0, w, flat.H, 0, 0, w, flat.H);
      list.push({kind: "sp", bid: bookId(s.id, e.id, ns[i]), blob: await new Promise(r => c.toBlob(r, "image/jpeg", 0.88)), name: s.title + " " + ns[i] + " spine", ar: w / flat.H});
      const t = Math.round(w / flat.H * e.h * 100) / 100;
      if (t > 0.5 && t < 12) widths.set(ns[i], t);
    }
    const undo = savePictures(list);
    if (thick) { const now = seriesOf(s.id); setSeries(now, {eds: now.eds.map(x => x.id === e.id ? Object.assign({}, x, {vols: x.vols.map(v => widths.has(v.n) ? Object.assign({}, v, {t: widths.get(v.n)}) : v)}) : x)}); }
    toast(plural(list.length, "real spine") + " on your shelf", undo);
    onClose();
  };
  return html`<${Sheet} title="Real spines" onClose=${onClose} wide foot=${flat ? html`<button type="button" class="btn" onClick=${() => { setFlat(null); setCuts(null); }}>Back to the photo</button><button type="button" class="btn main wide" onClick=${save}>Use ${ns.length === 1 ? "this spine" : "these " + ns.length + " spines"}</button>` : pic ? html`<button type="button" class="btn" onClick=${() => setPic(null)}>Another picture</button><button type="button" class="btn main wide" disabled=${!ns.length} onClick=${cut}>${ns.length > 1 ? "Find the " + ns.length + " spines" : "Cut it out"}</button>` : null}>
    <div class="cutter">
    <label class="field"><span>${s.title}${e.id === "std" ? "" : ", " + e.name}: volumes in the picture, left to right</span><input value=${text} onInput=${x => { setText(x.target.value); setFlat(null); setCuts(null); }} placeholder="1-10"/></label>
    ${!pic ? html`<p>Take a photo straight on, of the books standing in a row in good light. Up to about 20 at a time keeps them sharp.</p>
      <div class="acts"><label class="btn main"><${Icon} name="camera"/>Take or choose a photo<input type="file" accept="image/*" class="hide" onChange=${x => x.target.files[0] && open(x.target.files[0])}/></label></div>
      <label class="field"><span>Or a link to a spine picture</span><span class="join"><input type="url" value=${link} placeholder="https://…" onInput=${x => setLink(x.target.value)}/><button type="button" class="btn" disabled=${!/^https:\/\//.test(link)} onClick=${fromLink}>Get it</button></span></label><p class="soft">You can also paste a copied picture here.</p>` : null}
    ${err ? html`<p class="warn" role="alert">${err}</p>` : null}
    ${pic && !flat ? html`<p>Drag each corner mark to a corner of the row: just the spines, nothing around them.</p><div class="corners" ref=${box}><img src=${pic.url} alt="Your photo" onLoad=${ev => ev.target.parentNode.scrollIntoView({block: "nearest"})}/><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d=${"M0 0H1V1H0zM" + q.map(p => p.join(" ")).join("L") + "z"} fill-rule="evenodd" fill="rgba(0,0,0,.5)"/><path class="edge" d=${"M" + q.map(p => p.join(" ")).join("L") + "z"}/></svg>${held ? html`<canvas class="loupe" ref=${loupe} width="280" height="280" aria-hidden="true" style=${q[held.i][0] < 0.5 ? "right:0" : "left:0"}></canvas>` : null}${q.map((p, i) => html`<button type="button" class="corner" aria-label=${["Top left", "Top right", "Bottom right", "Bottom left"][i] + " corner"} style=${"left:" + p[0] * 100 + "%;top:" + p[1] * 100 + "%"} onPointerDown=${ev => drag(i, ev)} onKeyDown=${ev => { const d = {ArrowLeft: [-0.004, 0], ArrowRight: [0.004, 0], ArrowUp: [0, -0.004], ArrowDown: [0, 0.004]}[ev.key]; if (d) { ev.preventDefault(); setQ(o => o.map((z, j) => j === i ? [z[0] + d[0], z[1] + d[1]] : z)); } }}></button>`)}</div>` : null}
    ${flat ? html`<p>${ns.length > 1 ? "Drag any line that isn't between two books." : "Here it is."}</p><div class="cuts-wrap"><div class="cuts" style=${"aspect-ratio:" + flat.W + "/" + flat.H + ";min-width:" + Math.min(1400, ns.length * 34) + "px"}><img src=${flat.url} alt="The row of spines"/>${cuts.map((x, i) => html`<button type="button" class="cut" aria-label=${"Between " + ns[i] + " and " + ns[i + 1]} style=${"left:" + x * 100 + "%"} onPointerDown=${ev => slide(i, ev)}></button>`)}${ns.map((n, i) => { const a = i ? cuts[i - 1] : 0, b = i < cuts.length ? cuts[i] : 1; return html`<span class="cut-n" style=${"left:" + (a + b) * 50 + "%"}>${n}</span>`; })}</div></div>
      <label class="check"><input type="checkbox" checked=${thick} onChange=${x => setThick(x.target.checked)}/>Set each volume's thickness from the photo too</label>` : null}
    </div></${Sheet}>`;
}
