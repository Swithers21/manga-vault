// The room: a picture of it, and the bookcases standing in front of its wall with everything on them, all in centimeters
// (--cm says how many pixels one is). The picture was taken straight on, from 5.6 m away and 1.45 m up, so a bookcase drawn
// flat sits in it at its true size; what would show from there (the tops of the books on the low shelves, the undersides of
// the high ones) is drawn to match. Only the shelves near the screen draw their books, so a big collection stays quick.
import {html, useState, useEffect, useRef, useMemo} from "./ui.js";
import {theRoom, timeNow, roomPic, roomLight, MASKS} from "./rooms.js";
import {FINISHES, SIZES, SIDE, BOARD, TOP, PLINTH, EXT, innerWidth, sizeOf, widthOf} from "./shelves.js";
import {OBJECTS} from "./objects.js";
import {Spine} from "./spines.js";

export const CEILING = 310, FLOOR = 110, ROOM = 960, TALL = CEILING + FLOOR;   // what the picture covers
const CLEAR = 224, EYE = 145, FAR = 560, GAP = 0.15;                             // the bare wall in the middle; where the camera was
const cm = n => "calc(var(--cm)*" + Math.round(n * 1000) / 1000 + ")";

// where each bookcase stands, and how much longer the wall has to be for them all
export function plan(cases) {
  const need = cases.reduce((t, c) => t + SIZES[c.size].w + GAP, -GAP), more = Math.max(0, need - CLEAR), folds = Math.ceil(more / 200), wide = ROOM + more, items = [];
  let x = (wide - need) / 2;
  for (const c of cases) { items.push({c, x, w: SIZES[c.size].w}); x += SIZES[c.size].w + GAP; }
  return {items, wide, more, folds};
}
// The picture (first: a small one, seen while the big one loads), in pieces when the wall is longer: its left half, then the bare middle again and again (every other one the
// other way round, so each edge meets itself), then its right half
function Backdrop({p, url, first}) {
  const bit = (x, w, from, flip) => html`<i class="bit" style=${"left:" + cm(x) + ";width:calc(var(--cm)*" + w + " + 1px)"}><i style=${"background-image:url(" + url + ")" + (first ? ",url(" + first + ")" : "") + ";" + (flip ? "right:" + cm(-from) + ";transform:scaleX(-1)" : "left:" + cm(-from))}></i></i>`;
  if (!p.more) return html`<div class="photo">${bit(0, ROOM, 0)}</div>`;
  const half = ROOM / 2, s = p.more / p.folds / 2, out = [bit(0, half, 0)];
  // (a flipped piece shows the picture from the middle back to s before it; the next one runs forward to the middle again)
  for (let i = 0; i < p.folds; i++) out.push(bit(half + i * 2 * s, s, half - s, true), bit(half + (2 * i + 1) * s, s, half - s));
  out.push(bit(half + p.more, half, half));
  return html`<div class="photo">${out}</div>`;
}
// your own color or photo on the wall, and another floor: only where the wall or the floor shows, behind the furniture
const mask = (what, p, y, h) => { const m = "url(" + MASKS[what][0] + "),linear-gradient(#000,#000),url(" + MASKS[what][1] + ")", at = "0 0," + cm(ROOM / 2) + " " + cm(y) + ",100% 0", sz = cm(ROOM / 2) + " " + cm(TALL) + "," + cm(p.more) + " " + cm(h) + "," + cm(ROOM / 2) + " " + cm(TALL); return ["", "-webkit-"].map(v => v + "mask-image:" + m + ";" + v + "mask-position:" + at + ";" + v + "mask-size:" + sz + ";" + v + "mask-repeat:no-repeat;").join(""); };
const Thing = ({k, onPress, picked, extra}) => { const o = OBJECTS[k.split(":")[1]]; return o ? html`<button type="button" class=${"thing" + (picked ? " picked" : "")} data-k=${k} aria-label=${o.t} style=${"width:" + cm(o.w) + ";height:" + cm(o.h)} onClick=${onPress} dangerouslySetInnerHTML=${{__html: o.svg}} ...${extra || {}}></button>` : null; };

function Row({c, r, i, z, far, press, pickedKeys, side, near, arrange, onSpot}) {
  const keys = side && r.back.length ? r.back : r.front, W = innerWidth(c.size), used = widthOf(keys), free = W - used, last = keys[keys.length - 1];
  const lean = !arrange && !far && keys.length > 2 && free > 4 && last && !last.startsWith("obj:") && sizeOf(last).w < 4 && !keys.some((k, j) => j === keys.length - 1 && k.startsWith("obj:"));
  return html`<div class=${"row" + (free < -0.05 ? " tight" : "") + (side && r.back.length ? " behind" : "")} data-c=${c.id} data-r=${i} style=${"height:" + cm(r.h) + ";--z:" + Math.round(z * 10) / 10} onClick=${arrange ? e => onSpot(e, c, i) : null}>
    <i class="shelf-top" aria-hidden="true"></i>${near ? keys.map((k, j) => k.startsWith("obj:") ? html`<${Thing} key=${k} k=${k} picked=${pickedKeys && pickedKeys.has(k)} onPress=${e => press(e, k)}/>`
      : html`<${Spine} key=${k} id=${k} far=${far} lean=${lean && j === keys.length - 1} picked=${pickedKeys && pickedKeys.has(k)} onPress=${e => press(e, k)}/>`) : null}
  </div>`;
}
export function Bookcase({c, x, mid, light, far, press, pickedKeys, arrange, onSpot, sides, flip, shelfTools, room}) {
  const f = FINISHES[c.finish || room.finish] || FINISHES.white, z = SIZES[c.size], ref = useRef(null), [near, setNear] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setNear(true); return; }
    const io = new IntersectionObserver(es => setNear(es[es.length - 1].isIntersecting), {rootMargin: "300px 500px"});
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const ext = z.h === 237, seen = n => Math.round(Math.max(0, Math.min(4.5, n * 26 / (FAR + 26))) * 100) / 100;   // (how much of a side, a shelf's top or its underside shows from the middle of the room)
  const from = x + z.w / 2 - mid, near0 = Math.max(-150, Math.min(150, from));
  let floor = z.h - TOP;
  const at = c.rows.map(r => { floor -= r.h; const a = floor; floor -= BOARD; return a; });
  return html`<div ref=${ref} class=${"case" + (c.doors ? " doors" : "") + (f.wood ? " wood" : "")} style=${"left:" + cm(x) + ";bottom:" + cm(FLOOR) + ";width:" + cm(z.w) + ";height:" + cm(z.h) + ";--face:" + f.face + ";--in:" + f.in + ";--back:" + f.back + ";--edge:" + f.edge + ";--sl:" + seen(-(near0 - z.w / 2 + SIDE)) + ";--sr:" + seen(near0 + z.w / 2 - SIDE)} role="group" aria-label=${c.name || "Bookcase"}>
    <div class="case-in" style=${"left:" + cm(SIDE) + ";right:" + cm(SIDE) + ";top:" + cm(TOP) + ";bottom:" + cm(PLINTH)}>
      ${c.rows.map((r, i) => html`<div class="bay" key=${i} style=${"--under:" + seen(at[i] + r.h - EYE) + ";--over:" + seen(EYE - at[i])}><${Row} c=${c} r=${r} i=${i} z=${at[i]} far=${far} near=${near} press=${press} pickedKeys=${pickedKeys} arrange=${arrange} onSpot=${onSpot} side=${sides && sides.has(c.id + ":" + i)}/>
        ${near && r.back.length && !far ? html`<button type="button" class="flip" onClick=${e => { e.stopPropagation(); flip(c.id + ":" + i); }} aria-pressed=${!!(sides && sides.has(c.id + ":" + i))}>${sides && sides.has(c.id + ":" + i) ? "Front row" : r.back.length + " behind"}</button>` : null}
        ${shelfTools ? shelfTools(c, r, i) : null}
        <div class=${"board" + (i === c.rows.length - 1 ? " base" : "")} style=${"height:" + cm(BOARD)}></div></div>`)}
    </div>
    <div class="case-top" style=${"height:" + cm(TOP)}></div><div class="case-l" style=${"width:" + cm(SIDE)}></div><div class="case-r" style=${"width:" + cm(SIDE)}></div><div class="case-foot" style=${"height:" + cm(PLINTH)}></div>
    ${ext ? html`<div class="case-seam" style=${"top:" + cm(EXT)}></div>` : null}
    ${c.doors ? html`<div class="glass" aria-hidden="true"></div>` : null}
    <div class="case-light" aria-hidden="true" style=${"background-image:url(" + light + ");background-position:" + (z.w < 240 ? Math.round((Math.max(-120, Math.min(120 - z.w, x - mid)) + 120) / (240 - z.w) * 1000) / 10 : 50) + "% 100%"}></div>
    ${c.name && !far ? html`<span class="case-name">${c.name}</span>` : null}
  </div>`;
}
export function Scene({cases, scale, press, pickedKeys, arrange, onSpot, sides, flip, shelfTools, children, room: roomGiven, wallPhoto, small}) {
  const room = roomGiven || theRoom(), time = timeNow(room), far = scale < 6.5, p = useMemo(() => plan(cases), [cases]), mid = p.wide / 2, light = roomLight(room.id, time);
  return html`<div class=${"scene time-" + time + (far ? " far" : "")} style=${"--cm:" + scale + "px;width:" + cm(p.wide) + ";height:" + cm(TALL) + ";--near:" + Math.round(Math.min(1, Math.max(0, (scale - 4) / 8)) * 100) / 100}>
    <${Backdrop} p=${p} url=${roomPic(room.id, time, small)} first=${small ? null : roomPic(room.id, time, true)}/>
    ${room.id === "own" ? html`<div class=${"paint" + (wallPhoto ? " hung" : "")} style=${mask("wall", p, 36.4, 266.8) + (wallPhoto ? "background-image:url(" + wallPhoto + ")" : "background-color:" + room.color)}></div>${room.floor !== "oak" ? html`<div class=${"paint floor-" + room.floor} style=${mask("floor", p, 303, 117)}></div>` : null}` : null}
    ${p.items.map(t => html`<div class="case-shade" style=${"left:" + cm(t.x - 7) + ";width:" + cm(t.w + 14) + ";bottom:" + cm(FLOOR - 9) + ";height:" + cm(13)}></div>`)}
    ${p.items.map(t => html`<${Bookcase} key=${t.c.id} c=${t.c} x=${t.x} mid=${mid} light=${light} far=${far} press=${press} pickedKeys=${pickedKeys} arrange=${arrange} onSpot=${onSpot} sides=${sides} flip=${flip} shelfTools=${shelfTools} room=${room}/>`)}
    ${children}
  </div>`;
}
