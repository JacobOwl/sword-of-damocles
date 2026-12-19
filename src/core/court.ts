// Thread 63 (docs/council/2026-12-19-tables-freedmen-philosophers.md). Four switches, all off by default:
// "yourTable": a plain, open-handed or Syracusan table (Plato, Republic 3.404d; Letter 7.326), changed at most once a
//   year, like a court amenity (CK3 Royal Court). The Syracusan table eases strain, but less each season in a row
//   (Xenophon, Hiero 1.18-1.25), costs silver, draws flatterers, breeds contempt if on show (Aristotle, Politics
//   5.1314b), and softens your rule by fear "like iron in the fire" (Plutarch, Dion 7). The plain table is the elder
//   Dionysius' own (Cicero, Tusculans 5.57).
// "beliefs": sayings you take into three slots; each settles over seasons with a cost, then changes a rule for good
//   (Disco Elysium's Thought Cabinet). Offered rarely: by a wise guest, or a line that stays with you after dinner.
// "wiseGuests": now and then a wise man comes to your court for a few seasons and speaks in his own voice
//   (King of Dragon Pass advisers; Hades' reactive lines). Plato only within a year or two of his real visit.
// "freedmen": the freed slaves of "newcomers" become a group bound to your fate (Plato, Republic 8.567e; Xenophon,
//   Hiero 6.5; Aristotle, Politics 5.1313b), with the rare scene of the households of the banished (Diodorus 14.66.5,
//   labelled as Theodorus' charge).
import courtJson from "../../data/court.json" with { type: "json" };
import { on } from "./switches.ts";
import { PLAYER, capital, seasonIndex } from "./state.ts";
import { event, log, mood, silver, opinion, grudge, grain } from "./ops.ts";
import { nextRandom } from "./rng.ts";
import { HOOKS } from "./hooks.ts";
import { addStrain, easeStrain, changeBond, bondsOn, strainOn, TYRANNY } from "./tyranny.ts";
import { traitById } from "./data.ts";
import { groups, sendBack } from "./conquest.ts";
import type { Args, GameState, Mod, Plot } from "./types.ts";

export const COURT = courtJson as any;
const T = COURT.table;
const BL = COURT.beliefs;
const G = COURT.guests;
const F = COURT.freedmen;

export const tableOn = (s: GameState) => on(s, "yourTable");
export const beliefsOn = (s: GameState) => on(s, "beliefs");
export const guestsOn = (s: GameState) => on(s, "wiseGuests");
export const freedmenOn = (s: GameState) => on(s, "freedmen") && !!s.island;
export const courtOn = (s: GameState) => tableOn(s) || beliefsOn(s) || guestsOn(s) || freedmenOn(s);

export type FreedWord = "grateful" | "uneasy" | "betrayed" | "bound";
export interface Held { id: string; since: number; settled: boolean }
export interface CourtState {
  table: string;
  tableSince: number;
  lavishRun: number; // seasons in a row at a Syracusan table
  flatterers: number[]; // indexes into data/court.json table.flatterers
  sayings: Held[];
  offered: { id: string; until: number; from: string }[];
  offeredEver: string[];
  guest?: { id: string; since: number; until: number; spoke: number };
  lastGuest?: number;
  guestsSeen: string[];
  guestsHarmed: string[];
  freed?: FreedWord;
  betrayedSince?: number;
  households: string[]; // the banished whose households went to the freed men
  wonSeen: number;
  lostSeen: number;
  friendUsed?: boolean;
  dirtyWork?: number; // harsh acts your general did for you (belief "prizes")
}
export function court(s: GameState): CourtState {
  if (!s.court) s.court = { table: T.start, tableSince: -99, lavishRun: 0, flatterers: [], sayings: [], offered: [], offeredEver: [], guestsSeen: [], guestsHarmed: [], households: [], wonSeen: s.counters.battlesWon ?? 0, lostSeen: s.counters.battlesLost ?? 0 };
  return s.court;
}
const count = (s: GameState, k: string, by = 1) => { s.counters[k] = (s.counters[k] ?? 0) + by; };

// ---------- Small helpers ----------
export const tableDef = (id: string) => T.options.find((o: any) => o.id === id);
export const sayingDef = (id: string) => BL.sayings.find((x: any) => x.id === id);
export const guestDef = (id: string) => G.list.find((x: any) => x.id === id);
const lavish = (s: GameState) => tableOn(s) && ["syracusan", "hidden"].includes(court(s).table);
export const holds = (s: GameState, id: string) => beliefsOn(s) && court(s).sayings.some((x) => x.id === id);
export const believes = (s: GameState, id: string) => beliefsOn(s) && court(s).sayings.some((x) => x.id === id && x.settled);
const guestHere = (s: GameState) => (guestsOn(s) ? court(s).guest : undefined);
// Goodwill, or the citizens' mood when the two bonds are off.
function goodwill(s: GameState, d: number, why: string) {
  if (!d) return;
  if (bondsOn(s)) changeBond(s, "goodwill", d, why);
  else mood(s, "citizens", d > 0 ? 1 : -1, why);
}
function strain(s: GameState, d: number, why: string) {
  if (d > 0) addStrain(s, d, why);
  else if (d < 0) easeStrain(s, -d, why);
}
const pick = <X>(s: GameState, xs: X[]): X => xs[Math.floor(nextRandom(s) * xs.length)];
const officesHeld = (s: GameState) => Object.values(s.offices).filter((h) => h === PLAYER).length;
const strainTotal = (s: GameState) => (s.ruler ? Object.values(s.ruler.strain).reduce((a, b) => a + b, 0) : 0);
const low = (s: GameState, f: string) => ["Rebellious", "Angry"].includes((s.factions as any)[f]?.mood);
// What a saying's "comes" asks of the moment (data/court.json beliefs.contextNote).
function comesNow(s: GameState, k: string): boolean {
  switch (k) {
    case "harsh": return (s.ruler?.ledger?.length ?? 0) >= 2;
    case "offices": return officesHeld(s) >= 4;
    case "citizensLow": return low(s, "citizens");
    case "richLow": return low(s, "rich");
    case "plotted": return s.plots.length > 0;
    case "war": return !!s.island?.war;
    case "silverRich": return s.silver >= 6;
    case "strained": return strainTotal(s) >= 3 || lavish(s);
    case "hungry": return s.grain <= 2 || !!s.island?.war;
    default: return false;
  }
}

// ---------- Your table ----------
export function tableCheck(s: GameState, id?: string): string | null {
  if (!tableOn(s)) return "needs the switch \"Your table\"";
  const c = court(s);
  if (id && id === c.table) return "your table is set that way already";
  if (s.season - c.tableSince < T.changeEvery) return `you changed your table ${s.season - c.tableSince === 0 ? "this season" : "lately"}: a household changes its ways at most once a year`;
  return null;
}
export function setTable(s: GameState, id: string, why = "your choice") {
  const c = court(s);
  const was = c.table;
  const d = tableDef(id);
  if (!d || id === was) return;
  c.table = id;
  c.tableSince = s.season;
  count(s, `table_${id}`);
  event(s, PLAYER, `You keep ${d.name.toLowerCase()} from now on: ${d.says}.`, why);
  if (!["syracusan", "hidden"].includes(id)) {
    c.lavishRun = 0;
    if (c.flatterers.length) { event(s, PLAYER, `Your flatterers leave the court for richer tables: ${c.flatterers.map((i) => T.flatterers[i].name).join(", ")}.`, "the plain table has nothing for them"); c.flatterers = []; }
  }
}
// What the table gives each feast and dinner, by seasons in a row at the Syracusan table (Xenophon, Hiero 1.25).
function lavishRelief(s: GameState): number {
  if (believes(s, "mastery")) return T.extraRelief[0].value;
  return T.extraRelief.find((b: any) => court(s).lavishRun < b.until).value;
}
function tableSeason(s: GameState) {
  const c = court(s);
  const d = tableDef(c.table);
  if (d.cost) {
    if (s.silver < d.cost) { event(s, PLAYER, "You cannot pay for your table, and the kitchens go quiet.", `the table costs ${d.cost} silver a season`); setTable(s, "plain", "there was no silver for your table"); c.tableSince = -99; return; }
    silver(s, -d.cost, d.name.toLowerCase());
  }
  if (c.table === "open" && s.season % 4 === 3) goodwill(s, T.openGoodwillYearly, "a year of public dinners (Diodorus 14.45.1)");
  if (!lavish(s)) return;
  const slowed = guestHere(s) && guestDef(c.guest!.id).voice === "pleasure"; // the Cyrenaic teaches you to take it lightly
  if (!slowed) c.lavishRun += 1;
  if (believes(s, "mastery") || c.lavishRun <= T.lavishSeasonReliefUntil) easeStrain(s, T.lavishSeasonRelief, "your rich table");
  else if (c.lavishRun === T.lavishSeasonReliefUntil + 1) log(s, { actor: PLAYER, text: "Your rich table no longer pleases you. Every day is a feast day, so no day is.", why: "\"their table is always laden with plenty, and admits of no extras on feast days\" (Xenophon, Hiero 1.18)", visible: true, kind: "warning" });
  if (c.lavishRun > 0 && c.lavishRun % T.softenEvery === 0 && bondsOn(s) && (s.ruler?.adamant ?? 0) > 0 && !believes(s, "mastery")) {
    changeBond(s, "adamant", -1, "your rule is \"softened, like iron in the fire\" by a life of pleasure (Plutarch, Dion 7)");
    count(s, "softened");
  }
  if (c.lavishRun % T.flattererEvery === 2 && c.flatterers.length < T.flattererMax) {
    const left = T.flatterers.map((_: any, i: number) => i).filter((i: number) => !c.flatterers.includes(i));
    if (left.length) {
      const i = pick(s, left) as number;
      c.flatterers.push(i);
      count(s, "flatterers");
      event(s, PLAYER, `A flatterer joins your court: ${T.flatterers[i].name}, who ${T.flatterers[i].says}.`, `${T.flatterers[i].source}; "the flatterer is in honour with ... the tyrants" (Aristotle, Politics 5.1314a)`);
    }
  }
}
// slide.ts: rosy reports begin a step earlier while a flatterer sits at your table.
HOOKS.flatterers = (s: GameState) => (tableOn(s) && s.court ? s.court.flatterers.length : 0);

// ---------- Beliefs ----------
export const slotsFree = (s: GameState) => BL.slots - court(s).sayings.length;
// Your nature speeds or slows a belief: "easyFor" and "hardFor" list traits, scars or virtues (a season less or more).
export function settleFor(s: GameState, d: any): number {
  const mine = [...(s.people[PLAYER]?.traits ?? []), ...(s.ruler?.scars ?? []), ...(s.ruler?.virtues ?? [])];
  const easy = (d.easyFor ?? []).some((x: string) => mine.includes(x)) ? 1 : 0;
  const hard = (d.hardFor ?? []).some((x: string) => mine.includes(x)) ? 1 : 0;
  return Math.max(1, d.settle - easy + hard);
}
function candidates(s: GameState, named = false): string[] {
  const c = court(s);
  // "private": registered by another module and offered only by name (thread 55's oracle), never at random by a guest
  return BL.sayings.filter((x: any) => named || !x.private).map((x: any) => x.id).filter((id: string) => !c.sayings.some((h) => h.id === id) && !c.offered.some((o) => o.id === id) && !c.offeredEver.includes(id));
}
export function offerSaying(s: GameState, id: string | undefined, from: string) {
  if (!beliefsOn(s)) return;
  const c = court(s);
  const pickId = id && candidates(s, true).includes(id) ? id : id ? undefined : candidates(s).length ? pick(s, candidates(s)) : undefined;
  if (!pickId) return;
  const d = sayingDef(pickId);
  c.offered.push({ id: pickId, until: s.season + BL.offerLasts, from });
  c.offeredEver.push(pickId);
  count(s, "sayingsOffered");
  event(s, PLAYER, `A saying stays with you, from ${from}: "${d.quote}" (${d.source}). You could live by it.`, "you may take it into one of your three beliefs (Court), for a few seasons");
}
export function takeCheck(s: GameState, id?: string): string | null {
  if (!beliefsOn(s)) return "needs the switch \"Beliefs\"";
  const c = court(s);
  if (!c.offered.length) return "no saying has stayed with you lately";
  if (id && !c.offered.some((o) => o.id === id)) return "choose a saying";
  if (slotsFree(s) <= 0) return "your three beliefs are full: let one go first";
  return null;
}
export function takeSaying(s: GameState, id: string, forcedWhy?: string) {
  const c = court(s);
  const d = sayingDef(id);
  c.offered = c.offered.filter((o) => o.id !== id);
  c.sayings.push({ id, since: s.season, settled: false });
  count(s, "sayingsTaken");
  event(s, PLAYER, `${forcedWhy ? "It takes hold of you whether you will or no" : "You take a saying to heart"}: ${d.name}. While it settles, ${d.problem}.`, forcedWhy ?? `"${d.quote}" (${d.source})`);
  // The costs paid at once.
  if (id === "prizes") mood(s, "guard", -1, "your officers will do your dirty work, and know it");
  if (id === "menOfSense") for (const p of Object.values(s.people)) if (!p.player && p.status === "free" && p.opinion >= 1) opinion(s, p.id, -1, "you trust no man of sense now", false);
  if (id === "purge") goodwill(s, -1, "the city hears you mean to leave no one of worth");
  if (id === "friendSaying") strain(s, 1, "you let a friend come to you unsearched");
  if (id === "mightIsRight") mood(s, "citizens", -1, "they hear you call justice the advantage of the stronger");
  if (id === "strongerHaveMore" ) mood(s, "rich", -1, "they hear you mean the stronger to have more, and know who is stronger");
  if (id === "equality") mood(s, "guard", -1, "the guard hears that you think of the people");
  if (id === "bestCounsel") mood(s, "citizens", -1, "they hear you would give power to the best few");
  if (id === "oneBest") { const h = s.offices.assembly; if (h && h !== PLAYER && s.people[h]) opinion(s, h, -1, "you mean to rule alone", false); }
  if (id === "empireTyranny" || id === "knowThyself") strain(s, 1, id === "knowThyself" ? "you look at yourself, and do not like all you see" : "you say it to yourself: what you hold is a tyranny");
  if (id === "enrichFriends" || id === "goddesses") silver(s, -1, id === "goddesses" ? "the first rites for Demeter and Kore" : "gifts for your friends");
  tellBelief(s, id, "taken");
}
export const dropCheck = (s: GameState): string | null => (!beliefsOn(s) ? "needs the switch \"Beliefs\"" : court(s).sayings.length ? null : "you hold no beliefs");
export function dropSaying(s: GameState, id: string) {
  const c = court(s);
  const h = c.sayings.find((x) => x.id === id);
  if (!h) return;
  c.sayings = c.sayings.filter((x) => x !== h);
  if (id === "menOfSense") s.people[PLAYER].traits = s.people[PLAYER].traits.filter((t) => t !== "menOfSense");
  count(s, "sayingsDropped");
  event(s, PLAYER, `You let go of a belief: ${sayingDef(id).name}.`, "a man who changes his mind pays for it");
  strain(s, BL.dropStrain, "you gave up something you believed");
  tellBelief(s, id, "dropped");
}
function beliefsSeason(s: GameState) {
  const c = court(s);
  c.offered = c.offered.filter((o) => o.until > s.season || (log(s, { actor: PLAYER, text: `The saying fades from your mind: "${sayingDef(o.id).quote}".`, why: "you did not take it to heart", visible: true, kind: "change" }), false));
  for (const h of c.sayings) {
    const d = sayingDef(h.id);
    if (h.settled) continue;
    if (h.id === "mastery") silver(s, -1, "the philosopher's fee, while you learn to master pleasure");
    if (h.id === "archytas") silver(s, -1, "books and teachers, while you learn to command as Archytas did");
    if (s.season - h.since + 1 >= settleFor(s, d)) {
      h.settled = true;
      count(s, "sayingsSettled");
      if (d.actor) s.people[PLAYER].traits.push(h.id);
      event(s, PLAYER, `A belief has settled in you: ${d.name}. From now on ${d.solution}.`, `"${d.quote}" (${d.source})`);
      tellBelief(s, h.id, "settled");
    }
  }
  // A saying that fits the moment (data/court.json beliefs.contextChance).
  if (!c.offered.length && BL.contextChance && 1 + Math.floor(nextRandom(s) * BL.contextChance) === 1) {
    const fit = candidates(s).filter((id) => sayingDef(id).comes && comesNow(s, sayingDef(id).comes));
    if (fit.length) { const id = pick(s, fit); offerSaying(s, id, sayingDef(id).from ?? "someone at your table"); }
  }
  if (believes(s, "archytas")) { const won = (s.counters.battlesWon ?? 0) - c.wonSeen; if (won > 0) strain(s, -won, "you won in the field, as Archytas never lost"); }
  if (believes(s, "knowThyself") && s.slide) s.slide.seenTrue = s.season; // no rosy report fools you
  if (believes(s, "greatestState")) {
    const won = (s.counters.battlesWon ?? 0) - c.wonSeen, lost = (s.counters.battlesLost ?? 0) - c.lostSeen;
    if (won > 0) goodwill(s, won, "you saved Sicily from Carthage again (Isocrates, Nicocles 23)");
    if (lost > 0) goodwill(s, -2 * lost, "the saviour of Sicily was beaten");
  }
  c.wonSeen = s.counters.battlesWon ?? 0; c.lostSeen = s.counters.battlesLost ?? 0;
  if (s.season % 4 === 3) {
    if (believes(s, "greatestState") && s.island && !s.island.war) goodwill(s, -1, "a year of peace: the city asks what its saviour is for");
    if (believes(s, "menOfSense")) for (const p of Object.values(s.people)) if (!p.player && p.status === "free" && (p.traits.includes("shrewd") || p.traits.includes("ambitious")) && Object.values(s.offices).includes(p.id)) opinion(s, p.id, -1, "you watch him as you watch every able man", false);
    yearlyBeliefs(s);
  }
}
// Once a year (the same season as the others above): what the newer sayings do.
function yearlyBeliefs(s: GameState) {
  const n = officesHeld(s);
  if (believes(s, "strongerHaveMore")) {
    if (n) silver(s, n, `the stronger takes more: a silver for each office you hold (Callicles, Gorgias 483d)`);
    mood(s, "rich", -1, "you take more each year, as the stronger should");
  }
  if (believes(s, "equality")) mood(s, "citizens", 1, "you speak of equality, the loveliest name (Herodotus 3.80)");
  if (believes(s, "bestCounsel")) { mood(s, "rich", 1, "you give power to the best few"); mood(s, "citizens", -1, "you give power to the best few, and they are not the few"); }
  if (believes(s, "oneBest")) for (const [, h] of Object.entries(s.offices)) if (h && h !== PLAYER && s.people[h]?.status === "free") opinion(s, h, -1, "you share nothing with the men who serve you", false);
  if (believes(s, "sicilians") && s.island?.war) goodwill(s, 1, "a war of all Sicilians against Carthage (Hermocrates, Thucydides 4.64)");
  if (believes(s, "enrichFriends")) {
    const friends = Object.values(s.people).filter((p) => !p.player && p.status === "free" && p.opinion >= 1);
    if (s.silver >= 1) { silver(s, -1, "gifts to your friends (Simonides, Hiero 11.13)"); for (const p of friends) opinion(s, p.id, 1, "your gifts", false); }
    else for (const p of friends) opinion(s, p.id, -1, "you promised to enrich your friends, and the treasury is empty", false);
  }
  if (believes(s, "persuasion") && s.offices.assembly === PLAYER) goodwill(s, 1, "you hold the assembly with words (Gorgias)");
  if (believes(s, "archytas")) {
    if (s.offices.generalship === PLAYER && n < 5) goodwill(s, 1, "the city trusts its general, as Tarentum trusted Archytas");
    else if (n >= 5) goodwill(s, -1, "a philosopher general who holds everything is no philosopher");
  }
  if (believes(s, "knowThyself")) strain(s, -1, "you look clearly at what you have done");
  if (believes(s, "nothingInExcess")) {
    if (bondsOn(s) && (s.ruler?.adamant ?? 0) > 6) changeBond(s, "adamant", -1, "nothing in excess: your fear ebbs back");
    if (bondsOn(s) && (s.ruler?.goodwill ?? 0) > 6) changeBond(s, "goodwill", -1, "nothing in excess: the city's love ebbs back");
    strain(s, -1, "nothing in excess");
  }
  if (believes(s, "goddesses")) { grain(s, 1, "the goddesses keep the city (Demeter and Kore)"); silver(s, -1, "the rites of Demeter and Kore"); }
  if (believes(s, "noWayDown")) {
    if (n <= 3) { goodwill(s, 1, "you take less than you could, as Solon did"); strain(s, -1, "you rest easier holding less"); }
    else if (n >= 5) strain(s, 1, "a tyranny is a lovely place, but there is no way down from it (Solon)");
  }
}
// tyranny.ts: what your table and your beliefs change in an act's cost.
const HARSH_GOODWILL = new Set(["imprison", "exile", "seize"]);
HOOKS.courtAdjust = (s: GameState, action: string, args: Args, a: any) => {
  if (!courtOn(s)) return {};
  const out: { goodwill?: number; strain?: number; relief?: number; noStrain?: boolean } = {};
  const harsh = (a.adamant ?? 0) > 0;
  if (tableOn(s) && (action === "feast" || action === "hostDinner")) {
    if (lavish(s)) out.relief = holds(s, "nothingInExcess") ? (believes(s, "nothingInExcess") ? Math.min(1, lavishRelief(s)) : 0) : lavishRelief(s);
    else if (court(s).table === "plain" && action === "hostDinner") out.relief = -1;
  }
  if (believes(s, "prizes") && HARSH_GOODWILL.has(action) && a.goodwill < 0) {
    out.goodwill = -a.goodwill;
    const gen = s.offices.generalship;
    if (gen && gen !== PLAYER && s.people[gen]?.status === "free") {
      s.people[gen].infl += 1;
      event(s, gen, `${capital(s.people[gen].name)} is seen to do your harsh work, and grows in standing by it.`, "\"delegate to others the task of punishing\" (Xenophon, Hiero 9.3)");
      const k = court(s);
      k.dirtyWork = (k.dirtyWork ?? 0) + 1;
      if (k.dirtyWork === sayingDef("prizes").ambitionAfter && !s.people[gen].political) {
        s.people[gen].political = { type: "Climber", rank: 1, since: s.season, outSeasons: 0 };
        count(s, "prizesAmbition");
        event(s, gen, `${capital(s.people[gen].name)} has done your purges for you, and the city fears him now almost as much as you. He begins to think of your place.`, "the man who holds the whip learns that he could hold more (Plato, Republic 8.567: \"some of those who helped to establish ... his power\")");
      }
    }
  }
  if (holds(s, "justBlessed") && harsh) out.strain = (out.strain ?? 0) + 1;
  if (believes(s, "justBlessed") && (action === "pardon" || action === "grainHandout")) { out.relief = (out.relief ?? 0) + 1; out.goodwill = (out.goodwill ?? 0) + 1; }
  const t = args.target && s.people[args.target];
  if (believes(s, "mightIsRight") && harsh) out.noStrain = true;
  if (believes(s, "mightIsRight") && (action === "pardon" || action === "grainHandout")) { out.goodwill = (out.goodwill ?? 0) - (a.goodwill ?? 0); out.strain = (out.strain ?? 0) + 1; }
  if (believes(s, "equality") && harsh) { out.goodwill = (out.goodwill ?? 0) - 1; out.strain = (out.strain ?? 0) + 1; }
  if (believes(s, "purge") && harsh && t && t.rival) { out.noStrain = true; out.goodwill = (out.goodwill ?? 0) - 1; changeBond(s, "adamant", 1, "you leave no one of worth (Plato, Republic 8.567b)"); }
  return out;
};
// actions.ts: what your beliefs do after any act (the tyranny list covers only some acts).
export function courtAfterAct(s: GameState, action: string, args: Args) {
  if (!courtOn(s) || !beliefsOn(s)) return;
  const t = args.target && s.people[args.target];
  const harsh = ["imprison", "execute", "exile", "seize", "disarm", "forceFavor"].includes(action);
  if (believes(s, "bestCounsel") && action === "grantOffice" && t && t.faction === "rich") { strain(s, -1, "you gave power to one of the best"); mood(s, "rich", 1, `you gave an office to ${t.name}, one of the best`); }
  if (believes(s, "empireTyranny") && action === "grantOffice") strain(s, 2, "you let something go, and to let it go is unsafe (Thucydides 2.63)");
  if (believes(s, "empireTyranny") && (action === "offerPeace" || action === "acceptPeace")) strain(s, 1, "peace feels like letting go");
  if (believes(s, "sicilians") && (action === "assault" || action === "ravage")) strain(s, 2, "you turned on Sicilians, who go by the same name as you");
  if (believes(s, "enrichFriends") && ["grantOffice", "bribe", "lend"].includes(action)) strain(s, -1, "you enriched a friend");
  if (believes(s, "persuasion") && harsh) mood(s, "citizens", -1, "you were to rule by words, and used force");
}
HOOKS.courtNoSlip = (s: GameState) => believes(s, "mastery");
HOOKS.courtVirtue = (s: GameState) => {
  if (!believes(s, "friendSaying") || court(s).friendUsed) return undefined;
  court(s).friendUsed = true;
  return "thirdFriend";
};

// ---------- Wise guests ----------
function eligible(s: GameState) {
  const c = court(s);
  return G.list.filter((g: any) => !c.guestsSeen.includes(g.id) && (!g.from || s.season >= seasonIndex(g.from)) && (!g.until || s.season <= seasonIndex(g.until)));
}
function guestsSeason(s: GameState) {
  const c = court(s);
  const g = c.guest;
  if (g) {
    const d = guestDef(g.id);
    if (s.season >= g.until) { guestLeaves(s, `${capital(d.name)} sails home with your gifts, after ${g.until - g.since} seasons at your court.`, "his stay was over"); return; }
    event(s, PLAYER, d.speaks[g.spoke % d.speaks.length], `${d.name} is at your court`);
    g.spoke += 1;
    if (d.voice === "frank" && s.slide) s.slide.seenTrue = s.season; // he tells you how the city really is
    if (d.voice === "pleasure") { if (s.silver > 0) silver(s, -1, `${d.name} asks for money, and gets it`); easeStrain(s, 1, `${d.name}'s company`); }
    return;
  }
  if (s.season % 4 !== 2) return; // guests come with the sailing season
  if (c.lastGuest !== undefined && s.season - c.lastGuest < G.gapSeasons) return;
  const list = eligible(s);
  if (!list.length || 1 + Math.floor(nextRandom(s) * G.chance) !== 1) return;
  // Plato comes when his time comes; otherwise any who fit.
  const d = list.find((x: any) => x.id === "plato") ?? pick(s, list);
  c.guest = { id: d.id, since: s.season, until: s.season + G.stay, spoke: 0 };
  c.guestsSeen.push(d.id);
  count(s, "guests");
  event(s, PLAYER, d.arrives, `${d.source}`);
  if (d.voice === "frank") strain(s, 1, `${d.name} says what no one else at your table will`);
  offerSaying(s, d.saying, d.name);
}
function guestLeaves(s: GameState, text: string, why: string) {
  const c = court(s);
  if (!c.guest) return;
  c.lastGuest = s.season;
  c.guest = undefined;
  event(s, PLAYER, text, why);
}
export const sendCheck = (s: GameState): string | null => (!guestsOn(s) ? "needs the switch \"Wise guests\"" : court(s).guest ? null : "no wise man is at your court");
export function sendGuest(s: GameState, how: string) {
  const c = court(s);
  const d = guestDef(c.guest!.id);
  count(s, `guestSent_${how}`);
  if (how === "gifts") {
    silver(s, -1, `gifts for ${d.name}`);
    goodwill(s, 1, `${d.name} speaks well of you abroad`);
    guestLeaves(s, `You send ${d.name} home with gifts.`, "your choice");
    return;
  }
  c.guestsHarmed.push(d.id);
  if (bondsOn(s)) changeBond(s, "adamant", 1, how === "quarries" ? `you sent ${d.name} to the quarries` : `you had ${d.name} sold as a slave`);
  if (s.ruler) (s.ruler.ledger ??= []).push({ season: s.season, text: how === "quarries" ? `he has sent ${d.name} to the quarries for speaking freely` : `he has sold ${d.name}, his guest, into slavery` });
  if (how === "quarries") {
    mood(s, "citizens", -1, "a guest sent to the quarries for speaking his mind");
    guestLeaves(s, `${capital(d.name)} is taken from your table to the stone quarries.`, "\"ordered his servants to take him off to the quarries at once\" (Diodorus 15.6, the game's rendering)");
  } else {
    goodwill(s, -1, "a guest sold into slavery");
    guestLeaves(s, `${capital(d.name)} boards a ship for home. At the next port the captain sells him in the slave market.`, "Dionysius asked Pollis \"at all events to sell him into slavery\" (Plutarch, Dion 5)");
  }
  if (d.voice === "friend") event(s, "world", "Word reaches Tarentum of what you did to a Pythagorean. Archytas' city will remember.", "Archytas' \"letter saved Plato\" (Diogenes Laertius 8.79)");
}

// ---------- The freedmen ----------
const freedGroup = (s: GameState) => groups(s).some((g) => g.state === "freed");
export const freedWord = (s: GameState): FreedWord | undefined => (freedmenOn(s) ? court(s).freed : undefined);
function setFreed(s: GameState, w: FreedWord, why: string) {
  const c = court(s);
  if (c.freed === w) return;
  if (c.freed === "bound" && w !== "betrayed") return;
  c.freed = w;
  if (w === "betrayed") c.betrayedSince = s.season;
  count(s, `freed_${w}`);
  event(s, "world", `The freed men are ${F.words[w]}.`, why);
}
// conquest.ts: the slaves set free, or sent back.
HOOKS.freedSet = (s: GameState, what: "freed" | "sent") => {
  if (!freedmenOn(s)) return;
  if (what === "freed") setFreed(s, "grateful", "\"since these are those whom he can most trust\" (Plato, Republic 8.567e)");
  else setFreed(s, "betrayed", "they were handed back to their masters (Diodorus 14.96.3)");
};
// conquest.ts chargeList, and the reckoning's ledger: what the enemies say.
HOOKS.courtCharges = (s: GameState): string[] => (freedmenOn(s) && court(s).households.length ? ["you gave the wives of the banished in marriage to slaves"] : []);
function freedSeason(s: GameState) {
  const c = court(s);
  if (!c.freed && freedGroup(s)) c.freed = "grateful";
  if (!c.freed) return;
  if (c.freed === "betrayed") { if (s.season - (c.betrayedSince ?? s.season) >= F.betrayedSeasons) { c.freed = undefined; event(s, "world", "The freed men you sent back have stopped talking of it.", "time"); } return; }
  if (!freedGroup(s)) { c.freed = undefined; return; }
  const hard = s.guard.arrearsSeasons > 0 || s.grain <= 1;
  if (c.freed === "grateful" && hard) setFreed(s, "uneasy", s.grain <= 1 ? "they are hungry, and remember who fed them before" : "their pay is late");
  else if (c.freed === "uneasy" && !hard) setFreed(s, "grateful", "they are paid and fed again");
  if (s.season % 4 === 3 && (c.freed === "grateful" || c.freed === "bound")) mood(s, "rich", F.richYearly, "\"the acropolis, which is guarded by the weapons of slaves\" (Theodorus, Diodorus 14.65.3)");
}

// ---------- Defense and plots ----------
export function courtDefense(s: GameState): Mod[] {
  if (!courtOn(s)) return [];
  const out: Mod[] = [];
  if (tableOn(s) && court(s).table === "plain") out.push({ label: "a sober ruler, hard to catch off guard", value: T.plainDefense });
  if (believes(s, "menOfSense")) out.push({ label: "you trust no man of sense", value: 2 });
  if (believes(s, "equality")) out.push({ label: "you keep a smaller watch, for equality's sake", value: -1 });
  if (believes(s, "oneBest") && s.offices.generalship === PLAYER && s.offices.treasury === PLAYER) out.push({ label: "the one best man holds the sword and the purse", value: 2 });
  if (believes(s, "empireTyranny") && s.offices.citadel === PLAYER) out.push({ label: "what you hold is a tyranny, and you hold it hard", value: 2 });
  const w = freedWord(s);
  if (w === "grateful" || w === "bound") out.push({ label: "the freed men, who have no one but you", value: F.defense });
  return out;
}
export function courtPlotParts(s: GameState, _pl: Plot): Mod[] {
  if (!courtOn(s)) return [];
  const out: Mod[] = [];
  if (tableOn(s) && tableDef(court(s).table).shown) out.push({ label: "contempt for a ruler who feasts for all to see", value: T.shownContempt });
  if (freedWord(s) === "betrayed") out.push({ label: "the freed men you sent back", value: F.betrayedPlot });
  if (believes(s, "justBlessed") && (s.ruler?.adamant ?? 0) <= 4) out.push({ label: "men find it hard to strike a just ruler", value: -1 });
  if (believes(s, "goddesses")) out.push({ label: "men fear an oath sworn by Demeter and Kore", value: -1 });
  return out;
}
HOOKS.courtDefense = courtDefense;
HOOKS.courtPlotParts = courtPlotParts;

// ---------- Events (data/court.json "events") ----------
HOOKS.courtCond = (s: GameState, c: any): boolean => {
  if (!courtOn(s)) return false;
  const k = court(s);
  if (c.table && !(tableOn(s) && c.table.includes(k.table))) return false;
  if (c.guest && !(guestHere(s) && (c.guest === "any" || k.guest!.id === c.guest))) return false;
  if (c.guestVoice && !(guestHere(s) && c.guestVoice.includes(guestDef(k.guest!.id).voice))) return false;
  if (c.freed && !(freedWord(s) && c.freed.includes(freedWord(s)))) return false;
  if (c.canOffer && !(beliefsOn(s) && !k.offered.length && candidates(s).length && slotsFree(s) > 0)) return false;
  return true;
};
HOOKS.courtEffect = (s: GameState, roles: Record<string, string>, e: any, why: string): boolean => {
  if (e.court === undefined) return false;
  if (!courtOn(s)) return true;
  const k = court(s);
  switch (e.court) {
    case "strain": strain(s, e.by, why); break;
    case "goodwill": goodwill(s, e.by, why); break;
    case "adamant": if (bondsOn(s)) changeBond(s, "adamant", e.by, why); break;
    case "table": if (tableOn(s)) setTable(s, e.to, why); break;
    case "guestLeaves": if (k.guest) { k.guestsHarmed.push(k.guest.id); guestLeaves(s, `${capital(guestDef(k.guest.id).name)} leaves your court.`, why); } break;
    case "offerSaying": offerSaying(s, undefined, "a guest at your table"); break;
    case "freedGrateful": if (k.freed === "uneasy") setFreed(s, "grateful", why); break;
    case "sendBack": sendBack(s); break;
    case "households": {
      const p = roles[e.who] ?? e.who;
      if (p && s.people[p]) {
        k.households.push(p);
        grudge(s, p, "you gave his household to freed slaves");
        if (s.ruler) (s.ruler.ledger ??= []).push({ season: s.season, text: "he has given the wives of the banished in marriage to slaves" });
      }
      setFreed(s, "bound", why);
      count(s, "households");
      break;
    }
  }
  return true;
};
HOOKS.courtDescribe = (s: GameState, e: any): string | undefined => {
  if (e.court === undefined) return undefined;
  const sgn = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  switch (e.court) {
    case "strain": return strainOn(s) ? `Strain ${sgn(e.by)}` : undefined;
    case "goodwill": return bondsOn(s) ? `Goodwill ${sgn(e.by)}` : `The citizens: mood ${sgn(e.by > 0 ? 1 : -1)}`;
    case "adamant": return bondsOn(s) ? `Rule by fear ${sgn(e.by)}` : undefined;
    case "table": return `Your table becomes ${tableDef(e.to)?.short}`;
    case "guestLeaves": return "Your guest leaves";
    case "offerSaying": return beliefsOn(s) ? "A saying you could live by" : undefined;
    case "freedGrateful": return "The freed men are grateful";
    case "sendBack": return "The freed men go back to their masters";
    case "households": return "The freed men are bound to you for good; the banished man holds a grudge";
  }
  return undefined;
};

// ---------- Traits, scars and beliefs in events (CK3-style options) ----------
// A choice or event marked "you": [...] opens only to a ruler who has one of them. Beliefs come first (Jacob,
// 2026-12-19: "Beliefs are more important than traits"), then scars and virtues, then inborn traits. Returns the name
// shown in front of the choice, or undefined.
HOOKS.youHave = (s: GameState, ids: string[]): string | undefined => {
  if (!on(s, "yourNature")) return undefined; // a rule change, so behind its own switch: the default game is unchanged
  for (const id of ids) if (believes(s, id)) return sayingDef(id).name;
  for (const id of ids) if (s.ruler && (s.ruler.scars.includes(id) || s.ruler.virtues.includes(id))) return (TYRANNY.scars.find((x: any) => x.id === id) ?? TYRANNY.virtues.find((x: any) => x.id === id))?.name;
  const me = s.people[PLAYER];
  for (const id of ids) if (me?.traits.includes(id)) return traitById(id)?.name ?? id;
  return undefined;
};

// ---------- The season's end ----------
export function courtSeasonEnd(s: GameState) {
  if (!courtOn(s)) return;
  if (tableOn(s)) tableSeason(s);
  if (s.over) return;
  if (beliefsOn(s)) beliefsSeason(s);
  if (guestsOn(s)) guestsSeason(s);
  if (freedmenOn(s)) freedSeason(s);
}

// ---------- The reckoning's last lines ----------
HOOKS.courtSlides = (s: GameState): string[] => {
  if (!courtOn(s) || !s.court) return [];
  const c = s.court;
  const out: string[] = [];
  if (tableOn(s)) out.push(c.table === "plain" ? "His table: plain to the end, as Cicero says the elder Dionysius kept it." : lavish(s) ? `His table: Syracusan, with ${c.flatterers.length ? "flatterers at every couch" : "dishes twice a day"}.` : "His table: open to soldiers and citizens.");
  if (beliefsOn(s) && c.sayings.length) out.push(`What he lived by: ${c.sayings.map((h) => `"${sayingDef(h.id).name}"`).join(", ")}.`);
  for (const id of c.guestsHarmed) out.push(`${capital(guestDef(id).name)}: the guest he ${s.counters.guestSent_sell ? "sold" : "harmed"}, and the story told of it ever after.`);
  const w = c.freed;
  if (freedmenOn(s) && w) out.push(w === "betrayed" ? "The freed men: handed back to their masters." : `The freed men: ${w === "bound" ? "bound to him by the houses of the banished; when he fell, they fell" : "free, and his"}.`);
  return out;
};

// ---------- The actions, in the shape actions.ts uses ----------
export const COURT_IMPL = {
  setTable: {
    second: () => T.options.map((o: any) => ({ value: o.id, label: `${o.name} (${o.cost ? `${o.cost} silver a season` : "costs nothing"}): ${o.says}` })),
    secondLabel: "Your table",
    check: (s: GameState, a: Args) => tableCheck(s, a.second),
    run: (s: GameState, a: Args) => setTable(s, a.second!),
  },
  takeSaying: {
    target: (s: GameState) => (beliefsOn(s) ? court(s).offered.map((o) => ({ value: o.id, label: `${sayingDef(o.id).name}: "${sayingDef(o.id).quote}"` })) : []),
    check: (s: GameState, a: Args) => takeCheck(s, a.target),
    notes: (s: GameState, a: Args) => { const d = a.target && sayingDef(a.target); return d ? [`While it settles (${settleFor(s, d)} seasons${settleFor(s, d) !== d.settle ? ", by your nature" : ""}): ${d.problem}.`, `Once settled: ${d.solution}.`, `${d.source}.`] : []; },
    run: (s: GameState, a: Args) => takeSaying(s, a.target!),
  },
  dropSaying: {
    target: (s: GameState) => (beliefsOn(s) ? court(s).sayings.map((h) => ({ value: h.id, label: sayingDef(h.id).name })) : []),
    check: (s: GameState) => dropCheck(s),
    run: (s: GameState, a: Args) => dropSaying(s, a.target!),
  },
  sendGuest: {
    second: () => G.sends.map((o: any) => ({ value: o.id, label: `${o.label}: ${o.note}` })),
    secondLabel: "How",
    check: (s: GameState, a: Args) => sendCheck(s) ?? (a.second === "gifts" && s.silver < 1 ? "you need 1 silver for gifts" : null),
    run: (s: GameState, a: Args) => sendGuest(s, a.second!),
  },
};
export const lavishRunOf = (s: GameState) => (s.court ? s.court.lavishRun : 0);

// ---------- What the headless bots do (scripts/sim.ts) ----------
// Take any saying offered while a slot is free; reach for the rich table when strain runs high and silver allows,
// and go back to plain when silver runs short. Crude on purpose: it is there so batch runs touch the rules.
export function botCourtChoices(s: GameState): { a: string; args: Args }[] {
  const out: { a: string; args: Args }[] = [];
  if (beliefsOn(s) && court(s).offered.length && slotsFree(s) > 0) out.push({ a: "takeSaying", args: { target: court(s).offered[0].id } });
  if (tableOn(s)) {
    const st = s.ruler ? Object.values(s.ruler.strain).reduce((a, b) => a + b, 0) : 0;
    if (court(s).table === "plain" && st >= 5 && s.silver >= 6) out.push({ a: "setTable", args: { second: "hidden" } });
    else if (lavish(s) && (s.silver < 3 || court(s).lavishRun > T.lavishSeasonReliefUntil + 2)) out.push({ a: "setTable", args: { second: "plain" } });
  }
  return out;
}

// ---------- For other modules: the beliefs API (thread 55's oracle plugs in here) ----------
// registerSayings: add sayings from another data file at load time. Each needs id, kind, name, quote, source, settle,
//   problem, solution (and card if kind is history); "icon" names an art library id; "actor" makes it a trait on rolls.
//   A saying with no rule of its own here is just held and settled: the module that registered it reads
//   holdsBelief / settledBelief and applies its own effects.
// offerBelief: put a saying before the player for a few seasons (they take it or not).
// forceBelief: put it straight into a free slot, for a ruler whose nature leaves him no choice; false if no slot is free
//   or the switch is off (then offer it instead).
// onBelief: be told when a saying is taken, settles or is dropped.
type BeliefListener = (s: GameState, id: string, what: "taken" | "settled" | "dropped") => void;
const LISTENERS: BeliefListener[] = [];
export function registerSayings(defs: any[]) { for (const d of defs) if (!BL.sayings.some((x: any) => x.id === d.id)) BL.sayings.push(d); }
export function onBelief(fn: BeliefListener) { LISTENERS.push(fn); }
export const tellBelief = (s: GameState, id: string, what: "taken" | "settled" | "dropped") => { for (const f of LISTENERS) f(s, id, what); };
export const offerBelief = (s: GameState, id: string, from: string) => offerSaying(s, id, from);
export const holdsBelief = (s: GameState, id: string) => holds(s, id);
export const settledBelief = (s: GameState, id: string) => believes(s, id);
export function forceBelief(s: GameState, id: string, why: string): boolean {
  if (!beliefsOn(s) || !sayingDef(id) || holds(s, id) || slotsFree(s) <= 0) return false;
  const c = court(s);
  c.offered = c.offered.filter((o) => o.id !== id);
  if (!c.offeredEver.includes(id)) c.offeredEver.push(id);
  takeSaying(s, id, why);
  return true;
}
