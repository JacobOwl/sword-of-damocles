// The cost of tyranny, build 1 (thread 52, docs/council/2026-12-18-cost-of-tyranny.md). Three switches:
// "twoBonds": Adamant and Goodwill, the two bonds of rule (Plutarch, Dion 10). Every harsh act adds a link of Adamant,
//   which never comes off; kindly acts add Goodwill, which fades unless tended. Adamant defends you but breeds hatred;
//   Goodwill quiets plots, but goodwill with no fear behind it breeds contempt (Aristotle, Politics 5.1312b).
//   Once, in time of war (Diodorus 14.45.1, 14.45.5), you may renounce the harsh road.
// "strain": what ruling costs the ruler. Strain comes from blood on your hands, named plots, blows, betrayal and lost
//   offices, lands in the column you choose (Spire's resistances), and is checked each season on a ten-sided die
//   (Spire's fallout check). A severe fallout is always warned a season ahead.
// "scars": a moderate or severe fallout leaves a lasting trait named after a real story (CK3 coping traits, Darkest
//   Dungeon quirks); about one time in four it is a virtue instead (Darkest Dungeon). Feasts and dinners ease strain,
//   with a small chance of a side effect (Darkest Dungeon's tavern).
import tyrannyJson from "../../data/tyranny.json" with { type: "json" };
import { on } from "./switches.ts";
import { PLAYER, capital } from "./state.ts";
import { event, log, mood, grudge } from "./ops.ts";
import { nextRandom, d6 } from "./rng.ts";
import { HOOKS } from "./hooks.ts";
import type { Args, FactionId, GameState, Mod, Plot } from "./types.ts";

export const TYRANNY = tyrannyJson as any;
const B = TYRANNY.bonds;
const K = TYRANNY.strain;
export type Column = "body" | "mind" | "house" | "name";
export const COLUMNS: Column[] = ["body", "mind", "house", "name"];

export interface RulerState {
  adamant: number;
  goodwill: number;
  kindThisYear: boolean; // a kindly act since last summer, so goodwill does not fade
  turned?: number; // the season you renounced the harsh road
  title: "tyrant" | "king" | "between";
  strain: Record<Column, number>;
  carry: Column;
  warned?: number; // the season a severe fallout was last warned
  scars: string[];
  virtues: string[];
  held: string[]; // offices you held at the last check, to notice one lost
  namedSeen: string[]; // plots whose naming already weighed on you
  ledger?: { season: number; text: string }[]; // harsh acts in plain words, for build 3's reckoning
}

export const bondsOn = (s: GameState) => on(s, "twoBonds");
export const strainOn = (s: GameState) => on(s, "strain");
export const scarsOn = (s: GameState) => on(s, "scars");
export const tyrannyOn = (s: GameState) => bondsOn(s) || strainOn(s);

export function ruler(s: GameState): RulerState {
  if (!s.ruler) {
    s.ruler = {
      adamant: B.start.adamant, goodwill: B.start.goodwill, kindThisYear: false, title: "between",
      strain: { body: 0, mind: 0, house: 0, name: 0 }, carry: K.defaultColumn, scars: [], virtues: [],
      held: Object.entries(s.offices).filter(([, h]) => h === PLAYER).map(([o]) => o), namedSeen: [],
    };
  }
  return s.ruler;
}
export const rulerIf = (s: GameState): RulerState | undefined => (tyrannyOn(s) ? ruler(s) : undefined);

export const scarDef = (id: string) => TYRANNY.scars.find((x: any) => x.id === id) ?? TYRANNY.virtues.find((x: any) => x.id === id);
export const hasScar = (s: GameState, id: string) => !!s.ruler?.scars.includes(id) || !!s.ruler?.virtues.includes(id);
export const adamantWord = (n: number) => B.adamantWords[Math.max(0, Math.min(B.max, n))] as string;
export const goodwillWord = (n: number) => B.goodwillWords[Math.max(0, Math.min(B.max, n))] as string;
export const strainTotal = (s: GameState) => { const r = s.ruler; return r ? COLUMNS.reduce((a, c) => a + r.strain[c], 0) : 0; };
export const columnName = (c: Column) => K.columns.find((x: any) => x.key === c)?.name as string;
export const columnSays = (c: Column) => K.columns.find((x: any) => x.key === c)?.says as string;
export const titleWords = (t: RulerState["title"]) => (t === "tyrant" ? "a tyrant, ruling by fear" : t === "king" ? "a king, ruling by goodwill" : "between king and tyrant");

// ---------- The two bonds ----------
function bond(s: GameState, key: "adamant" | "goodwill", d: number, why: string) {
  const r = ruler(s);
  const before = r[key];
  r[key] = Math.max(0, Math.min(B.max, r[key] + d));
  if (r[key] === before) return;
  const word = key === "adamant" ? adamantWord : goodwillWord;
  const name = key === "adamant" ? "Your rule by fear" : "The city's goodwill";
  log(s, { actor: PLAYER, text: `${name} ${d > 0 ? "grows" : "falls"}: now ${word(r[key])} (${r[key]} of ${B.max}).`, why, visible: true, kind: "change" });
  setTitle(s, why);
}
function setTitle(s: GameState, why: string) {
  const r = ruler(s);
  const t = r.adamant - r.goodwill >= B.titleGap ? "tyrant" : r.goodwill - r.adamant >= B.titleGap ? "king" : "between";
  if (t === r.title) return;
  r.title = t;
  s.counters[`title_${t}`] = (s.counters[`title_${t}`] ?? 0) + 1;
  event(s, "world", t === "tyrant" ? "Syracuse now speaks of you as a tyrant who rules by fear." : t === "king" ? "Syracuse now speaks of you as a king, not a tyrant." : "Syracuse no longer knows whether to call you king or tyrant.", why);
}

// What the bonds add to your defense: men fear to strike.
export function bondsDefense(s: GameState): Mod[] {
  if (!bondsOn(s)) return [];
  const r = ruler(s);
  const v = Math.min(B.fearDefense.max, Math.floor(r.adamant / B.fearDefense.per));
  const out: Mod[] = v ? [{ label: "fear of you", value: v }] : [];
  return out;
}
// What your scars add to your defense (switch "scars").
export function scarDefense(s: GameState): Mod[] {
  if (!scarsOn(s) || !s.ruler) return [];
  return s.ruler.scars.filter((id) => scarDef(id)?.defense).map((id) => ({ label: scarDef(id).name.toLowerCase(), value: scarDef(id).defense }));
}
// What the bonds add to every plot: hatred, love, or contempt.
export function bondsPlotParts(s: GameState, _pl: Plot): Mod[] {
  if (!bondsOn(s)) return [];
  const r = ruler(s);
  const out: Mod[] = [];
  const hate = [...B.hatred].reverse().find((h: any) => r.adamant >= h.at);
  if (hate) out.push({ label: "hatred of your harsh rule", value: hate.value });
  const love = [...B.love].reverse().find((h: any) => r.goodwill >= h.at);
  if (love) out.push({ label: "the city's goodwill toward you", value: love.value });
  if (r.adamant <= B.contempt.adamantAtMost && r.goodwill >= B.contempt.goodwillAtLeast) out.push({ label: "contempt: they think you soft", value: B.contempt.value });
  return out;
}

// ---------- After each of your actions ----------
const friendOf = (s: GameState, id?: string) => !!id && !!s.people[id] && (s.people[PLAYER].kin.includes(id) || s.people[id].opinion >= 1);

export function tyrannyAfterAct(s: GameState, action: string, args: Args) {
  if (!tyrannyOn(s)) return;
  const r = ruler(s);
  const opt = action === "build" ? args.target : undefined;
  const a = TYRANNY.acts.find((x: any) => x.id === action && (!x.option || x.option === opt));
  const who = args.target && s.people[args.target] ? s.people[args.target].name : "";
  // Switches "yourTable" and "beliefs" (src/core/court.ts): your table and what you believe change what an act costs you.
  const adj: { goodwill?: number; strain?: number; relief?: number; noStrain?: boolean } = a ? HOOKS.courtAdjust?.(s, action, args, a) ?? {} : {};
  if (a && bondsOn(s)) {
    if (a.adamant > 0 && r.turned !== undefined) {
      // A harsh act after the vow: no new links of fear, but the city sees the vow broken, and it weighs on you.
      bond(s, "goodwill", B.vowGoodwill, `you broke your vow to rule gently (${actionWords(action, who)})`);
      if (strainOn(s)) addStrain(s, B.vowStrain, `you broke your vow to rule gently`);
    } else {
      if (a.adamant) bond(s, "adamant", a.adamant, actionWords(action, who));
      const gw = a.goodwill + (adj.goodwill ?? 0);
      if (gw) bond(s, "goodwill", gw, actionWords(action, who));
    }
    if (a.goodwill > 0) r.kindThisYear = true;
    if (action === "build" && a.goodwill > 0 && hasScar(s, "sharesLabour")) bond(s, "goodwill", scarDef("sharesLabour").buildGoodwill, "you worked beside the men, as at the Epipolae wall");
    if (a.adamant > 0) (r.ledger ??= []).push({ season: s.season, text: chargeWords(action, who) });
  }
  if (a && strainOn(s)) {
    const n = adj.noStrain ? 0 : (a.strain ?? 0) + (friendOf(s, args.target) ? a.friendStrain ?? 0 : 0) + (adj.strain ?? 0);
    if (n > 0) addStrain(s, n, friendOf(s, args.target) ? `you struck at ${who}, who was close to you` : `blood on your hands (${actionWords(action, who)})`);
    const ease = a.relief ? a.relief + (hasScar(s, "drinksDeep") ? scarDef("drinksDeep").relief : 0) + (adj.relief ?? 0) : adj.relief ?? 0;
    if (ease > 0) relieve(s, ease, action === "feast" ? "the feast" : action === "hostDinner" ? "the dinner" : actionWords(action, who));
  }
  // Scar "Stripped at the door": a kinsman given an office takes the searches as an insult.
  if (action === "grantOffice" && hasScar(s, "strippedKin") && args.target && s.people[PLAYER].kin.includes(args.target))
    grudge(s, args.target, "you gave him an office, but still have him stripped at your door");
}
// The same act as the city would charge it (build 4's reckoning reads these).
function chargeWords(action: string, who: string) {
  const W: Record<string, string> = {
    imprison: `he has thrown ${who} into prison`, execute: `he has put ${who} to death`, exile: `he has driven ${who} into exile`, seize: `he has taken the property of ${who}`,
    disarm: "he has taken our arms", hire: "he has hired foreigners to hold us down", grantGuard: "he has given our land to his mercenaries", turnInformer: `he has set ${who} to inform on us`,
    forceFavor: `he has forced ${who} to his will`, build: "he has built a fortress against his own city",
  };
  return W[action] ?? action;
}
function actionWords(action: string, who: string) {
  const W: Record<string, string> = {
    imprison: `you imprisoned ${who}`, execute: `you put ${who} to death`, exile: `you drove ${who} into exile`, seize: `you seized the property of ${who}`,
    disarm: "you took the citizens' arms", hire: "you hired more foreign guards", grantGuard: "you gave land to the guard", turnInformer: `you made ${who} an informer`,
    forceFavor: `you forced ${who} to do your will`, build: "you built", grainHandout: "you gave out grain", giveLand: "you gave out land", pardon: `you pardoned ${who}`,
    feast: "you gave a feast", hostDinner: "you gave a dinner",
  };
  return W[action] ?? action;
}

// ---------- Strain ----------
export function addStrain(s: GameState, n: number, why: string) {
  if (!strainOn(s) || n <= 0) return;
  const r = ruler(s);
  const extra = r.carry === "body" && hasScar(s, "drinksDeep") ? scarDef("drinksDeep").bodyExtra : 0;
  r.strain[r.carry] += n + extra;
  s.counters.strainGained = (s.counters.strainGained ?? 0) + n + extra;
  log(s, { actor: PLAYER, text: `Strain falls on your ${columnName(r.carry).toLowerCase()}: +${n + extra}${extra ? " (you drink to bear it)" : ""}, ${strainTotal(s)} in all.`, why, visible: true, kind: "change" });
}
// Ease strain from outside an act (switch "yourTable": the Syracusan table itself).
export function easeStrain(s: GameState, n: number, what: string) { if (strainOn(s) && n > 0) relieve(s, n, what); }
// Move a bond from outside this module (switches "yourTable", "beliefs", "wiseGuests").
export function changeBond(s: GameState, key: "adamant" | "goodwill", d: number, why: string) { if (bondsOn(s) && d) { bond(s, key, d, why); if (key === "goodwill" && d > 0) ruler(s).kindThisYear = true; } }
function relieve(s: GameState, n: number, what: string) {
  const r = ruler(s);
  if (strainTotal(s) <= 0) return;
  let left = n;
  while (left > 0 && strainTotal(s) > 0) { const c = fullest(r); r.strain[c] -= 1; left -= 1; }
  log(s, { actor: PLAYER, text: `${capital(what)} eases you: strain ${strainTotal(s)}.`, why: "a feast or a dinner lets you forget for a night", visible: true, kind: "change" });
  // Darkest Dungeon's tavern: relief can leave a mark (not once you have mastered pleasure: switch "beliefs").
  if (scarsOn(s) && !hasScar(s, "drinksDeep") && !HOOKS.courtNoSlip?.(s) && d6(s) <= K.reliefSlip) gainScar(s, "drinksDeep", `you drank too deep at ${what}`);
}
// Strain eased by something other than a feast (no tavern side effect, no die): the oracle heeded (prophecy.ts).
export function easeStrain(s: GameState, n: number, why: string) {
  if (!strainOn(s) || strainTotal(s) <= 0) return;
  const r = ruler(s);
  for (let left = n; left > 0 && strainTotal(s) > 0; left--) r.strain[fullest(r)] -= 1;
  log(s, { actor: PLAYER, text: `You feel easier: strain ${strainTotal(s)}.`, why, visible: true, kind: "change" });
}
const fullest = (r: RulerState): Column => COLUMNS.reduce((a, c) => (r.strain[c] > r.strain[a] ? c : a), COLUMNS[0]);

export function setCarry(s: GameState, c: Column) {
  const r = ruler(s);
  r.carry = c;
  event(s, PLAYER, `From now on you carry the strain in your ${columnName(c).toLowerCase()}: ${columnSays(c)}.`, "your choice");
}

// A plot's blow that failed or wounded you, called from the sword step.
export function strainStruck(s: GameState, pl: Plot, out: "failed" | "wounded") {
  if (!strainOn(s)) return;
  addStrain(s, out === "wounded" ? K.survived + K.wounded : K.survived, out === "wounded" ? "a blade found you" : "men tried to kill you");
  const close = pl.members.filter((m) => friendOf(s, m));
  if (close.length) {
    addStrain(s, K.betrayed, `${close.map((m) => s.people[m].name).join(" and ")} ${close.length > 1 ? "were" : "was"} among them`);
    if (scarsOn(s) && !hasScar(s, "angerAlive")) gainScar(s, "angerAlive", `betrayed by ${close.map((m) => s.people[m].name).join(" and ")}`);
  }
}

// ---------- Scars and virtues ----------
export function gainScar(s: GameState, id: string, why: string) {
  const r = ruler(s);
  const d = scarDef(id);
  if (!d || r.scars.includes(id)) return;
  r.scars.push(id);
  if (d.actor) s.people[PLAYER].traits.push(id); // read by every roll, like a trait (src/core/data.ts traitById)
  s.counters.scars = (s.counters.scars ?? 0) + 1;
  event(s, PLAYER, `A scar: ${d.name}. ${capital(d.gain)}; but ${d.cost}.`, why);
  if (d.familyMood) mood(s, "family", d.familyMood, d.name.toLowerCase());
}
function gainVirtue(s: GameState, why: string, id?: string) {
  const r = ruler(s);
  const choices = TYRANNY.virtues.filter((v: any) => !r.virtues.includes(v.id) && (v.id !== "turnEarly" || r.turned === undefined) && (!id || v.id === id));
  if (!choices.length) return false;
  const v = choices[Math.floor(nextRandom(s) * choices.length)];
  r.virtues.push(v.id);
  if (v.actor) s.people[PLAYER].traits.push(v.id);
  s.counters.virtues = (s.counters.virtues ?? 0) + 1;
  event(s, PLAYER, `At the edge, something else: ${v.name}. ${capital(v.gain)}.`, why);
  for (const c of COLUMNS) r.strain[c] = 0;
  if (v.goodwill && bondsOn(s)) bond(s, "goodwill", v.goodwill, v.name.toLowerCase());
  return true;
}
export function scarBlock(s: GameState, action: string): string | null {
  const r = s.ruler;
  if (!r || !scarsOn(s)) return null;
  for (const id of r.scars) if (scarDef(id)?.blocks?.includes(action)) return `${scarDef(id).name}: you will not leave the Island`;
  return null;
}

// ---------- The season's end: bonds fade, strain is checked ----------
export function tyrannySeasonEnd(s: GameState) {
  if (!tyrannyOn(s)) return;
  const r = ruler(s);
  if (bondsOn(s) && s.season % 4 === 3) {
    if (!r.kindThisYear && r.goodwill > 0) bond(s, "goodwill", -1, "a year with no kindness from you: goodwill fades unless tended");
    r.kindThisYear = false;
  }
  if (bondsOn(s) && r.title === "tyrant") s.counters.tyrantTitleSeasons = (s.counters.tyrantTitleSeasons ?? 0) + 1;
  if (!strainOn(s)) return;
  // Offices lost since last season, and plots newly named against you.
  const now = Object.entries(s.offices).filter(([, h]) => h === PLAYER).map(([o]) => o);
  for (const o of r.held) if (!now.includes(o)) addStrain(s, K.officeLost, `you lost ${o === "assembly" ? "the assembly" : `the ${o}`}`);
  r.held = now;
  for (const pl of s.plots) if (pl.stage >= 3 && !r.namedSeen.includes(pl.id)) { r.namedSeen.push(pl.id); addStrain(s, K.named, "a plot against you is named: a sword hangs over your couch"); }
  fallout(s);
}

function fallout(s: GameState) {
  const r = ruler(s);
  const total = strainTotal(s);
  if (total <= 0) return;
  // Severe needs a warning the season before (the sword-check rule: a death must never feel random).
  let cap: "minor" | "moderate" | "severe" = "severe";
  if (total >= K.warnAt) {
    if (r.warned === undefined) {
      r.warned = s.season;
      log(s, { actor: PLAYER, text: `You have not slept well in a month. Strain ${total}: from next season the worst can happen.`, why: `strain of ${K.warnAt} or more`, visible: true, kind: "warning" });
      cap = "moderate";
    }
  } else r.warned = undefined;
  const die = 1 + Math.floor(nextRandom(s) * 10);
  const hit = die < total;
  log(s, { actor: PLAYER, text: `Strain check: rolled ${die} on a ten-sided die against your strain of ${total}. ${hit ? "It gives way." : "You hold."}`, why: "once a season, the weight of ruling is weighed", visible: true, kind: "roll", roll: { die, mods: [], total: die, need: total, ok: !hit } });
  if (!hit) return;
  let level = K.bands.find((b: any) => total >= b.at).level as "minor" | "moderate" | "severe";
  if (level === "severe" && cap !== "severe") level = "moderate";
  s.counters[`fallout_${level}`] = (s.counters[`fallout_${level}`] ?? 0) + 1;
  const col = fullest(r);
  const clear = (n: number) => { let left = n; while (left > 0 && strainTotal(s) > 0) { r.strain[fullest(r)] -= 1; left -= 1; } };
  if (level === "minor" || !scarsOn(s)) {
    event(s, PLAYER, K.passing[Math.floor(nextRandom(s) * K.passing.length)], `the strain on your ${columnName(col).toLowerCase()} gave way a little`);
    clear(K.clears[level]);
    if (level === "severe") severeBlow(s, col);
    return;
  }
  // The rare virtue, once per game per kind, about one time in four (Darkest Dungeon).
  const forced = HOOKS.courtVirtue?.(s) as string | undefined; // switch "beliefs": "A friend worth dying for" turns the next break into the third friend
  if (forced && gainVirtue(s, `strain of ${total} brought you to the edge, and you remembered the two Pythagoreans`, forced)) return;
  if (1 + Math.floor(nextRandom(s) * K.virtueOdds) === 1 && gainVirtue(s, `strain of ${total} brought you to the edge, and you did not break`)) return;
  const pool = TYRANNY.scars.filter((x: any) => x.column === col && !r.scars.includes(x.id) && x.id !== "angerAlive" && (!x.severe || level === "severe"));
  const pickIt = pool.find((x: any) => x.severe && level === "severe") ?? pool[0];
  if (pickIt) gainScar(s, pickIt.id, `the strain on your ${columnName(col).toLowerCase()} gave way (strain ${total})`);
  else event(s, PLAYER, K.passing[Math.floor(nextRandom(s) * K.passing.length)], `the strain on your ${columnName(col).toLowerCase()} gave way`);
  clear(K.clears[level]);
  if (level === "severe") severeBlow(s, col);
}
function severeBlow(s: GameState, col: Column) {
  const d = TYRANNY.severe[col];
  event(s, PLAYER, d.text, `a severe break, in the ${columnName(col).toLowerCase()}`);
  if (d.lostActions) { s.blockedSlots += d.lostActions; event(s, PLAYER, `You lose ${d.lostActions} actions next season.`, "you lie ill"); }
  if (d.familyMood) mood(s, "family", d.familyMood, "your house turned cold");
  if (d.goodwill && bondsOn(s)) bond(s, "goodwill", d.goodwill, "the city laughs at you");
  for (const [f, v] of Object.entries(d.moods ?? {})) mood(s, f as FactionId, v as number, "the city laughs at you");
}

// ---------- Renouncing the harsh road ----------
export function canTurn(s: GameState): string | null {
  if (!bondsOn(s)) return "needs the two bonds";
  const r = ruler(s);
  if (r.turned !== undefined) return "you have already renounced the harsh road";
  if (s.island?.war || s.flags.invaded !== undefined || hasScar(s, "turnEarly")) return null;
  return "only in time of war with Carthage, when the city needs you (Diodorus 14.45.5)";
}
export function turnKingly(s: GameState) {
  const r = ruler(s);
  r.turned = s.season;
  s.counters.turned = (s.counters.turned ?? 0) + 1;
  event(s, PLAYER, "You renounce the harsh road: no more deaths or exiles on suspicion. Your rule by fear stops growing; a harsh act from now on breaks your vow.", "after the weddings of 398 Dionysius ruled 'in more humane fashion' (Diodorus 14.45.1)");
  bond(s, "goodwill", B.turnGoodwill, "you renounced the harsh road");
  r.kindThisYear = true;
}

// The two actions, in the shape actions.ts uses.
export const TYRANNY_IMPL = {
  carryStrain: {
    second: () => COLUMNS.map((c) => ({ value: c, label: `${columnName(c)}: ${columnSays(c)}` })),
    secondLabel: "Carry it in",
    check: (s: GameState, a: Args) => (!strainOn(s) ? "needs strain" : a.second === ruler(s).carry ? "you carry it there already" : null),
    run: (s: GameState, a: Args) => setCarry(s, a.second as Column),
  },
  turnKingly: {
    check: (s: GameState) => canTurn(s),
    run: (s: GameState) => turnKingly(s),
  },
};
export const B_MAX = B.max as number;
export const strainWarnAt = () => K.warnAt as number;
