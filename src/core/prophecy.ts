// Switch "prophecy" (thread 55, docs/council/2026-12-19-three-story-specs.md, Spec 3): what the oracle told you.
// At the start you are given one saying, drawn from the seed so no die is thrown and the game plays as it would
// without it. You see the saying, never its meaning. When a choice could fulfil one of its readings, the scene shows
// a quiet reminder (and, if you told a friend, his advice); nothing else changes and no fate is forced, so a death
// never comes from the oracle itself. What you did that fits a reading is remembered, and the ending says which
// reading came true, if any. From Diodorus 15.74.3 (Dionysius held back from beating Carthage for fear of an oracle)
// and Oath's Visions, a private aim one player holds. Words in data/prophecy.json; every rule is invention.
import prophecyJson from "../../data/prophecy.json" with { type: "json" };
import { on } from "./switches.ts";
import { PLAYER, capital } from "./state.ts";
import { event, log } from "./ops.ts";
import type { Args, GameState, Person } from "./types.ts";

export const PROPHECY = prophecyJson as any;

export interface ProphecyState {
  saying: string; // id in data/prophecy.json
  marks: { reading: string; season: number; where: string }[]; // the last time each reading was fulfilled
  told?: string; // the friend you told
}

export const prophecyOn = (s: GameState) => on(s, "prophecy");
export const sayingDef = (id: string) => PROPHECY.sayings.find((x: any) => x.id === id);

// The saying is drawn once, from the seed (no die), the first time it is asked for.
export function prophecy(s: GameState): ProphecyState {
  if (!s.prophecy) s.prophecy = { saying: PROPHECY.sayings[Math.abs(s.seed) % PROPHECY.sayings.length].id, marks: [] };
  return s.prophecy;
}
export const prophecyIf = (s: GameState): ProphecyState | undefined => (prophecyOn(s) ? prophecy(s) : undefined);

// Your own blood: your family's men and your kin.
export const isKin = (s: GameState, id: string) => {
  const p = s.people[id];
  return !!p && id !== PLAYER && (p.faction === "family" || !!s.people[PLAYER]?.kin?.includes(id));
};

// Something happened that fits a reading. Keys: "beat:carthage", "punish:kin", "struck:kin", "take:<town>", "rose:syracuse".
export function oracleMark(s: GameState, key: string, where: string) {
  const st = prophecyIf(s);
  if (!st) return;
  for (const r of sayingDef(st.saying).readings.filter((x: any) => x.mark === key)) {
    st.marks = st.marks.filter((m) => m.reading !== r.id);
    st.marks.push({ reading: r.id, season: s.season, where });
    log(s, { actor: PLAYER, text: `What you have done fits one reading of the oracle (${r.id}).`, why: "switch \"prophecy\"", visible: false, kind: "change" });
  }
}

// The quiet line for a scene, when a choice could fulfil a reading. A friend who knows gives his reading too.
export function oracleRemind(s: GameState, key: string): string[] {
  const st = prophecyIf(s);
  if (!st) return [];
  const r = sayingDef(st.saying).readings.find((x: any) => x.mark === key && x.remind);
  if (!r) return [];
  const out = [r.remind as string];
  const f = st.told ? s.people[st.told] : undefined;
  if (f && f.status === "free") out.push(PROPHECY.friend[friendPresses(f) ? "press" : "hold"].replace("{name}", capital(f.name)));
  return out;
}
// A bold or ambitious man tells you to press on; a man who loves you, or a careful one, to hold back.
const friendPresses = (f: Person) => (f.traits.includes("bold") || f.traits.includes("ambitious")) && !f.traits.includes("cautious");

// ---------- Telling a friend ----------
export function tellCheck(s: GameState, a: Args): string | null {
  if (!prophecyOn(s)) return "needs the prophecy switch";
  const st = prophecy(s);
  if (st.told) return `you have told ${s.people[st.told]?.name ?? "someone"} already`;
  const p = a.target ? s.people[a.target] : undefined;
  if (a.target && (!p || p.status !== "free" || p.player)) return "he must be free in the city";
  return null;
}
export function tellFriend(s: GameState, a: Args) {
  const st = prophecy(s);
  const p = s.people[a.target!];
  st.told = p.id;
  event(s, PLAYER, `You tell ${p.name} what the oracle said. From now on he will give you his reading of it.`, "a secret shared with one friend");
}
export const PROPHECY_IMPL = {
  tellOracle: {
    target: (s: GameState) => Object.values(s.people).filter((p) => !p.player && p.status === "free" && p.opinion >= 1).map((p) => ({ value: p.id, label: capital(p.name) })),
    check: (s: GameState, a: Args) => tellCheck(s, a),
    run: (s: GameState, a: Args) => tellFriend(s, a),
  },
};

// ---------- The ending ----------
// What the ending says of the oracle: the latest reading you fulfilled, told by how your rule ended.
export function oracleVerdict(s: GameState): { saying: string; line: string } | null {
  if (!prophecyOn(s) || !s.over) return null;
  const st = prophecy(s);
  const def = sayingDef(st.saying);
  const end = s.over.reason === "survived" ? "survived" : s.over.reason === "killed" ? "died" : "fell";
  const last = st.marks.slice().sort((a, b) => a.season - b.season).at(-1);
  if (!last) return { saying: def.text, line: PROPHECY.unfulfilled[end] };
  if (end === "survived") return { saying: def.text, line: PROPHECY.survivedMarked };
  const r = def.readings.find((x: any) => x.id === last.reading);
  return { saying: def.text, line: (r[end] as string).replace("{where}", last.where) };
}

// Punishing your own blood by hand: an execution, a prison or an exile of a kinsman.
const PUNISH: Record<string, string> = { execute: "put {n} to death", imprison: "threw {n} into prison", exile: "drove {n} into exile" };
export function oracleAfterAct(s: GameState, action: string, args: Args, ok: boolean) {
  if (!ok || !PUNISH[action] || !args.target || !isKin(s, args.target) || !prophecyOn(s)) return;
  oracleMark(s, "punish:kin", `he ${PUNISH[action].replace("{n}", s.people[args.target].name)}`);
}
