// Your own photo as the wall of the "Your own" room: kept on this device.
import {picsAll, picKeep, picDrop, nudge} from "./store.js";
let url = null;
export const wallPhoto = () => url;
export async function startWall() { const p = (await picsAll()).find(x => x.id === "wall"); if (p) { url = URL.createObjectURL(p.blob); nudge(); } }
export async function setWall(file) {
  if (url) URL.revokeObjectURL(url);
  url = null;
  if (!file) { picDrop("wall"); nudge(); return; }
  const bmp = await createImageBitmap(file), k = Math.min(1, 2200 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
  picKeep({id: "wall", v: "1", blob});
  url = URL.createObjectURL(blob);
  nudge();
}
