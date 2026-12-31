// The rooms the bookcases stand in: real-looking pictures of each (made in 3D, see tools/rooms), and the app's colors to go
// with them. A room with daylight has a picture for the day, the evening and the night; the others look one way.
import {db, setSetting} from "./store.js";
import {mix, contrast, readable} from "./spines.js";

export const ROOMS = [
  {id: "bookstore", t: "Bookstore", say: "Shelves of new releases, display tables and daylight", time: "day", finish: "white", pal: ["light", "#f5f1ea", "#ffffff", "#221d19", "#b83427"]},
  {id: "library", t: "Old library", say: "Dark paneling, a rolling ladder and tall windows", time: "evening", finish: "walnut", pal: ["dark", "#1a2f29", "#223b33", "#f0e8d6", "#d9a94e"]},
  {id: "office", t: "Home office", say: "A desk by the window and a couch to read on", time: "day", finish: "oak", pal: ["light", "#eaf0ed", "#ffffff", "#1b2824", "#a8472c"]},
  {id: "bedroom", t: "Bedroom at night", say: "String lights, a made bed and the city outside", time: "own", finish: "white", pal: ["dark", "#262138", "#322c48", "#f3eefb", "#ffc46b"]},
  {id: "cafe", t: "Manga café", say: "Brick, warm lamps and an espresso machine", time: "evening", finish: "darkoak", pal: ["dark", "#2a1b16", "#38251e", "#f7ebdd", "#e9a13b"]},
  {id: "tatami", t: "Tatami room", say: "Paper screens, a low table and a hanging scroll", time: "day", finish: "oak", pal: ["light", "#f2ecdb", "#fcf9ef", "#2a251a", "#3f6246"]},
  {id: "rain", t: "Rainy city loft", say: "Big windows, a velvet couch and rain on the glass", time: "own", finish: "black", pal: ["dark", "#1a1d23", "#262a32", "#eef2f6", "#f0a35a"]},
  {id: "sakura", t: "Cherry blossom porch", say: "Out on the porch while the petals come down", time: "day", finish: "darkoak", pal: ["light", "#fbf0f2", "#ffffff", "#2f1f24", "#b03a5a"]},
  {id: "arcade", t: "Arcade", say: "Glowing cabinets, a claw machine and neon", time: "own", finish: "black", pal: ["dark", "#17123a", "#231b50", "#f7f2ff", "#ffd23f"]},
  {id: "tower", t: "Wizard's tower", say: "Stone, candles, potions and a full moon", time: "own", finish: "darkoak", pal: ["dark", "#221c17", "#312821", "#f3e9d8", "#e8b04a"]},
  {id: "space", t: "Space station", say: "A planet in the window and a garden under lights", time: "own", finish: "white", pal: ["light", "#e9eef2", "#ffffff", "#142230", "#c2521c"]},
  {id: "club", t: "School clubroom", say: "A chalkboard, desks and low sun through the windows", time: "evening", finish: "oak", pal: ["light", "#f1ecdc", "#ffffff", "#262219", "#2f5a47"]},
  {id: "cabin", t: "Snowy cabin", say: "A fire going and snow at the window", time: "night", finish: "oak", pal: ["dark", "#2b1d13", "#3a291c", "#f8ecda", "#f08a3c"]},
  {id: "sea", t: "Aquarium", say: "Two big tanks and quiet blue light", time: "own", finish: "blue", pal: ["dark", "#0a2736", "#103648", "#e8f6fb", "#ffb347"]},
  {id: "ink", t: "Manga artist's studio", say: "Pages pinned up, ink, and a drawing table", time: "day", finish: "white", pal: ["light", "#f3f1ec", "#ffffff", "#1a1a1a", "#b8402c"]},
  {id: "own", t: "Your own", say: "Your wall color or photo, and your floor", time: "day", finish: "white", pal: ["light", "#eef0f3", "#ffffff", "#1b2026", "#8a3ffc"]}
];
export const FLOORS = {oak: "Light wood", dark: "Dark wood", grey: "Grey wood"};
// (raise the number when the pictures change, so every phone fetches the new ones)
const PRINT = 1;
export const roomPic = (id, time, small) => "rooms/" + id + "-" + time + (small ? "-small" : "") + ".webp?" + PRINT;
export const roomLight = (id, time) => "rooms/" + id + "-" + time + "-light.webp?" + PRINT;
export const MASKS = {wall: ["l", "r"].map(x => "rooms/own-wall-" + x + ".webp?" + PRINT), floor: ["l", "r"].map(x => "rooms/own-floor-" + x + ".webp?" + PRINT)};

export const TIMES = [["room", "The room's own"], ["day", "Day"], ["evening", "Evening"], ["night", "Night"], ["clock", "Follow the clock"]];
export const roomNow = () => Object.assign({id: "bookstore", time: "room"}, db.settings.room);
export const setRoom = more => setSetting("room", Object.assign(roomNow(), more));
export const ownRoom = () => Object.assign({color: "#d9dde2", floor: "oak", photo: null}, db.settings.ownRoom);
export function theRoom(id) {
  const r = ROOMS.find(x => x.id === (id || roomNow().id)) || ROOMS[0];
  if (r.id !== "own") return r;
  const o = ownRoom(), dark = contrast(o.color, "#ffffff") > 4.2;
  return Object.assign({}, r, {color: o.color, floor: FLOORS[o.floor] ? o.floor : "oak", pal: dark ? ["dark", mix(o.color, "#0c0c10", 0.62), mix(o.color, "#0c0c10", 0.45), "#f5f5f7", readable(mix(o.color, "#ffffff", 0.45), mix(o.color, "#0c0c10", 0.45), 4.5)] : ["light", mix(o.color, "#ffffff", 0.7), "#ffffff", "#17191d", readable(o.color, "#ffffff", 4.6)]});
}
export function timeNow(room) {
  const t = roomNow().time;
  if (room.time === "own") return "own";   // (one look only)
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
