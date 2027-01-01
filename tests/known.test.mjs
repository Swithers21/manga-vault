import test from "node:test";
import assert from "node:assert/strict";
import {knownSearch, knownVolumes, knownIsbn} from "../js/known.js";
import {findBooks, bookByIsbn, readList, seriesFromTitle, okIsbn} from "../js/lookup.js";

test("the Naruto novels are found by their English names", async () => {
  for (const q of ["Naruto Shinden Itachi's story midnight", "Itachi’s Story", "naruto itachi story vol 2"])
    assert.deepEqual(knownSearch(q).map(r => r.title), ["Naruto: Itachi's Story"], q);
  assert.equal(knownSearch("naruto").length, 0);
  assert.equal(knownVolumes("My Hero Academia: School Briefs").length, 6);
  for (const [, isbn] of knownVolumes("My Hero Academia: School Briefs")) assert.ok(okIsbn(isbn), isbn);
  assert.equal(knownSearch("toy story").length, 0);
  assert.equal(knownSearch("sakura").length, 0);
  assert.equal(knownSearch("Itachi's Story", "manga").length, 0);
  assert.equal(knownSearch("naruto novels").length, 11);
  const found = await findBooks({title: "Naruto: Itachi's Story", kind: "novel"});
  assert.deepEqual(found.editions[0].vols.map(v => [v.n, v.sub, v.isbn]), [[1, "Daylight", "9781421591308"], [2, "Midnight", "9781421591315"]]);
  for (const r of knownSearch("naruto novels")) for (const [, isbn] of knownVolumes(r.title)) assert.ok(okIsbn(isbn), isbn);
});
test("a scanned or pasted Naruto novel is the same one", async () => {
  const b = await bookByIsbn("9781421591315");
  assert.equal(seriesFromTitle(b.title), "Naruto: Itachi's Story");
  assert.equal(knownSearch(readList("Naruto: Itachi's Story 1-2")[0].title)[0].title, "Naruto: Itachi's Story");
  assert.equal(knownIsbn("9781421591292").title, "Naruto: Sasuke's Story, Sunrise");
});

test("a spin-off doesn't take the volumes of the series it comes from", async () => {
  const real = globalThis.fetch;
  const docs = [1, 2, 3].map(n => ({title: "Hunter×Hunter " + n, isbn: ["97814215" + "0000" + n], publisher: ["VIZ Media"]})).concat({title: "My Hero Academia, Vol. 1", publisher: ["VIZ Media"], cover_i: 1});
  let page;
  globalThis.fetch = async url => ({ok: true, json: async () => String(url).includes("openlibrary") ? {docs} : String(url).includes("wikipedia") ? {query: {pages: [{title: page, revisions: [{slots: {main: {content: "{{Graphic novel list\n| VolumeNumber = 1\n| LicensedRelDate = August 4, 2015\n}}"}}}]}]}} : {results: []}});
  try {
    for (const [title, names, parent] of [["Hunter x Hunter: Kurapika's Memories", ["HUNTER×HUNTER: Kurapika Tsuioku-hen"], "Hunter x Hunter"], ["My Hero Academia: Team-Up Missions", ["My Hero Academia"], "My Hero Academia"]]) {
      page = parent;
      const f = await findBooks({title, names, kind: "manga", related: [{how: "Main story", title: parent}]});
      assert.deepEqual(f.editions, [], title);
    }
  } finally { globalThis.fetch = real; }
});

test("the heading after a list's footer is read, so manga volumes aren't counted as light novels", async () => {
  const {readWiki} = await import("../js/lookup.js");
  const list = (n, date) => "{{Graphic novel list\n| VolumeNumber = " + n + "\n| LicensedRelDate = " + date + "\n}}\n";
  const page = "==Light novels==\n{{Graphic novel list/header\n| Width = 1\n}}\n" + list(1, "May 1, 2018") + "{{Graphic novel list/footer}}\n==Manga==\n===Main===\n{{Graphic novel list/header\n}}\n" + list(1, "June 1, 2018") + "{{Graphic novel list/footer}}\n";
  assert.deepEqual(readWiki(page, []).map(v => [v.n, v.novel, v.date]), [[1, true, "2018-05-01"], [1, false, "2018-06-01"]]);
});

test("editions the catalogs half list are completed from the publishers", async () => {
  const {knownEditions} = await import("../js/known.js");
  const real = globalThis.fetch;
  globalThis.fetch = async url => ({ok: true, json: async () => String(url).includes("openlibrary") ? {docs: [{title: "Vinland Saga, Book 1", isbn: ["9781612624204"], publisher: ["Kodansha"]}, {title: "Vampire Hunter D Omnibus: Book Two", isbn: ["9781506731872"], publisher: ["Dark Horse"]}]} : String(url).includes("wikipedia") ? {query: {pages: []}} : {results: []}});
  try {
    const hunter = await findBooks({title: "Vampire Hunter D", kind: "novel"});
    assert.equal(hunter.editions.find(e => e.id === "omnibus").vols.length, 10);
    assert.equal(hunter.editions.find(e => e.id === "omnibus").vols[0].isbn, "9781506725307");
    const vinland = await findBooks({title: "Vinland Saga", kind: "manga"});
    assert.equal(vinland.editions.find(e => e.id === "deluxe").vols.length, 8);
    assert.ok(!vinland.editions.some(e => e.id === "omnibus"));
  } finally { globalThis.fetch = real; }
  assert.equal(knownEditions("manga", "Vampire Hunter D"), null);
  for (const [k, t] of [["novel", "Vampire Hunter D"], ["manga", "Vinland Saga"], ["manga", "Soul Eater"]]) for (const e of knownEditions(k, t).add) for (const [, isbn] of e.vols) assert.ok(okIsbn(isbn), isbn);
});

test("Amazon's picture address uses the ten-digit number", async () => {
  const {amazonPicture} = await import("../js/lookup.js");
  assert.match(amazonPicture("9781421584423"), /P\/1421584425\.01\./);
  assert.match(amazonPicture("9781506739656"), /P\/1506739652\.01\./);
  assert.equal(amazonPicture("9791234567896"), null);
});

test("every hand-checked edition is under its series' name, with good numbers", async () => {
  const {knownEditions} = await import("../js/known.js");
  for (const [title, n] of [["The Girl From the Other Side: Siúil, a Rún", 4], ["Witch Hat Atelier", 3], ["Fairy Tail", 5], ["FAIRY TAIL", 5]]) {
    const [e] = knownEditions("manga", title).add;
    assert.equal(e.vols.length, n, title);
    for (const [, isbn] of e.vols) assert.ok(okIsbn(isbn), isbn);
  }
});

test("ISBNs the lists get wrong are put right, in new and kept series", async () => {
  const {completed} = await import("../js/lookup.js");
  const s = {title: "Dragon Ball Z", kind: "manga", eds: [{id: "std", vols: [{n: 1, isbn: "9781591165057", own: true}, {n: 17, isbn: "9781591165057"}]}]};
  const [z] = completed(s).editions;
  assert.deepEqual(z.vols.map(v => v.isbn), ["9781569319307", "9781591165057"]);
  const {knownIsbns} = await import("../js/known.js");
  for (const [t, ed] of [["Dragon Ball Z", "std"], ["Rebound", "std"], ["Pokémon Adventures: Diamond & Pearl/Platinum", "std"], ["Pokémon Adventures: HeartGold & SoulSilver", "std"], ["Pokémon Adventures: Black & White", "std"], ["Pokémon Adventures: Black 2 & White 2", "std"], ["Pokémon Adventures: X•Y", "std"], ["Ayashimon", "std"], ["Tokyo Ghoul:re", "std"], ["The Rising of the Shield Hero", "std"], ["That Time I Got Reincarnated as a Slime", "std"], ["Overlord", "std"]]) for (const i of Object.values(knownIsbns("manga", t)[ed])) assert.ok(okIsbn(i), i);
});

test("listed sizes are found by title and edition, and only for those", async () => {
  const {knownSize} = await import("../js/known.js");
  assert.equal(knownSize("manga", "Tokyo Ghoul", "std").h, 21);
  assert.equal(knownSize("manga", "The Girl From the Other Side: Si\u00fail, a R\u00fan", "std").h, 18.1);
  assert.equal(knownSize("manga", "HELLSING", "deluxe").t, 5.2);
  assert.equal(knownSize("novel", "Vampire Hunter D", "omnibus").t, 4.8);
  assert.equal(knownSize("manga", "Vampire Hunter D", "omnibus"), null);
  assert.equal(knownSize("manga", "Jujutsu Kaisen", "std"), null);
});
