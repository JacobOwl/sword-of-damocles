// What holds the men to each other: debts and marriages between houses. They make these ties themselves, for their own reasons.
// Hurt one man and it runs along the line to the next; plots gather along it too.
import * as G from "./engine.ts";
import { MEN } from "./data.ts";
import { wonBy } from "./rivals.ts";
import tiesJ from "../data/ties.json" with { type: "json" };
import type { State, Step } from "./types.ts";

/** `a` lent the money, or gave the bride. `b` owes it, or took her. Until `known`, you see only b's end. */
export interface Tie { a: string; b: string; kind: "debt" | "marriage"; t: number; known: boolean }
type Harm = "killed" | "exiled" | "cut";

const all = (s: State): Tie[] => (s.flags.ties ??= []);
const at = (s: State, id: string) => s.men[id]?.status === "table";
export const ties = (s: State) => all(s).filter((x) => at(s, x.a) && at(s, x.b));
export const tiesOf = (s: State, id: string) => ties(s).filter((x) => x.a === id || x.b === id);
export const tied = (s: State, a: string, b: string) => ties(s).find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
export const cut = (s: State, a: string, b: string) => { s.flags.ties = all(s).filter((x) => !((x.a === a && x.b === b) || (x.a === b && x.b === a))); };
/** Men who'd follow him if he moved against you. */
export const followers = (s: State, id: string) => tiesOf(s, id).filter((x) => x.kind === "marriage" || x.a === id).map((x) => (x.a === id ? x.b : x.a));
/** One man brings another in: his debtor, or his son-in-law, unless you hold that man better. */
export const drawnBy = (s: State, id: string, members: string[]) => members.find((m) => followers(s, m).includes(id)) ?? wonBy(s, id, members)?.who;

const pick = <T>(s: State, xs: T[]) => xs[Math.floor(G.rnd(s) * xs.length)];
const say = (x: string, a: string, b: string) => x.replace(/\{A\}/g, G.short(a)).replace(/\{B\}/g, G.short(b));

export function begin(s: State) {
  const t = G.table(s), rich = t.find((x) => MEN[x].faction === "rich"), poor = t.filter((x) => x !== rich && MEN[x].faction !== "family");
  if (rich && poor.length) all(s).push({ a: rich, b: pick(s, poor), kind: "debt", t: 0, known: true });
}

/** Once a season, at most, two of them come to an arrangement. */
export function season(s: State, add: (x: Step) => void) {
  if (s.t < 1 || G.rnd(s) > 0.55) return;
  const t = G.table(s), free = (a: string, b: string) => a !== b && !tied(s, a, b) && !G.isRival(s, a, b) && tiesOf(s, a).length < 3 && tiesOf(s, b).length < 2, has = (id: string, k: string) => s.men[id].traits.includes(k);
  const lender = t.filter((a) => (MEN[a].faction === "rich" || s.men[a].want === "power" || s.men[a].want === "silver") && s.men[a].might >= 3).sort((a, b) => (s.men[b].want === "power" ? 3 : 0) + s.men[b].might - (s.men[a].want === "power" ? 3 : 0) - s.men[a].might)[0];
  const need = (id: string) => (s.men[id].want === "silver" ? 2 : 0) + (has(id, "greedy") || has(id, "drunkard") ? 1 : 0) + (G.postOf(s, id) ? 0 : 2) + (MEN[id].faction === "rich" ? -2 : 0) + (s.men[id].owes ? -1 : 0);
  const debtor = lender && t.filter((b) => free(lender, b) && !tiesOf(s, b).some((x) => x.kind === "debt" && x.b === b)).sort((a, b) => need(b) - need(a))[0];
  const kind = debtor && G.rnd(s) < 0.6 ? "debt" : "marriage";
  let a: string | undefined, b: string | undefined;
  if (kind === "debt") { a = lender; b = debtor; }
  else for (const x of t.filter((y) => !s.men[y].bound).sort((p, q) => s.men[q].might - s.men[p].might)) { const y = t.find((z) => free(x, z) && !s.men[z].bound && MEN[z].faction !== "family" && MEN[x].faction !== "family"); if (y) { a = x; b = y; break; } }
  if (!a || !b) return;
  const spy = s.posts.spies, known = kind === "marriage" || spy === G.YOU_ID || (!!spy && spy !== a && spy !== b && !G.away(s, spy));
  all(s).push({ a, b, kind, t: s.t, known });
  if (kind === "debt") G.grow(s, a, 1);
  add({ kind: "tie", who: known ? a : b, other: known ? b : undefined, title: say(tiesJ[kind].title[known ? 0 : 1] ?? tiesJ[kind].title[0], a, b), text: say(known ? pick(s, tiesJ[kind].text) : tiesJ.hidden, a, b), delta: known ? [kind === "debt" ? `${G.short(b)} owes ${G.short(a)}` : "Two houses, one side", ...(kind === "debt" ? [`${G.short(a)}: might +1`] : [])] : ["You don't know who paid"], good: false });
  G.story(s, known ? (kind === "debt" ? `${G.name(a)} paid ${G.short(b)}'s debts.` : `${G.name(a)} gave his daughter to ${G.short(b)}'s son.`) : `Somebody paid ${G.name(b)}'s debts.`);
}
/** What you do to one of them reaches the others. */
export function harm(s: State, id: string, how: Harm) {
  const word = how === "killed" ? "you killed" : how === "exiled" ? "you drove out" : "you cut down";
  for (const x of all(s).filter((y) => y.a === id || y.b === id)) {
    const o = x.a === id ? x.b : x.a; if (!at(s, o)) continue;
    if (x.kind === "marriage") G.feel(s, o, how === "cut" ? -1 : -3, `${word} ${G.short(id)}, his kinsman by marriage`);
    else if (x.a === id && how !== "cut") { s.men[o].owes = Math.min(3, s.men[o].owes + 1); G.feel(s, o, 1, `${word} the man he owed money to`); G.story(s, `${G.short(o)}'s debt passed to you with ${G.short(id)}'s ledgers.`); }
    else if (x.b === id && how !== "cut") G.feel(s, o, -1, `${word} ${G.short(id)}, who owed him money`);
  }
  if (how !== "cut") s.flags.ties = all(s).filter((x) => x.a !== id && x.b !== id);
}
export const favour = (s: State, id: string) => { for (const x of tiesOf(s, id)) if (x.kind === "marriage") G.feel(s, x.a === id ? x.b : x.a, 1, `you honoured ${G.short(id)}, his kinsman`); };
export const COST = 3;
export const debtOf = (s: State, id: string) => ties(s).find((x) => x.kind === "debt" && x.b === id && x.known);
/** Pay the lender, and the debt is yours. */
export function buyDebt(s: State, id: string): Step | null {
  const x = debtOf(s, id); if (!x || s.silver - G.committed(s) < COST) return null;
  s.inputs.push({ k: "buyDebt", id });
  s.silver -= COST; cut(s, x.a, x.b); s.men[id].owes = Math.min(3, s.men[id].owes + 1);
  G.story(s, `You bought ${G.name(id)}'s debt from ${G.short(x.a)}.`);
  return { kind: "tie", who: id, other: x.a, title: `${G.short(id)} owes you now`, text: say(tiesJ.bought, x.a, id), delta: [`Silver −${COST}`, `${G.short(id)} owes you a debt`], good: true };
}
/** A man who's followed gives up what he's been hiding. */
export const watched = (s: State, id: string) => { for (const x of tiesOf(s, id)) x.known = true; };
