import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { WORDS, found } from "../reign/ui/words.ts";

// The Phoenician-Punic World repo, read only, next to this one (as scripts/verify-cast-quotes.mjs expects).
const PPW = "../phoenician-punic-world/";
const plain = (x: string) => x.replace(/[\u2010\u2011\u2012\u2013]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ");
const where = (f: string) => (f.startsWith("ppw:") ? PPW + f.slice(4) : f);

test("words of the time: each is tagged history, with a name, a note, a source and a saved text", () => {
  assert.equal(new Set(WORDS.map((w) => w.id)).size, WORDS.length, "ids are unique");
  const forms = WORDS.flatMap((w) => w.match); assert.equal(new Set(forms).size, forms.length, "no spelling belongs to two words");
  for (const w of WORDS) {
    assert.equal(w.kind, "history", w.id);
    assert.ok(w.name && w.text && w.quote && w.source && w.file && w.match.length, w.id);
    assert.doesNotMatch(w.text, /\{|undefined|  /, w.id);
  }
});

test("words of the time: every quote is in its saved text, word for word", (t) => {
  let skipped = 0;
  for (const w of WORDS) for (const q of [w, ...(w.echo ? [w.echo] : [])]) {
    const f = where(q.file);
    if (q.file.startsWith("ppw:") && !existsSync(PPW)) { skipped++; continue; }
    assert.ok(existsSync(f), `${w.id}: ${f} is missing`);
    assert.ok(plain(readFileSync(f, "utf8")).includes(plain(q.quote)), `${w.id}: quote not found in ${f}: ${q.quote}`);
  }
  if (skipped) t.diagnostic(`${skipped} quotes are in the Phoenician-Punic World repo, which isn't next to this one, so they weren't checked`);
});

test("words of the time: every word turns up somewhere in the game's own text", () => {
  const all = [...readdirSync("reign/data").filter((f) => f.endsWith(".json") && f !== "words.json").map((f) => `reign/data/${f}`), ...readdirSync("reign/core").map((f) => `reign/core/${f}`), "reign/arcs/arcs.ts"].map((f) => readFileSync(f, "utf8")).join("\n");
  const hit = new Set(found(all));
  for (const w of WORDS) assert.ok(hit.has(w.id), `${w.id} never comes up in the game`);
});

test("words of the time: a spelling inside a longer one goes to the longer word", () => {
  assert.deepEqual(found("He answered to the Hundred and Four."), ["hundred"]);
  assert.deepEqual(found("Syracuse, Syracuse and Carthage"), ["syracuse", "carthage"]);
  assert.deepEqual(found("the Syracusans"), [], "a word inside another word is left alone");
});
