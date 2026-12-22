// The tricks that used to work every time now have somebody who answers them.
import test from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";

const start = () => { const s = G.newGame(7, "tyrant", false); while (s.phase === "scene") { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, 0); } return s; };
const settle = (s: any) => { for (let n = 0; n < 40 && s.phase === "scene" && !s.over; n++) { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, Math.max(0, s.scenes[0].options.findIndex((o: any) => !G.optionBlocked(s, o)))); } };

test("a kindness can't be called in the season you did it", () => {
  const s = start(), id = G.table(s)[0]; s.silver = 9; s.men[id].owes = 0; assert.ok(G.decree(s, { kind: "honour", who: id })); assert.equal(G.callInfo(s, id, "walk").ok, false);
});
test("the man who began the plot lies when he's called on, and his followers don't", () => {
  const s = start(), [a, b] = G.table(s); s.plot = { members: [a, b], silver: 2, born: 0, clues: [], reported: 5, known: [] } as any; s.men[a].love = -3; s.men[b].love = -1; s.men[a].owes = s.men[b].owes = 1;
  G.callIn(s, a, "walk"); assert.ok(s.plot!.members.includes(a)); assert.ok(!s.plot!.known.includes(a));
  G.callIn(s, b, "walk"); assert.ok(!s.plot!.members.includes(b)); assert.ok(s.plot!.known.includes(a), "he names the man who began it");
});
test("one embassy a season", () => {
  const s = start(), [a, b] = G.table(s); s.people = 10; G.place(s, a, "talk:leontini"); s.towns.leontini.holder = "ally"; s.flags.courted = { town: "leontini", t: s.t };
  G.place(s, b, "talk:catana"); assert.equal(s.plan[a], undefined); assert.equal(s.plan[b], "talk:catana");
});
test("Carthage courts an ally, and an envoy keeps it", () => {
  for (const send of [true, false]) {
    const s = start(), a = G.table(s).sort((x, y) => G.skillIn(s, y, "tongue") - G.skillIn(s, x, "tongue"))[0]; s.t = 4; s.people = 10; s.towns.leontini = { id: "leontini", holder: "ally" }; s.flags.courted = { town: "leontini", t: 4 };
    if (send) { G.setBacking(s, "talk:leontini", 0); G.place(s, a, "talk:leontini"); assert.equal(G.preview(s, a, "talk:leontini").result, "sure"); }
    G.endSeason(s); settle(s); assert.equal(s.towns.leontini.holder, send ? "ally" : "free");
  }
});
test("a city that hates you comes up the hill, and every answer costs something", () => {
  const s = start(); s.t = 4; s.people = 0; s.silver = 0; for (const p of ["bread", "treasury"]) s.posts[p] = null;
  G.endSeason(s); for (let n = 0; n < 40 && s.phase === "scene" && s.scenes[0].id !== "square" && !s.over; n++) { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, 0); }
  const sc = s.scenes[0]; assert.equal(sc?.id, "square"); assert.equal(sc.options.length, 4); assert.ok(sc.options.every((o) => o.fx.some((f) => typeof f.at(-1) === "string" || (f[0] !== "dread" && (f.at(-1) as number) < 0))));
  const who = sc.A!; G.choose(s, 0); assert.notEqual(s.men[who].status, "table");
});

test("an oath binds both sides: harm a sworn man who isn't guilty, and the other oaths go", () => {
  const s = G.newGame(5, "tyrant", false), [a, b, c] = G.table(s); s.plot = null;
  for (const x of [a, b]) s.men[x].oath = true;
  assert.deepEqual(G.oathsAtRisk(s, a), [b]); assert.deepEqual(G.oathsAtRisk(s, c), []);
  G.exile(s, a); assert.equal(s.men[b].oath, false); assert.ok(s.scenes.some((x) => x.title === "You swore it too"));
  const g = G.newGame(5, "tyrant", false), [d, e] = G.table(g); for (const x of [d, e]) g.men[x].oath = true;
  g.plot = { members: [d], silver: 3, born: 0, clues: [], reported: 5, known: [] }; G.exile(g, d); assert.equal(g.men[e].oath, true);
});

test("a plot's strength is an estimate that always holds the truth, unless the spymaster is in it", () => {
  const s = G.newGame(8, "tyrant", false), men = G.table(s);
  for (let t = 0; t < 12; t++) for (const sp of [null, ...men]) {
    s.t = t; s.posts.spies = sp as string; const lead = men.find((x) => x !== sp)!; s.plot = { members: [lead], silver: 3, born: t, clues: [], reported: 8, known: [] };
    const q = G.plotGuess(s); assert.ok(q.lo <= 8 && q.hi >= 8, `${sp} ${q.lo}-${q.hi}`);
    if (sp) { s.plot.members.push(sp as string); assert.ok(G.plotGuess(s).hi < 8); }
  }
});
