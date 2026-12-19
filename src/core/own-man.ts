// Switch "ownMan" (thread 55, docs/council/2026-12-19-three-story-specs.md, Spec 2): a man you give a command grows
// into his own man. Standing has four words (your creature, trusted, his own man, a power in the city). It rises when
// he wins a battle in command or holds a command for a year, and through his own deals; it falls when he loses in
// command or you take his command away. From "his own man" he adds 1 to the battles he leads, and his own peace,
// wedding and cheering can come up as events (data/own-man.json). Taking the command from a power in the city can
// start a plot. Leptines is the model (Diodorus 14.102.3; Plutarch, Dion 11).
import ownJson from "../../data/own-man.json" with { type: "json" };
import { on } from "./switches.ts";
import { PLAYER, capital } from "./state.ts";
import { log, mood, opinion } from "./ops.ts";
import { HOOKS } from "./hooks.ts";
import { startPlot } from "./ai.ts";
import type { Army, FactionId, GameState, Mod, OfficeId, Person } from "./types.ts";

export const OWN = ownJson as any;
const K = OWN.knobs;
const T = OWN.text;
export const ownOn = (s: GameState) => on(s, "ownMan");
export interface OwnState { standing: Record<string, number>; held: Record<string, number>; winner?: string } // winner: the last man to win a battle in command
const st = (s: GameState): OwnState => {
  if (!(s as any).ownMan) (s as any).ownMan = { standing: { ...OWN.start }, held: {} };
  return (s as any).ownMan;
};
const count = (s: GameState, k: string, by = 1) => { s.counters[k] = (s.counters[k] ?? 0) + by; };
const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

export const ownStanding = (s: GameState, id: string) => (ownOn(s) ? st(s).standing[id] ?? 0 : 0);
export const ownWord = (s: GameState, id: string) => OWN.words[ownStanding(s, id)] as string;
// Men who hold a command: an office of command, or your army in the field.
export function commanders(s: GameState): string[] {
  const out = new Set<string>();
  for (const o of OWN.commands as OfficeId[]) { const h = s.offices[o]; if (h && h !== PLAYER) out.add(h); }
  for (const a of s.island?.armies ?? []) if (a.side === "syracuse" && a.commander !== PLAYER && s.people[a.commander]) out.add(a.commander);
  return [...out].filter((id) => s.people[id]?.status === "free");
}
export function changeStanding(s: GameState, id: string, d: number, why: string) {
  if (!ownOn(s) || !d || !s.people[id] || s.people[id].player) return;
  const m = st(s);
  const before = m.standing[id] ?? 0;
  const now = Math.max(0, Math.min(K.max, before + d));
  if (now === before) return;
  m.standing[id] = now;
  if (now > before) count(s, "ownManRises");
  if (now === K.max && before < K.max) count(s, "ownManPower");
  const name = capital(s.people[id].name);
  log(s, { actor: id, text: fill(now > before ? T.rise : T.fall, { name, word: OWN.words[now] }), why, visible: true, kind: "change" });
}

// ---------- Hooks from other modules ----------
// A battle won or lost in command (island.ts battleResult).
HOOKS.ownManBattle = (s: GameState, a: Army, won: boolean, where: string) => {
  if (!ownOn(s) || a.side !== "syracuse" || a.commander === PLAYER) return;
  changeStanding(s, a.commander, won ? 1 : -1, fill(won ? T.won : T.lost, { where }));
  if (won && ownStanding(s, a.commander) >= K.skilledAt) { s.flags.ownManWon = s.season; st(s).winner = a.commander; }
};
// He adds 1 to the battles he leads once he is his own man (island.ts generalMods).
HOOKS.ownManMods = (s: GameState, a: Army): Mod[] =>
  ownOn(s) && a.side === "syracuse" && a.commander !== PLAYER && ownStanding(s, a.commander) >= K.skilledAt ? [{ label: T.bonus, value: K.battleBonus }] : [];
// An office taken from a man still free in the city: a dismissal (ops.ts setOffice).
HOOKS.ownManOffice = (s: GameState, o: OfficeId, before: string | null, _after: string | null) => {
  if (!ownOn(s) || !before || before === PLAYER || !(OWN.commands as string[]).includes(o)) return;
  const p = s.people[before];
  if (!p || p.status !== "free") return;
  const was = ownStanding(s, before);
  count(s, "ownManDismissed");
  opinion(s, before, K.dismissOpinion, T.dismissed);
  if (p.faction && p.faction !== "ruler" && s.factions[p.faction as FactionId]) mood(s, p.faction as FactionId, K.dismissMood, fill(T.dismissedMood, { name: p.name }));
  changeStanding(s, before, -1, T.dismissed);
  if (was >= K.plotAt && !s.plots.some((pl) => pl.members.includes(before))) {
    count(s, "ownManPlots");
    startPlot(s, p, T.plot);
  }
  delete st(s).held[before];
};
// Event roles and effects (events.ts): { "ownMan": { "min": 2 } } on a role, { "ownMan": "<role>", "by": n } as an effect.
HOOKS.ownManRole = (s: GameState, p: Person, r: { min?: number; max?: number; winner?: boolean }) =>
  ownOn(s) && (!r.winner || st(s).winner === p.id) && ownStanding(s, p.id) >= (r.min ?? 0) && ownStanding(s, p.id) <= (r.max ?? K.max);
HOOKS.ownManEffect = (s: GameState, roles: Record<string, string>, e: any, why: string): boolean => {
  if (e.ownMan === undefined) return false;
  const id = roles[e.ownMan] ?? e.ownMan;
  if (id && s.people[id]) changeStanding(s, id, e.by, e.why ?? why);
  return true;
};
HOOKS.ownManDescribe = (s: GameState, e: any): string | undefined =>
  e.ownMan === undefined || !ownOn(s) ? undefined : `His standing ${e.by > 0 ? "grows" : "falls"}`;

// ---------- The season's end: a year in command ----------
export function ownManSeasonEnd(s: GameState) {
  if (!ownOn(s)) return;
  const m = st(s);
  const now = commanders(s);
  for (const id of Object.keys(m.held)) if (!now.includes(id)) delete m.held[id];
  for (const id of now) {
    m.held[id] = (m.held[id] ?? 0) + 1;
    if (m.held[id] % K.yearSeasons === 0) changeStanding(s, id, 1, T.year);
  }
}
