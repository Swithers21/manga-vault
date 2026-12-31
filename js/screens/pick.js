// Can't decide what to read? A series from your own shelves, picked for you: the spines run past and one comes out.
import {html, useState, useEffect, useRef, Icon, Cover, Seg, plural, toast} from "../ui.js";
import {db, useDb, setSetting} from "../store.js";
import {booksOf, seriesState, setSeries, kindsOf, isSide, edOf, READING, volName, KINDS, KIND_ORDER} from "../books.js";
import {Spine, specOf} from "../spines.js";
import {sizeOf} from "../shelves.js";

const LENS = [["", "Any length"], ["short", "Up to 5 volumes"], ["mid", "6 to 15"], ["long", "More than 15"]];
export function PickScreen() {
  useDb();
  const [f, setF] = useState(() => Object.assign({read: "unread", kind: "", len: "", genre: "", whole: false}, db.settings.pickBy)), [run, setRun] = useState(null), [got, setGot] = useState(null), timer = useRef(0), strip = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const set = more => { const n = Object.assign({}, f, more); setF(n); setSetting("pickBy", n); setGot(null); setRun(null); };
  const pool = db.series.filter(s => { const bs = booksOf(s.id), st = seriesState(s), n = bs.length; return n && (f.read === "all" || (f.read === "unread" ? s.reading !== "done" && bs.some(b => !b.read) : f.read === "now" ? s.reading === "now" : s.reading === "done" || bs.every(b => b.read))) && (!f.kind || (f.kind === "side" ? isSide(s) : kindsOf(s).includes(f.kind))) && (!f.genre || (s.genres || []).includes(f.genre)) && (!f.whole || st.full) && ({"": 1, short: n <= 5, mid: n > 5 && n <= 15, long: n > 15})[f.len]; });
  const genres = [...new Set(db.series.filter(s => booksOf(s.id).length).flatMap(s => s.genres || []))].sort(), kinds = KIND_ORDER.filter(k => db.series.some(s => booksOf(s.id).length && kindsOf(s).includes(k)));
  const spin = () => {
    if (!pool.length) return;
    const last = db.settings.picks || [], fresh = pool.filter(s => !last.slice(0, Math.min(3, pool.length - 1)).includes(s.id)), rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }, win = fresh[rnd(fresh.length)];
    const first = s => booksOf(s.id).sort((a, b) => a.n - b.n), line = [];
    while (line.length < 96) line.push(...[...pool].sort(() => Math.random() - 0.5).map(s => { const b = first(s); return b[rnd(b.length)].id; }));
    const next = first(win).find(b => !b.read) || first(win)[0], at = 50;
    line.length = 96;
    line[at] = next.id;
    setGot(null);
    setRun({line, at, k: Date.now()});
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => { setGot({s: win, b: next}); setSetting("picks", [win.id, ...last.filter(x => x !== win.id)].slice(0, 12)); }, still ? 60 : 3300);
  };
  useEffect(() => {
    if (!run || !strip.current) return;
    const el = strip.current, t = el.children[run.at], x = -(t.offsetLeft + t.offsetWidth / 2);
    el.style.transition = "none"; el.style.transform = "translateX(0)";
    el.getBoundingClientRect();
    el.style.transition = ""; el.style.transform = "translateX(" + x + "px)";
  }, [run && run.k]);
  const s = got && got.s, e = got && edOf(s, got.b.ed), v = e && e.vols.find(y => y.n === got.b.n);
  return html`<div class="page wide pick"><header class="page-head"><h1>What should I read?</h1></header>
    <div class="reel" aria-hidden="true"><div class="reel-in" ref=${strip} style="--cm:min(11px,2.9vw)">${run ? run.line.map((id, i) => html`<span class=${got && i === run.at ? "out" : ""} key=${run.k + "-" + i}><${Spine} id=${id}/></span>`) : pool.slice(0, 40).map(x => html`<span key=${x.id}><${Spine} id=${booksOf(x.id).sort((a, b) => a.n - b.n)[0].id}/></span>`)}</div><i class="reel-mark"></i></div>
    <div class="pick-go"><button type="button" class="btn main big" disabled=${!pool.length || run && !got} onClick=${spin}>${got ? "Pick another" : run ? "Picking…" : "Pick for me"}</button><p class="soft">${pool.length ? "From " + plural(pool.length, "series", "series") + " on your shelves" : db.books.length ? "Nothing on your shelves matches. Loosen the choices below." : "Add some manga first."}</p></div>
    <div aria-live="polite">${got ? html`<div class="chosen"><${Cover} s=${s} ed=${e} v=${v} bid=${got.b.id} w=${420}/><div><h2>${s.title}</h2><p class="soft">${[s.author, (s.genres || []).slice(0, 3).join(", ")].filter(Boolean).join(". ")}</p><p><b>${booksOf(s.id).some(b => b.read) ? "Carry on with " : "Start with "}${volName(e, v || got.b).toLowerCase()}.</b> You have ${plural(booksOf(s.id).length, "volume")}.</p><p class="about">${s.about}</p>
      <div class="acts"><button type="button" class="btn main" disabled=${s.reading === "now"} onClick=${() => { const undo = setSeries(s, {reading: "now"}); setGot({s: Object.assign({}, s, {reading: "now"}), b: got.b}); toast("Marked as reading", undo); }}>${s.reading === "now" ? "Reading it" : "I'll read this"}</button><a class="btn" href=${"#/series/" + s.id}>Open it</a></div></div></div>` : null}</div>
    <section class="pick-f"><h2>Choose from</h2><${Seg} small label="Read or not" options=${[["unread", "Not finished yet"], ["now", "Reading now"], ["done", "Read before"], ["all", "Everything"]]} value=${f.read} onPick=${read => set({read})}/>
      <${Seg} small label="Kind" options=${[["", "Any kind"], ...kinds.map(k => [k, KINDS[k].many]), ["side", "Side stories"]]} value=${f.kind} onPick=${kind => set({kind})}/><${Seg} small label="Length" options=${LENS} value=${f.len} onPick=${len => set({len})}/>
      <div class="tools"><label class="pickbox"><select aria-label="Genre" value=${f.genre} onChange=${x => set({genre: x.target.value})}><option value="">Any genre</option>${genres.map(g => html`<option>${g}</option>`)}</select></label><label class="check"><input type="checkbox" checked=${f.whole} onChange=${x => set({whole: x.target.checked})}/>Only sets I have all of</label></div></section></div>`;
}
