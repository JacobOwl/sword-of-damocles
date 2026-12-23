// What the game says about a man has to match what's so, or what you've been told.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import * as Rv from "../reign/core/rivals.ts";
import { attentive, generous } from "../reign/core/bots.ts";
import { fightBot } from "../reign/core/battle.ts";
import { agenda } from "../reign/ui/agenda.ts";
import type { Scene } from "../reign/core/types.ts";

test("when a man leaves a plot the count drops by what he brought, and you hear it if he was the one counting", () => {
  const s = G.newGame(4, "learn", false, true); s.t = 5; const [a, b] = G.table(s);
  s.posts.spies = a; s.plot = { members: [b, a], silver: 3, born: 2, clues: [], reported: 0, known: [] }; s.plot.reported = G.plotAll(s);
  assert.match(agenda(s).find((x) => x.what === "Who wants you dead?")!.why, new RegExp(`^${G.short(a)} says that`));
  G.leavePlot(s, a); assert.equal(s.plot!.reported, G.plotAll(s)); assert.match(s.plot!.grew!, /was counting them for you/);
  G.leavePlot(s, a); assert.equal(s.plot!.reported, G.plotAll(s), "leaving twice changes nothing");
});
test("a witness isn't burned, and nobody looks at his handwriting", () => {
  for (const i of [0, 1, 2, 3]) for (const guilty of [true, false]) {
    const s = G.newGame(8, "learn", false, true); s.t = 6; s.phase = "scene"; const [a, b, c] = G.table(s); s.posts.spies = c; s.silver = 20;
    s.plot = guilty ? { members: [b], silver: 3, born: 5, clues: [], reported: 5, known: [] } : null;
    s.flags.plans = [{ who: a, aim: "ruin", target: b, due: "letter2", born: 1, men: [], court: {}, sore: {}, step: 0, traces: [], clear: [], blocks: 0, low: 0, log: [], known: false }];
    const sc = Rv.open(s) as Scene; assert.ok(sc, "the witness is brought"); assert.equal(sc.id, "letter2"); s.scenes = [sc];
    const said = sc.options.map((o) => `${o.label} ${o.deed ?? ""}`).join(" "); G.choose(s, i);
    assert.doesNotMatch(`${said} ${s.scenes[0].result} ${s.story.at(-1)!.text}`, /\b[Bb]urned|\b[Bb]urn it|handwriting|the letter\b|undefined|\{/);
  }
});
test("in whole reigns no scene shows code, the tallest man is the tallest, and nobody swears twice", () => {
  let seen = 0;
  for (let i = 1; i <= 40; i++) for (const b of [attentive, generous]) {
    const s = G.newGame(i, "learn", false, true), st = { rng: i * 7919 + 13 }, r = () => G.rnd(st);
    for (let k = 0; k < 1500 && !s.over; k++) {
      if (s.phase === "scene") {
        const sc = s.scenes[0]; if (sc.result === undefined) {
          seen++; assert.doesNotMatch(JSON.stringify([sc.title, sc.text, sc.options.map((o) => [o.label, o.after])]), /\{[A-Z]\}|undefined/, sc.id);
          if (sc.id === "tallstalk") assert.equal(s.men[sc.A!].might, Math.max(...G.table(s).map((x) => s.men[x].might)));
          if (sc.id === "greatoath") assert.ok(!s.men[sc.A!].oath);
        }
        if (sc.result !== undefined) G.next(s); else G.choose(s, sc.kind === "fight" ? fightBot(s, r, true) : b.scene(s, r));
      } else { b.plan(s, r); for (const m of s.matters) assert.doesNotMatch(G.jobTitle(s, m.uid), /\{/); if (s.phase === "plan" && !s.over && (s.decreeUsed || !s.flags.tried)) G.endSeason(s); }
    }
  }
  assert.ok(seen > 1000);
});
