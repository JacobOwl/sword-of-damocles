// The men's own stories: every record is well formed, every path ends, and real runs tell different stories.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ARCS, EARNED, epilogue, storyOf } from "../reign/arcs/arcs.ts";
import { BORN } from "../reign/core/data.ts";
import { attentive, play, random } from "../reign/core/bots.ts";

const J = JSON.parse(readFileSync(new URL("../reign/data/arcs.json", import.meta.url), "utf8"));
const words = (x: string) => x.split(/\s+/).length;
const FX = ["silver", "people", "dread", "walls", "ships", "army", "guard", "storm", "kin", "clue", "reveal", "love", "might", "execute", "banish", "bind", "owe", "unseat", "trait", "title", "scar", "want", "die", "rival", "friend", "leaveplot", "leave", "son", "sonhome", "oath", "ill", "note", "lift", "sink"];

for (const a of ARCS) test(`${a.id} is well formed`, () => {
  assert.ok(["history", "invention"].includes(a.kind)); assert.ok(a.source);
  assert.ok(a.beats[a.start]); const seen = new Set<string>(), ended = new Set<string>(), go = [a.start];
  const visit = (to: string | undefined) => { if (!to) return; if (a.beats[to]) go.push(to); else { assert.ok(a.ends[to], `${a.id}: ${to}`); ended.add(to); } };
  while (go.length) {
    const k = go.pop()!; if (seen.has(k)) continue; seen.add(k); const b = a.beats[k]; visit(b.else); b.route?.forEach((r) => visit(r.to));
    if (b.text) assert.ok(words(b.text) <= 58, `${a.id}/${k}: ${words(b.text)} words`);
    for (const o of b.options ?? []) { assert.ok(o.to || o.end); if (o.end) assert.ok(a.ends[o.end]); visit(o.to); if (o.end) ended.add(o.end); for (const f of o.fx) { assert.ok(FX.includes(f[0]), `${f[0]}`); if (f[0] === "trait") assert.ok(BORN[f[2] as string] || EARNED[f[2] as string], String(f[2])); } }
  }
  assert.deepEqual([...seen].sort(), Object.keys(a.beats).sort()); assert.deepEqual([...ended].sort(), Object.keys(a.ends).sort());
});
test("every memory is read from words the engine really writes", () => {
  const src = readFileSync(new URL("../reign/core/engine.ts", import.meta.url), "utf8");
  for (const x of ["you honoured him", "you moved him out of", "you promised him a seat and lied", "you kept your promise", "you sent him to lose", "you called him back from a battle", "`he took ", "`he won ", ", not him`", "insulted him and you did nothing", "you put him on trial and lost", "he had nothing to do", "the pay was late", "`he failed at", "you stripped his honours", "you accused him of plotting", "you gave him a way out", "he took the blade meant for you", "you gave him a chair", "left the plot and confessed", "You forgave "]) assert.ok(src.includes(x), x);
  assert.ok(J.looks.length >= 20);
});
test("runs tell different stories, replay exactly, and leave no holes in the text", () => {
  const starts = new Map<string, number>(), ends = new Set<string>(), sets = new Set<string>(); let scenes = 0, seasons = 0;
  for (const bot of [attentive, random]) for (let i = 1; i <= 150; i++) {
    const s = play(i, bot), b = s.flags.arcs; seasons += s.t; for (const d of b.done) { ends.add(`${d.arc}:${d.end}`); scenes += d.lines.length; } for (const x of [...b.done, ...b.live]) starts.set(x.arc, (starts.get(x.arc) ?? 0) + 1);
    if (bot === attentive) sets.add([...b.done, ...b.live].map((x: any) => `${x.arc}:${x.end ?? "?"}:${x.r.A}`).sort().join());
    for (const x of s.story) assert.ok(!/\{|undefined|someone/.test(x.text), x.text); for (const id of s.order) { assert.ok(!/\{|undefined/.test(`${epilogue(s, id)}${storyOf(s, id)}`)); assert.ok(s.men[id].love >= -5 && s.men[id].love <= 5); }
  }
  console.log("starts", JSON.stringify(Object.fromEntries([...starts].sort((p, q) => q[1] - p[1]))), "| endings seen", ends.size, "of", ARCS.reduce((n, a) => n + Object.keys(a.ends).length, 0), "| different sets in 150 attentive runs", sets.size, "| finished chapters a season", (scenes / seasons).toFixed(2));
  assert.ok(sets.size > 120); assert.deepEqual(play(7, attentive).story, play(7, attentive).story);
});
