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
import { event, log, mood, opinion } from "./ops.ts";
import { addStrain, calmStrain } from "./tyranny.ts";
import { beliefsOn, registerSayings, offerBelief, forceBelief, onBelief, holdsBelief, settledBelief } from "./court.ts";
import type { Args, GameState, Person } from "./types.ts";

export const PROPHECY = prophecyJson as any;

export interface ProphecyState {
  saying: string; // id in data/prophecy.json
  marks: { reading: string; season: number; where: string }[]; // the last time each reading was fulfilled
  told?: string; // the friend you told
  believed: boolean; // you take it to heart (traits decide, or you choose); scorned, it costs nothing but others watch
  reacted?: number; // the last season the people around you reacted, at most once a season
  spared?: number; // switch "beliefs": the season the settled belief turned a fatal blow aside (once a game)
}

export const prophecyOn = (s: GameState) => on(s, "prophecy");
export const sayingDef = (id: string) => PROPHECY.sayings.find((x: any) => x.id === id);

// The saying is drawn once, from the seed (no die), the first time it is asked for.
export function prophecy(s: GameState): ProphecyState {
  if (!s.prophecy) {
    s.prophecy = { saying: PROPHECY.sayings[Math.abs(s.seed) % PROPHECY.sayings.length].id, marks: [], believed: !rulerScorns(s) };
    if (beliefsOn(s)) giveBelief(s, s.prophecy);
  }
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
    if (r.remind) defied(s, st); // a deed you chose (a reminder was shown for it), not one done to you
    log(s, { actor: PLAYER, text: `What you have done fits one reading of the oracle (${r.id}).`, why: "switch \"prophecy\"", visible: false, kind: "change" });
  }
}

// The quiet line for a scene, when a choice could fulfil a reading. A friend who knows gives his reading too.
export function oracleRemind(s: GameState, key: string): string[] {
  const st = prophecyIf(s);
  if (!st) return [];
  const r = sayingDef(st.saying).readings.find((x: any) => x.mark === key && x.remind);
  if (!r) return [];
  const out = [st.believed ? (r.remind as string) : `${r.remind} You have put it out of your mind.`];
  const f = st.told ? s.people[st.told] : undefined;
  if (f && f.status === "free") out.push(PROPHECY.friend[friendPresses(f) ? "press" : "hold"].replace("{name}", capital(f.name)));
  return out;
}
// A man who scorns oracles (or an ambitious one) tells you to press on; a man who fears the gods, or anyone else, to hold back.
const friendPresses = (f: Person) => scorns(f) || (!fears(f) && f.traits.includes("ambitious"));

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
  scornOracle: {
    check: (s: GameState) => scornCheck(s),
    run: (s: GameState) => scornOracle(s),
  },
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

// ---------- Belief: traits decide how the oracle is taken ----------
// The ruler: a fearful trait means he cannot put it out of his mind; a scornful one means he never took it in;
// anyone else believes it until he chooses to put it out of his mind. Others react by their own traits.
const BEL = () => PROPHECY.belief;
const has = (p: Person | undefined, list: string[]) => !!p && p.traits.some((t) => list.includes(t));
export const fears = (p: Person | undefined) => has(p, BEL().fears);
export const scorns = (p: Person | undefined) => has(p, BEL().scorns) && !fears(p);
const rulerScorns = (s: GameState) => scorns(s.people[PLAYER]);
export const fearfulTrait = (s: GameState) => s.people[PLAYER]?.traits.find((t) => BEL().fears.includes(t));

export function scornCheck(s: GameState): string | null {
  if (!prophecyOn(s)) return "needs the prophecy switch";
  if (beliefsOn(s)) return AS().scornWithBeliefs;
  if (!prophecy(s).believed) return "you have already put it out of your mind";
  const t = fearfulTrait(s);
  if (t) return `you are ${t}: you cannot put it out of your mind`;
  return null;
}
export function scornOracle(s: GameState) {
  prophecy(s).believed = false;
  event(s, PLAYER, "You put the oracle out of your mind. It will cost you nothing now, but men who fear the gods will watch what you do.", "you chose to scorn it");
}

// Others react, at most once a season: who fears the gods, who laughs at them.
function react(s: GameState, st: ProphecyState, how: "defy" | "heed") {
  if (st.reacted === s.season) return;
  st.reacted = s.season;
  const men = Object.values(s.people).filter((p) => !p.player && p.status === "free");
  for (const p of men) {
    const nm = capital(p.name);
    if (how === "defy" && fears(p)) opinion(s, p.id, -1, BEL().fearfulMen.replace("{name}", nm));
    else if (how === "defy" && scorns(p)) opinion(s, p.id, 1, BEL().boldMenDefy.replace("{name}", nm));
    else if (how === "heed" && scorns(p)) opinion(s, p.id, -1, BEL().boldMenHeed.replace("{name}", nm));
    else if (how === "heed" && fears(p)) opinion(s, p.id, 1, BEL().fearfulMenHeed.replace("{name}", nm));
  }
  if (how === "defy" && !st.believed && !st.marks.slice(0, -1).length) mood(s, "citizens", -1, BEL().citizens); // the first open defiance
}
function defied(s: GameState, st: ProphecyState) {
  if (st.believed) addStrain(s, BEL().defyStrain, BEL().defy);
  react(s, st, "defy");
}
// You held back where the oracle warned: a pursuit stopped, terms offered, kin spared.
export function oracleHeed(s: GameState, key: string) {
  const st = prophecyIf(s);
  if (!st || !sayingDef(st.saying).readings.some((x: any) => x.mark === key && x.remind)) return;
  if (st.believed) calmStrain(s, BEL().heedEase, BEL().heed);
  react(s, st, "heed");
  log(s, { actor: PLAYER, text: "You held back, as the oracle warned.", why: "switch \"prophecy\"", visible: false, kind: "change" });
}

// ---------- As a belief (switch "beliefs", thread 63's slots in src/core/court.ts) ----------
// With beliefs on, the oracle is a saying in one of your three slots instead of a flag. A fearful ruler has it forced
// on him; anyone else is offered it (a bold one too: he may choose to believe). Holding it is believing it; letting it
// go is scorning it. While it settles, defying it costs strain and heeding it eases you (as above). Once settled it
// changes the run (Jacob, 2026-12-19: "Belief should fundamentally change your run"): the deeds it warns of are closed
// to you, and while no reading has come true, the first blow that should kill you only wounds you.
const AS = () => BEL().asBelief;
export const beliefId = (saying: string) => `oracle-${saying}`;
// The quote is the saying as the god gave it in this game; for "betters" the passage itself is in its source and card.
registerSayings(PROPHECY.sayings.map((x: any) => ({
  id: beliefId(x.id), kind: x.kind, name: AS().names[x.id], quote: x.text, source: x.kind === "history" ? x.source : "the oracle (invention)",
  ...(x.card ? { card: x.card } : {}), settle: AS().settle, problem: AS().problem, solution: AS().solutions[x.id], icon: AS().icon,
  easyFor: BEL().fears, hardFor: BEL().scorns, private: true, // never offered by a guest: only the oracle gives it
})));
function giveBelief(s: GameState, st: ProphecyState) {
  const id = beliefId(st.saying);
  const t = fearfulTrait(s);
  if (!(t && forceBelief(s, id, AS().forcedWhy.replace("{trait}", t)))) offerBelief(s, id, AS().from);
  st.believed = holdsBelief(s, id);
}
onBelief((s, id, what) => {
  const st = s.prophecy;
  if (!st || !prophecyOn(s) || id !== beliefId(st.saying)) return;
  if (what === "taken") { st.believed = true; log(s, { actor: PLAYER, text: AS().taken, why: "switch \"prophecy\"", visible: false, kind: "change" }); }
  if (what === "dropped") {
    st.believed = false;
    event(s, PLAYER, AS().dropped, "you let go of the belief");
    react(s, st, "defy");
  }
});
// The belief has settled (the protection from a fatal blow also needs no reading to have come true yet).
export const oracleSettled = (s: GameState) => {
  const st = prophecyOn(s) && beliefsOn(s) ? s.prophecy : undefined;
  return !!st && settledBelief(s, beliefId(st.saying));
};
// Is the deed with this key closed to you? Only deeds with a reminder (your own choices), only for your saying.
export function oracleForbids(s: GameState, key: string): boolean {
  if (!oracleSettled(s)) return false;
  return sayingDef(s.prophecy!.saying).readings.some((x: any) => x.mark === key && x.remind);
}
// An action against your own blood, refused while the belief holds.
const PUNISHERS = new Set(["execute", "imprison", "exile"]);
export function oracleBlocks(s: GameState, action: string, args: Args): string | null {
  if (!PUNISHERS.has(action) || !args.target || !isKin(s, args.target) || !oracleForbids(s, "punish:kin")) return null;
  return AS().noKin;
}
// The fatal blow, turned aside once while no reading has come true. Returns true if it was.
export function oracleSpares(s: GameState): boolean {
  const st = s.prophecy;
  if (!oracleSettled(s) || st!.marks.length || st!.spared !== undefined) return false;
  st!.spared = s.season;
  s.blockedSlots += 1;
  event(s, PLAYER, AS().spared, "the oracle's word: it is not yet your time");
  return true;
}
