import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as G from "../reign/core/engine.ts";
import * as R from "../reign/core/rivals.ts";
import { attentive, play, watchful } from "../reign/core/bots.ts";
import type { State } from "../reign/core/types.ts";

const runs = Array.from({ length: 60 }, (_, i) => play(i + 1, i % 2 ? attentive : watchful, "tyrant"));
const plans = (s: State) => (s.flags.plans ?? []) as R.Rival[];
/** A table with one man after your chair, past the opening scenes. */
function board(seed = 3) {
  const s = G.newGame(seed, "tyrant", false); while (s.phase === "scene") s.scenes[0].result !== undefined ? G.next(s) : G.choose(s, 0);
  const who = G.table(s).find((x) => x !== s.posts.door && x !== "philistus")!;
  s.flags.plans = [{ who, aim: "chair", born: 0, men: [], court: {}, sore: {}, step: 0, blocks: 0, low: -1, known: false, clear: [], traces: [], log: [{ t: 0, text: "He wanted your chair." }] }];
  s.men[who].love = 0; s.men[who].traits = []; return { s, who, r: plans(s)[0] };
}

test("rivals: never more than two at a time, never two after the same chair, and every kind of plan turns up", () => {
  const aims = new Set<string>();
  for (const s of runs) { assert.ok(R.active(s).length <= 2); assert.ok(R.active(s).filter((r) => r.aim === "chair").length <= 1); plans(s).forEach((r) => aims.add(r.aim)); }
  assert.deepEqual([...aims].sort(), ["chair", "gate", "ruin"]);
});
test("rivals: the evidence never clears the man who did it, and he never strikes unseen", () => {
  for (const s of runs) for (const r of plans(s)) { assert.ok(!r.clear.includes(r.who), `${s.seed}: ${r.who} was cleared of his own plan`); if (r.struck) assert.ok(r.known || r.traces.length >= 2, `${s.seed}: ${r.who} struck without warning`); }
});
test("rivals: no text shows a placeholder, and no trace names a man you haven't found out", () => {
  for (const s of runs) for (const r of plans(s)) for (const x of [...r.traces, ...r.log]) assert.doesNotMatch(x.text, /\{[A-Z]\}|undefined/);
  const D = JSON.parse(readFileSync("reign/data/rivals.json", "utf8")); delete D.scenes; delete D.note; assert.doesNotMatch(JSON.stringify(D), /\{A\}/);
});
test("rivals: sent out of the city, he can do nothing", () => {
  const { s, who, r } = board(); s.plan[who] = `matter:${s.matters[0].uid}`; R.season(s, () => {});
  assert.equal(r.traces.length, 0); assert.match(r.log[1].text, /sent him out/);
});
test("rivals: take his man back, and he loses him and leaves that road alone", () => {
  const { s, r } = board(), x = G.table(s).find((y) => y !== r.who)!; r.men = [{ id: x, h: 1, offer: "the treasury" }]; s.men[x].oath = true;
  const steps: any[] = []; R.season(s, (y) => steps.push(y));
  assert.equal(r.men.some((m) => m.id === x), false); assert.ok(r.log.some((l) => l.turn && /back from him/.test(l.text))); assert.ok(r.sore.friends! > s.t);
});
test("rivals: accuse the right man and he must deal with you; the wrong man is hurt, and cleared", () => {
  const { s, who, r } = board(); r.traces.push({ t: 0, text: "x" });
  const other = G.table(s).find((x) => x !== who)!, before = s.men[other].love; R.accuse(s, other); assert.equal(s.scenes[0].id, "wrong"); G.choose(s, 0); assert.ok(s.men[other].love < before); assert.ok(r.clear.includes(other)); G.next(s);
  assert.equal(R.accuseInfo(s, who).ok, false, "one such talk a season"); s.t++; R.accuse(s, who); assert.equal(s.scenes[0].id, "talk"); G.choose(s, 1); assert.equal(r.over, "stopped");
});
test("rivals: a letter is forged unless the man it names is really against you", () => {
  const { s, r } = board(); r.aim = "ruin"; r.target = s.posts.walls!; r.due = "letter"; s.silver = 9; s.t = 3; if (r.target === r.who) return; s.scenes = [R.open(s)!]; s.phase = "scene"; G.choose(s, 1);
  assert.ok(r.known); assert.match(s.scenes[0].result!, /wax/);
});
test("rivals: switched off, the men have no plans", () => { R.plans.on = false; try { assert.equal(plans(play(5, attentive, "tyrant")).length, 0); } finally { R.plans.on = true; } });
