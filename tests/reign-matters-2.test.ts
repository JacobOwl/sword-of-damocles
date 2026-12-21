// The second pack of map and siege jobs (reign/data/matters-2.json): every record is well formed and uses only effects the engine knows.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../reign/data/${f}`, import.meta.url), "utf8"));
const one = read("matters.json"), two = read("matters-2.json"), men = read("men.json").men, traits = read("traits.json").traits, towns = read("board.json").towns;
const all = [...two.matters, ...two.siege];
const SIMPLE = ["silver", "people", "dread", "walls", "ships", "army", "guard", "storm", "landing", "plot", "kin"];
const FACTIONS = ["family", "rich", "citizens", "guard"];
const fxOk = (fx: any[], sent: boolean) => fx.every(([k, a, b]) => k === "clue" || (SIMPLE.includes(k) ? Number.isInteger(a) && a !== 0 : k === "loveFaction" ? FACTIONS.includes(a) && Number.isInteger(b) : sent && ["love", "might"].includes(k) && a === "M" && Number.isInteger(b)));

test("25 map jobs and 6 siege jobs, no id used twice", () => {
  assert.equal(two.matters.length, 25); assert.equal(two.siege.length, 6);
  const ids = [...one.matters, ...one.siege, ...all].map((m: any) => m.id);
  assert.equal(new Set(ids).size, ids.length);
});
for (const m of all) test(`${m.id} is well formed`, () => {
  assert.ok(["history", "invention"].includes(m.kind)); assert.ok(m.source, "source");
  assert.ok(["war", "silver", "tongue", "secrets"].includes(m.skill)); assert.ok(m.need >= 3 && m.need <= 6);
  assert.ok(m.text.split(/\s+/).length <= 28, "text is short"); assert.ok(m.title.split(/\s+/).length <= 7, "title is short");
  const [x, y] = m.at; assert.ok(x >= 14 && x <= 788 && y >= 14 && y <= 480, "on the map");
  for (const t of towns) assert.ok(Math.hypot(t.x - x, t.y - y) >= 10, `clear of ${t.name}`);
  assert.ok(m.win.length && m.lose.length && fxOk(m.win, false) && fxOk(m.lose, false), "effects");
  for (const s of m.sent ?? []) {
    assert.ok(s.say && fxOk(s.fx, true), "sent effects"); const c = s.if;
    if (c.trait) assert.ok(traits[c.trait], c.trait); if (c.id) assert.ok(men.some((x: any) => x.id === c.id), c.id); if (c.faction) assert.ok(FACTIONS.includes(c.faction));
    if (c.you) assert.ok(!s.fx.some((f: any) => f[1] === "M"));
  }
});
