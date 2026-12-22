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
