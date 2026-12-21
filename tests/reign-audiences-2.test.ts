// The second set of audience scenes: shape, length, sources, and only effects the engine knows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (f: string) => JSON.parse(readFileSync(new URL(`../reign/data/${f}`, import.meta.url), "utf8"));
const two = read("audiences-2.json").audiences as any[], one = read("audiences.json").audiences as any[], traits = read("traits.json");
const engine = readFileSync(new URL("../reign/core/engine.ts", import.meta.url), "utf8");
const known = new Set([...engine.slice(engine.indexOf("export function apply("), engine.indexOf("export function see(")).matchAll(/k === "(\w+)"/g)].map((m) => m[1]));

test("ids are new and unique", () => {
  const ids = two.map((a) => a.id); assert.equal(new Set(ids).size, ids.length);
  for (const a of one) assert.ok(!ids.includes(a.id), a.id);
});
test("tagged, sourced and short", () => {
  for (const a of two) {
    assert.ok(["history", "invention"].includes(a.kind), a.id);
    if (a.kind === "history") assert.ok(a.source, `${a.id} has no source`);
    assert.ok(a.text.split(/\s+/).length <= 45, `${a.id} is too long`);
    const plain = a.options.filter((o: any) => !o.ifYou && !o.ifA).length;
    assert.ok(plain >= 2 && a.options.length <= 4, `${a.id} options`);
  }
});
test("effects, traits and roles the engine knows", () => {
  for (const a of two) for (const o of a.options) {
    for (const [k, r] of o.fx) { assert.ok(known.has(k), `${a.id}: ${k}`); if (r === "A" || r === "B") assert.ok(a[r], `${a.id} has no ${r}`); }
    const cost = o.fx.find((f: any) => f[0] === "silver" && f[1] < 0); assert.equal(o.cost ?? 0, cost ? -cost[1] : 0, `${a.id} cost`);
    if (o.ifYou) assert.ok(traits.yours[o.ifYou], o.ifYou);
    if (o.ifA) assert.ok(traits.traits[o.ifA] && a.A, o.ifA);
  }
});
