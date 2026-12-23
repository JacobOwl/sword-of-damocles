// The younger Dionysius: his father's bonds loosen, his own hold, and nothing on the page says otherwise.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import * as C from "../reign/core/clear.ts";
import { attentive, autopilot, play } from "../reign/core/bots.ts";
import type { State } from "../reign/core/types.ts";
import * as H from "../reign/second/heir.ts";
import { BOTS, run } from "../reign/second/bots.ts";
import story from "../reign/second/data/story.json" with { type: "json" };
import jobs from "../reign/second/data/jobs.json" with { type: "json" };
import battles from "../reign/second/data/battles.json" with { type: "json" };
import cast from "../reign/second/data/cast.json" with { type: "json" };

const calm = (s: State) => { for (let i = 0; i < 80 && s.phase === "scene" && !s.over; i++) s.scenes[0].result !== undefined ? G.next(s) : G.choose(s, Math.max(0, s.scenes[0].options.findIndex((o) => !G.optionBlocked(s, o)))); return s; };
/** The first season, with "Put it back, and say nothing" so that no bond has moved yet. */
function first(seed: number, staged = false): State {
  const s = H.newGame(seed, "learn", staged);
  for (let i = 0; i < 80 && s.phase === "scene" && !s.over; i++) { const sc = s.scenes[0]; if (sc.result !== undefined) G.next(s); else G.choose(s, sc.id === "ledger" ? 2 : Math.max(0, sc.options.findIndex((o) => !G.optionBlocked(s, o)))); }
  return s;
}

// This one has to come first: the reign is put in once for the whole process.
test("until this reign is put in, the first act has no trace of it", () => {
  for (const b of [attentive, autopilot]) { const s = play(7, b, "tyrant"); assert.ok(!s.flags.heir && !s.flags.father, b.id); assert.ok(!JSON.stringify(s.men).includes('"heracleides"')); assert.ok(!G.table(s).some((id) => G.links(s, id).some((l) => l.kind === "father"))); }
});
test("the same start and the same choices give the same reign", () => {
  const b = BOTS.find((x) => x.id === "careful")!; assert.equal(JSON.stringify(run(5, b)), JSON.stringify(run(5, b)));
});
test("every kind of player gets to an end, at every setting", () => {
  for (const b of BOTS) for (const m of ["learn", "tyrant", "damocles"] as const) for (let i = 1; i <= 3; i++) { const s = run(i * 17, b, m, i === 2); assert.ok(s.over, `${b.id} ${m} ${i}`); assert.ok(s.over!.title && s.over!.text, `${b.id} ${m} ${i} has no last page`); assert.notEqual(s.over!.epithet, "the Conqueror", "he conquered nothing"); }
});
test("your father's bonds loosen by one a season, and a man you've made your own stays", () => {
  const s = first(4), [a, b, c] = H.heirlooms(s), was = [a, b, c].map((x) => H.father(s, x)); assert.ok(was.every((n) => n > 0));
  s.men[a].oath = true; s.flags[`hon_${b}`] = s.t;
  assert.deepEqual([a, b, c].map((x) => H.bondOf(s, x)), ["kept", "paused", "loose"]);
  G.endSeason(s); assert.deepEqual([a, b, c].map((x) => H.father(s, x)), [was[0], was[1], was[2] - 1]);
  calm(s); if (!s.over) { const n = H.father(s, b); G.endSeason(s); assert.equal(H.father(s, a), was[0]); if (n) assert.equal(H.father(s, b), n - 1, "a favour holds for one season only"); }
});
test("your father's bond counts toward holding a man, and he turns easier without it", () => {
  const s = first(4), id = H.heirlooms(s)[0], n = H.father(s, id), h = G.hold(s, id); assert.ok(G.links(s, id).some((l) => l.kind === "father" && l.n === n));
  (s.flags.father as Record<string, number>)[id] = 0; assert.equal(G.hold(s, id), h - n);
});
test("the forecast is what the season then does, when nothing else happens", () => {
  let same = 0, all = 0;
  for (let i = 1; i <= 40; i++) { const s = first(i), f = C.forecast(s), want = s.walls + s.ships + s.army + f.walls.n + f.ships.n + f.army.n; G.endSeason(s); if (s.over || s.steps.some((x) => x.kind === "slack")) continue; all++; if (s.walls + s.ships + s.army === want) same++; }
  assert.ok(all > 20 && same / all > 0.9, `${same} of ${all}`);
});
test("a choice that costs silver says so and takes that much", () => {
  for (const d of [...story.scenes, ...jobs.matters, ...jobs.siege] as any[]) for (const o of d.options ?? []) { const paid = (o.fx ?? []).filter((x: any[]) => x[0] === "silver" && x[1] < 0).reduce((a: number, x: any[]) => a - x[1], 0); assert.equal(o.cost ?? 0, paid, `${d.id}: ${o.label}`); }
});
test("everything is marked as history or invention, and history names its source", () => {
  const all = [...story.scenes, ...jobs.matters, ...jobs.siege, ...(cast.men as any[]), ...(battles.open as any[])] as any[]; assert.ok(all.length > 40);
  for (const d of all) { assert.ok(["history", "invention"].includes(d.kind), d.id ?? d.title); if (d.kind === "history") assert.ok(d.source, d.id ?? d.title); }
});
test("every season has its scene, wherever Dion is", () => {
  for (const d of H.SCENES) assert.ok(d.t! >= 0 && d.t! <= H.LANDS + H.STAYS);
  // Season 13 is the landing, which the rules write themselves. With no Dion in season 1 an ordinary visitor comes.
  for (let t = 2; t <= 16; t++) for (const st of ["table", "exile", "dead"] as const) { const s = first(3); s.t = t; s.men.dion.status = st; assert.ok(H.sceneFor(s) || t === H.LANDS, `season ${t}, Dion ${st}`); }
});
test("whoever you drove out is the one who comes", () => {
  const s = first(6); assert.equal(H.leader(s), "exiles"); s.t = H.LANDS; assert.equal(H.leader(s), "callippus");
  s.t = 3; G.exile(s, "heracleides"); assert.equal(H.leader(s), "heracleides"); const storm = s.storm; G.exile(s, "dion"); assert.equal(H.leader(s), "dion"); assert.ok(s.storm > storm, "Dion brings men with him");
});
test("nobody marches from Syracuse in this reign", () => {
  const s = first(2); for (const t of Object.keys(s.towns)) assert.ok(!G.canMarch(s, t), t);
});
test("nobody comes back for an answer after years have gone by", () => {
  let asked = 0; const block = (t: number) => (t < 8 ? 0 : t < 12 ? 1 : 2);
  for (let i = 1; i <= 25; i++) { const from: Record<string, number> = {}; run(i, BOTS.find((b) => b.id === "careful")!, "learn", false, (s) => { const sc = s.phase === "scene" ? s.scenes[0] : null; if (sc?.kind !== "ask" || sc.id === "postern" || !sc.who) return; if (sc.id === "ask") { asked++; from[sc.who] = s.t; } else assert.equal(block(from[sc.who]), block(s.t), `${sc.who} asked in ${from[sc.who]} and came back in ${s.t}`); }); }
  assert.ok(asked > 10, `${asked}`);
});
test("a wedding can't hold Dion, and at might 9 he wants your chair", () => {
  const s = first(4); assert.match(G.decreeInfo(s, { kind: "bind", who: "dion" }).why ?? "", /sister's husband/); assert.ok(G.decreeInfo(s, { kind: "oath", who: "dion" }).ok);
  s.men.dion.might = 9; G.endSeason(s); assert.equal(s.men.dion.want, "power"); assert.ok(s.steps.some((x) => x.title === "Dion thinks that he could do it better"));
  s.men.dion.want = "safety"; assert.equal(H.turnsAt(s), 12);
});
test("while years go by, a man you've tied does well and the others forget you", () => {
  const s = first(4); s.t = 7; for (const id of G.table(s)) if (id !== "timocrates") s.men[id].oath = false; s.men.timocrates.oath = true; assert.ok(H.act.news(s)[0].title.startsWith("Five years"));
  G.endSeason(s); const x = s.steps.find((q) => /your own men do well/.test(q.title)), y = s.steps.find((q) => /others forget you/.test(q.title)); assert.deepEqual(x?.delta, ["Timocrates: might +1"]); assert.ok(y && y.delta!.length >= 3 && !y.delta!.some((d) => d.startsWith("Timocrates")));
});
test("the season list never sends your one order to two different men", () => {
  for (let i = 1; i <= 12; i++) run(i, BOTS.find((b) => b.id === "careful")!, "learn", false, (s) => { if (s.phase !== "plan" || s.decreeUsed) return; const a = H.act.agenda(s)[0]; if (a) assert.equal(a.face, C.loosest(s)[0].id); });
});
test("a man who takes a choice badly or well can say which choice it was", () => {
  for (const d of story.scenes as any[]) for (const o of d.options) if ((o.fx ?? []).some((f: any[]) => /^love/.test(f[0]))) assert.match(o.deed ?? "", /^you /, `${d.id}: ${o.label}`);
});
test("nothing that Dion was waiting to say is said after he's gone", () => {
  const s = H.newGame(4, "learn"); while (s.scenes.length && s.phase !== "plan") { G.choose(s, 0); G.next(s); }
  s.flags.asks = { live: { who: "dion", want: "power", t: 1, due: 3, stage: "put off" }, last: 1, log: {}, when: {} };
  s.scenes = [{ kind: "realm", id: "x", title: "", text: "", options: [] }, { kind: "ask", id: "demand", who: "dion", title: "", text: "", options: [] }] as any;
  G.exile(s, "dion"); assert.equal(s.scenes.length, 1); assert.equal(s.flags.asks.live, null);
});
test("in exile Dion works on the man you hold least, and a man you hold brings you the letter", () => {
  for (const held of [true, false]) {
    const s = H.newGame(4, "learn"); while (s.scenes.length && s.phase !== "plan") { G.choose(s, 0); G.next(s); }
    s.scenes = []; G.exile(s, "dion"); s.t = 7; for (const id of G.table(s)) { s.men[id].love = held ? 5 : -2; s.men[id].owes = 0; s.flags.father[id] = 0; s.men[id].mood = undefined; s.men[id].want = "respect"; s.men[id].seen = 7; }
    s.guard = 99; G.endSeason(s); const x = s.steps.find((q) => q.kind === "abroad")!; assert.ok(x); assert.equal(!!x.good, held); assert.doesNotMatch(x.title + x.text, /[{}]/);
  }
});
test("no scene speaks of a wife you sent away, a Plato you never sent for, or a dead Timocrates", () => {
  const s = H.newGame(4, "learn"); while (s.scenes.length && s.phase !== "plan") { G.choose(s, 0); G.next(s); }
  G.exile(s, "dion"); s.men.timocrates.status = "dead"; s.flags.did = { wifesent: 11 };
  const show = (t: number) => { s.t = t; s.scenes = []; H.act.open!(s); const x = s.scenes[0]; return `${x.title} ${x.text} ${x.options.map((o) => `${o.label} ${o.after}`).join(" ")}`; };
  assert.doesNotMatch(show(10), /Plato/); assert.doesNotMatch(show(11), /Timocrates/); assert.doesNotMatch(show(12), /his wife/); assert.doesNotMatch(show(14), /his wife and/);
});
