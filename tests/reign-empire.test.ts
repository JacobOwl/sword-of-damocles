import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import * as G from "../reign/core/engine.ts";
import * as B from "../reign/core/bots.ts";
import * as M from "../reign/empire/core.ts";
import * as C from "../reign/empire/crowns.ts";
import * as D from "../reign/empire/end.ts";
import { BOTS, run, wonReign } from "../reign/empire/bots.ts";
import type { State } from "../reign/core/types.ts";

const won: string[] = []; for (let i = 1; won.length < 14; i++) { const s = wonReign(i); if (s) won.push(JSON.stringify(s)); }
const start = (i = 0): State => JSON.parse(won[i]);
const ended = BOTS.flatMap((b) => won.map((w) => run(JSON.parse(w), b)));
/** A won reign with the first scenes answered, ready to plan. */
function ready(i = 0) { const s = start(i); M.begin(s); for (let n = 0; n < 40 && (s.scenes.length || M.emp(s).scenes.length); n++) { const q = M.answered(s) ? M.emp(s).scenes[0] : s.scenes[0] ?? M.emp(s).scenes[0]; q.result !== undefined ? M.next(s) : M.choose(s, 0); } return s; }

test("empire: it only begins on a reign that has won", () => {
  const s = start(); assert.ok(M.canBegin(s)); M.begin(s); assert.ok(!M.canBegin(s)); assert.ok(!M.canBegin(G.newGame(5, "tyrant", false)));
});
test("empire: every scripted reign reaches an end inside the years there are", () => {
  for (const s of ended) { const e = M.emp(s); assert.ok(e.over, `${s.seed} never ended`); assert.ok(e.turn <= M.LAST); assert.ok(e.over!.rows.some((r) => r.id === "syracuse")); assert.ok(e.over!.epithet); }
});
test("empire: the same save and the same answers give the same reign", () => { const b = BOTS[BOTS.length - 1]; assert.equal(JSON.stringify(run(start(2), b)), JSON.stringify(run(start(2), b))); });
test("empire: a save in the middle can be written out and read back", () => {
  const b = BOTS[BOTS.length - 1], a = run(start(1), b, 9, 4), c: State = JSON.parse(JSON.stringify(a)); assert.equal(JSON.stringify(run(a, b, 9)), JSON.stringify(run(c, b, 9)));
});
test("empire: numbers stay in range and nobody is in two places", () => {
  for (const s of ended) { const e = M.emp(s); for (const k of ["people", "dread"] as const) assert.ok(s[k] >= 0 && s[k] <= 10); assert.ok(s.silver >= 0 && s.army >= 0 && s.ships >= 0 && e.name >= 0 && e.name <= 10); const govs = Object.values(s.plan).filter((x) => x.startsWith("gov:")); assert.equal(new Set(govs).size, govs.length); for (const p of Object.values(e.places)) if (p.king) assert.notEqual(s.men[p.king].status, "table"); }
});
test("empire: no story, scene or letter shows a placeholder or an id", () => {
  for (const s of ended) { const x = JSON.stringify([s.story, M.emp(s).over, M.emp(s).letters.map((l) => [l.text, l.sure]), M.emp(s).steps]); assert.doesNotMatch(x, /\{[A-Z]\}|undefined|NaN|\[object/); }
});
test("empire: everything marked history names its source, and every item says which it is", () => {
  const dir = "reign/empire/data"; let n = 0;
  const walk = (o: any, f: string) => { if (!o || typeof o !== "object") return; if (o.kind === "history" || o.kind === "invention") { n++; if (o.kind === "history") assert.ok(o.source, `${f}: ${o.id} has no source`); } Object.values(o).forEach((v) => walk(v, f)); };
  for (const f of readdirSync(dir)) walk(JSON.parse(readFileSync(`${dir}/${f}`, "utf8")), f); assert.ok(n > 40);
  for (const j of Object.values(M.JOBS)) assert.ok(["history", "invention"].includes(j.kind), j.id);
});
test("empire: distance loosens a man, and out of sight means you can't read him", () => {
  const s = ready(), id = M.atHome(s)[0]; s.silver = 20; M.emp(s).places.acragas.holder = "you"; M.emp(s).places.lissus.holder = "you";
  assert.equal(M.farChain(s, id, "acragas") - M.farChain(s, id, "lissus"), 2); assert.equal(M.send(s, id, "gov:lissus"), null); s.men[id].seen = -1; assert.equal(M.reading(s, id).label, "Out of sight");
});
test("empire: the evidence never clears the man who means to be king, and always leaves more than one man after the first sign", () => {
  let seen = 0; for (const w of won) { const s: State = JSON.parse(w), b = BOTS[2]; M.begin(s); for (let t = 1; t < 9 && !M.emp(s).over; t++) { run(s, b, 3, t); const c = C.crownOf(s); if (!c) continue; seen++; assert.ok(!c.clear.includes(c.who)); if (!c.known && c.traces.length === 1 && G.table(s).length >= 4) assert.ok(C.suspects(s).length >= 2, `${s.seed}`); } } assert.ok(seen > 5);
});
test("empire: an army and an envoy don't go to the same town", () => {
  const s = ready(3), [a, b] = M.atHome(s); s.army = 14; s.silver = 20; M.emp(s).places.messana.holder = "free"; assert.equal(M.send(s, a, "talk:messana"), null); assert.equal(M.send(s, b, "war:messana"), null); assert.equal(s.plan[a], undefined);
});
test("empire: when you die the debts and the fear go, and the oath and the marriage stay", () => {
  const s = ready(), id = M.atHome(s)[0], m = s.men[id]; M.emp(s).places.acragas.holder = "you"; M.send(s, id, "gov:acragas"); Object.assign(m, { love: 0, owes: 5, oath: false, bound: false, hostage: false, falseOath: false }); s.dread = 0;
  const at = () => D.reckon(s, "boy", true).find((r) => r.id === "acragas")!.score, low = at(); m.owes = 0; assert.equal(at(), low); m.oath = true; assert.equal(at(), low + 2); m.bound = true; assert.equal(at(), low + 4);
});
test("empire: no scripted routine wins more than two in three, and doing nothing never wins", () => {
  for (const [i, b] of BOTS.entries()) { const n = ended.slice(i * won.length, (i + 1) * won.length).filter((s) => M.emp(s).over!.won).length / won.length; assert.ok(n < 0.67, `${b.name} wins ${n}`); if (b.id === "idle") assert.equal(n, 0); }
});
test("empire: loading it leaves the first act as it was", () => {
  const s = B.play(11, B.attentive, "tyrant"); assert.ok(s.over); assert.ok(!Object.keys(s.towns).some((t) => t in M.PLACES && !["acragas", "messana"].includes(t)));
});

test("what came of an answer is read before the scenes it set going", () => {
  const s = ready(); const id = G.table(s)[0];
  M.emp(s).scenes = [{ kind: "court", title: "t", text: "t", art: "dagger", roles: {}, options: [{ label: "go", fx: [["silver", 1]], after: "So." }] }];
  M.choose(s, 0); s.scenes = [{ kind: "news", title: "n", text: "n", options: [{ label: "ok", fx: [], after: "" }], who: id } as any];
  assert.equal(M.answered(s), true); M.next(s);
  assert.equal(M.answered(s), false); assert.equal(s.scenes.length, 1); assert.equal(M.emp(s).scenes.length, 0);
});

test("the plot is counted again when a man leaves it, and sending a stranger to it away gives nothing up", () => {
  const s = ready(); const [a, b] = G.table(s);
  s.plot = { members: [a, b], silver: 3, born: s.t, clues: [], reported: 0, known: [] }; M.recount(s); const full = s.plot.reported; assert.equal(full, M.plotNow(s));
  s.plot.members = [a]; M.recount(s); assert.ok(s.plot.reported < full); const one = s.plot.reported;
  const p = M.emp(s).places.messana; p.holder = "you"; p.since = M.emp(s).turn; s.plan[a] = "gov:messana"; M.recount(s); assert.equal(s.plot.reported, one, "an unknown plotter who was sent off still counts");
  s.plot.known = [a]; M.recount(s); assert.ok(s.plot.reported < one, "a known one doesn't");
});
test("a murdered man is told how his towns did, and doesn't win", () => {
  const s = ready(); const a = G.table(s)[0]; s.men[a].log.push({ t: s.t, love: -2, why: "you accused him of plotting, and he wasn't" } as any);
  D.end(s, "sword", "The sword falls", "x", [a]); const o = M.emp(s).over!; assert.equal(o.won, false); assert.match(D.verdict(s).text, /own bed/); assert.match(D.why(s, a), /plotter to his face/); assert.match(o.text, /[Yy]our son/);
});
