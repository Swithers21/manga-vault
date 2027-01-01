// Series sold as several in English, each a series of its own (js/parts.js)
import test from "node:test";
import assert from "node:assert/strict";
import {PARTS, partsFor, partKey, ownParts, pieceOf, shareOut, movedBook} from "../js/parts.js";
import {assemble, readTitle, asPart, plain, okIsbn} from "../js/lookup.js";

const vols = n => Array.from({length: n}, (_, i) => ({n: i + 1}));
test("books kept under the first series know where they are now", () => {
  assert.equal(movedBook("a30042/z/1"), "a30042-z/std/1");
  assert.equal(movedBook("a30042/z-vizbig/3"), "a30042-z/vizbig/3");
  assert.equal(movedBook("a30054/millennium-world/7"), "a30054-millennium-world/std/7");
  assert.equal(movedBook("a30106/std/7"), "a30106-master-of-the-clow/std/1");
  for (const same of ["a30042/std/16", "a30042/vizbig/1", "a30042-z/std/1", "a101517/std/30", "x-naruto-itachis-story/std/1", "a30928/std/33"]) assert.equal(movedBook(same), same);
});
test("editions are shared out, each named as its own series' are", () => {
  const P = partsFor({al: 30042, kind: "manga"}), {base, parts} = shareOut([{id: "std", name: "Dragon Ball", vols: vols(16)}, {id: "z", name: "Dragon Ball Z", vols: vols(26)}, {id: "z-vizbig", name: "Dragon Ball Z, VIZBIG Edition", vols: vols(9)}, {id: "3in1", name: "3-in-1 Edition", vols: vols(3)}], P);
  assert.deepEqual(base.map(e => [e.id, e.name, e.vols.length]), [["std", "Volumes", 16], ["3in1", "3-in-1 Edition", 3]]);
  assert.deepEqual(parts.z.map(e => [e.id, e.name, e.vols.length]), [["std", "Volumes", 26], ["vizbig", "VIZBIG Edition", 9]]);
  const c = shareOut([{id: "std", name: "Volumes", vols: vols(12)}], partsFor({al: 30106, kind: "manga"}));
  assert.deepEqual([c.base[0].vols.length, c.parts["master-of-the-clow"][0].vols.map(v => v.n)], [6, [1, 2, 3, 4, 5, 6]]);
  assert.equal(partsFor({al: 30042, kind: "novel"}), null);
});
test("Japanese volume numbers land in the right English series", () => {
  const wiki = n => Array.from({length: n}, (_, i) => ({n: i + 1, isbn: "", date: "2003-01-01", novel: false, ed: null}));
  for (const [name, n, want] of [["yu gi oh", 38, {"": 7, duelist: 24, "millennium-world": 7}], ["sailor moon", 18, {"": 11, supers: 4, stars: 3}], ["peach girl", 18, {"": 8, "change-of-heart": 10}], ["getbackers", 39, {"": 25, "infinity-fortress": 2}], ["harlem beat", 29, {"": 9}], ["pokemon adventures", 64, {"": 29}]]) {
    const eds = assemble({ol: [], wiki: wiki(n), apple: []}, [name], false, {author: "", status: "FINISHED", jp: n}).editions;
    for (const [part, count] of Object.entries(want)) assert.equal(pieceOf(eds, PARTS[name], part).find(e => e.id === "std").vols.length, count, name + " " + part);
  }
});
test("a part is described as a series of its own, and knows the others", () => {
  const all = {al: 30054, title: "Yu-Gi-Oh!", names: ["Yu-Gi-Oh!"], native: "遊☆戯☆王", kind: "manga", jp: 38, thumb: "t", cover: "c", related: [{al: 36132, how: "Spin-off", title: "Yu-Gi-Oh! R"}]};
  const d = asPart(all, "duelist"), b = asPart(all, "");
  assert.deepEqual([d.title, d.jp, d.part, d.related.map(r => r.how + ":" + r.title)], ["Yu-Gi-Oh! Duelist", 24, "duelist", ["Prequel:Yu-Gi-Oh!", "Sequel:Yu-Gi-Oh! Millennium World", "Spin-off:Yu-Gi-Oh! R"]]);
  assert.deepEqual([b.jp, b.part, b.related.length], [7, undefined, 3]);
  assert.equal(asPart(b, "").related.length, 3);
  assert.equal(asPart({al: 1, title: "x"}, "").title, "x");
});
test("the table holds together", () => {
  for (const P of new Set(Object.values(PARTS))) {
    let last = P.upTo;
    for (const m of [...P.more].sort((a, b) => a[2] - b[2])) { assert.ok(m[2] > last && m[3] >= m[2], m[1]); last = m[3]; if (m[4].first) assert.ok(okIsbn(m[4].first), m[1]); if (!m[4].solo && !m[4].al) assert.equal(readTitle(m[1] + ", Vol. 1", [P.names[0]]).part, m[0]); }
    assert.ok(P.names.includes(plain(P.own)), P.own);
    assert.equal(new Set(ownParts(P).map(partKey)).size, ownParts(P).length);
  }
});
