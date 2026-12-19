// Switch "nightAssault" (thread 55, Spec 1): a night assault you can lead yourself; a near miss spreads the shame.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startGame, act, runBotGame, presetOpts } from "../src/core/index.ts";
import { PLAYER, defense } from "../src/core/state.ts";
import { city, yourArmy } from "../src/core/island.ts";
import { nightAssault, nightMods, leaders, nightBlame, blamePending } from "../src/core/night.ts";
import { allScenes } from "../src/core/scenes.ts";
import { brokenState } from "../scripts/sim-check.ts";

const SW = ["nightAssault"];
function siege(seed: number, at = "aetna", sw = SW) {
  const s = startGame(seed, undefined, { scenario: "island", switches: sw });
  s.offices.generalship = PLAYER;
  const a = { id: "armyTest", side: "syracuse", at, men: 9, food: 4, commander: PLAYER, guard: 0, guardStart: 0, since: s.season - 1, moved: -1, siegeSince: s.season - 1, siege: at, onTake: "spare" } as any;
  s.island!.armies.push(a);
  return { s, a };
}

test("off by default: no night assault in the menu", () => {
  const s = startGame(1, undefined, { scenario: "island" });
  assert.equal(act(s, "nightAssault", { target: PLAYER }).ok, false);
});

test("you can lead it yourself (+1), and a storm or a strong wall helps", () => {
  const { s } = siege(2);
  assert.equal(leaders(s)[0].value, PLAYER);
  const mine = nightMods(s, { target: PLAYER });
  assert.ok(mine.some((m) => m.label === "you climb first"));
  assert.ok(mine.some((m) => /storm|careless/.test(m.label)), "Aetna's wall is strong");
  const other = leaders(s)[1];
  if (other) assert.ok(!nightMods(s, { target: other.value }).some((m) => m.label === "you climb first"));
});

test("three results: taken, in and thrown out (the shame spreads to towns held by fear), beaten at the foot", () => {
  // Taken.
  let { s } = siege(3);
  nightAssault(s, { target: PLAYER }, true, 6);
  assert.equal(city(s, "aetna").side, "syracuse");
  // In and thrown out: a town held by fear goes free on a failed roll.
  ({ s } = siege(4));
  const c = city(s, "catana"); c.side = "ally"; c.fear = 3; c.lean = -1;
  const men = yourArmy(s)!.men;
  const need = 4, total = nightMods(s, { target: PLAYER }).reduce((t, m) => t + m.value, 0);
  const die = Math.max(1, need - 1 - total); // one short
  nightAssault(s, { target: PLAYER }, false, die);
  const sc = allScenes(s).at(-1)!;
  assert.equal(sc.result, total + die >= need - 2 ? "In, and thrown out" : "Beaten at the foot of the wall");
  if (sc.result === "In, and thrown out") assert.ok(yourArmy(s)!.men <= men - Math.ceil(men / 3));
  // Beaten at the foot: the lines must be dug again.
  ({ s } = siege(5));
  nightAssault(s, { target: PLAYER }, false, -20);
  assert.equal(allScenes(s).at(-1)!.result, "Beaten at the foot of the wall");
  assert.equal(yourArmy(s)!.siegeSince, s.season);
});

test("the shame: over many seeds, a near miss sometimes frees a town held by fear, never one held by goodwill", () => {
  let freed = 0;
  for (let seed = 10; seed < 40; seed++) {
    const { s } = siege(seed);
    const f = city(s, "catana"); f.side = "ally"; f.fear = 3; f.lean = -1;
    const g = city(s, "leontini"); g.side = "ally"; g.fear = 0; g.lean = 2;
    const total = nightMods(s, { target: PLAYER }).reduce((t, m) => t + m.value, 0);
    nightAssault(s, { target: PLAYER }, false, 3 - total); // one short of 4
    if ((f.side as string) === "free") freed++;
    assert.equal(g.side, "ally", `seed ${seed}: goodwill holds`);
  }
  assert.ok(freed > 0 && freed < 30, `freed ${freed} of 30`);
});

test("a captain who fails: you choose to share the blame or blame him; left open, you share it", () => {
  const { s, a } = siege(6);
  const cap = leaders(s)[1]?.value;
  assert.ok(cap, "a captain to lead");
  a.commander = PLAYER;
  const before = s.people[cap].opinion;
  nightAssault(s, { target: cap }, false, -20);
  assert.ok(blamePending(s));
  nightBlame(s, "blame");
  assert.equal(s.people[cap].opinion, Math.max(-3, before - 2));
  assert.equal(blamePending(s), undefined);
});

test("wounded on the wall: the mark lowers your defense for a year and helps the next assault you lead", () => {
  for (let seed = 20; seed < 60; seed++) {
    const { s } = siege(seed);
    const d0 = defense(s).total;
    const total = nightMods(s, { target: PLAYER }).reduce((t, m) => t + m.value, 0);
    nightAssault(s, { target: PLAYER }, false, 3 - total);
    if ((s.island as any).night?.corslet === undefined) continue;
    assert.equal(defense(s).total, d0 - 1);
    assert.ok(nightMods(s, { target: PLAYER }).some((m) => m.label === "your men have seen you climb"));
    return;
  }
  assert.fail("no wound in 40 seeds");
});

test("Test 6 with the night assault: no broken states", () => {
  const o = presetOpts("test6");
  for (const bot of ["careful", "tyrant"]) for (const seed of [1, 2, 3]) {
    const s = runBotGame(seed, { bot, ...o, switches: [...(o.switches ?? []), ...SW] } as any);
    assert.deepEqual(brokenState(s), [], `${bot} seed ${seed}`);
  }
});
