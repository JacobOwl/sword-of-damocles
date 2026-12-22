// What the page says out loud: the forecast, who is held, and the first year that starts small.
import test from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import * as C from "../reign/core/clear.ts";
import { BARKS, VOWS } from "../reign/core/data.ts";
import { agenda } from "../reign/ui/agenda.ts";
import { YOU } from "../reign/core/data.ts";
import type { State } from "../reign/core/types.ts";

const settle = (s: State) => { for (let i = 0; i < 60 && s.phase === "scene" && !s.over; i++) s.scenes[0].result !== undefined ? G.next(s) : G.choose(s, Math.max(0, s.scenes[0].options.findIndex((o) => !G.optionBlocked(s, o)))); return s; };
const first = (seed: number, staged = false) => settle(G.newGame(seed, "learn", false, staged));

test("the forecast is what the season then does, when nothing else happens", () => {
  let same = 0, all = 0;
  for (let i = 1; i <= 40; i++) { const s = first(i), f = C.forecast(s), was = s.walls + s.ships + s.army, want = was + f.walls.n + f.ships.n + f.army.n; G.endSeason(s); if (s.over || s.steps.some((x) => x.kind === "slack")) continue; all++; if (s.walls + s.ships + s.army === want) same++; }
  assert.ok(all > 20 && same / all > 0.9, `${same} of ${all}`);
});
test("a man is held only if the worst he could feel is outweighed", () => {
  const s = first(3), id = G.table(s)[0], m = s.men[id]; s.dread = 0; m.traits = []; m.liar = false; m.wantKnown = false; m.love = -4; assert.equal(C.risk(s, id).k, "would");
  m.oath = true; m.bound = true; m.owes = 3; assert.equal(C.risk(s, id).k, "held");
  s.dread = 5; m.oath = m.bound = false; m.owes = 0; assert.equal(C.risk(s, id).k, "could");
});
test("a first reign opens small and is whole by its second year", () => {
  const s = first(5, true); assert.deepEqual(C.openPosts(s).map((p) => p.id).sort(), ["army", "bread", "door", "treasury"]);
  assert.equal(G.preview(s, G.table(s)[0], "post:walls").ok, false); assert.equal(G.decreeInfo(s, { kind: "kill", who: G.table(s)[0] }).ok, false);
  for (let t = 0; t < 5 && !s.over; t++) { assert.ok(s.t >= 2 || !s.plot); G.endSeason(s); settle(s); }
  assert.ok(s.over || (C.openPosts(s).length === 7 && !C.shut(s, "plans")));
});
test("no other reign holds anything back", () => { const s = first(5); assert.equal(C.openPosts(s).length, 7); assert.equal(C.news(s).length, 0); });
test("the season's list never says nothing, and ticks off a job once somebody can do it", () => {
  for (let i = 1; i < 30; i++) { const s = first(i), xs = agenda(s); assert.ok(xs.length >= 3); for (const x of xs) assert.doesNotMatch(`${x.what} ${x.why}`, /undefined|NaN|\{|  /);
    const m = s.matters[0], sp = `matter:${m.uid}`, id = [YOU, ...G.table(s)].find((q) => G.preview(s, q, sp).result === "sure"); if (id) { G.place(s, id, sp); assert.ok(agenda(s).find((x) => x.do === `spot|${sp}`)!.done); } }
});

test("the report shows where the silver went, not only where it came from", () => {
  const s = G.newGame(5, "learn", false, true); s.scenes = []; s.phase = "plan"; s.silver = 12;
  G.endSeason(s);
  const row = s.steps.find((x) => x.title === G.DUES); assert.ok(row, "there is a line for dues and pay");
  const told = s.steps.flatMap((x) => x.delta ?? []).map((d) => /^Silver ([+−])(\d+)$/.exec(d)).filter(Boolean).reduce((a, m) => a + (m![1] === "+" ? 1 : -1) * +m![2], 0);
  assert.equal(told, s.silver - s.flags.before.silver);
});

test("a living plot is always the first thing on the list, and never ticked off", () => {
  const s = G.newGame(5, "learn", false, true); s.scenes = []; s.phase = "plan"; const a = G.table(s)[0];
  for (const guard of [1, 15]) { s.guard = guard; s.plot = { members: [a], silver: 0, born: 0, clues: [], reported: 0, known: [] }; const first = agenda(s)[0]; assert.match(first.what, /\?$/); assert.ok(!first.done); assert.equal(first.tone, guard === 1 ? "bad" : "now"); }
});
test("what was between you is recalled, and only what happened", () => {
  const s = G.newGame(5, "learn", false, true), a = G.table(s).find((x) => !G.postOf(s, x))!; assert.deepEqual(G.between(s, a), []);
  s.flags.vows = { [a]: { t: 0, text: VOWS[0] } }; s.t = 3; s.men[a].oath = true; s.posts.door = a; s.men[a].tenure = 3;
  const x = G.between(s, a).join(" "); assert.ok(x.includes(VOWS[0])); assert.match(x, /great oath/); assert.match(x, /your door, 3 seasons before/);
});
test("every promise is a line somebody can say", () => { const all = BARKS.flatMap((b) => b.say); for (const v of VOWS) assert.ok(all.includes(v), v); });

test("a town taken twice has another scene the second time, and an ally is never the year's goal", () => {
  const take = (before: string[]) => { const s = first(5); s.flags.held = before; s.scenes = []; G.won(s, YOU, "gela", 0, () => {}); return s.scenes.find((x) => x.kind === "fate")!; };
  const a = take([]), b = take(["gela"]); assert.notEqual(a.text, b.text); assert.notEqual(a.options[0].after, b.options[0].after);
  for (let seed = 1; seed <= 20; seed++) { const s = G.newGame(seed, "learn", false); s.t = 4; for (const id in s.towns) if (id !== "syracuse") s.towns[id].holder = "ally"; const g = (G as any).goalScene(s); assert.ok(!s.flags.goalOpts.some((x: any) => x.id === "town"), g.title); }
});
