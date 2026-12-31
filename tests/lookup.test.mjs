// How book titles, lists you write, Wikipedia's tables and barcodes are read. Run: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import {elsewhere, readTitle, readList, readWiki, readDate, assemble, isbn13, okIsbn, publisherOf, seriesFromTitle, plain} from "../js/lookup.js";
import {readLine} from "../js/scan.js";

const t = (s, ...names) => { const r = readTitle(s, names); return r && (r.other ? r.other : [r.n, r.ed, r.from, r.to]); };
test("which volume of which edition a title is", () => {
  assert.deepEqual(t("One Piece, Vol. 12", "one piece"), [12, null, null, null]);
  assert.deepEqual(t("One Piece: East Blue 1-2-3, Vol. 1 (Omnibus Edition)", "one piece"), [1, "omnibus", 1, 3]);
  assert.deepEqual(t("Naruto #1-3", "naruto"), [1, "3in1", 1, 3]);
  assert.deepEqual(t("Attack on Titan Omnibus 3 (Vol. 7-9)", "attack on titan"), [3, "omnibus", 7, 9]);
  assert.deepEqual(t("Berserk Deluxe Volume 10", "berserk"), [10, "deluxe", null, null]);
  assert.deepEqual(t("Fullmetal Alchemist: Fullmetal Edition, Vol. 3", "fullmetal alchemist"), [3, "fullmetal", null, null]);
  assert.deepEqual(t("Mob Psycho 100 Volume 3", "mob psycho 100"), [3, null, null, null]);
  assert.equal(t("Attack on Titan: Before the Fall 4", "attack on titan"), "spin");
  assert.equal(t("Fullmetal Alchemist Coloring Book", "fullmetal alchemist"), null);
  assert.equal(readTitle("Yu-Gi-Oh! Duelist, Vol. 3", ["yu gi oh"]).part, "duelist");
  assert.equal(readTitle("Dragon Ball Z, Vol. 20", ["dragon ball"]).part, "z");
});
test("a list written by hand", () => {
  const l = readList("Tokyo Ghoul 1-14 Tokyo Ghoul re 1-16, FairyTail 1-12, Death Note Black Edition 1-3, The Beginning After the End 1, Mob Psycho 100 1-16\nOverlord (light novel) 1, 3-4 and Yu Yu Hakusho 1-4 (I have both: 1-2 are reprints and 3-4 are originals)");
  assert.deepEqual(l.map(x => [x.title, x.ns.length, x.ed, x.novel]), [["Tokyo Ghoul", 14, null, false], ["Tokyo Ghoul re", 16, null, false], ["Fairy Tail", 12, null, false], ["Death Note", 3, "black", false], ["The Beginning After the End", 1, null, false], ["Mob Psycho 100", 16, null, false], ["Overlord", 3, null, true], ["Yu Yu Hakusho", 4, null, false]]);
  assert.deepEqual(l[7].notes, [[[1, 2], "reprint"], [[3, 4], "original"]]);
});
test("Wikipedia's volume lists, dates and ISBNs", () => {
  const w = readWiki("==Volumes==\n{{Graphic novel list/header}}\n{{Graphic novel list\n| VolumeNumber = 1\n| LicensedRelDate = December 3, 2019<ref>x</ref>\n| LicensedISBN = 978-1-9747-1002-7\n| Summary = One = two\n}}\n{{Graphic novel list\n| VolumeNumber = 2\n| LicensedRelDate = 4 February 2020\n| LicensedISBN = \n}}\n", ["x"]);
  assert.deepEqual(w.map(v => [v.n, v.isbn, v.date]), [[1, "9781974710027", "2019-12-03"], [2, "", "2020-02-04"]]);
  assert.equal(readDate("June 2020"), null);
  assert.equal(isbn13("1974710025"), "9781974710027");
  assert.ok(okIsbn("9781974710027") && !okIsbn("9781974710028"));
  assert.equal(publisherOf("9781974710027"), "VIZ Media");
  assert.equal(seriesFromTitle("Jujutsu Kaisen, Vol. 1"), "Jujutsu Kaisen");
});
test("books put together: gaps filled, omnibuses' insides, a series under two names", () => {
  const ol = n => ({title: "Dragon Ball Z, Vol. " + n, isbn: "", pub: "VIZ Media", img: "ol:" + n, pages: 192, year: 2003});
  const r = assemble({ol: [ol(1), ol(2), ol(4), {title: "Dragon Ball (3-in-1 Edition), Vol. 2: Includes vols. 4, 5 & 6", isbn: "9781421555652", pub: "VIZ Media", img: null, pages: 584, year: 2013}, {title: "Dragon Ball (3-in-1 Edition), Vol. 1: Includes vols. 1, 2 & 3", isbn: "9781421555645", pub: "VIZ Media", img: null, pages: 600, year: 2013}, {title: "Dragon Ball (3-in-1 Edition), Vol. 3", isbn: "9781421555669", pub: "VIZ Media", img: null, pages: 600, year: 2013}],
    wiki: Array.from({length: 42}, (_, i) => ({n: i + 1, isbn: "", date: "2003-01-01", novel: false, ed: null})), apple: []}, ["dragon ball"], false, {author: "Akira Toriyama"});
  const e = Object.fromEntries(r.editions.map(x => [x.id, x]));
  assert.equal(e.std.vols.length, 16);
  assert.equal(e.z.name, "Dragon Ball Z");
  assert.equal(e.z.vols.length, 26);
  assert.deepEqual([e["3in1"].vols[2].from, e["3in1"].vols[2].to], [7, 9]);
});
test("another series' list on the same page, and extras past the end", () => {
  const k = new Set(["tokyo ghoul re"]);
  assert.ok(elsewhere("volumes / tokyo ghoul re / volumes", ["tokyo ghoul"], k));
  assert.ok(elsewhere("tokyo ghoul jack", ["tokyo ghoul"], k));
  assert.ok(!elsewhere("volumes / tokyo ghoul / volumes 1 to 14", ["tokyo ghoul"], k));
  assert.ok(!elsewhere("tokyo ghoul volumes", ["tokyo ghoul"], k));
  const r = assemble({ol: [], wiki: Array.from({length: 13}, (_, i) => ({n: i + 1, isbn: "", date: "2005-01-01", novel: false, ed: null})), apple: []}, ["death note"], false, {author: "", status: "FINISHED", jp: 12});
  assert.deepEqual(r.editions[0].vols.filter(v => v.skip).map(v => v.n), [13]);
});
test("a barcode, from one line of the picture", () => {
  const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"], P = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"], flip = s => [...s].map(c => 1 - c).join(""), back = s => [...s].reverse().join("");
  const code = "9781974710027", bits = "101" + [...code.slice(1, 7)].map((d, i) => P[code[0]][i] === "L" ? L[d] : back(flip(L[d]))).join("") + "01010" + [...code.slice(7)].map(d => flip(L[d])).join("") + "101";
  for (const [k, noise] of [[3, 0], [4.3, 12], [2.6, 8]]) {
    const w = Math.round((bits.length + 40) * k), px = Array.from({length: w}, (_, x) => { const i = Math.floor(x / k) - 20; return (bits[i] === "1" ? 40 : 205) + x / w * 30 + Math.sin(x * 7.1) * noise; });
    assert.equal(readLine(px), code);
    assert.equal(readLine([...px].reverse()) || readLine(px), code);
  }
  assert.equal(readLine(Array.from({length: 600}, (_, i) => 120 + 60 * Math.sin(i / 5))), null);
});
