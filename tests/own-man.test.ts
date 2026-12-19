// Switch "ownMan" (thread 55, Spec 2): a man you give a command grows into his own man.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startGame, runBotGame, presetOpts } from "../src/core/index.ts";
import { PLAYER } from "../src/core/state.ts";
import { setOffice } from "../src/core/ops.ts";
import { HOOKS } from "../src/core/hooks.ts";
import { OWN, ownStanding, ownWord, changeStanding, ownManSeasonEnd, commanders } from "../src/core/own-man.ts";
import { EVENTS, forceEvent, eventsState } from "../src/core/events.ts";
import { brokenState } from "../scripts/sim-check.ts";

const SW = ["ownMan"];

test("off by default: no standing, no events", () => {
  const s = startGame(1, undefined, { scenario: "island" });
  assert.equal(ownStanding(s, "leptines"), 0);
  assert.equal(forceEvent(s, "ownPeace"), false);
});

test("four words; Leptines starts trusted", () => {
  const s = startGame(1, undefined, { scenario: "island", switches: SW });
  assert.equal(ownWord(s, "leptines"), "trusted");
  changeStanding(s, "leptines", 5, "test");
  assert.equal(ownWord(s, "leptines"), "a power in the city");
});

test("a year in command raises it; a battle won or lost in command moves it", () => {
  const s = startGame(2, undefined, { scenario: "island", switches: SW });
  setOffice(s, "fleet", "leptines", "test");
  assert.ok(commanders(s).includes("leptines"));
  for (let i = 0; i < 4; i++) ownManSeasonEnd(s);
  assert.equal(ownStanding(s, "leptines"), 2);
  const army = { side: "syracuse", commander: "leptines" } as any;
  HOOKS.ownManBattle(s, army, true, "Catana");
  assert.equal(ownStanding(s, "leptines"), 3);
  HOOKS.ownManBattle(s, army, false, "Catana");
  assert.equal(ownStanding(s, "leptines"), 2);
});

test("his own man adds 1 to the battles he leads", () => {
  const s = startGame(3, undefined, { scenario: "island", switches: SW });
  const army = { side: "syracuse", commander: "leptines" } as any;
  assert.deepEqual(HOOKS.ownManMods(s, army), []);
  changeStanding(s, "leptines", 1, "test");
  assert.equal(HOOKS.ownManMods(s, army)[0].value, 1);
});

test("taking his command away costs, and from a power in the city it can start a plot", () => {
  const s = startGame(4, undefined, { scenario: "island", switches: SW });
  setOffice(s, "fleet", "leptines", "test");
  changeStanding(s, "leptines", 2, "test");
  const op = s.people.leptines.opinion;
  setOffice(s, "fleet", PLAYER, "you took it back");
  assert.equal(s.people.leptines.opinion, Math.max(-3, op - 2));
  assert.equal(ownStanding(s, "leptines"), 2);
  assert.ok(s.plots.some((p) => p.members.includes("leptines") || p.leader === "leptines"), "a power in the city plots");
});

test("his own deals: the events name their passages and fire only for a man of standing", () => {
  for (const id of ["ownPeace", "ownWedding", "ownCheer"]) assert.ok(EVENTS.some((e) => e.id === id), id);
  const s = startGame(5, undefined, { scenario: "island", switches: SW });
  assert.equal(forceEvent(s, "ownWedding"), false, "Leptines is only trusted: not yet his own man");
  const t = startGame(5, undefined, { scenario: "island", switches: SW });
  changeStanding(t, "leptines", 1, "test");
  assert.equal(forceEvent(t, "ownWedding"), true);
  assert.equal(eventsState(t).open.at(-1)!.roles.captain, "leptines");
  assert.ok(OWN.events.filter((e: any) => e.kind === "history").every((e: any) => e.source && e.card));
});

test("Test 6 with own men: no broken states", () => {
  const o = presetOpts("test6");
  for (const bot of ["careful", "tyrant"]) for (const seed of [1, 2, 3]) {
    const s = runBotGame(seed, { bot, ...o, switches: [...(o.switches ?? []), ...SW] } as any);
    assert.deepEqual(brokenState(s), [], `${bot} seed ${seed}`);
  }
});
