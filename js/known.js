// Books the public catalogs can't find by their English names. The Naruto novels are all filed under one Japanese series
// there, so each story is listed here as the publisher (VIZ) sells it: [title, author, also searched as, volumes], a
// volume being [number, ISBN, its own name, date out if known].
const BOOKS = [
  ["Naruto: Itachi's Story", "Takashi Yano", "shinden novels", [[1, "9781421591308", "Daylight", "2016-11-01"], [2, "9781421591315", "Midnight", "2016-12-06"]]],
  ["Naruto: Sasuke's Story, Sunrise", "Shin Towada", "shinden novels", [[1, "9781421591292", "", "2017-03-07"]]],
  ["Naruto: Kakashi's Story, Lightning in the Frozen Sky", "Akira Higashiyama", "hiden secret novels", [[1, "9781421584409", "", "2015-11-03"]]],
  ["Naruto: Shikamaru's Story, A Cloud Drifting in the Silent Dark", "Takashi Yano", "hiden secret novels", [[1, "9781421584416", ""]]],
  ["Naruto: Sakura's Story, Love Riding on the Spring Breeze", "Tomohito Ohsaki", "hiden secret novels", [[1, "9781421584423", "", "2016-05-03"]]],
  ["Naruto: Naruto's Story, Family Day", "", "shinden novels", [[1, "9781974713424", ""]]],
  ["Naruto: Sasuke's Story, Star Pupil", "", "shinden novels", [[1, "9781974713325", ""]]],
  ["Naruto: Shikamaru's Story, Mourning Clouds", "", "shinden novels", [[1, "9781974713493", ""]]],
  ["Naruto: Kakashi's Story, The Sixth Hokage and the Failed Prince", "", "retsuden novels", [[1, "9781974732579", "", "2022-09-01"]]],
  ["Naruto: Sasuke's Story, The Uchiha and the Heavenly Stardust", "", "retsuden novels", [[1, "9781974732586", ""]]],
  ["Naruto: Naruto's Story, Uzumaki Naruto and the Spiral Destiny", "Jun Esaka", "retsuden novels", [[1, "9781974732593", ""]]]
];
// sets the catalogs only half list: found by the search as usual, but their volumes are these
const SETS = {"My Hero Academia: School Briefs": [[1, "9781974704866", ""], [2, "9781421582719", "", "2019-07-02"], [3, "9781974703777", "", "2019-10-01"], [4, "9781974713318", "", "2020-03-03"], [5, "9781974724079", "", "2021-10-05"], [6, "9781974734252", "", "2023-01-24"]]};
// editions the catalogs get wrong or only half list, from the publishers: by the series' kind and name. "drop": a
// listing that isn't a real edition. A volume is [number, ISBN, its own name, date, first and last volume inside]
const inside = (list, k) => list.map(([n, isbn, date]) => [n, isbn, "", date, (n - 1) * k + 1, n * k]);
const EDITIONS = {
  "manga:getbackers infinity fortress": {drop: [], add: [{id: "std", name: "Volumes", kind: "single", pub: "TOKYOPOP", vols: [[1, "9781427815088"], [2, "9781427815095"]]}]},
  "manga:the girl from the other side siuil a run": {drop: [], add: [{id: "deluxe", name: "Deluxe Edition", kind: "deluxe", pub: "Seven Seas", pages: 532, vols: [[1, "9781638581901", "", "2022-08-02", 1, 3], [2, "9781638583820", "", "2022-10-11", 4, 6], [3, "9781638588092", "", "2023-04-25", 7, 9], [4, "9781685794538", "", "2023-09-26", 10, 11]]}]},
  "manga:witch hat atelier": {drop: [], add: [{id: "deluxe", name: "Grimoire Edition", kind: "deluxe", pub: "Kodansha", pages: 624, vols: [[1, "9798888777794", "", "2026-05-05", 1, 3], [2, "9798888777800", "", "2026-09-22", 4, 6], [3, "9798888777817", "", "2026-11-24", 7, 9]]}]},
  "manga:fairy tail": {drop: [], add: [{id: "master", name: "Master's Edition", kind: "deluxe", pub: "Kodansha", pages: 976, vols: [[1, "9781632362216", "", "2015-11-10", 1, 5], [2, "9781632362773", "", "2016-04-26", 6, 10], [3, "9781632362964", "", "2016-12-13", 11, 15], [4, "9781632363374", "", "2017-08-15", 16, 20], [5, "9781632364777", "", "2017-10-31", 21, 25]]}]},
  "manga:soul eater": {drop: [], add: [{id: "deluxe", name: "Perfect Edition", kind: "deluxe", pub: "Square Enix", pages: 300, vols: [[1, "9781646090013", "", "2020-07-28"], [2, "9781646090020", "", "2020-11-03"], [3, "9781646090037", "", "2021-02-16"], [4, "9781646090044", "", "2021-07-13"], [5, "9781646090051", "", "2022-01-18"], [6, "9781646090068", "", "2022-02-22"], [7, "9781646090075", "", "2022-07-12"], [8, "9781646090082", "", "2022-10-18"], [9, "9781646090099", "", "2022-11-29"], [10, "9781646090105", "", "2023-03-28"], [11, "9781646090112", "", "2023-07-25"], [12, "9781646090129", "", "2023-10-24"], [13, "9781646090136", "", "2024-01-23"], [14, "9781646090143", "", "2024-04-23"], [15, "9781646090150", "", "2024-06-25"], [16, "9781646090525", "", "2024-09-24"], [17, "9781646090532", "", "2025-02-04"]]}]},
  "novel:vampire hunter d": {drop: [], add: [{id: "omnibus", name: "Omnibus", kind: "omnibus", pub: "Dark Horse", pages: 640, vols: [
    ...inside([[1, "9781506725307", "2021-10-26"], [2, "9781506731872", "2022-09-13"], [3, "9781506731889", "2023-02-28"], [4, "9781506739656", "2023-12-12"],
      [5, "9781506739663", "2024-04-30"], [6, "9781506739670", "2024-08-13"], [7, "9781506744636", "2025-01-28"]], 3),
    [8, "9781506744643", "", "2025-05-27"], [9, "9781506744650", "", "2025-09-23"], [10, "9781506752112", "", "2026-01-20"]]}]},
  // (the ordinary English books are two-in-one already, so there is no separate omnibus)
  "manga:vinland saga": {drop: ["omnibus"], add: [{id: "deluxe", name: "Deluxe Edition", kind: "deluxe", pub: "Kodansha", pages: 640, vols: inside([
    [1, "9781646519781", "2024-02-06"], [2, "9781646519798", "2024-04-23"], [3, "9781646519804", "2024-06-18"], [4, "9781646519811", "2024-09-03"],
    [5, "9781646519828", "2024-11-05"], [6, "9781646519835", "2025-02-04"], [7, "9781646519842", "2025-05-06"], [8, "9781646519859", "2025-09-02"]], 3)}]}
};
// ISBNs the lists give the wrong book's: by series, edition and volume
const ISBNS = {
  "manga:rebound": {std: {8: "9781591825326", 9: "9781591825333", 11: "9781591825357"}},
  "manga:pokemon adventures diamond pearl platinum": {std: {1: "9781421538167", 2: "9781421538174", 3: "9781421538181", 4: "9781421539126", 5: "9781421539133", 6: "9781421539140", 7: "9781421542478", 8: "9781421554044", 9: "9781421554051", 10: "9781421554068", 11: "9781421561790"}},
  "manga:pokemon adventures heartgold soulsilver": {std: {1: "9781421559001", 2: "9781421559018"}},
  "manga:pokemon adventures black white": {std: {1: "9781421558981", 2: "9781421558998", 3: "9781421561783", 4: "9781421561806", 5: "9781421561813", 6: "9781421571812", 7: "9781421578361", 8: "9781421578378", 9: "9781421579610"}},
  "manga:pokemon adventures black 2 white 2": {std: {1: "9781421584379", 2: "9781421584386", 3: "9781974721085", 4: "9781974721092"}},
  "manga:pokemon adventures x y": {std: {1: "9781974725854", 2: "9781974726639", 3: "9781974727261", 4: "9781974729975", 5: "9781974734603", 6: "9781974736409"}},
  "manga:the rising of the shield hero": {std: {1: "9781935548706", 2: "9781935548898", 3: "9781935548904", 4: "9781935548942", 5: "9781935548546", 6: "9781944937102", 7: "9781944937270"}},
  "manga:that time i got reincarnated as a slime": {std: {3: "9781632365088", 4: "9781632366382", 6: "9781632366405"}},
  "manga:overlord": {std: {1: "9780316272278"}},
  "manga:dragon ball z": {std: {1: "9781569319307", 2: "9781569319314", 3: "9781569319321", 4: "9781569319338", 5: "9781569319345", 6: "9781569319352", 7: "9781569319369", 8: "9781569319376", 9: "9781569319383", 10: "9781569319390", 16: "9781591163282"}},
  "manga:ayashimon": {std: {3: "9781974738731"}},
  "manga:tokyo ghoul re": {std: {1: "9781421594965"}}
};
export const knownIsbns = (kind, title) => ISBNS[(kind === "novel" ? "novel:" : "manga:") + words(title).join(" ")] || null;
// Sizes as several bookstores and publishers list them, in centimeters: height, depth, and the thickness of one volume
// (n) with its pages (p). Where they differ, the middle one.
const PRINTED = {
  "manga:attack on titan": {std: {h: 19, d: 12.5, n: 1, t: 1.7, p: 208}},
  "manga:tokyo ghoul": {std: {h: 21, d: 14.6, n: 1, t: 2, p: 224}},
  "manga:tokyo ghoul re": {std: {h: 21, d: 14.6, n: 1, t: 1.8, p: 216}},
  "manga:demon slayer kimetsu no yaiba": {std: {h: 19.1, d: 12.7, n: 1, t: 1.8, p: 192}},
  "manga:dragon ball z": {std: {h: 19.1, d: 12.7, n: 17, t: 1.7, p: 192}},
  "manga:that time i got reincarnated as a slime": {std: {h: 20.8, d: 14.6, n: 1, t: 2, p: 240}},
  "manga:the way of the househusband": {std: {h: 21, d: 14.6, n: 1, t: 1.3, p: 160}},
  "manga:witch hat atelier": {std: {h: 20.8, d: 14.6, n: 1, t: 1.7, p: 208}},
  "manga:solo leveling": {std: {h: 20.8, d: 14.6, n: 1, t: 2, p: 320}},
  "manga:the beginning after the end": {std: {h: 20.8, d: 14.6, n: 1, t: 1.4, p: 192}},
  "manga:the girl from the other side siuil a run": {std: {h: 18.1, d: 12.8, n: 1, t: 1.4, p: 180}},
  "manga:the rising of the shield hero": {std: {h: 18, d: 12.7, n: 1, t: 1.5, p: 154}},
  "manga:hellsing": {std: {h: 18.4, d: 12.9, n: 1, t: 1.8, p: 208}, deluxe: {h: 26.3, d: 18.9, n: 1, t: 5.2, p: 696}},
  "manga:vinland saga": {deluxe: {h: 26.1, d: 18.7, n: 1, t: 5.6, p: 688}},
  "manga:death note": {black: {h: 21.4, d: 14.3, n: 1, t: 3, p: 392}},
  "manga:soul eater": {deluxe: {h: 21.6, d: 15.4, n: 1, t: 2.5, p: 300}},
  "manga:trigun maximum": {deluxe: {h: 26.2, d: 18.8, n: 1, t: 4.4, p: 600}},
  "manga:fullmetal alchemist": {fullmetal: {h: 21, d: 14.6, n: 1, t: 2.3, p: 280}},
  "novel:vampire hunter d": {omnibus: {h: 18.4, d: 13.1, n: 1, t: 4.8, p: 640}}
};
const printed = new Map();
export function knownSize(kind, title, ed) {
  const k = (kind === "novel" ? "novel:" : "manga:") + title;
  if (!printed.has(k)) printed.set(k, PRINTED[k.slice(0, 6) + words(title).join(" ")] || null);
  const s = printed.get(k);
  return s && s[ed] || null;
}
export const knownEditions = (kind, title) => EDITIONS[(kind === "novel" ? "novel:" : "manga:") + words(title).join(" ")] || null;
const words = s => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
const series = ([title, author]) => ({al: null, title, names: [], author, kind: "novel"});
const same = t => words(t).join(" ");

// the ones that match what was typed. Only when it says which story: "naruto" alone is still the manga
export function knownSearch(q, kind) {
  if (kind === "manga") return [];
  const w = words(q).filter(x => !/^(\d+|vol|volume|book|the|a|light|of)$/.test(x));
  if (!w.some(x => /^(story|novels?|itachis?|sasukes?|kakashis?|shikamarus?)$/.test(x))) return [];
  if (!w.some(x => /^(naruto|story|itachis?|sasukes?|kakashis?|shikamarus?)$/.test(x))) return [];
  return BOOKS.filter(([title, , also, vols]) => {
    const has = words([title, also, ...vols.map(v => v[2])].join(" "));
    return w.every(x => has.some(h => h.startsWith(x)));
  }).map(series);
}
export const knownVolumes = title => (BOOKS.find(b => same(b[0]) === same(title)) || [])[3] || SETS[Object.keys(SETS).find(k => same(k) === same(title))] || null;
export function knownIsbn(isbn) {
  for (const [title, author, , vols] of BOOKS) { const v = vols.find(x => x[1] === isbn); if (v) return {isbn, title: title + (vols.length > 1 ? ", Vol. " + v[0] : ""), author, pub: "VIZ Media", img: null, pages: null}; }
  return null;
}
