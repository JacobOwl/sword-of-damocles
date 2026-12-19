// The conquest switches (thread 54, docs/council/2026-12-18-conquest.md): the fate of a taken town, newcomers in
// Syracuse, land as pay, the map that keeps the score, Theodorus' charge, bread under siege, the city seized.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startGame, endSeason, runBotGame } from "../src/core/index.ts";
import { perform } from "../src/core/actions.ts";
import { presetOpts } from "../src/core/presets.ts";
import { city, muster, takeCity, yourArmy } from "../src/core/island.ts";
import { pendingChoice } from "../src/core/crises.ts";
import { conquest, fatePending, townMarks, uprooted, greekEmptied, chargeList } from "../src/core/conquest.ts";
import { brokenState } from "../scripts/sim-check.ts";
import { PLAYER } from "../src/core/state.ts";
import type { GameState } from "../src/core/index.ts";

const game = (seed = 3) => { const o = presetOpts("conquestTest"); return startGame(seed, o.tuning, o); };
// Your army takes a town: put it there and let it fall.
function take(s: GameState, id: string, how: "stormed" | "surrendered" = "stormed") {
  if (!yourArmy(s)) muster(s, false);
  const a = yourArmy(s)!;
  a.at = id;
  city(s, id).side = "free";
  takeCity(s, a, how);
  return fatePending(s);
}

test("the conquest preset turns on all seven switches, and bot games end clean with every fate answered", () => {
  const o = presetOpts("conquestTest");
  for (const id of ["townFates", "newcomers", "payInLand", "scarredMap", "theodorusMirror", "cityBread", "citySeized"]) assert.ok(o.switches!.includes(id), id);
  for (const bot of ["careful", "tyrant"]) for (const seed of [1, 2, 3, 4]) {
    const s = runBotGame(seed, { bot, tuning: o.tuning, scenario: o.scenario, switches: o.switches, preset: o.preset });
    assert.deepEqual(brokenState(s), [], `${bot} seed ${seed}`);
    assert.ok(!fatePending(s), "no fate is left unanswered");
  }
});

test("a taken town waits for its fate; unanswered, it follows the army's order (spare, or a sack means a sale)", () => {
  const s = game();
  const sc = take(s, "messana");
  assert.ok(sc && pendingChoice(s), "the fate card is open");
  assert.equal(city(s, "messana").men > 0, true, "nothing happens before you answer");
  endSeason(s);
  assert.equal(conquest(s).record[0].fate, "spare");
  const s2 = game();
  take(s2, "messana");
  yourArmy(s2)!.onTake = "sack";
  (fatePending(s2) as any).onTake = "sack";
  endSeason(s2);
  assert.equal(conquest(s2).record[0].fate, "sell");
  assert.ok(conquest(s2).towns.messana.emptied);
});

test("bringing a town to Syracuse makes a group outside the walls that eats, gives men, and walks out unless settled", () => {
  const s = game(5);
  const sc = take(s, "messana")!;
  perform(s, "townFate", { target: "bring", second: sc.id });
  assert.equal(uprooted(s).length, 1);
  assert.match(uprooted(s)[0].name, /Messana/);
  assert.ok(townMarks(s, "messana").some((m) => /moved to Syracuse/.test(m)));
  const g = uprooted(s)[0];
  for (let i = 0; i < 8 && uprooted(s).length && !s.over; i++) endSeason(s);
  assert.ok(s.over || !conquest(s).groups.includes(g) || g.state !== "uprooted", "an unsettled group does not wait forever");
  const s2 = game(5);
  const sc2 = take(s2, "messana")!;
  perform(s2, "townFate", { target: "bring", second: sc2.id });
  s2.slots = 3;
  assert.ok(perform(s2, "settleNewcomers", { target: uprooted(s2)[0].id, second: "citizens" }).ok);
  assert.equal(uprooted(s2).length, 0);
  assert.equal(conquest(s2).groups[0].state, "citizens");
});

test("a broken promise: a town that surrendered on your word and is sold is remembered, and terms come harder", () => {
  const s = game(6);
  const sc = take(s, "messana", "surrendered")!;
  perform(s, "townFate", { target: "sell", second: sc.id });
  assert.equal(s.counters.brokenFaith, 1);
  assert.ok(conquest(s).record[0].broken);
  assert.ok(chargeList(s)[0].includes("on your word"));
});

test("paying the mercenaries in land clears their pay and costs a point of the guard", () => {
  const s = game(7);
  const sc = take(s, "messana")!;
  perform(s, "townFate", { target: "bring", second: sc.id });
  s.guard.owed = 4; s.guard.arrearsSeasons = 2;
  const before = s.guard.strength;
  s.slots = 3;
  perform(s, "settleMercs", { target: "messana" });
  assert.equal(s.guard.owed, 0);
  assert.equal(s.guard.strength, before - 1);
  assert.equal(conquest(s).towns.messana.settlers, "mercenaries");
});

test("three Greek towns emptied turn the island, and Theodorus reads your own list in the assembly", () => {
  const s = game(8);
  for (const id of ["messana", "gela", "acragas"]) { const sc = take(s, id)!; perform(s, "townFate", { target: id === "gela" ? "sellRaze" : "sell", second: sc.id }); }
  assert.ok(greekEmptied(s) >= 3);
  assert.ok(conquest(s).turned !== undefined);
  assert.ok(townMarks(s, "gela").some((m) => /ruin/.test(m)));
  endSeason(s);
  const speech = s.island && (s.island as any).scenes.find((x: any) => x.title === "The charge in the assembly");
  assert.ok(speech, "the speech is made");
  assert.ok(speech.beats.some((b: string) => /Gela/.test(b) && /Messana/.test(b)));
});

test("every fate can be chosen and played on without a broken state", () => {
  for (const fate of ["spare", "bring", "bringRaze", "sell", "sellRaze", "ransom", "give", "mercs"]) {
    const s = game(9);
    const sc = take(s, "messana")!;
    perform(s, "townFate", { target: fate, second: sc.id });
    for (let i = 0; i < 6 && !s.over; i++) endSeason(s);
    assert.deepEqual(brokenState(s), [], fate);
  }
  const o = presetOpts("conquestTest");
  const s = runBotGame(11, { bot: "tyrant", tuning: o.tuning, scenario: o.scenario, switches: o.switches, preset: o.preset });
  assert.deepEqual(brokenState(s), []);
});

test("the city seized: a season's warning first, then the gates shut; riding back ends in a verdict or a fall", () => {
  const s = game(12);
  muster(s, true);
  const a = yourArmy(s)!;
  a.at = "acragas"; a.commander = PLAYER; a.guard = s.guard.strength;
  const hold = () => { const y = yourArmy(s); if (y) { y.at = "acragas"; y.commander = PLAYER; y.guard = s.guard.strength; } s.factions.rich.mood = 0; };
  hold();
  endSeason(s); hold();
  assert.ok(s.log.some((e) => /talk of riding home without you/.test(e.text)) || !yourArmy(s), "the warning comes first");
  endSeason(s); hold();
  const sc = (s.island as any).scenes.find((x: any) => x.title === "Syracuse shut against you");
  assert.ok(sc, "the gates are shut against you");
  assert.equal(s.flags.householdHarmed, s.season);
  perform(s, "seizeChoice", { target: "bargain", second: sc.id });
  assert.ok(!s.over);
  assert.equal(s.counters.seize_bargain, 1);
});

test("bread under siege: while Carthage besieges Syracuse, a choice of who goes short", () => {
  const s = game(13);
  const ca = { id: "carthageTest", side: "carthage", at: "syracuse", men: 8, food: 4, commander: "himilcon", guard: 0, guardStart: 0, since: s.season, moved: s.season, siegeSince: s.season - 1, siege: "syracuse", onTake: "sack" } as any;
  s.island!.armies.push(ca);
  endSeason(s);
  const sc = (s.island as any).scenes.find((x: any) => x.title === "Bread in the besieged city" && x.open);
  assert.ok(sc, "the choice is open");
  const g = s.grain;
  perform(s, "hungerChoice", { target: "rich", second: sc.id });
  assert.equal(s.grain, g + 1);
});
