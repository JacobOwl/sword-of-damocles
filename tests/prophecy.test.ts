// Switch "prophecy" (thread 55): what the oracle told you.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startGame, runBotGame, act, presetOpts } from "../src/core/index.ts";
import { prophecy, oracleMark, oracleRemind, oracleHeed, oracleVerdict, PROPHECY, isKin } from "../src/core/prophecy.ts";
import { strainTotal } from "../src/core/tyranny.ts";
import { PLAYER } from "../src/core/state.ts";
import { brokenState } from "../scripts/sim-check.ts";
import { rulerBlock } from "../ui/components/ruler.ts";

const P = ["prophecy"];
const seedFor = (saying: string) => [0, 1, 2, 3, 4, 5].find((n) => startGame(n, undefined, { switches: P }).prophecy!.saying === saying)!;

test("off by default: no saying, nothing on the card", () => {
  const s = runBotGame(3, { bot: "careful", seasons: 4 });
  assert.equal(s.prophecy, undefined);
  assert.ok(!rulerBlock(s).includes("oracle"));
});

test("the saying comes from the seed and throws no die", () => {
  const ids = new Set([0, 1, 2].map((n) => startGame(n, undefined, { switches: P }).prophecy!.saying));
  assert.equal(ids.size, PROPHECY.sayings.length);
  for (const seed of [5, 6, 7]) {
    const a = startGame(seed, undefined, { scenario: "island" });
    const b = startGame(seed, undefined, { scenario: "island", switches: P });
    assert.equal(b.rng, a.rng, `seed ${seed}: same dice at the start`);
  }
});

test("traits decide how the oracle is taken: Dionysius is suspicious and cannot put it out of his mind", () => {
  const s = startGame(1, undefined, { switches: P });
  assert.equal(s.prophecy!.believed, true);
  assert.equal(act(s, "scornOracle", {}).ok, false);
  s.people[PLAYER].traits = ["silverTongued"];
  assert.deepEqual(act(s, "scornOracle", {}), { ok: true });
  assert.equal(s.prophecy!.believed, false);
  const t = startGame(2, undefined, { switches: P });
  t.people[PLAYER].traits = ["bold"];
  delete t.prophecy;
  assert.equal(prophecy(t).believed, false, "a bold ruler never took it in");
});

test("believed, defying it weighs on you and heeding it eases you; others react by their traits", () => {
  const s = startGame(seedFor("betters"), undefined, { switches: [...P, "strain"], scenario: "island" });
  const scorner = Object.values(s.people).find((p) => !p.player && p.status === "free")!;
  const fearer = Object.values(s.people).find((p) => !p.player && p.status === "free" && p !== scorner)!;
  scorner.traits = ["bold"]; fearer.traits = ["cautious"];
  const [o1, o2] = [scorner.opinion, fearer.opinion];
  oracleMark(s, "beat:carthage", "Acragas");
  assert.equal(strainTotal(s), PROPHECY.belief.defyStrain);
  assert.equal(scorner.opinion, Math.min(3, o1 + 1));
  assert.equal(fearer.opinion, Math.max(-3, o2 - 1));
  s.season += 1;
  oracleHeed(s, "beat:carthage");
  assert.equal(strainTotal(s), PROPHECY.belief.defyStrain - PROPHECY.belief.heedEase);
  assert.equal(scorner.opinion, Math.min(3, o1 + 1) - 1);
});

test("scorned, defying it costs no strain, but the first open defiance angers the citizens", () => {
  const s = startGame(seedFor("betters"), undefined, { switches: [...P, "strain"], scenario: "island" });
  s.prophecy!.believed = false;
  const m = s.factions.citizens.mood;
  oracleMark(s, "beat:carthage", "Acragas");
  assert.equal(strainTotal(s), 0);
  assert.equal(s.factions.citizens.mood, Math.max(0, m - 1));
});

test("a reminder only for a choice that fits a reading; a friend who was told gives his reading", () => {
  const s = startGame(seedFor("betters"), undefined, { switches: P, scenario: "island" });
  assert.equal(oracleRemind(s, "take:rhegium").length, 0);
  assert.equal(oracleRemind(s, "beat:carthage").length, 1);
  const friend = Object.values(s.people).find((p) => !p.player && p.status === "free" && p.opinion >= 1)!;
  assert.deepEqual(act(s, "tellOracle", { target: friend.id }), { ok: true });
  assert.equal(s.prophecy!.told, friend.id);
  assert.equal(oracleRemind(s, "beat:carthage").length, 2);
  assert.equal(act(s, "tellOracle", { target: friend.id }).ok, false, "only once a game");
});

test("the ending names the reading that came true, by how the rule ended", () => {
  const s = startGame(seedFor("betters"), undefined, { switches: P, scenario: "island" });
  s.over = { reason: "killed", text: "", season: 3 };
  assert.equal(oracleVerdict(s)!.line, PROPHECY.unfulfilled.died);
  oracleMark(s, "beat:carthage", "Acragas");
  assert.match(oracleVerdict(s)!.line, /Carthaginians at Acragas/);
  s.over = { reason: "survived", text: "", season: 39 };
  assert.equal(oracleVerdict(s)!.line, PROPHECY.survivedMarked);
  oracleMark(s, "take:motya", "Motya"); // not a reading of this saying
  assert.equal(s.prophecy!.marks.length, 1);
});

test("putting a kinsman to death fits 'your betters' and 'your own blood'", () => {
  for (const saying of ["betters", "blood"]) {
    const s = startGame(seedFor(saying), undefined, { switches: P });
    const kin = Object.values(s.people).find((p) => !p.player && p.status === "free" && isKin(s, p.id))!;
    kin.status = "held";
    assert.deepEqual(act(s, "execute", { target: kin.id }), { ok: true });
    assert.equal(s.prophecy!.marks.length, 1, saying);
    s.over = { reason: "killed", text: "", season: 2 };
    assert.ok(oracleVerdict(s)!.line.includes(kin.name), saying);
  }
});

test("the card shows the saying, never its meaning", () => {
  const s = startGame(seedFor("betters"), undefined, { switches: P });
  const html = rulerBlock(s);
  assert.ok(html.includes("What the oracle told you"));
  assert.ok(html.includes(prophecy(s) && "conquered your betters"));
  assert.ok(!html.includes("Carthaginians at"));
});

test("Test 6 with the oracle: no broken states, and every ending has a verdict", () => {
  const o = presetOpts("test6");
  for (const bot of ["careful", "tyrant"]) for (const seed of [1, 2, 3, 4, 5]) {
    const s = runBotGame(seed, { bot, ...o, switches: [...(o.switches ?? []), "prophecy"] });
    assert.deepEqual(brokenState(s), [], `${bot} seed ${seed}`);
    if (s.over) assert.ok(oracleVerdict(s), `${bot} seed ${seed}`);
  }
});

// ---------- With beliefs (thread 63's slots) ----------
import { court, offerSaying, sayingDef as courtSaying } from "../src/core/court.ts";
import { beliefId, oracleBlocks, oracleSpares, oracleForbids } from "../src/core/prophecy.ts";
const PB = ["prophecy", "beliefs"];

test("with beliefs: a fearful ruler has the oracle forced into a slot; a bold one is offered it and may let it fade", () => {
  const s = startGame(1, undefined, { switches: PB });
  const id = beliefId(s.prophecy!.saying);
  assert.ok(court(s).sayings.some((h) => h.id === id), "Dionysius is suspicious: it is forced on him");
  assert.equal(s.prophecy!.believed, true);
  assert.equal(act(s, "scornOracle", {}).ok, false, "with beliefs on, scorning is letting go of the belief");
  const t = startGame(2, undefined, { switches: PB });
  t.people[PLAYER].traits = ["bold"];
  delete t.prophecy; delete t.court;
  prophecy(t);
  assert.equal(t.prophecy!.believed, false);
  assert.ok(court(t).offered.some((o) => o.id === beliefId(t.prophecy!.saying)), "offered, not forced");
  assert.equal(act(t, "takeSaying", { target: beliefId(t.prophecy!.saying) }).ok, true, "a bold man may still choose to believe");
  assert.equal(t.prophecy!.believed, true);
});

test("with beliefs: letting the belief go is scorning the oracle", () => {
  const s = startGame(1, undefined, { switches: PB });
  const id = beliefId(s.prophecy!.saying);
  const r = act(s, "dropSaying", { target: id });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(s.prophecy!.believed, false);
});

test("a guest never offers the oracle's saying", () => {
  const s = startGame(4, undefined, { switches: ["beliefs"] });
  for (let i = 0; i < 20; i++) offerSaying(s, undefined, "a guest");
  assert.ok(court(s).offered.length > 0);
  assert.ok(!court(s).offered.some((o) => o.id.startsWith("oracle-")));
});

test("settled: the deed is closed, and the first fatal blow is turned aside while no reading has come true", () => {
  const s = startGame(seedFor("betters"), undefined, { scenario: "island", switches: PB });
  const kin = Object.values(s.people).find((p) => isKin(s, p.id) && p.status === "free")!;
  assert.equal(oracleBlocks(s, "execute", { target: kin.id }), null, "not before it settles");
  court(s).sayings.find((h) => h.id === beliefId("betters"))!.settled = true;
  assert.ok(oracleForbids(s, "beat:carthage"));
  assert.ok(oracleBlocks(s, "execute", { target: kin.id }));
  assert.equal(act(s, "execute", { target: kin.id }).ok, false);
  assert.equal(oracleSpares(s), true);
  assert.equal(oracleSpares(s), false, "once a game");
  const t = startGame(seedFor("betters"), undefined, { scenario: "island", switches: PB });
  court(t).sayings.find((h) => h.id === beliefId("betters"))!.settled = true;
  oracleMark(t, "beat:carthage", "at the river");
  assert.equal(oracleSpares(t), false, "a reading has come true: no protection");
});

test("Test 6 with the oracle and beliefs: no broken states", () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const o = presetOpts("test6");
    const s = runBotGame(seed, { ...o, switches: [...(o.switches ?? []), ...PB], bot: seed % 2 ? "careful" : "tyrant", seasons: 20 } as any);
    assert.deepEqual(brokenState(s), [], `seed ${seed}`);
  }
});

test("the oracle's belief cites its passage, and the card has it", async () => {
  const { readFileSync } = await import("node:fs");
  const d = courtSaying(beliefId("betters"));
  assert.equal(d.source, "Diodorus 15.74.3");
  assert.ok(readFileSync(d.card, "utf8").includes("withdraw in the hour of victory"));
});
