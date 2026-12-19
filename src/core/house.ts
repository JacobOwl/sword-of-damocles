// The cost of tyranny, build 2 (thread 52): switch "householdPays", the house pays.
// - A household of named kin, each with one word for their state (Papers, Please: the family at home).
// - Hermocrates' house bound to yours by the double marriage (Diodorus 13.96.3): while the tie holds, every plot is
//   weaker; it breaks if you strike at Polyxenus or Theste, or if your house is hurt, and Polyxenus flees (Dion 21).
// - The unguarded house: a plot that strikes while your guard is not at your door lays hands on your kin, as the
//   cavalry did in 405 (Diodorus 13.112.4). A wife so hurt may die the next season; the line tells both sources.
//   "This season" warns whenever the house is unguarded and a plot is named, so it never comes from nowhere.
// - Security costs the house: scars that guard you (the trench, the searches, the prison of your own making) and an
//   iron rule by fear make your kin afraid, then estranged, a little more each year.
// - The men who do the killing wear down: after the second execution each one sours the guard (This War of Mine).
import houseJson from "../../data/household.json" with { type: "json" };
import { on } from "./switches.ts";
import { DATA } from "./data.ts";
import { PLAYER, capital, guardDefends } from "./state.ts";
import { event, mood, opinion, grudge, setStatus } from "./ops.ts";
import { d6 } from "./rng.ts";
import { addStrain, gainScar, scarsOn, strainOn } from "./tyranny.ts";
import { away } from "./commission.ts";
import type { Args, GameState, Mod, Plot } from "./types.ts";

export const HOUSE = houseJson as any;
const R = HOUSE.rules;
export const houseOn = (s: GameState) => on(s, "householdPays");

export interface HouseState {
  fear: Record<string, number>; // 0 safe, 1 afraid, 2 estranged
  hurt: Record<string, number>; // the season a member was hurt
  tieBroken?: number;
  killings: number;
  blows: number;
}
export function house(s: GameState): HouseState {
  if (!s.house) s.house = { fear: {}, hurt: {}, killings: 0, blows: 0 };
  return s.house;
}

// The household: kin named in the ruler's family record who are in the story now. The wives of 398 join together.
const family = () => (DATA.people.find((p: any) => p.id === PLAYER)?.family ?? []) as { person: string; relation: string }[]; // read late: DATA loads after this module
export function household(s: GameState): { id: string; relation: string }[] {
  const wed = s.people.doris && s.people.doris.status !== "absent";
  return family().filter((f) => s.people[f.person] && s.people[f.person].status !== "absent" && (s.people[f.person].status !== "dead" || house(s).hurt[f.person] !== undefined))
    .filter((f) => !R.wives.includes(f.person) || wed)
    .map((f) => ({ id: f.person, relation: f.relation.replace(/ \(.*\)$/, "") }));
}
export function stateWord(s: GameState, id: string): string {
  const p = s.people[id];
  const h = house(s);
  const W = HOUSE.words;
  if (p.status === "dead" || p.status === "outside") return W.gone;
  if (h.hurt[id] !== undefined) return W.hurt;
  if ((h.fear[id] ?? 0) >= 2 || p.opinion <= -2) return W.estranged;
  if ((h.fear[id] ?? 0) >= 1) return W.afraid;
  return W.safe;
}

// Is your house guarded? The guard must be at your door and paid, strong enough, and you at home.
export function houseGuarded(s: GameState): boolean {
  return guardDefends(s) && s.guard.strength >= R.guardMin && !away(s);
}
export function houseWarning(s: GameState): string | null {
  if (!houseOn(s) || houseGuarded(s) || !s.plots.some((p) => p.stage >= 3)) return null;
  return "Your house is unguarded and a plot is named. If it strikes, your kin may pay for it.";
}

// ---------- The tie ----------
export function tieHolds(s: GameState): boolean {
  if (!houseOn(s) || house(s).tieBroken !== undefined) return false;
  const [pol] = HOUSE.tie.members;
  return s.people[pol]?.status === "free" && s.people[pol].opinion >= 0;
}
export function housePlotParts(s: GameState, pl: Plot): Mod[] {
  if (!tieHolds(s) || pl.members.some((m) => HOUSE.tie.members.includes(m))) return [];
  return [{ label: HOUSE.tie.holds, value: HOUSE.tie.value }];
}
function breakTie(s: GameState, why: string) {
  const h = house(s);
  if (h.tieBroken !== undefined) return;
  h.tieBroken = s.season;
  s.counters.tieBroken = (s.counters.tieBroken ?? 0) + 1;
  const [pol, theste] = HOUSE.tie.members;
  const P = s.people[pol];
  event(s, pol, HOUSE.tie.breaks, why);
  if (s.people[theste]?.status === "free") event(s, theste, HOUSE.tie.theste, "Plutarch, Dion 21");
  if (P && P.status === "free") {
    grudge(s, pol, why);
    opinion(s, pol, -2, why);
    setStatus(s, pol, "outside", "he broke with you and fled (Plutarch, Dion 21)");
  }
  mood(s, "family", -1, "Hermocrates' house broke with you");
  if (strainOn(s)) addStrain(s, 1, "your own sister's husband fled from you");
}

// ---------- After your actions ----------
const HARSH = new Set(["imprison", "execute", "exile", "seize", "forceFavor"]);
export function houseAfterAct(s: GameState, action: string, args: Args) {
  if (!houseOn(s)) return;
  const h = house(s);
  if (HARSH.has(action) && args.target && HOUSE.tie.members.includes(args.target)) breakTie(s, `you struck at ${s.people[args.target].name}`);
  if (HARSH.has(action) && args.target && household(s).some((m) => m.id === args.target)) {
    for (const m of household(s)) if (m.id !== args.target) fear(s, m.id, `you struck at ${s.people[args.target].name}, one of your own`);
  }
  if (action === "execute") {
    h.killings += 1;
    if (h.killings > R.killingsBeforeWear) mood(s, "guard", -1, `the guard has done your killing ${h.killings} times, and the men grumble`);
  }
}
function fear(s: GameState, id: string, why: string) {
  const h = house(s);
  const n = h.fear[id] ?? 0;
  if (n >= 2 || s.people[id]?.status !== "free") return;
  h.fear[id] = n + 1;
  event(s, id, `${capital(s.people[id].name)} is ${n + 1 >= 2 ? "estranged from you" : "afraid of you"} now.`, why);
  if (n + 1 >= 2) opinion(s, id, -1, why);
}

// ---------- The unguarded house ----------
// Called from the sword step when a plot strikes and you live.
export function houseStruck(s: GameState, pl: Plot) {
  if (!houseOn(s) || houseGuarded(s)) return;
  const h = house(s);
  const id = R.blowOrder.find((x: string) => household(s).some((m) => m.id === x) && s.people[x].status === "free" && !pl.members.includes(x) && h.hurt[x] === undefined);
  if (!id) return;
  h.hurt[id] = s.season;
  h.blows += 1;
  s.counters.houseBlows = (s.counters.houseBlows ?? 0) + 1;
  const name = s.people[id].name;
  const wife = R.wives.includes(id);
  event(s, id, HOUSE.blow.text.replace("{name}", name) + (wife ? " " + HOUSE.blow.wife.replace("{name}", capital(name)) : ""), "a plot struck while your house was unguarded (Diodorus 13.112.4)");
  mood(s, "family", -1, `${name} was hurt because your house was unguarded`);
  if (strainOn(s)) addStrain(s, R.blowStrain, `${name} was hurt in your house`);
  if (scarsOn(s)) gainScar(s, "angerAlive", `${name} was hurt in your house`);
  if (HOUSE.tie.members.includes(id) || wife) breakTie(s, `${name} was hurt because you left your house unguarded`);
}

// ---------- The season's end ----------
export function houseSeasonEnd(s: GameState) {
  if (!houseOn(s)) return;
  const h = house(s);
  // A wife hurt last season lives or dies.
  for (const [id, when] of Object.entries(h.hurt)) {
    if (when !== s.season - 1 || !R.wives.includes(id) || s.people[id].status !== "free") continue;
    if (d6(s) <= R.wifeDiesOn) {
      event(s, id, HOUSE.blow.dies.replace("{name}", capital(s.people[id].name)), "she was hurt when your house was unguarded");
      setStatus(s, id, "dead", "she did not recover");
      s.counters.wifeDied = (s.counters.wifeDied ?? 0) + 1;
      if (strainOn(s)) addStrain(s, R.blowStrain, `${s.people[id].name} died`);
    } else event(s, id, HOUSE.blow.lives.replace("{name}", capital(s.people[id].name)), "she was hurt when your house was unguarded");
  }
  // Once a year, in summer: the price of your own security falls on your kin.
  if (s.season % 4 === 3) {
    const r = s.ruler;
    const guards = (r?.scars ?? []).filter((x) => R.fearYearlyFromScars.includes(x));
    const iron = (r?.adamant ?? 0) >= R.fearAtAdamant && on(s, "twoBonds");
    if (guards.length || iron) {
      const why = guards.length ? `your own guarding of yourself (${guards.map((g) => g === "trench" ? "the trench round your bed" : g === "strippedKin" ? "the searches at your door" : "your life shut in the citadel").join(", ")})` : "your rule by fear is iron, and your own kin feel it";
      const m = household(s).filter((x) => s.people[x.id].status === "free" && (h.fear[x.id] ?? 0) < 2).sort((a, b) => (h.fear[a.id] ?? 0) - (h.fear[b.id] ?? 0))[0];
      if (m) fear(s, m.id, why);
    }
  }
}
