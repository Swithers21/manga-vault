// Moving between screens: the address after # names the screen, so the phone's back gesture works.
export const go = (path, quiet) => { if (quiet) history.replaceState(history.state, "", "#/" + path); else location.hash = "#/" + path; };
// back to where you came from in Manga Vault, or to a screen if you arrived here directly
export const back = fallback => {
  let came = false;
  try { came = !!sessionStorage.getItem("mgv.nav"); } catch (e) { /* (off) */ }
  if (came && history.length > 1) history.back(); else go(fallback || "shelf");
};
