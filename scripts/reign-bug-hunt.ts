// The reign bug hunt: plays thousands of seeded reigns of Bonds of Adamant (reign/) with every scripted player and with
// players who do strange things, checks the game after every step, and lists every way it breaks. Report only: it
// imports reign/core and changes nothing there. Every reign is fixed by its setup and its seed, so any reign replays.
//   node scripts/reign-bug-hunt.ts                                   the full run (about 20,000 reigns) and the findings
//   node scripts/reign-bug-hunt.ts --scale 0.05                      a twentieth of the reigns, for a quick look
//   node scripts/reign-bug-hunt.ts --one tyrant:rise:full:chaos --seed 17    replay one reign, print every problem
//   node scripts/reign-bug-hunt.ts --one tyrant:rise:full:chaos --seed 17 --log   the same, with the story and steps
//   node scripts/reign-bug-hunt.ts --shrink                          shrink each failure in the last run's findings
// Set HUNT_STACK=1 to print the full trace of a crash.
// A setup is mode:rise:staged:player. mode is learn, tyrant or damocles; rise is "rise" (the opening scenes) or
// "norise"; staged is "staged" (the gentle first reign) or "full"; player is a scripted player (see PLAYERS).
// Writes findings.json and findings.md to --out (default docs/playtests/2026-12-29-bug-hunt). The files depend only on
// the code, the data and the options; times go to the console.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as G from "../reign/core/engine.ts";
import * as R from "../reign/core/rivals.ts";
import * as W from "../reign/core/works.ts";
import * as T from "../reign/core/ties.ts";
import * as A from "../reign/core/asks.ts";
import * as C from "../reign/core/clear.ts";
import * as P from "../reign/core/sparta.ts";
import * as E from "../reign/core/enemy.ts";
import { BOTS, allSpots } from "../reign/core/bots.ts";
import { fightBot } from "../reign/core/battle.ts";
import { MEN, TOWNS, POSTS, YOU } from "../reign/core/data.ts";
import { obituary } from "../reign/core/obituary.ts";
import { strike } from "../reign/core/coins.ts";
import type { State, Decree, Call, Mode } from "../reign/core/types.ts";

// ---------- Setups ----------
export const MODES: Mode[] = ["tyrant", "learn", "damocles"];
export interface Setup { mode: Mode; rise: boolean; staged: boolean; player: string }
export const specOf = (x: Setup) => `${x.mode}:${x.rise ? "rise" : "norise"}:${x.staged ? "staged" : "full"}:${x.player}`;
export function setupOf(spec: string): Setup {
  const [mode, rise, staged, player] = spec.split(":");
  if (!MODES.includes(mode as Mode) || !["rise", "norise"].includes(rise) || !["staged", "full"].includes(staged) || !playerById(player)) throw new Error(`bad setup "${spec}": write mode:rise|norise:staged|full:player`);
  return { mode: mode as Mode, rise: rise === "rise", staged: staged === "staged", player };
}

// ---------- Players ----------
type Rnd = () => number;
interface Notes {
  problems: Problem[]; t: number; budget: number; acts: number; actsAt: number; cycles: number; fixed?: string; didAt?: number;
  checks: boolean; // false in the unchecked replays: a player that checks things must not read differently there
}
interface Player { id: string; summary: string; scene: (s: State, r: Rnd, g: Notes) => number; plan: (s: State, r: Rnd, g: Notes) => void; ruleOn: (s: State, r: Rnd, g: Notes) => boolean }
const pick = <T,>(xs: T[], r: Rnd): T | undefined => (xs.length ? xs[Math.floor(r() * xs.length)] : undefined);
const okIdx = (s: State) => (s.scenes[0]?.options ?? []).map((o, i) => (G.optionBlocked(s, o) ? -1 : i)).filter((i) => i >= 0);
const freeMen = (s: State) => [YOU, ...G.table(s)].filter((id) => !(id === YOU ? s.hurt > s.t : s.men[id].hurt > s.t));
const KINDS: Decree["kind"][] = ["honour", "bind", "oath", "hostage", "strip", "try", "example", "kill", "odds", "raise"];
const CALLS: Call[] = ["truth", "walk", "small"];
const legalSpots = (s: State, id: string) => allSpots(s).filter((x) => G.preview(s, id, x).ok);
/** A trial is the whole screen in the browser: nothing else can be done until it is judged or dropped. */
function settleTrial(s: State, r: Rnd, how: "random" | "first" | "last") {
  if (!s.trial) return;
  const vs = G.votes(s);
  if (how === "random") { for (const v of vs) { const x = r(); if (x < 0.25) G.callVote(s, v.id); else if (x < 0.4) G.buyVote(s, v.id); } if (r() < 0.3) G.dropTrial(s); }
  if (how === "last") for (const v of vs) G.buyVote(s, v.id);
  if (s.trial) G.judge(s);
}
function decreeAt(s: State, r: Rnd, k: Decree["kind"], who: string | undefined, other?: string) {
  if (!who) return;
  const d: Decree = k === "odds" ? { kind: k, who, other } : { kind: k, who };
  G.decree(s, d);
}
/** One random legal thing, of any kind there is. */
function randomAct(s: State, r: Rnd) {
  const t = G.table(s), x = r();
  if (x < 0.32) { const id = pick(freeMen(s), r); if (!id) return; if (r() < 0.1) { G.place(s, id, null); return; } const sp = pick(legalSpots(s, id), r); if (sp) G.place(s, id, sp); return; }
  if (x < 0.38) { const sp = pick(allSpots(s), r); if (sp) G.setBacking(s, sp, Math.floor(r() * 3)); return; }
  if (x < 0.43) { G.setWatch(s, r() < 0.2 ? null : pick(t, r) ?? null); return; }
  if (x < 0.62) { const k = pick(KINDS, r)!; const who = k === "raise" ? pick(G.candidates(s) ?? [], r) : pick(t, r), other = pick(t.filter((y) => y !== who), r); if (k === "odds" && !other) return; decreeAt(s, r, k, who, other); settleTrial(s, r, "random"); return; }
  if (x < 0.7) { const id = pick(t, r); if (id) G.callIn(s, id, pick(CALLS, r)!); return; }
  if (x < 0.74) { G.holdFeast(s); return; }
  if (x < 0.79) { const id = pick(t, r); if (id) R.accuse(s, id); return; }
  if (x < 0.85) { if (W.canStart(s)) W.start(s); else W.pay(s); return; }
  if (x < 0.91) { G.lend(s, pick(["walls", "ships"] as const, r)!, pick([2, -2, 1, 4, -1], r)!); return; }
  if (x < 0.95) { G.hire(s); return; }
  const id = pick(t, r); if (id) T.buyDebt(s, id);
}
function chaosPlan(s: State, r: Rnd, g: Notes) {
  if (g.actsAt !== s.t) { g.actsAt = s.t; g.acts = 0; g.budget = 2 + Math.floor(r() * 12); }
  while (s.phase === "plan" && !s.over && g.acts < g.budget) { g.acts++; randomAct(s, r); settleTrial(s, r, "random"); }
}
/** The fixed action of the "same" player, done once a season with the first man it can. */
const SAME = ["door", "march", "matter", "honour", "bind", "oath", "hostage", "strip", "try", "example", "kill", "odds", "raise", "truth", "walk", "small", "watch", "feast", "accuse", "work", "lend", "hire", "debt", "nothing"];
function sameAct(s: State, r: Rnd, g: Notes) {
  g.fixed ??= SAME[Math.floor(r() * SAME.length)];
  if (g.didAt === s.t) return; g.didAt = s.t;
  const t = G.table(s), first = t[0], f = g.fixed;
  if (f === "door") { const id = freeMen(s).find((x) => G.preview(s, x, "post:door").ok); if (id) G.place(s, id, "post:door"); }
  else if (f === "march") { const sp = allSpots(s).find((x) => x.startsWith("war:") || x === "camp"); if (sp && G.preview(s, YOU, sp).ok) G.place(s, YOU, sp); }
  else if (f === "matter") { const sp = allSpots(s).find((x) => x.startsWith("matter:")); if (sp && G.preview(s, YOU, sp).ok) G.place(s, YOU, sp); }
  else if ((KINDS as string[]).includes(f)) { if (f === "odds" && !t[1]) return; decreeAt(s, r, f as Decree["kind"], f === "raise" ? G.candidates(s)?.[0] : first, t[1]); settleTrial(s, r, "first"); }
  else if ((CALLS as string[]).includes(f)) { if (first) G.callIn(s, first, f as Call); }
  else if (f === "watch") G.setWatch(s, first ?? null);
  else if (f === "feast") G.holdFeast(s);
  else if (f === "accuse") { if (first) R.accuse(s, first); }
  else if (f === "work") { if (W.canStart(s)) W.start(s); else W.pay(s); }
  else if (f === "lend") G.lend(s, "walls", 2);
  else if (f === "hire") G.hire(s);
  else if (f === "debt") { if (first) T.buyDebt(s, first); }
}
function edgePlan(s: State, r: Rnd, g: Notes, last: boolean) {
  if (g.didAt === s.t) return; g.didAt = s.t;
  const ord = <T,>(xs: T[]) => (last ? xs.slice().reverse() : xs);
  for (const id of ord(freeMen(s))) { const sp = ord(legalSpots(s, id)).find((x) => !G.occupant(s, x)) ?? ord(legalSpots(s, id))[0]; if (sp) G.place(s, id, sp); if (s.phase !== "plan") return; }
  const t = ord(G.table(s));
  for (const k of ord(KINDS)) { const who = k === "raise" ? ord(G.candidates(s) ?? [])[0] : t[0]; if (who && G.decreeInfo(s, k === "odds" ? { kind: k, who, other: t[1] } : { kind: k, who }).ok && (k !== "odds" || t[1])) { decreeAt(s, r, k, who, t[1]); break; } }
  settleTrial(s, r, last ? "last" : "first");
  if (s.phase !== "plan") return;
  if (last) { G.hire(s); if (W.canStart(s)) W.start(s); else W.pay(s); if (s.phase === "plan") G.holdFeast(s); }
}
const careful = (id: string) => !["random", "autopilot", "idle"].includes(id);
const fromBot = (b: (typeof BOTS)[number]): Player => ({
  id: b.id, summary: `The game's own scripted player "${b.name}" (reign/core/bots.ts), as play() runs it, except that after a win it rules on (twice at most).`,
  scene: (s, r) => (s.scenes[0].kind === "fight" ? fightBot(s, r, careful(b.id)) : b.scene(s, r)), plan: (s, r) => b.plan(s, r), ruleOn: (_s, _r, g) => g.cycles < 2, // play() stops at the first ending; here a win is ruled on, up to twice
});
// The nonsense the masher sends. Each must be refused without changing the game; `ok` lists the calls where a change
// is the game's ordinary answer (none yet).
type Junk = [string, (s: State) => unknown];
const someone = (s: State, f: (st: string) => boolean) => Object.values(s.men).find((m) => f(m.status))?.id;
function junkPlan(s: State): Junk[] {
  const t = G.table(s), a = t[0], dead = someone(s, (x) => x !== "table"), cand = G.candidates(s)?.[0], out: Junk[] = [];
  out.push(["place an unknown man", (x) => G.place(x, "nobody", "post:door")]);
  if (dead) out.push(["place a fallen man in a seat", (x) => G.place(x, dead, "post:door")], ["send a fallen man to a job", (x) => { const sp = allSpots(x).find((y) => !y.startsWith("post:")); return sp && G.place(x, dead, sp); }]);
  if (a) for (const sp of ["post:nowhere", "matter:nothing", "war:nowhere", "talk:nowhere", "garbage", "war:syracuse", "camp", "talk:syracuse"]) out.push([`place a man on a spot that does not exist (${sp.split(":")[0]})`, (x) => G.place(x, a, sp)]);
  for (const k of KINDS) {
    if (dead) out.push([`order "${k}" on a fallen man`, (x) => G.decree(x, k === "odds" ? { kind: k, who: dead, other: a } : { kind: k, who: dead })]);
    out.push([`order "${k}" on a man who does not exist`, (x) => G.decree(x, { kind: k, who: "nobody", other: "nobody" })]);
  }
  if (a) out.push(["order \"raise\" on a man already at the table", (x) => G.decree(x, { kind: "raise", who: a })]);
  if (a) out.push(["order \"odds\" with nobody named as the other man", (x) => G.decree(x, { kind: "odds", who: a })]);
  if (a) out.push(["order \"odds\" with the same man twice", (x) => G.decree(x, { kind: "odds", who: a, other: a })]);
  if (a && dead) out.push(["order \"odds\" against a fallen man", (x) => G.decree(x, { kind: "odds", who: a, other: dead })]);
  if (a) out.push(["an order of a kind that does not exist", (x) => G.decree(x, { kind: "nonsense" as any, who: a })]);
  if (dead) out.push(["call in a debt from a fallen man", (x) => { x.men[dead].owes = Math.max(1, x.men[dead].owes); return G.callIn(x, dead, "truth"); }]);
  out.push(["call in a debt from a man who does not exist", (x) => G.callIn(x, "nobody", "truth")]);
  if (a) out.push(["call in a debt of a kind that does not exist", (x) => G.callIn(x, a, "nonsense" as any)]);
  if (!s.trial) { out.push(["call a vote with no trial", (x) => G.callVote(x, a ?? "nobody")], ["buy a vote with no trial", (x) => G.buyVote(x, a ?? "nobody")], ["judge with no trial", (x) => G.judge(x)], ["drop a trial that is not there", (x) => G.dropTrial(x)]); }
  out.push(["watch a man who does not exist", (x) => G.setWatch(x, "nobody")]);
  if (dead) out.push(["watch a fallen man", (x) => G.setWatch(x, dead)]);
  out.push(["back a spot that does not exist", (x) => G.setBacking(x, "garbage", 2)], ["back a spot with NaN", (x) => { const sp = allSpots(x)[0]; return sp && G.setBacking(x, sp, NaN); }]);
  out.push(["lend soldiers to the army itself", (x) => G.lend(x, "army" as any, 2)], ["lend NaN soldiers", (x) => G.lend(x, "walls", NaN)], ["lend a huge number of soldiers", (x) => G.lend(x, "walls", 1e9)]);
  out.push(["accuse a man who does not exist", (x) => R.accuse(x, "nobody")]);
  if (dead) out.push(["accuse a fallen man", (x) => R.accuse(x, dead)], ["buy the debt of a fallen man", (x) => T.buyDebt(x, dead)]);
  out.push(["buy the debt of a man who does not exist", (x) => T.buyDebt(x, "nobody")]);
  out.push(["rule on while the reign is not over", (x) => G.ruleOn(x)], ["close a scene when none is open", (x) => G.next(x)], ["answer a scene when none is open", (x) => G.choose(x, 0)]);
  return out;
}
function junkScene(s: State): Junk[] {
  const a = G.table(s)[0];
  return [
    ["answer a scene with a negative number", (x) => G.choose(x, -1)], ["answer a scene with a number past the last option", (x) => G.choose(x, 99)],
    ["answer a scene with NaN", (x) => G.choose(x, NaN)], ["answer a scene with a fraction", (x) => G.choose(x, 0.5)],
    ["end the season in the middle of a scene", (x) => G.endSeason(x)], ["close a scene before it is answered", (x) => (x.scenes[0]?.result === undefined ? G.next(x) : undefined)],
    ["place a man in the middle of a scene", (x) => a && G.place(x, a, "post:door")], ["give an order in the middle of a scene", (x) => a && G.decree(x, { kind: "honour", who: a })],
    ["call in a debt in the middle of a scene", (x) => a && G.callIn(x, a, "truth")], ["hold the feast in the middle of a scene", (x) => G.holdFeast(x)],
    ["hire in the middle of a scene", (x) => G.hire(x)], ["start a great work in the middle of a scene", (x) => W.start(x)],
  ];
}
/** Legal once, then the same call again: the second must be refused. */
function repeats(s: State): Junk[] {
  const t = G.table(s), a = t[0], cand = G.candidates(s)?.[0];
  const twice = (f: (x: State) => unknown): ((x: State) => unknown) => (x) => { f(x); const before = JSON.stringify(x); f(x); return JSON.stringify(x) === before ? "same" : "changed"; };
  const out: Junk[] = [["hold the feast twice", twice((x) => G.holdFeast(x))], ["hire twice in one season", twice((x) => G.hire(x))], ["pay for the great work twice in one season", twice((x) => W.pay(x))]];
  if (a) out.push(["honour a man twice in one season", twice((x) => G.decree(x, { kind: "honour", who: a }))], ...(s.men[a].owes === 1 ? [["call in the same debt twice", twice((x) => G.callIn(x, a, "truth"))] as Junk] : []), ["accuse the same man twice", twice((x) => R.accuse(x, a))]);
  if (cand) out.push(["raise a man twice in one season", twice((x) => G.decree(x, { kind: "raise", who: cand }))]);
  return out;
}
const toJ = (s: State) => JSON.stringify(s);
const restore = (s: State, j: string) => { for (const k of Object.keys(s)) delete (s as any)[k]; Object.assign(s, JSON.parse(j)); };
function mash(s: State, g: Notes, list: Junk[], twiceList = false) {
  for (const [what, f] of list) {
    const before = toJ(s); let res: unknown;
    try { res = f(s); } catch (e) { const err = e as Error; problem(g, `nonsense input throws an error: ${what}`, `${err.message} ${(err.stack ?? "").split("\n").find((l) => l.includes("/reign/"))?.trim() ?? ""}`, "masher"); restore(s, before); continue; }
    if (twiceList) { if (res === "changed") problem(g, `a repeated call is not refused: ${what}`, "the second call changed the saved game", "masher"); restore(s, before); continue; }
    const after = toJ(s);
    if (after !== before) { const d = firstDiff(JSON.parse(before), JSON.parse(after)); if (d) problem(g, `nonsense input changes the game: ${what}`, d, "masher"); }
    restore(s, before);
  }
}
export const PLAYERS: Player[] = [
  ...BOTS.map(fromBot),
  { id: "chaos", summary: "Random legal play everywhere: any unblocked answer to a scene, random seats and jobs, random orders of every kind, debts called in, trials with random votes then judged or dropped, feasts, accusations, great works, lending and hiring, the watch and silver backing. Rules on after a win.",
    scene: (s, r) => pick(okIdx(s), r) ?? 0, plan: chaosPlan, ruleOn: (s, r, g) => g.cycles < 3 && r() < 0.7 },
  { id: "same", summary: "Picks one action at the start (a seat, a march, a job, one kind of order, one kind of debt, the watch, the feast, an accusation, a great work, lending, hiring, buying a debt, or nothing) and does only that, every season, to the first man it can. Takes the first answer everywhere.",
    scene: (s) => okIdx(s)[0] ?? 0, plan: sameAct, ruleOn: (_s, _r, g) => g.cycles < 3 },
  { id: "last", summary: "Always the last choice: the last answer to every scene, each man to the last spot he can take, the last order that is allowed, every vote bought, then hires, builds and feasts.", scene: (s) => okIdx(s).at(-1) ?? 0, plan: (s, r, g) => edgePlan(s, r, g, true), ruleOn: (_s, _r, g) => g.cycles < 3 },
  { id: "first", summary: "Always the first choice, the same way as the last-choice player.", scene: (s) => okIdx(s)[0] ?? 0, plan: (s, r, g) => edgePlan(s, r, g, false), ruleOn: (_s, _r, g) => g.cycles < 3 },
  { id: "masher", summary: "Sends nonsense every season and in every scene (unknown men, fallen men, spots that don't exist, orders on men not at the table, answers out of range, the season ended in a scene, calls repeated), checks that each is refused without changing the game, then plays at random like chaos.",
    scene: (s, r, g) => { if (g.checks) mash(s, g, junkScene(s)); return pick(okIdx(s), r) ?? 0; },
    plan: (s, r, g) => { if (g.checks && g.didAt !== s.t) { g.didAt = s.t; mash(s, g, junkPlan(s)); mash(s, g, repeats(s), true); } chaosPlan(s, r, g); }, ruleOn: (s, r, g) => g.cycles < 3 && r() < 0.7 },
];
export const playerById = (id: string) => PLAYERS.find((p) => p.id === id);
// From simplest to busiest, for shrinking.
const SIMPLE = ["idle", "first", "last", "same", "autopilot", "random", "warpath", "generous", "attentive", "watchful", "chaos", "masher"];

// ---------- Problems ----------
export interface Problem { kind: string; text: string; t: number; where: string }
function problem(g: Notes, kind: string, text: string, where = "") { if (g.checks) g.problems.push({ kind, text: text.slice(0, 400), t: g.t, where }); }

/** Two saved games are the same if every saved value matches; a container made empty by a read counts as missing. */
export function firstDiff(a: unknown, b: unknown, path = "s", ignore: string[] = []): string | null {
  if (ignore.includes(path)) return null;
  const empty = (x: unknown) => x === undefined || x === null && false || (Array.isArray(x) && !x.length) || (!!x && typeof x === "object" && !Array.isArray(x) && !Object.keys(x as object).length);
  if (empty(a) && empty(b)) return null;
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || (a === null) !== (b === null)) return `${path}: ${JSON.stringify(a)?.slice(0, 100)} against ${JSON.stringify(b)?.slice(0, 100)}`;
  if (a && typeof a === "object") {
    const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
    for (const k of keys) { const d = firstDiff((a as any)[k], (b as any)[k], `${path}.${k}`, ignore); if (d) return d; }
    return null;
  }
  return a === b ? null : `${path}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`;
}

// ---------- Words the player must never see ----------
const NAMES = new Set([...Object.keys(MEN), ...Object.keys(TOWNS)]);
const BAD: [RegExp, string][] = [
  [/\bundefined\b/, "the word undefined"], [/\bNaN\b/, "NaN"], [/\[object/, "[object ...]"], [/\bInfinity\b/, "Infinity"], [/\bnull\b/, "the word null"],
  [/\{[A-Za-z]+\}/, "an unfilled {slot}"], [/\$\{/, "an unfilled ${...}"],
  [/\b(?:post|matter|war|talk|sign):[a-z]/, "a code id (post:, matter:, war:, talk:, sign:)"],
  [/\b[a-z]+[A-Z][A-Za-z]*\b/, "a code-style id (camelCase)"], [/\b[a-z]+_[a-z0-9_]+\b/, "a code-style id (snake_case)"], [/\b[a-z]+\d+[a-z]*\b/, "a code-style id (letters and a number)"],
  [/\S {2,}\S/, "a double space"], [/ [,.;:!?](?:\s|$)/, "a space before a stop"], [/(?<!\.)\.\.(?!\.)/, "two full stops"], [/(?:^|\s)[+−-]0\b(?!\.)/, "a change of zero (+0 or −0)"],
  [/^\s*$/, "an empty string"],
];
function words(g: Notes, seen: Set<string>, raw: unknown, where: string, emptyOk = false) {
  if (typeof raw !== "string") { if (raw !== undefined && raw !== null && typeof raw !== "number") problem(g, `player-facing text is not a string (in ${where})`, `${typeof raw}: ${JSON.stringify(raw)?.slice(0, 120)}`, where); return; }
  if (raw === "" && emptyOk) return;
  const key = `${where}\u0000${raw}`; if (seen.has(key)) return; seen.add(key);
  // A citation like "Diodorus 14.7 to 14.9" is fine.
  const t = raw.replace(/\b[A-Z][a-z]+\.? \d+(?:\.\d+)+/g, "Source");
  for (const [re, what] of BAD) { const m = t.match(re); if (m) problem(g, `player-facing text shows ${what} (in ${where})`, `"${t.slice(0, 240)}" [${m[0]}]`, where); }
  for (const w of t.match(/\b[a-z]+\b/g) ?? []) if (NAMES.has(w)) { problem(g, `player-facing text shows a name in lower case, as its code id (in ${where})`, `"${w}" in "${t.slice(0, 220)}"`, where); break; }
}
function wordsDeep(g: Notes, seen: Set<string>, v: unknown, where: string, skip: string[] = [], depth = 0) {
  if (depth > 8 || v == null) return;
  if (typeof v === "string") return words(g, seen, v, where, true);
  if (Array.isArray(v)) { for (const x of v) wordsDeep(g, seen, x, where, skip, depth + 1); return; }
  if (typeof v === "object") for (const [k, x] of Object.entries(v)) if (!skip.includes(k)) wordsDeep(g, seen, x, depth ? where : `${where} (${k})`, skip, depth + 1);
}
const FIGHT_SKIP = ["key", "id", "art", "stage", "kind", "who", "tag", "lead", "second", "other", "raw", "back", "town", "front", "lost", "source", "go", "end", "fx"];
function sceneWords(s: State, g: Notes, seen: Set<string>) {
  const sc = s.scenes[0]; if (!sc) return;
  const where = `a scene (${sc.kind})`;
  words(g, seen, sc.title, `${where}, its title`); words(g, seen, sc.text, `${where}, its text`, sc.kind === "fight");
  if (sc.result === undefined && !sc.options.length) problem(g, "a scene waits for an answer but offers none", `"${sc.title}" (${sc.kind}${sc.id ? ` ${sc.id}` : ""})`, where);
  else if (sc.result === undefined && !okIdx(s).length) problem(g, "a scene waits for an answer but every answer is blocked", `"${sc.title}" (${sc.kind}${sc.id ? ` ${sc.id}` : ""}): ${sc.options.map((o) => G.optionBlocked(s, o)).join(" / ")}`, where);
  const roles = { A: sc.A, B: sc.B, X: sc.X, K: sc.K, N: sc.N, W: sc.W } as any;
  for (const o of sc.options) {
    words(g, seen, o.label, `${where}, an answer`); words(g, seen, o.hint, `${where}, an answer's hint`, true); words(g, seen, o.after, `${where}, an answer's result`, true);
    words(g, seen, o.cost2, `${where}, an answer's cost`, true); if (o.blocked) words(g, seen, o.blocked, `${where}, why an answer is blocked`);
    if (sc.kind !== "fight") { let fx: string[] = []; try { fx = G.fxText(s, o.fx, roles); } catch (e) { problem(g, `the game crashes reading what an answer does (fxText): ${(e as Error).message.replace(/\d+/g, "#").slice(0, 90)}`, `${sc.kind} "${sc.title}": ${JSON.stringify(o.fx).slice(0, 160)}`, where); } for (const x of fx) words(g, seen, x, `${where}, what an answer does`); }
  }
  if (sc.result !== undefined) { words(g, seen, sc.result, `${where}, what happened`, true); for (const x of sc.resultFx ?? []) words(g, seen, x, `${where}, what happened, its effects`); }
  if (sc.kind === "fight" && sc.fight?.moment && sc.result === undefined) { words(g, seen, sc.fight.moment.title, `${where}, the battle's title`); words(g, seen, sc.fight.moment.text, `${where}, the battle's text`); }
  if (sc.kind === "fight" && sc.fight) wordsDeep(g, seen, { moment: sc.fight.moment, beats: sc.fight.beats, hitText: sc.fight.hitText }, `${where}, the battle`, FIGHT_SKIP);
}
function seasonWords(s: State, g: Notes, seen: Set<string>) {
  const t = G.table(s), tryIt = (what: string, f: () => void) => { try { f(); } catch (e) { const err = e as Error; problem(g, `the game crashes in a read the page makes: ${what}: ${err.message.replace(/\d+/g, "#").slice(0, 90)}`, `${err.message} ${(err.stack ?? "").split("\n").find((l) => l.includes("/reign/"))?.trim() ?? ""}`, what); } };
  tryIt("news", () => { for (const n of C.news(s)) { words(g, seen, n.title, "the season's news"); words(g, seen, n.text, "the season's news"); } });
  tryIt("rows", () => { for (const r of R.rows(s)) { words(g, seen, r.title, "the men with plans, a row"); words(g, seen, r.text, "the men with plans, a row"); words(g, seen, r.tip, "the men with plans, a tip"); for (const x of r.traces) words(g, seen, x.text, "the men with plans, a trace"); } });
  tryIt("forecast", () => { const f = C.forecast(s); for (const k of C.COUNTED) { if (!Number.isFinite(f[k].n)) problem(g, "a forecast number is not a number", `${k}: ${f[k].n}`, "forecast"); for (const w of f[k].why) words(g, seen, w.label, "the forecast"); } });
  tryIt("income", () => { for (const x of G.income(s)) words(g, seen, x.label, "the income list"); });
  tryIt("guardParts", () => { for (const x of G.guardParts(s)) words(g, seen, x.label, "the guard's parts"); });
  tryIt("standing", () => words(g, seen, P.standing(s), "Sparta's standing", true));
  tryIt("barks", () => { for (const x of Object.values(s.barks)) words(g, seen, x, "what a man says now (barks)", true); });
  tryIt("matters", () => { for (const m of s.matters) { words(g, seen, G.jobTitle(s, m.uid), "a job's title"); const k = G.jobStakes(s, m.uid); for (const x of [...k.win, ...k.lose]) words(g, seen, x, "a job's stakes"); } });
  for (const id of t) {
    tryIt("reading", () => words(g, seen, G.reading(s, id).label, "how a man seems"));
    tryIt("asks history", () => words(g, seen, A.history(s, id), "what a man has asked for", true));
    tryIt("risk", () => words(g, seen, C.RISK[C.risk(s, id).k], "how a man is held"));
    for (const k of KINDS) tryIt("decreeInfo", () => { const i = G.decreeInfo(s, k === "odds" ? { kind: k, who: id, other: t.find((x) => x !== id) } : { kind: k, who: k === "raise" ? (G.candidates(s)?.[0] ?? id) : id }); if (i.why) words(g, seen, i.why, "why an order is refused"); for (const x of i.gives ?? []) words(g, seen, x, "what an order does"); if (!i.ok || !i.gives) return; });
    for (const c of CALLS) tryIt("callInfo", () => { const i = G.callInfo(s, id, c); if (i.why) words(g, seen, i.why, "why a debt can't be called in"); words(g, seen, i.gives, "what calling in a debt does"); });
    tryIt("accuseInfo", () => { const i = R.accuseInfo(s, id); if (i.why) words(g, seen, i.why, "why you can't send for him"); words(g, seen, i.gives, "what sending for him does"); });
  }
  if (s.phase === "plan") for (const id of freeMen(s)) for (const sp of allSpots(s)) tryIt("preview", () => { const p = G.preview(s, id, sp); if (p.why) words(g, seen, p.why, "why a man can't go there"); if (p.note) words(g, seen, p.note, "a job's note"); if (p.parts) words(g, seen, p.parts, "a job's sum"); for (const x of p.gives ?? []) words(g, seen, x, "what a job gives"); if (!p.gives) problem(g, "a job preview has no list of what it gives", `${id} at ${sp}`, "preview"); tryIt("gain", () => words(g, seen, G.gain(id, sp, s), "what a job does to the man", true)); });
}
function endWords(s: State, g: Notes, seen: Set<string>) {
  const tryIt = (what: string, f: () => void) => { try { f(); } catch (e) { const err = e as Error; problem(g, `the game crashes on the last screen: ${what}: ${err.message.replace(/\d+/g, "#").slice(0, 90)}`, `${err.message} ${(err.stack ?? "").split("\n").find((l) => l.includes("/reign/"))?.trim() ?? ""}`, what); } };
  if (s.over) { words(g, seen, s.over.title, "the ending's title"); words(g, seen, s.over.text, "the ending's text"); words(g, seen, s.over.epithet, "the ending's epithet"); }
  tryIt("verdicts", () => { for (const v of R.verdicts(s)) { words(g, seen, v.aim, "the end: the men's plans"); for (const l of v.lines) words(g, seen, l.text, "the end: the men's plans"); } });
  tryIt("obituary", () => { for (const x of obituary(s)) words(g, seen, x, "the end: the obituary"); });
  tryIt("coin", () => { const c = strike(s); wordsDeep(g, seen, { e: c.epithet }, "the end: the coin"); });
  for (const m of Object.values(s.men)) for (const l of m.log) words(g, seen, l.why, "the end: why a man felt as he did");
}

// ---------- The checks on the state ----------
const COUNTS: [keyof State, number, number][] = [["silver", 0, Infinity], ["people", 0, 10], ["dread", 0, 10], ["walls", 0, 20], ["ships", 0, 20], ["army", 0, 20], ["guard", 1, 15], ["storm", 0, Infinity], ["kin", 0, Infinity], ["breaches", 0, 3], ["landing", 0, Infinity], ["t", 0, Infinity], ["cycle", 0, Infinity]];
function notNumbers(v: unknown, path: string, out: string[], depth = 0) {
  if (depth > 9 || v == null) return;
  if (typeof v === "number") { if (!Number.isFinite(v)) out.push(`${path} = ${v}`); return; }
  if (typeof v === "object") for (const [k, x] of Object.entries(v)) if (k !== "inputs") notNumbers(x, `${path}.${k}`, out, depth + 1);
}
const fallen = (s: State, id: string | null | undefined) => !!id && id !== YOU && (!s.men[id] || s.men[id].status !== "table");
const how = (s: State, id: string) => (s.men[id] ? s.men[id].status : "unknown");
function stateChecks(s: State, g: Notes, where: string, fresh: boolean) {
  const P_ = (kind: string, text: string) => problem(g, kind, text, where);
  for (const [k, lo, hi] of COUNTS) { const v = s[k] as number; if (typeof v !== "number" || !Number.isFinite(v)) P_(`a count is not a number: ${k}`, `${k} = ${v}`); else if (v < lo) P_(`a count below its floor: ${k}`, `${k} = ${v} (floor ${lo})`); else if (v > hi) P_(`a count above its cap: ${k}`, `${k} = ${v} (cap ${hi})`); }
  const nn: string[] = []; notNumbers(s, "s", nn); for (const x of nn) P_(`a number in the saved game is not a number (NaN or Infinity): ${x.replace(/\.[a-z]+\d+[^.]*|\[\d+\]|\.\d+/g, ".#").split(" = ")[0].replace(/^s\./, "")}`, x);
  for (const m of Object.values(s.men)) {
    for (const k of ["might", "owes", "tenure", "love", "hurt"] as const) if (!Number.isFinite(m[k] as number)) P_(`a man's number is not a number: ${k}`, `${m.id}.${k} = ${m[k]}`);
    if (m.might < 1 || m.might > 12) P_("a man's might outside 1 to 12", `${m.id}.might = ${m.might}`);
    if (m.owes < 0) P_("a man owes a negative number of debts", `${m.id}.owes = ${m.owes}`);
    if (m.tenure < 0) P_("a man's time in his seat is negative", `${m.id}.tenure = ${m.tenure}`);
  }
  if (s.plot && s.plot.silver < 0) P_("the plot's silver is below zero", `${s.plot.silver}`);
  // Fallen men (dead, exiled, gone) where only men at the table belong.
  for (const [p, id] of Object.entries(s.posts)) if (fallen(s, id)) P_(`a fallen man holds a seat (${how(s, id!)})`, `${p}: ${id}`);
  for (const id of Object.keys(s.plan)) if (fallen(s, id)) P_(`a fallen man has a job this season (${how(s, id)})`, `${id}: ${s.plan[id]}`);
  if (fallen(s, s.watch)) P_(`a fallen man is being watched (${how(s, s.watch!)})`, `${s.watch}`);
  for (const id of s.plot?.members ?? []) if (fallen(s, id)) P_(`a fallen man is in the plot (${how(s, id)})`, `${id}`);
  if (s.plot && !s.plot.members.length) P_("a plot with no members", JSON.stringify(s.plot).slice(0, 160));
  if (s.trial && fallen(s, s.trial.who)) P_(`a fallen man is on trial (${how(s, s.trial.who)})`, s.trial.who);
  for (const i of s.intents) for (const id of [i.who, i.other]) if (fallen(s, id)) P_(`a fallen man is named in a plan for the season (intent ${i.kind}, ${how(s, id!)})`, `${JSON.stringify(i)}`);
  // These are tidied at the end of a season (asks.close, rivals.season, barks at the start of the next): checked only when a season opens.
  if (fresh) for (const [id, x] of Object.entries(s.barks)) if (id !== YOU && s.men[id] && s.men[id].status !== "table") P_("a fallen man still has something to say when a season opens (barks)", `${id} (${s.men[id].status}): "${x}"`);
  const lv = A.live(s); if (fresh && lv && fallen(s, lv.who) && s.phase !== "over") P_(`a fallen man has a live ask (${how(s, lv.who)}, ${lv.stage})`, JSON.stringify(lv));
  for (const sc of s.scenes) if (sc.result === undefined && !["fight", "work"].includes(sc.kind) && (sc.kind !== "guest" || sc.id === "sparta:names")) for (const role of ["who", "A", "B"] as const) { const id = (sc as any)[role]; if (s.men[id] && fallen(s, id) && !(sc.kind === "enemy" && id === E.enemy(s)?.face && s.men[id].status !== "dead")) P_(`a fallen man is the subject of an open scene (${sc.kind}, ${role}, ${how(s, id)})`, `${sc.kind} ${sc.id ?? ""} "${sc.title}": ${id}`); }
  for (const sc of s.scenes) if (sc.kind === "feast" && sc.result === undefined) for (const o of sc.options) if (s.men[o.tag!] && fallen(s, o.tag)) P_("a fallen man is offered a seat under the sword", `${o.tag}`);
  if (fresh) for (const r of ((s.flags.plans ?? []) as R.Rival[])) if (!r.over && s.men[r.who]?.status === "table" && r.target && fallen(s, r.target)) P_(`a man's plan is still aimed at a fallen man (${r.aim}, ${how(s, r.target)})`, `${r.who} against ${r.target}`);
  for (const k of Object.keys(s.posts)) if (!POSTS.some((p) => p.id === k)) P_("a seat that does not exist is in the saved game", k);
  for (const k of Object.keys(s.towns)) if (!TOWNS[k]) P_("a town that does not exist is in the saved game", k);
  for (const [id, sp] of Object.entries(s.plan)) if (!/^(post|matter|war|talk):.+|^camp$/.test(sp)) P_("a job that is not a spot on the map", `${id}: ${sp}`);
  for (const sp of Object.values(s.plan)) if (sp.startsWith("matter:") && !s.matters.some((m) => `matter:${m.uid}` === sp)) P_("a man sent to a job that is not on the map this season", sp);
  // One man, one seat; one spot, one man.
  const held = Object.values(s.posts).filter((x): x is string => !!x);
  if (new Set(held).size !== held.length) P_("one man holds two seats", JSON.stringify(s.posts));
  const spots = Object.values(s.plan); if (new Set(spots).size !== spots.length) P_("two men sent to one spot", JSON.stringify(s.plan));
  if (new Set(s.order).size !== s.order.length) P_("a man is listed twice at the table", s.order.join(", "));
  for (const id of s.pool) if (s.men[id]?.status === "table") P_("a man at the table is also among those who could be raised", id);
  if (!s.decreeUsed) for (const id of G.candidates(s) ?? []) if (s.men[id]?.status === "table") P_("a man at the table is offered as a new man to raise, while an order can still be given", id);
  for (const id of s.order) if (!s.men[id]) P_("a man at the table who does not exist", id);
  if (!s.decreeUsed) for (const id of G.candidates(s) ?? []) if (!s.pool.includes(id) && s.men[id]?.status !== "table") P_("a man offered as a new man to raise is not among those who could be raised", `${id}${E.enemy(s)?.face === id ? " (he is the enemy at Aetna)" : ""}`);
  const en = E.enemy(s); if (en && ["out", "caught"].includes(en.status as string) && s.men[en.face]?.status === "table") P_("the enemy at large is also sitting at your table", `${en.face} (${en.status})`);
  if (s.phase === "scene" && !s.scenes.length) P_("the game waits on a scene, but none is open", `t ${s.t}`);
  if (s.phase === "plan" && s.scenes.length) P_("the plan is shown while a scene still waits", `${s.scenes.map((x) => `${x.kind} "${x.title}"`).join("; ")}`);
  if (s.phase === "over" && !s.over) P_("the game is over but has no ending", `t ${s.t}`);
  if (s.over && s.phase === "plan") P_("the game has an ending but the plan is open", `ending ${s.over.how}`);
  if (s.phase === "plan" && s.trial && where !== "masher") P_("a trial is still open when the season can be ended", s.trial.who);
}

// ---------- One reign ----------
export interface Result { spec: string; seed: number; steps: number; seasons: number; end: string; cycles: number; problems: Problem[]; finalJ?: string; slow?: { t: number; ms: number; median: number }[] }
interface Fork { j: string; rng: number; g: string; steps: number }
const MAX_STEPS = 900;
/** Plays one reign. With checks on, every step is checked; with them off, nothing but the game is touched. */
export function playReign(spec: string, seed: number, o: { checks: boolean; forkAt?: number; from?: Fork; time?: boolean }): { res: Result; s: State | null; fork?: Fork; times: number[] } {
  const st = setupOf(spec), pl = playerById(st.player)!;
  const rs = { rng: seed * 7919 + 13 }; const r = () => G.rnd(rs);
  const g: Notes = { problems: [], t: 0, budget: 0, acts: 0, actsAt: -1, cycles: 0, checks: o.checks };
  const res: Result = { spec, seed, steps: 0, seasons: 0, end: "unfinished", cycles: 0, problems: g.problems };
  const seen = new Set<string>(); let s: State | null = null, fork: Fork | undefined, steps = 0, storyAt = 0, stepsKey = "", wordsAt = -1, stuck = 0, sig = "";
  const firstSeen = new Map<string, number>(); let fellBefore = new Set<string>(), lastT = -1; const answers = new Map<string, number>(); const times: number[] = []; let tAt = -1, t0 = 0;
  try {
    if (o.from) { s = JSON.parse(o.from.j); rs.rng = o.from.rng; Object.assign(g, JSON.parse(o.from.g), { problems: g.problems, checks: o.checks }); steps = o.from.steps; }
    else s = G.newGame(seed, st.mode, st.rise, st.staged);
    const S = s!;
    const check = (where: string) => {
      const fresh = S.t !== lastT && !S.over; lastT = S.t; g.t = S.t; stateChecks(S, g, where, fresh); sceneWords(S, g, seen);
      for (; storyAt < S.story.length; storyAt++) { words(g, seen, S.story[storyAt].text, "the story log"); }
      const k = `${S.t}|${S.steps.length}`; if (k !== stepsKey) { stepsKey = k; for (const x of S.steps) { words(g, seen, x.title, `the season report (${x.kind}), its title`); if (x.text === "") problem(g, `a season report line has no words (${x.kind})`, `"${x.title}"`, where); else words(g, seen, x.text, `the season report (${x.kind}), its text`); for (const d of x.delta ?? []) words(g, seen, d, `the season report (${x.kind}), its changes`); if (x.who && fellBefore.has(x.who) && x.who !== E.enemy(S)?.face && ["seat", "intent", "slack", "matter", "war", "town"].includes(x.kind)) problem(g, `a fallen man is reported at work in the season report (${x.kind})`, `${x.who}: ${x.title}`, where); } }
      if (S.phase === "plan" && wordsAt !== S.t) { wordsAt = S.t; seasonWords(S, g, seen); }
      // scenes that wait three seasons or more
      for (const sc of S.scenes) { const key = `${sc.kind}|${sc.id ?? ""}|${sc.title}|${sc.who ?? ""}`; if (!firstSeen.has(key)) firstSeen.set(key, S.t); else if (S.t - firstSeen.get(key)! >= 3) { problem(g, `a scene never closes (${sc.kind})`, `"${sc.title}" has been waiting since season ${firstSeen.get(key)! + 1}`, where); firstSeen.set(key, 999); } }
      for (const key of [...firstSeen.keys()]) if (!S.scenes.some((sc) => `${sc.kind}|${sc.id ?? ""}|${sc.title}|${sc.who ?? ""}` === key)) firstSeen.delete(key);
    };
    if (o.checks) check("the start");
    while (steps < MAX_STEPS) {
      if (o.forkAt !== undefined && !fork && S.phase === "plan" && S.t >= o.forkAt) fork = { j: JSON.stringify(S), rng: rs.rng, g: JSON.stringify({ ...g, problems: [] }), steps };
      if (o.time && S.t !== tAt) { const now = performance.now(); if (tAt >= 0) times.push(now - t0); t0 = now; tAt = S.t; }
      if (S.over) {
        if (pl.ruleOn(S, r, g) && S.over.won) { G.ruleOn(S); g.cycles++; if (o.checks) check("after ruling on"); continue; }
        break;
      }
      steps++;
      const where = S.phase === "scene" ? `answering a scene (${S.scenes[0]?.kind})` : S.phase === "plan" ? "the plan" : S.phase;
      if (S.phase === "scene") {
        const sc = S.scenes[0];
        if (!sc) { problem(g, "the game waits on a scene, but none is open", `t ${S.t}`, where); break; }
        if (sc.result !== undefined) G.next(S); else {
          const key = `${S.t}|${sc.kind}|${sc.id ?? ""}|${sc.title}`; answers.set(key, (answers.get(key) ?? 0) + 1);
          if (answers.get(key) === 13) problem(g, `a scene takes an answer but does not close (${sc.kind})`, `"${sc.title}": answered twelve times and still open; the answers given change the game each time`, where);
          const i = pl.scene(S, r, g), n0 = S.inputs.length; G.choose(S, i);
          if (S.inputs.length > n0 && S.scenes[0] === sc && sc.result === undefined && sc.kind !== "fight" && !S.over) problem(g, `an answer is taken, but the scene stays open with nothing to show (${sc.kind})`, `"${sc.title}", answer ${i + 1} "${sc.options[i]?.label}"`, where);
        }
      } else if (S.phase === "plan") {
        pl.plan(S, r, g);
        if ((S.phase as string) === "plan" && !S.over) { fellBefore = new Set(Object.values(S.men).filter((m) => m.status !== "table").map((m) => m.id)); G.endSeason(S); }
      } else { if (!S.over) problem(g, "the game is over but has no ending", `phase ${S.phase}`, where); break; }
      if (o.checks) check(where);
      const now = `${S.t}|${S.phase}|${S.scenes.length}|${S.inputs.length}|${S.scenes[0]?.result !== undefined}`;
      if (now === sig) { if (++stuck >= 50) { problem(g, "the game is stuck (nothing changes for 50 steps)", `phase ${S.phase}, scene ${S.scenes[0]?.kind ?? "none"} "${S.scenes[0]?.title ?? ""}"`, where); break; } } else { stuck = 0; sig = now; }
    }
    if (!S.over && steps >= MAX_STEPS) problem(g, "the reign has not ended after 900 steps", `season ${S.t + 1}, phase ${S.phase}, ${g.cycles} reigns ruled on`, "the end");
    if (o.checks) endWords(S, g, seen);
    res.steps = steps; res.seasons = S.t; res.end = S.over ? `${S.over.won ? "won" : "lost"}: ${S.over.how}` : steps >= MAX_STEPS ? "cut off" : "unfinished"; res.cycles = g.cycles;
    res.finalJ = JSON.stringify(S);
  } catch (e) {
    const err = e as Error; if (process.env.HUNT_STACK) console.error(err.stack);
    const frames = (err.stack ?? "").split("\n").filter((l) => l.includes("/reign/") || l.includes("reign-bug-hunt")), top = frames[0]?.trim().replace(/^at /, "") ?? "";
    const inBot = /reign\/core\/bots\.ts/.test(frames[0] ?? "") || (/reign-bug-hunt/.test(frames[0] ?? ""));
    g.checks = true; problem(g, `${inBot ? "a scripted player crashes" : "the game crashes"}: ${err.message.replace(/\d+/g, "#").replace(/'[^']*'/g, "'…'").slice(0, 110)}`, `${err.message} ${top}`, "crash"); g.checks = o.checks;
    res.end = "crashed"; res.steps = steps; res.seasons = s?.t ?? 0;
  }
  return { res, s, fork, times };
}
/** A reign, checked, and then played three more ways: unchecked from the start (it must end the same, so reading the
 *  game changes nothing), unchecked again (the same seed gives the same game), and from a save in the middle (the
 *  page keeps the game as JSON; the copy must end the same as the reign it was taken from). */
export function huntOne(spec: string, seed: number, extra = true): Result {
  const K = playReign(spec, seed, { checks: true }), res = K.res;
  if (!extra || res.end === "crashed") return res;
  const forkAt = 1 + (seed % 9);
  const U = playReign(spec, seed, { checks: false, forkAt, time: true });
  const P_ = (kind: string, text: string) => res.problems.push({ kind, text: text.slice(0, 400), t: res.seasons, where: "replay" });
  if (U.res.end === "crashed") P_("an unchecked replay crashes where the checked game did not", U.res.problems[0]?.text ?? "");
  else if (U.res.finalJ !== res.finalJ && setupOf(spec).player !== "masher") { /* the masher puts the game back from JSON after each piece of nonsense */ const d = firstDiff(JSON.parse(res.finalJ!), JSON.parse(U.res.finalJ!)); if (d) P_("reading the game changes it: the checked reign and the same reign unchecked end differently", d); }
  const U2 = playReign(spec, seed, { checks: false });
  if (U2.res.finalJ !== U.res.finalJ) { const d = firstDiff(JSON.parse(U.res.finalJ ?? "{}"), JSON.parse(U2.res.finalJ ?? "{}")); P_("the same seed and player give a different reign the second time", d ?? "the saved games differ only in key order or empty lists"); }
  if (U.fork) {
    const F = playReign(spec, seed, { checks: false, from: U.fork });
    if (F.res.end === "crashed") P_("a game reloaded from its save crashes", F.res.problems[0]?.text ?? "");
    else if (F.res.finalJ !== U.res.finalJ) {
      const a = JSON.parse(U.res.finalJ!), b = JSON.parse(F.res.finalJ!), d = firstDiff(a, b, "s", ["s.flags.goalOpts"]);
      if (d) P_("a game saved and reloaded in the middle ends differently from the same game not saved", `saved at season ${forkAt + 1}: ${d}`);
      else if (firstDiff(a, b)) P_("after a reload, the year's goal and its copy among the year's choices are no longer the same object (no effect on play)", firstDiff(a, b)!);
    }
  }
  // seasons 20 times slower than the reign's usual season, seen again on a second unchecked run
  if (U.times.length > 3) {
    const sorted = U.times.slice().sort((a, b) => a - b), median = sorted[Math.floor(sorted.length / 2)];
    const slow = U.times.map((ms, i) => ({ t: i, ms, median })).filter((x) => x.ms > 20 * median && x.ms > 30);
    if (slow.length) {
      const again = playReign(spec, seed, { checks: false, time: true }).times;
      for (const x of slow) if ((again[x.t] ?? 0) > 20 * median) P_("a season takes 20 times longer than the reign's usual season", `season ${x.t + 1}: ${Math.round(x.ms)} ms, then ${Math.round(again[x.t])} ms; usual ${median.toFixed(1)} ms`);
    }
  }
  return res;
}

// ---------- The run ----------
export interface Job { spec: string; seeds: number[] }
export function plan(scale = 1): Job[] {
  const per = Math.max(1, Math.round(140 * scale)), jobs: Job[] = [];
  for (const p of PLAYERS) for (const mode of MODES) for (const rise of [true, false]) for (const staged of [false, true]) jobs.push({ spec: specOf({ mode, rise, staged, player: p.id }), seeds: Array.from({ length: per }, (_, i) => i + 1) });
  return jobs;
}
export interface Finding { kind: string; games: number; hits: number; firstT: number; examples: { spec: string; seed: number; t: number; text: string; where: string }[]; byPlayer: Record<string, number>; byMode: Record<string, number>; byRise: Record<string, number>; byStaged: Record<string, number> }
interface Totals { games: number; steps: number; seasons: number; ends: Record<string, number>; bySpec: Record<string, { games: number; broken: number; rules: number }>; longest: { spec: string; seed: number; seasons: number; steps: number; cycles: number; clean: boolean }[]; cycles: number }
const add = (r: Record<string, number>, k: string, v = 1) => { r[k] = (r[k] ?? 0) + v; };
export const wordsOnly = (kind: string) => kind.startsWith("player-facing text") || kind.startsWith("nonsense input") || kind.startsWith("a repeated call");
function absorb(F: Record<string, Finding>, tot: Totals, res: Result) {
  tot.games++; tot.steps += res.steps; tot.seasons += res.seasons; tot.cycles += res.cycles; add(tot.ends, res.end);
  const st = setupOf(res.spec), kinds = new Map<string, Problem>();
  for (const p of res.problems) if (!kinds.has(p.kind) || p.t < kinds.get(p.kind)!.t) kinds.set(p.kind, p);
  for (const [k, p] of kinds) {
    const f = (F[k] ??= { kind: k, games: 0, hits: 0, firstT: 999, examples: [], byPlayer: {}, byMode: {}, byRise: {}, byStaged: {} });
    f.games++; f.hits += res.problems.filter((x) => x.kind === k).length; f.firstT = Math.min(f.firstT, p.t);
    add(f.byPlayer, st.player); add(f.byMode, st.mode); add(f.byRise, st.rise ? "rise" : "norise"); add(f.byStaged, st.staged ? "staged" : "full");
    if (f.examples.length < 8 && !f.examples.some((e) => e.spec === res.spec)) f.examples.push({ spec: res.spec, seed: res.seed, t: p.t, text: p.text, where: p.where });
  }
  const b = (tot.bySpec[res.spec] ??= { games: 0, broken: 0, rules: 0 }); b.games++; if (kinds.size) b.broken++; if ([...kinds.keys()].some((k) => !wordsOnly(k))) b.rules++;
  tot.longest.push({ spec: res.spec, seed: res.seed, seasons: res.seasons, steps: res.steps, cycles: res.cycles, clean: !kinds.size });
  tot.longest.sort((x, y) => y.steps - x.steps || x.spec.localeCompare(y.spec) || x.seed - y.seed); tot.longest.length = Math.min(tot.longest.length, 20);
}

// ---------- Shrinking ----------
const COMBOS = (() => { const out: Omit<Setup, "player">[] = []; for (const rise of [false, true]) for (const staged of [false, true]) for (const mode of MODES) out.push({ mode, rise, staged }); return out; })();
export function shrink(kind: string, ex: { spec: string; seed: number }, seeds = 16): { spec: string; seed: number; t: number; tried: number } {
  const orig = setupOf(ex.spec); let tried = 0;
  const players = /^(nonsense input|a repeated call)/.test(kind) ? ["masher"] : SIMPLE.slice(0, SIMPLE.indexOf(orig.player) + 1).filter((p) => p !== "masher" || orig.player === "masher");
  for (const player of players) for (const c of COMBOS) {
    let best: { seed: number; t: number } | null = null;
    for (let seed = 1; seed <= seeds; seed++) { tried++; const res = huntOne(specOf({ ...c, player }), seed, kind.startsWith("reading the game") || kind.startsWith("the same seed") || kind.startsWith("a game saved") || kind.startsWith("a season takes") || kind.startsWith("an unchecked") || kind.startsWith("a game reloaded")); const p = res.problems.find((x) => x.kind === kind); if (p && (!best || p.t < best.t)) best = { seed, t: p.t }; if (best && best.t <= 1) break; }
    if (best) return { spec: specOf({ ...c, player }), seed: best.seed, t: best.t, tried };
  }
  return { spec: ex.spec, seed: ex.seed, t: -1, tried };
}

// ---------- Workers ----------
if (!isMainThread && (workerData as any)?.reignHunt) {
  const { jobs, mode } = workerData as { jobs: any[]; mode: "play" | "shrink"; reignHunt: true };
  const out: any[] = [];
  if (mode === "play") {
    let n = 0;
    for (const job of jobs) for (const seed of job.seeds) { const res = huntOne(job.spec, seed); delete res.finalJ; out.push({ i: job.i, res }); if (++n % 100 === 0) parentPort!.postMessage({ progress: 100 }); }
    // the first games again, last: a game must not depend on what the worker played before it
    for (const job of jobs.slice(0, 3)) { const a = playReign(job.spec, job.seeds[0], { checks: false }).res.finalJ, again = out.find((x) => x.i === job.i && x.res.seed === job.seeds[0]); const b = playReign(job.spec, job.seeds[0], { checks: false }).res.finalJ; if (a !== b && again) again.res.problems.push({ kind: "a reign played later in the same process ends differently", text: firstDiff(JSON.parse(a ?? "{}"), JSON.parse(b ?? "{}")) ?? "", t: 0, where: "replay" }); }
  } else for (const j of jobs) out.push({ kind: j.kind, ...shrink(j.kind, j.ex) });
  parentPort!.postMessage({ done: out });
}
async function runPool<T>(items: T[], workers: number, mode: "play" | "shrink", onProgress?: (n: number) => void): Promise<any[]> {
  const file = fileURLToPath(import.meta.url), per = Array.from({ length: workers }, () => [] as T[]);
  items.forEach((x, i) => per[i % workers].push(x));
  const results = await Promise.all(per.filter((l) => l.length).map((jobs) => new Promise<any[]>((resolve, reject) => {
    const w = new Worker(file, { workerData: { jobs, mode, reignHunt: true } });
    w.on("message", (m) => { if (m.progress) onProgress?.(m.progress); if (m.done) { resolve(m.done); w.terminate(); } });
    w.on("error", reject);
  })));
  return results.flat();
}

// ---------- Writing it down ----------
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(a / b < 0.01 ? 2 : 1)}%` : "0%");
const top = (r: Record<string, number>, k = 4) => Object.entries(r).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k);
export const command = (x: { spec: string; seed: number }) => `node scripts/reign-bug-hunt.ts --one ${x.spec} --seed ${x.seed}`;
function writeFindings(out: string, F: Record<string, Finding>, tot: Totals, meta: any, shrunk: Record<string, any>) {
  const list = Object.values(F).sort((a, b) => b.games - a.games || a.kind.localeCompare(b.kind));
  const L: string[] = ["# Reign bug hunt: every kind of failure found", "", `Made by \`node scripts/reign-bug-hunt.ts${meta.scale !== 1 ? ` --scale ${meta.scale}` : ""}\`. ${tot.games.toLocaleString("en-US")} reigns, ${tot.seasons.toLocaleString("en-US")} seasons, ${tot.steps.toLocaleString("en-US")} steps checked. Report only: nothing was fixed. Each row is one kind of failure; the report groups them into distinct problems.`, ""];
  L.push("| # | what breaks | reigns | share | first season | players | modes | smallest setup found | command |", "|---|---|---|---|---|---|---|---|---|");
  list.forEach((f, i) => { const sh = shrunk[f.kind]; const c = sh && sh.t >= 0 ? sh : f.examples[0]; L.push(`| ${i + 1} | ${f.kind.replace(/\|/g, "/")} | ${f.games} | ${pct(f.games, tot.games)} | ${(sh && sh.t >= 0 ? sh.t : f.firstT) + 1} | ${top(f.byPlayer, 3).map(([k, v]) => `${k} ${v}`).join(", ")} | ${top(f.byMode, 3).map(([k, v]) => `${k} ${v}`).join(", ")} | ${sh ? (sh.t >= 0 ? sh.spec : "did not shrink") : "not shrunk"} | \`${command(c)}\` |`); });
  L.push("", "## Examples", "");
  list.forEach((f, i) => { L.push(`### ${i + 1}. ${f.kind}`, ""); for (const e of f.examples.slice(0, 4)) L.push(`- Season ${e.t + 1}, ${e.where}, \`${command(e)}\`: ${e.text.replace(/\n/g, " ").replace(/\|/g, "/")}`); L.push(""); });
  L.push("## What was played", "", "| setup | reigns | with any failure | with a failure of the rules |", "|---|---|---|---|");
  for (const [k, v] of Object.entries(tot.bySpec)) L.push(`| ${k} | ${v.games} | ${v.broken} (${pct(v.broken, v.games)}) | ${v.rules} (${pct(v.rules, v.games)}) |`);
  L.push("", `How reigns ended: ${top(tot.ends, 20).map(([k, v]) => `${k} ${v}`).join(", ")}. Reigns ruled on after a win: ${tot.cycles}.`, "", "## The longest reigns", "", "| setup | seed | seasons | steps | ruled on | no failure at all | command |", "|---|---|---|---|---|---|---|");
  for (const x of tot.longest) L.push(`| ${x.spec} | ${x.seed} | ${x.seasons + 1} | ${x.steps} | ${x.cycles} | ${x.clean ? "yes" : "no"} | \`${command(x)}\` |`);
  writeFileSync(`${out}/findings.md`, L.join("\n") + "\n");
}

// ---------- Main ----------
const argv = process.argv;
const str = (k: string, d: string) => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : d; };
const num = (k: string, d: number) => Number(str(k, String(d)));
if (isMainThread && import.meta.url === `file://${process.argv[1]}`) {
  const out = str("--out", "docs/playtests/2026-12-29-bug-hunt"), Wn = num("--workers", availableParallelism());
  if (argv.includes("--one")) {
    const spec = str("--one", ""), seed = num("--seed", 1), st = setupOf(spec), pl = playerById(st.player)!;
    const res = huntOne(spec, seed), { s } = playReign(spec, seed, { checks: false });
    console.log(spec); console.log(`Player: ${pl.id}: ${pl.summary}`); console.log(`Mode ${st.mode}, ${st.rise ? "with" : "without"} the rise, ${st.staged ? "the staged first reign" : "everything open"}. Seed ${seed}.`);
    console.log(`Ended: ${res.end} in season ${res.seasons + 1} after ${res.steps} steps${res.cycles ? `, ruled on ${res.cycles} times` : ""}${s?.over ? `: ${s.over.title}` : ""}.`);
    const seenP = new Set<string>(); for (const p of res.problems) { const k = `${p.kind}|${p.text}`; if (seenP.has(k)) continue; seenP.add(k); console.log(`PROBLEM in season ${p.t + 1}, ${p.where} (${p.kind}): ${p.text}`); }
    if (!res.problems.length) console.log("No problems found.");
    if (argv.includes("--log") && s) { for (const x of s.story) console.log(`  [season ${x.t + 1}] ${x.text}`); }
  } else if (argv.includes("--shrink")) {
    const saved = JSON.parse(readFileSync(`${out}/findings.json`, "utf8")), want = str("--kinds", "").split("|").filter(Boolean);
    const todo = Object.values(saved.findings as Record<string, Finding>).filter((f) => !want.length || want.includes(f.kind)).map((f) => ({ kind: f.kind, ex: f.examples.slice().sort((a, b) => SIMPLE.indexOf(setupOf(a.spec).player) - SIMPLE.indexOf(setupOf(b.spec).player) || a.t - b.t)[0] }));
    process.stderr.write(`Shrinking ${todo.length} failures on ${Wn} workers...\n`); const t0 = performance.now();
    const done = await runPool(todo, Wn, "shrink"), shrunk = saved.shrunk ?? {};
    for (const d of done) shrunk[d.kind] = { spec: d.spec, seed: d.seed, t: d.t };
    saved.shrunk = shrunk; writeFileSync(`${out}/findings.json`, JSON.stringify(saved, null, 1) + "\n"); writeFindings(out, saved.findings, saved.totals, saved.meta, shrunk);
    process.stderr.write(`Done in ${((performance.now() - t0) / 1000).toFixed(0)} s.\n`);
  } else {
    const scale = num("--scale", 1), jobs = plan(scale).map((j, i) => ({ ...j, i })), games = jobs.reduce((a, j) => a + j.seeds.length, 0);
    process.stderr.write(`Playing ${games} reigns (${jobs.length} setups) on ${Wn} workers...\n`); const t0 = performance.now(); let doneN = 0;
    const rows = await runPool(jobs, Wn, "play", (n) => { doneN += n; if (doneN % 2000 < n) process.stderr.write(`  ${doneN} of ${games} reigns, ${((performance.now() - t0) / 1000).toFixed(0)} s\n`); });
    rows.sort((a, b) => a.i - b.i || a.res.seed - b.res.seed);
    const F: Record<string, Finding> = {}, tot: Totals = { games: 0, steps: 0, seasons: 0, ends: {}, bySpec: {}, longest: [], cycles: 0 };
    for (const row of rows) absorb(F, tot, row.res);
    process.stderr.write(`Done in ${((performance.now() - t0) / 1000).toFixed(0)} s. ${Object.keys(F).length} kinds of failure.\n`);
    mkdirSync(out, { recursive: true }); const meta = { scale, games };
    writeFileSync(`${out}/findings.json`, JSON.stringify({ meta, totals: tot, findings: F, shrunk: {} }, null, 1) + "\n"); writeFindings(out, F, tot, meta, {});
    process.stderr.write(`Wrote ${out}/findings.json and findings.md. Next: node scripts/reign-bug-hunt.ts --shrink\n`);
  }
}
