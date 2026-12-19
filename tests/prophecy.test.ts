// Switch "prophecy" (thread 55): what the oracle told you.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startGame, runBotGame, act, presetOpts } from "../src/core/index.ts";
import { prophecy, oracleMark, oracleRemind, oracleVerdict, PROPHECY, isKin } from "../src/core/prophecy.ts";
import { brokenState } from "../scripts/sim-check.ts";
import { rulerBlock } from "../ui/components/ruler.ts";

const P = ["prophecy"];
const seedFor = (saying: string) => [0, 1, 2, 3, 4, 5].find((n) => startGame(n, undefined, { switches: P }).prophecy!.saying === saying)!;

test("off by default: no saying, nothing on the card", () => {
  const s = runBotGame(3, { bot: "careful", seasons: 4 });
  assert.equal(s.prophecy, undefined);
  assert.ok(!rulerBlock(s).includes("oracle"));
});

test("the saying comes from the seed, throws no die, and the game plays the same", () => {
  const ids = new Set([0, 1, 2].map((n) => startGame(n, undefined, { switches: P }).prophecy!.saying));
  assert.equal(ids.size, PROPHECY.sayings.length);
  for (const seed of [5, 6, 7]) {
    const a = runBotGame(seed, { bot: "careful", tuning: "reapWhatYouSow", scenario: "island" });
    const b = runBotGame(seed, { bot: "careful", tuning: "reapWhatYouSow", scenario: "island", switches: P });
    assert.equal(b.rng, a.rng, `seed ${seed}: same dice`);
    assert.deepEqual(b.over, a.over, `seed ${seed}: same end`);
  }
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
