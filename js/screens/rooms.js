// Rooms: where your bookcases stand, the time of day, and a room of your own.
import {html, useState, useMemo, Icon, Seg, toast} from "../ui.js";
import {db, useDb, setSetting} from "../store.js";
import {ROOMS, roomNow, setRoom, TIMES, FLOORS, ownRoom, theRoom} from "../rooms.js";
import {unit, bookcases} from "../shelves.js";
import {Scene} from "../scene.js";
import {Finish} from "./shelf.js";
import {wallPhoto, setWall} from "../wallpaper.js";
import {back} from "../nav.js";

const none = () => {};
export function RoomsScreen() {
  useDb();
  const r = roomNow(), o = ownRoom(), own = more => setSetting("ownRoom", Object.assign(o, more)), u = unit();
  const mini = useMemo(() => bookcases().cases.slice(0, 1), [db.books, db.settings.unit]);
  return html`<div class="page wide"><header class="page-head"><button type="button" class="round" aria-label="Back" onClick=${() => back("shelf")}><${Icon} name="back"/></button><h1>Rooms</h1></header>
    <div class="tools">${theRoom().time === "own" ? html`<p class="soft">${theRoom().t} is always lit like this. Rooms with daylight also come in evening and night.</p>` : html`<${Seg} small label="Time of day" options=${TIMES} value=${r.time} onPick=${time => setRoom({time})}/>`}</div>
    <div class="rooms">${ROOMS.map(x => { const full = theRoom(x.id); return html`<button type="button" class="room" aria-pressed=${r.id === x.id} key=${x.id} onClick=${() => setRoom({id: x.id})}><span class="room-pic" aria-hidden="true" inert><${Scene} cases=${mini} scale=${0.62} press=${none} room=${full} small wallPhoto=${x.id === "own" ? wallPhoto() : null}/></span><b>${x.t}</b><small>${x.say}</small></button>`; })}</div>
    ${r.id === "own" ? html`<section><h2>Your own room</h2><div class="two"><label class="field"><span>Wall color</span><input type="color" value=${o.color} onChange=${e => own({color: e.target.value})}/></label>
      <div class="field"><span>Wall photo</span><span class="join"><label class="btn">Choose a photo<input type="file" class="hide" accept="image/*" onChange=${e => e.target.files[0] && setWall(e.target.files[0]).catch(() => toast("That picture couldn't be opened."))}/></label>${wallPhoto() ? html`<button type="button" class="btn" onClick=${() => setWall(null)}>Take it down</button>` : null}</span></div></div>
      <div class="field"><span>Floor</span><${Seg} small label="Floor" options=${Object.entries(FLOORS)} value=${o.floor} onPick=${floor => own({floor})}/></div>
</section>` : null}
    <section><h2>Bookcases</h2><${Finish} value=${u.finish} onPick=${finish => { setSetting("unit", Object.assign(u, {finish})); }}/><p class="soft">Size, shelves and glass doors are under Arrange, on the shelves.</p></section></div>`;
}
