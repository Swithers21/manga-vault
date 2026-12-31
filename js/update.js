// New versions, without closing the app and opening it again: sw.js fetches one whole, and this page starts over on it as
// soon as nothing would be lost (no panel open, nothing being typed, no change still being saved).
import {toast, fmtDate} from "./ui.js";
import {busy} from "./sync.js";

// (the website's build writes when this version was made)
export const MADE = "";
export const madeWhen = () => MADE ? fmtDate(MADE) + ", " + new Date(MADE).toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"}) : "a test copy";

const NOTE = "mgv.updated", box = "serviceWorker" in navigator ? navigator.serviceWorker : null;
let due = false, looked = 0, touched = 0, waiting = 0;
function startOver() {
  clearTimeout(waiting);
  if (!due) return;
  if (busy() || Date.now() - touched < 1200) { waiting = setTimeout(startOver, 700); return; }
  due = false;
  try { sessionStorage.setItem(NOTE, "1"); } catch (e) { /* (off) */ }
  location.reload();
}
async function look() { looked = Date.now(); const r = box && await box.getRegistration(); return r ? r.update() : null; }

export function startUpdates() {
  let fresh = location.search === "?updated";   // (sw.js started an old copy over)
  if (fresh) history.replaceState(history.state, "", location.pathname + location.hash);
  try { fresh = !!sessionStorage.getItem(NOTE) || fresh; sessionStorage.removeItem(NOTE); } catch (e) { /* (off) */ }
  if (fresh) setTimeout(() => toast("Updated to the newest version"), 600);
  if (!box) return;
  let had = !!box.controller;   // (the very first visit: nothing older to replace)
  box.addEventListener("controllerchange", () => { due = had; had = true; startOver(); });
  // (sw.js asks whether this page can do that by itself: versions before this one couldn't, and it starts those over)
  box.addEventListener("message", e => { if (e.data === "mgv-new" && e.ports[0]) e.ports[0].postMessage("ok"); });
  if (box.startMessages) box.startMessages();
  for (const t of ["pointerdown", "touchstart", "keydown", "wheel"]) addEventListener(t, () => { touched = Date.now(); }, {passive: true, capture: true});
  // (a phone keeps the app as it was for days: a look for a new version whenever you come back to it)
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") return; if (due) startOver(); else if (Date.now() - looked > 60000) look().catch(() => {}); });
}
// Settings' button: what it found, in words
export async function lookNow() {
  if (navigator.onLine === false) return "You're not connected right now";
  try {
    const r = await look();
    if (!r) return "This copy can't update itself here";
    return r.installing || r.waiting || due ? "Getting the newest version. It'll start over by itself." : "You have the newest version";
  } catch (e) { return "Couldn't look just now. Try again in a moment."; }
}
