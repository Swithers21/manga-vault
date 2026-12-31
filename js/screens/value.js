// What it's all worth: in all, by kind, by series, the most valuable books, and how it's changed.
import {html, useState, useEffect, Icon, Cover, Seg, Spark, plural, money, moneyBig, today, fmtDate} from "../ui.js";
import {db, useDb, noteWorth} from "../store.js";
import {whole, totalOf, worthOf, KINDS, KIND_ORDER, sortSeries, seriesState, volName, fullName, edOf, seriesOf} from "../books.js";
import {usePrices, fetchPrices, stopPrices, pcKey, marketInfo} from "../prices.js";
import {saveFile} from "../backup.js";
import {BookSheet} from "./book.js";

export function ValueScreen() {
  useDb();
  const pc = usePrices(), [open, setOpen] = useState(null), [by, setBy] = useState("series"), [more, setMore] = useState(12);
  const rows = db.books.map(b => ({b, ...whole(b), w: worthOf(b), t: totalOf(b)})).filter(r => r.e), total = rows.reduce((t, r) => t + r.t, 0), copies = rows.reduce((t, r) => t + (r.b.qty || 1), 0);
  const paidRows = rows.filter(r => r.b.paid != null), paid = paidRows.reduce((t, r) => t + r.b.paid * (r.b.qty || 1), 0), paidWorth = paidRows.reduce((t, r) => t + r.t, 0);
  useEffect(() => { if (total) noteWorth(today(), Math.round(total * 100) / 100); }, [Math.round(total)]);
  const days = Object.keys(db.worth).sort(), kinds = KIND_ORDER.map(k => [k, rows.filter(r => r.e.kind === k)]).filter(x => x[1].length), max = Math.max(1, ...kinds.map(([, l]) => l.reduce((t, r) => t + r.t, 0)));
  const src = {yours: 0, market: 0, cover: 0};
  for (const r of rows) if (r.w[1] in src) src[r.w[1]]++;
  const tops = [...rows].sort((a, b) => b.w[0] - a.w[0]).slice(0, more), series = sortSeries(db.series.filter(s => rows.some(r => r.s === s)), "worth").slice(0, more);
  const csv = () => { const q = x => "\"" + String(x ?? "").replace(/"/g, "\"\"") + "\""; saveFile(new Blob(["\ufeff" + [["Series", "Edition", "Volume", "Copies", "Condition", "Printing", "Paid each", "Value each", "Value from", "ISBN", "Publisher", "Note"], ...rows.sort((a, b) => a.s.title.localeCompare(b.s.title) || a.b.n - b.b.n).map(r => [r.s.title, r.e.name, r.b.n, r.b.qty || 1, r.b.cond, r.b.print, r.b.paid, r.w[0].toFixed(2), {yours: "your number", market: "PriceCharting", cover: "cover price"}[r.w[1]], r.v && r.v.isbn, r.e.pub, r.b.note])].map(l => l.map(q).join(",")).join("\r\n")], {type: "text/csv"}), "Manga Vault collection.csv"); };
  return html`<div class="page wide"><header class="page-head"><h1>Value</h1></header>
    <div class="total"><div><b>${money(total)}</b><p>${plural(copies, "book")}${copies ? ", " + money(total / copies) + " each on average" : ""}</p>${paidRows.length ? html`<p>You paid ${money(paid)} for ${plural(paidRows.length, "of them", "of them")}, now ${money(paidWorth)}.</p>` : null}</div>
      ${days.length > 1 ? html`<figure><${Spark} points=${days.map(d => db.worth[d])} label=${"Value from " + fmtDate(days[0]) + " to " + fmtDate(days[days.length - 1])}/><figcaption><span>${fmtDate(days[0])}</span><span>${fmtDate(days[days.length - 1])}</span></figcaption></figure>` : null}</div>
    ${rows.length ? html`<section><h2>Where the numbers come from</h2><p>${[src.cover ? plural(src.cover, "book") + " at cover price, an estimate for each publisher and edition" + (rows.some(r => r.b.cond && r.b.cond !== "new") ? ", less for wear" : "") : "", src.market ? plural(src.market, "book") + " at PriceCharting's price for used copies" : "", src.yours ? plural(src.yours, "book") + " at your own number" : ""].filter(Boolean).join("; ")}.</p>
      ${pcKey() ? pc.busy ? html`<p role="status">Asking PriceCharting: ${pc.done} of ${pc.of} <button type="button" class="link" onClick=${stopPrices}>Stop</button></p><progress max=${pc.of} value=${pc.done}></progress>` : html`<button type="button" class="btn" onClick=${() => fetchPrices(rows.map(r => ({id: r.b.id, title: r.e.name.startsWith(r.s.title) ? r.e.name.split(",")[0] : r.s.title, n: r.b.n, edition: r.e.name})))}>Get market prices</button>` : html`<p class="soft">Have a PriceCharting key? Add it in <a href="#/settings">Settings</a> to use what copies really sell for.</p>`}
      ${pc.bad ? html`<p class="warn">${pc.bad}</p>` : null}</section>
    <section><h2>By kind</h2><div class="bars">${kinds.map(([k, l]) => { const t = l.reduce((x, r) => x + r.t, 0); return html`<div><span>${KINDS[k].many}</span><i style=${"--p:" + t / max * 100 + "%"}></i><b>${moneyBig(t)}</b><small>${l.reduce((x, r) => x + (r.b.qty || 1), 0)}</small></div>`; })}</div></section>
    <section><div class="tools"><h2>Worth the most</h2><${Seg} small label="By" options=${[["series", "Series"], ["books", "Single books"]]} value=${by} onPick=${setBy}/></div>
      <ul class="rows">${by === "series" ? series.map(s => { const st = seriesState(s); return html`<li key=${s.id}><a href=${"#/series/" + s.id}><${Cover} s=${s} w=${80}/><span class="row-t"><b>${s.title}</b><small>${plural(st.copies, "book")}</small></span><span class="row-v">${money(st.worth)}</span></a></li>`; }) : tops.map(r => html`<li key=${r.b.id}><button type="button" onClick=${() => setOpen(r.b.id)}><${Cover} s=${r.s} ed=${r.e} v=${r.v} bid=${r.b.id} w=${80}/><span class="row-t"><b>${r.s.title}</b><small>${r.e.id === "std" ? "" : r.e.name + ", "}${volName(r.e, r.v || r.b).toLowerCase()}</small></span><span class="row-v">${money(r.w[0])}</span></button></li>`)}</ul>
      ${(by === "series" ? db.series.length : rows.length) > more ? html`<button type="button" class="btn more" onClick=${() => setMore(more + 24)}>Show more</button>` : null}</section>
    <section><button type="button" class="btn" onClick=${csv}>Save it all as a spreadsheet</button></section>` : html`<p>Add your manga and its value adds up here.</p>`}
    ${open ? html`<${BookSheet} id=${open} onClose=${() => setOpen(null)} onOpen=${setOpen}/>` : null}</div>`;
}
