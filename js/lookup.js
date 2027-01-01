// Finding manga: every series there is (AniList), and every English book of it: volumes, omnibuses, deluxe editions, box
// sets and light novels, with their ISBNs, covers, page counts and dates. The books are put together from three places,
// all asked straight from this device: Open Library (printed books, by ISBN), Wikipedia (volume lists with English dates,
// including ones not out yet) and Apple Books (covers of single volumes and novels). No keys, nothing kept anywhere else.
import {sizeFor, thicknessFor, listPriceFor} from "./formats.js";
import {PARTS, partsFor, partOf, partKey, ownParts, pieceOf} from "./parts.js";
import {knownSearch, knownVolumes, knownIsbn, knownEditions, knownIsbns} from "./known.js";

// ---------- who publishes it, by the start of its ISBN ----------
const PREFIXES = [
  ["VIZ Media", "9781569319 978156931 978159116 97814215 97819747"],
  ["Kodansha", "9781612622 9781612620 978161262 978163236 978164651 979888877 978164659 978193542 979889478"],
  ["Vertical", "978193223 978193428 978193565 978193913 978194122 978194299 978194505 978194719 978194998 978164729"],
  ["Yen Press", "9780316 97807595 97819753 97988554 97984009"],
  ["Dark Horse", "978156971 978159307 978159582 978161655 978163008 97815067"],
  ["Seven Seas", "978193316 978193487 978193593 978193786 978162692 978164275 978164505 978164827 978163858 978168579 979888843 979889160 979889373 979889561 979889765 979889863"],
  ["Square Enix", "978164609"], ["J-Novel Club", "97817183"], ["Udon", "978192677 978192792 978177294 978189737"],
  ["TOKYOPOP", "978189221 978193151 978159182 978159532 978159816 97814278"], ["Del Rey", "9780345"],
  ["One Peace Books", "978193554 978194493 978164273"], ["Titan", "978178276 978178773 978178774 978180336 978178585 978178586"], ["Denpa", "978163442"],
  ["Fantagraphics", "978160699 978168396 978156097"], ["CMX", "97814012"], ["ADV Manga", "97814139"], ["Ablaze", "978195091 978168497"],
  ["Digital Manga", "978156970"], ["Drawn & Quarterly", "978177046 978189729 978189659 978189493"], ["Kana", "97814197"], ["Last Gasp", "978086719"]
];
const BY_PREFIX = PREFIXES.flatMap(([n, s]) => s.split(" ").map(p => [p, n])).sort((a, b) => b[0].length - a[0].length);
export const publisherOf = isbn => { const h = BY_PREFIX.find(([p]) => String(isbn || "").startsWith(p)); return h ? h[1] : ""; };
const PUB_NAMES = [[/viz/i, "VIZ Media"], [/kodansha/i, "Kodansha"], [/vertical/i, "Vertical"], [/yen (press|on)|ize press/i, "Yen Press"], [/dark horse/i, "Dark Horse"],
  [/seven seas|airship|ghost ship|steamship/i, "Seven Seas"], [/square enix/i, "Square Enix"], [/j-novel/i, "J-Novel Club"], [/udon/i, "Udon"], [/tokyopop/i, "TOKYOPOP"],
  [/del rey|random house worlds/i, "Del Rey"], [/one peace/i, "One Peace Books"], [/titan/i, "Titan"], [/denpa/i, "Denpa"], [/fantagraphics/i, "Fantagraphics"], [/ablaze/i, "Ablaze"],
  [/digital manga/i, "Digital Manga"], [/drawn/i, "Drawn & Quarterly"], [/cross infinite/i, "Cross Infinite World"], [/inklore/i, "Inklore"]];
const publisherNamed = list => { for (const n of list || []) for (const [re, name] of PUB_NAMES) if (re.test(n)) return name; return ""; };

// ---------- isbns ----------
const isbn13 = x => {
  x = String(x || "").replace(/[^0-9X]/gi, "").toUpperCase();
  if (x.length === 13) return x;
  if (x.length !== 10) return "";
  const b = "978" + x.slice(0, 9);
  return b + (10 - [...b].reduce((s, d, i) => s + +d * (i % 2 ? 3 : 1), 0) % 10) % 10;
};
export const okIsbn = x => /^97[89]\d{10}$/.test(x) && [...x].reduce((s, d, i) => s + +d * (i % 2 ? 3 : 1), 0) % 10 === 0;
export {isbn13};
const english = x => /^978[01]|^9798/.test(x);

// ---------- names, made comparable ----------
export const plain = s => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/×/g, "x").replace(/&/g, " and ").replace(/(\d)\s*[-‐‑‒–—~]\s*#?(?=\d)/g, "$1 to ").replace(/((?:3|2) to in to?|(?:3|2)[- ]in[- ]1)/g, m => m[0] + " in 1 ").replace(/['’`]/g, "")
  .replace(/[^\p{L}\p{N}#.]+/gu, " ").replace(/\.(?!\d)/g, " ").replace(/(\D)\./g, "$1 ").replace(/\s+/g, " ").replace(/([\u3040-\u9fff]) (?=[\u3040-\u9fff])/g, "$1").trim();

// (a name with the spaces out: "Hunter×Hunter" and "Hunter x Hunter" are one)
const flat = t => plain(t).replace(/ /g, "");

// ---------- which edition a book is ----------
// [key, how it's named, what kind, what it says on the book]
export const EDITIONS = [
  ["box", "Box set", "box", /\b(?:complete |premium |collectors? )*box ?(?:ed )?set\b/],
  ["deluxe", "Deluxe Edition", "deluxe", /\bdeluxe(?: edition| hardcover)?\b/],
  ["colossal", "Colossal Edition", "deluxe", /\bcolossal(?: edition)?\b/],
  ["definitive", "Definitive Edition", "deluxe", /\bdefinitive(?: edition)?\b/],
  ["fullmetal", "Fullmetal Edition", "deluxe", /\bfullmetal edition\b/],
  ["kanzen", "Collector's Edition", "deluxe", /完全版/],
  ["perfect", "Perfect Edition", "deluxe", /\b(?:the )?perfect edition\b/],
  ["eternal", "Eternal Edition", "deluxe", /\beternal(?: edition)\b/],
  ["collectors", "Collector's Edition", "deluxe", /\b(?:complete )?(?:collectors|collector s) (?:edition|hardcover)\b/],
  ["masters", "Master's Edition", "deluxe", /\bmasters? edition\b/],
  ["naoko", "Naoko Takeuchi Collection", "deluxe", /\bnaoko takeuchi collection\b/],
  ["library", "Library Edition", "deluxe", /\blibrary edition\b/],
  ["anniversary", "Anniversary Edition", "deluxe", /\b\d+(?:th|st|nd|rd) anniversary(?: edition)?\b/],
  ["special", "Special Edition", "deluxe", /\b(?:special|limited|exclusive|premium|gold foil)(?: edition)\b/],
  ["vizbig", "VIZBIG Edition", "omnibus", /\bviz ?big(?: edition)?\b/],
  ["3in1", "3-in-1 Edition", "omnibus", /\b3 in 1(?: edition)?\b/],
  ["2in1", "2-in-1 Edition", "omnibus", /\b2 in 1(?: edition)?\b/],
  ["black", "Black Edition", "omnibus", /\bblack edition\b/],
  ["color", "Full Color Edition", "single", /\b(?:full|in) colou?r(?: edition| collection)?\b/],
  ["omnibus", "Omnibus", "omnibus", /\bomnibus(?: edition| collection)?\b/]
];
const EDITION = Object.fromEntries(EDITIONS.map(e => [e[0], e]));
export const editionName = k => (EDITION[k] || [])[1] || (k === "novel" ? "Light novel" : "Volumes");
const NOVEL = /\b(?:light novels?|novels?)\b/;
// (series whose English books came out under more than one name: parts.js)
const partsOf = names => { for (const n of names) if (PARTS[n]) return PARTS[n]; return null; };
export const partName = (names, part) => { const P = partsOf(names); const f = P && [...P.more, ...(P.front || [])].find(x => x[0] === part); return f ? f[1] : part; };
const ROMAN = /^(x{0,3})(ix|iv|v?i{0,3})(?=\s|$)/;
const roman = s => { const v = {i: 1, v: 5, x: 10}; let t = 0; for (let i = 0; i < s.length; i++) t += v[s[i]] < (v[s[i + 1]] || 0) ? -v[s[i]] : v[s[i]]; return t; };
const JUNK = /\b(?:notebook|journal|coloring|colouring|calendar|poster|sticker|workbook|puzzle|quotes|unofficial|sketchbook|planner|composition|ebook collection|books? collection|collection set|sampler|free preview|chapter \d+ only|trivia|cosplay|postcards?|crossword|for fans|composition)\b/;
const GUIDE = /\b(?:guide|guidebook|data ?book|fan ?book|art ?book|artbook|art of|the art|illustrations?|character book|color walk|official (?:anime|character)|cookbook|recipes?|encyclopedia)\b/;

// A book's title, read: which volume of which edition of this series it is. null: not this series.
// names: the series' names (plain), longest first; novelSeries: this is the light novel, not the manga
export function readTitle(raw, names) {
  let t = plain(raw);
  if (JUNK.test(t)) return null;
  let rest = null, part = null;
  for (const n of names) if (t === n || t.startsWith(n + " ") || /[\u3040-\u9fff]/.test(n) && t.startsWith(n)) {
    rest = t.slice(n.length).trim();
    for (const [k] of PARTS[n] ? PARTS[n].more : []) if (rest === k || rest.startsWith(k + " ")) { part = k; rest = rest.slice(k.length).trim(); break; }
    const r = /[\u3040-\u9fff]/.test(n) && ROMAN.exec(rest);
    if (r && r[0]) rest = roman(r[0]) + rest.slice(r[0].length);
    break;
  }
  const P = partsOf(names);
  if (rest == null && P) for (const [k] of P.front || []) if (t.startsWith(k + " ")) { const r = readTitle(t.slice(k.length + 1), names); return r && !r.other ? Object.assign(r, {part: k}) : r; }
  if (rest == null && t.startsWith("the ")) return readTitle(t.slice(4), names);
  if (rest == null) return null;
  if (GUIDE.test(rest)) return {other: "guide"};
  const novel = NOVEL.test(rest), manga = /\b(?:manga|graphic novel|comic)\b/.test(rest) && !/light novel/.test(rest);
  rest = rest.replace(/\bgraphic novel\b/g, " ");
  let ed = null, from = null, to = null, weak = false;
  for (const e of EDITIONS) if (e[3].test(rest)) { ed = e[0]; rest = rest.replace(e[3], " @ "); break; }
  // (a second edition word: "Omnibus 3-in-1", "Deluxe Hardcover Edition")
  if (ed) for (const e of EDITIONS) rest = rest.replace(e[3], " @ ");
  // which single volumes are inside: "(Vol. 7-9)", "Includes vols. 1, 2 & 3"
  const inside = /(?:includes?|contains?|collects?|vols?|volumes?)\s*(?:vols?|volumes?)?\s*#?(\d+)\s*(?:to|through|and)?\s+(?:\d+\s+(?:and\s+)?)?(\d+)\b/.exec(rest) || /(?:^|\s)#?(\d+) to (?:\d+ to )?(\d+)(?=\s|$)(?! to)/.exec(rest);
  let body = rest;
  if (inside && +inside[2] > +inside[1] && (ed || +inside[2] - +inside[1] <= 3)) { from = +inside[1]; to = +inside[2]; body = rest.slice(0, inside.index) + " " + rest.slice(inside.index + inside[0].length); if (!ed) { ed = "omnibus"; weak = true; } }
  // the volume number: "vol 12", or a number straight after the name
  let n = null, before = "", after = "";
  let m = /\b(?:vol|volume|book|v|no|#)\s*#?\s*(\d{1,3}(?:\.\d)?)\b/.exec(body) || /#(\d{1,3}(?:\.\d)?)\b/.exec(body) || /(?:^|@|\bnovel|\bmanga|\bedition|\)|\s)\s*(\d{1,3}(?:\.\d)?)(?=\s|$)/.exec(body);
  if (m) { n = +m[1]; before = body.slice(0, m.index); after = body.slice(m.index + m[0].length); } else before = body;
  const filler = /@|\b(?:light novels?|novels?|manga|the|a|an|edition|hardcover|paperback|edition|collection|complete|graphic|series|comic|of|by|in|english|version|first|print|viz|kodansha|yen|press|on|vol|volume|book|part|graphic|tpb|hc)\b|#/g;
  const left = before.replace(filler, " ").replace(/\s+/g, " ").trim();
  // ("East Blue 1-2-3, Vol. 1 (Omnibus Edition)": a part of the story, not another series)
  const arc = left && from && ["omnibus", "3in1", "2in1"].includes(ed);
  // (words between the series' name and the number make it another series: "Naruto Shippuden 3", "SAO Progressive 2")
  if (left && !arc && ed !== "box") return {other: "spin", name: left};
  // ("Naruto #1-3": the 3-in-1s, by the volumes inside)
  if (n == null && from && to > from && ed !== "box") { const k = to - from + 1; if ((from - 1) % k) return null; n = Math.ceil(to / k); if (ed === "omnibus" && k === 3) ed = "3in1"; }
  return {n, ed, part, weak, novel, manga, from, to, extra: after.replace(/@/g, " ").replace(/\s+/g, " ").trim()};
}

// ---------- asking ----------
const wait = ms => new Promise(r => setTimeout(r, ms));
async function getJson(url, opts, tries = 2) {
  for (let i = 0; ; i++) {
    let r = null;
    try { r = await fetch(url, opts); } catch (e) { if (i >= tries) throw new Error("couldn't be reached"); await wait(700 * (i + 1)); continue; }
    if (r.ok) return r.json();
    if ((r.status === 429 || r.status >= 500) && i < tries) { await wait(Math.min(20000, (+r.headers.get("Retry-After") || 2 * (i + 1)) * 1000)); continue; }
    const e = new Error("answered " + r.status); e.status = r.status; throw e;
  }
}
const MEDIA = "id format status(version:2) volumes chapters title{romaji english native} synonyms startDate{year} genres averageScore popularity coverImage{extraLarge large color} bannerImage countryOfOrigin isAdult";
export const ANILIST = "https://graphql.anilist.co";
const ani = (query, variables) => getJson(ANILIST, {method: "POST", headers: {"Content-Type": "application/json", Accept: "application/json"}, body: JSON.stringify({query, variables})}).then(j => j.data);
const FORMATS = {MANGA: "manga", NOVEL: "novel", ONE_SHOT: "oneshot"};
export const nameOf = t => (t && (t.english || t.romaji || t.native)) || "";
const shape = m => ({al: m.id, title: nameOf(m.title), names: [...new Set([m.title.english, m.title.romaji, ...(m.synonyms || [])].filter(x => x && /[a-z]/i.test(x)))], native: m.title.native || "",
  kind: FORMATS[m.format] || "manga", status: m.status, jp: m.volumes || null, chapters: m.chapters || null, year: m.startDate ? m.startDate.year : null, genres: m.genres || [], score: m.averageScore || null,
  cover: m.coverImage.extraLarge || m.coverImage.large, thumb: m.coverImage.large, color: m.coverImage.color || null, banner: m.bannerImage || null, country: m.countryOfOrigin});
// series by name
export async function searchSeries(q, {kind, page} = {}) {
  const own = page > 1 ? [] : knownSearch(q, kind);
  const found = own.length ? own.concat(await fromAniList(q, {kind, page}).catch(() => [])) : await fromAniList(q, {kind, page});
  // (a sequel AniList doesn't know by its English name: "Rebound", which is Harlem Beat there)
  const w = plain(q), lost = page > 1 || kind === "novel" || w.length < 4 ? [] : [...new Set(Object.values(PARTS))].filter(P => !found.some(x => x.al === P.al) && ownParts(P).some(m => (" " + plain(m[1])).includes(" " + w)));
  if (lost.length) try { found.unshift(...byName(await seriesInfos(lost.map(P => P.al)), q).filter(x => x.part && (" " + plain(x.title)).includes(" " + w))); } catch (e) { /* (the rest will do) */ }
  return found;
}
async function fromAniList(q, {kind, page} = {}) {
  const d = await ani("query($q:String,$p:Int,$f:[MediaFormat]){Page(page:$p,perPage:24){pageInfo{hasNextPage} media(search:$q,type:MANGA,format_in:$f,isAdult:false,sort:SEARCH_MATCH){" + MEDIA + "}}}",
    {q, p: page || 1, f: kind === "novel" ? ["NOVEL"] : kind === "manga" ? ["MANGA", "ONE_SHOT"] : ["MANGA", "NOVEL", "ONE_SHOT"]});
  // (AniList's order, but a well-known series whose name starts with what you typed goes first)
  const want = plain(q), rank = m => { const ns = [m.title.english, m.title.romaji, ...(m.synonyms || [])].map(plain); return (ns.some(n => n === want) ? 3 : ns.some(n => n.startsWith(want)) ? 2 : 0) + Math.log10((m.popularity || 0) + 10); };
  return byName(d.Page.media.map((m, i) => [m, rank(m) - i * 0.03]).sort((a, b) => b[1] - a[1]).map(x => shape(x[0])), q);
}
// One of the series a story was sold as in English (part: which; none: the first), from what AniList says of the whole
export function asPart(info, part) {
  const P = partsFor(info), m = partOf(P, part);
  if (!P) return info;
  const first = x => x[4].first ? amazonPicture(x[4].first) : info.thumb, kin = (x, how) => ({al: info.al, part: partKey(x), how, title: x[1], kind: "manga", thumb: first(x), color: info.color}), rest = (info.related || []).filter(r => r.al !== info.al), at = m ? P.more.indexOf(m) : -1;
  if (!m) return Object.assign({}, info, {title: P.own, part: undefined, jp: info.jp && P.upTo, related: ownParts(P).map(x => kin(x, "Sequel")).concat(rest)});
  return Object.assign({}, info, {title: m[1], part, jp: m[3] - m[2] + 1, names: m[4].solo ? [m[1]] : [m[1], ...(info.names || []).filter(n => n !== m[1])], native: m[4].solo ? "" : info.native, cover: first(m), thumb: first(m),
    related: [{al: info.al, how: "Prequel", title: P.own, kind: "manga", thumb: info.thumb, color: info.color}, ...ownParts(P).filter(x => x !== m).map(x => kin(x, P.more.indexOf(x) > at ? "Sequel" : "Prequel")), ...rest]});
}
// series found, each part of a story on its own: the one asked for by name first
function byName(list, q) {
  const w = plain(q);
  return list.flatMap(x => {
    const P = partsFor(x);
    if (!P) return [x];
    const base = asPart(x, ""), b = plain(base.title), parts = ownParts(P).map(m => asPart(x, partKey(m))), hit = p => { const t = plain(p.title); return w.startsWith(t) || t.includes(w) && !b.includes(w); };
    return [...parts.filter(hit), base, ...parts.filter(p => !hit(p))];
  });
}
// lists to look through: what's popular now, the best loved, by genre
export async function browse({sort, genre, kind, page, status} = {}) {
  const v = {s: [sort || "TRENDING_DESC"], p: page || 1, f: kind === "novel" ? ["NOVEL"] : ["MANGA"]};
  if (genre) v.g = genre;
  if (status) v.st = status;
  const d = await ani("query($s:[MediaSort],$p:Int,$f:[MediaFormat],$g:String,$st:MediaStatus){Page(page:$p,perPage:24){media(type:MANGA,format_in:$f,genre:$g,status:$st,isAdult:false,sort:$s,countryOfOrigin:JP){" + MEDIA + "}}}", v);
  return d.Page.media.map(shape);
}
const REL = {SIDE_STORY: "Side story", SPIN_OFF: "Spin-off", SEQUEL: "Sequel", PREQUEL: "Prequel", PARENT: "Main story", ALTERNATIVE: "Another version", SOURCE: "The original", ADAPTATION: "Adaptation", COMPILATION: "Collection", CONTAINS: "Includes", SUMMARY: "Summary"};
// one series, with the people who made it and its side stories, spin-offs and novels
export const seriesInfo = async (al, part) => { const s = (await seriesInfos([al]))[0]; return s ? asPart(s, part) : null; };
export async function seriesInfos(ids) {
  const d = await ani("query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:MANGA){" + MEDIA + " description(asHtml:false) staff(sort:RELEVANCE,perPage:6){edges{role node{name{full}}}} relations{edges{relationType(version:2) node{id type format status title{romaji english} isAdult coverImage{large color}}}}}}}", {ids: ids.map(Number)});
  return d.Page.media.map(fullShape);
}
function fullShape(m) {
  const s = shape(m);
  const made = m.staff.edges.filter(e => /story|art|original|author|creator|illustration/i.test(e.role) && !/assist|translat|letter|touch|edit/i.test(e.role));
  made.sort((a, b) => (/story|original|author/i.test(b.role) ? 1 : 0) - (/story|original|author/i.test(a.role) ? 1 : 0));
  s.author = [...new Set((made.length ? made : m.staff.edges.slice(0, 1)).map(e => e.node.name.full))].slice(0, 3).join(", ");
  s.about = String(m.description || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\n{2,}/g, "\n").replace(/\(Source:[^)]*\)/i, "").trim();
  s.related = m.relations.edges.filter(e => e.node.type === "MANGA" && !e.node.isAdult && REL[e.relationType])
    .map(e => ({al: e.node.id, how: e.relationType === "SOURCE" || e.relationType === "ADAPTATION" ? (e.node.format === "NOVEL" ? "Light novel" : "Manga version") : REL[e.relationType], title: nameOf(e.node.title), kind: FORMATS[e.node.format] || "manga", thumb: e.node.coverImage.large, color: e.node.coverImage.color}));
  return s;
}

// ---------- its English books ----------
const OL_FIELDS = "title,subtitle,isbn,publisher,cover_i,first_publish_year,number_of_pages_median,author_name";
const PUBS = 'viz OR kodansha OR vertical OR yen OR "dark horse" OR "seven seas" OR "square enix" OR tokyopop OR "del rey" OR "one peace" OR titan OR denpa OR udon OR ablaze OR fantagraphics OR drawn OR "j-novel" OR airship OR "ghost ship" OR "simon" OR penguin OR arotahi OR inklore OR adv OR cmx OR "digital manga" OR kana OR abrams';
async function fromOpenLibrary(title, author) {
  const sur = plain(String(author || "").split(",")[0]).split(" ").pop();
  const q = new URLSearchParams({q: "title:(" + title + ") AND (publisher:(" + PUBS + ")" + (sur.length > 2 ? " OR author:(" + sur + ")" : "") + ")", fields: OL_FIELDS, limit: "500"});
  const j = await getJson("https://openlibrary.org/search.json?" + q);
  const out = [];
  for (const d of j.docs || []) {
    const all = (d.isbn || []).map(isbn13).filter(x => okIsbn(x) && english(x));
    let isbn = all.find(publisherOf) || "";
    const pub = isbn ? publisherOf(isbn) : publisherNamed(d.publisher);
    if (!pub) continue;
    if (!isbn) isbn = all[0] || "";
    if (!isbn && !d.cover_i) continue;
    out.push({title: d.title + (d.subtitle ? " : " + d.subtitle : ""), isbn, pub, img: d.cover_i ? "ol:" + d.cover_i : null, pages: d.number_of_pages_median || null, year: d.first_publish_year || null, by: (d.author_name || [])[0] || ""});
  }
  return out;
}
async function fromApple(term) {
  const j = await getJson("https://itunes.apple.com/search?" + new URLSearchParams({term, entity: "ebook", country: "US", limit: "200"}), undefined, 1);
  return (j.results || []).filter(r => /mzstatic\.com\/image\/thumb\//.test(r.artworkUrl100 || "")).map(r => ({title: r.trackName, by: r.artistName || "", img: "ap:" + r.artworkUrl100.replace(/^https:\/\/[^/]+\/image\/thumb\//, "").replace(/\/[^/]*$/, ""), date: (r.releaseDate || "").slice(0, 10), eisbn: (/\/(97[89]\d{10})\.\w+\//.exec(r.artworkUrl100) || [])[1] || ""}));
}
const MONTHS = "january february march april may june july august september october november december".split(" ");
export function readDate(s) {
  s = String(s || "").replace(/<ref[\s\S]*?(?:<\/ref>|\/>)/g, "").replace(/\{\{[^}]*\}\}/g, " ").replace(/&nbsp;/g, " ");
  let m = /([A-Z][a-z]+)\s+(\d{1,2}),?\s+(\d{4})/.exec(s);
  if (m && MONTHS.includes(m[1].toLowerCase())) return m[3] + "-" + String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0") + "-" + m[2].padStart(2, "0");
  m = /(\d{1,2})\s+([A-Z][a-z]+)\s+(\d{4})/.exec(s);
  if (m && MONTHS.includes(m[2].toLowerCase())) return m[3] + "-" + String(MONTHS.indexOf(m[2].toLowerCase()) + 1).padStart(2, "0") + "-" + m[1].padStart(2, "0");
  m = /(\d{4})-(\d\d)-(\d\d)/.exec(s);
  return m ? m[0] : null;
}
// Wikipedia's volume lists: [{n, isbn, date, novel, ed, head}]
export function readWiki(text, names) {
  const out = [];
  const re = /^(={2,5})\s*(.*?)\s*\1\s*$|\{\{\s*Graphic novel list(?!\/)\s*\n?([\s\S]*?)(?=\n\}\}|\{\{\s*Graphic novel list(?:\/|\s)|\n==|$(?![\s\S]))/gmi;
  let m, heads = [];
  while ((m = re.exec(text))) {
    if (m[1]) { const lv = m[1].length; heads = heads.filter(h => h[0] < lv).concat([[lv, plain(m[2].replace(/<[^>]+>|\[\[|\]\]|'''?/g, " "))]]); continue; }
    const f = {};
    for (const p of m[3].split(/\n\s*\|/)) { const i = p.indexOf("="); if (i > 0) { const k = p.slice(0, i).replace(/^[\s|]+/, "").trim(); if (!(k in f)) f[k] = p.slice(i + 1).trim(); } }
    const head = heads.map(h => h[1]).join(" / ");
    // (a part of the page about something else: a spin-off's own list)
    const last = heads.length ? heads[heads.length - 1][1] : "";
    const vols = String(f.VolumeNumber || "").replace(/<[^>]+>[\s\S]*?<\/[^>]+>|<[^>]+>/g, " ");
    const n = (/\d+(?:\.\d+)?/.exec(vols) || [])[0];
    const isbn = isbn13((/97[89][-\d ]{10,16}/.exec(f.LicensedISBN || "") || /\b[\dX-]{10,13}\b/.exec(f.LicensedISBN || "") || [""])[0]);
    const date = readDate(f.LicensedRelDate);
    if (n == null || (!okIsbn(isbn) && !date)) continue;
    out.push({n: +n, isbn: okIsbn(isbn) && english(isbn) ? isbn : "", date, novel: NOVEL.test(head), head, last});
  }
  return out;
}
const OWN = /^(?:(?:the )?(?:volumes?|volume list|list of (?:volumes|chapters)|chapters?(?: list)?|manga|tankobon|publication|release|media|original (?:manga|series)|main series|light novels?|novels?|part \S+|part \S+ .*|season .*|(?:volumes?|chapters?) \d.*|english.*|print.*|collected volumes|\d.*|series))$/;
// is this list, by the headings over it, another series' ("Tokyo Ghoul:re" on Tokyo Ghoul's page)? kin: the names of the series it's related to
export const elsewhere = (head, names, kin) => head.split(" / ").some(h => !names.includes(h) && !(h.endsWith(" manga") && names.includes(h.slice(0, -6))) && (kin.has(h) || names.some(n => h.startsWith(n + " ") && !OWN.test(h.slice(n.length + 1)))));
async function fromWikipedia(titles, names, kin, parents) {
  const wiki = async list => {
    const q = new URLSearchParams({action: "query", prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1", format: "json", formatversion: "2", origin: "*", titles: list.slice(0, 40).join("|")});
    const j = await getJson("https://en.wikipedia.org/w/api.php?" + q);
    return ((j.query || {}).pages || []).filter(p => p.revisions).map(p => ({title: p.title, text: p.revisions[0].slots.main.content}));
  };
  const cand = titles.flatMap(t => ["List of " + t + " chapters", "List of " + t + " manga volumes", "List of " + t + " volumes", "List of " + t + " light novels", "Lists of " + t + " chapters", t + " (manga)", t]);
  const pages = await wiki(cand);
  // (long series: a page that lists the pages)
  const more = new Set();
  for (const p of pages) for (const m of p.text.matchAll(/(?:\[\[|\{\{:)\s*(List of [^\]|}#]*?(?:chapters|volumes|light novels|manga)[^\]|}#]*)/g)) {
    const pl = plain(m[1]);
    if (names.some(n => pl.startsWith("list of " + n + " ")) && !pages.some(q => q.title === m[1].trim())) more.add(m[1].trim());
  }
  if (more.size) pages.push(...await wiki([...more]));
  // (a spin-off's name often leads to the page of the series it came from: none of those volumes are its own)
  const about = t => flat(t.replace(/^lists? of /i, "").replace(/\s*\([^)]*\)$/, "").replace(/ (?:manga )?(?:chapters|volumes|light novels)(?: \(.*)?$/i, ""));
  for (let i = pages.length - 1; i >= 0; i--) if (parents.has(about(pages[i].title))) pages.splice(i, 1);
  const lists = pages.filter(p => /^Lists? of/.test(p.title)), use = lists.length ? lists.concat(pages.filter(p => !/^Lists? of/.test(p.title))) : pages;
  const out = [], seen = new Set();
  for (const p of use) for (const v of readWiki(p.text, names)) {
    if (elsewhere(v.head, names, kin)) continue;
    const own = !v.last || OWN.test(v.last) || names.some(n => v.last === n || v.last.startsWith(n + " ") && OWN.test(v.last.slice(n.length + 1)) || v.last === n + " manga");
    let ed = null;
    for (const e of EDITIONS) if (e[3].test(v.head)) { ed = e[0]; break; }
    if (!own && !ed) continue;
    const key = (v.novel ? "N" : "M") + (ed || "") + v.n;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(Object.assign(v, {ed}));
  }
  return out;
}

// everything put together: {editions: [{id, name, kind, pub, h, d, t, price, vols: [{n, isbn, img, date, pages, from, to, sub}]}], spin: [names], asked: {ol, wiki, apple}}
export async function findBooks(s, onStep) {
  const known = knownVolumes(s.title);
  if (known) return {editions: [madeEdition({id: "std", name: "Light novel", kind: "novel", pub: "VIZ Media"}, known)], author: s.author || "", spin: [], guides: [], asked: {}};
  const novelSeries = s.kind === "novel", whole = partsFor(s), part = partOf(whole, s.part), split = whole && !(part && part[4].solo);
  // (one part of a story: the whole of it is looked up, and this part's books taken from that)
  const titles = [...new Set([split ? whole.own : s.title, ...(s.names || [])])].filter(t => t && plain(t).length > 1);
  // (a name with its subtitle left off also counts: "Demon Slayer" for "Demon Slayer: Kimetsu no Yaiba")
  // (not when that's the name of the series this one comes from: "Attack on Titan" for "Attack on Titan: No Regrets")
  const other = (s.related || []).filter(r => !whole || r.al !== s.al), kin = new Set(other.map(r => plain(r.title)));
  // (the series this one comes from, by name: "Hunter x Hunter" for "Hunter x Hunter: Kurapika's Memories". Its books aren't this one's)
  const own = flat(titles[0]), parents = new Set(other.map(r => flat(r.title)).filter(k => k && k !== own && own.startsWith(k)));
  const short = titles.map(t => t.split(/\s*[:~]\s+|\s+[-–—]\s+/)[0]).filter((t, i) => t !== titles[i] && plain(t).length >= 6 && !kin.has(plain(t)) && !parents.has(flat(t)));
  const names0 = [...new Set([...titles, ...short, s.native].filter(Boolean).map(plain))].filter(n => !parents.has(flat(n))), P = partsOf(names0);
  // (Open Library leaves a "The" off the front of some names)
  const names = [...names0, ...names0.filter(n => /^the /.test(n)).map(n => n.slice(4))].filter(n => !P || ![...P.more, ...(P.front || [])].some(x => plain(x[1]) === n)).sort((a, b) => b.length - a.length);
  const main = titles[0], say = onStep || (() => {});
  const asked = {};
  const safe = async (k, f) => { try { const r = await f(); asked[k] = r.length; say(k, r.length); return r; } catch (e) { asked[k] = e.message || "failed"; say(k, null); return []; } };
  const [ol, wiki, apple] = await Promise.all([
    safe("ol", async () => {
      const tidy = t => t.replace(/[’`]/g, "'").replace(/\S+'\S*/g, " ").replace(/[^\p{L}\p{N}\s]+/gu, " ").replace(/\b(?:and|or|not|to)\b/gi, " ").replace(/\s+/g, " ").trim();
      let r = await fromOpenLibrary(tidy(short.length && main.startsWith(short[0]) ? short[0] : main) || main, s.author);
      // (nothing much under its full name: its other names)
      for (const t of [...titles.slice(1, 3), ...short.slice(0, 1)]) { if (r.length >= 4) break; r = r.concat(await fromOpenLibrary(tidy(t), s.author)); }
      return r;
    }),
    safe("wiki", () => fromWikipedia([...new Set([...titles.slice(0, 3), ...short.slice(0, 1)].filter(t => !parents.has(flat(t))).map(t => t.replace(/[’`]/g, "'")))], names, kin, parents)),
    safe("apple", async () => {
      const sur = plain(String(s.author || "").split(",")[0]).split(" ").pop() || "";
      const r = await fromApple(main + " " + sur);
      return r.length > 2 || !sur ? r : fromApple(main);
    })
  ]);
  if (!ol.length && !wiki.length && !apple.length && [asked.ol, asked.wiki, asked.apple].every(x => typeof x === "string")) { const e = new Error("The book lists can't be reached right now."); e.offline = true; throw e; }
  const out = assemble({ol, wiki, apple}, names, novelSeries, s), fix = knownEditions(s.kind, s.title);
  if (split) {
    out.editions = pieceOf(out.editions, whole, s.part || "");
    // (how many volumes it has is known, even if the lists lack the last of them)
    const std = out.editions.find(e => e.id === "std"), many = part ? part[3] - part[2] + 1 : whole.upTo;
    if (std) for (let n = 1; n <= many; n++) if (!std.vols.some(v => v.n === n)) std.vols.push({n});
    if (std) std.vols.sort((a, b) => a.n - b.n);
  }
  out.editions = rightIsbns(out.editions, s);
  if (fix) out.editions = out.editions.filter(e => !fix.drop.includes(e.id) && !fix.add.some(x => x.id === e.id)).concat(fix.add.map(e => madeEdition(e, e.vols)));
  return Object.assign(out, {asked, drop: fix ? fix.drop : []});
}
function rightIsbns(editions, s) {
  const right = knownIsbns(s.kind, s.title);
  return right ? editions.map(e => right[e.id] ? Object.assign({}, e, {vols: e.vols.map(v => right[e.id][v.n] && v.isbn !== right[e.id][v.n] ? Object.assign({}, v, {isbn: right[e.id][v.n], img: undefined, c: undefined}) : v)}) : e) : editions;
}
export function completed(s) {
  const fix = knownEditions(s.kind, s.title), right = knownIsbns(s.kind, s.title);
  if (!fix && !right) return null;
  return {editions: (right ? rightIsbns(s.eds.filter(e => right[e.id]), s) : []).concat(fix ? fix.add.map(e => madeEdition(e, e.vols)) : []), drop: fix ? fix.drop : []};
}
function madeEdition({id, name, kind, pub, pages}, vols) {
  const z = sizeFor(kind, pub, id);
  return {id, name, kind, pub, h: z.h, d: z.d, t: thicknessFor(kind, pages || null, id), tv: 2, price: listPriceFor(kind, pub, id),
    vols: vols.map(([n, isbn, sub, date, from, to]) => Object.assign({n, isbn}, sub ? {sub} : {}, date ? {date} : {}, from ? {from, to} : {})), digital: false};
}
export function assemble({ol, wiki, apple}, names, novelSeries, s) {
  const eds = new Map(), spin = new Map(), guides = [];
  const P = partsOf(names);
  const at = (key, n) => {
    // (a volume counted the Japanese way: which English series it's in)
    if (P && key === "std" && n > P.upTo) { const m = P.more.find(x => n >= x[2] && n <= x[3]); if (!m) return {n, src: ""}; key = "part:" + m[0]; n -= m[2] - 1; }
    if (!eds.has(key)) eds.set(key, new Map());
    const m = eds.get(key);
    if (!m.has(n)) m.set(n, {n, isbn: "", img: null, date: null, pages: null, pub: "", src: ""});
    return m.get(n);
  };
  // does anything say "light novel" (or "manga")? Then those that don't are the other kind
  const read = list => list.map(b => [b, readTitle(b.title, names)]).filter(x => x[1]);
  const O = read(ol), A = read(apple), all = [...O, ...A].map(x => x[1]);
  const saysNovel = all.some(r => r.novel), saysManga = all.some(r => r.manga);
  // (a novel with the very name of the manga it came from: only what says it's a novel)
  const twin = novelSeries && ((s && s.related) || []).some(r => r.how === "Main story" && flat(r.title) === flat(s.title));
  const mineIs = r => twin ? r.novel : novelSeries ? (r.novel || (!r.manga && !saysNovel) || (!r.manga && saysManga)) : !r.novel;
  const numbered = {};
  for (const [, r] of O) if (r.n != null) numbered[r.ed || ""] = true;
  for (const [b, r] of O) {
    if (r.other === "guide") { guides.push(b); continue; }
    if (r.other) { spin.set(r.name, (spin.get(r.name) || 0) + 1); continue; }
    if (!mineIs(r)) continue;
    const key = r.part ? "part:" + r.part + (r.ed ? "+" + r.ed : "") : r.ed || "std";
    let n = r.n;
    if (n == null) { if (key === "box") { n = 1; while (eds.has("box") && eds.get("box").has(n)) n++; } else if (numbered[r.ed || ""]) continue; else n = 1; }
    const v = at(key, n);
    // (two records of one volume: the one with an ISBN we know the publisher of, then the one with a cover)
    const better = !v.isbn || (publisherOf(b.isbn) && !publisherOf(v.isbn));
    if (better && b.isbn) { v.isbn = b.isbn; v.pub = b.pub; }
    if (!v.pub) v.pub = b.pub;
    if (!v.img && b.img) v.img = b.img;
    if (!v.pages && b.pages) v.pages = b.pages;
    if (!v.date && b.year) v.year = b.year;
    if (r.from) { v.from = r.from; v.to = r.to; }
    if (r.weak) v.weak = true;
    if (r.extra && r.extra.length > 2 && key === "box") v.sub = r.extra;
    v.src += "o";
  }
  // (a list by Japanese volume, where two or three share one English book: counted by the English book)
  const shared = wiki.filter(w => !w.ed && w.isbn && w.novel === !!novelSeries), books = [...new Set(shared.map(w => w.isbn))];
  if (shared.length > 3 && books.length < shared.length * 0.7) { wiki = wiki.filter(w => !shared.includes(w) && (w.isbn || w.ed)).concat(books.map((isbn, i) => { const g = shared.filter(w => w.isbn === isbn); return Object.assign({}, g[0], {n: i + 1, from: g[0].n, to: g[g.length - 1].n}); })); eds.delete("std"); }
  for (const w of wiki) {
    if (w.novel !== !!novelSeries && (w.novel || saysNovel || wiki.some(x => x.novel))) continue;
    const v = at(w.ed || "std", w.n);
    if (w.isbn) { v.isbn = w.isbn; v.pub = publisherOf(w.isbn) || v.pub; }
    if (w.date) v.date = w.date;
    if (w.from) { v.from = w.from; v.to = w.to; }
    v.src += "w";
  }
  const top = {};
  for (const [k, m] of eds) top[k] = Math.max(0, ...[...m.values()].map(v => v.n));
  const by = String((s && s.author) || "").split(",").map(a => plain(a).split(" ").pop()).filter(x => x.length > 1);
  A.sort((a, b) => (a[1].n || 0) - (b[1].n || 0));
  for (const [b, r] of A) {
    if (r.other || r.ed && r.ed !== "color" && !eds.has(r.ed) || !mineIs(r)) continue;
    // (the same name by somebody else, or another language's edition)
    if (by.length && !by.some(x => plain(b.by).split(" ").includes(x)) || /\b(?:tome|t\d\d|band|tomo|vol \d+ de)\b/.test(plain(b.title))) continue;
    const key = r.part ? "part:" + r.part + (r.ed ? "+" + r.ed : "") : r.ed || "std", n = r.n == null ? 1 : r.n;
    if (r.n == null && numbered[""]) continue;
    const have = eds.has(key) && eds.get(key).has(n);
    // (an ebook of a volume not listed in print: counted when it carries on from the last one)
    if (!have && top[key] && n > top[key] + 3) continue;
    top[key] = Math.max(top[key] || 0, n);
    const v = at(key, n);
    v.img = b.img;
    if (!v.date && b.date) v.date = b.date;
    v.src += "a";
    if (!v.pub) v.pub = publisherOf(b.eisbn);
  }
  // (a novel with a volume list: numbers past its end that only shop listings have are the manga's)
  if (novelSeries && eds.has("std")) {
    const m = eds.get("std"), last = Math.max(0, ...[...m.values()].filter(v => v.src.includes("w")).map(v => v.n));
    if (last) for (const [n, v] of m) if (n > last && !v.src.includes("w")) m.delete(n);
  }
  // ("Naruto #1-3" and "Naruto Omnibus 1" are the same books: one edition; and a stray book or two with a range of
  // volumes in its name isn't an edition)
  if (eds.has("3in1") && eds.has("omnibus")) {
    const a = eds.get("3in1"), b = eds.get("omnibus"), into = a.size >= b.size ? "3in1" : "omnibus", from = into === "3in1" ? b : a, spans = [...a.values(), ...b.values()].filter(v => v.from);
    if (spans.every(v => v.to - v.from === 2)) { for (const [n, v] of from) if (!eds.get(into).has(n)) eds.get(into).set(n, v); eds.delete(into === "3in1" ? "omnibus" : "3in1"); }
  }
  // (the same books under two headings, by their ISBNs, or Death Note's two-in-ones: its Black Edition)
  for (const k of ["omnibus", "3in1"]) for (const into of ["std", "black"]) {
    if (!eds.has(k) || !eds.has(into)) continue;
    const a = [...eds.get(k).values()], have = new Set([...eds.get(into).values()].map(v => v.isbn).filter(Boolean));
    if (into === "black" ? a.every(v => v.weak && v.to - v.from === 1) : a.filter(v => have.has(v.isbn)).length >= a.length / 2) {
      for (const [n, v] of eds.get(k)) { const o = eds.get(into).get(n); if (!o && into === "black") eds.get(into).set(n, v); else if (o && !o.img) o.img = v.img; }
      eds.delete(k);
    }
  }
  for (const [k, m] of [...eds]) {
    const vs = [...m.values()];
    if (vs.every(v => v.weak) && vs.length < 3) eds.delete(k);
    else if (/omnibus|in1/.test(k) && vs.length < 3 && Math.max(...m.keys()) > 4 && vs.every(v => !v.from)) eds.delete(k);
  }
  // each edition: its publisher, its size, its volumes in order
  const editions = [], who = {};
  for (const [b, r] of O) if (!r.other && b.by) who[b.by] = (who[b.by] || 0) + 1;
  for (const [key0, m] of eds) {
    const part = /^part:([^+]+)(?:\+(.*))?$/.exec(key0), key = part ? part[2] || "std" : key0, id = part ? key0.replace(/^part:/, "").replace(/\W+/g, "-") : key0;
    const def = EDITION[key], vols = [...m.values()].sort((a, b) => a.n - b.n);
    // (a stray: one odd number far past the rest)
    while (vols.length > 3 && vols[vols.length - 1].n > vols[vols.length - 2].n + 12) vols.pop();
    // (a hole in the list of an ordinary edition: there is a volume there, just not listed)
    if (!def || !["box", "special", "anniversary"].includes(key)) { const top = vols[vols.length - 1].n, got = new Set(vols.map(v => v.n)); if (top <= 150) for (let n = 1; n < top; n++) if (!got.has(n)) vols.push({n, isbn: "", img: null, date: null, pages: null, pub: "", src: ""}); vols.sort((a, b) => a.n - b.n); }
    // (omnibuses that hold the same number of volumes each: which ones, worked out for those that don't say)
    const spans = vols.filter(v => v.from && v.to - v.from < 6), k = spans.length ? spans[0].to - spans[0].from + 1 : key === "3in1" || key === "vizbig" ? 3 : key === "2in1" ? 2 : 0;
    if (k > 1 && spans.every(v => v.from === (v.n - 1) * k + 1)) for (const v of vols) if (!v.from) { v.from = (v.n - 1) * k + 1; v.to = v.n * k; }
    const count = {};
    for (const v of vols) if (v.pub) count[v.pub] = (count[v.pub] || 0) + 1;
    const pub = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || "";
    const kind = novelSeries ? (def && def[2] !== "single" ? def[2] : "novel") : def ? def[2] : "single";
    const pages = vols.map(v => v.pages).filter(x => x > 40).sort((a, b) => a - b), mid = pages.length ? pages[pages.length >> 1] : null;
    // (past the last volume of a finished series: a guide or a special, not part of the set)
    const size = sizeFor(kind, pub, key), extra = v => key === "std" && !part && s && s.status === "FINISHED" && s.jp > 3 && !P && v.n > s.jp && v.n <= s.jp + 3 && !v.from;
    const fma = key === "kanzen" && names.includes("fullmetal alchemist");
    editions.push({id: fma ? "fullmetal" : id, name: (part ? partName(names, part[1]) + (def ? ", " : "") : "") + (def ? (fma ? "Fullmetal Edition" : def[1]) : part ? "" : novelSeries ? "Light novel" : P ? P.own : "Volumes"), kind, pub, h: size.h, d: size.d, t: thicknessFor(kind, kind === "single" && mid > 280 ? null : mid, key), tv: 2, price: listPriceFor(kind, pub, key),
      vols: vols.map(v => { const o = {n: v.n}; if (extra(v)) o.skip = true; if (v.isbn) o.isbn = v.isbn; if (v.img) o.img = v.img; if (v.date) o.date = v.date; else if (v.year) o.date = String(v.year); if (v.pages > 40) o.pages = v.pages; if (v.from) { o.from = v.from; o.to = v.to; } if (v.sub) o.sub = v.sub; if (v.pub && v.pub !== pub) o.pub = v.pub; return o; }),
      digital: !vols.some(v => /[ow]/.test(v.src))});
  }
  const order = {novel: 0, single: 0, omnibus: 1, deluxe: 2, box: 3};
  editions.sort((a, b) => (a.id === "std" ? -1 : b.id === "std" ? 1 : 0) || order[a.kind] - order[b.kind] || b.vols.length - a.vols.length);
  return {editions, author: Object.keys(who).sort((a, b) => who[b] - who[a])[0] || "", spin: [...spin].filter(x => x[1] > 1).map(x => x[0]), guides: guides.map(g => ({title: g.title, isbn: g.isbn, img: g.img, pages: g.pages}))};
}

// ---------- one book, by the ISBN on its back ----------
export async function bookByIsbn(isbn) {
  isbn = isbn13(isbn);
  const own = knownIsbn(isbn);
  if (own) return own;
  const j = await getJson("https://openlibrary.org/search.json?" + new URLSearchParams({isbn, fields: OL_FIELDS, limit: "1"}));
  const d = (j.docs || [])[0];
  if (d) return {isbn, title: d.title + (d.subtitle ? " : " + d.subtitle : ""), author: (d.author_name || [])[0] || "", pub: publisherOf(isbn) || publisherNamed(d.publisher), img: d.cover_i ? "ol:" + d.cover_i : null, pages: d.number_of_pages_median || null};
  return null;
}
// a book's title without its volume: what to look the series up by
export const seriesFromTitle = t => String(t || "").replace(/\s*[:(]?\s*(?:the )?(?:deluxe|omnibus|definitive|perfect|collector'?s|colossal|vizbig|3-in-1|2-in-1|full ?color)[^,:]*$/i, "").replace(/[,:(]?\s*(?:vol(?:ume)?\.?|#|book)\s*\d.*$/i, "").replace(/\s+\d{1,3}(?:\s*\(.*)?$/, "").replace(/\s*\((?:light novel|manga)\)\s*$/i, "").replace(/\s+(?:deluxe|omnibus)$/i, "").trim();

// ---------- pictures ----------
// a picture as kept ("ol:123", "ap:Publication.../x.jpg", or a whole address), at about the width asked for
const PRH = new Set(["Kodansha", "Vertical", "Dark Horse", "Seven Seas", "Square Enix", "Titan", "Del Rey", "Inklore", "Denpa", "Cross Infinite World"]);
export function picture(img, w) {
  if (!img) return null;
  if (img.startsWith("ol:")) return "https://covers.openlibrary.org/b/id/" + img.slice(3) + (w > 180 ? "-L.jpg" : "-M.jpg");
  if (img.startsWith("ap:")) { const s = w > 400 ? 900 : w > 180 ? 450 : 240; return "https://is1-ssl.mzstatic.com/image/thumb/" + img.slice(3) + "/" + s + "x" + s + "bb.jpg"; }
  return img;
}
// Amazon's picture of a book, by its ten-digit number (there's none for 979 ISBNs; a book it lacks comes as a 1x1 dot)
const BROKEN = ["9781974700561"];   // (Amazon's picture of these stops partway down)
export function amazonPicture(isbn) {
  if (BROKEN.includes(isbn) || !/^978\d{10}$/.test(isbn || "")) return null;
  const c = isbn.slice(3, 12), d = (11 - [...c].reduce((t, x, k) => t + (10 - k) * x, 0) % 11) % 11;
  return "https://images-na.ssl-images-amazon.com/images/P/" + c + (d === 10 ? "X" : d) + ".01._SCLZZZZZZZ_.jpg";
}
export const isbnPicture = (isbn, pub) => isbn ? (PRH.has(pub) || PRH.has(publisherOf(isbn)) ? "https://images.penguinrandomhouse.com/cover/" + isbn : null) : null;

// ---------- a list you've written ----------
// "Attack on Titan 1-17, Tokyo Ghoul 1-14 Tokyo Ghoul re 1-16, Yu Yu Hakusho 1-4 (1-2 are reprints and 3-4 are originals)"
// into [{raw, title, ns, ed (an edition's key), novel, notes: [[numbers, "reprint"]]}]
export function readList(text) {
  const out = [], R = "\\d+(?:\\s*(?:-|–|—|to)\\s*\\d+)?", re = new RegExp("([^\\n;]*?[^\\s\\d,;(][^\\n;]*?)[\\s:]+(?:vols?\\.?|volumes?|books?|#)?\\s*(" + R + "(?:\\s*(?:,|&|\\+|and)\\s*" + R + "(?![\\w.]))*)(?=\\s*(?:$|[\\n,;(.]|\\band\\b|[A-Z\"“]|\\s))", "gmi");
  const nums = s => { const l = []; for (const m of s.matchAll(/(\d+)\s*(?:-|–|—|to)\s*(\d+)|(\d+)/g)) if (m[3]) l.push(+m[3]); else if (+m[2] >= +m[1] && m[2] - m[1] < 400) for (let n = +m[1]; n <= +m[2]; n++) l.push(n); return [...new Set(l)]; };
  let rest = String(text || "").replace(/\r/g, "");
  // (notes in brackets go with what's before them)
  rest = rest.replace(/\(([^()]*)\)/g, (m, t) => { const k = []; for (const x of t.matchAll(/(\d+(?:\s*[-–]\s*\d+)?)\s*(?:are|is|=|:)?\s*(?:the )?(reprint|original|first print|import)/gi)) k.push(x[1].replace(/\s/g, "") + ">" + x[2].toLowerCase().split(" ")[0]); return k.length ? " ⟨" + k.join("|").replace(/-/g, "~").replace(/\d/g, d => String.fromCharCode(0x2460 + +d)) + "⟩" : / novel/i.test(" " + t) ? " novel " : " "; });
  let at = 0, m;
  while (at < rest.length) {
    re.lastIndex = at;
    m = re.exec(rest);
    if (!m) break;
    let end = re.lastIndex, t = m[1], v = m[2];
    // ("Mob Psycho 100 1-16": the first number is part of the name)
    const more = /^\s+(\d+(?:\s*[-–]\s*\d+)?)(?=\s*(?:$|[\n,;(⟨]))/.exec(rest.slice(end));
    if (more && !/[-–,]/.test(v)) { t += " " + v; v = more[1]; end += more[0].length; }
    const note = /^\s*⟨([^⟩]*)⟩/.exec(rest.slice(end)), notes = [];
    if (note) { end += note[0].length; for (const x of note[1].replace(/[\u2460-\u2469]/g, c => c.charCodeAt(0) - 0x2460).split("|")) { const [a, b] = x.split(">"); notes.push([nums(a.replace(/~/g, "-")), b]); } }
    at = Math.max(end, at + 1);
    t = t.replace(/⟨[^⟩]*⟩/g, " ").replace(/^(?:[\s,;.•*\-–—&]|and\s)+|[\s,;:–—-]+$/gi, "").replace(/\s+/g, " ").trim();
    if (!t || !/\p{L}/u.test(t)) continue;
    let ed = null, name = t;
    const pl = plain(t);
    for (const e of EDITIONS) if (e[0] !== "kanzen" && e[3].test(pl)) { ed = e[0]; name = t.replace(/[\s,(:-]*\b(?:(?:complete |premium )?box ?set|deluxe|colossal|definitive|fullmetal edition|perfect|eternal|collector'?s?|master'?s?|library|special|viz ?big|3[- ]in[- ]1|2[- ]in[- ]1|black|(?:full |in )?colou?r|omnibus(?:es)?)\b(?:\s*(?:edition|collection|volumes?))?\)?/gi, " ").replace(/\s+/g, " ").trim(); break; }
    const novel = /\b(?:light novels?|novels?|LN)\b/i.test(name);
    name = name.replace(/\(?\b(?:light novels?|novels?|LN|manga)\b\)?/gi, " ").replace(/\s+/g, " ").trim();
    if (name) out.push({raw: t, title: name.replace(/([a-z])([A-Z][a-z])/g, "$1 $2"), ns: nums(v), ed, novel, notes});
  }
  return out;
}
// many names at once: for each, the series it's likeliest to be: [[series...], ...]. A name spelled wrong is looked up at Kitsu, which forgives more
export async function searchMany(items) {
  const ask = async list => {
    const vars = {}, q = "query(" + list.map((_, i) => "$q" + i + ":String").join(",") + "){" + list.map((_, i) => "m" + i + ":Page(perPage:6){media(search:$q" + i + ",type:MANGA,isAdult:false,sort:SEARCH_MATCH){id format popularity volumes title{english romaji native} synonyms coverImage{large color}}}").join(" ") + "}";
    list.forEach((x, i) => { vars["q" + i] = x.title; });
    const d = await ani(q, vars);
    return list.map((x, i) => {
      const want = plain(x.title), score = m => { const ns = [m.title.english, m.title.romaji, ...(m.synonyms || [])].filter(Boolean).map(plain); return (ns.includes(want) ? 4 : ns.some(n => n.startsWith(want)) ? 2 : 0) + Math.log10((m.popularity || 0) + 10) + ((m.format === "NOVEL") === !!x.novel ? 2.5 : 0) - (m.format === "ONE_SHOT" ? 1.5 : 0); };
      return byName(d["m" + i].media.sort((a, b) => score(b) - score(a)).map(m => ({al: m.id, title: nameOf(m.title), kind: FORMATS[m.format] || "manga", thumb: m.coverImage.large, color: m.coverImage.color})), x.title);
    });
  };
  const out = [];
  for (let i = 0; i < items.length; i += 20) out.push(...await ask(items.slice(i, i + 20)));
  const lost = items.map((x, i) => i).filter(i => !out[i].length);
  if (lost.length) {
    const names = await Promise.all(lost.map(async i => { try { const j = await getJson("https://kitsu.io/api/edge/manga?" + new URLSearchParams({"filter[text]": items[i].title, "page[limit]": "1", "fields[manga]": "canonicalTitle"})); return j.data.length ? j.data[0].attributes.canonicalTitle : null; } catch (e) { return null; } }));
    const again = lost.map((i, k) => [i, names[k]]).filter(x => x[1]);
    if (again.length) (await ask(again.map(([i, t]) => ({title: t, novel: items[i].novel})))).forEach((r, k) => { out[again[k][0]] = r; });
  }
  items.forEach((x, i) => { const own = knownSearch(x.title, x.novel ? "novel" : null); if (own.length) out[i] = own.concat(out[i]); });
  return out;
}
// more like the series you have
export async function moreLike(als) {
  const d = await ani("query($ids:[Int]){Page(perPage:12){media(id_in:$ids,type:MANGA){id title{romaji english} recommendations(sort:RATING_DESC,perPage:7){nodes{rating mediaRecommendation{" + MEDIA + " type}}}}}}", {ids: als.slice(0, 12)});
  const have = new Set(als), got = new Map();
  for (const m of d.Page.media) for (const n of m.recommendations.nodes) { const r = n.mediaRecommendation; if (!r || r.type !== "MANGA" || r.isAdult || have.has(r.id) || r.format === "ONE_SHOT") continue; const e = got.get(r.id) || {s: shape(r), n: 0, from: []}; e.n += Math.log2(2 + Math.max(0, n.rating)); e.from.push(nameOf(m.title)); got.set(r.id, e); }
  return [...got.values()].sort((a, b) => b.n - a.n).slice(0, 24).map(e => Object.assign(e.s, {because: e.from[0]}));
}
