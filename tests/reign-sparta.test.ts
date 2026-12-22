// The man from Sparta: he comes once, he sends the bill, and whether you paid it matters when Carthage lands.
import test from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import * as P from "../reign/core/sparta.ts";

const pick = (s: any, sc: any, i: number) => { s.scenes = [sc]; s.phase = "scene"; G.choose(s, i); };
const fresh = () => { const s = G.newGame(4, "tyrant", false); s.t = 5; s.silver = 20; s.ships = 6; return s; };

test("let him betray the citizens, read the list, pay him, and thirty ships come", () => {
  const s = fresh(), a = P.open(s)!; assert.equal(a.kind, "guest"); pick(s, a, 0); s.t = 6;
  const b = P.open(s)!; assert.equal(b.title, "Nicoteles is dead"); pick(s, b, 0);
  assert.equal(s.men[b.A!].seen, 6); assert.ok(!/\{[AB]\}/.test(s.scenes[0].result!));
  s.t = 9; const c = P.open(s)!; pick(s, c, 0); assert.equal(s.ships, 3); s.t = 12; assert.equal(P.open(s), null);
  s.landed = true; s.landing = 12; s.t = 13; const d = P.open(s)!; assert.match(d.text, /They heard the pipes/); pick(s, d, 0); assert.equal(s.ships, 8); assert.equal(P.open(s), null);
});
test("put him off and he waits outside the harbour; send him home and nobody comes", () => {
  const s = fresh(); pick(s, P.open(s)!, 1); s.t = 9; pick(s, P.open(s)!, 2); s.landed = true; s.landing = 12; s.t = 13; assert.match(P.open(s)!.text, /sent a boy/);
  const q = fresh(); pick(q, P.open(q)!, 2); q.landed = true; q.landing = 12; q.t = 13; assert.equal(P.open(q), null); assert.match(P.standing(q)!, /Nobody will come/);
});
