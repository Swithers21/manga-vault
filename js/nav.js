// Moving between screens: the address after # names the screen, so the phone's back gesture works.
// (quiet: no new step for the back gesture. The browser says nothing when an address is swapped that way, so the screens are told here.)
export const go = (path, quiet) => { if (!quiet) location.hash = "#/" + path; else { history.replaceState(history.state, "", "#/" + path); dispatchEvent(new Event("hashchange")); } };
// back to where you came from in Manga Vault, or to a screen if you arrived here directly
export const back = fallback => {
  let came = false;
  try { came = !!sessionStorage.getItem("mgv.nav"); } catch (e) { /* (off) */ }
  if (came && history.length > 1) history.back(); else go(fallback || "shelf");
};
