import test from "node:test";
import assert from "node:assert/strict";
import {knownSearch, knownVolumes, knownIsbn} from "../js/known.js";
import {findBooks, bookByIsbn, readList, seriesFromTitle, okIsbn} from "../js/lookup.js";

test("the Naruto novels are found by their English names", async () => {
  for (const q of ["Naruto Shinden Itachi's story midnight", "Itachi’s Story", "naruto itachi story vol 2"])
    assert.deepEqual(knownSearch(q).map(r => r.title), ["Naruto: Itachi's Story"], q);
  assert.equal(knownSearch("naruto").length, 0);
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
