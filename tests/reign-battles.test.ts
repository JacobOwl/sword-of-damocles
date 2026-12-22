import { test } from "node:test";
import assert from "node:assert/strict";
import J from "../reign/data/battles.json" with { type: "json" };
import * as G from "../reign/core/engine.ts";
import { battleMove, fightBot, isFight, startBattle } from "../reign/core/battle.ts";
import { BOTS, play } from "../reign/core/bots.ts";
const D = J as any;

test("every battle scene says whether it is history or invention, and history names its source", () => {
  for (const m of [...D.open, ...D.crisis]) { assert.ok(["history", "invention"].includes(m.kind), m.id); if (m.kind === "history") assert.ok(m.source.length > 10, `${m.id} has no source`); }
});
test("battle text avoids em dashes and gives every sure move and roll its words", () => {
  assert.ok(!/—/.test(JSON.stringify(D)));
  for (const m of [...D.open, ...D.crisis]) for (const o of m.options) { if (o.chain || o.want) continue; assert.ok(o.roll ? o.win.say && o.lose.say : o.say, `${m.id}: ${o.label}`); }
});
const winRate = (war: number, love: number, margin: number) => {
  let won = 0, n = 0;
  for (let i = 1; i <= 250; i++) {
    const s = G.newGame(i, "tyrant", false), id = G.table(s).find((x) => G.skillIn(s, x, "war") === war); if (!id) continue;
    s.men[id].love = love; s.army = 7; s.silver = 6; const b = startBattle(s, { kind: "town", who: id, town: ["leontini", "catana", "gela", "acragas"][i % 4], margin }), r = { rng: i }; s.scenes = [{ kind: "fight", fight: b } as any];
    while (!b.done) battleMove(s, b, fightBot(s, () => G.rnd(r as any))); n++; won += +!!b.won;
  }
  return won / n;
};
test("a battle can be lost, and the commander's skill and heart both matter", () => {
  assert.ok(winRate(5, 3, -1) > winRate(1, 3, -1) + 0.15, "skill"); assert.ok(winRate(3, 5, -1) > winRate(3, -4, -1) + 0.3, "heart"); assert.ok(winRate(3, 3, -3) < 0.5, "long odds");
});
test("a march is fought out only when it is close, and the camp always is", () => { assert.ok(isFight("war", 0) && isFight("war", -3) && !isFight("war", 2) && !isFight("war", -4) && isFight("camp", 5)); });
test("battles replay exactly from the same seed", () => { const bot = BOTS[BOTS.length - 1]; assert.equal(JSON.stringify(play(7, bot)), JSON.stringify(play(7, bot))); });
test("nobody is left dead and at the table, or in a seat", () => { for (let i = 1; i <= 25; i++) { const s = play(i, BOTS[BOTS.length - 1]); for (const id of Object.values(s.posts)) if (id && id !== "you") assert.equal(s.men[id].status, "table"); } });
test("the landing and the camp open in different ways, each can always be answered, and the plague one waits for the plague", () => {
  for (const kind of ["landing", "camp"] as const) {
    const seen = new Set<string>(); for (let i = 1; i <= 80; i++) { const s = G.newGame(i, "tyrant", false); s.ships = 0; s.army = 0; s.silver = 0; const m = startBattle(s, { kind, who: "you", margin: -1 }).moment!; seen.add(m.id); assert.ok(m.choices.some((c) => !c.blocked), m.id); }
    assert.ok(seen.size >= 3, kind); assert.ok(!seen.has("sickcamp"));
  }
});
