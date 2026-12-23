// Signs from the gods, and the woman with the broom.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import * as G from "../reign/core/engine.ts";
import * as S from "../reign/core/signs.ts";
import { attentive } from "../reign/core/bots.ts";
import type { State, Scene } from "../reign/core/types.ts";
const D = JSON.parse(readFileSync(new URL("../reign/data/signs.json", import.meta.url), "utf8"));
const SAID = ["pious", "schemer", "soldier", "timid", "plain", "trap"];
const at = (seed: number, t = 8) => { const s = G.newGame(seed, "tyrant", false); s.t = t; s.landing = 99; s.silver = 10; s.plot = null; s.flags.signs = undefined; return s; };
const show = (s: State, sc: Scene) => { s.scenes = [sc]; s.phase = "scene"; };
const plot = (s: State, members: string[], silver = 9) => { s.plot = { members, silver, born: s.t - 2, clues: [], reported: 0, known: [] } as any; };

test("every sign has a source, a picture, a card, and something for every kind of man to say", () => {
  const card = readFileSync(new URL("../docs/research/signs.md", import.meta.url), "utf8");
  for (const d of [...D.signs, D.broom]) {
    assert.ok(["history", "invention"].includes(d.kind) && d.source && d.title && d.text, d.id);
    assert.ok(existsSync(new URL(`../ui/look/art/scenes/${d.art}.webp`, import.meta.url)), `no picture ${d.art}`);
    assert.ok(card.includes(d.title), `no card for ${d.title}`);
  }
  for (const d of D.signs) { assert.deepEqual(Object.keys(d.say), SAID); assert.ok(d.text.split(/\s+/).length <= 45, d.id); for (const [a, b] of Object.values(d.say) as [string, string][]) assert.ok(a && b && a.split(/\s+/).length <= 22, a); }
});
test("a sign: up to three men who don't agree, each named, and one answer of your own", () => {
  for (let seed = 1; seed < 60; seed++) {
    const s = at(seed), sc = S.open(s)!; assert.ok(sc, "after eight seasons somebody has seen something");
    const men = sc.options.slice(0, -1).map((o) => o.tag); assert.ok(men.length >= 2 && men.length <= 3); assert.equal(new Set(men).size, men.length);
    assert.equal(new Set(sc.options.map((o) => o.label)).size, sc.options.length);
    for (const id of [sc.A, sc.B, sc.X]) if (id) assert.ok(men.some((m) => m!.startsWith(G.short(id)))); assert.ok(!/\{\w\}/.test(JSON.stringify(sc)));
    assert.ok(!sc.options.some((o) => o.fx.some((f) => f[0] === "watchful")), "with no plot, nobody tells you to leave your guard at home");
    assert.equal(S.open(s), null, "one sign at a time");
  }
});
test("whoever you listen to grows, and a devout man minds a joke about the gods", () => {
  let hurt = 0;
  for (let seed = 1; seed < 80; seed++) for (let i = 0; i < 4; i++) {
    const s = at(seed), sc = S.open(s)!; if (!sc.options[i]) continue; show(s, sc);
    const who = s.flags.signs.said[i]?.who, was = who && s.men[who].might, n = s.story.length; G.choose(s, i); assert.ok(sc.result);
    assert.equal(s.story.length, n + 1);
    if (who) assert.ok(s.men[who].might >= Math.min(12, was! + 1));
    for (const f of sc.options[i].fx) if (f[0] === "loveId" && (f[2] as number) < 0) { hurt++; assert.ok(sc.options[i].deed); assert.ok(!/\b(he|him|his)\b/i.test(G.mouth(sc.options[i].deed!))); }
  }
  assert.ok(hurt > 5);
});
test("leaving your guard at home lasts one season, and it's usually, not always, a plotter who suggests it", () => {
  let bad = 0, good = 0;
  for (let seed = 1; seed < 300; seed++) {
    const s = at(seed); plot(s, [G.table(s)[seed % 5]]); const sc = S.open(s)!, i = sc.options.findIndex((o) => o.fx.some((f) => f[0] === "watchful")); if (i < 0) continue;
    s.plot!.members.includes(s.flags.signs.said[i].who) ? bad++ : good++;
    show(s, sc); G.choose(s, i); assert.equal(G.guardParts(s).find((x) => x.label === "You sent your guard away")?.n, -3); s.t++; assert.ok(!G.guardParts(s).some((x) => x.label === "You sent your guard away"));
  }
  assert.ok(bad > good && good > 20, `${bad} plotters, ${good} honest men`);
});
test("a saying you live by gives you an answer of your own", () => {
  for (const k of Object.keys(D.yours)) { const s = at(5); s.flags.sayings = [k]; const sc = S.open(s)!; assert.equal(sc.options.at(-1)!.label, D.yours[k].label); show(s, sc); G.choose(s, sc.options.length - 1); assert.ok(sc.result); if (k === "menOfSense") assert.equal(G.table(s).filter((x) => s.men[x].seen === s.t).length, 3); }
});
test("the woman with the broom comes once, only when the plot is strong enough", () => {
  const seed = [...Array(40).keys()].map((n) => n + 1).find((n) => { const x = at(n); plot(x, G.table(x).slice(0, 2)); x.guard = 1; return !!S.broom(x); })!;
  const s = at(seed); assert.equal(S.broom(s), null); const [a, b] = G.table(s);
  plot(s, [a], 0); s.guard = 15; assert.equal(S.broom(s), null, "a weak plot"); s.guard = 1; plot(s, [a, b]);
  const sc = S.broom(s)!; assert.ok(sc); assert.equal(S.broom(s), null, "once a reign");
  show(s, sc); const g = G.guardNow(s); s.dread = 4; const g2 = G.guardNow(s); G.choose(s, 0); assert.equal(G.guardNow(s), g2 + 3 - 1); assert.ok(g);
  const q = at(seed); plot(q, [a, b]); q.guard = 1; show(q, S.broom(q)!); G.choose(q, 1); assert.equal(q.scenes[0].id, "sign:ask"); assert.equal(q.scenes[0].options.length, G.table(q).length);
  G.choose(q, 0); const who = q.scenes[0].who!; assert.equal(q.men[who].seen, q.t); assert.ok(q.scenes[0].result!.includes(G.short(who))); G.next(q); assert.equal(q.phase, "plan");
});
test("they turn up in ordinary reigns, and a save made in the middle of one still loads", () => {
  let signs = 0, brooms = 0, n = 60;
  for (let seed = 1; seed <= n; seed++) {
    let s = G.newGame(seed, "tyrant", false), k = seed; const r = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
    for (let j = 0; j < 900 && !s.over; j++) {
      if (s.phase !== "scene") { attentive.plan(s, r); if (s.phase === "plan" && !s.over) G.endSeason(s); continue; }
      const sc = s.scenes[0]; if (sc.kind === "sign") s = JSON.parse(JSON.stringify(s));
      if (s.scenes[0].result !== undefined) G.next(s); else { if (sc.kind === "sign") sc.id === "sign:broom" ? brooms++ : sc.id !== "sign:ask" && signs++; G.choose(s, attentive.scene(s, r)); }
    }
  }
  console.log(`# ${n} reigns: ${signs} signs, ${brooms} brooms`); assert.ok(signs >= n, `${signs} signs`); assert.ok(brooms > n / 10 && brooms < n, `${brooms} brooms`);
});
