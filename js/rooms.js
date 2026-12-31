// The rooms the bookcases stand in: walls, floors, what's in them, and the app's colors to go with each. Things stand
// between the bookcases and at both ends: [what, centimeters from the left of its space, centimeters up from the floor].
// (what hangs from the ceiling: its third number is how far down)
import {db, setSetting} from "./store.js";
import {PROPS} from "./props.js";
import {mix, contrast, readable} from "./spines.js";

const svg = (w, h, body) => "url(\"data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${body}</svg>`) + "\")";
const planks = (c, d, e) => [svg(240, 60, `<rect width='240' height='60' fill='${c}'/><path d='M0 30H240M0 60H240M0 0H240' stroke='${d}' stroke-width='1.6'/><path d='M70 0v30M190 30v30' stroke='${d}' stroke-width='1.4'/><path d='M10 12q60-8 120 0M90 46q50 8 110-2M20 52h40' stroke='${e}' stroke-width='1' fill='none' opacity='.6'/>`), "60cm 15cm"];
const brick = (c, d) => [svg(80, 40, `<rect width='80' height='40' fill='${d}'/><g fill='${c}'><rect x='1' y='1' width='38' height='18'/><rect x='41' y='1' width='38' height='18'/><rect x='-19' y='21' width='38' height='18'/><rect x='21' y='21' width='38' height='18'/><rect x='61' y='21' width='38' height='18'/></g>`), "44cm 22cm"];
const tiles = (a, b) => [svg(80, 80, `<rect width='80' height='80' fill='${a}'/><path d='M0 0h40v40H0zM40 40h40v40H40z' fill='${b}'/>`), "60cm 24cm"];
const flat = c => ["linear-gradient(" + c + "," + c + ")", "auto"];
const stripes = (a, b, w = 16) => ["linear-gradient(90deg," + a + " 50%," + b + " 50%)", w + "cm 100%"];
const panels = (c, d, e) => [svg(120, 200, `<rect width='120' height='200' fill='${c}'/><rect x='12' y='14' width='96' height='172' fill='none' stroke='${d}' stroke-width='4'/><rect x='18' y='20' width='84' height='160' fill='${e}'/>`), "60cm 100%"];

// wall: [picture, size, color], low: the wall's lower part {h, look}, floor, light by night: how dark, glow
export const ROOMS = [
  {id: "bookstore", t: "Corner bookstore", say: "Aisle signs, a register and capsule machines", time: "day", finish: "white", wall: flat("#dfe9e4"), low: {h: 18, look: flat("#d8453b")}, floor: tiles("#eef0ec", "#cfd9d4"), pal: ["light", "#f2f5f3", "#ffffff", "#1c2422", "#c8352c"],
    left: {w: 172, items: [["counter", 14, 0], ["register", 100, 104], ["clock", 60, 178]]}, mid: [{w: 66, items: [["spinner", 4, 0]]}, {w: 62, items: [["gacha", 4, 0]]}], right: {w: 190, items: [["gacha", 10, 0], ["spinner", 76, 0], ["neonOpen", 26, 178], ["frameB", 136, 105]]}, top: ["aisleC", "aisleA", "aisleB"]},
  {id: "library", t: "Old library", say: "Dark paneling, a rolling ladder and a tall window", time: "evening", finish: "walnut", wall: flat("#24453c"), low: {h: 78, look: panels("#4b2f1e", "#33200f", "#54361f")}, floor: planks("#6b4327", "#4a2c17", "#8a5b38"), pal: ["dark", "#1a2f29", "#223b33", "#f0e8d6", "#d9a94e"],
    left: {w: 250, items: [["winArch", 12, 58], ["armchair", 128, 0], ["floorLamp", 206, 0], ["rug", 30, -12]]}, mid: [{w: 64, items: [["ladder", 4, 0]]}, {w: 74, items: [["bigGlobe", 5, 0], ["frameA", 7, 128]]}], right: {w: 240, items: [["bigGlobe", 16, 0], ["winArch", 96, 58]]}},
  {id: "office", t: "Home office", say: "A desk by the window, a chair and a big plant", time: "day", finish: "oak", wall: flat("#8fa4b5"), floor: planks("#c9a273", "#a57f52", "#dab88c"), pal: ["light", "#eaeff3", "#ffffff", "#1d2830", "#b2452f"],
    left: {w: 260, items: [["winHills", 34, 92], ["desk", 24, 0], ["deskChair", 92, 0], ["plantBig", 182, 0], ["clock", 160, 176]]}, mid: [{w: 74, items: [["plantBig", 2, 0]]}, {w: 66, items: [["frameC", 3, 150], ["frameA", 3, 58]]}], right: {w: 180, items: [["arcLamp", 10, 0], ["frameB", 104, 112], ["fern", 100, 0]]}},
  {id: "bedroom", t: "Bedroom at night", say: "String lights over the bed and the city outside", time: "night", finish: "white", wall: flat("#8d7fae"), floor: flat("#54496f"), pal: ["dark", "#2a2440", "#362e50", "#f3eefb", "#ffc46b"],
    left: {w: 290, items: [["winCityW", 24, 104], ["bed", 14, 0], ["floorLamp", 176, 0], ["frameB", 226, 120], ["frameC", 222, 62]]}, mid: [{w: 58, items: [["frameB", 4, 118], ["fern", -2, 0]]}, {w: 50, items: [["floorLamp", 4, 0]]}], right: {w: 170, items: [["frameA", 20, 104], ["frameB", 96, 118], ["plantBig", 78, 0]]}, top: ["strings"]},
  {id: "cafe", t: "Manga café", say: "Brick, warm lamps and an espresso machine", time: "evening", finish: "darkoak", wall: brick("#9a5441", "#7d4032"), floor: planks("#4d3424", "#362315", "#6b4a34"), pal: ["dark", "#2a1b16", "#38251e", "#f7ebdd", "#e9a13b"],
    left: {w: 270, items: [["menu", 40, 148], ["bar", 20, 0], ["espresso", 50, 112], ["stool", 200, 0]]}, mid: [{w: 46, items: [["stool", 4, 0]]}, {w: 74, items: [["plantBig", 2, 0]]}], right: {w: 200, items: [["neonRead", 26, 150], ["armchair", 20, 0], ["fern", 126, 0]]}, top: ["pendant"]},
  {id: "tatami", t: "Tatami room", say: "Paper screens, a kotatsu and a hanging scroll", time: "day", finish: "oak", wall: flat("#d9cba6"), low: {h: 10, look: flat("#7d5a38")}, floor: [svg(200, 100, "<rect width='200' height='100' fill='#b9b77c'/><path d='M0 0h200v7H0zM0 93h200v7H0z' fill='#4a5a45'/><path d='M0 20h200M0 34h200M0 48h200M0 62h200M0 76h200' stroke='#a5a368' stroke-width='2'/><path d='M100 0v100' stroke='#8f8d58' stroke-width='3'/>"), "120cm 34cm"], pal: ["light", "#f0ecd9", "#fbf9ee", "#2a271c", "#3f6246"],
    left: {w: 220, items: [["shoji", 18, 10], ["kotatsu", 54, -10], ["zabuton", 0, -14]]}, mid: [{w: 58, items: [["scroll", 6, 82], ["bonsai", 2, 12]]}, {w: 60, items: [["frameA", 0, 110], ["zabuton", 2, -10]]}], right: {w: 210, items: [["shoji", 14, 10], ["bonsai", 150, 0]]}, top: ["paperLamp"]},
  {id: "rain", t: "Rainy city loft", say: "Neon and rain on the big window", time: "night", finish: "black", wall: flat("#5b6169"), floor: flat("#3a3d42"), pal: ["dark", "#1c2026", "#282d35", "#eef2f6", "#48d5e8"],
    left: {w: 290, items: [["winRain", 24, 44], ["armchair", 168, 0], ["neonRead", 84, 236]]}, mid: [{w: 96, items: [["arcLamp", 2, 0]]}, {w: 74, items: [["plantBig", 2, 0]]}], right: {w: 270, items: [["winRain", 20, 44], ["fern", 6, 0]]}},
  {id: "sakura", t: "Cherry blossom porch", say: "Out on the porch while the petals come down", time: "day", finish: "darkoak", outdoors: "hills", wall: flat("#bfe0ee"), floor: planks("#8a6242", "#644229", "#a67c59"), fx: "petals", pal: ["light", "#fbeef1", "#ffffff", "#2f1f24", "#b83b5e"],
    left: {w: 280, items: [["sakura", 6, 0], ["stoneLantern", 196, 0]]}, mid: [{w: 62, items: [["stoneLantern", 6, 0]]}, {w: 60, items: [["bonsai", 4, 0]]}], right: {w: 290, items: [["sakura", 20, 0], ["bonsai", 8, 0]]}},
  {id: "arcade", t: "Arcade", say: "Cabinets, a claw machine and too much neon", time: "night", finish: "black", wall: stripes("#241a4d", "#2a1f59", 30), low: {h: 6, look: flat("#ff4f8b")}, floor: [svg(120, 60, "<rect width='120' height='60' fill='#17113a'/><circle cx='20' cy='16' r='7' fill='#ff4f8b'/><path d='M60 40l14-24 14 24z' fill='#48d5e8'/><path d='M96 10q12 10 0 20t0 20' stroke='#ffd23f' stroke-width='4' fill='none'/><rect x='24' y='38' width='14' height='14' fill='#5af0c1' transform='rotate(20 31 45)'/>"), "50cm 25cm"], pal: ["dark", "#17113a", "#221a50", "#f7f2ff", "#ffd23f"],
    left: {w: 250, items: [["claw", 12, 0], ["cabinet", 108, 0], ["cabinet", 176, 0]]}, mid: [{w: 72, items: [["cabinet", 2, 0]]}, {w: 60, items: [["gacha", 3, 0]]}], right: {w: 240, items: [["cabinet", 8, 0], ["claw", 86, 0], ["gacha", 182, 0], ["neonPlay", 66, 196]]}},
  {id: "tower", t: "Wizard's tower", say: "Stone walls, candles and something bubbling", time: "night", finish: "darkoak", wall: [svg(160, 80, "<rect width='160' height='80' fill='#575a66'/><g fill='#656975'><rect x='2' y='2' width='70' height='36' rx='5'/><rect x='76' y='2' width='82' height='36' rx='5'/><rect x='-30' y='42' width='66' height='36' rx='5'/><rect x='40' y='42' width='54' height='36' rx='5'/><rect x='98' y='42' width='60' height='36' rx='5'/></g>"), "76cm 38cm"], floor: [svg(120, 60, "<rect width='120' height='60' fill='#3f414b'/><path d='M0 30h120M40 0v30M90 30v30' stroke='#2e3038' stroke-width='3'/>"), "80cm 26cm"], pal: ["dark", "#23222f", "#302e40", "#f1ecdf", "#e8c05a"],
    left: {w: 240, items: [["winRound", 20, 108], ["cauldron", 40, 0], ["sconce", 146, 128], ["banner", 176, 104]]}, mid: [{w: 40, items: [["sconce", 8, 126]]}, {w: 70, items: [["banner", 7, 100]]}], right: {w: 230, items: [["potions", 18, 110], ["cauldron", 26, 0], ["winRound", 112, 108], ["sconce", 98, 40]]}},
  {id: "space", t: "Space station", say: "A planet in the window and a suit by the door", time: "night", finish: "white", wall: [svg(200, 200, "<rect width='200' height='200' fill='#c3ccd4'/><path d='M0 0h200v200H0z' fill='none' stroke='#9daab5' stroke-width='5'/><path d='M0 70h200' stroke='#aeb9c3' stroke-width='3'/><circle cx='12' cy='12' r='3' fill='#8896a2'/><circle cx='188' cy='12' r='3' fill='#8896a2'/>"), "80cm 90cm"], low: {h: 8, look: flat("#48d5e8")}, floor: [svg(100, 50, "<rect width='100' height='50' fill='#76838f'/><path d='M0 25h100M25 0v50M75 0v50' stroke='#5f6b76' stroke-width='3'/>"), "40cm 20cm"], pal: ["light", "#e8edf1", "#ffffff", "#142230", "#1473a6"],
    left: {w: 270, items: [["porthole", 20, 86], ["console", 30, 0], ["astro", 190, 0]]}, mid: [{w: 68, items: [["astro", 3, 0]]}, {w: 60, items: [["fern", 0, 0]]}], right: {w: 230, items: [["porthole", 40, 86], ["fern", 50, 0], ["fern", 120, 0]]}},
  {id: "club", t: "School clubroom", say: "A chalkboard, desks and the evening sun", time: "evening", finish: "oak", wall: flat("#e8e1c8"), low: {h: 70, look: flat("#a9bfa9")}, floor: planks("#c49460", "#9f7343", "#d8ad7c"), pal: ["light", "#f0eddd", "#ffffff", "#232a22", "#2f5a47"],
    left: {w: 270, items: [["board", 20, 96], ["schoolDesk", 40, 0], ["schoolDesk", 128, 0]]}, mid: [{w: 94, items: [["locker", 2, 0]]}, {w: 74, items: [["schoolDesk", 2, 0], ["clock", 19, 150]]}], right: {w: 280, items: [["winClub", 20, 92], ["schoolDesk", 60, 0], ["locker", 190, 0]]}},
  {id: "cabin", t: "Snowy cabin", say: "A fire going and snow at the window", time: "night", finish: "oak", wall: [svg(200, 60, "<rect width='200' height='60' fill='#a26f43'/><path d='M0 0h200v6H0z' fill='#7a4f2c'/><path d='M0 30q60-6 120 0t80-2M30 46q40 5 90 0' stroke='#8d5e36' stroke-width='3' fill='none'/><path d='M0 8h200v7H0z' fill='#b98455'/>"), "90cm 22cm"], floor: planks("#6e4a2d", "#4c3019", "#8a6241"), pal: ["dark", "#2b1d13", "#3a291c", "#f8ecda", "#f08a3c"],
    left: {w: 290, items: [["fireplace", 16, 0], ["winSnow", 176, 92], ["logs", 180, 0]]}, mid: [{w: 64, items: [["logs", 2, 0], ["frameC", 2, 140]]}, {w: 48, items: [["floorLamp", 3, 0]]}], right: {w: 250, items: [["winSnow", 20, 92], ["armchair", 30, 0], ["floorLamp", 132, 0], ["frameA", 178, 110]]}},
  {id: "sea", t: "Under the sea", say: "A glass dome with fish going by", time: "day", finish: "blue", wall: ["linear-gradient(#0f6d92,#0a4a70)", "auto"], floor: [svg(200, 60, "<rect width='200' height='60' fill='#d8c69a'/><path d='M0 14q50-10 100 0t100 0M0 38q50-10 100 0t100 0' stroke='#c4b083' stroke-width='4' fill='none'/>"), "70cm 22cm"], fx: "bubbles", pal: ["dark", "#0b3550", "#0f4668", "#eaf7fb", "#ffb347"],
    left: {w: 260, items: [["fishes", 40, 130], ["coral", 10, -4], ["coral", 150, -8]]}, mid: [{w: 92, items: [["coral", 0, -6]]}, {w: 70, items: [["coral", -10, -8]]}], right: {w: 270, items: [["fishes", 50, 90], ["coral", 20, -4], ["coral", 160, -8]]}},
  {id: "ink", t: "Inside the page", say: "Black ink and screentone, so only the books have color", time: "day", finish: "white", wall: [svg(12, 12, "<rect width='12' height='12' fill='#fff'/><circle cx='3' cy='3' r='1.5' fill='#111' opacity='.42'/><circle cx='9' cy='9' r='1.5' fill='#111' opacity='.42'/>"), "2.2cm 2.2cm"], low: {h: 3, look: flat("#111111")}, floor: ["repeating-linear-gradient(90deg,#fff 0 1.4cm,#111 1.4cm 1.6cm)", "auto"], ink: true, pal: ["light", "#ffffff", "#ffffff", "#0c0c0c", "#0c0c0c"],
    left: {w: 210, items: [["inkBurst", 14, 40]]}, mid: [{w: 34, items: []}, {w: 34, items: []}], right: {w: 200, items: [["inkBubble", 30, 110]]}},
  {id: "own", t: "Your own", say: "Your wall color or photo, and your floor", time: "day", finish: "white", wall: flat("#d9dde2"), floor: planks("#c9a273", "#a57f52", "#dab88c"), pal: ["light", "#eef0f3", "#ffffff", "#1b2026", "#8a3ffc"], left: {w: 60, items: []}, mid: [{w: 26, items: []}, {w: 26, items: []}], right: {w: 60, items: []}}
];
export const FLOORS = {oak: ["Light wood", planks("#c9a273", "#a57f52", "#dab88c")], dark: ["Dark wood", planks("#6b4327", "#4a2c17", "#8a5b38")], tile: ["Checkered tile", tiles("#eef0ec", "#cfd9d4")], grey: ["Concrete", flat("#7d8288")], carpet: ["Carpet", flat("#6a5d78")]};
for (const r of ROOMS) for (const g of [r.left, r.right, ...r.mid]) g.items = g.items.filter(i => PROPS[i[0]]);

export const TIMES = [["room", "The room's own"], ["day", "Day"], ["evening", "Evening"], ["night", "Night"], ["clock", "Follow the clock"]];
export const roomNow = () => Object.assign({id: "bookstore", time: "room"}, db.settings.room);
export const setRoom = more => setSetting("room", Object.assign(roomNow(), more));
export const ownRoom = () => Object.assign({color: "#d9dde2", floor: "oak", photo: null, furniture: ""}, db.settings.ownRoom);
export function theRoom(id) {
  const r = ROOMS.find(x => x.id === (id || roomNow().id)) || ROOMS[0];
  if (r.id !== "own") return r;
  const o = ownRoom(), from = ROOMS.find(x => x.id === o.furniture), dark = contrast(o.color, "#ffffff") > 4.2;
  return Object.assign({}, r, {wall: flat(o.color), floor: (FLOORS[o.floor] || FLOORS.oak)[1], photo: o.photo, pal: dark ? ["dark", mix(o.color, "#0c0c10", 0.62), mix(o.color, "#0c0c10", 0.45), "#f5f5f7", readable(mix(o.color, "#ffffff", 0.45), mix(o.color, "#0c0c10", 0.45), 4.5)] : ["light", mix(o.color, "#ffffff", 0.7), "#ffffff", "#17191d", readable(o.color, "#ffffff", 4.6)]}, from ? {left: from.left, mid: from.mid, right: from.right, top: from.top} : {});
}
export function timeNow(room) {
  const t = roomNow().time;
  if (t === "room") return room.time;
  if (t !== "clock") return t;
  const h = new Date().getHours();
  return h >= 7 && h < 17 ? "day" : h >= 17 && h < 20 ? "evening" : "night";
}
// the app's own colors, to go with the room
export function dress() {
  const r = theRoom(), [mode, bg, panel, ink, accent] = r.pal, root = document.documentElement, on = contrast(accent, "#ffffff") >= 4.3 ? "#ffffff" : "#14110f";
  const v = {bg, panel, ink, accent, "on-accent": on, soft: mix(ink, panel, mode === "dark" ? 0.24 : 0.28), line: mix(ink, panel, mode === "dark" ? 0.8 : 0.84), sunk: mix(ink, bg, mode === "dark" ? 0.9 : 0.93), "accent-text": readable(accent, panel, 4.6)};
  const css = ":root{color-scheme:" + mode + ";" + Object.entries(v).map(([k, x]) => "--" + k + ":" + x).join(";") + "}";
  let e = document.getElementById("mgv-dress");
  if (!e) { e = document.createElement("style"); e.id = "mgv-dress"; document.head.appendChild(e); }
  if (e.textContent !== css) { e.textContent = css; try { localStorage.setItem("mgv.dress", css); } catch (x) { /* (off) */ } document.querySelectorAll("meta[name=theme-color]").forEach(m => { m.content = bg; }); }
  root.dataset.room = r.id;
  root.dataset.mode = mode;
}
