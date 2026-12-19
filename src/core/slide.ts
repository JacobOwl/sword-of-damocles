// The cost of tyranny, builds 3 and 4 (thread 52, docs/council/2026-12-18-cost-of-tyranny.md, Parts 4 to 6).
// "tyrantsBook": the harsh tools become measures you sign, one a season at most, each opened by a crisis and each a
//   little more than the last (Frostpunk's Book of Laws, from Aristotle's list). A signed measure never comes off.
//   Seize and disarm need their measure first. Every three measures hand the opposition a supporter (Root's outrage).
// "cityLife": one word for how Syracuse lives, from parts you can see, and a State of the City roll each season
//   (Republic of Rome: three dice, plus goodwill, minus unrest).
// "rosyReports": once your rule by fear is hard or four measures stand, the city's word is shown as your officials
//   report it (a step better), until you go among the people; the common citizens stop bringing requests when the city
//   is Silent; and warnings short of Named come vaguer (Aristotle 1314a; Theodorus, Diodorus 14.65.4).
// "reckoning": once, when the city is Silent or Broken and Carthage is at war with you, Theodorus speaks, and his
//   charges are your own record (Diodorus 14.65 to 14.70); at the end, two historians write up your reign.
import measuresJson from "../../data/measures.json" with { type: "json" };
import { on } from "./switches.ts";
import { HOOKS } from "./hooks.ts";
import { PLAYER, capital } from "./state.ts";
import { event, log, mood, silver, guardSet, powerChange } from "./ops.ts";
import { d6, pick } from "./rng.ts";
import { addStrain, ruler, strainOn, bondsOn } from "./tyranny.ts";
import type { Args, FactionId, GameState, Mod, Plot } from "./types.ts";

export const MEASURES = measuresJson as any;
const L = MEASURES.life;
const RO = MEASURES.rosy;
export const bookOn = (s: GameState) => on(s, "tyrantsBook");
export const lifeOn = (s: GameState) => on(s, "cityLife");
export const rosyOn = (s: GameState) => on(s, "rosyReports");
export const reckoningOn = (s: GameState) => on(s, "reckoning");
export const slideOn = (s: GameState) => bookOn(s) || lifeOn(s) || reckoningOn(s);

export interface SlideState {
  signed: { id: string; season: number }[];
  lastSigned?: number;
  life: number; // the true word, 0 Broken to 4 Thriving
  seenTrue?: number; // the last season you went among the people
  theodorus?: number; // the season he spoke
  rolls: Record<string, number>;
}
export function slide(s: GameState): SlideState {
  if (!s.slide) s.slide = { signed: [], life: L.base, rolls: {} };
  return s.slide;
}
export const measureDef = (id: string) => MEASURES.measures.find((m: any) => m.id === id);
export const signed = (s: GameState, id: string) => !!s.slide?.signed.some((x) => x.id === id);
const signedDefs = (s: GameState) => (s.slide?.signed ?? []).map((x) => measureDef(x.id));

// ---------- The book ----------
function crisis(s: GameState, kind: string): boolean {
  switch (kind) {
    case "plotRumored": return s.plots.some((p) => p.stage >= 2) || (s.counters.strikes ?? 0) > 0;
    case "plotStruck": return (s.counters.strikes ?? 0) > 0;
    case "silverShort": return s.silver < s.guard.upkeep + 1;
    case "guardShort": return s.guard.strength <= 3 || s.guard.arrearsSeasons > 0;
    case "citizensAngry": return s.factions.citizens.mood <= 1;
    case "rebellious": return Object.values(s.factions).some((f) => f.mood === 0);
  }
  return false;
}
// Each measure, and whether you may sign it now: its crisis has come, and you have signed enough before it
// (each is a little more than the last: Frostpunk's tree, read as how many measures stand).
export function measureStates(s: GameState): { def: any; open: boolean; why: string }[] {
  const n = slide(s).signed.length;
  return MEASURES.measures.filter((m: any) => !signed(s, m.id)).map((def: any) => {
    if (n < def.after) return { def, open: false, why: `needs ${def.after} ${def.after === 1 ? "measure" : "measures"} signed before it` };
    if (def.needsCitadel && !s.citadelBuilt) return { def, open: false, why: "needs the citadel" };
    return crisis(s, def.opens) ? { def, open: true, why: def.opensSays } : { def, open: false, why: `opens when ${def.opensSays}` };
  });
}
export function nextMeasure(s: GameState): { def: any; open: boolean; why: string } | null {
  const all = measureStates(s);
  return all.find((m) => m.open) ?? all.find((m) => m.def.after <= slide(s).signed.length) ?? all[0] ?? null;
}
export function canSign(s: GameState, id?: string): string | null {
  if (!bookOn(s)) return "needs the tyrant's book";
  if (slide(s).lastSigned === s.season) return "one great decision a season";
  const all = measureStates(s);
  if (!all.length) return "every measure is signed";
  const m = id ? all.find((x) => x.def.id === id) : all.find((x) => x.open);
  if (!m) return id ? "choose a measure" : "no measure is open: each needs its crisis";
  return m.open ? null : `${m.def.name}: ${m.why}`;
}
export function signMeasure(s: GameState, id?: string) {
  const st = slide(s);
  const def = (id ? measureDef(id) : measureStates(s).find((m) => m.open)!.def);
  st.signed.push({ id: def.id, season: s.season });
  st.lastSigned = s.season;
  s.counters.measures = (s.counters.measures ?? 0) + 1;
  event(s, PLAYER, `You sign a measure: ${def.name}. ${def.cost}`, `the city was in crisis: ${def.opensSays}`);
  const e = def.effects;
  for (const [f, v] of Object.entries(e.moods ?? {})) mood(s, f as FactionId, v as number, def.name.toLowerCase());
  if (e.guardStrength) guardSet(s, "strength", e.guardStrength, def.name.toLowerCase());
  if (def.id === "takeArms" && !s.factions.citizens.disarmed) { s.factions.citizens.disarmed = true; powerChange(s, "citizens", -2, "their arms were taken"); }
  if (bondsOn(s)) {
    const r = ruler(s);
    if (r.turned === undefined) { r.adamant = Math.min(10, r.adamant + 1); log(s, { actor: PLAYER, text: `Your rule by fear grows with it (${r.adamant} of 10).`, why: def.name.toLowerCase(), visible: true, kind: "change" }); }
    else { r.goodwill = Math.max(0, r.goodwill - 2); log(s, { actor: PLAYER, text: `You broke your vow to rule gently: goodwill ${r.goodwill} of 10.`, why: def.name.toLowerCase(), visible: true, kind: "change" }); }
  }
  (ruler(s).ledger ??= []).push({ season: s.season, text: def.charge });
  if (st.signed.length % MEASURES.outrage.per === 0) event(s, "world", "Your measures anger the city. The opposition gains a supporter in every street.", "Root's outrage: each three measures make resisting harder and more common");
}
// What the book adds to your defense, and to every plot.
export function bookDefense(s: GameState): Mod[] {
  if (!bookOn(s)) return [];
  const v = signedDefs(s).reduce((a, m) => a + (m.effects.defense ?? 0), 0);
  return v ? [{ label: "your measures", value: v }] : [];
}
export function bookPlotParts(s: GameState, _pl: Plot): Mod[] {
  if (!bookOn(s)) return [];
  const out: Mod[] = [];
  const v = signedDefs(s).reduce((a, m) => a + (m.effects.plots ?? 0), 0);
  if (v) out.push({ label: "informers and the ban on gatherings", value: v });
  const o = Math.floor(slide(s).signed.length / MEASURES.outrage.per);
  if (o) out.push({ label: MEASURES.outrage.label, value: o });
  return out;
}
export function bookBlock(s: GameState, action: string): string | null {
  if (!bookOn(s)) return null;
  for (const m of MEASURES.measures) if (m.effects.unlocks?.includes(action) && !signed(s, m.id)) return `first sign the measure: ${m.name}`;
  return null;
}
export function slideAfterAct(s: GameState, action: string, _args: Args) {
  if (bookOn(s) && action === "seize" && strainOn(s)) addStrain(s, 1, "you took a condemned man's property");
  if (rosyOn(s) && ["feast", "hostDinner", "grainHandout", "petition"].includes(action)) slide(s).seenTrue = s.season; // you went among the people
}

// ---------- How the city lives ----------
export function lifeParts(s: GameState): Mod[] {
  const parts: Mod[] = [{ label: "base", value: L.base }];
  const r = s.ruler;
  if (bondsOn(s) && r && r.goodwill >= 6) parts.push({ label: "the city's goodwill", value: 1 });
  if (bondsOn(s) && r && r.adamant >= 8) parts.push({ label: "your iron rule", value: -1 });
  if (s.grain < 3) parts.push({ label: "hunger", value: -1 });
  const siege = s.island?.armies.some((a) => a.side === "carthage" && a.siege === "syracuse") || (s.flags.besieged !== undefined && s.season - s.flags.besieged < 2);
  if (siege) parts.push({ label: "Carthage at the walls", value: -1 });
  const m = s.slide?.signed.length ?? 0;
  if (bookOn(s) && m >= 2) parts.push({ label: `${m} measures signed`, value: -Math.floor(m / 2) });
  if (s.factions.citizens.disarmed) parts.push({ label: "the citizens disarmed", value: -1 });
  return parts;
}
export function lifeNow(s: GameState): number {
  const v = lifeParts(s).reduce((a, p) => a + p.value, 0);
  return Math.max(0, Math.min(4, v));
}
export const lifeWord = (n: number) => L.words[Math.max(0, Math.min(4, n))] as string;
// What you are told. Rosy reports lift the word by a step, unless you went among the people this season or last.
export function rosyActive(s: GameState): boolean {
  if (!rosyOn(s)) return false;
  const m = s.slide?.signed.length ?? 0;
  const early = HOOKS.flatterers?.(s) ? 1 : 0; // switch "yourTable": a flatterer at your table, a step earlier
  return (s.ruler?.adamant ?? 0) >= RO.adamantAt - early || m >= RO.measuresAt - early;
}
export function lifeReported(s: GameState): { word: string; true: boolean } {
  const n = lifeNow(s);
  if (!rosyActive(s) || (s.slide?.seenTrue !== undefined && s.season - s.slide.seenTrue <= 1)) return { word: lifeWord(n), true: true };
  return { word: lifeWord(Math.min(4, n + RO.lift)), true: false };
}

function stateOfCity(s: GameState) {
  const st = slide(s);
  const before = st.life;
  st.life = lifeNow(s);
  if (st.life !== before) log(s, { actor: "world", text: `How the city lives: ${lifeWord(st.life)}.`, why: lifeParts(s).map((p) => `${p.value >= 0 ? "+" : ""}${p.value} ${p.label}`).join(", "), visible: !rosyActive(s), kind: "change" });
  const unrest = 3 - st.life; // Thriving gives −1: the city is glad
  const gw = bondsOn(s) && s.ruler ? Math.floor(s.ruler.goodwill / 3) : 1;
  const dice = [d6(s), d6(s), d6(s)];
  const total = dice[0] + dice[1] + dice[2] + gw - unrest;
  let result = L.rollTable.find((x: any) => total <= x.upTo).result as string;
  const banned = bookOn(s) && signedDefs(s).some((m) => m.effects.noFestival);
  if (result === "festival" && banned) result = "banned";
  st.rolls[result] = (st.rolls[result] ?? 0) + 1;
  s.counters[`city_${result}`] = (s.counters[`city_${result}`] ?? 0) + 1;
  const text = result === "banned" ? L.festivalBanned : L[result];
  const roll = `rolled ${dice.join(" + ")} +${gw} goodwill ${unrest >= 0 ? "−" : "+"}${Math.abs(unrest)} unrest = ${total}`;
  log(s, { actor: "world", text: `The State of the City: ${text}`, why: roll, visible: true, kind: "event" });
  if (result === "riot") { mood(s, "citizens", -1, "the riot and its clearing"); silver(s, -1, "shops looted in the riot"); }
  if (result === "flight") powerChange(s, "citizens", -1, "a family fled the city");
  if (result === "festival") mood(s, "citizens", 1, "the festival");
}

// ---------- Rosy reports: the citizens stop asking ----------
export function rosySeasonBegin(s: GameState) {
  if (!rosyActive(s) || lifeNow(s) > 1) return;
  const gone = s.requests.filter((r) => r.season === s.season && s.people[r.from]?.faction === "citizens");
  if (!gone.length) return;
  s.requests = s.requests.filter((r) => !gone.includes(r));
  log(s, { actor: "world", text: RO.noPetitions, why: "even in speech they no longer dare to raise their voices (Diodorus 14.65.4)", visible: true, kind: "event" });
}
// Warnings short of Named come vaguer under rosy reports.
export function rosyWarning(s: GameState, stage: number, text: string, whispers: string[]): string {
  if (!rosyActive(s) || stage >= 3) return text;
  return `${stage === 1 ? "Whispers" : "Rumors"}: ${pick(s, whispers)} Your informers say there is nothing to fear.`;
}

// ---------- The reckoning: Theodorus ----------
function theodorus(s: GameState) {
  const st = slide(s);
  if (!reckoningOn(s) || st.theodorus !== undefined) return;
  const atWar = !!s.island?.war || s.flags.invaded !== undefined;
  if (!atWar || lifeNow(s) > 1) return;
  if (bondsOn(s) && s.ruler?.title !== "tyrant") return; // his charges are a tyrant's
  const ledger = s.ruler?.ledger ?? [];
  if (ledger.length < 4) return;
  st.theodorus = s.season;
  s.counters.theodorus = 1;
  const R = MEASURES.reckoning;
  const charges = pickCharges(ledger).map((x) => `"${capital(x)}."`).join(" ");
  event(s, "world", `${R.opening} ${charges} ${R.closing}`, "the city is Silent and Carthage is at war with you (Diodorus 14.65 to 14.69)");
  if (s.guard.strength >= 3 && s.guard.arrearsSeasons === 0) { event(s, "guard", R.heldGuard, "your guard held (Diodorus 14.70.2)"); mood(s, "citizens", -1, "Theodorus was silenced"); }
  else { event(s, "citizens", R.fails, "your guard was too few"); mood(s, "citizens", -1, "Theodorus spoke for them"); powerChange(s, "citizens", 2, "men who were afraid began to talk to each other (Aristotle 1314a)"); }
  if (strainOn(s)) addStrain(s, 2, "you heard your reign read back to you");
}
// Up to four charges, the most varied: one of each kind, oldest first.
function pickCharges(ledger: { season: number; text: string }[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const l of ledger) { const k = l.text.split(" ").slice(0, 4).join(" "); if (seen.has(k)) continue; seen.add(k); out.push(l.text.replace(/\.$/, "")); if (out.length >= 4) break; }
  return out;
}

// The action, in the shape actions.ts uses.
export const SLIDE_IMPL = {
  signMeasure: {
    target: (s: GameState) => measureStates(s).filter((m) => m.open).map((m) => ({ value: m.def.id, label: m.def.name })),
    check: (s: GameState, a: Args) => canSign(s, a.target),
    notes: (s: GameState, a: Args) => { const m = measureStates(s).find((x) => x.def.id === a.target) ?? nextMeasure(s); return m ? [`${m.def.name}. ${m.def.cost}`, m.open ? `Open now: ${m.why}.` : `Not yet: ${m.why}.`] : []; },
    run: (s: GameState, a: Args) => signMeasure(s, a.target),
  },
};

export function slideSeasonEnd(s: GameState) {
  if (!slideOn(s)) return;
  if (bookOn(s)) { const inc = signedDefs(s).reduce((a, m) => a + (m.effects.income ?? 0), 0); if (inc) silver(s, inc, "the five-year tax"); }
  if (lifeOn(s)) stateOfCity(s);
  theodorus(s);
}

// ---------- The two historians, at the end ----------
export interface Reckoning { friend: string[]; enemy: string[]; slides: string[] }
export function reckoningOf(s: GameState): Reckoning | null {
  if (!reckoningOn(s) || !s.over) return null;
  const r = s.ruler;
  const st = s.slide;
  const friend: string[] = [], enemy: string[] = [], slides: string[] = [];
  const seasons = s.over.season - (s.startSeason ?? 0) + 1;
  const taken = s.counters.citiesTaken ?? s.counters.taken ?? 0;
  friend.push(`He held Syracuse ${seasons} seasons against Carthage and his enemies${s.counters.plotsFailed ? `, and lived through ${s.counters.plotsFailed} plots against his life` : ""}.`);
  if (taken) friend.push(`He brought ${taken} cities under Syracuse.`);
  if (r?.virtues.length) friend.push(`Those who knew him remember ${r.virtues.map((v) => v === "thirdFriend" ? "that he once asked to be a third friend to two men who would die for each other" : v === "sharesLabour" ? "that he worked beside the men on the walls" : "that he turned from the harsh road").join(", and ")}.`);
  if (r?.turned !== undefined) friend.push("In time of war he renounced the harsh road and ruled more gently.");
  const ledger = r?.ledger ?? [];
  if (ledger.length) enemy.push(`He did ${ledger.length} harsh things that the city remembers. Their charges, in their own words: ${pickCharges(ledger).join("; ")}.`);
  if (st?.signed.length) enemy.push(`He signed ${st.signed.length} measures against his own city, ending with: ${measureDef(st.signed.at(-1)!.id).name}.`);
  if (r?.scars.length) enemy.push(`By the end he was a man changed: ${r.scars.length} ${r.scars.length === 1 ? "scar" : "scars"} of his rule, and he ${r.scars.includes("ownPrisoner") ? "never left the Island" : r.scars.includes("trench") ? "slept behind a trench" : "trusted no one"}.`);
  if (!enemy.length) enemy.push("Even his enemies found little to charge him with.");
  if (s.house) {
    const hurt = Object.keys(s.house.hurt).map((id) => s.people[id]);
    for (const p of hurt) slides.push(`${capital(p.name)}: ${p.status === "dead" ? "died after the night the house was unguarded" : "hurt the night the house was unguarded; lived"}.`);
    if (s.house.tieBroken !== undefined) slides.push("Polyxenus: broke with him and fled.");
  }
  if (lifeOn(s)) slides.push(`The city, at the end: ${lifeWord(lifeNow(s))}.`);
  if (r) slides.push(`What Syracuse called him: ${r.title === "tyrant" ? "a tyrant" : r.title === "king" ? "a king" : "neither king nor tyrant"}.`);
  slides.push(...(HOOKS.courtSlides?.(s) ?? [])); // switches "yourTable", "beliefs", "wiseGuests", "freedmen"
  slides.push(MEASURES.archytas.line);
  return { friend, enemy, slides };
}
