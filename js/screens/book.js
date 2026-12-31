// One book, up close: what it is, how many you have, its condition, what it's worth, and its own spine picture.
import {html, useState, Icon, Sheet, Cover, Stepper, Seg, Switch, money, fmtDate, toast, plural} from "../ui.js";
import {db, useDb, put} from "../store.js";
import {whole, volName, CONDS, PRINTS, setBook, dropBook, worthOf, booksOf, fullName, bookId, owned} from "../books.js";
import {KINDS} from "../formats.js";
import {go} from "../nav.js";
import {sizeOf} from "../shelves.js";
import {spinePic, coverPic, removePictures} from "../photos.js";
import {volumeQuery, soldLink, linkTo, myShops, SHOPS} from "../shops.js";
import {Cutter} from "./cutter.js";

const num = t => { const v = parseFloat(String(t).replace(/[^\d.]/g, "")); return isFinite(v) ? Math.round(v * 100) / 100 : null; };
export function BookSheet({id, onClose, onOpen}) {
  useDb();
  const b = db.books.find(x => x.id === id), [cut, setCut] = useState(false);
  if (!b) return null;
  const {s, e, v} = whole(b);
  if (!s || !e) return null;
  const [w, from] = worthOf(b), set = booksOf(s.id).filter(x => x.ed === b.ed).sort((x, y) => x.n - y.n), at = set.findIndex(x => x.id === id), prev = set[at - 1], next = set[at + 1];
  const change = more => setBook(b, more);
  const inches = cm => String(Math.round(cm / 2.54 * 100) / 100);
  const measure = (k, v) => { const size = Object.assign({}, b.size); if (v > 0 && v < 20) size[k] = Math.round(v * 2.54 * 100) / 100; else delete size[k]; change({size: Object.keys(size).length ? size : null}); };
  if (cut) return html`<${Cutter} s=${s} e=${e} start=${[b.n]} onClose=${() => setCut(false)}/>`;
  return html`<${Sheet} title=${volName(e, v || b)} onClose=${onClose} side foot=${html`
      <button type="button" class="btn" disabled=${!prev} onClick=${() => onOpen(prev.id)} aria-label="Previous volume"><${Icon} name="back"/></button>
      <a class="btn wide" href=${"#/series/" + s.id}>Open the series</a>
      <button type="button" class="btn" disabled=${!next} onClick=${() => onOpen(next.id)} aria-label="Next volume"><${Icon} name="chevron"/></button>`}>
    <div class="book-top"><${Cover} s=${s} ed=${e} v=${v} bid=${id} w=${420}/>
      <div><h3>${s.title}</h3><p class="soft">${e.id === "std" ? KINDS[e.kind].t : e.name}${e.pub ? ", " + e.pub : ""}</p>
        ${v && v.from ? html`<p class="soft">Volumes ${v.from}–${v.to} inside</p>` : null}
        ${v && v.date ? html`<p class="soft">Out ${fmtDate(v.date)}</p>` : null}${v && v.pages ? html`<p class="soft">${v.pages} pages</p>` : null}${v && v.isbn ? html`<p class="soft">ISBN ${v.isbn}</p>` : null}
        <p class="worth">${money(w)}<small>${{yours: "your value", market: "market price", cover: "cover price" + (b.cond && b.cond !== "new" ? ", less for wear" : ""), none: ""}[from]}</small></p></div></div>
    <div class="line"><span>Copies</span><${Stepper} label="Copies" value=${b.qty || 1} min=${1} onChange=${q => change({qty: q})}/></div>
    <${Switch} on=${b.read} onChange=${r => change({read: r})}>I've read it</${Switch}>
    <div class="field"><span>Condition</span><${Seg} small label="Condition" options=${CONDS.map(c => [c[0], c[1]])} value=${b.cond} onPick=${c => change({cond: c === b.cond ? null : c})}/></div>
    <div class="field"><span>Printing</span><${Seg} small label="Printing" options=${PRINTS} value=${b.print} onPick=${p => change({print: p === b.print ? null : p})}/></div>
    <div class="two"><label class="field"><span>Paid, each</span><input inputmode="decimal" placeholder="$0.00" value=${b.paid ?? ""} onChange=${ev => change({paid: num(ev.target.value)})}/></label>
      <label class="field"><span>Your value, each</span><input inputmode="decimal" placeholder=${from === "yours" ? "" : money(w)} value=${b.val ?? ""} onChange=${ev => change({val: num(ev.target.value)})}/></label></div>
    <label class="field"><span>Note</span><input value=${b.note || ""} placeholder="Signed, gift, lent to…" onChange=${ev => change({note: ev.target.value.trim()})}/></label>
    <div class="field"><span>Size of this book, in inches</span><div class="three">${[["h", "Height"], ["d", "Depth"], ["t", "Thickness"]].map(([k, t]) => html`<label class="field"><span>${t}</span><input inputmode="decimal" key=${id + k} value=${(b.size || {})[k] ? inches(b.size[k]) : ""} placeholder=${inches(sizeOf(id)[k === "t" ? "w" : k])} onChange=${ev => measure(k, num(ev.target.value))}/></label>`)}</div>
      <p class="soft">The grey numbers come from your spine photos, bookstore listings, or what is usual for this kind of book. Measure your copy and type it in to have the shelf match.</p></div>
    <div class="acts"><button type="button" class="btn" onClick=${() => setCut(true)}><${Icon} name="camera"/>${spinePic(id) ? "Change its spine picture" : "Add its real spine"}</button>
      ${spinePic(id) ? html`<button type="button" class="btn" onClick=${() => { removePictures(["sp:" + id]); toast("Back to the drawn spine"); }}>Use the drawn spine</button>` : null}
      <a class="btn" target="_blank" rel="noopener" href=${soldLink(volumeQuery(s, e, v || b))}><${Icon} name="link"/>What it sold for on eBay</a>
      <button type="button" class="btn danger" onClick=${() => { const undo = dropBook(id); onClose(); toast(fullName(s, e, v || b) + " taken off your shelf", undo); }}><${Icon} name="trash"/>Take it off my shelf</button></div>
  </${Sheet}>`;
}
