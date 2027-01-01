// Series that Japan published as one and the English publisher sold as several, each with its own numbering from 1:
// Dragon Ball's volumes 17 to 42 are Dragon Ball Z 1 to 26. Each is a series of its own here.
//   al: its AniList number; names: what it's called, plain; own: the first series' name; upTo: how many volumes that one has;
//   more: the others: [as said after the name, its name, from which Japanese volume, to which, {first: its volume 1's ISBN,
//   solo: it doesn't carry the first one's name, al: it has an AniList entry of its own}]; front: a later release of the whole story
const SERIES = [
  {al: 30042, names: ["dragon ball"], own: "Dragon Ball", upTo: 16, more: [["z", "Dragon Ball Z", 17, 42, {first: "9781569319307"}]]},
  {al: 30054, names: ["yu gi oh"], own: "Yu-Gi-Oh!", upTo: 7, more: [["duelist", "Yu-Gi-Oh! Duelist", 8, 31, {first: "9781591166146"}], ["millennium world", "Yu-Gi-Oh! Millennium World", 32, 38, {first: "9781591168782"}]]},
  {al: 30092, names: ["sailor moon"], own: "Sailor Moon", upTo: 11, more: [["supers", "Sailor Moon SuperS", 12, 15, {first: "9781892213129"}], ["stars", "Sailor Moon StarS", 16, 18, {first: "9781892213488"}]], front: [["pretty guardian", "Pretty Guardian Sailor Moon"]]},
  {al: 30106, names: ["cardcaptor sakura"], own: "Cardcaptor Sakura", upTo: 6, more: [["master of the clow", "Cardcaptor Sakura: Master of the Clow", 7, 12, {first: "9781892213754"}]]},
  {al: 30475, names: ["peach girl"], own: "Peach Girl", upTo: 8, more: [["change of heart", "Peach Girl: Change of Heart", 9, 18, {first: "9781931514194"}]]},
  {al: 30019, names: ["getbackers", "get backers"], own: "GetBackers", upTo: 25, more: [["infinity fortress", "GetBackers: Infinity Fortress", 26, 27, {first: "9781427815088"}]]},
  {al: 30355, names: ["harlem beat"], own: "Harlem Beat", upTo: 9, more: [["rebound", "Rebound", 12, 29, {solo: true}]]},
  {al: 30928, names: ["pokemon adventures"], own: "Pokémon Adventures", upTo: 29, more: [["diamond and pearl platinum", "Pokémon Adventures: Diamond and Pearl/Platinum", 30, 40, {al: 118234}], ["heartgold and soulsilver", "Pokémon Adventures: HeartGold and SoulSilver", 41, 42, {al: 121165}],
    ["black 2 and white 2", "Pokémon Adventures: Black 2 and White 2", 52, 55, {al: 121167}], ["black and white", "Pokémon Adventures: Black and White", 43, 51, {al: 121166}], ["x y", "Pokémon Adventures: X•Y", 56, 61, {al: 116166}], ["omega ruby and alpha sapphire", "Pokémon Adventures: Omega Ruby and Alpha Sapphire", 62, 64, {al: 116475}]]}
];
// (by its plain name, for reading books' titles)
export const PARTS = Object.fromEntries(SERIES.flatMap(p => p.names.map(n => [n, p])));
const byAl = new Map(SERIES.map(p => [p.al, p]));
export const partsFor = s => (s && s.kind !== "novel" && byAl.get(s.al)) || null;
export const partKey = m => m[0].replace(/\W+/g, "-");
export const partOf = (P, part) => P && P.more.find(m => partKey(m) === part);
// the ones kept under the first one's AniList number
export const ownParts = P => P.more.filter(m => !m[4].al);
const within = (m, ed) => ed === partKey(m) || ed.startsWith(partKey(m) + "-");

// the editions found for the whole story, shared out: this part's (none: the first series'), named as its own
export function pieceOf(eds, P, part) {
  if (!part) return eds.filter(e => !P.more.some(m => within(m, e.id))).map(e => e.id === "std" ? Object.assign({}, e, {name: P.front ? "First English release" : "Volumes"}) : e);
  const m = partOf(P, part);
  return m ? eds.filter(e => within(m, e.id)).map(e => Object.assign({}, e, e.id === part ? {id: "std", name: "Volumes"} : {id: e.id.slice(part.length + 1), name: e.name.startsWith(m[1] + ", ") ? e.name.slice(m[1].length + 2) : e.name})) : [];
}
// editions as kept when they were all one series, shared out the same way: {base, parts: {part: editions}}
export function shareOut(eds, P) {
  const std = eds.find(e => e.id === "std"), goes = v => ownParts(P).find(m => v.n >= m[2] && v.n <= m[3]), parts = {};
  for (const m of ownParts(P)) {
    const k = partKey(m), mine = pieceOf(eds, P, k), late = std ? std.vols.filter(v => goes(v) === m).map(v => Object.assign({}, v, {n: v.n - m[2] + 1})) : [], first = mine.find(e => e.id === "std");
    if (late.length && first) { const has = new Set(first.vols.map(v => v.n)); first.vols = first.vols.concat(late.filter(v => !has.has(v.n))).sort((a, b) => a.n - b.n); }
    else if (late.length) mine.unshift(Object.assign({}, std, {name: "Volumes", vols: late}));
    if (mine.length) parts[k] = mine;
  }
  return {base: pieceOf(eds, P, "").map(e => e.id === "std" ? Object.assign({}, e, {vols: e.vols.filter(v => !goes(v))}) : e), parts};
}
// where a book kept when they were one series is now: "a30042/z/1" is "a30042-z/std/1"
export function movedBook(id) {
  const [sid, ed, n] = String(id).split("/"), P = /^a\d+$/.test(sid) ? byAl.get(+sid.slice(1)) : null;
  if (!P || n == null) return id;
  for (const m of ownParts(P)) {
    const k = partKey(m);
    if (within(m, ed)) return sid + "-" + k + "/" + (ed === k ? "std" : ed.slice(k.length + 1)) + "/" + n;
    if (ed === "std" && +n >= m[2] && +n <= m[3]) return sid + "-" + k + "/std/" + (+n - m[2] + 1);
  }
  return id;
}
