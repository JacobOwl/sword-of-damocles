// A man asks, then he demands, then he acts. One of them at a time, so that you can follow it.
import D from "../data/asks.json" with { type: "json" };
import { MEN, YOU, dateOf } from "./data.ts";
import * as G from "./engine.ts";
import * as C from "./clear.ts";
import type { Fx, Scene, State, Step, Want } from "./types.ts";

export interface Ask { who: string; want: Want; t: number; /** what you said the first time */ said?: "wait" | "no"; due: number; stage: "asked" | "put off" | "refused"; watcher?: string }
interface Book { live: Ask | null; last: number; log: Record<string, { want: Want; asked: number; said?: "wait" | "no"; refused?: number; given?: number }>; when: Record<string, number>; next?: string; lastWant?: Want }
const book = (s: State): Book => (s.flags.asks ??= { live: null, last: -9, log: {}, when: {} });
export const live = (s: State): Ask | null => (s.flags.asks as Book | undefined)?.live ?? null;
export const WANTS = D.wants as Record<Want, string>;
const season = (t: number) => dateOf(t).replace(/^./, (c) => c.toLowerCase()).replace(/ [\d/]+ BC$/, ""), when = (s: State, t: number) => (s.t - t >= 4 ? "a year ago" : `in the ${season(t)}`);
/** What it takes to keep him, the same number his panel shows. */
export const need = (s: State, id: string) => { const m = s.men[id]; return m.want === "power" && m.might >= 5 ? (m.might >= 8 ? 6 : 3) : 2; };
const at = (s: State, id: string) => s.men[id]?.status === "table";

/** He's come back, and he goes before anyone else. */
export const due = (s: State) => { const a = live(s); return !!a && a.stage === "put off" && s.t >= a.due; };
/** Who comes to you this season, if anyone does. */
export function open(s: State): Scene | null {
  if (C.shut(s, "ask") || s.t < 2) return null;
  const b = book(s), a = b.live;
  if (a) return at(s, a.who) && a.stage !== "refused" && s.t >= a.due ? demand(s, a) : null;
  if (s.landed || s.t - b.last < 2 || s.landing - s.t < 2) return null;
  const free = G.table(s).filter((x) => { const m = s.men[x]; return m.since < s.t - 1 && m.hurt <= s.t && m.might >= 3 && !m.bound && s.t - (b.when[x] ?? -9) >= 5 && s.plot?.free !== x && !s.plot?.known.includes(x); });
  const who = free.map((x) => ({ x, n: s.men[x].might + (s.men[x].want === "power" ? 2 : 0) - (s.men[x].want === b.lastWant ? 5 : 0) + (b.next === x ? 3 : 0) - (s.men[x].love >= 4 ? 3 : 0) + G.rnd(s) * 3 })).sort((p, q) => q.n - p.n)[0]?.x;
  if (!who) return null;
  const m = s.men[who], want: Want = m.want === "glory" && s.posts.army === who ? "respect" : m.want;
  m.wantKnown = true; b.lastWant = m.want; b.when[who] = s.t; b.log[who] = { want, asked: s.t };
  b.live = { who, want, t: s.t, due: 99, stage: "asked" };
  const d = D.ask[want][(s.seed + s.t) % 2], g = D.give[want];
  return { kind: "ask", id: "ask", A: who, who, title: fill(d.title, who), text: fill(d.text, who), art: d.art, options: [
    { label: g.label, fx: gift(s, who, want, false), ...cost(want, false), after: g.after, hint: after(s, who, gift(s, who, want, false)) },
    { label: D.wait.label, fx: [], hint: D.wait.hint, after: D.wait.after },
    { label: D.no.label, fx: [["love", "A", -1]], hint: "He'll be back for it, and sooner.", after: D.no.after, deed: D.no.deed },
  ] };
}
function demand(s: State, a: Ask): Scene {
  const t = G.table(s).filter((x) => x !== a.who), b = [...t].sort((p, q) => score(s, q) - score(s, p))[0]; a.watcher = b;
  const d = D.demand[a.want], g = D.yield[a.want], f = (x: string) => fill(x, a.who, b).replace(/\{WHEN\}/g, when(s, a.t)).replace(/\{SAID\}/g, a.said === "no" ? "you told him no" : "you told him \"not yet\"");
  return { kind: "ask", id: "demand", A: a.who, B: b, who: a.who, title: f(d.title), text: f(d.text), art: d.art, options: [
    { label: g.label, fx: gift(s, a.who, a.want, true, b), ...cost(a.want, true), after: f(g.after), hint: `${b ? `${G.short(b)} is watching, and he'll think less of you for it. ` : ""}${after(s, a.who, gift(s, a.who, a.want, true, b))}`, deed: "you gave way to a man who shouted at you" },
    ...(a.want === "silver" ? [] : [{ label: D.pay.label, fx: [["love", "A", -1], ["silver", -3]] as Fx[], cost: 3, after: D.pay.after, deed: D.pay.deed }]),
    { label: D.refuse.label, fx: [["love", "A", -2]], after: D.refuse.after, deed: D.refuse.deed, hint: `A man you refuse and don't hold will turn on you. ${after(s, a.who, [["love", "A", -2]])}` },
  ] };
}
/** How he'd stand once you'd given that answer, from what you can see. */
function after(s: State, id: string, fx: Fx[]): string {
  const sum = (k: string) => fx.filter((f) => f[0] === k && f[1] === "A").reduce((n, f) => n + +f[2], 0), k = C.risk(s, id, sum("love"), 0, sum("might")).k;
  const n = G.short(id); return k === "held" ? `After this you'd hold ${n}.` : k === "says" ? `After this you'd hold ${n}, if he means what he says.` : k === "could" ? `After this you couldn't be sure of ${n}.` : `After this ${n} would be ready to turn.`;
}
const score = (s: State, x: string) => s.men[x].might + (["respect", "glory", "power"].includes(s.men[x].want) ? 4 : 0);
const fill = (x: string, a: string, b?: string) => x.replace(/\{A\}/g, G.short(a)).replace(/\{B\}/g, b ? G.short(b) : "the porter");
const cost = (w: Want, hard: boolean) => { const n = w === "silver" ? (hard ? 5 : 3) : w === "people" ? (hard ? 4 : 3) : w === "respect" ? 2 : 0; return n ? { cost: n } : {}; };
/** What he gets, and what it does to you. */
function gift(s: State, id: string, w: Want, hard: boolean, b?: string): Fx[] {
  const c = cost(w, hard).cost, out: Fx[] = [["love", "A", hard ? 1 : 2]];
  if (w === "glory") { out.push(["might", "A", hard ? 2 : 1]); if (hard) out.push(["guard", -1]); }
  if (w === "silver") out.push(["might", "A", 1]);
  if (w === "respect") out.push(["might", "A", hard ? 2 : 1]);
  if (w === "safety") out.push(["guard", hard ? -2 : -1], ["dread", -1]);
  if (w === "people") { out.push(["people", hard ? 2 : 1]); if (hard) out.push(["might", "A", 1]); }
  if (w === "power") { out.push(["might", "A", hard ? 3 : 2]); if (hard) out.push(["guard", -1]); }
  if (c) out.push(["silver", -c]);
  if (hard && b) out.push(["love", "B", w === "respect" ? -2 : -1]);
  return out;
}
export function answer(s: State, sc: Scene, i: number) {
  const b = book(s), a = b.live; if (!a) return; const l = b.log[a.who], end = () => { b.live = null; b.last = s.t; };
  if (sc.id === "ask") {
    if (i === 0) { if (a.want === "glory") seat(s, a.who, sc); G.story(s, `${G.name(a.who)} ${ASKED[a.want]}, and you agreed.`); l.given = s.t; return end(); }
    a.said = l.said = i === 1 ? "wait" : "no"; a.stage = "put off"; a.due = s.t + (i === 1 ? 3 : 2); return;
  }
  const last = i === sc.options.length - 1;
  if (last) { l.refused = s.t; a.stage = "refused"; a.due = s.t + 1 + Math.floor(G.rnd(s) * 2); G.story(s, `${G.name(a.who)} ${ASKED[a.want]}, and asked again in front of everybody. You refused him.`, true); return; }
  if (i === 0) { if (a.want === "glory") seat(s, a.who, sc); b.next = a.watcher; l.given = s.t; G.story(s, `${G.name(a.who)} ${ASKED[a.want]}, and asked again in front of everybody. You gave way.`); }
  end();
}
/** Puts him in the army's seat now. Whoever had it finds out like everybody else. */
function seat(s: State, id: string, sc: Scene) {
  const old = G.postOf(s, id), was = s.posts.army, start = (s.flags.start ??= {}); if (was === id) return;
  if (old) { s.posts[old] = null; start[old] = null; }
  s.posts.army = id; delete s.plan[id]; s.men[id].tenure = 0;
  sc.resultFx = [...(sc.resultFx ?? []), `${G.short(id)} has the army`, ...(was ? [`${was === YOU ? "You lose" : `${G.short(was)} loses`} it`] : [])];
}
/** What he does with your answer, when the season ends. */
/** He's had it from you in the ordinary way: the army, or a favour this season. */
export function given(s: State): boolean {
  const a = live(s); return !!a && at(s, a.who) && (a.want === "glory" && s.posts.army === a.who || s.men[a.who].log.some((x) => x.t === s.t && x.love > 0 && /honoured|married|kept your promise/.test(x.why)));
}
export function close(s: State, add: (x: Step) => void) {
  const b = s.flags.asks as Book | undefined, a = b?.live; if (!b || !a) return;
  const end = () => { b.live = null; b.last = s.t; };
  if (!at(s, a.who)) return end();
  const m = s.men[a.who], n = G.short(a.who);
  // you can still give it to him in the ordinary way
  if (given(s)) { G.feel(s, a.who, 1, "you gave him what he'd asked for"); delete b.log[a.who]; add({ kind: "note", who: a.who, title: `${n} has what he asked for`, text: a.want === "glory" ? "He has the army, and he's stopped waiting for your answer." : "It wasn't quite the thing he'd named. He took it for an answer, and he's content.", delta: ["Heart +1"], good: true }); return end(); }
  if (a.stage !== "refused" || s.t < a.due) return;
  if (G.hold(s, a.who) >= need(s, a.who)) return end(); // he swallows it, and nobody tells you
  if ((G.has(s, a.who, "coward") || m.might <= 2) && MEN[a.who].faction !== "family") { G.defect(s, a.who); G.story(s, `${G.name(a.who)} left his house at night and went over to Carthage.`); add({ kind: "note", who: a.who, title: `${n} has gone over to Carthage`, text: fill(D.leaves, a.who), art: "warship", good: false }); return end(); }
  if (G.turnsOnYou(s, a.who, add)) end();
}
/** The history of it, in one or two sentences, for when he's caught or when he's killed you. */
export function history(s: State, id: string): string {
  const l = (s.flags.asks as Book | undefined)?.log[id]; if (!l) return "";
  if (l.given !== undefined) return s.men[id].love < 2 || s.men[id].want === "power" ? `${G.short(id)} ${ASKED[l.want]} in the ${season(l.asked)}, and you ${l.want === "safety" || l.want === "power" ? "did it" : "gave it to him"}${l.said ? " when he asked again" : ""}. It wasn't enough.` : "";
  if (l.refused === undefined) return "";
  return `${G.short(id)} ${ASKED[l.want]} in the ${season(l.asked)}, and you told him ${l.said === "no" ? "no" : "\"not yet\""}. In the ${season(l.refused)} he asked again in front of people, and you refused him.`;
}
const ASKED: Record<Want, string> = { glory: "asked you for the army", silver: "asked you for silver", respect: "asked you for a crown", safety: "asked you to move your soldiers", people: "asked you for bread for the city", power: "asked to be named second to you" };
