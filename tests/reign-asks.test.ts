import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import * as C from "../reign/core/clear.ts";
import * as A from "../reign/core/asks.ts";
import * as Gate from "../reign/core/gate.ts";
import { leading } from "../reign/core/engine.ts";
import { attentive } from "../reign/core/bots.ts";
import { fightBot } from "../reign/core/battle.ts";
import { agenda } from "../reign/ui/agenda.ts";
import type { State } from "../reign/core/types.ts";

const start = (seed: number) => { const s = G.newGame(seed, "learn", false, true); s.t = 4; s.plot = null; s.flags.asks = undefined; for (const m of Object.values(s.men)) m.since = 0; return s; };
/** The first thing somebody asks for, waiting for an answer. */
const asked = (seed: number) => { const s = start(seed), sc = A.open(s)!; assert.ok(sc, "somebody asks"); s.scenes = [sc]; s.phase = "scene"; return { s, who: sc.A!, sc }; };

test("a man put off comes back and demands it, and says when he first asked", () => {
  const { s, who } = asked(3); G.choose(s, 1);
  assert.equal(A.live(s)?.stage, "put off"); assert.ok(agenda(s).some((x) => x.what === `${G.short(who)} is waiting for an answer`));
  s.t += 2; assert.equal(A.due(s), false); s.t += 1; assert.equal(A.due(s), true);
  const d = A.open(s)!; assert.equal(d.id, "demand"); assert.match(d.text, /you told him "not yet"/); assert.doesNotMatch(d.title + d.text + d.options.map((o) => `${o.label}${o.after}${o.hint ?? ""}`).join(""), /\{|undefined/);
});
test("a man you refuse turns on you only if you don't hold him, and the game says why", () => {
  for (const held of [true, false]) {
    const { s, who } = asked(5); G.choose(s, 2); s.t += 2; s.scenes = [A.open(s)!]; G.choose(s, s.scenes[0].options.length - 1); s.scenes = [];
    assert.ok(agenda(s).some((x) => x.what === `You refused ${G.short(who)}`));
    const m = s.men[who]; m.traits = []; m.might = 5; m.love = held ? 5 : -4; m.owes = held ? 3 : 0; m.oath = m.bound = m.hostage = false; m.log = []; s.t += 3; s.flags.quiet = -1; A.close(s, () => {});
    assert.equal(A.live(s), null); assert.equal(!!s.plot?.members.includes(who), !held); if (!held) assert.match(G.cause(s, who), /asked .* and you told him no\. In the .* you refused him\./);
  }
});
test("a favour in the ordinary way settles it", () => {
  const { s, who } = asked(8); G.choose(s, 1); s.men[who].log.push({ t: s.t, love: 2, why: "you honoured him" }); const out: string[] = []; A.close(s, (x) => out.push(x.title));
  assert.equal(A.live(s), null); assert.deepEqual(out, [`${G.short(who)} has what he asked for`]);
});
test("a plot's first clues leave more than one man, unless you went and found out", () => {
  let seen = 0, alone = 0;
  for (let i = 1; i <= 12; i++) {
    const s = G.newGame(i, "learn", false, true), st = { rng: i }, r = () => G.rnd(st); let born = -1;
    for (let k = 0; k < 700 && !s.over; k++) {
      if (s.phase === "scene") { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, s.scenes[0].kind === "fight" ? fightBot(s, r) : attentive.scene(s, r)); }
      else { if (s.plot && s.plot.born !== born && !s.plot.known.length) { born = s.plot.born; seen++; if (leading(s, s.plot.clues).length < 2) alone++; } attentive.plan(s, r); if ((s.phase as string) === "plan" && !s.over) G.endSeason(s); }
    }
  }
  assert.ok(seen > 5); assert.ok(alone / seen < 0.4, `${alone} of ${seen}`);
});
test("the small gate: a man you hold shuts it, a man you don't opens it", () => {
  const siege = (love: number, breaches: number): State => { const s = start(9); s.landed = true; s.landing = 4; s.t = G.endAt(s) - 1; s.breaches = breaches; s.attacks = [{ on: "walls", force: 12 }, { on: "ships", force: 8 }, { on: "army", force: 8 }]; for (const id of G.table(s)) Object.assign(s.men[id], { love, owes: 0, oath: false, bound: false, hostage: false, want: "silver", falseOath: false }); s.scenes = [Gate.open(s)!]; return s; };
  const good = siege(4, 0); G.choose(good, 0); assert.deepEqual(good.attacks.map((a) => a.force), [9, 6, 6]); assert.equal(good.breaches, 0);
  const bad = siege(-3, 0), who = bad.scenes[0].A!; G.choose(bad, 0); assert.equal(bad.breaches, 1); assert.equal(bad.men[who].status, "exile"); assert.equal(bad.over, null);
  const last = siege(-3, 2); G.choose(last, 0); assert.equal(last.over?.how, "breach"); assert.match(last.over!.text, /opened the small gate/);
  const self = siege(-3, 2); G.choose(self, 1); assert.equal(self.breaches, 2); assert.equal(self.hurt, self.t + 1);
});
test("an order that makes a man too great to hold says so before you give it", () => {
  const s = start(4), id = G.table(s)[0]; Object.assign(s.men[id], { want: "power", wantKnown: true, might: 7, love: 0, owes: 1, seen: s.t, traits: [], bound: false, oath: false, hostage: false }); s.silver = 20; s.phase = "plan"; s.scenes = [];
  const said = C.after(s, { kind: "honour", who: id })!; assert.equal(said.need, 6); G.decree(s, { kind: "honour", who: id }); assert.equal(C.risk(s, id).need, 6); assert.equal(C.risk(s, id).k === "held", said.k === "held");
});
test("soldiers sent to the walls count there and not in the field, and go back next season", () => {
  const s = start(6); s.landed = true; s.landing = 4; s.t = 5; s.phase = "plan"; s.scenes = []; s.army = 9; s.walls = 3; s.attacks = [{ on: "walls", force: 8 }, { on: "army", force: 6 }];
  const w = G.defence(s, "walls").total, f = G.defence(s, "army").total; G.lend(s, "walls", 4);
  assert.equal(G.defence(s, "walls").total, w + 4); assert.equal(G.defence(s, "army").total, f - 4); assert.equal(s.army, 9);
  G.lend(s, "walls", 99); assert.equal(G.field(s), 0); G.lend(s, "walls", -99); assert.equal(G.field(s), 9);
  G.lend(s, "walls", 2); G.openSeason(s); assert.equal(G.lent(s), 0);
});
test("he strikes the weakest place first", () => {
  for (let i = 1; i < 12; i++) { const s = start(i); s.landed = true; s.landing = 4; s.t = 5; s.walls = 15; s.army = 15; s.ships = 0; G.openSeason(s); assert.equal(s.attacks[0].on, "ships"); }
});
