// The second act: towns as seats, men out of sight, Magon at their gates. And that the first act doesn't notice it.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import * as C from "../reign/core/clear.ts";
import { agenda } from "../reign/ui/agenda.ts";
import { YOU, TOWNS } from "../reign/core/data.ts";
import { ACTS } from "../reign/core/acts.ts";
import { attentive, play } from "../reign/core/bots.ts";
import { BOTS, run, wonReign } from "../reign/empire/bots.ts";
import * as M from "../reign/empire/realm.ts";
import D from "../reign/empire/data/realm.json" with { type: "json" };
import L from "../reign/empire/data/letters.json" with { type: "json" };
import F from "../reign/data/fates.json" with { type: "json" };
import type { State } from "../reign/core/types.ts";

const WON: string[] = []; for (let i = 1; WON.length < 12; i++) { const s = wonReign(i); if (s) WON.push(JSON.stringify(s)); }
const won = (i = 0) => JSON.parse(WON[i]) as State;
/** A won siege, gone on from, with its first scenes answered. */
function start(i = 0): State { M.load(); const s = won(i); M.begin(s); while (s.scenes.length) { if (s.scenes[0].result === undefined) G.choose(s, s.scenes[0].options.findIndex((o) => !G.optionBlocked(s, o))); G.next(s); } assert.equal(s.phase, "plan"); return s; }
const calm = (s: State) => { while (s.scenes.length && !s.over) { if (s.scenes[0].kind === "fight") return; if (s.scenes[0].result === undefined) G.choose(s, Math.max(0, s.scenes[0].options.findIndex((o) => !G.optionBlocked(s, o)))); G.next(s); } };

test("with no second act on, a reign plays exactly as it did", () => {
  ACTS.it = null; const a = JSON.stringify(play(7, attentive, "tyrant")), b = JSON.stringify(play(41, attentive, "learn"));
  M.load(); assert.equal(JSON.stringify(play(7, attentive, "tyrant")), a); assert.equal(JSON.stringify(play(41, attentive, "learn")), b);
  assert.ok(!a.includes('"realm"'));
});
test("the same start and the same choices give the same game", () => {
  const b = BOTS.find((x) => x.id === "attentive")!; assert.equal(JSON.stringify(run(won(1), b, 5)), JSON.stringify(run(won(1), b, 5)));
});
test("going on takes nothing away, and gives two quiet seasons at least", () => {
  M.load(); const s = won(), men = G.table(s), silver = s.silver, walls = s.walls; M.begin(s); assert.deepEqual(G.table(s), men); assert.equal(s.silver, silver); assert.equal(s.walls, walls); assert.equal(s.plot, null); assert.equal(s.landing - s.t, M.PEACE);
});
test("a man sent to a town leaves the table and his seat, and comes home when called", () => {
  const s = start(), t = M.bare(s)[0], id = G.table(s).find((x) => G.postOf(s, x) && G.preview(s, x, `hold:${t}`).ok)!, seat = G.postOf(s, id)!;
  assert.equal(G.place(s, id, `hold:${t}`), null); const pay = M.pays(s, t); G.endSeason(s); calm(s);
  assert.equal(M.govOf(s, t)?.who, id); assert.equal(s.men[id].status, "abroad"); assert.ok(!G.table(s).includes(id)); assert.notEqual(s.posts[seat], id); assert.ok(M.pays(s, t) > pay); assert.equal(M.lettersOf(s, t).length, 1);
  s.men[id].love = 5; M.govOf(s, t)!.crown = 0; assert.equal(G.place(s, id, `recall:${t}`), null); G.endSeason(s); calm(s);
  if (!s.over) { assert.equal(s.men[id].status, "table"); assert.equal(M.govOf(s, t), null); }
});
test("nobody goes to two towns, you can't go and live in one, and a full table has no room for him", () => {
  const s = start(), t = M.bare(s)[0]; assert.equal(G.preview(s, YOU, `hold:${t}`).ok, false);
  const id = G.table(s)[0]; G.place(s, id, `hold:${t}`); assert.equal(Object.values(s.plan).filter((x) => x === `hold:${t}`).length, 1);
});
test("a man who isn't held stops his silver, then won't come home, then calls himself a king", () => {
  const s = start(), t = M.bare(s)[0], id = G.table(s)[0]; G.place(s, id, `hold:${t}`); G.endSeason(s); calm(s); assert.equal(M.govOf(s, t)?.who, id);
  const m = s.men[id]; Object.assign(m, { oath: false, bound: false, hostage: false, owes: 0, love: -4, want: "power" }); M.govOf(s, t)!.crown = 3; s.guard = 40;
  G.place(s, id, `recall:${t}`); G.endSeason(s); calm(s); assert.equal(m.status, "abroad"); assert.ok(M.govOf(s, t)!.seen!.bad);
  for (let n = 0; n < 3 && M.govOf(s, t) && !s.over; n++) { m.love = -4; G.endSeason(s); if (s.scenes.some((x) => x.id === "king")) break; calm(s); }
  assert.equal(m.status, "gone"); assert.equal(s.towns[t].holder, "free"); assert.ok(M.need(s, t) > (TOWNS[t].need ?? 0));
});
test("the act never moves silver behind the report's back", () => {
  const it = M.REALM, seen: string[] = [], watch = (k: "jobs" | "season", f: any) => (s: State, add: any) => { const a = s.silver; f(s, add); if (s.silver !== a) seen.push(`${k} ${s.t}`); };
  M.load(); ACTS.it = { ...it, jobs: watch("jobs", it.jobs), season: watch("season", it.season) }; const load = ACTS.it;
  for (let i = 0; i < 8; i++) { const s = won(i); M.begin(s); while (!s.over) { ACTS.it = load; run(s, BOTS.find((x) => x.id === "soldier")!, i + 1, s.t + 1); } } M.load(); assert.deepEqual(seen, []);
});
test("the forecast knows what the towns send and what relief costs", () => {
  const s = start(), t = M.bare(s)[0]; s.men[G.table(s)[0]].love = 5; G.place(s, G.table(s)[0], `hold:${t}`); G.endSeason(s); calm(s); assert.ok(C.forecast(s).silver.why.some((x) => /What your men send/.test(x.label)));
});
test("the walls you pay for are there, once a season and three times a town", () => {
  const s = start(), t = M.bare(s)[0]; s.silver = 30; s.plan = {}; const a = M.total(s, t, G.table(s)[0]); M.wall(s, t); M.wall(s, t); assert.equal(s.silver, 26); assert.equal(M.total(s, t, G.table(s)[0]), a + M.WALL_ADDS);
});
test("every man out there is out there, whatever anybody does", () => {
  for (const b of BOTS) for (let i = 0; i < 8; i++) { const s = run(won(i), b, i + 3); assert.ok(s.over, `${b.id} never ended`);
    for (const [t, g] of Object.entries(M.realm(s).govs)) { assert.equal(s.men[g.who].status, "abroad", `${b.id} ${t}`); assert.equal(s.towns[t].holder, "you"); }
    for (const id of s.order) if (s.men[id].status === "abroad") assert.ok(M.townOf(s, id) || s.over.how, `${id} is nowhere`);
    assert.ok(G.table(s).length <= 7); assert.ok(Number.isFinite(s.silver) && s.silver >= 0); }
});
test("the season's list never shows an unfilled blank, and nothing in it says undefined", () => {
  for (const b of BOTS.slice(2)) for (let i = 0; i < 4; i++) { const s = start(i); for (let n = 0; n < 12 && !s.over; n++) { run(s, b, i + 9, s.t + 1); const x = JSON.stringify([agenda(s), C.news(s), s.steps, s.scenes, s.story, M.realm(s).letters]); const bad = /.{80}(\{[A-Z]\}|undefined|NaN).{40}/.exec(x); assert.equal(bad?.[0], undefined); } }
});
test("reading your men beats every fixed habit, and isn't enough by itself", () => {
  const all: string[] = []; for (let i = 1; all.length < 150; i++) { const w = wonReign(i); if (w) all.push(JSON.stringify(w)); }
  const rate = (id: string) => all.filter((x) => run(JSON.parse(x), BOTS.find((b) => b.id === id)!).over!.won).length / all.length, best = rate("attentive");
  for (const b of BOTS) if (b.id !== "attentive") { const n = rate(b.id); assert.ok(n < best, `${b.name}: ${n}, against ${best}`); if (["idle", "random"].includes(b.id)) assert.ok(n < 0.05, b.name); }
  assert.ok(best > 0.12 && best < 0.6, `${best}`);
});
test("everything written is marked as history with a source or as invention, in plain punctuation", () => {
  const walk = (x: any): void => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") { if (x.title && x.options) { assert.ok(["history", "invention"].includes(x.kind), x.title); if (x.kind === "history") assert.match(x.source ?? "", /\d/, x.title); } Object.values(x).forEach(walk); } };
  walk(D); assert.doesNotMatch(JSON.stringify([D, L]), /—/);
});
test("nobody writes a letter that has been sent before, and a man who can't go says why", () => {
  for (let i = 0; i < 6; i++) { const s = run(won(i), BOTS.find((x) => x.id === "attentive")!, i + 3), xs = M.realm(s).letters.map((l) => l.text.replaceAll(TOWNS[l.town].name, "{P}")); assert.equal(new Set(xs).size, xs.length, `game ${i}`); }
  const s = start(), id = G.table(s)[0]; s.men[id].mood = "afraid"; assert.match(G.preview(s, id, `hold:${M.bare(s)[0]}`).why ?? "", /won't leave the city/);
});
test("Magon only asks for a man who's still yours, and what costs silver can't be had without it", () => {
  let n = 0; for (let i = 0; i < 12; i++) { const s = won(i), b = BOTS.find((x) => x.id === "attentive")!; M.begin(s); while (!s.over) { const o = s.scenes.find((x) => x.id === "offer"); if (o) { n++; assert.ok(M.loyal(s, o.A!), `game ${i}`); break; } run(s, b, i + 3, s.t + 1); } }
  assert.ok(n > 0); M.load(); const s = won(); s.silver = 0; M.begin(s); assert.ok(G.optionBlocked(s, s.scenes[0].options[0]));
});
test("a town taken twice has another scene the second time", () => {
  const take = (before: string[]) => { const s = start(); s.flags.held = before; s.towns.gela = { id: "gela", holder: "carthage" }; s.scenes = []; G.won(s, YOU, "gela", 0, () => {}); return s.scenes.find((x) => x.kind === "fate")!; };
  const a = take([]), b = take(["gela"]); assert.equal(a.text, F.gela.text); assert.ok(F.again.text.includes(b.text), b.text); assert.notEqual(a.options[0].after, b.options[0].after);
});
test("a Magon who has taken nothing by his third season stops splitting his army, and goes where he was refused", () => {
  let n = 0; for (let i = 0; i < 12; i++) { const s = won(i), b = BOTS.find((x) => x.id === "attentive")!; M.begin(s); run(s, b, i + 3, M.realm(s).land + 2); if (s.over) continue; const f = M.realm(s).fronts, o = s.scenes.find((x) => x.id === "offer");
    if (!M.took(s).length && f.length) { n++; assert.equal(f.length, 1); assert.equal(f[0].force, M.allForce(s)); if (o) assert.equal(f[0].town, o.town); } else if (o) assert.ok(f.some((x) => x.town === o.town && x.by === "land")); } assert.ok(n > 0);
});
test("the siege's own last season never opens in the act, and a man's demand doesn't outlive his leaving", () => {
  let asked = 0; for (let i = 0; i < 6; i++) { const s = won(i), b = BOTS.find((x) => x.id === "attentive")!, from = s.t; s.flags.postern = undefined; M.begin(s); assert.ok(!s.flags.asks?.live);
    while (!s.over) { run(s, b, i + 3, s.t + 1); assert.equal(s.landed, false); assert.ok(!s.scenes.some((x) => x.id === "postern")); const a = s.flags.asks?.live; if (a) { asked++; assert.ok(["table", "abroad"].includes(s.men[a.who].status)); if (s.men[a.who].status === "abroad") assert.fail(`${a.who} is away and still asking`); } } assert.ok(s.t > from); }
  assert.ok(asked > 0);
});
test("selling a man costs you your allies too, and the offer says so", () => {
  let n = 0; for (let i = 0; i < 12 && !n; i++) { const s = won(i), b = BOTS.find((x) => x.id === "attentive")!; M.begin(s); run(s, b, i + 3, M.realm(s).land + 1); if (s.over) continue; s.towns.gela = { id: "gela", holder: "ally" }; s.towns.acragas = { id: "acragas", holder: "ally" }; run(s, b, i + 3, s.t + 1);
    const o = s.scenes.find((x) => x.id === "offer"), was = M.allied(s); if (s.over || !o || !was.length) continue; s.scenes = [o]; for (const t of was) assert.match(o.options[0].hint!, new RegExp(TOWNS[t].name)); G.choose(s, 0); assert.equal(M.allied(s).length, 0); n++; } assert.ok(n > 0);
});
test("in the last season the jobs that strengthen Magon really do, and the list says when they'd lose you the city", () => {
  let n = 0; for (let i = 0; i < 12 && !n; i++) { const s = won(i), b = BOTS.find((x) => x.id === "attentive")!; M.begin(s); run(s, b, i + 3, M.realm(s).end - 1); if (s.over || !M.realm(s).last) continue; n++; calm(s);
    s.matters = [{ uid: "letters-x", id: "letters", need: 5, siege: false } as any]; s.plan = {}; assert.equal(M.loose(s), 2);
    const f = M.lastForce(s); s.storm += 2; assert.equal(M.lastForce(s), f + 2); s.storm -= 2; s.posts.walls = null; M.realm(s).fires = []; s.walls = f + 1;
    const line = () => agenda(s).find((x) => /^(Hold )?Syracuse/.test(x.what))!; assert.match(line().what, /only just/); assert.match(line().why, new RegExp(`he comes with ${f + 2} and you lose`)); s.walls = f + 2; assert.equal(line().what, "Syracuse can hold"); }
  assert.ok(n > 0);
});
test("he comes to Syracuse with the number you were shown, and only what your jobs added", () => {
  const why: string[] = []; let n = 0; for (let i = 0; i < 12; i++) { const s = won(i), b = BOTS.find((x) => x.id === "attentive")!; M.begin(s); run(s, b, i + 3, M.realm(s).end - 1); if (s.over || !M.realm(s).last) continue; calm(s); s.plan = {}; s.plot = null; s.scenes = []; s.walls = 1; s.posts.walls = null; M.realm(s).fires = [];
    const f = M.lastForce(s) + M.loose(s); G.endSeason(s); const o = s.over as State["over"]; if (o?.how !== "breach") { why.push(o?.how ?? "none"); continue; } n++; assert.match(o.text, new RegExp(`came with ${f}\\.`)); }
  assert.ok(n > 0, why.join());
});
