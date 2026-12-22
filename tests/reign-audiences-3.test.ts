// The third set of audience scenes, from the ancient writers: shape, sources, deeds, and every answer played once.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import * as G from "../reign/core/engine.ts";
import { attentive } from "../reign/core/bots.ts";
const read = (f: string) => JSON.parse(readFileSync(new URL(`../reign/data/${f}`, import.meta.url), "utf8"));
const three = read("audiences-3.json"), scenes = three.audiences as any[], deeds = three.deeds as Record<string, string>;
const older = ["audiences.json", "audiences-2.json", "offers.json"].flatMap((f) => read(f).audiences as any[]);
const engine = readFileSync(new URL("../reign/core/engine.ts", import.meta.url), "utf8");
const known = new Set([...engine.slice(engine.indexOf("export function apply("), engine.indexOf("export function see(")).matchAll(/k === "(\w+)"/g)].map((m) => m[1]));
const hurts = (f: any[]) => (["love", "loveId", "loveFaction", "ill"].includes(f[0]) && f[2] < 0) || (f[0] === "loveAll" && f[1] < 0);

test("ids are new and unique", () => {
  const ids = [...older, ...scenes].map((a) => a.id); assert.equal(new Set(ids).size, ids.length);
});
test("tagged, sourced, short, and pictured", () => {
  for (const a of scenes) {
    assert.ok(["history", "invention"].includes(a.kind) && a.source, a.id);
    assert.ok(a.text.split(/\s+/).length <= 80, `${a.id} is too long`);
    assert.ok(a.options.length >= 3 && a.options.length <= 4, `${a.id} options`);
    assert.ok(existsSync(new URL(`../assets/library/made/events/game/${a.art}.svg`, import.meta.url)), `${a.id}: no picture ${a.art}`);
  }
});
test("only effects and roles the engine knows, and the price shown is the price paid", () => {
  for (const a of scenes) for (const o of a.options) {
    for (const [k, r] of o.fx) { assert.ok(known.has(k), `${a.id}: ${k}`); if (r === "A" || r === "B") assert.ok(a[r] || a.rivals, `${a.id} has no ${r}`); }
    const paid = o.fx.find((f: any) => f[0] === "silver" && f[1] < 0); assert.equal(o.cost ?? 0, paid ? -paid[1] : 0, `${a.id} cost`);
  }
});
test("every answer that hurts a man says what you did, in words he can use himself", () => {
  const keys = new Set<string>();
  for (const a of scenes) a.options.forEach((o: any, i: number) => { if (o.fx.some(hurts)) { keys.add(`${a.id}#${i}`); assert.ok(deeds[`${a.id}#${i}`], `${a.id}#${i} has no deed`); } });
  for (const [k, v] of Object.entries(deeds)) {
    assert.ok(keys.has(k), `${k} belongs to no answer that hurts`); assert.ok(v.split(/\s+/).length <= 20, k);
    assert.ok(!/\b(he|him|his|himself)\b/i.test(G.mouth(v)), `${k}: ${G.mouth(v)}`);
  }
});
test("every answer can be given without breaking the reign", () => {
  for (const a of scenes) a.options.forEach((o: any, i: number) => {
    const s: any = G.newGame(41, "tyrant", false), r = () => 0.5;
    for (let n = 0; n < 200 && !s.over && !(s.phase === "plan" && s.t >= 3); n++) {
      if (s.phase === "scene") { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, attentive.scene(s, r)); }
      else { attentive.plan(s, r); if (s.phase === "plan" && !s.over) G.endSeason(s); }
    }
    const [A, B, K, X] = G.table(s); // the fourth man plays the exile
    assert.ok(X, "too few men at the table to test with"); s.men[X].status = "exile"; s.silver = 10; s.phase = "scene";
    s.scenes = [{ kind: "audience", id: a.id, A, B, K, X, H: "hipparinus", W: A, art: a.art, title: a.title, text: a.text, options: a.options.map((p: any, n: number) => ({ ...p, n })) }];
    G.choose(s, i);
    for (const [k, v] of Object.entries(s)) if (typeof v === "number") assert.ok(Number.isFinite(v), `${a.id}#${i}: ${k}`);
    for (const m of Object.values(s.men) as any[]) assert.ok(Number.isFinite(m.love) && Number.isFinite(m.might), `${a.id}#${i}`);
  });
});
