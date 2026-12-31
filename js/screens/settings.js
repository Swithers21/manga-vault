// Settings: sync with Google Drive, the shops you use, PriceCharting, and backups.
import {html, useState, useRef, Icon, Switch, toast, fmtDate, plural, Seg} from "../ui.js";
import {db, useDb} from "../store.js";
import {useSync, signIn, turnOff, syncNow, autoSignIn, setAutoSignIn} from "../sync.js";
import {SHOPS, myShops, setShops} from "../shops.js";
import {pcKey, setPcKey, usePrices} from "../prices.js";
import {saveBackup, takeFile} from "../backup.js";
import {back} from "../nav.js";
import {madeWhen, lookNow} from "../update.js";

export function SettingsScreen() {
  useDb(); usePrices();
  const s = useSync(), mine = myShops(), [key, setKey] = useState(pcKey());
  return html`<div class="page"><header class="page-head"><button type="button" class="round" aria-label="Back" onClick=${() => back("shelf")}><${Icon} name="back"/></button><h1>Settings</h1></header>
    <section><h2>Your other devices</h2>${s.state === "off" ? html`<p>Sign in with Google to keep your shelves the same on every device. They're saved in your own Google Drive.</p><button type="button" class="btn main" onClick=${() => signIn()}>Turn on sync with Google Drive</button>`
      : html`<p role="status">${{on: "In sync" + (s.last ? ", last at " + new Date(s.last).toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"}) : ""), syncing: "Syncing…", paused: "Google needs you to sign in again.", trouble: "Couldn't sync: " + s.error}[s.state]}${s.who ? html`<small class="soft"> (${s.who})</small>` : null}</p><div class="acts">${s.state === "paused" ? html`<button type="button" class="btn main" onClick=${() => signIn()}>Sign in again</button>` : html`<button type="button" class="btn" onClick=${() => syncNow()}>Sync now</button>`}<button type="button" class="btn" onClick=${() => signIn(true)}>Use another account</button><button type="button" class="btn" onClick=${turnOff}>Turn off</button></div><${Switch} on=${autoSignIn()} onChange=${setAutoSignIn}>Sign back in by itself</${Switch}>`}</section>
    <section><h2>Shops</h2><p class="soft">The ones you pick show up wherever there's something to buy, in this order.</p><div class="chips">${[...mine, ...Object.keys(SHOPS).filter(k => !mine.includes(k))].map(k => html`<button type="button" aria-pressed=${mine.includes(k)} onClick=${() => setShops(mine.includes(k) ? mine.filter(x => x !== k) : [...mine, k])}>${SHOPS[k][0]}</button>`)}</div></section>
    <section><h2>PriceCharting</h2><p class="soft">With a key from a PriceCharting subscription, the Value screen can use what copies really sell for. The key stays on this device.</p><label class="field"><span>Your key</span><span class="join"><input type="password" autocomplete="off" value=${key} onInput=${e => setKey(e.target.value)}/><button type="button" class="btn" onClick=${() => { setPcKey(key); toast(key.trim() ? "Key saved on this device" : "Key removed"); }}>Save</button></span></label></section>
    <section><h2>Backup</h2><p class="soft">Everything but your pictures, in one file.</p><div class="acts"><button type="button" class="btn" onClick=${saveBackup}>Save a backup</button><label class="btn">Bring one back<input type="file" class="hide" accept=".json,application/json" onChange=${async e => { const f = e.target.files[0]; e.target.value = ""; if (f) try { toast(await takeFile(f)); } catch (x) { toast(x.message); } }}/></label></div></section>
    <section><h2>Updates</h2><p class="soft">New versions come by themselves. This one was made ${madeWhen()}.</p><div class="acts"><button type="button" class="btn" onClick=${async () => toast(await lookNow())}>Look for an update</button></div></section>
    <section><h2>About</h2><p class="soft">Series information from AniList. Books and covers from Open Library, Wikipedia, Apple Books and the publishers. Not connected with any of them, or with IKEA. BILLY's measurements are IKEA's own.</p><p class="soft">The rooms are made for this app. A few things in them are by others, resized: the leather couch and the small plant (DGG, Fran Calvente and Rico Cilliers), the velvet couch and the pouf (Wayfair) and the map of Earth (Solar System Scope), all <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p><p><a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p></section></div>`;
}
