// The cost of tyranny, build 1 (thread 52): switches "twoBonds", "strain", "scars".
import { test } from "node:test";
import assert from "node:assert/strict";
import { PLAYER, defense, plotStrength } from "../src/core/state.ts";
import { startGame, replay, runBotGame, act, endSeason, presetOpts } from "../src/core/index.ts";
import { ruler, addStrain, gainScar, strainTotal, tyrannySeasonEnd, TYRANNY } from "../src/core/tyranny.ts";
import { traitMods, validate } from "../src/core/actions.ts";
import { brokenState } from "../scripts/sim-check.ts";
import { rulerBlock } from "../ui/components/ruler.ts";

const ALL3 = ["twoBonds", "strain", "scars"];
const target = (s: ReturnType<typeof startGame>, f: (id: string) => boolean) => Object.values(s.people).find((p) => !p.player && p.status === "free" && f(p.id))!.id;

test("off by default: no ruler state, and the Yourself card is empty", () => {
  const s = runBotGame(3, { bot: "careful", seasons: 6 });
  assert.equal(s.ruler, undefined);
  assert.equal(rulerBlock(s), "");
});

test("harsh acts add links of fear that never come off; kindly acts add goodwill; the title follows", () => {
  const s = startGame(11, undefined, { switches: ["twoBonds"] });
  const r = ruler(s);
  assert.deepEqual([r.adamant, r.goodwill, r.title], [TYRANNY.bonds.start.adamant, TYRANNY.bonds.start.goodwill, "between"]);
  s.silver = 20;
  act(s, "hire", {});
  act(s, "disarm", {});
  assert.equal(r.adamant, 5); assert.equal(r.goodwill, 1);
  assert.equal(r.title, "tyrant");
  assert.ok(s.log.some((e) => e.text.includes("speaks of you as a tyrant")));
  // Fear defends you, and breeds hatred in every plot.
  assert.ok(defense(s).parts.some((p) => p.label === "fear of you" && p.value === 1));
  s.plots.push({ id: "p1", leader: target(s, () => true), members: [target(s, () => true)], backers: [], stage: 1, stageSince: 0, namedSince: -1, bonus: 0, known: [], started: 0, guardBacking: false });
  assert.ok(plotStrength(s, s.plots[0]).parts.some((p) => p.label === "hatred of your harsh rule"));
});

test("goodwill fades in a year without kindness; fear does not", () => {
  const s = startGame(12, undefined, { switches: ["twoBonds"] });
  const r = ruler(s);
  s.season = 3; // summer
  tyrannySeasonEnd(s);
  assert.equal(r.goodwill, TYRANNY.bonds.start.goodwill - 1);
  assert.equal(r.adamant, TYRANNY.bonds.start.adamant);
});

test("renouncing the harsh road needs a war; after it, a harsh act breaks the vow", () => {
  const s = startGame(13, undefined, { switches: ALL3 });
  assert.match(validate(s, "turnKingly", {})!, /war/);
  s.flags.invaded = 0;
  act(s, "turnKingly", {});
  const r = ruler(s);
  assert.equal(r.turned, s.season);
  const a = r.adamant, gw = r.goodwill;
  s.silver = 20;
  act(s, "hire", {});
  assert.equal(r.adamant, a, "no new links of fear after the vow");
  assert.equal(r.goodwill, gw - 2);
  assert.ok(strainTotal(s) >= 2, "a broken vow weighs on you");
  assert.match(validate(s, "turnKingly", {})!, /already/);
});

test("strain lands where you carry it, and the worst is always warned a season ahead", () => {
  const s = startGame(14, undefined, { switches: ALL3 });
  const slots = s.slots;
  act(s, "carryStrain", { second: "house" });
  assert.equal(s.slots, slots, "where you carry it costs no action");
  addStrain(s, 12, "a test");
  assert.equal(ruler(s).strain.house, 12);
  tyrannySeasonEnd(s);
  assert.ok(s.log.some((e) => e.kind === "warning" && e.text.includes("the worst can happen")));
  assert.equal(s.counters.fallout_severe ?? 0, 0, "never severe in the season of the warning");
});

test("a scar is a trait on your rolls; His own prisoner will not leave the Island", () => {
  const s = startGame(15, undefined, { switches: ALL3 });
  gainScar(s, "trustsNoMan", "a test");
  assert.ok(s.people[PLAYER].traits.includes("trustsNoMan"));
  assert.ok(traitMods(s, PLAYER, undefined, "petition").some((m) => m.label.includes("Trusts no man of sense") && m.value === -1));
  assert.doesNotMatch(validate(s, "march", {}) ?? "", /Island/);
  gainScar(s, "ownPrisoner", "a test");
  assert.match(validate(s, "march", {})!, /will not leave the Island/);
  assert.ok(defense(s).parts.some((p) => p.label === "his own prisoner" && p.value === 2));
});

test("with all three on, bot games are whole, and replay exactly", () => {
  for (const bot of ["simple", "careful", "tyrant"]) for (let seed = 1; seed <= 8; seed++) {
    const s = runBotGame(seed, { bot, tuning: "reapWhatYouSow", switches: ALL3, scenario: "island" });
    assert.deepEqual(brokenState(s), [], `${bot} seed ${seed}`);
  }
  const s = startGame(21, undefined, { switches: ALL3 });
  s.silver = 20; act(s, "hire", {}); endSeason(s); act(s, "carryStrain", { second: "body" }); endSeason(s);
  const r = replay(21, s.inputs, undefined, { switches: ALL3 });
  assert.deepEqual(r.ruler, s.ruler);
  assert.equal(r.log.length, s.log.length);
});

test("the preset plays twenty seasons and the Yourself card shows the ruler", () => {
  const o = presetOpts("costOfTyranny");
  const s = runBotGame(4, { bot: "careful", ...o });
  assert.deepEqual(brokenState(s), []);
  const html = rulerBlock(s);
  assert.match(html, /Yourself/);
  assert.match(html, /Rule by fear/);
  assert.match(html, /Strain/);
});
