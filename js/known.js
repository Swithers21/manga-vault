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
const words = s => String(s || "").toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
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
