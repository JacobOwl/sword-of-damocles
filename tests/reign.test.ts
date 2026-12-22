import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import * as G from "../reign/core/engine.ts";
import { BOTS, attentive, random, play } from "../reign/core/bots.ts";
import { MEN, YOURS } from "../reign/core/data.ts";

const load = (f: string) => JSON.parse(readFileSync(`reign/data/${f}.json`, "utf8"));
const scenes = ["audiences", "audiences-2", "offers"].flatMap((f) => load(f).audiences);
const jobs = ["matters", "matters-2"].flatMap((f) => { const d = load(f); return [...d.matters, ...d.siege]; });

test("reign content: every scene, job and man is tagged, and history has a source", () => {
  for (const x of [...scenes, ...jobs, ...Object.values(MEN)] as any[]) {
    assert.ok(["history", "invention"].includes(x.kind), `${x.id}: kind`);
    if (x.kind === "history") assert.ok(x.source, `${x.id}: history needs a source`);
  }
  assert.equal(new Set(scenes.map((x) => x.id)).size, scenes.length, "scene ids are unique");
  for (const x of scenes) { assert.ok(x.options.length >= 2, `${x.id}: a choice needs two answers`); for (const o of x.options) { assert.ok(o.after, `${x.id}: ${o.label} says what happened`); if (o.ifYou) assert.ok(YOURS[o.ifYou], `${x.id}: ${o.ifYou}`); } }
  for (const x of jobs) assert.ok(x.done && x.missed && x.left, `${x.id}: needs done, missed and left`);
});

test("reign: every man has a face", () => {
  const men = readdirSync("ui/look/art/men");
  for (const [id, m] of Object.entries(MEN) as any) assert.ok(men.includes(`${id}.webp`) || existsSync(`ui/art/portraits/${id}.webp`) || existsSync(`ui/art/town-faces/${m.face}.webp`), id);
});

test("reign: whole games end, never break, show no placeholders, and replay exactly", () => {
  for (const bot of BOTS) for (let seed = 1; seed <= 20; seed++) {
    const s = play(seed, bot, "tyrant"), at = `${bot.name} ${seed}`;
    assert.ok(s.over, `${at}: ends`);
    for (const k of ["silver", "people", "dread", "walls", "ships", "army", "guard", "storm"] as const) assert.ok(Number.isFinite(s[k]) && s[k] >= 0, `${at}: ${k} ${s[k]}`);
    const text = [...s.story.map((x) => x.text), s.over!.text, s.over!.title].join("\n");
    assert.doesNotMatch(text, /\{[A-Z]\}|undefined|NaN|\[object/, at);
  }
  assert.equal(JSON.stringify(play(77, attentive, "learn")), JSON.stringify(play(77, attentive, "learn")));
  assert.notEqual(JSON.stringify(play(77, random, "learn").story), JSON.stringify(play(78, random, "learn").story));
});

test("reign: reports and scenes on the way show no placeholders either", () => {
  for (let seed = 1; seed <= 25; seed++) {
    const s = G.newGame(seed, "learn", true); const st = { rng: seed };
    for (let n = 0; n < 300 && !s.over; n++) {
      if (s.phase === "scene") { const c = s.scenes[0], seen = `${c.title} ${c.text} ${c.options.map((o) => `${o.label} ${o.hint ?? ""} ${G.fxText(s, o.fx, c as any).join(" ")}`).join(" ")} ${c.result ?? ""}`; assert.doesNotMatch(seen, /\{[A-Z]\}|undefined|NaN/, `${seed}: ${c.kind} ${c.id ?? c.title}: ${seen.slice(0, 200)}`); if (c.result !== undefined) G.next(s); else { const ok = c.options.map((_, i) => i).filter((i) => !G.optionBlocked(s, c.options[i])); G.choose(s, ok[Math.floor(G.rnd(st) * ok.length)]); } }
      else { for (const m of s.matters) for (const id of ["you", ...G.table(s)]) if (!s.plan[id] && G.preview(s, id, `matter:${m.uid}`).ok && G.rnd(st) < 0.4) { G.place(s, id, `matter:${m.uid}`); break; } G.endSeason(s); for (const x of s.steps) assert.doesNotMatch(`${x.title} ${x.text} ${(x.delta ?? []).join(" ")}`, /\{[A-Z]\}|undefined|NaN/, `${seed}: ${x.title}: ${x.text}`); }
    }
  }
});
