// How big books are, about what they cost new, and what they weigh: by kind of book and who publishes it. These are the
// usual sizes; any edition's can be changed in the app. Centimeters and US dollars.
export const KINDS = {
  single: {t: "Manga volume", many: "Manga volumes"}, omnibus: {t: "Omnibus", many: "Omnibuses"}, deluxe: {t: "Deluxe edition", many: "Deluxe editions"},
  novel: {t: "Light novel", many: "Light novels"}, box: {t: "Box set", many: "Box sets"}, art: {t: "Art or guide book", many: "Art and guide books"}
};
export const KIND_ORDER = ["single", "omnibus", "deluxe", "novel", "box", "art"];
const SIZE = {
  single: {_: [19, 12.7], "Dark Horse": [18.4, 12.9], "Seven Seas": [18.1, 12.9], Vertical: [20.3, 15.2], Titan: [19, 13], Denpa: [21, 14.8], "Drawn & Quarterly": [21.6, 16.5]},
  novel: {_: [21, 14], "J-Novel Club": [20.3, 12.7], "VIZ Media": [19, 12.7], Vertical: [19, 12.7]},
  omnibus: {_: [19, 12.7], "Seven Seas": [21, 14.6]},
  deluxe: {_: [25.7, 18], "VIZ Media": [21, 14.9], Kodansha: [26, 18], "Seven Seas": [21, 14.6]},
  box: {_: [19.7, 13.5]}, art: {_: [28, 21]}
};
const BY_EDITION = {vizbig: [21, 14.6], fullmetal: [21, 14.9], perfect: [21, 14.9], definitive: [21, 14.9], collectors: [25.7, 18], eternal: [25.7, 18], colossal: [26.7, 18], naoko: [19, 12.7], black: [21, 14.6], color: [19, 12.7], special: [19, 12.7], omnibus: null};
export function sizeFor(kind, pub, ed) {
  const s = BY_EDITION[ed] || (SIZE[kind] || SIZE.single)[pub] || (SIZE[kind] || SIZE.single)._;
  return {h: s[0], d: s[1]};
}
const PAGES = {single: 200, novel: 240, omnibus: 580, deluxe: 480, art: 200};
// a page of an English volume, as they measure on a real shelf: 192 pages is 1.75 cm, 208 is 1.9
export const PER_PAGE = 0.0091, USUAL = 1.77;
export function thicknessFor(kind, pages, ed) {
  if (kind === "box") return 24;
  if (ed === "colossal") return 4.2;
  const p = pages || (ed === "special" || ed === "color" ? 200 : PAGES[kind] || 200);
  // (thin paper in the thick ones; a hard cover adds its boards)
  const t = (p <= 280 ? p * PER_PAGE : 2.55 + (p - 280) * 0.0062) + (kind === "deluxe" && ed !== "special" ? 0.35 : 0);
  return Math.round(Math.min(9, Math.max(0.8, t)) * 100) / 100;
}
// new, off a shop's shelf (the price printed on the back varies a little by book)
const PRICE = {
  single: {_: 12.99, "VIZ Media": 11.99, Kodansha: 12.99, "Yen Press": 13, "Seven Seas": 13.99, "Dark Horse": 14.99, "Square Enix": 12.99, Vertical: 14.95, TOKYOPOP: 12.99, "Drawn & Quarterly": 24.95, Denpa: 14.95},
  novel: {_: 15, "Yen Press": 15, "Seven Seas": 14.99, "J-Novel Club": 14.99, "VIZ Media": 14.99},
  omnibus: {_: 21.99, "VIZ Media": 16.99, Kodansha: 24.99, "Dark Horse": 24.99, "Seven Seas": 21.99, "Yen Press": 24},
  deluxe: {_: 49.99, "VIZ Media": 29.99, Kodansha: 54.99, "Dark Horse": 54.99}, box: {_: 199.99}, art: {_: 34.99}
};
const PRICE_ED = {vizbig: 22.99, fullmetal: 22.99, perfect: 22.99, definitive: 50, eternal: 29.99, colossal: 59.99, special: 24.99, naoko: 12.99, black: 16.99};
export const listPriceFor = (kind, pub, ed) => PRICE_ED[ed] || (PRICE[kind] || PRICE.single)[pub] || (PRICE[kind] || PRICE.single)._;
// about how heavy (kilograms): what a BILLY shelf is carrying
export const weightOf = (kind, h, d, t) => h * d * t * (kind === "deluxe" || kind === "art" ? 0.9 : kind === "box" ? 0.55 : 0.6) / 1000;
