// Men remember the deed itself, never the title of the scene it happened in.
import test from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import { attentive, random, play } from "../reign/core/bots.ts";
import one from "../reign/data/audiences.json" with { type: "json" };
import two from "../reign/data/audiences-2.json" with { type: "json" };
import offers from "../reign/data/offers.json" with { type: "json" };
import arcs from "../reign/data/arcs.json" with { type: "json" };
import deeds from "../reign/data/deeds.json" with { type: "json" };

const list = (x: any): any[] => (Array.isArray(x) ? x : (Object.values(x).find(Array.isArray) as any[]));
const { note: _note, ...D } = deeds as Record<string, string>;
const hurts = (f: any[]) => (["love", "loveId", "loveFaction", "ill"].includes(f[0]) && f[2] < 0) || (f[0] === "loveAll" && f[1] < 0);

test("every answer that costs a man's heart says what you did", () => {
  const missing: string[] = [], look = (key: string, options: any[] = []) => options.forEach((o, i) => { if ((o.fx ?? []).some(hurts) && !D[`${key}#${i}`]) missing.push(`${key}#${i}`); });
  for (const a of [...list(one), ...list(two), ...list(offers)]) look(a.id, a.options);
  for (const a of (arcs as any).arcs) for (const [b, x] of Object.entries<any>(a.beats)) look(`arc:${a.id}:${b}`, x.options);
  assert.deepEqual(missing, []);
});
test("deeds are short, and turn into the man's own words", () => {
  for (const [k, v] of Object.entries(D)) {
    assert.ok(v.split(/\s+/).length <= 20, k);
    assert.ok(!/\b(he|him|his|himself)\b/i.test(G.mouth(v)), `${k}: ${G.mouth(v)}`);
  }
});
test("no grievance names a scene", () => {
  for (let i = 1; i <= 12; i++) {
    const s = play(i, i % 2 ? attentive : random);
    for (const m of Object.values(s.men)) for (const x of m.log) assert.ok(!/your answer to|\{[A-Z]\}/.test(x.why), x.why);
  }
});
