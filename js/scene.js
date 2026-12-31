// The room, drawn: wall, floor, furniture, and the bookcases with everything on them, all in centimeters (--cm says how
// many pixels one is). Only the shelves near the screen draw their books, so a big collection stays quick.
import {html, useState, useEffect, useRef, useMemo} from "./ui.js";
import {PROPS, flakes} from "./props.js";
import {theRoom, timeNow} from "./rooms.js";
import {FINISHES, SIZES, SIDE, BOARD, TOP, PLINTH, EXT, innerWidth, sizeOf, widthOf} from "./shelves.js";
import {OBJECTS} from "./objects.js";
import {Spine} from "./spines.js";

export const CEILING = 268, FLOOR = 40;
const cm = n => "calc(var(--cm)*" + Math.round(n * 1000) / 1000 + ")";
const size = s => s.replace(/([\d.]+)cm/g, (_, n) => "calc(var(--cm)*" + n + ")");
const look = ([img, sz]) => "background-image:" + size(img) + ";background-size:" + size(sz || "auto") + ";";

// everything along the wall, left to right: [{kind: "group" | "case", x, w, ...}], and how long the wall is
export function plan(room, cases) {
  const out = [];
  let x = 0;
  out.push({kind: "group", x, w: room.left.w, g: room.left});
  x += room.left.w;
  cases.forEach((c, i) => {
    const w = SIZES[c.size].w;
    // (bookcases stand in pairs, with something between the pairs)
    if (i && i % 2 === 0) { const g = room.mid[(i / 2 - 1) % room.mid.length]; out.push({kind: "group", x, w: g.w, g}); x += g.w; } else if (i) x += 0.6;
    out.push({kind: "case", x, w, c, i});
    x += w;
  });
  x += 8;
  out.push({kind: "group", x, w: room.right.w, g: room.right});
  return {items: out, wide: x + room.right.w};
}
const Prop = ({name, time, x, y, down}) => { const p = PROPS[name], svg = useMemo(() => p.svg(time), [name, time]); return html`<div class=${"prop prop-" + name} style=${"left:" + cm(x) + ";" + (down || p.ceil ? "top:" + cm(y) : "bottom:" + cm(FLOOR + y)) + ";width:" + cm(p.w) + ";height:" + cm(p.h)} dangerouslySetInnerHTML=${{__html: svg}}></div>`; };
const Thing = ({k, onPress, picked, extra}) => { const o = OBJECTS[k.split(":")[1]]; return o ? html`<button type="button" class=${"thing" + (picked ? " picked" : "")} data-k=${k} aria-label=${o.t} style=${"width:" + cm(o.w) + ";height:" + cm(o.h)} onClick=${onPress} dangerouslySetInnerHTML=${{__html: o.svg}} ...${extra || {}}></button>` : null; };

function Row({c, r, i, far, press, pickedKeys, side, near, arrange, onSpot}) {
  const keys = side && r.back.length ? r.back : r.front, W = innerWidth(c.size), used = widthOf(keys), free = W - used, last = keys[keys.length - 1];
  const lean = !arrange && !far && keys.length > 2 && free > 4 && last && !last.startsWith("obj:") && sizeOf(last).w < 4 && !keys.some((k, j) => j === keys.length - 1 && k.startsWith("obj:"));
  return html`<div class=${"row" + (side && r.back.length ? " behind" : "")} data-c=${c.id} data-r=${i} style=${"height:" + cm(r.h)} onClick=${arrange ? e => onSpot(e, c, i) : null}>
    ${near ? keys.map((k, j) => k.startsWith("obj:") ? html`<${Thing} key=${k} k=${k} picked=${pickedKeys && pickedKeys.has(k)} onPress=${e => press(e, k)}/>`
      : html`<${Spine} key=${k} id=${k} far=${far} lean=${lean && j === keys.length - 1} picked=${pickedKeys && pickedKeys.has(k)} onPress=${e => press(e, k)}/>`) : null}
  </div>`;
}
export function Bookcase({c, x, far, press, pickedKeys, arrange, onSpot, sides, flip, shelfTools, room}) {
  const f = FINISHES[c.finish || room.finish] || FINISHES.white, z = SIZES[c.size], ref = useRef(null), [near, setNear] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setNear(true); return; }
    const io = new IntersectionObserver(es => setNear(es[es.length - 1].isIntersecting), {rootMargin: "300px 500px"});
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const ext = z.h === 237;
  return html`<div ref=${ref} class=${"case" + (c.doors ? " doors" : "")} style=${"left:" + cm(x) + ";bottom:" + cm(FLOOR) + ";width:" + cm(z.w) + ";height:" + cm(z.h) + ";--face:" + f.face + ";--in:" + f.in + ";--back:" + f.back + ";--edge:" + f.edge} role="group" aria-label=${c.name || "Bookcase"}>
    <div class="case-in" style=${"left:" + cm(SIDE) + ";right:" + cm(SIDE) + ";top:" + cm(TOP) + ";bottom:" + cm(PLINTH)}>
      ${c.rows.map((r, i) => html`<div class="bay" key=${i}><${Row} c=${c} r=${r} i=${i} far=${far} near=${near} press=${press} pickedKeys=${pickedKeys} arrange=${arrange} onSpot=${onSpot} side=${sides && sides.has(c.id + ":" + i)}/>
        ${near && r.back.length && !far ? html`<button type="button" class="flip" onClick=${e => { e.stopPropagation(); flip(c.id + ":" + i); }} aria-pressed=${!!(sides && sides.has(c.id + ":" + i))}>${sides && sides.has(c.id + ":" + i) ? "Front row" : r.back.length + " behind"}</button>` : null}
        ${shelfTools ? shelfTools(c, r, i) : null}
        <div class=${"board" + (i === c.rows.length - 1 ? " base" : "")} style=${"height:" + cm(BOARD)}></div></div>`)}
    </div>
    <div class="case-top" style=${"height:" + cm(TOP)}></div><div class="case-l" style=${"width:" + cm(SIDE)}></div><div class="case-r" style=${"width:" + cm(SIDE)}></div><div class="case-foot" style=${"height:" + cm(PLINTH)}></div>
    ${ext ? html`<div class="case-seam" style=${"top:" + cm(EXT)}></div>` : null}
    ${c.doors ? html`<div class="glass" aria-hidden="true"></div>` : null}
    ${c.name && !far ? html`<span class="case-name">${c.name}</span>` : null}
  </div>`;
}
const PETALS = flakes(1000, 1000, "#f7c3d0", "petal", 34), BUBBLES = flakes(1000, 1000, "#d7f1f8", "bubble", 26);
export function Scene({cases, scale, press, pickedKeys, arrange, onSpot, sides, flip, shelfTools, children, room: roomGiven, wallPhoto}) {
  const room = roomGiven || theRoom(), time = timeNow(room), far = scale < 6.5;
  const p = useMemo(() => plan(room, cases), [room, cases]);
  const glows = [];
  for (const g of p.items) if (g.kind === "group") for (const [n, x, y] of g.g.items) { const q = PROPS[n]; if (q.glow) glows.push([g.x + x + q.glow[0], FLOOR + y + q.glow[1], q.glow[2], q.glow[3]]); }
  const tops = [];
  if (room.top) { let i = 0; for (const t of p.items) if (t.kind === "group" && t.w > 100 || t.kind === "case" && t.i % 2 === 0 && room.top[0] !== "strings") { const n = room.top[i++ % room.top.length], q = PROPS[n], x = t.x + t.w / 2 - q.w / 2 + (t.kind === "case" ? t.w / 2 : 0); if (t.kind === "group" || SIZES[t.c.size].h < 230 && q.h < 60) { tops.push([n, x]); if (q.glow) glows.push([x + q.glow[0], CEILING + FLOOR - q.h + q.glow[1], q.glow[2], q.glow[3]]); } } }
  return html`<div class=${"scene time-" + time + (room.ink ? " ink" : "") + (far ? " far" : "")} style=${"--cm:" + scale + "px;width:" + cm(p.wide) + ";height:" + cm(CEILING + FLOOR)}>
    <div class="wall" style=${look(room.wall) + "bottom:" + cm(FLOOR)}>${wallPhoto ? html`<div class="wall-photo" style=${"background-image:url(" + wallPhoto + ")"}></div>` : null}</div>
    ${room.outdoors ? html`<div class="outdoors" style=${"bottom:" + cm(FLOOR)}></div>` : null}
    ${room.low ? html`<div class="low" style=${look(room.low.look) + "bottom:" + cm(FLOOR) + ";height:" + cm(room.low.h)}></div>` : null}
    <div class="skirt" style=${"bottom:" + cm(FLOOR) + ";height:" + cm(room.outdoors ? 1 : 7)}></div>
    <div class="floor" style=${look(room.floor) + "height:" + cm(FLOOR)}></div>
    ${p.items.map(t => t.kind === "group" ? t.g.items.map(([n, x, y, d], i) => html`<${Prop} key=${t.x + n + i} name=${n} time=${time} x=${t.x + x} y=${y} down=${d}/>`) : null)}
    ${tops.map(([n, x]) => html`<${Prop} key=${"top" + n + x} name=${n} time=${time} x=${x} y=${0} down/>`)}
    <div class="dusk" aria-hidden="true"></div>
    ${p.items.map(t => t.kind === "case" ? html`<div class="case-shade" style=${"left:" + cm(t.x - 3) + ";width:" + cm(t.w + 6) + ";bottom:" + cm(FLOOR - 5) + ";height:" + cm(7)}></div><${Bookcase} key=${t.c.id} c=${t.c} x=${t.x} far=${far} press=${press} pickedKeys=${pickedKeys} arrange=${arrange} onSpot=${onSpot} sides=${sides} flip=${flip} shelfTools=${shelfTools} room=${room}/>` : null)}
    ${time !== "day" ? glows.map(([x, y, r, c]) => html`<div class="glow" aria-hidden="true" style=${"left:" + cm(x - r) + ";bottom:" + cm(y - r) + ";width:" + cm(r * 2) + ";height:" + cm(r * 2) + ";--g:" + c}></div>`) : null}
    ${room.fx ? html`<div class="fx" aria-hidden="true" dangerouslySetInnerHTML=${{__html: `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${room.fx === "petals" ? PETALS : BUBBLES}</svg>`}}></div>` : null}
    ${children}
  </div>`;
}
