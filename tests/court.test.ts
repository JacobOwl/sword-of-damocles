// Thread 63: switches "yourTable", "beliefs", "wiseGuests", "freedmen" (docs/council/2026-12-19-tables-freedmen-philosophers.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { defense, plotStrength, seasonIndex } from "../src/core/state.ts";
import { startGame, replay, runBotGame, act, endSeason, presetOpts, openEvents, chooseEvent } from "../src/core/index.ts";
import { court, COURT, offerSaying, courtSeasonEnd, setTable } from "../src/core/court.ts";
import { ruler, strainTotal, addStrain } from "../src/core/tyranny.ts";
import { conquest, freeSlaves, sendBack, chargeList } from "../src/core/conquest.ts";
import { fireNow } from "../src/core/events.ts";
import { validate } from "../src/core/actions.ts";
import { brokenState } from "../scripts/sim-check.ts";
import { rulerBlock } from "../ui/components/ruler.ts";

const ALL = ["yourTable", "beliefs", "wiseGuests", "freedmen", "yourNature", "twoBonds", "strain", "scars"];
const plot = (s: ReturnType<typeof startGame>) => {
  const ids = Object.values(s.people).filter((p) => !p.player && p.status === "free").map((p) => p.id);
  s.plots.push({ id: "p1", leader: ids[0], members: [ids[0]], backers: [], stage: 1, stageSince: 0, namedSince: -1, bonus: 0, known: [], started: 0, guardBacking: false });
  return s.plots[0];
};

test("off by default: no court state, nothing on the Yourself card", () => {
  const s = runBotGame(3, { bot: "careful", seasons: 6 });
  assert.equal(s.court, undefined);
  assert.ok(!rulerBlock(s).includes("Your table"));
});

test("the table: once a year; plain defends; the Syracusan table on show breeds contempt", () => {
  const s = startGame(21, undefined, { switches: ALL });
  assert.equal(court(s).table, "plain");
  assert.ok(defense(s).parts.some((p) => p.label.startsWith("a sober ruler")));
  act(s, "setTable", { second: "syracusan" });
  assert.equal(court(s).table, "syracusan");
  assert.match(validate(s, "setTable", { second: "plain" })!, /once a year/);
  const pl = plot(s);
  assert.ok(plotStrength(s, pl).parts.some((p) => p.label.startsWith("contempt for a ruler who feasts")));
  assert.ok(!defense(s).parts.some((p) => p.label.startsWith("a sober ruler")));
  assert.ok(rulerBlock(s).includes("Your table"));
});

test("the Syracusan table eases less each season, softens fear, draws flatterers and costs silver", () => {
  const s = startGame(22, undefined, { switches: ALL });
  setTable(s, "hidden");
  const r = ruler(s);
  r.adamant = 6;
  s.silver = 100;
  const runs: number[] = [];
  for (let i = 0; i < 8; i++) {
    addStrain(s, 3, "test");
    const before = strainTotal(s);
    courtSeasonEnd(s);
    runs.push(before - strainTotal(s));
  }
  assert.deepEqual(runs.slice(0, 4), [1, 1, 1, 1], "eases one strain a season at first");
  assert.equal(runs[5], 0, "then pleases you no more");
  assert.equal(r.adamant, 4, "softened twice in eight seasons (Plutarch, Dion 7)");
  assert.ok(court(s).flatterers.length >= 1);
  assert.equal(s.silver, 100 - 8 * 3);
});

test("beliefs: offered, taken into a slot, settle after their seasons, then change a rule", () => {
  const s = startGame(23, undefined, { switches: ALL });
  assert.ok(validate(s, "takeSaying", { target: "prizes" }), "nothing to take before a saying is offered");
  offerSaying(s, "prizes", "a test");
  act(s, "takeSaying", { target: "prizes" });
  assert.equal(court(s).sayings[0].settled, false);
  for (let i = 0; i < 3; i++) { courtSeasonEnd(s); s.season += 1; }
  assert.equal(court(s).sayings[0].settled, true);
  const r = ruler(s);
  const gw = r.goodwill;
  const victim = Object.values(s.people).find((p) => !p.player && p.status === "free" && p.faction === "rich")!;
  s.slots = 3;
  act(s, "seize", { target: victim.id });
  assert.equal(r.goodwill, gw, "a harsh act done by your officers costs no goodwill");
});

test("beliefs: three slots; letting one go costs strain", () => {
  const s = startGame(24, undefined, { switches: ALL });
  for (const id of ["mastery", "greatestState", "purge"]) { offerSaying(s, id, "a test"); act(s, "takeSaying", { target: id }); }
  offerSaying(s, "justBlessed", "a test");
  assert.match(validate(s, "takeSaying", { target: "justBlessed" })!, /full/);
  const st = strainTotal(s);
  act(s, "dropSaying", { target: "mastery" });
  assert.equal(strainTotal(s), st + 1);
  assert.deepEqual(validate(s, "takeSaying", { target: "justBlessed" }), null);
});

test("wise guests: Plato comes only near his real visit; a guest sent to the quarries is remembered", () => {
  const P = COURT.guests.list.find((g: any) => g.id === "plato");
  assert.ok(seasonIndex(P.from) >= seasonIndex("autumn-390") && seasonIndex(P.until) <= seasonIndex("summer-386"));
  let came = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const s = runBotGame(seed, { ...presetOpts("tablesAndSages"), bot: "careful" } as any);
    if (s.court?.guestsSeen.includes("plato")) assert.fail(`seed ${seed}: Plato came in ${s.season}, outside 390-386`);
    came += s.court?.guestsSeen.length ? 1 : 0;
  }
  assert.ok(came > 0, "some guest comes in forty games");
  const s = startGame(25, undefined, { switches: ALL });
  court(s).guest = { id: "philoxenus", since: s.season, until: s.season + 3, spoke: 0 };
  const a = ruler(s).adamant;
  act(s, "sendGuest", { second: "quarries" });
  assert.equal(court(s).guest, undefined);
  assert.equal(ruler(s).adamant, a + 1);
  assert.ok(ruler(s).ledger!.some((l) => l.text.includes("quarries")));
});

test("freedmen: grateful and defending; sent back, they remember; the households of the banished bind them for good", () => {
  const s = startGame(26, presetOpts("tablesAndSages").tuning, { ...presetOpts("tablesAndSages") } as any);
  conquest(s).slaves = 1;
  freeSlaves(s);
  assert.equal(court(s).freed, "grateful");
  assert.ok(defense(s).parts.some((p) => p.label.startsWith("the freed men")));
  // The households: a rich man in exile, and the rare scene.
  const rich = Object.values(s.people).find((p) => !p.player && p.status === "free" && p.faction === "rich")!;
  rich.status = "outside";
  assert.ok(fireNow(s, "courtHouseholds", { banished: rich.id }));
  const m = openEvents(s).find((o) => o.def.id === "courtHouseholds")!;
  assert.equal(chooseEvent(s, m.inst.uid, "households").ok, true);
  assert.equal(court(s).freed, "bound");
  assert.ok(chargeList(s).some((c) => c.includes("wives of the banished")));
  assert.ok(rich.grudges.length > 0);
  // Sent back: betrayed, and every plot is stronger for a while.
  s.island!.war = false;
  sendBack(s);
  assert.equal(court(s).freed, "betrayed");
  assert.ok(plotStrength(s, plot(s)).parts.some((p) => p.label === "the freed men you sent back"));
});

test("the new events and sayings name their passages, and the card has them", () => {
  const card = readFileSync("docs/research/tables-freedmen-philosophers.md", "utf8");
  for (const e of COURT.events.filter((x: any) => x.kind === "history")) assert.ok(e.source, `${e.id}: no source`);
  for (const x of COURT.beliefs.sayings.filter((y: any) => !y.private)) assert.ok(card.includes(x.quote.slice(0, 30)), `${x.id}: quote not on the card`);
});

test("100 bot games with the new preset: no crash, no broken state, and the run replays", () => {
  const o = presetOpts("tablesAndSages");
  for (let seed = 1; seed <= 100; seed++) {
    const s = runBotGame(seed, { ...o, bot: seed % 2 ? "careful" : "simple" } as any);
    assert.deepEqual(brokenState(s), [], `seed ${seed}`);
    if (seed <= 5 && seed % 2) assert.deepEqual(replay(s.seed, s.inputs, s.tuning, { ...o } as any).log.length, s.log.length);
  }
});

test("CK3-style choices: a trait opens one, a settled belief opens another, and beliefs are named first", () => {
  const off = startGame(27, undefined, { switches: ALL.filter((x) => x !== "yourNature") });
  assert.ok(fireNow(off, "barbersBlade", {}));
  assert.ok(!openEvents(off).find((o) => o.def.id === "barbersBlade")!.choices.some((x) => (x as any).id === "justMan"), "nothing shows with the switch off");
  const s = startGame(27, undefined, { switches: ALL });
  const fl = Object.values(s.people).find((p) => !p.player && p.status === "free" && ["rich", "family", "guard"].includes(p.faction) && p.opinion >= 1 && !["theste", "doris", "aristomache", "leptines", "thearides"].includes(p.id));
  if (fl) {
    assert.ok(fireNow(s, "damoclesBanquet", { flatterer: fl.id }));
    const m = openEvents(s).find((o) => o.def.id === "damoclesBanquet")!;
    const c = m.choices.find((x) => x.id === "whoSent");
    assert.ok(c && c.label.startsWith("[Suspicious]"), "the suspicious ruler sees his own choice");
  }
  assert.ok(fireNow(s, "barbersBlade", {}));
  let b = openEvents(s).find((o) => o.def.id === "barbersBlade")!;
  assert.ok(!b.choices.some((x) => x.id === "justMan"), "hidden before the belief settles");
  assert.equal(chooseEvent(s, b.inst.uid, "justMan").ok, false);
  offerSaying(s, "justBlessed", "a test");
  act(s, "takeSaying", { target: "justBlessed" });
  court(s).sayings[0].settled = true;
  b = openEvents(s).find((o) => o.def.id === "barbersBlade")!;
  const j = b.choices.find((x) => x.id === "justMan")!;
  assert.ok(j.label.startsWith("[The just man's life is blessed]"));
});

test("the beliefs API for other modules: register, force into a slot, hear when it settles; nature speeds or slows it", async () => {
  const { registerSayings, forceBelief, onBelief, settledBelief, settleFor } = await import("../src/core/court.ts");
  registerSayings([{ id: "testOracle", kind: "invention", name: "The oracle's word", quote: "a test", source: "a test", settle: 2, problem: "p", solution: "x" }]);
  const heard: string[] = [];
  onBelief((_s, id, what) => heard.push(`${id}:${what}`));
  const s = startGame(28, undefined, { switches: ALL });
  assert.equal(forceBelief(s, "testOracle", "the oracle's word takes hold"), true);
  for (let i = 0; i < 2; i++) { courtSeasonEnd(s); s.season += 1; }
  assert.ok(settledBelief(s, "testOracle"));
  assert.deepEqual(heard.filter((h) => h.startsWith("testOracle")), ["testOracle:taken", "testOracle:settled"]);
  // The starting ruler is suspicious: trusting no man of sense comes a season sooner, the friendship a season later.
  assert.equal(settleFor(s, COURT.beliefs.sayings.find((x: any) => x.id === "menOfSense")), 1);
  assert.equal(settleFor(s, COURT.beliefs.sayings.find((x: any) => x.id === "friendSaying")), 4);
});

test("the second batch of beliefs: each settles and runs a year; some change the run as written", async () => {
  const { forceBelief, settledBelief } = await import("../src/core/court.ts");
  const batch = ["mightIsRight", "strongerHaveMore", "equality", "bestCounsel", "oneBest", "empireTyranny", "sicilians", "enrichFriends", "persuasion", "archytas", "knowThyself", "nothingInExcess", "goddesses", "noWayDown"];
  for (const id of batch) {
    const s = startGame(40, undefined, { switches: ALL });
    assert.equal(forceBelief(s, id, "a test"), true, id);
    for (let i = 0; i < 8; i++) { courtSeasonEnd(s); s.season += 1; }
    assert.ok(settledBelief(s, id), `${id} settles within two years`);
    assert.deepEqual(brokenState(s), [], id);
    const d = COURT.beliefs.sayings.find((x: any) => x.id === id);
    assert.ok(d.icon && d.quote && d.source && d.comes && d.from, `${id}: icon, quote, source and when it comes`);
  }
  // Thrasymachus: striking weighs nothing.
  const s = startGame(41, undefined, { switches: ALL });
  forceBelief(s, "mightIsRight", "a test"); court(s).sayings[0].settled = true;
  const before = strainTotal(s);
  const victim = Object.values(s.people).find((p) => !p.player && p.status === "free" && p.faction === "rich" && !s.people[PLAYER_ID(s)].kin.includes(p.id))!;
  act(s, "imprison", { target: victim.id });
  assert.equal(strainTotal(s), before, "no strain from a harsh act");
  // The goddesses: every plot is weaker.
  const g = startGame(42, undefined, { switches: ALL });
  const pl = plot(g);
  const was = plotStrength(g, pl).total;
  forceBelief(g, "goddesses", "a test"); court(g).sayings[0].settled = true;
  assert.equal(plotStrength(g, pl).total, was - 1);
});

test("a saying that fits the moment comes on its own, now and then", () => {
  let offered = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = runBotGame(seed, { ...presetOpts("tablesAndSages"), bot: "careful", seasons: 20 } as any);
    offered += s.counters.sayingsOffered ?? 0;
  }
  assert.ok(offered >= 20, `only ${offered} sayings offered in 20 games`);
});
const PLAYER_ID = (s: any): string => (Object.values(s.people) as any[]).find((p) => p.player).id;
