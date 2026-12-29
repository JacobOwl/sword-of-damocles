// The reign game, headless and deterministic: one seeded stream, no clock, no page.
// One season: scenes (goal, audience) -> plan (send each man to one job) -> endSeason (jobs, war, siege, hearts, the sword).
import { MEN, WANTS, SCARS, POSTS, TOWNS, MATTERS, SIEGE, matterDef, AUDIENCES, YOU, YOUR_SKILLS, TRAITS, BORN, YOURS, BARKS, VOWS, PROLOGUE, DAMOCLES, MOODS, dateOf } from "./data.ts";
import * as N from "./enemy.ts";
import * as Y from "./sayings.ts";
import * as T from "./ties.ts";
import * as W from "./works.ts";
import * as R from "./rivals.ts";
import * as P from "./sparta.ts";
import * as A from "./asks.ts";
import * as Gate from "./gate.ts";
import * as Signs from "./signs.ts";
import { shut } from "./clear.ts";
import fatesJ from "../data/fates.json" with { type: "json" };
import deeds1J from "../data/deeds.json" with { type: "json" };
import aud3J from "../data/audiences-3.json" with { type: "json" };
import linesJ from "../data/lines.json" with { type: "json" };
import { arcScene, arcChoose, arcsEnd, arcFxText, arcApply, arcBark } from "../arcs/arcs.ts";
import { assault, battleMove, fightScene, isFight, landing, mirror } from "./battle.ts";
import type { State, Man, Skill, Fx, Mode, Scene, Step, Clue, Goal, Decree, Want, Intent, Faction, Vote, Call, Link } from "./types.ts";

// ---------- small helpers ----------
export function rnd(s: { rng: number }): number { // mulberry32
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const deedsJ: Record<string, string> = { ...(deeds1J as Record<string, string>), ...(aud3J.deeds as Record<string, string>) };
/** Goes round a list, so that a line doesn't come back until the others have been heard. */
export function inTurn(s: State, key: string, xs: string[]): string { const t: Record<string, number> = (s.flags.turns ??= {}), n = (t[key] = (t[key] ?? s.seed % xs.length) + 1); return xs[n % xs.length]; }
const pick = <T>(s: State, xs: T[]) => xs[Math.floor(rnd(s) * xs.length)];
const int = (s: State, a: number, b: number) => a + Math.floor(rnd(s) * (b - a + 1));
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
export const YOU_ID = YOU;
/** The next line of a kind of everyday report. */
const line = (s: State, k: Exclude<keyof typeof linesJ, "note" | "his">) => { const n = ((s.flags.lines ??= {})[k] = (s.flags.lines[k] ?? s.seed % 7) + 1); return linesJ[k][n % linesJ[k].length]; };
/** How the work went: about half the time, how this man in particular did it (each of those once a reign). */
const workLine = (s: State, id: string, post: "treasury" | "bread" | "walls" | "ships" | "army") => {
  const his = linesJ.his as Record<string, string>, told: string[] = (s.flags.told ??= []), k = id === YOU ? undefined : s.men[id].traits.map((t) => `${post}:${t}`).find((x) => his[x] && !told.includes(x));
  if (k && (s.t + s.seed + post.length) % 3) { told.push(k); return his[k].replace(/\{A\}/g, short(id)); }
  return line(s, post);
};
export const sgn = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
export const name = (id: string) => (id === YOU ? "You" : MEN[id].name);
export const short = (id: string) => (id === YOU ? "You" : MEN[id].name.replace(/ (the|of) .*/, ""));
export const table = (s: State) => s.order.filter((id) => s.men[id].status === "table");
export const has = (s: State, id: string, t: string) => id !== YOU && !!s.men[id]?.traits.includes(t);
export const mine = (s: State, t: string) => s.traits.includes(t);
export const skillIn = (s: State, id: string, k: Skill): number => id === YOU
  ? (k === "tongue" && mine(s, "orator") ? 5 : k === "war" && mine(s, "soldier") ? 4 : k === "secrets" && mine(s, "ledger") ? 4 : YOUR_SKILLS[k]) + (k === "war" && Y.holds(s, "archytas") ? 2 : 0)
  : Math.max(0, (s.men[id]?.mood === "drunk" || s.men[id]?.mood === "bitter" ? -1 : 0) + Math.min(6, MEN[id].skills[k] + (k === "tongue" && has(s, id, "charming") ? 1 : 0)));
const skillOf = (id: string, k: Skill) => MEN[id].skills[k]; // a man's own nature, for clues
export const foe = (s: State) => (s.cycle === 0 ? "Himilcon" : s.cycle === 1 ? "Magon" : "Hanno");
export const year = (s: State) => Math.floor(s.t / 4) + 1;
export const endAt = (s: State) => s.landing + 4;
export const isRival = (s: State, a: string, b: string) => s.rivals.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
export const isFriend = (s: State, a: string, b: string) => s.friends.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
export const postOf = (s: State, id: string) => Object.keys(s.posts).find((p) => s.posts[p] === id) ?? null;
export const jobOf = (s: State, id: string) => s.plan[id] ?? (postOf(s, id) ? `post:${postOf(s, id)}` : null);
export const dug = (s: State, id: string) => id !== YOU && s.men[id].tenure >= 3;
export const story = (s: State, text: string, big = false, at?: string, k?: string) => { s.story.push({ t: s.t, text, big, ...(at ? { at } : {}), ...(k ? { k } : {}) }); };
/** A line from lines.json that goes round, with its names filled in: {A} {B} men, {T} a town, {W} {Wc} a front, {F} the general. */
export const lineOf = (s: State, k: Exclude<keyof typeof linesJ, "note" | "his">, fill: Record<string, string>) => line(s, k).replace(/\{(\w+)\}/g, (m, x: string) => fill[x] ?? m);
export const tagged = (s: State, k: string) => s.story.filter((x) => x.k === k);
const bestSkill = (id: string): Skill => (["war", "silver", "tongue", "secrets"] as Skill[]).reduce((a, b) => (skillOf(id, b) > skillOf(id, a) ? b : a));
export const SKILL_NAME: Record<Skill, string> = { war: "War", silver: "Money", tongue: "Speech", secrets: "Spying" };
export const FACTION_NAME: Record<Faction, string> = { family: "Your family", rich: "The rich families", citizens: "The citizens", guard: "The mercenaries" };

export function feel(s: State, id: string, n: number, why: string) {
  const m = s.men[id];
  if (!m || m.status !== "table" || !n) return;
  if (n <= -2 && m.traits.includes("grudging")) n -= 1;
  m.love = clamp(m.love + n, -5, 5);
  m.log.push({ t: s.t, love: n, why });
}
export const grow = (s: State, id: string, n: number) => { if (id !== YOU && s.men[id] && n > 1 && s.men[id].traits.includes("modest")) n -= 1; if (id !== YOU && s.men[id]) s.men[id].might = clamp(s.men[id].might + n, 1, 12); };

// ---------- the bonds ----------
/** What holds a man besides his own heart. The heart may be hidden; the chain never is. */
export function links(s: State, id: string): Link[] {
  const m = s.men[id], out: Link[] = [];
  if (m.owes) out.push({ kind: "debt", n: m.owes, name: m.owes > 1 ? `${m.owes} debts` : "A debt", why: "He owes you a favour, and you can ask for it." });
  if (m.bound) out.push({ kind: "marriage", n: 2, name: "Marriage", why: "He married into your house." });
  if (m.oath) out.push({ kind: "oath", n: Y.holds(s, "goddesses") ? 3 : 2, name: "The great oath", why: "He swore by the goddesses, torch in hand." });
  if (m.hostage) out.push({ kind: "hostage", n: 2, name: "His son", why: "His boy lives at your court, with a guard on the door." });
  if (postOf(s, id)) out.push({ kind: "seat", n: 1, name: "His seat", why: "You gave it to him. You could take it back." });
  const f = Math.max(0, Math.floor(s.dread / 3) + (Y.holds(s, "mightIsRight") ? 1 : 0) - (m.traits.includes("brave") ? 1 : 0));
  if (f) out.push({ kind: "fear", n: f, name: "Fear", why: "It holds all of them, for as long as they think you're strong." });
  return out;
}
export const chain = (s: State, id: string) => links(s, id).reduce((a, l) => a + l.n, 0);
/** What really holds him: his heart plus the chain. A false oath holds nothing. */
export const hold = (s: State, id: string) => s.men[id].love + chain(s, id) - (s.men[id].falseOath ? 2 : 0);

// ---------- what you can see ----------
export const band = (love: number) => (love <= -3 ? "Hates you" : love < 0 ? "Bitter" : love < 2 ? "Unsure" : love < 4 ? "Loyal" : "Devoted");
/** Not long ago you learned for certain that he was against you, so what his face says now isn't taken for the truth. */
const doubted = (s: State, id: string) => { const f = s.men[id].found; return !!f && s.t - f.t <= 5 && ["Hates you", "Bitter"].includes(f.label); };
export function reading(s: State, id: string): { label: string; sure: boolean; tone: "bad" | "poor" | "mid" | "good" | "mask" } {
  const m = s.men[id];
  const tone = (l: string) => (l === "Hates you" ? "bad" : l === "Bitter" ? "poor" : l === "Unsure" ? "mid" : "good") as any;
  if (m.traits.includes("drunkard") || m.mood === "drunk" || m.mood === "frank") { const l = band(m.love); return { label: l, sure: true, tone: tone(l) }; }
  if (s.t - m.seen <= 1 && s.flags[`lieseen_${id}`] && doubted(s, id)) return { label: "Says he's loyal", sure: false, tone: "mask" }; // you knew better a moment ago
  if (s.t - m.seen <= 1) { const l = s.flags[`lieseen_${id}`] ? "Loyal" : band(m.love); return { label: l, sure: true, tone: tone(l) }; }
  if (Y.holds(s, "knowThyself")) return { label: band(m.love), sure: false, tone: tone(band(m.love)) };
  if (s.dread >= 7) return { label: "Says he's devoted", sure: false, tone: "mask" };
  if (s.dread < 4 && doubted(s, id) && (m.liar || m.love >= 2)) return { label: "Says he's loyal", sure: false, tone: "mask" };
  if (m.liar) return { label: s.dread >= 4 ? "Says he's loyal" : "Loyal", sure: false, tone: s.dread >= 4 ? "mask" : "good" };
  if (s.dread >= 4) return m.love >= 2 ? { label: "Says he's loyal", sure: false, tone: "mask" } : { label: "Too afraid to say", sure: false, tone: "mask" };
  return { label: band(m.love), sure: false, tone: tone(band(m.love)) };
}
export function away(s: State, id: string): boolean {
  const j = s.plan[id];
  return !!j && !j.startsWith("post:");
}
export function guardParts(s: State): { label: string; n: number }[] {
  const out = [{ label: "Your own standing", n: s.guard }];
  const d = s.posts.door;
  if (d === YOU && !away(s, YOU)) out.push({ label: "You stand your own watch", n: 3 });
  else if (d && !away(s, d)) out.push({ label: `${short(d)} at your door`, n: doorMight(s, d) });
  if (s.dread >= 2) out.push({ label: "Fear of you", n: Math.floor(s.dread / 2) });
  if (mine(s, "haunted")) out.push({ label: "You sleep lightly", n: 1 });
  if (s.people >= 8) out.push({ label: "The people love you", n: 2 }); else if (s.people <= 2) out.push({ label: "The people hate you", n: -2 });
  if (away(s, YOU) && !Y.holds(s, "archytas")) out.push({ label: "You are outside the walls", n: -3 });
  if (W.built(s, "island")) out.push({ label: "The wall across the island", n: 3 });
  if (Y.holds(s, "equality") && s.people >= 6) out.push({ label: "You keep the people's laws", n: 3 });
  if (Y.holds(s, "friendSaying")) out.push({ label: "You go unsearched among friends", n: -2 });
  if (Y.holds(s, "oneBest") && postOf(s, YOU)) out.push({ label: "One man rules, and he's at his desk", n: 2 });
  const w = s.flags.watchful; if (w?.t === s.t && w.n) out.push({ label: w.n < 0 ? "You sent your guard away" : "Your friends are sleeping in the porch", n: w.n });
  return out;
}
export const guardNow = (s: State) => guardParts(s).reduce((a, p) => a + p.n, 0);
export const armySway = (s: State) => clamp(Math.floor((s.army - 6) / 2), 0, 4);
/** A big army is its general's before it is yours: what the man who holds it can add to a plot. */
export const armyMen = (s: State, id: string) => (s.posts.army === id && !away(s, id) && id !== YOU ? armySway(s) : 0);
/** What one man brings to a plot. */
export const brings = (s: State, id: string) => s.men[id].might + (has(s, id, "schemer") ? 2 : 0) + armyMen(s, id);
export const plotAll = (s: State) => (s.plot ? s.plot.members.reduce((a, id) => a + brings(s, id), 0) + s.plot.silver + s.kin : 0);
const plotHere = (s: State) => (s.plot ? s.plot.members.filter((id) => !away(s, id)).reduce((a, id) => a + brings(s, id), 0) + s.plot.silver + s.kin : 0);

/** How strong your spies say it is. They count heads in the dark: a good spymaster comes close, no spymaster hardly at all, and one who is in it himself tells you there's nothing to worry about. */
export function plotGuess(s: State): { lo: number; hi: number; by: string | null } {
  if (!s.plot) return { lo: 0, hi: 0, by: null };
  const by = s.posts.spies && !away(s, s.posts.spies) ? s.posts.spies : null, n = s.plot.reported, sk = by ? skillIn(s, by, "secrets") : 0;
  if (by && by !== YOU && s.plot.members.includes(by) && !s.plot.known.includes(by)) { const low = Math.max(2, Math.round(n * 0.55)); return { lo: low, hi: low + 1, by }; }
  const wide = s.plot.members.every((x) => s.plot!.known.includes(x)) ? 0 : !by ? 7 : sk >= 5 ? 0 : sk >= 4 ? 1 : sk >= 3 ? 3 : 5, off = wide ? (((s.seed ^ (s.plot.born * 7919)) >>> 3) + s.t * 5) % (wide + 1) : 0;
  return { lo: Math.max(1, n - off), hi: n + wide - off, by };
}
export const PEOPLE = (n: number) => (n <= 1 ? "At the gate" : n <= 2 ? "Hate you" : n <= 4 ? "Sullen" : n <= 7 ? "With you" : "Love you");
export const DREAD = (n: number) => (n <= 2 ? "Little" : n <= 3 ? "Wary" : n <= 5 ? "Careful" : n <= 6 ? "Afraid" : n <= 8 ? "Masked" : "Silent");
export function income(s: State): { label: string; n: number }[] {
  const out = [{ label: "Harbour dues", n: 2 }];
  let towns = 0, allies = 0;
  for (const t of Object.values(s.towns)) {
    if (t.id === "syracuse") continue;
    if (t.holder === "you") towns += t.fate === "sacked" || t.fate === "moved" ? 0 : (TOWNS[t.id].silver ?? 0) + (t.fate === "spared" ? 1 : 0);
    if (t.holder === "ally") allies += 1;
  }
  if (towns) out.push({ label: "Your towns", n: towns });
  if (allies) out.push({ label: "Allies", n: allies });
  if (s.flags.newCitizens) out.push({ label: "New citizens", n: s.flags.newCitizens });
  if (W.built(s, "stoas")) out.push({ label: "Rents from the long porches", n: 2 });
  const up = Math.max(0, Math.floor(s.army / 4) + Math.floor(s.ships / 4) - (mine(s, "paymaster") ? 1 : 0));
  if (up) out.push({ label: "Soldiers and rowers", n: -up });
  if (Y.holds(s, "enrichFriends") && s.silver > 0) out.push({ label: "Presents for your friends", n: -1 });
  return out;
}

// ---------- jobs ----------
export interface Preview { ok: boolean; why?: string; total?: number; need?: number; result: "sure" | "close" | "price" | "fail" | "steady"; parts?: string; gives: string[]; note?: string }
export const clueCount = (s: State, id: string) => (skillIn(s, id, "secrets") >= 4 ? 2 : 1) + (has(s, id, "schemer") ? 1 : 0);
export const doorMight = (s: State, id: string) => (has(s, id, "coward") ? Math.ceil(s.men[id].might / 2) : s.men[id].might) + (has(s, id, "cruel") ? 2 : 0);
/** Big works cost more the bigger they get. */
export const workCost = (s: State, k: string) => { const n = (s as any)[k] as number; return n >= 13 ? 4 : n >= 9 ? 3 : n >= 5 ? 2 : 1; };
const postYield = (s: State, id: string, post: string): number => seatWork(s, id, post) * (id === YOU && Y.holds(s, "oneBest") ? 2 : 1);
const seatWork = (s: State, id: string, post: string) => {
  const def = POSTS.find((p) => p.id === post)!;
  const k = def.skill === "might" ? 0 : skillIn(s, id, def.skill);
  const d = dug(s, id) && postOf(s, id) === post ? 1 : 0;
  if (post === "treasury") return 1 + Math.ceil(k / 2) + d - (has(s, id, "greedy") ? 1 : 0);
  if (post === "bread") return 1 + (k >= 4 ? 1 : 0) + d;
  const y = 1 + (k >= 4 ? 1 : 0) + d + (has(s, id, "builder") && post !== "army" ? 1 : 0);
  return (s as any)[post] >= 14 ? Math.min(1, y) : (s as any)[post] >= 9 ? Math.min(2, y) : y;
};
export const canMarch = (s: State, town: string) => (TOWNS[town].near ?? []).some((n) => s.towns[n].holder === "you" || s.towns[n].holder === "ally");
/** Every town you take makes the next one readier: the walls are manned before you arrive. */
export const wary = (s: State) => Math.max(0, Object.values(s.towns).filter((t) => t.holder === "you" && t.fate !== "moved" && t.id !== "syracuse").length);
export const townNeed = (s: State, town: string) => (TOWNS[town].need ?? 0) + Math.floor(s.t / 3) + wary(s);
/** An army that marched last season marches badly. */
export const tired = (s: State) => (s.flags.marched !== undefined && s.flags.marched === s.t - 1 && !Y.holds(s, "greatestState") ? 3 : 0);
export const talkNeed = (s: State, town: string) => (TOWNS[town].talk ?? 0) + (s.dread >= 6 ? 2 : 0);
/** What it takes to burn his camp. In his first season there his men are fresh, and they're all awake. */
export const campNeed = (s: State) => s.storm + 5 + (fresh(s) ? 5 : 0);
export const fresh = (s: State) => s.landed && s.t <= s.landing;

/** Some jobs sit differently with some men. The first line that fits him counts, and only if he succeeds. */
export const sentFor = (s: State, id: string, def: { sent?: any[] }) => def.sent?.find(({ if: c }) => c.you ? id === YOU : id !== YOU && (!c.faction || MEN[id].faction === c.faction) && (!c.trait || has(s, id, c.trait)) && (!c.id || c.id === id) && (!c.minMight || s.men[id].might >= c.minMight));
/** Before a battle that could go either way: what the man you send is worth in it, as far as you can see. */
function closeNote(s: State, id: string) {
  const w = skillIn(s, id, "war"), r = id === YOU ? null : reading(s, id);
  return `This one will be fought out, and can be lost. ${w >= 4 ? `${id === YOU ? "You know" : "He knows"} the work.` : w <= 1 ? `${id === YOU ? "You're" : "He's"} no soldier.` : ""}${!r ? "" : r.tone === "mask" ? " Nobody will tell you if he'll hold." : r.tone === "bad" || r.tone === "poor" ? " He may hang back." : r.label === "Unsure" ? " He may be slow to risk his men." : ""}`.trim();
}
export function preview(s: State, id: string, spot: string): Preview {
  const back = s.backing[spot] ?? 0;
  if (id === YOU && s.hurt > s.t) return { ok: false, why: "You are wounded this season.", result: "fail", gives: [] };
  if (id !== YOU && s.men[id].hurt > s.t) return { ok: false, why: `${short(id)} is recovering.`, result: "fail", gives: [] };
  const [kind, arg] = spot.split(":");
  if (id !== YOU && kind !== "post" && s.men[id].mood === "afraid") return { ok: false, why: `${short(id)} won't leave the city.`, result: "fail", gives: [] };
  if (kind === "post") {
    if (shut(s, arg)) return { ok: false, why: "That comes later.", result: "fail", gives: [] };
    const y = postYield(s, id, arg);
    const g: Record<string, string[]> = {
      door: [id === YOU ? "Guard +3" : `Guard ${sgn(doorMight(s, id))}`, ...(has(s, id, "cruel") ? ["People −1"] : [])], spies: [clueCount(s, id) >= 2 ? "Two clues if there's a plot" : "One clue if there's a plot", "Or the truth about one man"],
      treasury: [`Silver +${y}`, "People −1"], bread: [`People +${y}`, "Silver −1"], army: [y ? `Army +${y}` : "He can't find anyone willing", `Silver −${workCost(s, "army")}`], ships: [`Ships +${y}`, `Silver −${workCost(s, "ships")}`], walls: [`Walls +${y}`, `Silver −${workCost(s, "walls")}`],
    };
    return { ok: true, result: "steady", gives: g[arg] };
  }
  if (kind === "matter") {
    const m = s.matters.find((x) => x.uid === arg)!; const def = matterDef(m.id);
    const k = skillIn(s, id, def.skill), total = k + back;
    const result = total >= m.need ? "sure" : total === m.need - 1 ? "price" : "fail";
    return { ok: true, total, need: m.need, result, parts: `${SKILL_NAME[def.skill]} ${k}${back ? ` + ${back} silver` : ""}`, gives: result === "fail" ? fxText(s, def.lose) : [...fxText(s, def.win), ...fxText(s, sentFor(s, id, def)?.fx ?? [], { M: id })], note: result === "price" ? "He'll manage it, but it will cost 2 more silver." : undefined };
  }
  if (kind === "war" || kind === "camp") {
    const need = kind === "camp" ? campNeed(s) : townNeed(s, arg);
    if (kind === "war" && !canMarch(s, arg)) return { ok: false, why: "You need to hold a town next to it first.", result: "fail", gives: [] };
    if (kind === "war" && s.landed) return { ok: false, why: "Himilcon is between you and it.", result: "fail", gives: [] };
    const k = skillIn(s, id, "war") + (id === YOU && mine(s, "relentless") ? 1 : 0), weary = kind === "war" ? tired(s) : 0, total = field(s) + k + back - weary;
    const result = isFight(kind, total - need) ? "close" : total >= need ? "sure" : "fail";
    return { ok: true, total, need, result, parts: `Army ${field(s)} + War ${k}${back ? ` + ${back} silver` : ""}${weary ? ` − ${weary} tired` : ""}`, gives: result === "fail" ? ["Army −3"] : kind === "camp" ? ["Breaks the siege. You win."] : [`${TOWNS[arg].name} is yours`, "Army −1", ...(TOWNS[arg].holder === "tribute" && s.towns[arg].holder !== "carthage" ? ["Breaks the treaty: Himilcon +1"] : [])], note: result === "close" ? closeNote(s, id) : undefined };
  }
  if (kind === "talk") {
    if (!canMarch(s, arg)) return { ok: false, why: "You need a town next to it first.", result: "fail", gives: [] };
    if (s.landed) return { ok: false, why: "Himilcon is between you and it.", result: "fail", gives: [] };
    const k = skillIn(s, id, "tongue"), p = Math.floor(s.people / 3), total = k + p + back, need = talkNeed(s, arg);
    return { ok: true, total, need, result: total >= need ? "sure" : "fail", parts: `Speech ${k} + your good name ${p}${back ? ` + ${back} silver` : ""}`, gives: total >= need ? [`${TOWNS[arg].name} becomes an ally`, "Silver +1 a season"] : ["Silver −1"] };
  }
  return { ok: false, result: "fail", gives: [] };
}
export function gain(id: string, spot: string, s: State): string { // what the job does to the man himself
  if (id === YOU) return spot.startsWith("war") || spot === "camp" ? "Your standing grows if you win." : spot.startsWith("matter") && matterDef(s.matters.find((m) => `matter:${m.uid}` === spot)!.id).star ? "Your standing grows if you win." : "";
  if (spot.startsWith("war") || spot === "camp") return `He comes home bigger: might +2.`;
  if (spot.startsWith("matter") && matterDef(s.matters.find((m) => `matter:${m.uid}` === spot)!.id).star) return `He'll be famous for it: might +1.`;
  return "";
}
export const jobTitle = (s: State, uid: string) => N.fillE(s, matterDef(s.matters.find((m) => m.uid === uid)!.id).title);
export const jobStakes = (s: State, uid: string) => { const d = matterDef(s.matters.find((m) => m.uid === uid)!.id); return { win: fxText(s, d.win), lose: fxText(s, d.lose) }; };
export function occupant(s: State, spot: string): string | null {
  if (spot.startsWith("post:")) { const h = s.posts[spot.slice(5)]; return h && !away(s, h) ? h : null; }
  return Object.keys(s.plan).find((id) => s.plan[id] === spot) ?? null;
}
export function place(s: State, id: string, spot: string | null): string | null {
  if (s.phase !== "plan") return "Not now.";
  if (spot && !preview(s, id, spot).ok) return preview(s, id, spot).why ?? "He can't.";
  if (!spot) { if (s.plan[id]) delete s.plan[id]; else { const p = postOf(s, id); if (p) s.posts[p] = null; } return null; }
  if (spot.startsWith("post:")) {
    const p = spot.slice(5);
    delete s.plan[id];
    const old = postOf(s, id); if (old) s.posts[old] = null;
    s.posts[p] = id;
    return null;
  }
  for (const other of Object.keys(s.plan)) if (s.plan[other] === spot || ((spot.startsWith("war") || spot === "camp") && (s.plan[other].startsWith("war") || s.plan[other] === "camp"))) delete s.plan[other];
  if (spot.startsWith("talk")) for (const other of Object.keys(s.plan)) if (other !== id && s.plan[other].startsWith("talk")) delete s.plan[other]; // one embassy a season: two towns promised the same thing would compare
  s.plan[id] = spot;
  return null;
}
export function setBacking(s: State, spot: string, n: number) { s.backing[spot] = clamp(n, 0, 2); if (committed(s) > s.silver) s.backing[spot] = 0; }
export const committed = (s: State) => Object.entries(s.backing).reduce((a, [k, n]) => a + (occupant(s, k) ? n : 0), 0);
export function setWatch(s: State, id: string | null) { s.watch = id; }

// ---------- effects ----------
type Roles = Record<string, string | undefined>;
export function fxText(s: State, fx: Fx[], r: Roles = {}): string[] {
  const out: string[] = [];
  const who = (k: any) => short(r[k as string] ?? (k as string));
  for (const [k, a, b] of fx) {
    const n = a as number;
    if (["silver", "people", "dread", "walls", "ships", "army"].includes(k)) out.push(`${k[0].toUpperCase()}${k.slice(1)} ${sgn(n)}`);
    else if (k === "guard") out.push(`Guard ${sgn(n)}`);
    else if (k === "watchful") out.push(`Guard ${sgn(n)} this season`);
    else if (k === "storm") out.push(`Himilcon ${sgn(n)}`);
    else if (k === "landing") out.push(n < 0 ? "Carthage comes a season sooner" : "Carthage comes a season later");
    else if (k === "plot" || k === "plotSilver") out.push(s.plot ? `Plot ${sgn(n)}` : n > 0 ? "The next plot starts stronger" : "The next plot starts weaker");
    else if (k === "clue" || k === "trueclue") out.push(s.plot || s.t < 1 ? "A clue about the plot" : "A clue, if there's a plot");
    else if (k === "reveal") out.push(`You learn what ${who(a)} feels`);
    else if (k === "revealWorst") out.push("You learn who likes you least");
    else if (k === "love") out.push(`${who(a)}: heart ${sgn(b as number)}`);
    else if (k === "loveId") { if (s.men[a as string]?.status === "table") out.push(`${short(a as string)}: heart ${sgn(b as number)}`); }
    else if (k === "loveFaction") { const f = table(s).filter((m) => MEN[m].faction === a).map(short); if (f.length) out.push(`${f.join(" and ")}: heart ${sgn(b as number)}`); }
    else if (k === "might") out.push(`${who(a)}: might ${sgn(b as number)}`);
    else if (k === "kill") out.push(`${who(a)} dies`, `Dread +${mine(s, "ruthless") ? 1 : 2}`);
    else if (k === "exile") out.push(`${who(a)} joins Himilcon`, ...(mine(s, "patient") ? [] : ["Dread +1"]));
    else if (k === "execute") out.push(`${who(a)} is put to death`, "Dread +1");
    else if (k === "banish") out.push(`${who(a)} joins Himilcon`);
    else if (k === "bind") out.push(`${who(a)}: heart +3, might +1`, "Two links: marriage");
    else if (k === "owe") out.push(`${who(a)} owes you${(b as number) > 1 ? ` ${b} debts` : " a debt"}`);
    else if (k === "friends") out.push("They become friends");
    else if (k === "promise") out.push(`${who(a)} expects a seat by season's end`);
    else if (k === "unseat") out.push(`${who(a)} loses his seat`);
    else if (k === "recall") out.push(`${who("X")} returns to your table`);
    else if (k === "recruit") out.push(`${r.N ? short(r.N) : "He"} joins your table`);
    else if (k === "kin") { if (n < 0 && fx.every((f) => f[0] !== "kinUp")) out.push("One family forgives you"); }
    else if (k === "kinUp") out.push("Their kin will help any plot (+1)");
    else if (k === "enemies") out.push("They become enemies");
    else if (k === "accident") out.push(`${who(a)} dies. Nobody can say it was you`);
    else if (k === "holds") out.push(`${who(a)} knows what you did`);
    else if (k === "dropHold") { if (fx.every((f) => f[0] !== "kill" && f[0] !== "execute")) out.push(`${who(a)} has nothing over you now`); }
    else if (k === "loveAll") out.push(`Every heart ${sgn(a as number)}`);
    else if (k === "enemyPeace") out.push(`${N.enemy(s)?.name ?? "He"} makes peace with you`);
    else if (k === "enemy" && N.enemy(s)) out.push(`${N.enemy(s)!.name}: strength ${sgn(n)}`);
    else if (k === "townFree") out.push(`You give up ${TOWNS[a as string].name}`);
    else if (k === "enemy" || k === "turncoat") { const t = N.enemyFx(s, [k, a] as Fx); if (t) out.push(t); }
    else { const t = arcFxText(s, [k, a, b] as Fx, r); if (t) out.push(t); }
  }
  // "Dread +1" three times over reads better as "Dread +3".
  const sums: Record<string, number> = {}; for (const x of out) { const m = x.match(/^(Silver|People|Dread|Guard|Army|Walls|Ships) ([+−-]?\d+)$/); if (m) sums[m[1]] = (sums[m[1]] ?? 0) + Number(m[2].replace("−", "-")); }
  const met = new Set<string>();
  return out.reverse().filter((x) => { const k = x.match(/^(Silver|People|Dread|Guard|Army|Walls|Ships) [+−-]?\d+$/)?.[1] ?? ""; if (!k) return true; if (met.has(k)) return false; met.add(k); return true; }).map((x) => { const k = x.match(/^(\w+) [+−-]?\d+$/)?.[1] ?? ""; return k in sums ? `${k} ${sgn(sums[k])}` : x; }).reverse();
}
export function apply(s: State, fx: Fx[], r: Roles = {}, why = "you decided against him", good = why) {
  for (const [k, a, b, c] of fx) {
    const n = a as number, id = r[a as string] ?? (a as string);
    if (k === "letGo") { leavePlot(s, id); s.men[id].seen = s.t; story(s, `${name(id)} told you to your face that nobody should have what you have, and you gave the assembly back its vote.`, true); continue; }
    if (W.workFx(s, k as string, a as string)) continue;
    if (k === "silver") s.silver = Math.max(0, s.silver + n);
    else if (k === "people") s.people = clamp(s.people + n, 0, 10);
    else if (k === "kinUp") s.kin += 1;
    else if (k === "accident") { if (s.men[id].status === "dead") continue; fall(s, id); story(s, `${name(id)} fell down his own stairs in the dark, and died.`, true); }
    else if (k === "holds") { (s.flags.holds ??= {})[id] = b; s.flags[`s_${b}`] = s.t; }
    else if (k === "dropHold") delete s.flags.holds?.[id];
    else if (k === "loveAll") table(s).forEach((m) => feel(s, m, n, n < 0 ? why : good));
    else if (k === "enemyPeace") { const e = N.enemy(s); if (e) { e.status = "peace"; story(s, `${e.name} made peace with you.`, true); } }
    else if (k === "enemies") { if (!isRival(s, r.A!, r.B!)) s.rivals.push([r.A!, r.B!]); }
    else if (k === "dread") s.dread = clamp(s.dread + n, 0, 10);
    else if (k === "walls" || k === "ships" || k === "army") s[k] = clamp(s[k] + n, 0, 20);
    else if (k === "guard") s.guard = clamp(s.guard + n, 1, 15);
    else if (k === "watchful") s.flags.watchful = { t: s.t, n: (s.flags.watchful?.t === s.t ? s.flags.watchful.n : 0) + n };
    else if (k === "storm") s.storm = Math.max(4, s.storm + n);
    else if (k === "landing") { if (!s.landed) s.landing = Math.max(s.t + 2, s.landing + n); }
    else if (k === "plot" || k === "plotSilver") { if (s.plot) s.plot.silver += n; else s.flags.seed = (s.flags.seed ?? 0) + n; }
    else if (k === "clue") giveClue(s, false, false, true);
    else if (k === "trueclue") giveClue(s, true, false, true);
    else if (k === "reveal") see(s, id);
    else if (k === "revealWorst") { if (r.W) see(s, r.W); }
    else if (k === "love") feel(s, id, b as number, (b as number) < 0 ? why : good);
    else if (k === "loveId") feel(s, a as string, b as number, (b as number) < 0 ? why : good);
    else if (k === "loveFaction") table(s).filter((m) => MEN[m].faction === a).forEach((m) => feel(s, m, b as number, (b as number) < 0 ? why : good));
    else if (k === "might") grow(s, id, b as number);
    else if (k === "kill") kill(s, id);
    else if (k === "exile") exile(s, id);
    else if (k === "execute") execute(s, id);
    else if (k === "banish") { const d = s.dread; exile(s, id); s.dread = d; }
    else if (k === "mark") s.flags[`s_${a}`] = s.t;
    else if (k === "learnWant") { if (s.men[id]) s.men[id].wantKnown = true; }
    else if (k === "bind") bind(s, id);
    else if (k === "owe") { if (s.men[id]) s.men[id].owes = clamp(s.men[id].owes + (b as number), 0, 3); }
    else if (k === "friends") { if (!isFriend(s, r.A!, r.B!)) s.friends.push([r.A!, r.B!]); }
    else if (k === "promise") s.men[id].promise = s.t + 1;
    else if (k === "unseat") { const p = postOf(s, id); if (p) s.posts[p] = null; s.men[id].tenure = 0; if (s.flags.start) for (const q in s.flags.start) if (s.flags.start[q] === id) s.flags.start[q] = null; }
    else if (k === "recall") { const x = r.X!; s.men[x].status = "table"; s.men[x].love = 1; s.men[x].since = s.t; s.storm = Math.max(4, s.storm - Math.ceil(s.men[x].might / 2)); story(s, `You called ${name(x)} home from exile.`); }
    else if (k === "recruit") recruit(s, r.N!);
    else if (k === "kin") s.kin = Math.max(0, s.kin - 1);
    else if (k === "townFree") s.towns[a as string] = { id: a as string, holder: "you", fate: "sacked" };
    else if (k === "enemy" || k === "turncoat") N.enemyApply(s, [k, a] as Fx);
    else arcApply(s, [k, a, b, c] as Fx, r, why);
  }
}
export function see(s: State, id: string) { const m = s.men[id]; if (!m) return; m.seen = s.t; m.wantKnown = true; delete s.flags[`lieseen_${id}`]; m.found = { t: s.t, label: band(m.love) }; }
/** A man falls: dead, out of his seat, out of any plot. No dread, no feud. */
export function fall(s: State, id: string) { silence(s, id); s.men[id].status = "dead"; vacate(s, id); leavePlot(s, id); }
export function vacate(s: State, id: string) { const p = postOf(s, id); if (p) s.posts[p] = null; delete s.plan[id]; if (s.watch === id) s.watch = null; s.intents = s.intents.filter((i) => i.who !== id && i.other !== id); }
/** He's in the plot, or you've only just caught him in one. The plot may be gone by the time you decide what to do with him. */
export const guilty = (s: State, id: string) => !!s.plot?.members.includes(id) || (s.men[id]?.caught !== undefined && s.t - s.men[id].caught! <= 1);
/** Whatever he was waiting to say to you goes with him. */
function silence(s: State, id: string) { s.scenes = s.scenes.filter((x, i) => i === 0 && s.phase === "scene" || !["ask", "audience", "rival", "break", "sign"].includes(x.kind) || ![x.who, x.A, x.B].includes(id)); }
export function leavePlot(s: State, id: string) {
  const p = s.plot; if (!p?.members.includes(id)) return;
  s.men[id].caught = s.t;
  const less = brings(s, id), lied = s.posts.spies === id && !p.known.includes(id) && s.men[id].status === "table";
  p.members = p.members.filter((x) => x !== id);
  // the count drops at once, and you hear it if he was one of them, or the one who counted
  p.grew = undefined;
  if (!p.known.includes(id) && s.men[id].status !== "table") p.grew = `It's weaker without ${short(id)}. He was one of them.`;
  p.reported = Math.max(1, p.reported - less);
  if (lied) p.grew = `${short(id)} was counting them for you, and he told you a smaller number than the true one.`;
  if (!p.members.length) { s.plot = null; s.flags.quiet = s.t + 2; s.flags.broken = { t: s.t, who: id }; story(s, lineOf(s, "plotEnded", {}), false, undefined, "plotEnded"); }
}
/** An oath has two ends. Harm a sworn man you can't show to be guilty, and every other man who swore is free of his. */
export const oathsAtRisk = (s: State, id: string) => (s.men[id]?.oath && !s.plot?.known.includes(id) && !(s.men[id].caught !== undefined && guilty(s, id) && !s.plot?.members.includes(id)) ? table(s).filter((x) => x !== id && s.men[x].oath) : []);
function breakFaith(s: State, id: string) {
  const free = oathsAtRisk(s, id); if (!free.length) return;
  for (const x of free) { s.men[x].oath = false; s.men[x].falseOath = false; feel(s, x, 0, "you broke the oath from your side"); }
  s.scenes.push({ kind: "work", who: id, art: "temple", title: "You swore it too", text: `The priestess of the two goddesses has sent back the purple robe. It was in a basket, with the torch.\n\nWhen ${short(id)} went down there and swore to be true to you, you swore the same to him. The others who took that oath have heard what became of it. ${free.length === 1 ? `${short(free[0])} considers` : `${free.map(short).join(", ").replace(/, ([^,]*)$/, " and $1")} consider`} the matter closed.`, options: [{ label: "Send the robe back to her", fx: [], after: "", hint: `${free.length === 1 ? "His oath is" : "Their oaths are"} gone. You can ask again` }] } as any);
  if (s.phase === "plan") { s.phase = "scene"; s.flags.midplan = true; }
  story(s, `You broke faith with ${name(id)}, and the other oaths went with his.`, true);
}
export function kill(s: State, id: string): boolean {
  const did = guilty(s, id), m = s.men[id]; silence(s, id); if (!did) breakFaith(s, id);
  m.status = "dead"; m.trueDeath = did || m.caught !== undefined ? "guilty" : "innocent"; vacate(s, id);
  const cold = Y.holds(s, "purge"); if (cold) s.guard = clamp(s.guard + 2, 1, 15); else s.dread = clamp(s.dread + (mine(s, "ruthless") ? 1 : 2), 0, 10); if (Y.holds(s, "goddesses")) s.people = clamp(s.people - 2, 0, 10); s.kin += 1; if (m.traits.includes("beloved")) s.people = clamp(s.people - 3, 0, 10); s.flags.killed = id; s.flags.killedAt = s.t; s.flags.kills = (s.flags.kills ?? 0) + 1; s.flags.harsh = true;
  if (did) {
    leavePlot(s, id);
    if (s.plot) { giveClue(s, true, false, true); }
  } else { s.people = clamp(s.people - 1, 0, 10); s.flags.innocents = (s.flags.innocents ?? 0) + 1; }
  for (const o of table(s)) {
    let n = did ? 0 : -1;
    if (MEN[o].faction === MEN[id].faction) n -= 1;
    if (isFriend(s, o, id)) n -= 2;
    if (s.men[o].want === "safety") n -= 1;
    if (isRival(s, o, id)) n += 1;
    feel(s, o, n, `you killed ${short(id)}`);
  }
  T.harm(s, id, "killed");
  story(s, `You killed ${name(id)}. ${did ? "He was guilty." : m.caught !== undefined ? "He'd plotted against you once, and you'd let him live." : "He was innocent."}`, true);
  return did;
}
function execute(s: State, id: string) { // by law: no feud, and nobody tells you whether he did it
  const m = s.men[id]; silence(s, id); m.trueDeath = guilty(s, id) || m.caught !== undefined ? "guilty" : "innocent"; m.status = "dead"; vacate(s, id); leavePlot(s, id);
  s.dread = clamp(s.dread + 1, 0, 10); s.flags.kills = (s.flags.kills ?? 0) + 1; s.flags.harsh = true; s.flags.killed = id; s.flags.killedAt = s.t;
  for (const o of table(s)) feel(s, o, (isFriend(s, o, id) ? -2 : 0) - (s.men[o].want === "safety" ? 1 : 0) + (isRival(s, o, id) ? 1 : 0), `you had ${short(id)} put to death`);
  T.harm(s, id, "killed");
  story(s, `${name(id)} was put to death, by law.`, true);
}
export function exile(s: State, id: string) {
  silence(s, id); if (!guilty(s, id)) breakFaith(s, id);
  const m = s.men[id]; m.status = "exile"; vacate(s, id); leavePlot(s, id);
  if (!mine(s, "patient")) s.dread = clamp(s.dread + 1, 0, 10); s.storm += Math.ceil(m.might / 2); s.flags.harsh = true; s.flags.exiles = (s.flags.exiles ?? 0) + 1;
  for (const o of table(s)) feel(s, o, (isFriend(s, o, id) ? -2 : 0) - (s.men[o].want === "safety" ? 1 : 0) + (isRival(s, o, id) ? 1 : 0), `you exiled ${short(id)}`);
  T.harm(s, id, "exiled");
  story(s, `You exiled ${name(id)}. He went to Carthage.`, true); N.sentAway(s, id);
}
/** He goes over to Carthage by himself: nobody blames you, and he takes his own men with him. */
export function defect(s: State, id: string) {
  const m = s.men[id]; silence(s, id); m.status = "exile"; vacate(s, id); leavePlot(s, id); s.storm += Math.ceil(m.might / 2); N.sentAway(s, id, true);
}
function bind(s: State, id: string) { const m = s.men[id]; m.bound = true; m.owes += 1; feel(s, id, 3, "he married into your house"); grow(s, id, 1); if (m.love >= 0) leavePlot(s, id); story(s, lineOf(s, "wed", { A: name(id) })); }
export function recruit(s: State, id: string) {
  s.pool = s.pool.filter((x) => x !== id);
  if (!s.men[id]) { s.men[id] = makeMan(s, id); s.order.push(id); }
  const m = s.men[id]; m.status = "table"; m.love = Y.holds(s, "menOfSense") ? 0 : 2; m.since = s.t; m.might = Math.min(m.might, 2);
  m.owes = 1; m.log.push({ t: s.t, love: 0, why: "you gave him a chair" });
  story(s, lineOf(s, "seated", { A: name(id) }));
}

// ---------- the plot ----------
const TESTS: Record<string, (s: State, id: string, v: string) => boolean> = {
  faction: (_s, id, v) => MEN[id].faction === v,
  best: (_s, id, v) => bestSkill(id) === v,
  want: (s, id, v) => s.men[id].want === v,
  seat: (s, id, v) => (v === "yes") === !!(s.flags.start && Object.values(s.flags.start).includes(id)),
  might: (s, id, v) => (v === "big" ? s.men[id].might >= 4 : s.men[id].might <= 3),
  tied: (s, id, v) => (v === "yes") === T.tiesOf(s, id).length > 0,
  weak: (_s, id, v) => skillOf(id, v as Skill) <= 1,
  fond: (s, id) => s.men[id].love >= 2,
};
/** He was in it, he left it, and he told you: for a year nobody counts him again, and nobody asks him back. */
export const outOfIt = (s: State, id: string) => s.t - (s.plot?.out?.[id] ?? -9) < 4;
const toldYou = (s: State, id: string) => { if (s.plot) (s.plot.out ??= {})[id] = s.t; };
export const fits = (s: State, id: string, c: Clue) => { if (outOfIt(s, id)) return false; const [k, v] = c.test.split(":"); return TESTS[k](s, id, v); };
/** The same question, answered only from what you've been shown: a man whose wants or heart you can't see may fit or may not. */
export const seems = (s: State, id: string, c: Clue): boolean | null => {
  const k = c.test.split(":")[0];
  if (outOfIt(s, id)) return false;
  if (k === "want" && !s.men[id].wantKnown) return null;
  if (k === "fond") { const l = reading(s, id).label; return ["Loyal", "Devoted"].includes(l) ? true : ["Unsure", "Bitter", "Hates you"].includes(l) ? false : null; }
  return fits(s, id, c);
};
const FAC_CLUE: Record<Faction, string> = { family: "One of them is your own family.", rich: "One of them comes from the rich families.", citizens: "One of them speaks for the citizens.", guard: "One of them came up through the mercenaries." };
const SK_CLUE: Record<Skill, string> = { war: "One of them is a soldier before anything else.", silver: "One of them is best with money.", tongue: "One of them could talk a crowd into anything.", secrets: "One of them is best at keeping secrets." };
const WANT_CLUE: Record<Want, string> = { glory: "One of them wants glory.", silver: "One of them wants silver.", respect: "One of them wants respect.", safety: "One of them is only afraid.", people: "One of them says it's for the people.", power: "One of them wants your chair." };
const WEAK: Record<Skill, string> = { war: "One of them has never been any use in a fight.", silver: "One of them can't count.", tongue: "One of them is no talker.", secrets: "One of them can't keep a secret to save his life." };
function clueTexts(s: State, id: string): { test: string; text: string }[] {
  const m = s.men[id], out = [
    { test: `faction:${MEN[id].faction}`, text: FAC_CLUE[MEN[id].faction] }, { test: `best:${bestSkill(id)}`, text: SK_CLUE[bestSkill(id)] }, { test: `want:${m.want}`, text: WANT_CLUE[m.want] },
    { test: `might:${m.might >= 4 ? "big" : "small"}`, text: m.might >= 4 ? "One of them is a big man in the city (might 4 or more)." : "One of them is a small man in the city (might 3 or less)." },
  ];
  const seat = TESTS.seat(s, id, "yes"); out.push({ test: `seat:${seat ? "yes" : "no"}`, text: seat ? "One of them held a seat this season." : "One of them had no seat this season." });
  if (T.tiesOf(s, id).length) out.push({ test: "tied:yes", text: "One of them is tied to another man at your table, by money or by marriage." });
  for (const k of ["war", "silver", "tongue", "secrets"] as Skill[]) if (skillOf(id, k) <= 1) out.push({ test: `weak:${k}`, text: WEAK[k] });
  return out;
}
/** The men the clues point at most. */
export const leading = (s: State, clues: Clue[]) => { const n = table(s).map((id) => ({ id, n: clues.filter((c) => fits(s, id, c)).length })), top = Math.max(...n.map((x) => x.n)); return n.filter((x) => x.n === top).map((x) => x.id); };
export function giveClue(s: State, sure: boolean, liar = false, earned = false): Clue | null {
  const p = s.plot; if (!p) return null;
  const t = table(s), had = new Set(p.clues.map((c) => c.test));
  const about = liar && !sure ? t.filter((x) => !p.members.includes(x)) : p.members.filter((x) => !p.known.includes(x));
  const opts = about.flatMap((id) => clueTexts(s, id)).filter((c) => !had.has(c.test));
  const good = opts.filter((c) => { const f = t.filter((x) => fits(s, x, c as any)); return f.length < t.length - 1 && (!liar || !p.members.some((x) => fits(s, x, c as any))); });
  // Loose talk never names a man: until the plot is three seasons old, a clue that would leave one man standing alone waits its turn. Following a man, a debt or the sword still finds him out.
  const left = (c: { test: string }) => leading(s, [...p.clues, c as Clue]).length, early = !earned && s.t - p.born < 3 && !p.known.length, pair = early ? (good.length ? good : liar ? [] : opts).filter((c) => left(c) > 1) : good, few = pair.filter((c) => left(c) === 3), wide = early && few.length ? few : pair;
  const from = wide.length ? wide : early ? [] : good.length ? good : liar ? [] : opts;
  if (!from.length) return null;
  const c = pick(s, from), clue: Clue = { t: s.t, text: c.text, test: c.test, ...(liar ? { lie: true } : {}) };
  p.clues.push(clue);
  return clue;
}
/** Before anybody comes for you: a man whose heart has turned back walks out, and names the leader. */
function confess(s: State, add: (x: Step) => void) {
  const p = s.plot; if (!p) return;
  // a man whose heart has turned back to you walks out, and names the leader
  for (const id of [...p.members]) if (id !== p.free && !R.set(s, id) && s.men[id].love >= 1 && hold(s, id) >= 4) {
    const lead = p.members.find((x) => x !== id);
    leavePlot(s, id); s.men[id].seen = s.t; s.men[id].wantKnown = true;
    if (lead && s.plot && !p.known.includes(lead)) p.known.push(lead);
    add({ kind: "plot", who: id, title: `${short(id)} comes to you at night`, text: lead ? `He came in by the kitchen, and he was crying. He'd sworn with them to kill you. He says that ${name(lead)} is in it.` : "He came in by the kitchen, and he knelt down and gave you the knife. There had been nobody but him.", good: true });
    story(s, lead ? `${name(id)} left the plot and confessed.` : `${name(id)} brought you the knife he'd meant for you.`, true);
  }
}
function begin(s: State, lead: string, add: (x: Step) => void) {
  s.plot = { members: [lead], silver: (s.mode === "learn" ? 2 : 3) + Math.min(4, year(s)) + (s.flags.seed ?? 0), born: s.t, clues: [], reported: 0, known: [] }; s.plot.reported = plotAll(s); s.flags.seed = 0;
  s.flags.lastPlot = s.t; giveClue(s, true);
  add({ kind: "plot", title: "They have begun to meet", text: `A man at your table has been asking, at night, who would stand with him if you were dead. ${s.plot.clues[0]?.text ?? ""}`.trim(), good: false });
  story(s, lineOf(s, "plotBegan", {}), false, undefined, "plotBegan");
}
/** A man you refused, and didn't hold. False if he has to wait for a better season. */
export function turnsOnYou(s: State, id: string, add: (x: Step) => void): boolean {
  const p = s.plot; if (p?.members.includes(id)) return true;
  if (!p) { if (shut(s, "plot") || (s.flags.quiet ?? -1) >= s.t) return false; begin(s, id, add); return true; }
  if (p.members.length >= 4 || p.members.some((x) => isRival(s, x, id))) return false;
  if (outOfIt(s, id)) return false;
  p.members.push(id); p.born = Math.max(p.born, s.t - 3); return true;
}
function stepPlot(s: State, add: (x: Step) => void) {
  const shy = (id: string) => has(s, id, "pious") && s.dread <= 3;
  const t = table(s);
  if (!s.plot) {
    if (shut(s, "plot") || (s.flags.quiet ?? -1) >= s.t) return;
    // no table stays quiet for ever: after four calm seasons somebody's money finds the man you hold most loosely
    const calm = s.t - Math.max(s.flags.quiet ?? 0, 0) >= 4 && !s.landed && !R.busy(s) ? [...t].filter((id) => !s.men[id].oath && !s.men[id].hostage && hold(s, id) <= 4).sort((a, b) => hold(s, a) - hold(s, b))[0] : undefined;
    const sour = t.filter((id) => id === calm || !shy(id) && !has(s, id, "coward") && (hold(s, id) <= -1 || (s.men[id].want === "power" && s.men[id].might >= 5 && hold(s, id) <= (s.men[id].might >= 8 ? 3 : 0))));
    // kindness doesn't answer everything: once a reign, a man who loves you decides that the city shouldn't have a tyrant at all
    const still = s.t - Math.max(s.flags.quiet ?? 0, s.flags.lastPlot ?? 0), just = !sour.length && !s.flags.freeman && s.t >= 5 && still >= 4 && !s.landed ? t.filter((id) => s.men[id].love >= 2 && !s.men[id].oath && !s.men[id].hostage && s.men[id].want !== "power" && !has(s, id, "coward")).sort((a, b) => s.men[b].might - s.men[a].might)[0] : undefined;
    if (just) {
      s.flags.freeman = just; s.flags.lastPlot = s.t; s.plot = { members: [just], free: just, silver: 5 + Math.min(4, year(s)), born: s.t, known: [], clues: [{ t: s.t, test: "fond:yes", text: "Whoever leads them doesn't hate you. His heart is Loyal or better." }], reported: 0 }; s.plot.reported = plotAll(s); giveClue(s, true);
      add({ kind: "plot", title: "Somebody has said the word \"tyrant\"", text: "A slave at one of the good houses heard men talking after dinner about Harmodius and Aristogeiton. One of them wept. He said that he'd never had anything from you but kindness, and that it made no difference.", good: false });
      story(s, "A plot began at your own table, and it was not for hatred.", false, undefined, "plotBegan");
      return;
    }
    if (sour.length && s.t >= 1 && (s.flags.quiet ?? -1) < s.t) {
      const lead = sour.reduce((a, b) => (s.men[b].might - s.men[b].love > s.men[a].might - s.men[a].love ? b : a));
      begin(s, lead, add);
    }
    return;
  }
  const p = s.plot;
  for (const id of table(s)) if (has(s, id, "gossip") && !p.members.includes(id) && rnd(s) < 0.4) { const c = giveClue(s, true); if (c) add({ kind: "plot", who: id, title: `${short(id)} couldn't keep it in`, text: c.text, good: true }); }
  confess(s, add);
  if (!s.plot) return;
  const join = t.filter((id) => !p.members.includes(id) && !shy(id) && (hold(s, id) <= (mine(s, "merciful") ? 0 : 1) + (T.drawnBy(s, id, p.members) ? 3 : 0) || s.men[id].mood === "vengeful") && !p.members.some((x) => isRival(s, x, id))).sort((a, b) => hold(s, a) - (T.drawnBy(s, a, p.members) ? 4 : 0) - hold(s, b) + (T.drawnBy(s, b, p.members) ? 4 : 0))[0];
  if (join && !outOfIt(s, join) && p.members.length < 4) { const by = T.drawnBy(s, join, p.members); if (by) { const x = T.tied(s, join, by); (p.drew ??= {})[join] = { by, kind: x?.kind ?? "promise" }; } p.members.push(join); p.born = Math.max(p.born, s.t - 3); }
  if (p.free && p.members.includes(p.free)) { if (p.silver < 10) p.silver += 1; }
  else if (p.silver < 6) p.silver += s.t % 2 || s.landed ? 1 : 0;
  if (s.people === 0) p.silver += 1;
  if (s.t - p.born >= (p.free ? 7 : 6) && plotAll(s) < guardNow(s)) { story(s, "A plot lost its nerve and broke up."); p.members.forEach((id) => feel(s, id, 1, "the plot came to nothing")); s.plot = null; s.flags.quiet = s.t + 1; add({ kind: "plot", title: "The whispering stops", text: "They counted your guards again, and each of them went home and said nothing to the others.", good: true }); }
}
function theSword(s: State, add: (x: Step) => void) {
  const p = s.plot; if (!p || s.t - p.born < 2) return;
  const door = s.posts.door, traitor = !!door && p.members.includes(door) && !away(s, door);
  const inside = !!s.plot && W.knowsDoors(s, s.plot.members), g = guardNow(s) - (traitor ? doorMight(s, door!) : 0) - (inside ? 3 : 0), str = plotHere(s);
  if (str <= g) return;
  const margin = str - g, names = p.members.filter((x) => !away(s, x));
  if (!names.length) return;
  const true_ = door && door !== YOU && !traitor && !away(s, door) && s.men[door].love >= 2;
  if (true_ && margin <= 3) {
    if (margin === 1) { const sc = pick(s, SCARS.filter((x) => !s.men[door!].scars.includes(x))); s.men[door!].scars.push(sc); feel(s, door!, 1, "he took the blade meant for you"); s.men[door!].titles.push("Shield of Dionysius"); grow(s, door!, 1); }
    else if (has(s, door!, "lucky") && !s.men[door!].saved) s.men[door!].saved = true;
    else { s.men[door!].status = "dead"; vacate(s, door!); }
    const lived = s.men[door!].status === "table";
    foiled(s, names, door!, lived ? `They came at night, ${str} strong against ${g}. ${name(door!)} stood at the top of the stairs and wouldn't move, and he was cut across the face.` : `They came at night, ${str} strong against ${g}. ${name(door!)} held the stairs alone until your men came up from the harbour. They found him sitting against your door.`);
    story(s, lived ? `${name(door!)} held the stairs and saved your life.` : `${name(door!)} died on the stairs in your place.`, true);
    return;
  }
  if (Y.holds(s, "friendSaying") && !s.flags.friendDied) {
    const f = table(s).filter((x) => !names.includes(x)).sort((a, b) => s.men[b].love - s.men[a].love)[0];
    if (f && s.men[f].love >= 1) { s.flags.friendDied = true; fall(s, f); foiled(s, names, f, `They came at night, ${str} strong against ${g}. ${name(f)} had come late to talk, and had fallen asleep on your couch with your cloak over him. In the dark they took him for you.`); story(s, `${name(f)} died in your place.`, true); return; }
  }
  if (margin <= (s.mode === "learn" || mine(s, "actor") ? 4 : 1) && !s.flags.wounded) {
    s.flags.wounded = true; s.hurt = s.t + 2; s.guard = Math.max(1, s.guard - 1);
    foiled(s, names, undefined, `They came at night, ${str} strong against ${g}. The first of them struck you under the ribs. It was dark, and the second struck the first.`);
    story(s, "They stabbed you, and you lived.", true);
    return;
  }
  s.over = { won: false, how: "sword", title: "The sword falls", killers: names, epithet: epithet(s, false), text: `${names.map(name).join(", ").replace(/, ([^,]*)$/, " and $1")} came for you on a ${["mild", "hot", "wet", "bitter"][s.t % 4]} night, ${str} strong against your ${g}.${traitor ? ` ${name(door!)}, who had the door, opened it for them.` : ""}${inside ? ` ${name(W.work(s)!.who)} had built the wall, and he had the keys.` : ""}\n\n${p.free && names.includes(p.free) ? `${name(p.free)} closed your eyes himself. He had the citadel gates taken off their hinges, and he sent for the assembly, and gave them back the city. They voted all that winter. In the spring they made him general, for a year, with a guard.` : `That night ${name([...names].sort((p, q) => s.men[q].might - s.men[p].might)[0])} sat down in your place. He had them bring more lamps, and he ate a little. Then he looked up, and saw the sword.`}` };
  story(s, `You were killed by ${names.map(name).join(" and ")}.`, true);
}
/** The same grievance in his own mouth: he becomes I. */
export const mouth = (x: string) => x.replace(/\bhimself\b/g, "myself").replace(/\bhim\b/g, "me").replace(/\bhis\b/g, "my").replace(/\bhe's\b/g, "I'm").replace(/\bhe\b(?=('d|'ll)?)/g, "I").replace(/\bHe\b/g, "I").replace(/\bI has\b/g, "I have").replace(/\bI hasn't\b/g, "I haven't").replace(/\bI doesn't\b/g, "I don't").replace(/\bI was\b/g, "I was");
/** Why he came for you, in his own words where he has some. */
export function cause(s: State, id: string): string {
  const asked = A.history(s, id), rest = asked && s.plot?.free !== id && s.men[id].want !== "power" && !s.plot?.drew?.[id] ? "" : cause0(s, id); return [asked, rest].filter(Boolean).join(" ");
}
function cause0(s: State, id: string): string {
  const d = s.plot?.drew?.[id], m = s.men[id], n = short(id); if (d) return d.kind === "promise" ? `${n} had been promised ${R.wonBy(s, id, [d.by])?.men.find((x) => x.id === id)?.offer ?? "something"} by ${short(d.by)}.` : d.kind === "debt" ? `${n} owed money to ${short(d.by)}, and ${short(d.by)} had asked for it.` : `${n} came because ${short(d.by)} is his kinsman now. He said that he'd had no choice.`;
  if (s.plot?.free === id) return `${n} said that he had nothing against you. He said that the city used to vote.`;
  if (m.want === "power") return `${n} said that you'd been a clerk, and that he'd have done it better.`;
  const hurt: Record<string, number> = {}; for (const x of m.log) if (x.love < 0 && x.why !== "gratitude fades") hurt[x.why] = (hurt[x.why] ?? 0) - x.love;
  const top = Object.entries(hurt).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w]) => w);
  return top.length ? `What ${n} had against you was this: ${top.join(", and ")}.` : `${n} wouldn't say why.`;
}
/** What was between you and him before he turned: his own words, what you gave him, and the seat he had. The reason he turned is cause(). */
export function between(s: State, id: string): string[] {
  const m = s.men[id], out: string[] = [], v = s.flags.vows?.[id] as { t: number; text: string } | undefined, p = postOf(s, id), fav = m.log.filter((x) => x.why === "you honoured him").length;
  if (v && v.t < s.t) out.push(`In ${dateOf(v.t).replace(/^./, (c) => c.toLowerCase()).replace(" BC", "")} he told you: ${v.text}`);
  const had = [...(m.bound ? ["married him into your house"] : []), ...(fav ? [`done him ${fav === 1 ? "a favour" : `${["two", "three", "four", "five"][fav - 2] ?? "many"} favours`}`] : [])];
  if (had.length) out.push(`You'd ${had.join(" and ")}.`);
  if (m.oath) out.push("He'd sworn the great oath to you.");
  if (p) out.push(`You'd given him ${POSTS.find((x) => x.id === p)!.name.replace(/^The /, "the ").replace(/^Your /, "your ")}${m.tenure > 1 ? `, ${m.tenure} seasons before` : ""}.`);
  if (m.hostage) out.push("You had his son.");
  return out;
}
function foiled(s: State, names: string[], _door: string | undefined, text: string) {
  const reasons = names.map((n) => cause(s, n)).join(" ").replace(/( He said that he'd had no choice\.)(.*)/s, (_, a, b) => a + b.replaceAll(a, " He said the same.")), one = names.length === 1;
  s.plot = null; s.flags.quiet = s.t + 2; for (const n of names) s.men[n].caught = s.t;
  const sc: Scene = { kind: "loyal", who: names[0], title: "The hair holds", text: `${text}\n\n${one ? `You have him now. It was ${name(names[0])}. He's` : `You have them now: ${names.map(name).join(", ").replace(/, ([^,]*)$/, " and $1")}. They're`} in the courtyard with ${one ? "his" : "their"} hands tied. ${reasons}${(() => { const x = between(s, names[0]); return x.length ? `\n\n${one ? "" : `You look at ${short(names[0])}. `}${x.join(" ")}` : ""; })()}`, art: "dagger", options: [
    { label: one ? "Kill him" : "Kill them all", fx: names.map((n) => ["kill", n] as Fx), after: "It took the morning. At dinner nobody asked for the salt." },
    { label: one ? "Exile him" : "Exile them", fx: names.map((n) => ["exile", n] as Fx), after: "The ship went out at dusk. When it was out of bowshot it turned west, for Carthage." },
    { label: one ? "Pardon him, to his face" : "Pardon them, to their faces", fx: [...names.map((n) => ["love", n, 3] as Fx), ...names.map((n) => ["owe", n, 2] as Fx), ["dread", -2], ["guard", -1], ["people", 1]], after: one ? "He'd made his will that morning. He asked you why, and you said that you'd been a clerk once and had made mistakes." : "They'd made their wills that morning. One of them asked you why, and you said that you'd been a clerk once and had made mistakes." },
  ] };
  s.scenes.push(sc);
}

// ---------- decrees: one word from you a season ----------
/** You can't honour one man without the others watching. The biggest man who isn't his friend takes it hardest. */
export const watcher = (s: State, who: string) => (Y.holds(s, "enrichFriends") ? [] : table(s)).filter((x) => x !== who && !isFriend(s, x, who) && !has(s, x, "modest") && s.t - (s.flags[`hon_${x}`] ?? -9) > 2).sort((a, b) => s.men[b].might - s.men[a].might || a.localeCompare(b))[0];
const honourGain = (s: State, id: string, truth: boolean) => { const m = s.men[id]; if (!m) return 2; return 2 - (s.t - (s.flags[`hon_${id}`] ?? -9) <= 3 ? 1 : 0) + ((truth || m.wantKnown) && m.want === "respect" ? 1 : 0) + (has(s, id, "proud") || has(s, id, "greedy") ? 1 : 0) + (mine(s, "forgiving") ? 1 : 0) + (Y.holds(s, "enrichFriends") ? 1 : 0) - (Y.holds(s, "mightIsRight") ? 1 : 0); };
export function decreeInfo(s: State, d: Decree): { ok: boolean; why?: string; cost: number; gives: string[] } {
  const { kind: k, who } = d; const m = s.men[who];
  const cost = k === "honour" ? 2 : k === "raise" ? 1 : 0;
  if (!who || (k !== "raise" && m?.status !== "table")) return { ok: false, why: "He isn't at your table.", cost, gives: [] };
  if (shut(s, k)) return { ok: false, why: "That comes later.", cost, gives: [] };
  if (s.decreeUsed) return { ok: false, why: "You've given your one order this season.", cost, gives: [] };
  if (s.silver - committed(s) < cost) return { ok: false, why: `Needs ${cost} silver.`, cost, gives: [] };
  if ((k === "kill" || k === "example") && Y.holds(s, "justBlessed")) return { ok: false, why: "You've sworn to live as a just man. There's always the court.", cost, gives: [] };
  if (k === "bind" && (s.flags.brides ?? 0) <= 0) return { ok: false, why: "Your house has nobody left to marry.", cost, gives: [] };
  if (k === "bind" && m.bound) return { ok: false, why: "He's already married into your house.", cost, gives: [] };
  if (k === "oath" && m.forsworn) return { ok: false, why: "He's broken that oath once. He'd only say the words.", cost, gives: [] };
  if (k === "oath" && m.oath) return { ok: false, why: "He's sworn already.", cost, gives: [] };
  if (k === "hostage" && m.hostage) return { ok: false, why: "You have the boy already.", cost, gives: [] };
  if (k === "raise" && table(s).length >= 7) return { ok: false, why: "Seven chairs, all taken.", cost, gives: [] };
  if (k === "example" && s.flags.example) return { ok: false, why: "You've done this once already, and nobody has forgotten it.", cost, gives: [] };
  if (k === "try" && table(s).length < 3) return { ok: false, why: "There aren't enough men left to vote.", cost, gives: [] };
  if (k === "odds" && !d.other) return { ok: true, cost, gives: ["They become enemies and can't plot together", "Both hearts −1"] };
  const hon = honourGain(s, who, false), dk = mine(s, "ruthless") ? 1 : 2;
  const risk = oathsAtRisk(s, who), oath = risk.length ? [`He swore, and so did you: ${risk.length === 1 ? `${short(risk[0])}'s oath goes` : `${risk.length} other oaths go`}${k === "strip" ? "" : ", unless he's guilty"}`] : [];
  const gives: Record<string, string[]> = {
    honour: [`Heart +${hon}`, `Might +${Y.holds(s, "enrichFriends") ? 2 : 1}`, "He owes you a debt", ...(watcher(s, who) ? [`${short(watcher(s, who))} is watching: heart −1`] : [])], bind: ["Heart +3", "Might +1", "He owes you a debt", "Two links: marriage"], oath: [`${Y.holds(s, "goddesses") ? "Three" : "Two"} links: the great oath`, "It binds you as well", ...(Y.holds(s, "goddesses") ? [] : ["Heart −1: he's insulted you asked"]), "A guilty man may refuse, or lie"], hostage: ["Two links: his son", "Heart −2", "Dread +1"], strip: ["Might −3", `Heart −3`, ...oath],
    try: ["The table votes. You need more than half", "Convict him and his life is yours, by law", "Lose, and he walks out bigger"],
    example: ["He dies, and his house with him", "Dread +3, people −2", "Any plot breaks. Nobody dares start one for a year", "Once in a reign", ...oath],
    kill: [`Dread +${dk}`, ...(m && m.traits.includes("beloved") ? ["People −3: they love him"] : []), "His kin will help the next plot (+1)", "If he's innocent, every heart sinks", ...oath], odds: ["They become enemies and can't plot together", "Both hearts −1"], raise: ["A new man, loyal for now"],
  };
  return { ok: true, cost, gives: gives[k] };
}
export function decree(s: State, d: Decree): Step | null {
  const info = decreeInfo(s, d); if (!info.ok) return null;
  s.inputs.push({ k: "decree", d }); s.decreeUsed = true; s.silver -= info.cost;
  const { kind: k, who } = d, m = s.men[who], n = k === "raise" ? "" : name(who);
  if (k === "honour") { const wt = watcher(s, who); if (wt) feel(s, wt, -1, `you honoured ${short(who)} and not him`); feel(s, who, honourGain(s, who, true), "you honoured him"); m.owes = Math.min(3, m.owes + 1); s.flags[`hon_${who}`] = s.t; grow(s, who, Y.holds(s, "enrichFriends") ? 2 : 1); T.favour(s, who); return { kind: k, who, good: true, title: `You honour ${n}`, text: line(s, "honour").replace("His mother was brought", MEN[who].faction === "family" ? "His nurse was brought" : "His mother was brought"), delta: info.gives }; }
  if (k === "bind") { s.flags.brides--; const was = s.plot?.members.includes(who), others = was ? s.plot!.members.filter((x) => x !== who) : []; bind(s, who);
    if (was && !s.plot?.members.includes(who)) { toldYou(s, who); see(s, who); if (s.plot && others[0] && !s.plot.known.includes(others[0])) s.plot.known.push(others[0]); story(s, `${n} had been plotting. He told you on his wedding night.`, true); return { kind: k, who, good: true, title: `${n} has something to tell you`, text: `He left the wedding couch and came to find you, with the garland still on. He'd sworn to kill you, he said, and now you were his father. ${others[0] ? `He says that ${name(others[0])} is in it.` : "There had been nobody else in it yet."}`, delta: [...info.gives, "He leaves the plot"] }; }
    return { kind: k, who, good: true, title: `${n} joins your house`, text: "They brought the girl to his house by torchlight, singing, with her mother walking behind. His sons will be your kin.", delta: info.gives }; }
  if (k === "hostage") { m.hostage = true; feel(s, who, -2, "you took his son to court"); s.dread = clamp(s.dread + 1, 0, 10); s.flags.harsh = true; story(s, `${n}'s son came to live at your court.`); return { kind: k, who, good: true, title: `${n}'s son comes to court`, text: "He'll have the best tutors in Sicily. There's a guard on his door, for his safety. You've written to his father to say how well he's eating.", delta: info.gives }; }
  if (k === "oath") {
    if (s.plot?.free === who) { freeTalk(s, who); story(s, `${n} would not swear.`, true); return { kind: k, who, good: false, title: `${n} won't swear`, text: "He took off the purple robe and folded it, and gave it back to the priestess. He said that he'd like to talk to you at home.", delta: ["He's in the plot"] }; }
    const inIt = !!s.plot?.members.includes(who);
    if (inIt && !has(s, who, "schemer") && (has(s, who, "pious") || rnd(s) < 0.5)) { if (!s.plot!.known.includes(who)) s.plot!.known.push(who); story(s, `${n} would not swear.`, true); return { kind: k, who, good: false, title: `${n} won't swear`, text: "He put on the purple robe, and took the torch, and went down with the priestess. He'd said the first line when he stopped. \"I can't,\" he said, and he put the torch down.", delta: ["He's in the plot"] }; }
    m.oath = true; m.falseOath = inIt; if (!Y.holds(s, "goddesses")) feel(s, who, -1, "you made him swear"); story(s, `${n} swore the great oath.`);
    return { kind: k, who, good: true, title: `${n} swears`, text: inTurn(s, "swears", ["He went down into the sanctuary in the goddess's purple, with a burning torch in his hand, and swore by Demeter and Kore to be faithful to you. Men who break that oath, the priestess says, are never buried.", "The robe was still damp from the last man. He held the torch well away from it and swore by the two goddesses, and then he asked the priestess whether it counted if he'd had to be told the words.", "He went down the steps in front of you, and you could see the torch shaking. He swore by the Mother and the Daughter. On the way up he said that he'd have been faithful to you without it."]), delta: info.gives.slice(0, 3) };
  }
  if (k === "strip") { breakFaith(s, who); grow(s, who, -3); feel(s, who, -3, "you stripped his honours"); T.harm(s, who, "cut"); return { kind: k, who, good: false, title: `You cut ${n} down`, text: "A herald read out his honours in the market, one after another, and after each of them he said: \"No longer.\"", delta: info.gives }; }
  if (k === "try") { s.trial = { who, called: [], bought: [] }; return { kind: k, who, title: `${n} is charged`, text: "The herald read the charge from the steps, as the law requires." }; }
  if (k === "example") return example(s, who);
  if (k === "kill") { const guilty = kill(s, who); return { kind: k, who, good: guilty, title: guilty ? `${n} was guilty` : `${n} was innocent`, text: guilty ? "Under his floor they found letters, and a list of names, and a knife. It was wrapped in linen from your own house." : "They searched his house for two days and found nothing but his will. He'd left you his armour.", delta: guilty ? [`Dread +${mine(s, "ruthless") ? 1 : 2}`, "The plot loses him", s.plot ? "You find a clue to the others" : "The plot is broken"] : [`Dread +${mine(s, "ruthless") ? 1 : 2}`, "People −1", "Every heart sinks"] }; }
  if (k === "odds") { const o = d.other!; T.cut(s, who, o); if (!isRival(s, who, o)) s.rivals.push([who, o]); s.friends = s.friends.filter(([a, b]) => !((a === who && b === o) || (a === o && b === who))); feel(s, who, -1, "someone set him against a friend"); feel(s, o, -1, "someone set him against a friend"); let t = "Each of them was told what the other had said about his wife. They don't greet each other now.";
    if (s.plot && s.plot.members.includes(who) && s.plot.members.includes(o)) { const w = s.men[who].might < s.men[o].might ? who : o; leavePlot(s, w); delete s.men[w].caught; t = "They'd been in something together, and you hadn't known it. One of them has walked out of it."; }
    return { kind: k, who, other: o, good: true, title: `${short(who)} against ${short(o)}`, text: t, delta: info.gives }; }
  recruit(s, who); return { kind: k, who, good: true, title: `${name(who)} takes a chair`, text: MEN[who].line, delta: ["Joins your table"] };
}
// ---------- the feast of the sword (Cicero, Tusculan Disputations 5.61 to 5.62) ----------
export const DAMOCLES_ID = "damocles";
export const feastReady = (s: State) => !shut(s, "feast") && !s.flags.feast && s.t >= 2 && s.phase === "plan" && !s.trial;
function feast(s: State): Scene {
  s.flags.feast = true;
  return { kind: "feast", art: "feast", history: true, source: "Cicero, Tusculan Disputations 5.61 to 5.62. Who sits there is up to you.", title: "Under the sword", text: "There's a couch of gold with a woven cover, and tables of silver, and garlands, and perfume burning. Handsome boys stand by to serve. Over the couch a sword hangs from the ceiling by one hair from a horse's tail.\n\nYou're going to have one of your friends sit in your place tonight. Which of them?", options: [...table(s).map((id) => ({ label: name(id), fx: [] as Fx[], tag: id })), { label: "Damocles", fx: [] as Fx[], tag: DAMOCLES_ID }] };
}
/** Hold the feast when you choose, once in a reign. It doesn't use up your order. */
export function holdFeast(s: State) { if (!feastReady(s)) return; s.inputs.push({ k: "feast" }); s.scenes = [feast(s)]; s.flags.midplan = true; s.phase = "scene"; }
/** Nobody can lie under the sword. What he does there depends on what he is. */
function underTheSword(s: State, sc: Scene, id: string) {
  const D = DAMOCLES.seat, fx: string[] = []; s.flags.sat = id; sc.who = id;
  if (id === DAMOCLES_ID) {
    const w = [...table(s)].sort((a, b) => s.men[a].love - s.men[b].love)[0]; see(s, w); s.dread = clamp(s.dread - 1, 0, 10); s.people = clamp(s.people + 1, 0, 10); s.flags.damoclesSat = true;
    sc.result = fill(s, D.damocles, { W: w }); sc.resultFx = ["Dread −1", "People +1", `You learn what ${short(w)} feels`]; story(s, "You sat Damocles under the sword. He begged to be let go.", true); return;
  }
  const m = s.men[id], inIt = !!s.plot?.members.includes(id), r = { A: id }; see(s, id); s.dread = clamp(s.dread + 1, 0, 10); fx.push("Dread +1", `${short(id)}: ${band(m.love).toLowerCase()}`);
  if (inIt) {
    const lead = s.plot!.members.find((x) => x !== id), free = s.plot!.free === id; leavePlot(s, id); toldYou(s, id); if (s.plot && lead && !s.plot.known.includes(lead)) s.plot.known.push(lead);
    sc.result = fill(s, lead ? D.plotter : D.lonePlotter, { A: id, B: lead }) + (free ? "\n\nHe had nothing against you, he said. He'd wanted the city to be free, and he'd thought that it would be simple." : ""); fx.push("He leaves the plot", ...(lead ? [`${short(lead)} is in it`] : [])); story(s, `${name(id)} sat under the sword, and told you everything.`, true);
  } else if (m.want === "power") { m.want = "safety"; feel(s, id, 1, "he sat in your place and understood"); sc.result = fill(s, D.power, r); fx.push("He'll never want your chair again", `${short(id)}: heart +1`); story(s, `${name(id)} sat under the sword, and stopped wanting your chair.`, true); }
  else if (m.love >= 2) { feel(s, id, 1, "he sat under the sword because you asked"); m.titles.push("Sat under the sword"); sc.result = fill(s, D.loyal, r); fx.push(`${short(id)}: heart +1`); story(s, `${name(id)} sat under the sword all evening, because you asked.`, true); }
  else if (has(s, id, "brave")) { grow(s, id, 1); m.titles.push("Laughed at the sword"); sc.result = fill(s, D.brave, r); fx.push(`${short(id)}: might +1`); story(s, `${name(id)} sat under the sword and laughed.`, true); }
  else { feel(s, id, -2, "you sat him under the sword"); sc.result = fill(s, m.love < 0 ? D.bitter : D.unsure, r); fx.push(`${short(id)}: heart −2`); story(s, `${name(id)} sat under the sword. He won't forget it.`, true); }
  sc.resultFx = fx;
}
/** What Damocles says to you this season. The more you're feared, the sweeter it gets. */
export function flattery(s: State): string {
  const fit = DAMOCLES.flattery.filter(({ if: c }) => !(c.sat && !s.flags.damoclesSat) && !(c.notSat && s.flags.damoclesSat) && !(c.dreadMin && s.dread < c.dreadMin) && !(c.siege && !s.landed) && !(c.killed && s.flags.killedAt !== s.t - 1) && !(c.example && !s.flags.example) && !(c.peopleMax !== undefined && s.people > c.peopleMax) && !(c.towns && Object.values(s.towns).filter((t) => t.holder === "you").length <= c.towns) && !(c.plot && !s.plot) && !(c.first && s.t > 0));
  const all = DAMOCLES.flattery, g = (s.t % 2 && s.t > 0 && fit[1]) || fit[0] || all[all.length - 1]; return g.say[(Math.floor(s.t / 2) + s.seed) % g.say.length];
}

// ---------- the law ----------
/** What the table would do with him, man by man. `shown` is only what you can see; `guilty` is the truth. */
export function votes(s: State): Vote[] {
  const tr = s.trial; if (!tr) return [];
  const a = tr.who, p = s.plot, ev = evidence(s, a), out: Vote[] = [];
  for (const id of table(s)) {
    if (id === a) continue;
    if (tr.called.includes(id)) { out.push({ id, guilty: true, shown: "guilty", why: ["He's paying what he owes"], fixed: "called" }); continue; }
    if (tr.bought.includes(id)) { out.push({ id, guilty: true, shown: "guilty", why: ["He's been paid"], fixed: "bought" }); continue; }
    const m = s.men[id], why: string[] = []; let n = 0;
    if (ev) { n += ev; why.push(ev >= 3 ? "The proof is plain" : spared(s, a) ? "He plotted before" : "The clues fit"); }
    if (isRival(s, id, a)) { n += 3; why.push("He hates him"); }
    if (isFriend(s, id, a)) { n -= 3; why.push("They're friends"); }
    const tie = T.tied(s, id, a); if (tie?.known) { if (tie.kind === "marriage") { n -= 3; why.push("Their houses are married"); } else if (tie.a === a) { n += 2; why.push("He owes him money"); } else { n -= 1; why.push("He's owed money by him"); } }
    if (MEN[id].faction === MEN[a].faction) { n -= 1; why.push("One of his own"); }
    if (s.men[a].might >= 6 && s.men[id].might < s.men[a].might - 2) { n -= 1; why.push(`${short(a)} is a bigger man than he is`); }
    if (s.dread >= 4) { n += s.dread >= 7 ? 2 : 1; why.push("He's afraid of you"); }
    const read = reading(s, id), known = read.sure || read.tone !== "mask";
    const see_ = n + (read.label === "Devoted" ? 3 : read.label === "Loyal" ? 2 : read.label === "Bitter" ? -2 : read.label === "Hates you" ? -4 : 0);
    why.push(known ? read.label : "You can't tell what he feels");
    const real = n + clamp(m.love, -4, 4) * 0.8 - (p?.members.includes(id) && p.members.includes(a) ? 4 : 0);
    out.push({ id, guilty: real >= 1.5, shown: !known ? "unknown" : see_ >= 3 ? "guilty" : see_ >= 1 ? "leaning" : "against", why });
  }
  return out;
}
/** 0 to 4: nothing, clues that fit him, or caught in the act. */
/** He plotted against you once, and you let him live. A court will hear of it for a year. */
export const spared = (s: State, id: string) => s.men[id].caught !== undefined && s.t - s.men[id].caught! <= 4;
export const evidence = (s: State, id: string) => (s.plot?.known.includes(id) ? 4 : Math.max(spared(s, id) ? 2 : 0, !s.plot ? 0 : Math.min(3, Math.max(0, s.plot.clues.filter((c) => fits(s, id, c)).length - s.plot.clues.filter((c) => !fits(s, id, c)).length))));
export const crowdVote = (s: State) => s.people >= 5;
export function callVote(s: State, id: string) { const tr = s.trial; if (!tr || tr.called.includes(id) || tr.bought.includes(id) || s.men[id].owes < 1) return; s.inputs.push({ k: "callVote", id }); s.men[id].owes--; tr.called.push(id); }
export function buyVote(s: State, id: string) { const tr = s.trial; if (!tr || tr.called.includes(id) || tr.bought.includes(id) || s.silver - committed(s) < 2) return; s.inputs.push({ k: "buyVote", id }); s.silver -= 2; tr.bought.push(id); }
export function dropTrial(s: State) { if (!s.trial || s.trial.called.length || s.trial.bought.length) return; s.inputs.push({ k: "dropTrial" }); s.trial = null; s.decreeUsed = false; }
/** How many votes it takes to convict, with the crowd as one of them. */
export const needed = (s: State) => Math.max(1, Math.floor((votes(s).length + 1) / 2) + 1 - (Y.holds(s, "justBlessed") ? 1 : 0));
export function judge(s: State): { yes: number; no: number; votes: Vote[]; convicted: boolean } | null {
  const tr = s.trial; if (!tr) return null;
  s.inputs.push({ k: "judge" });
  const v = votes(s), yes = v.filter((x) => x.guilty).length + (crowdVote(s) ? 1 : 0), no = v.length + 1 - yes, convicted = yes >= needed(s), a = tr.who, n = short(a);
  const free = s.plot?.free === a ? ` ${n} was asked if he had anything to say. He said that he'd never been wronged by you in his life, and that he'd been to every assembly since he was twenty, until there weren't any.` : "";
  s.trial = null; s.men[a].tried = true;
  if (!convicted) {
    grow(s, a, 2); feel(s, a, -4, "you put him on trial and lost"); s.guard = Math.max(1, s.guard - 1);
    s.scenes.push({ kind: "sentence", who: a, art: "trial", title: "Not guilty", text: `${yes} for you, ${no} against. ${n} came down the steps slowly, and shook hands with every man who'd voted for him.`, options: [{ label: "Say nothing. Remember the names", fx: [], after: "", hint: `${n}: might +2, heart −4. Guard −1.` }] });
    story(s, `You put ${name(a)} on trial, and lost.`, true);
  } else {
    if (Y.holds(s, "justBlessed")) s.people = clamp(s.people + 2, 0, 10);
    s.scenes.push({ kind: "sentence", who: a, art: "trial", title: "Guilty", text: `${yes} against ${no}. The clerk has written down the verdict, and he's waiting for you to tell him the penalty.${free}`, options: [
      { label: "\"Death.\"", fx: [["execute", a]], after: "He drank it at home that evening, after he'd paid his debts and spoken to his sons. The law had killed him, and nobody could say otherwise.", hint: "Dread +1. No blood feud: the law did it." },
      { label: "\"Exile.\"", fx: [["banish", a]], after: "He was given until sunset, as the law requires. His old nurse went with him.", hint: `He joins Himilcon (+${Math.ceil(s.men[a].might / 2)}). No dread.` },
      s.men[a].fined ? { label: "\"A fine.\"", fx: [["silver", 1], ["might", a, -1], ["love", a, -3]], after: "They went to his brother-in-law's house and took his cloak, and the couch he'd been sleeping on.", deed: "you let the court fine him when he had nothing left", hint: `Silver +1. You took his house the last time. ${n}: might −1, heart −3.` } : { label: "\"A fine.\"", fx: [["silver", 6], ["might", a, -3], ["love", a, -3]], after: "You took the house, and the farm, and the fishpond. He's living with his brother-in-law.", deed: "you let the court take his house and his fishpond", hint: `Silver +6. ${n}: might −3, heart −3.` },
      { label: "\"I forgive him.\" Loudly", fx: [["love", a, 3], ["owe", a, 2], ["dread", -1]], after: "You said it so that the whole court could hear. He had to thank you in front of them, and he'll have to go on doing it.", hint: `${n}: heart +3, and he owes you 2 debts. Dread −1. If he was in a plot, he still is.` },
    ] });
    story(s, `The court found ${name(a)} guilty.`, true);
  }
  s.flags.midplan = true; s.phase = "scene";
  return { yes, no, votes: v, convicted };
}
function example(s: State, who: string): Step {
  if (!guilty(s, who)) breakFaith(s, who);
  const m = s.men[who], n = short(who), others = s.plot ? s.plot.members.filter((x) => x !== who).length : 0;
  m.trueDeath = guilty(s, who) || m.caught !== undefined ? "guilty" : "innocent"; silence(s, who); m.status = "dead"; vacate(s, who);
  s.flags.example = who; s.flags.kills = (s.flags.kills ?? 0) + 1; s.flags.harsh = true; s.flags.quiet = s.t + 4; s.plot = null;
  s.dread = clamp(s.dread + 3, 0, 10); s.people = clamp(s.people - 2, 0, 10);
  for (const o of table(s)) feel(s, o, -(MEN[o].faction === MEN[who].faction ? 1 : 0) - (isFriend(s, o, who) ? 2 : 0) - (s.men[o].want === "safety" ? 1 : 0), `what you did to the house of ${n}`);
  story(s, `You ended the house of ${n}. They made a song about it.`, true);
  return { kind: "example", who, good: true, art: "fire", title: `The house of ${n}`, text: `You gave no reasons. By evening the men of his house were dead, and his brothers and his cousins too, and the house itself had been pulled down. You had the ground sown with salt. There's a song about it already. They stop singing it when your guards go by.`, delta: ["Dread +3", "People −2", others ? "The plot is over. The others ran" : "Nobody will plot for a year"] };
}
/** Call in what a man owes you. Costs one debt and a little warmth, never your one order. */
/** What it does to his heart to turn his honours down. */
export const humbled = (s: State, id: string) => (has(s, id, "proud") ? (has(s, id, "grudging") ? 3 : 2) : 1);
export function callInfo(s: State, id: string, c: Call): { ok: boolean; why?: string; gives: string } {
  const m = s.men[id], gives = { truth: "He tells you what he feels and what he wants. The truth, this once.", walk: "If he's in a plot, he leaves it tonight and gives you a name. If he isn't, you've insulted him: heart −2. The man who began it will never own up for a debt.", small: `He turns down his honours in public. Might −2, heart −${humbled(s, id)}.${has(s, id, "proud") ? " He's proud, so he takes it harder." : ""}` }[c];
  if (!m || m.owes < 1) return { ok: false, why: "He owes you nothing.", gives };
  if (s.flags[`hon_${id}`] === s.t) return { ok: false, why: "You did him a kindness this very season. He'd know what it was for.", gives };
  return { ok: true, gives };
}
export function callIn(s: State, id: string, c: Call): Step | null {
  if (s.phase !== "plan" || !callInfo(s, id, c).ok) return null;
  s.inputs.push({ k: "callIn", id, c }); const m = s.men[id], n = short(id); m.owes--;
  if (c === "truth") { see(s, id); return { kind: "call", who: id, title: `${n} pays with the truth`, text: `${m.love <= -3 ? "\"I hate you. I've hated you for a long while. Is that paid, then?\"" : m.love < 0 ? "\"You've used me badly, and you know it. That's all.\"" : m.love < 2 ? "\"I haven't decided about you. I'd have told you that for nothing.\"" : "\"You needn't have spent it. I'm yours.\""} What he wants: ${WANTS[m.want].name.toLowerCase()}.`, delta: [band(m.love)], good: m.love >= 0 }; }
  if (c === "small") { const hard = has(s, id, "proud"); grow(s, id, -2); feel(s, id, hard ? -2 : -1, "you made him turn down his honours in front of everyone"); return { kind: "call", who: id, title: `${n} declines the honour`, text: "He stood up in front of everyone and said that he wasn't worthy of it, in the words you'd given him.", delta: [`${n}: might −2`, `Heart −${humbled(s, id)}`], good: true }; }
  if (s.plot?.free === id) { freeTalk(s, id); return { kind: "call", who: id, title: `${n} won't be bought back`, text: "You read him what he owed you. He said that he'd pay every drachma of it, and that he was still in it. Then he asked if he might sit down.", delta: ["He's in it, and he's told you so"], good: false }; }
  const began = !!s.plot && s.plot.members[0] === id && s.men[id].love < 2;
  if (s.plot?.members.includes(id) && !began) {
    const lead = s.plot.members.find((x) => x !== id); leavePlot(s, id); toldYou(s, id); see(s, id); feel(s, id, 1, lead ? "you gave him a way out" : "you let him put the knife down");
    if (s.plot && lead && !s.plot.known.includes(lead)) s.plot.known.push(lead);
    story(s, `You reminded ${name(id)} what he owed you. He left the plot that night.`, true);
    return { kind: "call", who: id, other: lead, title: `${n} goes white`, text: `You read him what he owed you, one line after another, and then you waited. ${lead ? `He gives you a name: ${name(lead)}.` : "He says that there was nobody else, and you believe him."}`, delta: ["He leaves the plot", ...(lead ? [`${short(lead)} is in it`] : [])], good: true };
  }
  feel(s, id, -2, "you accused him of plotting, and he told you that he wasn't"); s.men[id].seen = s.t; delete s.flags[`lieseen_${id}`]; if (began) s.flags[`lieseen_${id}`] = true;
  return { kind: "call", who: id, title: `${n} doesn't know what you mean`, text: "\"I've sworn nothing with anybody,\" he said. He seemed to need a moment to see what you'd accused him of, and then he got up and asked if he might go.", delta: ["He says he isn't in it", "Heart −2"], good: false };
}
/** The man who loves you says why. There's an answer for him, if you can bear to give it. */
function freeTalk(s: State, id: string) {
  const n = short(id); if (!s.plot!.known.includes(id)) s.plot!.known.push(id); see(s, id);
  s.scenes = [{ kind: "work", who: id, art: "hearth", title: "The city used to vote", text: `"You've been good to me," says ${n}. "You're good to most people. ${MEN[id].faction === "family" ? "Our father wasn't anybody" : "My grandfather wasn't anybody much"}, and he could stand up in the assembly and call a general a thief, and go home to his supper. My son can't. I don't think you're a bad man. I think that nobody should have what you've got."\n\nHe has put the knife on the table, between the cups.`, options: [
    { label: "\"Then they'll vote again. Tell them so\"", fx: [["letGo", id], ["people", 3], ["dread", -3], ["guard", -3]], after: `The assembly met in the theatre at the new moon, and it voted on the price of fish and on two generals. You sat with everybody else. ${n} sat next to you, and he'd brought a cushion for you.`, hint: "He leaves the plot, and so does his reason. Guard −3, people +3, dread −3" },
    { label: "\"There's a ship in the harbour. Be on it\"", fx: [["leave", id]], after: "You walked down with him. Neither of you could think of anything to say, and in the end you talked about the wind.", hint: `${n} leaves Sicily. No dread, and no blood feud` },
    { label: "\"If I put it down, who picks it up?\"", fx: [["guard", 1]], after: `He thought about it honestly. He looked round the table at the other chairs, one after another. "I don't know," he said. He took the knife with him when he went.`, hint: "He's still in it. But now you know him, and he knows that you know" },
    { label: "Call the guard", fx: [["kill", id]], after: "He didn't get up. He asked them to mind the cups.", hint: "He dies, and everyone will know that he was your friend" },
  ] } as any]; s.flags.midplan = true; s.phase = "scene";
}
export const candidates = (s: State) => s.flags.cands as string[];

// ---------- a new game ----------
function rollTraits(s: State, id: string): string[] {
  const own = Object.keys(BORN).filter((k) => TRAITS[k].fit?.includes(id) || MEN[id].fit?.includes(k)), out = own.length ? [own[0]] : [];
  const clash: [string, string][] = [["proud", "modest"], ["brave", "coward"], ["steadfast", "grudging"], ["cruel", "beloved"]];
  while (out.length < 2) { const k = pick(s, Object.keys(BORN)); if (!out.includes(k) && !clash.some(([a, b]) => (a === k && out.includes(b)) || (b === k && out.includes(a)))) out.push(k); }
  return out;
}
function makeMan(s: State, id: string): Man {
  const d = MEN[id], all: Want[] = ["glory", "silver", "respect", "safety", "people", "power"];
  const lean: Want = d.lean ? d.lean : d.faction === "guard" ? (rnd(s) < 0.5 ? "glory" : "silver") : d.faction === "citizens" ? "people" : d.faction === "rich" ? "respect" : "safety";
  return { id, might: d.might, love: clamp(d.love + int(s, -1, 1), -2, 4), want: rnd(s) < 0.4 ? lean : pick(s, all), wantKnown: rnd(s) < 0.45, seen: -9, liar: false, status: "table", bound: false, traits: rollTraits(s, id), tenure: 0, titles: [], scars: [], promise: null, owes: 0, oath: false, hostage: false, since: 0, hurt: 0, log: [], hist: [] };
}
/** `staged`: a first reign, where the parts of the game arrive one season at a time (see clear.ts). */
export function newGame(seed: number, mode: Mode = "tyrant", rise = true, staged = false): State {
  const s: State = {
    seed, rng: (seed * 2654435761) | 0, t: 0, mode, phase: "scene", traits: [], cycle: 0, barks: {}, silver: 5, people: 5, dread: 2, walls: 2, ships: 2, army: 4, guard: mode === "learn" ? 6 : 5,
    storm: mode === "learn" ? 24 : mode === "tyrant" ? 31 : 34, landing: 12, plagued: false, landed: false, breaches: 0, kin: 0, men: {}, order: [], pool: [],
    towns: Object.fromEntries(Object.values(TOWNS).map((t) => [t.id, { id: t.id, holder: t.holder as any }])), matters: [], intents: [], attacks: [], plot: null, plan: {}, backing: {}, watch: null, decree: null, decreeUsed: false,
    posts: Object.fromEntries(POSTS.map((p) => [p.id, null])), rivals: [], friends: [["leptines", "philistus"]], used: [], flags: { brides: 2 }, goals: [], hurt: 0, trial: null, scenes: [], steps: [], over: null, story: [], inputs: [],
  };
  for (let i = 0; i < 5; i++) rnd(s);
  if (staged) s.flags.staged = true;
  if (rise) s.scenes = PROLOGUE.filter((p) => !staged || ["speech", "fine", "night"].includes(p.id)).map((p) => ({ kind: "rise", id: p.id, art: p.art, title: p.title, text: p.text, source: p.source, history: p.history, tag: p.year, options: p.options.map((o) => ({ label: o.label, fx: o.fx, after: o.after, hint: [o.trait ? `${YOURS[o.trait].name}: ${YOURS[o.trait].does}` : o.who ? `${name(o.who)} starts closer to you.` : ""].join(""), tag: o.trait ?? o.who })) }) as Scene);
  else { for (const p of PROLOGUE) { const o = pick(s, p.options); if (o.trait) s.traits.push(o.trait); else if (o.who) s.flags.backer = o.who; apply(s, o.fx); } seatTable(s); }
  return s;
}
function seatTable(s: State) {
  const backer = s.flags.backer as string | undefined;
  const g = pick(s, ["aristotle", "biton", "archylus", "dexippus"]), r = backer === "hipparinus" ? backer : pick(s, ["hipparinus", "theodorus", "zoippus", "heloris", "polyxenus"]);
  for (const id of ["leptines", "philistus", "damon", g, r]) { s.men[id] = makeMan(s, id); s.order.push(id); }
  if (backer && s.men[backer]) { s.men[backer].love = 4; s.men[backer].might += 1; s.men[backer].titles.push("He paid your fine"); }
  s.pool = Object.keys(MEN).filter((id) => !s.men[id]);
  if (s.flags.staged) Object.assign(s.posts, { door: g, treasury: r }); // a first reign opens with two seats filled, two to fill and three men to choose from
  else Object.assign(s.posts, { door: g, spies: "philistus", walls: "damon", ships: "leptines", treasury: r });
  const li = pick(s, table(s).filter((x) => !has(s, x, "drunkard"))); s.men[li].liar = true;
  const pw = pick(s, table(s)); s.men[pw].want = "power"; s.men[pw].wantKnown = false;
  T.begin(s);
  story(s, "You ruled Syracuse, and five men sat at your table.");
  openSeason(s);
}
/** After a won siege: keep the city and wait for the next general. */
export function ruleOn(s: State) {
  if (!s.over?.won) return;
  s.inputs.push({ k: "ruleOn" });
  s.over = null; s.cycle += 1; s.landed = false; s.plagued = false; s.breaches = 0; s.attacks = []; s.t += s.flags.advance ? 0 : 1; s.flags.advance = false;
  s.landing = s.t + 8; s.storm = (s.mode === "learn" ? 20 : s.mode === "tyrant" ? 26 : 30) + 6 * s.cycle; s.flags.brides = 1; s.steps = []; s.plan = {}; s.scenes = [];
  story(s, `You ruled on. In Carthage they chose ${foe(s)} as the next general.`, true);
  openSeason(s);
}

/** The same report when it was you who went: the verb is past tense, so only the pronouns change. */
const asYou = (x: string) => x.split(/(?<=[.?!"]) (?=[A-Z{"])/).map((q) => (!q.includes("{A}") ? q : q.replace(/\{A\}'s/g, "your").replace(/\{A\} was\b/g, "you were").replace(/\{A\} says/g, "you say").replace(/\{A\}/g, "you").replace(/ half of his men/, " half of your men").replace(/half his own/, "half your own").replace(/his beard/, "your beard").replace(/cursed you by name, and he came/, "cursed you by name, and you came").replace(/^(["']?)([a-z])/, (_m, a, b) => a + b.toUpperCase()))).join(" ");

// ---------- the start of a season ----------
export function openSeason(s: State) {
  const friends = Object.values(s.towns).filter((t) => t.holder === "ally").map((t) => t.id);
  if (!s.landed && friends.length >= 2 && s.t >= 3 && s.t - (s.flags.courtedAt ?? -9) >= 2) { const town = friends[(s.seed + s.t) % friends.length]; s.flags.courted = { town, t: s.t }; s.flags.courtedAt = s.t; }
  for (const id of table(s)) { const r = reading(s, id); if (r.sure && !s.flags[`lieseen_${id}`]) s.men[id].found = { t: s.t, label: r.label }; }
  s.plan = {}; s.backing = {}; s.watch = null; s.flags.lent = undefined; s.decreeUsed = false; s.phase = "scene"; s.flags.start = { ...s.posts };
  s.flags.cands = [...s.pool].map((x) => [rnd(s), x] as [number, string]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
  if (s.plot) {
    const p = s.plot, all = plotAll(s), w = p.was, q = plotGuess(s), blind = !q.by || (q.by !== YOU_ID && p.members.includes(q.by));
    p.grew = !w || all - w.all < 3 ? undefined : blind ? "It's stronger than it was. You've nobody who can tell you why." : `It has grown since last season. ${[p.members.length > w.n ? "One more man has come in" : "", p.silver > w.silver ? "they've raised more silver" : "", s.kin > w.kin ? "a dead man's family is helping them" : "", all - w.all > (p.members.length > w.n ? 99 : p.silver - w.silver + s.kin - w.kin) ? "one of them has more men behind him" : ""].filter(Boolean).join(", and ").replace(/^./, (c) => c.toUpperCase())}.`;
    p.reported = all; p.was = { all, n: p.members.length, silver: p.silver, kin: s.kin };
  }
  // matters on the map
  s.matters = [];
  const y = year(s), up = s.t >= 8 ? 1 : 0, yq = Math.min(y, 3);
  const okM = (m: any) => { const w = m.when ?? {}; return !(m.once && s.used.includes(m.id)) && !(P.met(s) && ["liberator", "s_spartan"].includes(m.id)) && !(s.flags[`m_${m.id}`] > s.t - 5) && (w.minYear ?? 0) <= y && (w.maxYear ?? 9) >= yq && (w.minSeason ?? 0) <= s.t && (w.maxSilver ?? 99) >= s.silver && (w.minShips ?? 0) <= s.ships && (!w.town || s.towns[w.town].holder === w.holder) && (!w.plot || !!s.plot) && (!w.siegeSeason || (s.landed && s.t - s.landing >= w.siegeSeason)); };
  const draw = (from: typeof MATTERS, n: number, siege = false) => { const bag = from.filter(okM); for (let i = 0; i < n && bag.length; i++) { const m = bag.splice(Math.floor(rnd(s) * bag.length), 1)[0]; s.used.push(m.id); s.flags[`m_${m.id}`] = s.t; s.matters.push({ uid: `${m.id}-${s.t}`, id: m.id, need: Math.min(6, m.need + (siege ? 0 : up)), siege }); } };
  if (s.t >= s.landing && !s.landed) land(s);
  s.barks = barks(s);
  if (s.landed) { draw(SIEGE, 1, true); threaten(s); } else draw(MATTERS, s.t === 0 ? 1 : 2);
  N.meet(s); N.escape(s); N.moves(s); N.gate(s);
  if (s.landed && !s.plagued && s.t === s.landing + 2) plague(s);
  intents(s);
  if (!shut(s, "sayings")) Y.offer(s);
  if (s.t % 4 === 0 && !s.landed && s.landing - s.t >= 4 && !shut(s, "goal")) s.scenes.push(goalScene(s));
  // The long stories come first. But somebody new gets in to see you at least every third season, on top of them if the day is otherwise free.
  const quiet = !s.scenes.length, big = Gate.open(s) ?? (A.due(s) ? A.open(s) : null) ?? Signs.broom(s) ?? R.open(s) ?? P.open(s) ?? A.open(s), arc = big ?? arcScene(s); if (arc) s.scenes.push(arc);
  if (big?.kind === "ask" && quiet && big.id !== "postern") { const own = arcScene(s); if (own && own.A !== big.A) s.scenes.push(own); } // a man who wants something doesn't hold up anybody else's story
  if ((!arc && !(s.flags.staged && s.t < 4 && s.scenes.length)) || (!big && quiet && !shut(s, "sayings") && s.t >= 3 && s.t - (s.flags.lastAud ?? 0) >= 3)) { const a = (quiet ? Signs.open(s) : null) ?? audience(s); if (a) { s.scenes.push(a); s.flags.lastAud = s.t; } }
  if (!s.scenes.length) s.phase = "plan";
}
function land(s: State) {
  s.landed = true;
  const held = Object.values(s.towns).filter((t) => t.holder === "you" && TOWNS[t.id].blocks && !["motya", "panormus"].includes(t.id));
  const cut = held.reduce((a, t) => a + TOWNS[t.id].blocks!, 0);
  s.storm = Math.max(14, s.storm - cut);
  const old = N.withCarthage(s); if (old) s.storm += old.n;
  const lost = Object.values(s.towns).filter((t) => t.holder === "ally" && s.people < 6);
  lost.forEach((t) => { s.towns[t.id] = { id: t.id, holder: "carthage" }; });
  const ex = Object.values(s.men).filter((m) => m.status === "exile").map((m) => name(m.id));
  s.flags.landedWith = s.storm; story(s, `Himilcon landed, ${s.storm} strong.`, true);
  const over = Object.values(s.towns).filter((t) => t.holder === "you" && t.fate === "spared" && s.people < 5); over.forEach((t) => { s.towns[t.id] = { id: t.id, holder: "carthage" }; lost.push(t); });
  s.scenes.push({ kind: "landing", art: "siege", title: "Himilcon", text: `This morning there were sails from one side of the bay to the other. ${lost.length ? `${lost.map((t) => TOWNS[t.id].name).join(", ").replace(/, ([^,]*)$/, " and $1")} opened ${lost.length > 1 ? "their" : "its"} gates to him, because your own people don't love you enough to be worth dying for. ` : ""}${held.length ? `He lost men and time at ${held.map((t) => TOWNS[t.id].name).join(" and ")}. ` : Object.values(s.towns).some((t) => t.holder === "you" && t.id !== "syracuse") ? "None of your towns lay on his road. " : "No town stood in his way. "}${ex.length ? `${ex.join(" and ")} ${ex.length > 1 ? "are" : "is"} with him on his ship, and can show him where the gates are. ` : ""}${old ? `${N.enemyFull(old.e)} is on the first ship, and brings ${old.n} of his own. ` : ""}He's ${s.storm} strong, and he's pitched his tent in the temple of Zeus outside your walls.\n\nHold for four seasons. Three breaches and the city falls.`, options: [{ label: "To the walls", fx: [] }] });
  s.scenes.push(fightScene(s, landing(s)));
}
function plague(s: State) {
  s.plagued = true; const before = s.storm; s.storm = Math.max(8, Math.round(s.storm * 0.8)); s.army = Math.max(0, s.army - 1);
  story(s, "Plague broke out in the Carthaginian camp.", true);
  s.scenes.push({ kind: "plague", art: "sickness", history: true, source: "Diodorus 14.70.4 to 14.71", title: "Plague in his camp", text: `He'd camped on low ground by the marsh, and it's been the hottest summer anyone remembers. First they buried their dead. Now there are too many, and the men who nurse them fall sick as well. Himilcon falls from ${before} to ${s.storm}.\n\nIf you mean to attack his camp, he'll never be weaker.`, options: [{ label: "Look at the map", fx: [] }] });
}
/** How much of his strength he throws at one place. A tyrant's Himilcon lands with far more men. */
const share = (s: State) => (s.mode === "learn" ? 0.8 : 0.6);
export const blow = (s: State) => Math.max(4, Math.round(s.storm * share(s)));
function threaten(s: State) {
  // fresh men come to him for the last season, so that a siege which has gone well can still be lost
  if (s.t === endAt(s) - 1 && s.flags.landedWith) s.storm = Math.max(s.storm, Math.round(s.flags.landedWith * 0.65));
  const on = (["walls", "ships", "army"] as const).map((x) => [rnd(s), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  // he has eyes too: the first blow falls on the weakest place, and the second where he likes
  const soft = [...on].sort((a, b) => defence(s, a).total - defence(s, b).total)[0]; on.sort((a, b) => +(b === soft) - +(a === soft));
  const hard = share(s);
  s.attacks = [{ on: on[0], force: Math.max(4, Math.round(s.storm * hard) + int(s, -1, 2)) }, { on: on[1], force: Math.max(3, Math.round(s.storm * hard * 0.77) + int(s, -1, 2)) }];
  // in his last season he comes at everything at once
  if (s.t === endAt(s) - 1) s.attacks.push({ on: on[2], force: Math.max(3, Math.round(s.storm * 0.5) + int(s, -1, 2)) });
}
/** Soldiers taken out of the field for this season, to stand on the walls or along the harbour. */
export const lent = (s: State): number => (s.flags.lent?.walls ?? 0) + (s.flags.lent?.ships ?? 0);
export const field = (s: State) => s.army - lent(s);
/** Moves two soldiers' worth at a time, there or back. They're all in the field again next season. */
export function lend(s: State, on: "walls" | "ships", n: number) {
  if (s.phase !== "plan" || !s.landed || s.trial) return; const l = { walls: 0, ships: 0, ...s.flags.lent }, to = Math.max(0, Math.min(l[on] + n, l[on] + field(s))); if (to === l[on]) return;
  s.inputs.push({ k: "lend", on, n }); s.flags.lent = { ...l, [on]: to };
}
export const defence = (s: State, on: "walls" | "ships" | "army") => { const h = s.posts[on]; const who = h && !away(s, h) ? h : null; return { total: (on === "army" ? field(s) : s[on] + (s.flags.lent?.[on] ?? 0)) + (who ? skillIn(s, who, "war") : 0) + ((on === "walls" && W.built(s, "catapults")) || (on === "ships" && W.built(s, "fives")) ? 3 : 0), who }; };
/** What the man in that chair will add this season before the blow comes. */
export const readied = (s: State, on: "walls" | "ships" | "army") => { const h = s.posts[on]; return h && !away(s, h) && s.silver - committed(s) >= workCost(s, on) ? Math.min(20 - s[on], postYield(s, h, on)) : 0; };
/** The year before he lands, which arms couldn't stand his usual blow. */
export function weakArms(s: State) {
  if (s.landed || s.landing - s.t > 4) return [];
  const need = blow(s);
  return (["walls", "ships", "army"] as const).map((on) => ({ on, have: defence(s, on).total, need })).filter((x) => x.have < x.need - 1);
}
/** Soldiers for hire, once a season, for a ruler with more silver than he can use. Diodorus 14.8.6 and 14.9.2: Campanians in Dionysius' pay. */
export const hireCost = (s: State) => 6 + 2 * (s.flags.hired ?? 0);
export const canHire = (s: State) => !shut(s, "hire") && s.phase === "plan" && !s.trial && s.t >= 3 && s.silver - committed(s) >= Math.max(10, hireCost(s)) && s.flags.hiredAt !== s.t;
export function hire(s: State) {
  if (!canHire(s)) return; s.inputs.push({ k: "hire" });
  s.silver -= hireCost(s); s.army = clamp(s.army + 3, 0, 20); s.flags.hired = (s.flags.hired ?? 0) + 1; s.flags.hiredAt = s.t;
  story(s, "You hired soldiers from Campania.");
}
function intents(s: State) {
  s.intents = [];
  if (s.t === 0) return;
  const t = table(s).filter((id) => !away(s, id)).map((id) => [rnd(s), id] as [number, string]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), out: Intent[] = [];
  const feast = s.t - (s.flags.lastFeast ?? -9) < 2 ? undefined : t.find((id) => s.t - (s.flags[`feast_${id}`] ?? -9) >= 5 && s.men[id].might >= 4 && s.men[id].might < 9 && !has(s, id, "modest") && (s.men[id].want === "power" || s.men[id].love <= -1));
  if (feast) { out.push({ who: feast, kind: "feast" }); s.flags.lastFeast = s.t; s.flags[`feast_${feast}`] = s.t; }
  const bench = t.find((id) => id !== feast && !postOf(s, id) && s.men[id].promise === null);
  if (bench) { const k = bestSkill(bench); const p = POSTS.filter((p) => p.skill === k && s.posts[p.id] !== YOU && !shut(s, p.id))[0] ?? POSTS[0]; out.push({ who: bench, kind: "seat", post: p.id }); }
  if (out.length < 2 && rnd(s) < 0.45) { const a = t[0], b = t.slice(1).find((x) => !isFriend(s, a, x) && !isRival(s, a, x)); if (a && b) out.push({ who: a, kind: "quarrel", other: b }); }
  s.intents = out.slice(0, s.t < 4 ? 1 : 2);
}
export function goalScene(s: State): Scene {
  const by = s.t + 3, opts: Goal[] = [];
  const next = Object.values(TOWNS).filter((t) => t.need && !["you", "ally"].includes(s.towns[t.id].holder) && canMarch(s, t.id)).sort((a, b) => a.need! - b.need!);
  const g = (id: string, nm: string, text: string, reward: string, extra: Partial<Goal> = {}) => opts.push({ id, name: nm, text, reward, by, ...extra });
  const nt = next[Math.min(next.length - 1, int(s, 0, 1))];
  if (nt) g("town", `The road to ${nt.name}`, `Take ${nt.name}, or make it your ally, by winter's end.`, "Guard +1", { arg: nt.id });
  const big = pick(s, s.flags.staged && s.t < 2 ? (["army"] as const) : (["walls", "ships", "army"] as const)); g(big, big === "walls" ? "The great wall" : big === "ships" ? "A new navy" : "An army of your own", `Raise ${big} to ${s[big] + 5} by winter's end.`, "Silver +5", { base: s[big] + 5 });
  g("loved", "The good king", "End the year with the people at 7 or more.", "Guard +1, dread −1");
  g("clean", "Clean hands", "Kill nobody, exile nobody and take no man's son this year.", "Every heart +1");
  g("hearts", "An honest table", "End the year with nobody bitter at your table.", "Guard +2");
  g("rich", "The full strongroom", "End the year with 12 silver.", "Army +4");
  const chosen = [opts[0], ...opts.slice(1).map((o) => [rnd(s), o] as [number, Goal]).sort((a, b) => a[0] - b[0]).map((x) => x[1])].slice(0, 3);
  s.flags.goalOpts = chosen;
  return { kind: "goal", art: "temple", title: `Year ${(["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][year(s) - 1] ?? String(year(s)))}: what is it for?`, text: s.t === 0 ? `You've made peace with Carthage, and nobody on either side believes in it. You have about three years.\n\nThe assembly has asked what you mean to do with this one. Tell them, and keep your word.` : `${s.landing - s.t} seasons are left before Carthage lands. ${line(s, "yearAsks")}`, options: chosen.map((o) => ({ label: o.name, fx: [], after: "", hint: `${o.text} Reward: ${o.reward}.` })) };
}
function checkGoals(s: State, add: (x: Step) => void) {
  for (const g of s.goals) {
    if (g.done !== undefined) continue;
    const early = g.id === "town" ? s.towns[g.arg!].holder === "you" || s.towns[g.arg!].holder === "ally" : ["walls", "ships", "army"].includes(g.id) ? (s as any)[g.id] >= g.base! : false;
    if (!early && s.t < g.by) continue;
    const ok = early || (g.id === "loved" ? s.people >= 7 : g.id === "clean" ? !s.flags.harsh : g.id === "hearts" ? table(s).every((id) => s.men[id].love >= 0) : g.id === "rich" ? s.silver >= 12 : false);
    g.done = ok;
    if (ok) {
      const fx: Record<string, Fx[]> = { town: [["guard", 1]], walls: [["silver", 5]], ships: [["silver", 5]], army: [["silver", 5]], loved: [["guard", 1], ["dread", -1]], clean: [], hearts: [["guard", 2]], rich: [["army", 4]] };
      apply(s, fx[g.id]); if (g.id === "clean") table(s).forEach((id) => feel(s, id, 1, "a year without blood"));
      add({ kind: "goal", title: g.name, text: "You told the assembly that you'd do it, and it's done.", good: true, delta: [g.reward] }); story(s, `You kept your word: ${g.name.toLowerCase()}.`);
    } else add({ kind: "goal", title: `${g.name}: not this year`, text: g.id === "hearts" ? `${table(s).filter((id) => s.men[id].love < 0).map(short).join(" and ")} left your table bitter. You'd told the assembly that nobody would.` : "You'd told the assembly that you would. Somebody has written it on a wall.", good: false });
  }
}
const OFFER = new Set(["stairs", "corn", "letter", "spring", "boy"]); // dirty work a man offers to do for you: every reign should see one
function audience(s: State): Scene | null {
  if (s.t === 0) return null;
  const t = table(s), y = s.t;
  const exiles = Object.values(s.men).filter((m) => m.status === "exile").map((m) => m.id);
  const manFit = (c: any, id: string) => !(c.id && c.id !== id) && !(c.faction && MEN[id].faction !== c.faction) && !(c.notFaction && MEN[id].faction === c.notFaction) && !(c.want && s.men[id].want !== c.want) && !(c.mightMin && s.men[id].might < c.mightMin) && !(c.loveMax !== undefined && s.men[id].love > c.loveMax) && !(c.post && s.posts[c.post] !== id) && !(c.idle && postOf(s, id)) && !(c.single && s.men[id].bound) && !(c.unsworn && s.men[id].oath) && !(c.tallest && t.some((x) => s.men[x].might > s.men[id].might)) && !(c.dug && !(dug(s, id) && postOf(s, id))) && !(c.flag && s.flags[c.flag] !== id) && !(c.best && bestSkill(id) !== c.best) && !(c.trait && !has(s, id, c.trait)) && !(c.not && has(s, id, c.not)) && !(c.holds && s.flags.holds?.[id] !== c.holds) && !(!c.holds && c.fresh && s.flags.holds?.[id]);
  const stale: string[] = s.flags.stale ?? []; // what you saw in your last two reigns waits its turn
  const cands: { a: (typeof AUDIENCES)[number]; r: Roles; w: number }[] = [];
  for (const a of AUDIENCES) {
    const last = s.flags[`a_${a.id}`];
    if (last !== undefined) continue; // no scene comes twice in one reign
    if ((a.min ?? 0) > y || (a.max ?? 99) < y || (a.maxPeople ?? 99) < s.people || (a.maxSilver ?? 99) < s.silver || (a.dreadMin ?? 0) > s.dread) continue;
    // stories in chapters: "mark" in an answer opens the next chapter, "wait" seasons later
    if (a.marked && ![a.marked].flat().every((k: string) => s.flags[`s_${k}`] !== undefined && y - s.flags[`s_${k}`] >= (a.wait ?? 2))) continue; if (a.unmarked && [a.unmarked].flat().some((k: string) => s.flags[`s_${k}`] !== undefined)) continue;
    if (a.enemy && N.enemy(s)?.status !== "out") continue; if (a.siege && !s.landed) continue; if (a.plagued && !s.plagued) continue; if (a.plot && !s.plot) continue; if (a.town && s.towns[a.town].holder !== "you") continue;
    if (a.exiles && (!exiles.length || t.length >= 7 || s.landed)) continue; if (a.recentKill && s.flags.killedAt !== y - 1) continue;
    if (a.table === "room" && (t.length >= 6 || !s.pool.length)) continue;
    const r: Roles = { H: "hipparinus", X: exiles[0], K: s.flags.killed, N: s.flags.cands?.[0], W: [...t].sort((p, q) => s.men[p].love - s.men[q].love)[0] };
    if (a.rivals) { const pr = s.rivals.find(([p, q]) => t.includes(p) && t.includes(q)); if (!pr) continue; [r.A, r.B] = pr; }
    if (a.A) { const f = t.filter((id) => manFit(a.A, id)); if (!f.length) continue; r.A = pick(s, f); }
    if (a.friends && s.rivals.some(([p, q]) => p === r.A || q === r.A)) continue;
    if (a.B) { const f = t.filter((id) => id !== r.A && manFit(a.B, id)); if (!f.length) continue; r.B = pick(s, f); }
    cands.push({ a, r, w: (a.force === y ? 99 : a.force ? -99 : 0) + (a.prio ?? 3) * 0.4 + rnd(s) * 8 - (last !== undefined ? 3 : 0) + (a.marked ? 5 : 0) - (stale.includes(a.id) && !a.marked ? 6 : 0) + (OFFER.has(a.id) && !s.flags.offered && y >= 2 ? 7 : 0) + (a.A?.holds && (s.landed || (s.plot && plotAll(s) >= guardNow(s) - 2) || y - s.flags[`s_${a.A.holds}`] >= 5) ? 50 : 0) });
  }
  const best = cands.filter((c) => c.w > 0 || stale.includes(c.a.id)).sort((p, q) => q.w - p.w)[0];
  s.flags.tookTown = undefined;
  if (!best) return null;
  const { a, r } = best; s.flags[`a_${a.id}`] = y; if (OFFER.has(a.id)) s.flags.offered = true;
  const say = (x: string) => N.fillE(s, fill(s, x, r));
  return { kind: "audience", id: a.id, ...(r as any), art: a.art, source: a.source, history: a.kind === "history", title: say(a.title), text: say(a.text), options: a.options.filter((o: any) => (!o.ifYou || mine(s, o.ifYou)) && (!o.ifA || (r.A && has(s, r.A, o.ifA)))).map((o: any) => ({ n: a.options.indexOf(o), tag: o.ifYou ? YOURS[o.ifYou].name : o.ifA ? `${short(r.A!)}: ${TRAITS[o.ifA].name}` : undefined, label: say(o.label), fx: o.fx, cost: o.cost, after: say(o.after) })).concat(a.options.filter((o: any) => o.ifYou && !mine(s, o.ifYou)).slice(0, 1).map((o: any) => ({ n: -1, tag: YOURS[o.ifYou].name, label: say(o.label), fx: [], cost: undefined, after: "", blocked: "You didn't become that man" }))) };
}
const fitsBark = (s: State, id: string, c: any): boolean => { const m = s.men[id]; return !(c.id && c.id !== id) && !(c.owes && !m.owes) && !(c.hostage && !m.hostage) && !(c.oath && !m.oath) && !(c.bound && !m.bound) && !(c.example && !s.flags.example) && !(c.promised && m.promise === null) && !(c.idle && jobOf(s, id)) && !(c.trait && !m.traits.includes(c.trait)) && !(c.want && (m.want !== c.want || !m.wantKnown)) && !(c.loveMin !== undefined && m.love < c.loveMin) && !(c.loveMax !== undefined && m.love > c.loveMax) && !(c.dreadMin && s.dread < c.dreadMin) && !(c.dreadMax && s.dread > c.dreadMax) && !(c.mightMin && m.might < c.mightMin) && !(c.title && !m.titles.some((x) => x.startsWith("Taker"))) && !(c.scar && !m.scars.length) && !(c.hurt && m.hurt <= s.t) && !(c.siege && !s.landed) && !(c.plotter && !s.plot?.members.includes(id)); };
/** One line a man says this season. It leans on what he feels, so a careful listener learns something. */
function barks(s: State): Record<string, string> {
  const st = { rng: s.seed * 31 + s.t * 977 }, out: Record<string, string> = {}, said: string[] = [], heard: string[] = (s.flags.heard ??= []);
  for (const id of table(s)) {
    const masked = s.dread >= 4 && !has(s, id, "drunkard"); // careful men don't let the bitter lines slip
    const from = BARKS.filter((b) => fitsBark(s, id, b.if) && !(masked && (b.if.loveMax !== undefined) ) && !(s.men[id].liar && b.if.loveMax !== undefined));
    for (const b of from) { if (b.p !== undefined && rnd(st) > b.p) continue; const left = b.say.filter((x) => !said.includes(x) && !heard.includes(x)); if (!left.length) continue; out[id] = left[Math.floor(rnd(st) * left.length)]; said.push(out[id]); heard.push(out[id]); break; }
  }
  for (const id of table(s)) { const x = arcBark(s, id); if (x) out[id] = x; } // what he remembers comes first
  const vows: Record<string, { t: number; text: string }> = (s.flags.vows ??= {}), at = (x: string) => VOWS.indexOf(x);
  for (const id in out) if (at(out[id]) >= 0 && (!vows[id] || at(out[id]) < at(vows[id].text))) vows[id] = { t: s.t, text: out[id] };
  return out;
}
const fill = (s: State, x: string, r: Roles) => x.replace(/\{([ABHXKNWP])\}/g, (_m, k) => (k === "P" ? (POSTS.find((p) => p.id === postOf(s, r.A!))?.name.replace(/^(the|your) /i, "") ?? "seat") : r[k] ? short(r[k]!) : "someone"));

// ---------- answering a scene ----------
export const optionBlocked = (s: State, o: Scene["options"][number]) => o.blocked ?? (o.cost && s.silver < o.cost ? `Needs ${o.cost} silver` : "");
export function choose(s: State, i: number) {
  const sc = s.scenes[0]; if (!sc || sc.result !== undefined) return;
  const o = sc.options[i]; if (!o || optionBlocked(s, o)) return;
  s.inputs.push({ k: "choose", i });
  const r: Roles = { A: sc.A, B: sc.B, X: sc.X, K: sc.K, N: sc.N, W: sc.W };
  if (sc.kind === "rise") {
    if (o.tag && YOURS[o.tag]) s.traits.push(o.tag); else if (o.tag) s.flags.backer = o.tag;
    sc.resultFx = [...(o.tag && YOURS[o.tag] ? [`You are now: ${YOURS[o.tag].name}`] : []), ...fxText(s, o.fx)].filter((x) => x !== "Guard 0"); apply(s, o.fx); story(s, (o.after ?? "").split("\n")[0], true, sc.tag); sc.result = o.after ?? ""; return;
  }
  if (sc.kind === "goal") { s.goals.push(s.flags.goalOpts[i]); s.flags.harsh = false; s.scenes.shift(); return next(s); }
  if (sc.kind === "landing" || sc.kind === "plague") { s.scenes.shift(); return next(s); }
  if (sc.kind === "feast") { underTheSword(s, sc, o.tag!); return; }
  if (sc.kind === "fight") { battleMove(s, sc.fight, i); mirror(sc, sc.fight); if (s.over) s.scenes = [sc]; return; }
  sc.resultFx = fxText(s, o.fx, r);
  if (sc.kind === "fate") { const f = (["spared", "sacked", "settled", "moved"] as const)[i]; s.towns[sc.town!].fate = f; if (f === "moved") s.flags.newCitizens = (s.flags.newCitizens ?? 0) + 1; story(s, `You ${f === "spared" ? "spared" : f === "sacked" ? "sacked" : f === "moved" ? "brought to Syracuse the people of" : "settled your soldiers in"} ${TOWNS[sc.town!].name}.`); }
  const dk = `${sc.id}#${o.arc ?? o.n ?? i}`, dd = o.deed ?? (sc.kind === "rival" ? undefined : deedsJ[dk]); apply(s, o.fx, r, dd ? N.fillE(s, fill(s, dd, r)) : "you gave him an answer that he hasn't forgotten", sc.kind === "ask" ? "you gave him what he asked for" : sc.kind === "sign" ? "you announced what he said about the sign" : "you gave him an answer that he liked");
  if (sc.id === "damocles" && i === 0) { s.scenes.splice(1, 0, feast(s)); }
  if (sc.kind === "sentence" && i === 2) s.men[sc.who!].fined = (s.men[sc.who!].fined ?? 0) + 1;
  if (sc.kind === "sentence" && i === 3) story(s, `You forgave ${name(sc.who!)}, in public.`);
  if (sc.kind === "saying") Y.keep(s, sc, i);
  if (sc.kind === "enemy") { if (sc.town === "aetna") N.aetnaChoice(s, i); else if (sc.art === "gate") return N.gateChoice(s, sc, i); else if (sc.options.length === 3) N.enemyChoice(s, i, sc); }
  if (sc.kind === "audience") story(s, `${sc.title.replace(/[.:]$/, "")}. ${fill(s, o.after ?? "", r).split("\n")[0]}`);
  if (sc.kind === "audience") arcChoose(s, sc, i);
  sc.result = o.after ?? "";
  if (sc.kind === "rival") R.answer(s, sc, i);
  if (sc.kind === "guest") P.answer(s, sc, i);
  if (sc.kind === "sign") Signs.answer(s, sc, i);
  if (sc.kind === "ask") { (sc.id === "postern" ? Gate : A).answer(s, sc, i); if (s.over) s.scenes = [sc]; }
}
export function next(s: State) { // close an answered scene
  if (s.scenes[0]?.result !== undefined) { s.inputs.push({ k: "next" }); s.scenes.shift(); }
  if (s.scenes.length) return;
  if (!s.order.length) return seatTable(s);
  if (s.flags.pending) { const p = s.flags.pending; s.flags.pending = null; p === "rest" ? rest(s) : turn(s); return; }
  s.phase = "plan";
  if (s.flags.midplan) s.flags.midplan = false; else s.flags.start = { ...s.posts };
}

// ---------- ending a season ----------
export function endSeason(s: State) {
  if (s.phase !== "plan") return;
  s.inputs.push({ k: "end", plan: { ...s.plan }, posts: { ...s.posts }, backing: { ...s.backing }, watch: s.watch });
  s.steps = []; const add = (x: Step) => { s.steps.push(x); };
  const agreed = new Set(Object.keys(s.plan).filter((id) => s.plan[id].startsWith("talk") && preview(s, id, s.plan[id]).result === "sure")); // what you were told holds, whatever the tax does to your name meanwhile
  const spend = committed(s); s.silver -= spend;
  s.flags.before = { silver: s.silver, people: s.people, dread: s.dread, walls: s.walls, ships: s.ships, army: s.army, guard: guardNow({ ...s, plan: {} }) };
  // seats
  for (const p of POSTS) {
    const id = s.posts[p.id]; if (!id || away(s, id)) continue;
    const bad = id !== YOU && (s.plot?.members.includes(id) || s.men[id].love <= -3 || s.men[id].mood === "bitter") ? 1 : 0, y = Math.max(0, postYield(s, id, p.id) - bad);
    if (p.id === "treasury") { const skim = id !== YOU && s.men[id].want === "silver" && !s.men[id].wantKnown; s.silver += y; s.people = clamp(s.people - 1, 0, 10); if (id !== YOU && s.men[id].want === "silver") feel(s, id, s.men[id].love < 3 ? 1 : 0, "his hands are near the money"); add({ kind: "seat", who: id, title: p.name, text: workLine(s, id, "treasury"), delta: [`Silver +${y}`, "People −1"], good: true }); if (skim && s.t - s.men[id].since >= 2) s.men[id].wantKnown = true; }
    else if (p.id === "door") { if (has(s, id, "cruel")) { s.people = clamp(s.people - 1, 0, 10); add({ kind: "seat", who: id, title: p.name, text: inTurn(s, "cruelgate", ["They'd sooner walk round by the harbour than pass your gate.", "A baker's boy came with the bread and was searched. His mother has been telling people about it.", "He had a petitioner beaten on the steps for having a knife. It was for cutting reeds.", "The women who sell figs have moved away from your gate."]), delta: ["People −1"], good: false }); } }
    else if (p.id === "spies") spyWork(s, id, add);
    if (bad && ["treasury", "bread", "walls", "ships", "army"].includes(p.id) && (p.id === "treasury" || s.silver >= (p.id === "bread" ? 1 : workCost(s, p.id)))) add({ kind: "slack", who: id, title: `${short(id)} is holding back`, text: `${p.name} brought in 1 less than ${short(id)} can do. ${s.men[id].mood === "bitter" ? "He's sullen, and he does what he's told and no more." : "A man works badly on purpose when he hates you, or when he's in a plot."}`, delta: [], good: false });
    if (!["treasury", "door", "spies"].includes(p.id)) {
      const price = p.id === "bread" ? 1 : workCost(s, p.id);
      if (s.silver < price) { add({ kind: "seat", who: id, title: p.name, text: line(s, "unpaid").replace("{n}", String(price)).replace("{m}", String(s.silver)), good: false }); continue; }
      s.silver -= price;
      if (p.id === "bread") { s.people = clamp(s.people + y, 0, 10); add({ kind: "seat", who: id, title: p.name, text: workLine(s, id, "bread"), delta: [`People +${y}`, `Silver −${price}`], good: true }); }
      else { const k = p.id as "walls" | "ships" | "army"; s[k] = clamp(s[k] + y, 0, 20); add({ kind: "seat", who: id, title: p.name, text: workLine(s, id, k), delta: [y ? `${k[0].toUpperCase()}${k.slice(1)} +${y}` : "Nothing gained", ...(price ? [`Silver −${price}`] : [])], good: y > 0 }); }
    }
  }
  // matters
  for (const m of s.matters) {
    const spot = `matter:${m.uid}`, id = Object.keys(s.plan).find((x) => s.plan[x] === spot), def = matterDef(m.id);
    const ttl = N.fillE(s, def.title), en = def.id.startsWith("n_") ? N.enemy(s)?.face : undefined, told = (x: string, by: string | null) => N.fillE(s, by === YOU ? asYou(x) : x.replace(/\{A\}/g, by ? short(by) : "nobody"), by ?? undefined), lost = def.left ?? def.missed ?? "Nobody went.";
    if (!id) { apply(s, def.lose); N.after(s, def, null, add); add({ kind: "matter", who: en, title: ttl, text: told(lost, null), delta: fxText(s, def.lose), good: false }); continue; }
    const pv = preview(s, id, spot);
    if (pv.result === "fail") { apply(s, def.lose); if (id !== YOU) { grow(s, id, -1); feel(s, id, -1, "you gave him work that was too much for him, and he failed"); } else s.guard = Math.max(1, s.guard - 1); N.after(s, def, null, add); add({ kind: "matter", who: id, title: ttl, text: def.missed ? told(def.missed, id) : `${id === YOU ? "You" : short(id)} failed.`, delta: fxText(s, def.lose), good: false }); continue; }
    if (pv.result === "price") { if (s.silver >= 2) s.silver -= 2; else { s.silver = 0; s.people = clamp(s.people - 1, 0, 10); } }
    const sent = sentFor(s, id, def);
    const d = [...fxText(s, def.win), ...(sent ? fxText(s, sent.fx, { M: id }) : [])];
    const why = `what came of "${ttl}"`; apply(s, def.win, {}, why); if (sent) apply(s, sent.fx, { M: id }, why); if (pv.result === "price") d.push("Silver −2");
    if (def.star) { if (id === YOU) { s.guard = clamp(s.guard + 1, 1, 15); d.push("Guard +1"); } else { grow(s, id, 1); const at = d.indexOf(`${short(id)}: might +1`); if (at < 0) d.push(`${short(id)}: might +1`); else d[at] = `${short(id)}: might +2`; } }
    if (id !== YOU) { const w = s.men[id].want; feel(s, id, (def.star ? 1 : 0) + (w === "glory" && def.skill === "war" ? 1 : 0), "you gave him work worth doing"); if (w === "glory" && def.skill === "war") s.men[id].wantKnown = true; }
    N.after(s, def, id, add); add({ kind: "matter", who: id, title: ttl, text: [def.done ? told((s.flags.didOnce ??= []).includes(def.id) && (def as any).again ? (def as any).again : def.done, id) : sent ? "" : id === YOU ? "You saw to it yourself." : `${short(id)} saw to it.`, sent?.say ?? ""].filter(Boolean).join(" "), delta: d, good: true }); (s.flags.didOnce ??= []).push(def.id);
    if (def.star) story(s, `${id === YOU ? "You" : name(id)} settled "${ttl}".`);
  }
  // words and war
  for (const id of Object.keys(s.plan)) {
    const [k, town] = s.plan[id].split(":");
    if (k === "talk") { const pv = preview(s, id, s.plan[id]); if (agreed.has(id)) pv.result = "sure"; if (pv.result === "sure" && s.flags.courted?.town === town) { delete s.flags.courted; add({ kind: "town", who: id, title: `${TOWNS[town].name} stays with you`, text: line(s, id === YOU ? "courtedYou" : "courtedStay"), delta: ["Still your ally"], good: true }); story(s, `${name(id)} sent the Carthaginians away from ${TOWNS[town].name}.`); if (id !== YOU) feel(s, id, 1, `he kept ${TOWNS[town].name} for you`); } else if (pv.result === "sure") { s.towns[town].holder = "ally"; delete s.towns[town].fate; add({ kind: "town", who: id, title: `${TOWNS[town].name} opens its gates`, text: line(s, id === YOU ? "talkedYou" : "talked"), delta: ["An ally", "Silver +1 a season"], good: true }); story(s, lineOf(s, "townTalked", { A: name(id), T: TOWNS[town].name }), true); if (id !== YOU) feel(s, id, 1, `he won ${TOWNS[town].name}`); } else { s.silver = Math.max(0, s.silver - 1); add({ kind: "town", who: id, title: `${TOWNS[town].name} says no`, text: "They gave him dinner, and a cloak for the journey, and no answer.", delta: ["Silver −1"], good: false }); } }
    if (k === "war" || k === "camp") {
      if (k === "war") s.flags.marching = true;
      const pv = preview(s, id, s.plan[id]);
      const margin = pv.total! - pv.need!;
      if (isFight(k, margin)) s.scenes.push(fightScene(s, { kind: k === "camp" ? "camp" : "town", who: id, town, margin }));
      else if (pv.result === "sure") won(s, id, town, 1, add, undefined, { total: pv.total!, need: pv.need! });
      else { s.army = Math.max(0, s.army - 3); if (id !== YOU) { grow(s, id, -1); feel(s, id, -1, "you sent him to lose"); } else s.guard = Math.max(1, s.guard - 1); add({ kind: "war", who: id, title: k === "camp" ? "The attack on the camp fails" : `Beaten at ${TOWNS[town].name}`, text: "It was never close.", delta: ["Army −3"], good: false, art: "arms" }); story(s, `${id === YOU ? "You were" : `${name(id)} was`} beaten ${k === "camp" ? "at Himilcon's camp" : `at ${TOWNS[town].name}`}.`, true); }
    }
  }
  if (s.over) return finish(s);
  if (s.landed && !s.scenes.length) { const a = assault(s); if (a) s.scenes.push(fightScene(s, a)); }
  if (s.scenes.length) { s.phase = "scene"; s.flags.pending = "rest"; return; }
  rest(s);
}
function spyWork(s: State, id: string, add: (x: Step) => void) {
  const k = skillIn(s, id, "secrets"), false_ = id !== YOU && !!s.plot?.members.includes(id);
  if (s.watch && s.men[s.watch]?.status === "table" && s.watch !== id) {
    const w = s.watch, m = s.men[w]; T.watched(s, w); m.seen = s.t; m.wantKnown = true;
    if (false_ && s.plot!.members.includes(w)) { s.flags[`lieseen_${w}`] = true; add({ kind: "spies", who: w, other: w, title: `${short(w)}, watched`, text: `"I've followed him for a month," says ${short(id)}. "He's loyal."`, delta: ["Loyal"], good: true }); return; }
    delete s.flags[`lieseen_${w}`];
    const inIt = !!s.plot?.members.includes(w), sure = k * 2 >= m.might;
    if (inIt && sure && !s.plot!.known.includes(w)) s.plot!.known.push(w);
    add({ kind: "spies", who: w, other: w, title: `${short(w)}, watched`, text: inIt && sure ? "Your spies followed him to a house by the fish market, after dark. The others were there already. He's one of them." : `${band(m.love)}. What he wants: ${WANTS[m.want].name.toLowerCase()}.${s.plot && !inIt && sure ? " He isn't in the plot." : ""}${R.shadow(s, w, id)}`, delta: [band(m.love)], good: !inIt });
    if (inIt && sure) story(s, `Your spies caught ${name(w)} with the plotters.`, true);
    return;
  }
  if (!s.plot) { if (id === YOU) return; add({ kind: "spies", who: id, title: "The spies", text: line(s, "spies"), good: true }); return; }
  const n = clueCount(s, id), got: string[] = [];
  for (let i = 0; i < n; i++) { const c = giveClue(s, false, false_); if (c) got.push(c.text); }
  add({ kind: "spies", who: id, title: "The spies", text: got.length ? got.join(" ") : "Nothing you don't already know.", good: got.length > 0 });
}
/** credit: who the battle scene gave the victory to. It has already paid for that, so nothing more is added here. */
export function won(s: State, id: string, town: string | undefined, loss: number, add: (x: Step) => void, credit?: string, easy?: { total: number; need: number }) {
  s.army = Math.max(0, s.army - loss);
  if (!town || town === "camp") { s.over = { won: true, how: "broke", title: "The camp is burning", text: `${id === YOU ? "You" : name(id)} went over the ditch before dawn. By noon the tents were burning. Himilcon got away to sea with the citizens of Carthage, and left everyone else on the beach.`, epithet: epithet(s, true, true) }; story(s, `${id === YOU ? "You" : name(id)} broke the siege.`, true); return; }
  const was = s.towns[town].holder, had = !!s.flags.held?.includes(town); s.towns[town] = { id: town, holder: "you" }; if (!(s.flags.held ??= []).includes(town)) s.flags.held.push(town); if (Y.holds(s, "greatestState")) s.people = clamp(s.people + 1, 0, 10);
  if (credit) { if (id !== YOU && s.men[id].status === "table") { if (credit !== "yours" && s.men[id].titles.length < 3) s.men[id].titles.push(`Taker of ${TOWNS[town].name}`); s.flags.tookTown = id; } }
  else if (id === YOU) s.guard = clamp(s.guard + 1, 1, 15);
  else { grow(s, id, 2); if (s.men[id].titles.length < 3) s.men[id].titles.push(`Taker of ${TOWNS[town].name}`); s.flags.tookTown = id; feel(s, id, s.men[id].want === "glory" ? 2 : 1, `he took ${TOWNS[town].name}`); }
  table(s).filter((x) => x !== id && s.men[x].want === "glory").forEach((x) => { feel(s, x, -1, `${id === YOU ? "you" : short(id)} took ${TOWNS[town].name}, not him`); });
  const sooner = was === "carthage" && s.landing - 1 >= s.t + 2; // with a season left, or once he's here, he can't come any sooner
  if (was === "carthage") { s.storm = Math.max(4, s.storm - (TOWNS[town].blocks ?? 0)); if (sooner) s.landing -= 1; }
  if (was === "tribute") s.storm += 1; // the peace of 405 left them to Carthage: Diodorus 13.114
  // the others see who the soldiers are cheering
  const envious = id !== YOU && s.men[id].might >= 7 ? table(s).filter((x) => x !== id && !isFriend(s, x, id) && (s.men[x].want === "power" || has(s, x, "proud"))) : [];
  envious.forEach((x) => feel(s, x, -1, `the army cheers ${short(id)} now`));
  if (Object.values(s.towns).every((x) => x.holder === "you")) s.flags.master = true;
  add({ kind: "war", who: id, title: `${TOWNS[town].name} is yours`, text: credit === "men" || credit === "second" || credit === "none" ? "The army went in at the gate before dark." : easy ? `There was no battle. ${id === YOU ? "You" : short(id)} came with ${easy.total} against ${easy.need}, and they opened the gate.` : id === YOU || credit === "yours" ? "They carried you through the gate." : `They carried ${short(id)} through the gate.`, delta: [`Army −${loss}`, ...(credit ? [] : [id === YOU ? "Guard +1" : `${short(id)}: might +2`]), ...(was === "carthage" ? [...(TOWNS[town].blocks ? [`Himilcon −${TOWNS[town].blocks}`] : []), ...(sooner ? ["He's coming a season sooner"] : [])] : was === "tribute" ? ["The treaty is broken: Himilcon +1"] : []), ...(envious.length ? [`${envious.map(short).join(" and ")}: envy, heart −1`] : [])], good: true, art: "gate" });
  story(s, `${id === YOU ? "You" : name(id)} took ${TOWNS[town].name}.`, true);
  const home = town === "aetna" ? N.atAetna(s, id) : null; if (home) { s.scenes.push(home); return; }
  // a town taken a second time isn't the town in the old story any more
  const f = (had ? { ...(fatesJ as any).again, text: fill(s, inTurn(s, "again", (fatesJ as any).again.text), {}) } : (fatesJ as any)[town]) as { text: string; source: string; history: boolean; after: string[] };
  s.scenes.push({ kind: "fate", town, art: "gate", title: `${TOWNS[town].name} waits`, text: `${easy ? `${id === YOU ? "You" : short(id)} came with ${easy.total}, and ${TOWNS[town].name} had ${easy.need}. They saw how many you were and opened the gate without a fight. ` : ""}${f.text}`, source: f.source, history: f.history, options: [
    { label: "Spare it", fx: [["people", 1]], after: f.after[0], hint: `Pays ${(TOWNS[town].silver ?? 0) + 1} silver a season. It keeps its spears: if the people are below 5 when Carthage lands, it goes over` },
    { label: "Sack it", fx: [["silver", 6], ["dread", 1]], after: f.after[1], hint: "Pays nothing after" },
    { label: "Give it to your soldiers", fx: [["army", 2], ["people", -1]], after: f.after[2], hint: TOWNS[town].silver ? `Pays ${TOWNS[town].silver} silver a season` : "It pays no silver" },
    { label: "Bring its people to Syracuse", fx: [["people", -2], ["army", 1]], after: f.after[3], hint: "The empty town pays nothing, but the new citizens pay 1 silver a season for good, even if Carthage takes it. The other towns don't grow warier" },
  ] });
}
/** The people have no knives, but there are a great many of them. At 1 or less they come up the hill, and they don't go home for a speech. */
export const squareFull = (s: State) => s.people <= 1 && s.t - (s.flags.square ?? -9) >= 3;
function square(s: State) {
  if (!squareFull(s) || s.over) return;
  const t = s.posts.treasury, A = t && t !== YOU && s.men[t].status === "table" ? t : [...table(s)].sort((a, b) => s.men[b].might - s.men[a].might)[0]; if (!A) return;
  const n = short(A), again = s.flags.square !== undefined; s.flags.square = s.t; story(s, "The people came up the hill.", true);
  s.scenes.push({ kind: "audience", id: "square", A, art: "riot", history: false, source: "Our scene. In about 404 BC the citizens did rise and shut Dionysius up in the citadel: Diodorus 14.7 to 14.9", title: again ? "They've come back" : "They've come up the hill", text: `${again ? "They know the way now. They've brought a beam for the gate." : "It began with the women, over the price of barley. Now the whole of the lower town is in front of the citadel gate, and those at the back are pushing."}\n\nThey aren't asking for you. They're shouting for ${n}${t === A ? ", because it's his men who come for the tax" : ", because he's the one whose house they walk past"}. He's standing beside you at the window. He hasn't said anything.`, options: [
    { label: `Give them ${n}`, fx: [["execute", "A"], ["people", 5]], after: `He asked if he might send for his cloak. You said there wasn't time. By evening the square was empty and somebody had begun to sweep it.`, hint: "The others will have watched you do it" },
    { label: "Open the granaries", fx: [["silver", -5], ["people", 4]], cost: 5, after: "They carried it away in sacks and jars, and in their cloaks. An old man took off his hat to you." },
    { label: "Send the soldiers down", fx: [["dread", 2], ["people", 1], ["guard", -1], ["army", -1]], after: "It was over before noon. Some of the soldiers had brothers in the square, and those have handed in their shields." },
    { label: "Go down to them yourself", fx: [["people", 3], ["guard", -3]], after: "You went down without a guard. You stood in the middle of them until it was dark, and heard about barley. They took your ring, your belt and one of your shoes, and then they went home." },
  ] } as any);
}
/** Your allies are free towns, and Carthage has envoys too. Two or more allies, and they start going the round of them. */
function court(s: State, add: (x: Step) => void) {
  const c = s.flags.courted as { town: string; t: number } | undefined;
  if (c && s.towns[c.town].holder === "ally" && !s.landed) {
    const town = c.town, was = TOWNS[town].holder; s.towns[town] = { id: town, holder: was === "tribute" ? "tribute" : "free" };
    add({ kind: "town", title: `${TOWNS[town].name} has changed its mind`, art: "gate", text: line(s, "courtedGone"), delta: ["You lose an ally", "Silver −1 a season"], good: false }); story(s, lineOf(s, "townLost", { T: TOWNS[town].name }), true);
  }
  delete s.flags.courted;
}
/** The line of the report for money that comes and goes without anybody being told to fetch it. */
export const DUES = "Dues and pay";
function rest(s: State) { // after the war is decided: siege, intents, hearts, plot, sword
  const add = (x: Step) => { s.steps.push(x); };
  if (s.over) return finish(s);
  if (s.landed) siege(s, add);
  if (s.over) return finish(s);
  court(s, add);
  for (const i of s.intents) resolveIntent(s, i, add);
  hearts(s, add); T.season(s, add); R.season(s, add); Y.season(s, add);
  arcsEnd(s, add);
  checkGoals(s, add);
  if (s.people >= 8) s.people -= 1; // the loved are soon taken for granted
  let gone = 0; for (const id of table(s)) if (s.men[id].mood === "thieving") { gone += 1; s.silver -= 1; s.men[id].might = clamp(s.men[id].might + (s.t % 2), 1, 12); }
  // purse
  const dues = [...income(s), ...(gone ? [{ label: "Missing from the chest", n: -gone }] : [])], inc = dues.reduce((a, x) => a + x.n, 0); s.silver += inc + gone;
  add({ kind: "seat", title: DUES, text: `${dues.map((x, i) => `${i ? x.label.replace(/^./, (c) => c.toLowerCase()) : x.label} ${sgn(x.n)}`).join(", ")}.`, delta: [inc ? `Silver ${sgn(inc)}` : "It comes out even"], good: inc >= 0 });
  if (s.silver < 0) { s.silver = 0; s.army = Math.max(0, s.army - 1); table(s).filter((id) => MEN[id].faction === "guard" || s.men[id].want === "silver").forEach((id) => feel(s, id, -1, "the pay was late")); add({ kind: "note", title: "The purse is empty", text: "There was no pay, and some of the soldiers have gone home.", delta: ["Army −1"], good: false }); }
  if (s.guard > 6 && (s.t % 2 === 1 || s.guard > 8)) s.guard -= 1; // a guard goes slack
  if (s.t % 4 === 3) { s.dread = clamp(s.dread - 1, 0, 10); s.storm += 1; } else if (s.t % 2 === 1 && !s.landed) s.storm += 1;
  confess(s, add);
  theSword(s, add);
  if (s.over) return finish(s);
  A.close(s, add); stepPlot(s, add);
  for (const id of table(s)) s.men[id].hist[s.t] = s.men[id].love;
  if (s.flags.master) { s.flags.master = false; s.over = { won: true, how: "master", title: "Master of Sicily", text: "Every town in Sicily has opened its gates to you. No Greek has ever held so much, and you began as a clerk in a public office.", epithet: "the Great" }; story(s, "All Sicily was yours.", true); return finish(s); }
  square(s);
  if (s.scenes.length) { s.phase = "scene"; s.flags.pending = "turn"; return; }
  turn(s);
}
/** Three breaches, and the city is his. */
export function fallen(s: State, by?: string) {
  if (s.breaches >= 3) { s.over = { won: false, how: "breach", title: "Syracuse falls", text: `${by ? `${short(by)} opened the small gate on the third night, and went out by it. They came in the same way,` : "They came in by the third breach"} a little before dawn. There was smoke over Achradina, and then there were Libyans in the market. Your friends had a ship ready. You were still on the stairs when the gate went.`, epithet: epithet(s, false) }; story(s, "Carthage took the city.", true); }
}
function siege(s: State, add: (x: Step) => void) {
  for (const a of s.attacks) {
    if (s.breaches >= 3) break;
    const d = defence(s, a.on), f = s.flags.fought?.on === a.on && s.flags.fought.t === s.t ? s.flags.fought : null, what = a.on === "walls" ? "the walls" : a.on === "ships" ? "the harbour" : "the field";
    if (f) d.who = f.who; // fought as a scene: already decided
    if (f ? f.held : d.total >= a.force) { s.storm = Math.max(3, s.storm - 1); s[a.on] = Math.max(0, s[a.on] - 1); if (d.who && d.who !== YOU) grow(s, d.who, 1); else if (d.who) s.guard = clamp(s.guard + 1, 1, 15); add({ kind: "siege", who: d.who ?? undefined, title: `Held: ${what}`, text: f ? f.text : `${a.force} came. ${d.total} were waiting.`, delta: ["Himilcon −1", `${a.on[0].toUpperCase()}${a.on.slice(1)} −1`, ...(d.who && d.who !== YOU ? [`${short(d.who)}: might +1`] : [])], good: true }); story(s, lineOf(s, "held", { W: what, Wc: what[0].toUpperCase() + what.slice(1) })); }
    else { s.breaches += 1; s[a.on] = Math.max(0, s[a.on] - 2); s.people = clamp(s.people - 1, 0, 10); add({ kind: "siege", who: d.who ?? undefined, title: `Breach: ${what}`, ...(f ? {} : { art: a.on === "ships" ? "warship" : a.on === "army" ? "battle" : "sack" }), text: f ? f.text : `${a.force} came. Only ${d.total} were waiting.${d.who ? "" : " Nobody was in command."}`, delta: [`Breach ${Math.min(3, s.breaches)} of 3`, "People −1"], good: false }); story(s, lineOf(s, "breach", { W: what, Wc: what[0].toUpperCase() + what.slice(1), F: foe(s) }), true); }
  }
  // he takes the outer towns one at a time
  const outer = ["panormus", "motya", "acragas", "gela", "messana", "catana"].find((t) => s.towns[t].holder === "you" || s.towns[t].holder === "ally"); if (outer) { s.towns[outer] = { id: outer, holder: "carthage" }; add({ kind: "town", title: `${TOWNS[outer].name} is lost`, art: "sack", text: inTurn(s, "outer", ["Himilcon's horsemen came to the gate in the evening, and somebody opened it. They have it now, and whatever it paid you.", "They sent you a messenger, to say that they had no choice. He'd been told to be back before dark.", "Your garrison was let out with one cloak each. They're coming in along the coast road by twos and threes."]), good: false }); }
  fallen(s);
}
function resolveIntent(s: State, i: Intent, add: (x: Step) => void) {
  const m = s.men[i.who]; if (!m || m.status !== "table") return;
  if (i.kind === "seat") { const has = postOf(s, i.who) || away(s, i.who); if (!has) { feel(s, i.who, -1, "you left him on the bench again"); add({ kind: "intent", who: i.who, title: `${short(i.who)} is still on the bench`, text: `He wanted ${POSTS.find((p) => p.id === i.post)!.name.toLowerCase()}. He got nothing.`, delta: ["Heart −1 more"], good: false }); } else if (postOf(s, i.who) === i.post) { feel(s, i.who, 2, `you gave him ${POSTS.find((p) => p.id === i.post)!.name.toLowerCase()}`); add({ kind: "intent", who: i.who, title: `${short(i.who)} gets what he wanted`, text: `${POSTS.find((p) => p.id === i.post)!.name}, and everyone saw you give it.`, delta: ["Heart +2"], good: true }); } }
  if (i.kind === "feast") { if (away(s, i.who) || s.watch === i.who) add({ kind: "intent", who: i.who, title: `${short(i.who)}'s party is off`, text: away(s, i.who) ? "He was out of the city." : "Your man sat at the next table, and the soldiers went home early.", good: true }); else { grow(s, i.who, 2); add({ kind: "intent", who: i.who, title: `${short(i.who)} feasts the soldiers`, text: line(s, "feast"), delta: ["His might +2"], good: false }); } }
  if (i.kind === "quarrel" && s.men[i.other!]?.status === "table") { if (away(s, i.who) || away(s, i.other!)) add({ kind: "intent", who: i.who, other: i.other, title: "The quarrel cools", text: "One of them was out of the city, and it was forgotten.", good: true }); else { s.rivals.push([i.who, i.other!]); feel(s, i.who, -1, `${short(i.other!)} insulted him and you did nothing`); feel(s, i.other!, -1, `${short(i.who)} insulted him and you did nothing`); add({ kind: "intent", who: i.who, other: i.other, title: `${short(i.who)} and ${short(i.other!)} are enemies now`, text: line(s, "quarrel"), delta: ["Both hearts −1"], good: false }); } }
}
function hearts(s: State, add: (x: Step) => void) {
  const dugIn: string[] = [], start = s.flags.start ?? {}, winter = s.t % 4 === 3, tab = table(s);
  for (const id of tab) {
    const m = s.men[id], p = postOf(s, id), was = Object.keys(start).find((k) => start[k] === id), out = away(s, id);
    // seats
    if (was && p !== was && out) m.tenure = 0; // he went where you sent him, and somebody sat in for him
    else if (was && p !== was) { const n = m.tenure >= 3 ? -2 : p ? 0 : -1; if (n) feel(s, id, n - (m.want === "respect" ? 1 : 0), `you moved him out of ${POSTS.find((x) => x.id === was)!.name.toLowerCase()}`); m.tenure = p ? 1 : 0; }
    else if (p) { m.tenure++; if (m.tenure === 3) { grow(s, id, 1); dugIn.push(id); } else if (m.tenure % 4 === 0 && m.love < 3) feel(s, id, 1, "he's comfortable in his seat"); }
    else m.tenure = 0;
    if (!p && !out && m.since !== s.t && m.hurt <= s.t) feel(s, id, m.want === "safety" ? 0 : has(s, id, "proud") ? -2 : -1, "he had nothing to do");
    // what he wants
    if (m.want === "safety") { if (s.dread >= 6) feel(s, id, -1, "he's afraid of you"); else if (s.dread <= 2 && s.t % 2 && m.love < 3) feel(s, id, 1, "the city is calm"); }
    if (m.want === "people") { if (s.people >= 7 && m.love < 4) feel(s, id, 1, "the people are happy"); else if (s.people <= 3) feel(s, id, -1, "the people are suffering"); }
    if (m.want === "power" && m.might >= 5) feel(s, id, -1, "he's big enough to want your chair");
    if (m.want === "silver" && s.silver <= 1) feel(s, id, -1, "the treasury is empty");
    // you made him great, and now he can see over your head
    if (m.want !== "power" && m.might >= 8 && s.t >= 4 && !m.hostage && !m.oath && !has(s, id, "modest") && !s.flags.outgrown?.includes(id) && (s.flags.outgrown?.length ?? 0) < 2 && s.t - (s.flags.outgrownAt ?? -9) >= 4 && rnd(s) < 0.4) {
      m.want = "power"; m.wantKnown = true; (s.flags.outgrown ??= []).push(id); s.flags.outgrownAt = s.t; feel(s, id, -1, "he thinks he could do it himself");
      add({ kind: "note", who: id, title: s.flags.outgrown.length > 1 ? `${short(id)} has stopped getting up when you come in` : `${short(id)} has been sitting in your chair`, text: line(s, "outgrown").replace(/\{A\}/g, short(id)), delta: ["He wants your chair now", `Might ${m.might}`], good: false });
      story(s, lineOf(s, "outgrownStory", { A: name(id) }), true);
    }
    if (m.promise !== null && s.t >= m.promise) { if (p || out) feel(s, id, 1, "you kept your promise"); else feel(s, id, -3, "you promised him a seat and lied"); m.promise = null; }
    if (s.t % 2 && m.love > 1 && !m.bound && !has(s, id, "steadfast")) feel(s, id, -1, "gratitude fades");
    if (winter && !p && !out) grow(s, id, -1);
  }
  if (dugIn.length) { const n = dugIn.map(short), many = n.length > 1; add({ kind: "note", who: many ? undefined : dugIn[0], title: `${n.join(", ").replace(/, ([^,]*)$/, " and $1")} ${many ? "have" : "has"} dug in`, text: many ? "They've held the same seats for three seasons. They know the work now, and each of them has begun to call his seat his own." : `He's had ${POSTS.find((x) => x.id === postOf(s, dugIn[0]))!.name.toLowerCase()} for three seasons. He knows the work now, and he's begun to call it his.`, delta: ["Works better (+1)", many ? "Might +1 each" : "Might +1"], good: true }); }
  for (const id of tab) breaking(s, id, add);
  for (const id of tab) { // a bond snaps when the heart has gone completely
    const m = s.men[id]; if (m.love > -5) continue;
    const k = m.oath ? "oath" : m.bound ? "bound" : m.hostage ? "hostage" : m.owes ? "owes" : null; if (!k) continue;
    if (k === "owes") m.owes = 0; else m[k] = false; if (k === "oath") m.forsworn = true;
    const t = { oath: ["The oath breaks", inTurn(s, "oathgone", ["He was asked about his oath at dinner. He said that the goddess could come and tell him about it herself.", "He's been to the temple with a black ewe, and had himself washed clean of what he swore to you.", "\"My tongue swore,\" he says, \"and my mind didn't.\" It's a line from the theatre, and he got a laugh with it."])], bound: ["The marriage breaks", "The girl has come home to you with her maids and her loom. He didn't come out to see her go."], hostage: ["The boy is gone", "The boy's guard was found dead this morning, and there's a fishing boat gone from the harbour. His father hasn't asked you where he is."], owes: ["He tears up the ledger", "\"I don't owe you anything,\" he told you, with the servants there."] }[k];
    add({ kind: "snap", who: id, title: `${short(id)}: ${t[0].toLowerCase()}`, text: t[1], good: false, delta: ["A bond snaps"] }); story(s, `${short(id)}: ${t[0].toLowerCase()}.`, true);
  }
  const heard = new Set(tab.map((id) => MEN[id].faction));
  if (!heard.has("citizens")) { s.people = clamp(s.people - 1, 0, 10); add({ kind: "note", title: "Nobody speaks for the citizens", text: "No citizen sits at your table, and they talk about it at the fountain.", delta: ["People −1"], good: false }); }
  if (!heard.has("rich")) { s.silver = Math.max(0, s.silver - 1); add({ kind: "note", title: "Nobody speaks for the rich families", text: "None of them sits at your table, and none of them will lend.", delta: ["Silver −1"], good: false }); }
  if (!heard.has("guard")) { s.army = Math.max(0, s.army - 1); add({ kind: "note", title: "Nobody speaks for the mercenaries", text: "They've no one at your table to speak for them, and some have gone to find a better master.", delta: ["Army −1"], good: false }); }
}
/** The breaking point. When a man's heart is gone he stops being the man you chose, and acts on his own. One in five finds his courage instead. */
function breaking(s: State, id: string, add: (x: Step) => void) {
  const m = s.men[id];
  if (m.mood && m.love >= 1 && m.mood !== "frank") { add({ kind: "note", who: id, title: `${short(id)} is himself again`, text: `He was ${MOODS[m.mood].name.toLowerCase()} for ${s.t - (m.broke ?? s.t)} seasons. He came to council this morning washed and shaved, and he asked after your health.`, good: true }); delete m.mood; return; }
  if (m.mood || m.love > -3 || m.broke !== undefined || s.over) return;
  const st = { rng: s.seed * 17 + s.t * 101 + id.length * 7 + id.charCodeAt(0) }; rnd(st);
  const pool = Object.entries(MOODS).filter(([k, d]) => k !== "frank" && (!d.fit || d.fit.some((x) => has(s, id, x)) || rnd(st) < 0.4)).map(([k]) => k);
  const first_ = rnd(st) < (has(s, id, "steadfast") || has(s, id, "brave") ? 0.35 : 0.18) ? "frank" : pool[Math.floor(rnd(st) * pool.length)] ?? "bitter", had: string[] = (s.flags.moods ??= []), fresh = pool.filter((x) => !had.includes(x)), k = had.includes(first_) && fresh.length ? fresh[Math.floor(rnd(st) * fresh.length)] : first_, d = MOODS[k]; had.push(k);
  m.mood = k; m.broke = s.t;
  const worst = [...m.log].filter((x) => x.love < 0 && x.why !== "gratitude fades").sort((a, b) => a.love - b.love)[0]?.why ?? "it has been a long year";
  if (k === "vengeful") grow(s, id, 2); if (k === "frank") { m.love = 0; m.seen = s.t; m.wantKnown = true; leavePlot(s, id); }
  s.scenes.push({ kind: "break", who: id, A: id, art: d.art, title: d.title.replace("{A}", short(id)), text: d.text.replace(/\{A\}/g, short(id)).replace(/\{why\}/g, (d.text.includes('"{why}') ? mouth(worst) : worst).replace(/^./, (c) => c.toUpperCase())), options: d.good ? [{ label: "Hear him out", fx: [], after: "You let him finish. Nobody else at the table looked up.", hint: d.does }] : [
    { label: "Leave him to it", fx: [], after: "", hint: d.does },
    { label: "Send your guards away and sit with him tonight", fx: [["guard", -1], ["love", "A", 2]], after: "He talked until the lamp went out, and then he talked in the dark. You learned the names of his dogs.", hint: "He's himself again once his heart is above 0. This alone isn't enough" },
    { label: "Say before the whole table that you wronged him", fx: [["love", "A", 3], ...(s.dread >= 2 ? [["dread", -2]] : [["dread", -2], ["guard", -1]]) as Fx[]], after: inTurn(s, "sorry", ["You said it standing up. He looked at the table all the while you were speaking. The others looked at you.", "You'd worked out beforehand what you would say, and you said about half of it. He got up and poured your wine himself.", "He asked you to say it again, because Philistus was writing it down. You said it again."].filter((x) => s.men[id]?.status === "table" && (id !== "philistus" && s.men.philistus?.status === "table" || !/Philistus/.test(x)))), hint: "They'll all have heard you say it. He's himself again once his heart is above 0. This alone isn't enough, but a favour after it should be" },
  ] });
  story(s, `${short(id)}: ${d.title.replace("{A}", "he").toLowerCase()}. ${worst.replace(/^./, (c) => c.toUpperCase())}.`, true);
}
function turn(s: State) {
  if (s.flags.marching) { s.flags.marched = s.t; s.flags.marching = false; }
  s.t += 1;
  if (s.landed && s.t >= endAt(s)) { s.over = { won: true, how: "held", title: "The siege is over", text: `He was before the walls for four seasons. ${s.breaches ? `${s.breaches === 1 ? "One breach" : "Two breaches"} in the wall, and` : "Not one breach, and"} the city is still yours. ${s.cycle ? `${foe(s)} has gone home, and he'll have to answer to the Hundred and Four.` : "Himilcon went home in a slave's tunic. He walked through Carthage telling everyone that it was his fault, and then he shut his door and starved himself to death."}`, epithet: epithet(s, true) }; story(s, "Himilcon gave up the siege.", true); s.flags.advance = true; return finish(s); }
  openSeason(s);
}
function finish(s: State) { s.phase = "over"; s.scenes = []; for (const id of table(s)) s.men[id].hist[s.t] = s.men[id].love; }
export function epithet(s: State, won_: boolean, broke = false): string {
  const k = s.flags.kills ?? 0, inn = s.flags.innocents ?? 0, towns = Object.values(s.towns).filter((t) => t.holder === "you").length - 1;
  if (inn >= 2) return "the Butcher";
  if (s.dread >= 7) return "the Terrible";
  if (broke && s.dread <= 3) return "the Saviour";
  if (broke) return "the Breaker of Carthage";
  if (won_ && !k && s.people >= 6) return "the Just";
  if (won_ && k >= 3) return "the Knife";
  if (won_) return towns >= 5 ? "the Conqueror" : "the Unfallen";
  if (!k && s.dread <= 2) return "the Trusting";
  if (towns >= 3) return "the Conqueror";
  if (s.people >= 7) return "the Beloved";
  return s.t < 5 ? "the Brief" : "the Unlucky";
}
export { dateOf };
