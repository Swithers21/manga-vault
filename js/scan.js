// Reading ISBN barcodes (EAN-13) with the camera: the phone's own reader where there is one, else read here, line by line.
const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const PAR = {LLLLLL: 0, LLGLGG: 1, LLGGLG: 2, LLGGGL: 3, LGLLGG: 4, LGGLLG: 5, LGGGLL: 6, LGLGLG: 7, LGLGGL: 8, LGGLGL: 9};
const runs = p => { const r = []; let c = 1; for (let i = 1; i < 7; i++) if (p[i] === p[i - 1]) c++; else { r.push(c); c = 1; } r.push(c); return r; };
const LR = L.map(runs), GR = LR.map(r => [...r].reverse());   // (R codes have L's widths; G codes are L's backwards)
const near = (w, sets) => { const t = w[0] + w[1] + w[2] + w[3]; let best = null; for (const [tag, list] of sets) list.forEach((r, d) => { let e = 0; for (let i = 0; i < 4; i++) e += Math.abs(w[i] / t * 7 - r[i]); if (!best || e < best.e) best = {d, e, tag}; }); return best.e < 1.5 ? best : null; };
// one line of gray levels: the 13 digits, or null
export function readLine(px) {
  const n = px.length;
  // (light and dark by the levels nearby, so shade across the page doesn't matter)
  const R = Math.max(12, Math.round(n / 24)), sum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + px[i];
  const w = [];
  let cur = null, c = 0;
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - R), b = Math.min(n, i + R), dark = px[i] < (sum[b] - sum[a]) / (b - a) - 3; if (dark === cur) c++; else { if (cur != null) w.push([cur, c]); cur = dark; c = 1; } }
  w.push([cur, c]);
  for (let s = 0; s + 59 <= w.length; s++) {
    if (!w[s][0]) continue;
    const u = (w[s][1] + w[s + 1][1] + w[s + 2][1]) / 3;
    if ([0, 1, 2].some(k => Math.abs(w[s + k][1] - u) > u * 0.75)) continue;
    let digits = [], par = "", ok = true, at = s + 3;
    for (let k = 0; k < 6 && ok; k++, at += 4) { const m = near([0, 1, 2, 3].map(j => w[at + j][1]), [["L", LR], ["G", GR]]); if (!m) ok = false; else { digits.push(m.d); par += m.tag; } }
    if (!ok || PAR[par] == null) continue;
    at += 5;
    for (let k = 0; k < 6 && ok; k++, at += 4) { const m = near([0, 1, 2, 3].map(j => w[at + j][1]), [["R", LR]]); if (!m) ok = false; else digits.push(m.d); }
    if (!ok) continue;
    const all = [PAR[par], ...digits];
    if (all.reduce((t, d, i) => t + d * (i % 2 ? 3 : 1), 0) % 10 === 0) return all.join("");
  }
  return null;
}
export function readPicture(img, w, h) {   // (RGBA): lines across it, both ways round
  for (const f of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]) {
    const y = Math.round(h * f), px = new Float32Array(w);
    for (let x = 0; x < w; x++) { let t = 0; for (let k = -1; k <= 1; k++) { const o = (Math.min(h - 1, Math.max(0, y + k)) * w + x) * 4; t += img[o] * 0.3 + img[o + 1] * 0.59 + img[o + 2] * 0.11; } px[x] = t / 3; }
    const r = readLine(px) || readLine(px.slice().reverse());
    if (r) return r;
  }
  return null;
}
const isBook = c => /^97[89]\d{10}$/.test(c);
export async function startScan(video, onCode) {
  const stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: "environment", width: {ideal: 1280}, height: {ideal: 720}}});
  video.srcObject = stream;
  await video.play();
  let on = true, det = null, last = "", times = 0;
  if ("BarcodeDetector" in window) try { det = new window.BarcodeDetector({formats: ["ean_13"]}); } catch (e) { det = null; }
  const c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently: true});
  const tick = async () => {
    if (!on) return;
    try {
      let code = null;
      if (det) { const r = await det.detect(video); code = (r.map(b => b.rawValue).find(isBook)) || null; }
      else if (video.videoWidth) { c.width = 900; c.height = Math.round(900 * video.videoHeight / video.videoWidth); x.drawImage(video, 0, 0, c.width, c.height); code = readPicture(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); }
      if (code && isBook(code)) { times = code === last ? times + 1 : 1; last = code; if (det || times >= 2) onCode(code); }
    } catch (e) { det = null; }
    setTimeout(tick, 140);
  };
  tick();
  return () => { on = false; stream.getTracks().forEach(t => t.stop()); };
}
