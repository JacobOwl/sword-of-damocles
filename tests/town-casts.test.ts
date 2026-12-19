// Switch "townCasts": Duet's fixed town houses (data/town-casts.json, built by scripts/build-town-casts.mjs) seat in
// the towns on the map, with a face each; off, the census is exactly as before.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { startGame, presetOpts, presetById, townSeats, logDigest, runBotGame } from "../src/core/index.ts";
import { censusProblems } from "../src/core/census.ts";

const casts = JSON.parse(readFileSync("data/town-casts.json", "utf8"));
const heads = Object.values(casts.towns).flatMap((t: any) => t.houses.map((h: any) => h.head.id));

test("every cast head has a small WebP face and every face has a head", () => {
  const files = readdirSync("ui/art/town-faces").filter((f) => f.endsWith(".webp")).map((f) => f.replace(/\.webp$/, ""));
  assert.deepEqual([...files].sort(), [...new Set(heads)].sort());
  for (const f of files) assert.ok(readFileSync(`ui/art/town-faces/${f}.webp`).length < 60_000, f);
  assert.match(casts.note, /invention/);
});

test("Test 6 seats the cast houses on stage in 400 BC, with no census problems", () => {
  const p = presetById("test6")!;
  assert.ok(p.switches!.includes("townCasts"));
  const g = startGame(7, p.tuning, presetOpts("test6"));
  const messana = townSeats(g, "messana").map((x) => x.house);
  assert.deepEqual(messana, ["messana-theodotes", "messana-archagathus", "messana-laomedon"]);
  assert.equal(townSeats(g, "catana")[0].house, "catana-magius"); // Catana's 405 men are gone by 400; the Campanians hold it
  assert.ok(!g.census!.people["catana-arcesilaus"]);
  assert.deepEqual(censusProblems(g.census!, g.season), []);
});

test("in a 405 start the draft's own board is seated, with its leans", () => {
  const g = startGame(3, undefined, { scenario: "island", switches: ["townBoards", "townCasts"] });
  const catana = townSeats(g, "catana");
  assert.deepEqual(catana.map((x) => [x.house, x.lean]), [["catana-arcesilaus", "you"], ["catana-adranodorus", "carthage"], ["catana-timocrates", "town"]]);
});

test("off, the census and the game are untouched", () => {
  const a = startGame(11, undefined, { scenario: "island", switches: ["townBoards"] });
  assert.ok(!Object.keys(a.census!.people).some((id) => heads.includes(id)));
});

test("a Test 6 game with the casts plays to the end replayably", () => {
  const p = presetById("test6")!;
  const g1 = runBotGame(5, { ...presetOpts("test6"), tuning: p.tuning, seasons: 12 });
  const g2 = runBotGame(5, { ...presetOpts("test6"), tuning: p.tuning, seasons: 12 });
  assert.ok(g1.census!.people["messana-laomedon"]);
  assert.equal(logDigest(g1), logDigest(g2));
});
