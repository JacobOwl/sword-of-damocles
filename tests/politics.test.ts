// The city politics switches (council 2026-12-18, Jacob: "Build all 5"): ties, patrons, houses, the visible
// nemesis and the circle.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startGame, endSeason, act, runBotGame, presetOpts, defense } from "../src/core/index.ts";
import { setStatus, opinion } from "../src/core/ops.ts";
import { politicsSeason, usableTie, housesForYou, POLITICS_IMPL } from "../src/core/politics.ts";
import { feudSurvive } from "../src/core/feud.ts";
import { HOOKS } from "../src/core/hooks.ts";
import { brokenState } from "../scripts/sim-check.ts";

const FIVE = ["ties", "patrons", "marriageHouses", "nemesisShown", "circle"];
const SW = { scenario: "island" as const, switches: FIVE };

test("off by default: no politics state, and the names stay as they were", () => {
  const s = startGame(3, undefined, { scenario: "island", switches: ["contestedBoard"] });
  assert.equal(s.politics, undefined);
  assert.equal(s.people.demarchusBrother.name, "the brother of Demarchus");
});

test("the start: five in the circle, ties with reasons, two patrons, four houses, named men", () => {
  const s = startGame(3, undefined, SW);
  const p = s.politics!;
  assert.deepEqual(p.circle.members.slice(0, 5), ["leptines", "philistus", "heloris", "polyxenus", "theste"].filter((id) => s.people[id].status === "free"));
  assert.ok(p.circle.gone.some((g) => g.id === "hermocratesDaughter"));
  assert.ok(p.ties.some((t) => t.a === "leptines" && t.kind === "blood" && t.strength === "strong"));
  assert.ok(p.ties.some((t) => t.a === "polyxenus" && t.via === "hermocratesDaughter" && t.strength === "weak"), "the marriage to Hermocrates' house died with your wife");
  assert.deepEqual(p.debts.map((d) => d.patron).sort(), ["hipparinus", "philistus"]);
  assert.equal(p.houses.length, 4);
  assert.equal(s.people.demarchusBrother.name, "Megacles, brother of Demarchus");
  assert.ok(s.switches!.includes("contestedBoard") && s.switches!.includes("feud"), "each switch turns on what it needs");
});

test("calling on a strong tie: his voice is yours at the vote, and the tie rests", () => {
  const s = startGame(5, undefined, SW);
  s.board!.standing.leptines = { level: 2, since: 0, low: 0 };
  assert.ok(usableTie(s, "leptines"));
  const r = act(s, "callOnTie", { target: "leptines" });
  assert.ok(r.ok, r.error);
  assert.ok(s.politics!.called.leptines >= s.season);
  assert.ok((s.politics!.ties.find((t) => t.a === "leptines" && t.kind === "blood")!.rest ?? -1) > s.season);
  const parts = HOOKS.voteParts!(s, "dionysius", "assembly");
  assert.ok(parts.some((m: any) => /owes you his voice/.test(m.label)));
  assert.equal(usableTie(s, "leptines"), undefined, "a rested tie cannot be called again yet");
});

test("a granted petition leaves a favour, spent once called", () => {
  const s = startGame(6, undefined, SW);
  HOOKS.granted!(s, { id: "r1", from: "theodorus", kind: "silver", season: s.season });
  const t = usableTie(s, "theodorus");
  assert.equal(t?.kind, "favour");
  s.board!.standing.theodorus = { level: 2, since: 0, low: 0 };
  assert.ok(act(s, "callOnTie", { target: "theodorus" }).ok);
  assert.equal(usableTie(s, "theodorus"), undefined, "the favour is spent");
});

test("a patron unpaid for two years sours into a grudge and a rival; paid, the debt becomes a friendship", () => {
  const s = startGame(7, undefined, SW);
  const d = s.politics!.debts.find((x) => x.patron === "philistus")!;
  s.offices.treasury = s.offices.treasury === "philistus" ? null : s.offices.treasury; // make sure he holds nothing
  d.next = s.season; politicsSeason(s);
  assert.equal(d.step, 1);
  assert.ok(s.log.some((e) => /Philistus reminds you/.test(e.text)));
  d.next = s.season; politicsSeason(s);
  assert.equal(d.end?.how, "soured");
  assert.ok(s.people.philistus.rival, "he is your rival now");
  assert.ok(s.people.philistus.grudges.some((g) => /never repaid/.test(g.reason)));

  const t = startGame(7, undefined, SW);
  t.offices.treasury = "philistus";
  politicsSeason(t);
  assert.equal(t.politics!.debts.find((x) => x.patron === "philistus")!.end?.how, "repaid");
});

test("a house follows its head's kin when he dies; a leaderless house can be claimed by marriage", () => {
  const s = startGame(8, undefined, SW);
  setStatus(s, "polyxenus", "dead", "test");
  politicsSeason(s);
  const h = s.politics!.houses.find((x) => x.id === "houseHermocrates")!;
  assert.equal(h.head, "theste", "Hermocrates' men follow Polyxenus' nearest kin");
  const d = s.politics!.houses.find((x) => x.id === "houseDaphnaeus")!;
  assert.equal(d.head, null);
  s.silver = 5;
  assert.ok(act(s, "claimHouse", { target: "houseDaphnaeus" }).ok);
  assert.equal(d.head, "dionysius");
  assert.ok(housesForYou(s).includes(d));
});

test("a house left without a leader is claimed by a risen man after four seasons", () => {
  const s = startGame(9, undefined, SW);
  const d = s.politics!.houses.find((x) => x.id === "houseDaphnaeus")!;
  d.leaderless = s.season - 4;
  s.board!.standing.theodorus = { level: 3, since: 0, low: 0 };
  politicsSeason(s);
  assert.ok(d.head && d.head !== "dionysius", "someone not bound to you takes them");
});

test("the first survival marks a man; he says what he remembers when he comes back", () => {
  const s = startGame(10, undefined, SW);
  setStatus(s, "nicoteles", "outside", "test");
  feudSurvive(s, "nicoteles", "escaped your guards", "the Hunted");
  assert.ok(s.politics!.marked.nicoteles, "Marked");
  assert.ok(s.log.some((e) => /Nicoteles is Marked/.test(e.text)));
  setStatus(s, "nicoteles", "free", "test");
  const last = s.log.filter((e) => e.actor === "nicoteles" && e.why === "a Marked man remembers");
  assert.equal(last.length, 1);
  assert.match(last[0].text, /Nicoteles/);
});

test("the circle: a member under guard leaves, a strong tie fills the seat, and the ring speaks", () => {
  const s = startGame(11, undefined, SW);
  setStatus(s, "heloris", "held", "test");
  politicsSeason(s);
  const c = s.politics!.circle;
  assert.ok(!c.members.includes("heloris"));
  assert.ok(c.gone.some((g) => g.id === "heloris" && g.why === "held under guard"));
  assert.ok(c.members.includes("thearides"), "your brother takes the empty seat");
  assert.ok(s.politics!.voice?.text);
});

test("a loyal circle adds to your defense; empty seats take from it", () => {
  const s = startGame(12, undefined, SW);
  for (const id of s.politics!.circle.members) s.people[id].opinion = 2;
  assert.ok(defense(s).parts.some((p) => p.label === "a loyal circle around you"));
  s.politics!.circle.members = s.politics!.circle.members.slice(0, 2);
  assert.ok(defense(s).parts.some((p) => p.label === "empty seats at your side"));
  opinion(s, "leptines", 0, "noop");
});

test("bots play the switches for ten seasons with no broken state, in the island game and the city politics preset", () => {
  for (const seed of [1, 2, 3, 4]) {
    const s = runBotGame(seed, { bot: "careful", seasons: 10, ...SW });
    assert.deepEqual(brokenState(s), []);
  }
  const o = presetOpts("cityPolitics");
  for (const seed of [5, 6]) {
    const s = runBotGame(seed, { bot: "patron", seasons: 10, ...o });
    assert.deepEqual(brokenState(s), []);
    assert.ok(s.politics, "the preset turns the switches on");
  }
});

test("every politics action has rules", () => {
  assert.ok(POLITICS_IMPL.callOnTie && POLITICS_IMPL.claimHouse);
});
