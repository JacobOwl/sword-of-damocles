// Conquest and its aftermath (thread 54, docs/council/2026-12-18-conquest.md; passages in
// docs/research/conquest-aftermath.md). Words and numbers: data/conquest.json. Every rule is a switch, off by default:
// - "townFates": when your army takes a town you decide its fate on one card (Rome: Total War's occupy, enslave or
//   exterminate; Attila's raze): spare it, bring its people to Syracuse, sell them, ransom them, give the land to the
//   Sicels, settle your mercenaries there, and level it with the move or the sale. Each fate is a thing Dionysius did.
//   A town that opened its gates on your word and is then sold or razed is a broken promise (Diodorus 14.68.3).
//   The sold may come back and refound their town against you (14.78.4; Oath's exiles).
// - "newcomers": a town brought to Syracuse becomes a named group outside the walls (13.111.5). It gives men to the
//   levy and eats; a walkout clock (Blades in the Dark) runs until you settle it, and when it fills they leave for a
//   rival town, as the Geloans and Camarinaeans did (13.113.4). Settling: citizens free of tax (14.106.3) or lots
//   taken from the rich (14.7.4). Freeing the slaves mans ships (14.58.1); they can be sent back (14.96.3).
// - "payInLand": settle the guard in an emptied town in place of its pay (14.78.2 to 14.78.3).
// - "scarredMap": emptied and razed towns stay so; a sold or razed town's land grows less for years (EU4's
//   devastation); outrage by kind (Arcs); when enough Greek towns are emptied the island turns (Spirit Island).
// - "theodorusMirror": then Theodorus reads the charge in the assembly with your own list of towns (14.66 to 14.68).
// - "cityBread": while Carthage besieges Syracuse you choose each season who goes hungry (Spire's choice of where
//   the stress lands); "Offer terms" to a besieged town (the offer to Leontini, 14.15.4).
// - "citySeized": far away with the army while the rich hate you, the horsemen seize the city (405, 13.112 to
//   13.113), a season's warning first. You ride back, bargain or wait; then judge the rebels.
import { oracleRemind, oracleMark } from "./prophecy.ts";
import conquestJson from "../../data/conquest.json" with { type: "json" };
import { on } from "./switches.ts";
import { DATA } from "./data.ts";
import { HOOKS } from "./hooks.ts";
import { d6 } from "./rng.ts";
import { PLAYER, capital, nameOf, seasonName } from "./state.ts";
import { event, grain, log, mood, silver, guardSet, clock, powerChange, setStatus } from "./ops.ts";
import { NODES, city, lean, nodeName, setSide, yourArmy, path, takeCity } from "./island.ts";
import { warSack } from "./war.ts";
import { addScene, allScenes } from "./scenes.ts";
import type { Scene } from "./scenes.ts";
import type { GameState, Mod } from "./types.ts";

export const CONQUEST = conquestJson as any;
const K = CONQUEST.knobs;
export const fatesOn = (s: GameState) => on(s, "townFates") && !!s.island;
export const newcomersOn = (s: GameState) => on(s, "newcomers") && !!s.island;
export const landPayOn = (s: GameState) => on(s, "payInLand") && !!s.island;
export const scarsOn = (s: GameState) => on(s, "scarredMap") && !!s.island;
export const mirrorOn = (s: GameState) => on(s, "theodorusMirror") && !!s.island;
export const breadOn = (s: GameState) => on(s, "cityBread") && !!s.island;
export const seizeOn = (s: GameState) => on(s, "citySeized") && !!s.island;
const count = (s: GameState, k: string, by = 1) => { s.counters[k] = (s.counters[k] ?? 0) + by; };

export type Where = "home" | "syracuse" | "sold" | "ransomed" | "driven";
export interface Town { where: Where; settlers?: "mercenaries" | "sicels"; ruin?: boolean; emptied?: boolean; wastedUntil?: number; promised?: boolean }
export interface Group { id: string; town: string; name: string; state: "uprooted" | "citizens" | "lots" | "freed"; clock: number; since: number; taxFreeUntil?: number }
export interface ConquestState {
  towns: Record<string, Town>;
  groups: Group[];
  slaves: number; // towns' worth of people sold in Syracuse's market
  record: { town: string; fate: string; season: number; broken?: boolean }[];
  outrage: { greek: number; punic: number };
  turned?: number; // the season the island turned ("The island is empty")
  spoke?: boolean; // Theodorus' speech has been made
  ransomDue?: number; // silver of ransom still to come, next season
  seizeWarn?: number; seized?: number; seizures?: number; waiting?: number;
}
export function conquest(s: GameState): ConquestState {
  return ((s.island as any).conquest ??= { towns: {}, groups: [], slaves: 0, record: [], outrage: { greek: 0, punic: 0 } }) as ConquestState;
}
export const townOf = (s: GameState, id: string): Town => (conquest(s).towns[id] ??= { where: "home" });
const kindOf = (id: string): "greek" | "punic" => (CONQUEST.kinds[id] ?? "greek");
const fateDef = (id: string) => CONQUEST.fates.find((f: any) => f.id === id);
const anyOn = (s: GameState) => fatesOn(s) || newcomersOn(s) || landPayOn(s) || scarsOn(s) || mirrorOn(s) || breadOn(s) || seizeOn(s);
const scene$ = (s: GameState, id?: string, settle?: string) => (id ? allScenes(s).find((x) => x.id === id) : allScenes(s).find((x) => (x as any).settle === settle && (x as any).open && !(x as any).answered));
function openChoice(s: GameState, sc: Scene, choices: any[], action: string, settle: string, ask: string) {
  (sc as any).choices = choices.map((o: any) => ({ id: o.id, label: o.label, note: o.note, action }));
  (sc as any).open = true; (sc as any).settle = settle;
  sc.ask = ask;
}
const close = (sc: Scene) => { (sc as any).answered = true; (sc as any).open = false; };

// ---------- Marks on the map (read by ui/views/island.ts) ----------
export function townMarks(s: GameState, id: string): string[] {
  if (!s.island || !anyOn(s)) return [];
  const t = conquest(s).towns[id];
  if (!t) return [];
  const out: string[] = [];
  if (t.ruin) out.push("a ruin: razed by your order");
  else if (t.emptied) out.push(t.where === "syracuse" ? "empty: its people were moved to Syracuse" : t.where === "sold" ? "empty: its people were sold" : "empty: its people were driven out");
  if (t.settlers === "mercenaries") out.push("held by your old mercenaries, paid in its land");
  if (t.settlers === "sicels") out.push("given to the Sicels");
  if (t.wastedUntil !== undefined && t.wastedUntil >= s.season) out.push("its fields lie waste");
  return out;
}
// island.ts: an emptied town does not fill up again by itself, and wasted land grows less.
HOOKS.stayEmpty = (s: GameState, id: string) => anyOn(s) && !!conquest(s).towns[id]?.emptied;
HOOKS.harvest = (s: GameState, id: string, base: number) => {
  const t = scarsOn(s) ? conquest(s).towns[id] : undefined;
  return t?.wastedUntil !== undefined && t.wastedUntil >= s.season ? Math.min(base, K.wastedHarvest) : base;
};

// ---------- The verdict at the gate (switch "townFates") ----------
export function fateOptions(s: GameState, id: string) {
  void id;
  return CONQUEST.fates.filter((f: any) => f.id !== "mercs" || landPayOn(s));
}
// island.ts takeCity calls this for your army's towns; true means the fate waits for your answer.
HOOKS.townFate = (s: GameState, id: string, how: string, prev: string, onTake: string): boolean => {
  if (!fatesOn(s)) return false;
  const promised = how === "surrendered";
  const t = townOf(s, id);
  t.promised = promised;
  const sc = addScene(s, { kind: "crisis", title: `The fate of ${nodeName(id)}`, art: "siege", faces: [PLAYER], beats: [], good: true, result: `${nodeName(id)} is yours` });
  (sc as any).kicker = "A town taken";
  (sc as any).town = id; (sc as any).onTake = onTake; (sc as any).prev = prev;
  sc.beats.push(how === "surrendered" ? `${nodeName(id)} opens its gates to you on your word.` : how === "starved" ? `${nodeName(id)} has eaten its last grain and gives in.` : `Your army storms the walls of ${nodeName(id)}.`);
  sc.beats.push(promised ? "They gave in on your word. To sell them or raze the town now would be to break it, and every town would hear." : "Its people wait in the market place to hear what you will do with them.");
  if (onTake === "sack") sc.beats.push("Your soldiers expect the plunder you promised them.");
  sc.beats.push(...oracleRemind(s, `take:${id}`)); // switch "prophecy"
  openChoice(s, sc, fateOptions(s, id), "townFate", "fateSettle", `What becomes of ${nodeName(id)}?`);
  sc.mark = `${nodeName(id)} fell to you.`;
  return true;
};
// An unanswered fate follows the order the army marched with: a sack means a sale, otherwise mercy.
HOOKS.fateSettle = (s: GameState, sc: any) => townFate(s, sc.onTake === "sack" ? "sell" : "spare", sc.id);
export const fatePending = (s: GameState) => allScenes(s).find((x) => (x as any).settle === "fateSettle" && (x as any).open && !(x as any).answered);

function fearAll(s: GameState, id: string, d: number, why: string) {
  for (const n of NODES) {
    if (n.id === id || n.id === "syracuse") continue;
    const o = city(s, n.id);
    if (o.side === "syracuse" || o.side === "carthage") continue;
    o.fear = Math.min(3, o.fear + d);
    lean(s, n.id, -1, why);
  }
}
function empty(s: GameState, id: string, where: Where) {
  const c = city(s, id);
  const t = townOf(s, id);
  t.where = where; t.emptied = true;
  c.men = 0; c.grain = 0; c.sacked = true;
}
export function townFate(s: GameState, fate: string, sceneId?: string) {
  const sc = scene$(s, sceneId, "fateSettle");
  if (!sc || (sc as any).answered) return;
  close(sc);
  const id = (sc as any).town as string;
  const prev = (sc as any).prev as string;
  const c = city(s, id);
  const t = townOf(s, id);
  const name = nodeName(id);
  const broken = !!t.promised && ["sell", "sellRaze", "ransom", "bringRaze", "give", "mercs"].includes(fate);
  sc.picks.fate = fate;
  count(s, `fate_${fate}`);
  conquest(s).record.push({ town: id, fate, season: s.season, broken: broken || undefined });
  const raze = fate === "bringRaze" || fate === "sellRaze";
  switch (fate) {
    case "spare":
      c.men = Math.max(1, c.men - 1);
      lean(s, id, c.lean < 2 ? 2 - c.lean : 0, "you spared it");
      event(s, PLAYER, `You spare ${name}. Its people keep their homes.`, "you chose mercy");
      sc.beats.push("You spare the town. Its families go home.");
      break;
    case "bring":
    case "bringRaze":
      empty(s, id, "syracuse");
      event(s, PLAYER, `You order the people of ${name} to leave their town and remove to Syracuse.`, "\"he ordered them to hand over their city and enjoy citizenship in Syracuse\" (Diodorus 14.15.4)");
      sc.beats.push(`The people of ${name} take the road to Syracuse with what they can carry.`);
      if (newcomersOn(s)) addGroup(s, id);
      else grain(s, -K.bringGrainCost, `feeding the people of ${name}`);
      break;
    case "sell":
    case "sellRaze": {
      const loot = prev === "carthage" ? K.sellSilverPunic : K.sellSilver;
      empty(s, id, "sold");
      silver(s, loot, `the sale of the people of ${name}`);
      mood(s, "guard", 1, `plunder from ${name}`);
      conquest(s).slaves += 1;
      event(s, PLAYER, `Your soldiers plunder ${name}, and its people are sold in the market of Syracuse.`, "\"sold the inhabitants into slavery, turned their property over to the soldiers to plunder\" (Diodorus 14.15.2)");
      sc.beats.push(`The people of ${name} are led away to be sold.`);
      warSack(s, "syracuse", id);
      count(s, "sacks");
      (s.island!.sacks ??= []).push(id);
      fearAll(s, id, 1, `they heard what became of ${name}`);
      if (kindOf(id) === "punic") clock(s, 1, `Carthage hears its people of ${name} were sold`);
      break;
    }
    case "ransom":
      t.where = "ransomed";
      c.men = Math.max(1, c.men - 1);
      silver(s, K.ransomSilver, `ransom from the families of ${name}`);
      conquest(s).ransomDue = (conquest(s).ransomDue ?? 0) + K.ransomLater;
      lean(s, id, -2, "its families paid for their own freedom");
      event(s, PLAYER, `The families of ${name} buy their freedom with silver; those who cannot pay are held until they do.`, "\"those who could pay as ransom a mina of silver should be freed\" (Diodorus 14.111.4)");
      sc.beats.push("The families who can pay go home poorer and angrier.");
      break;
    case "give":
      empty(s, id, "driven");
      t.settlers = "sicels";
      c.men = 1; c.grain = 2; c.sacked = false;
      setSide(s, id, "ally", "you gave its land to the Sicels");
      c.lean = 3;
      event(s, PLAYER, `You drive out the people of ${name} and give its land to the Sicels.`, "\"the territory of the Naxians he gave as a present to the neighbouring Siceli\" (Diodorus 14.15.3)");
      sc.beats.push("The Sicels come down from the hills to take the farms.");
      break;
    case "mercs":
      empty(s, id, "driven");
      settleMercs(s, id);
      sc.beats.push("Your mercenaries draw lots for its houses and fields.");
      break;
  }
  if (raze) {
    t.ruin = true;
    c.walls = 0;
    fearAll(s, id, 1, `${name} was razed`);
    event(s, PLAYER, `${capital(name)} is levelled: walls, houses and temples.`, "\"he then levelled the city to the ground\" (Diodorus 14.106.3)");
    count(s, "razed");
  }
  if (scarsOn(s) && ["sell", "sellRaze", "bringRaze", "give", "mercs"].includes(fate)) t.wastedUntil = s.season + K.wastedSeasons;
  if (scarsOn(s) && (fate === "sell" || raze || broken)) conquest(s).outrage[kindOf(id)] += 1;
  if (broken) {
    count(s, "brokenFaith");
    for (const n of NODES) if (n.id !== id && n.id !== "syracuse" && ["free", "tributary", "ally"].includes(city(s, n.id).side)) lean(s, n.id, -1, `you broke your word to ${name}`);
    event(s, PLAYER, `Every town hears that ${name} opened its gates on your word, and what you did with it.`, "\"he broke faith in time of peace with Naxos and Catanê\" (Diodorus 14.68.3)");
  }
  sc.mark = `${capital(name)}: ${fateDef(fate)?.label.toLowerCase() ?? fate}.`;
  islandTurns(s);
}

// ---------- Newcomers in Syracuse (switch "newcomers") ----------
function addGroup(s: GameState, town: string, state: Group["state"] = "uprooted", name?: string) {
  const C = conquest(s);
  const g: Group = { id: `group${C.groups.length + 1}_${s.season}`, town, name: name ?? CONQUEST.groupNames.default.replace("{town}", nodeName(town)), state, clock: 0, since: s.season };
  C.groups.push(g);
  if (state === "uprooted") event(s, "world", `${capital(g.name)} camp outside the walls of Syracuse, waiting to be given homes.`, "\"the countryside teemed with women and children\" (Diodorus 13.111.5)");
  return g;
}
export const groups = (s: GameState) => (s.island && newcomersOn(s) ? conquest(s).groups : []);
export const uprooted = (s: GameState) => groups(s).filter((g) => g.state === "uprooted");
export const settled = (s: GameState) => groups(s).filter((g) => g.state !== "uprooted");
// island.ts musterSize: newcomers give men to the levy.
HOOKS.newcomerMen = (s: GameState) => Math.min(K.maxNewcomerMen, groups(s).length);
export function settleCheck(s: GameState): string | null {
  if (!newcomersOn(s)) return "the switch is off";
  if (!uprooted(s).length) return "no newcomers wait outside the walls";
  if (settled(s).filter((g) => g.state !== "freed").length >= K.room) return "there is no land left inside the walls to give them";
  return null;
}
export const settleTargets = (s: GameState) => uprooted(s).map((g) => ({ value: g.id, label: `${capital(g.name)} (waiting ${s.season - g.since} ${s.season - g.since === 1 ? "season" : "seasons"}; patience ${K.walkoutClock - g.clock} of ${K.walkoutClock})` }));
export const settleWays = () => CONQUEST.settle.map((o: any) => ({ value: o.id, label: `${o.label}: ${o.note}` }));
export function settleGroup(s: GameState, gid: string, way: string) {
  const g = conquest(s).groups.find((x) => x.id === gid);
  if (!g || g.state !== "uprooted") return;
  g.state = way === "lots" ? "lots" : "citizens";
  count(s, `settle_${g.state}`);
  if (g.state === "citizens") {
    g.taxFreeUntil = s.season + K.taxFreeSeasons;
    mood(s, "citizens", -1, `${g.name} now vote in the assembly beside them`);
    event(s, PLAYER, `You make ${g.name} citizens of Syracuse, free of tax for five years.`, "\"gave them citizenship, and allowed them exemption from taxes for five years\" (Diodorus 14.106.3)");
  } else {
    mood(s, "rich", -1, `their lands were cut into lots for ${g.name}`);
    event(s, PLAYER, `You give ${g.name} lots of land taken from the rich families. They are New Citizens now.`, "\"including under the name of citizens the manumitted slaves whom he designated as New Citizens\" (Diodorus 14.7.4)");
  }
}
export function freeCheck(s: GameState): string | null {
  if (!newcomersOn(s)) return "the switch is off";
  if (conquest(s).slaves < 1) return "no people of a taken town have been sold in Syracuse";
  if (groups(s).some((g) => g.state === "freed")) return "you have freed the slaves already";
  return null;
}
export function freeSlaves(s: GameState) {
  addGroup(s, "syracuse", "freed", "the freed slaves");
  count(s, "slavesFreed");
  mood(s, "rich", -1, "their slaves were set free");
  const f = (s.island as any).fleets;
  if (on(s, "fleets") && f) { f.sq += 1; event(s, PLAYER, "You set the slaves free and man a squadron from their numbers.", "\"set free the slaves and manned sixty ships from their numbers\" (Diodorus 14.58.1)"); }
  else { guardSet(s, "strength", 1, "freed slaves under arms"); event(s, PLAYER, "You set the slaves free and put arms in their hands.", "\"set free the slaves\" (Diodorus 14.58.1)"); }
  HOOKS.freedSet?.(s, "freed"); // switch "freedmen"
}
export function sendBackCheck(s: GameState): string | null {
  if (!newcomersOn(s)) return "the switch is off";
  if (!groups(s).some((g) => g.state === "freed")) return "there are no freed slaves to send back";
  if (s.island!.war) return "not while the war lasts";
  return null;
}
export function sendBack(s: GameState) {
  const C = conquest(s);
  C.groups = C.groups.filter((g) => g.state !== "freed");
  count(s, "slavesReturned");
  mood(s, "rich", 1, "their slaves were given back to them");
  mood(s, "citizens", -1, "a promise of freedom was taken back");
  event(s, PLAYER, "The war is over, and you send the freed slaves back to their masters.", "\"he ... sent back the slaves to their masters\" (Diodorus 14.96.3)");
  HOOKS.freedSet?.(s, "sent"); // switch "freedmen"
}
function newcomersSeason(s: GameState) {
  const C = conquest(s);
  const q = s.season % 4;
  const besieged = s.flags.besieged === s.season || s.island!.armies.some((a) => a.side === "carthage" && a.siege === "syracuse");
  for (const g of uprooted(s)) {
    grain(s, -1, `${g.name} outside the walls must eat`);
    const fill = 1 + (s.grain <= 2 ? 1 : 0) + (besieged ? 1 : 0) + ((g as any).hungry === s.season - 1 ? 1 : 0);
    g.clock = Math.min(K.walkoutClock, g.clock + fill);
    if (g.clock >= K.walkoutClock) walkOut(s, g);
    else if (g.clock >= K.walkoutClock - 2) log(s, { actor: "world", text: `${capital(g.name)} are near the end of their patience (${K.walkoutClock - g.clock} of ${K.walkoutClock} left). Settle them, or they will leave.`, why: "they have waited outside the walls too long", visible: true, kind: "warning" });
  }
  if (q === 3) for (const g of C.groups) if (g.state === "citizens" && (g.taxFreeUntil ?? -1) >= s.season) silver(s, -1, `${g.name} pay no tax for five years`);
}
function walkOut(s: GameState, g: Group) {
  const C = conquest(s);
  C.groups = C.groups.filter((x) => x !== g);
  count(s, "walkouts");
  const to = NODES.filter((n) => n.id !== "syracuse" && ["free", "tributary", "carthage", "exiles"].includes(city(s, n.id).side))
    .sort((a, b) => (path("syracuse", a.id)?.days.at(-1) ?? 99) - (path("syracuse", b.id)?.days.at(-1) ?? 99))[0];
  if (to) {
    const c = city(s, to.id);
    c.men += 1;
    lean(s, to.id, -2, `${g.name} came to it hating you`);
    event(s, "world", `${capital(g.name)} give up waiting and leave you for ${to.name}.`, "\"the Geloans and Camarinaeans, who were at odds with Dionysius, left him and departed to Leontini\" (Diodorus 13.113.4)");
  } else event(s, "world", `${capital(g.name)} give up waiting and scatter into the hills.`, "they waited outside the walls too long");
  mood(s, "citizens", -1, `${g.name} left the city cursing you`);
}

// ---------- Land as pay (switch "payInLand") ----------
export const emptyTowns = (s: GameState) => NODES.filter((n) => n.id !== "syracuse" && city(s, n.id).side === "syracuse" && conquest(s).towns[n.id]?.emptied && !conquest(s).towns[n.id]?.settlers);
export function landCheck(s: GameState): string | null {
  if (!landPayOn(s)) return "the switch is off";
  if (!emptyTowns(s).length) return "you hold no empty town to give them";
  if (s.guard.strength < 1) return "you have no mercenaries to settle";
  return null;
}
export function settleMercs(s: GameState, id: string) {
  const c = city(s, id);
  const t = townOf(s, id);
  t.settlers = "mercenaries";
  const owed = s.guard.owed;
  s.guard.owed = 0; s.guard.arrearsSeasons = 0;
  guardSet(s, "strength", -1, `mercenaries settled at ${nodeName(id)}`);
  mood(s, "guard", 1, `they were given ${nodeName(id)} and its land`);
  c.men = 2; c.grain = 2; c.sacked = false; c.lean = 2;
  count(s, "mercColonies");
  event(s, PLAYER, `You give ${nodeName(id)} and its land to your mercenaries${owed ? `, in place of the ${owed} silver they were owed` : ""}. They draw lots for the farms and leave your service.`, "\"offered to the mercenaries ... in lieu of their pay the city and territory of the Leontines\" (Diodorus 14.78.2)");
  event(s, "guard", "Your guard is smaller now. To keep your door safe you will have to hire more.", "\"Dionysius then recruited other mercenaries\" (Diodorus 14.78.3)");
}
function coloniesSeason(s: GameState) {
  if (s.guard.arrearsSeasons < 2) return;
  for (const n of NODES) {
    const t = conquest(s).towns[n.id];
    if (t?.settlers !== "mercenaries" || city(s, n.id).side !== "syracuse") continue;
    setSide(s, n.id, "free", "the settled mercenaries saw the new guard go unpaid");
    event(s, "world", `The old mercenaries at ${n.name} shut their gates: they were paid in land, and they see how your new men are paid.`, "the guard has gone unpaid two seasons (invention)");
  }
}

// ---------- The map keeps the score (switches "scarredMap", "theodorusMirror") ----------
export const greekEmptied = (s: GameState) => NODES.filter((n) => kindOf(n.id) === "greek" && n.id !== "syracuse" && conquest(s).towns[n.id]?.emptied).length;
function islandTurns(s: GameState) {
  const C = conquest(s);
  if (scarsOn(s) && C.turned === undefined && greekEmptied(s) >= K.emptyToFlip) {
    C.turned = s.season;
    count(s, "islandTurned");
    event(s, "world", "The island is empty. Where there were Greek towns there are ruins, strangers and empty fields; the roads are full of the homeless.", "you have emptied " + greekEmptied(s) + " Greek towns");
  }
}
// island-actions.ts embassyCity: outrage colours every Greek town's answer.
HOOKS.outrageMods = (s: GameState, id: string): Mod[] => {
  if (!scarsOn(s) || !s.island) return [];
  const o = conquest(s).outrage[kindOf(id)];
  return o >= 2 ? [{ label: `they know what you did to ${kindOf(id) === "greek" ? "Greek" : "Punic"} towns`, value: -Math.floor(o / 2) }] : [];
};
const FATE_WORDS: Record<string, string> = {
  bring: "you made the people of {t} leave their homes for Syracuse", bringRaze: "you uprooted {t} and levelled it to the ground",
  sell: "you sold the people of {t} into slavery", sellRaze: "you sold {t} into slavery and razed its walls and houses",
  ransom: "you made the families of {t} buy back their own freedom", give: "you drove out the people of {t} and gave their land to the Sicels",
  mercs: "you drove out the people of {t} and put foreign soldiers in their houses",
};
export function chargeList(s: GameState): string[] {
  const out = conquest(s).record.filter((r) => FATE_WORDS[r.fate]).map((r) => FATE_WORDS[r.fate].replace("{t}", nodeName(r.town)) + (r.broken ? ", after they opened their gates on your word" : ""));
  for (const g of conquest(s).groups) if (g.state === "lots") out.push(`you gave the lands of Syracusans to ${g.name}`);
  out.push(...(HOOKS.courtCharges?.(s) ?? [])); // switch "freedmen": the households of the banished
  return out;
}
function speech(s: GameState) {
  const C = conquest(s);
  if (C.spoke || !(C.turned !== undefined || greekEmptied(s) >= K.speechAfter)) return;
  if (allScenes(s).some((x) => (x as any).open && !(x as any).answered)) return; // one scene at a time
  C.spoke = true;
  count(s, "theodorusSpoke");
  const th = s.people.theodorus;
  const speaker = th && th.status === "free" ? "Theodorus" : "a speaker in the assembly";
  const sc = addScene(s, { kind: "debate", title: "The charge in the assembly", art: "assembly", faces: th && th.status === "free" ? ["theodorus"] : [], beats: [], good: false, result: "Your deeds read aloud" });
  (sc as any).kicker = "The assembly";
  sc.beats.push(`${capital(speaker)} stands up in the assembly and reads out what you have done.`);
  const list = chargeList(s);
  sc.beats.push(capital(list.length > 1 ? `${list.slice(0, -1).join("; ")}; and ${list.at(-1)}.` : `${list[0] ?? "you emptied the towns of the island"}.`));
  sc.beats.push(`"We have been enclosed in one city," he says, "and all the other Greek cities throughout Sicily have been destroyed." (Diodorus 14.66.4, one side's speech)`);
  openChoice(s, sc, CONQUEST.speech.choices, "speechAnswer", "speechSettle", "How do you answer the charge?");
  sc.mark = `${capital(speaker)} read your deeds aloud in the assembly.`;
}
HOOKS.speechSettle = (s: GameState, sc: any) => speechAnswer(s, "let", sc.id);
export function speechAnswer(s: GameState, id: string, sceneId?: string) {
  const sc = scene$(s, sceneId, "speechSettle");
  if (!sc || (sc as any).answered) return;
  close(sc);
  sc.picks.answer = id;
  count(s, `speech_${id}`);
  const th = s.people.theodorus;
  if (id === "answer") {
    mood(s, "citizens", -1, "they heard the charge, and only half believe your answer");
    sc.beats.push("You answer that the war demanded it. Some believe you.");
  } else if (id === "seize") {
    if (th && th.status === "free") setStatus(s, "theodorus", "held", "taken from the assembly for his speech");
    mood(s, "citizens", -1, "a man was seized for speaking in the assembly");
    mood(s, "rich", -1, "one of their own was seized for speaking");
    sc.beats.push("Your guards take him from the assembly. No one else speaks.");
  } else {
    powerChange(s, "rich", 1, "the charge against you was left unanswered");
    sc.beats.push("You say nothing. The words stay in the air.");
  }
}

// ---------- Who goes hungry (switch "cityBread") ----------
function hungerChoice(s: GameState) {
  const besieged = s.island!.armies.some((a) => a.side === "carthage" && a.siege === "syracuse" && a.siegeSince < s.season);
  if (!besieged || scene$(s, undefined, "hungerSettle")) return;
  const sc = addScene(s, { kind: "crisis", title: "Bread in the besieged city", art: "siege", faces: [PLAYER], beats: [], good: false, result: "Syracuse under siege" });
  (sc as any).kicker = "The siege of Syracuse";
  sc.beats.push(`Carthage's army lies around the walls. The city has ${s.grain} months of grain.`);
  if (uprooted(s).length) sc.beats.push(`${capital(uprooted(s).map((g) => g.name).join(" and "))} are camped inside the outer walls with nothing of their own.`);
  const opts = CONQUEST.hungry.filter((o: any) => o.id !== "uprooted" || uprooted(s).length);
  openChoice(s, sc, opts, "hungerChoice", "hungerSettle", "Who goes short this season?");
  sc.mark = "Syracuse was besieged.";
}
HOOKS.hungerSettle = (s: GameState, sc: any) => hungerPick(s, "share", sc.id);
export function hungerPick(s: GameState, id: string, sceneId?: string) {
  const sc = scene$(s, sceneId, "hungerSettle");
  if (!sc || (sc as any).answered) return;
  close(sc);
  sc.picks.hungry = id;
  count(s, `hungry_${id}`);
  if (id === "share") { sc.beats.push("Everyone goes short alike."); return; }
  grain(s, 1, "a month of grain saved by cutting rations");
  if (id === "uprooted") for (const g of uprooted(s)) { g.clock = Math.min(K.walkoutClock, g.clock + 2); (g as any).hungry = s.season; }
  if (id === "levy") mood(s, "citizens", -1, "their ration was cut under siege");
  if (id === "rich") mood(s, "rich", -1, "their storehouses were opened for the city");
  sc.beats.push(CONQUEST.hungry.find((o: any) => o.id === id)?.note ?? "");
}
// "Offer terms": a besieged town gives in on your word (the offer to Leontini, 14.15.4).
export function termsCheck(s: GameState): string | null {
  if (!breadOn(s)) return "the switch is off";
  const a = yourArmy(s);
  if (!a?.siege) return "your army is not besieging a town";
  if (a.siege === "carthago") return "Carthage will not treat with you";
  const c = city(s, a.siege);
  if (c.side === "carthage" || c.side === "exiles") return "Carthage's own towns and the exiles expect no mercy";
  if (s.flags.offeredTerms === s.season) return "you have offered terms this season";
  return null;
}
export function termsMods(s: GameState): Mod[] {
  const a = yourArmy(s)!;
  const c = city(s, a.siege!);
  const m: Mod[] = [{ label: "their fear of you", value: c.fear }];
  if (c.grain <= 2) m.push({ label: "they are hungry", value: 2 });
  if (conquest(s).record.some((r) => r.broken)) m.push({ label: "you have broken your word before", value: -2 });
  if (c.walls) m.push({ label: "their walls", value: -Math.min(2, c.walls) });
  return m;
}
export function offerTerms(s: GameState, ok: boolean) {
  const a = yourArmy(s)!;
  const id = a.siege!;
  s.flags.offeredTerms = s.season;
  count(s, ok ? "termsTaken" : "termsRefused");
  if (!ok) { event(s, PLAYER, `${nodeName(id)} refuses your terms and keeps its gates shut.`, "Offer terms"); return; }
  event(s, PLAYER, `${nodeName(id)} accepts your terms and opens its gates on your word.`, "\"reflecting on the fate of the Naxians and Catanians, were struck with terror\" (Diodorus 14.15.4)");
  takeCity(s, a, "surrendered");
}

// ---------- The city seized while you are away (switch "citySeized") ----------
function seizeConditions(s: GameState): boolean {
  const a = yourArmy(s);
  if (!a || a.commander !== PLAYER) return false;
  const far = (path(a.at, "syracuse")?.days.at(-1) ?? 99) >= 2;
  const angry = s.factions.rich.mood <= 1 || (uprooted(s).length >= 2 && s.factions.citizens.mood <= 1);
  const guardHome = a.guard < s.guard.strength;
  return far && angry && !guardHome;
}
function seizeSeason(s: GameState) {
  const C = conquest(s);
  if ((C.seizures ?? 0) >= K.seizeTimes) return;
  if (C.waiting !== undefined) {
    const wait = C.waiting;
    C.waiting = undefined;
    const die = d6(s);
    if (die >= K.waitNeed) { event(s, PLAYER, `The rebels in Syracuse fall out among themselves, and a gate is opened to you (rolled ${die}, needed ${K.waitNeed}).`, "you waited outside the walls"); judgeRebels(s); }
    else lose(s, `The rebels hold together, and Syracuse stays shut against you (rolled ${die}, needed ${K.waitNeed}).`);
    void wait;
    return;
  }
  if (!seizeConditions(s)) { C.seizeWarn = undefined; return; }
  if (C.seizeWarn === undefined || C.seizeWarn < s.season - 1) {
    C.seizeWarn = s.season;
    log(s, { actor: "rich", text: CONQUEST.seizure.warn, why: CONQUEST.seizure.warnWhy, visible: true, kind: "warning" });
    return;
  }
  if (C.seizeWarn !== s.season - 1) return;
  C.seizeWarn = undefined;
  C.seized = s.season;
  C.seizures = (C.seizures ?? 0) + 1;
  count(s, "citySeized");
  oracleMark(s, "rose:syracuse", `in ${seasonName(s.season)}, while he was away`); // switch "prophecy"
  const lost = Math.floor(s.silver / 2);
  if (lost) silver(s, -lost, "the horsemen plundered your house");
  s.flags.householdHarmed = s.season; // read by the ruler's-cost switches (another thread), if any
  event(s, "rich", CONQUEST.seizure.seized, "\"plundered the house of Dionysius which was filled with silver and gold\" (Diodorus 13.112.4)");
  event(s, "rich", CONQUEST.seizure.household, "\"seizing his wife left her so ill-used as to ensure the tyrant's keeping his anger fiercely alive\" (Diodorus 13.112.4)");
  const sc = addScene(s, { kind: "crisis", title: "Syracuse shut against you", art: "siege", faces: [PLAYER], beats: [], good: false, result: "The city seized" });
  (sc as any).kicker = "While you were away";
  sc.beats.push(CONQUEST.seizure.seized, CONQUEST.seizure.household);
  sc.beats.push("They say you fled from the enemy and will not come back.");
  openChoice(s, sc, CONQUEST.seizure.choices, "seizeChoice", "seizeSettle", "How do you take your city back?");
  sc.mark = "The horsemen seized Syracuse while you were away.";
}
HOOKS.seizeSettle = (s: GameState, sc: any) => seizeChoice(s, "ride", sc.id);
function lose(s: GameState, text: string) {
  s.over = { reason: "fallen", text: `${text} Syracuse is lost to you.`, season: s.season } as any;
  event(s, "world", s.over!.text, "the city was seized while you were away");
}
export function seizeChoice(s: GameState, id: string, sceneId?: string) {
  const sc = scene$(s, sceneId, "seizeSettle");
  if (!sc || (sc as any).answered) return;
  close(sc);
  sc.picks.how = id;
  count(s, `seize_${id}`);
  const C = conquest(s);
  if (id === "ride") {
    const a = yourArmy(s);
    const g = a?.guard ?? 0;
    const die = d6(s);
    const t = die + g;
    sc.beats.push(`You ride through the night with your best men and pile reeds against the gate of Achradina (rolled ${die} + ${g} for the guard with you = ${t}, needed ${K.rideNeed}).`);
    if (t >= K.rideNeed) { event(s, PLAYER, "You burn the gate at midnight and are in the city before dawn.", "\"he piled upon it reeds brought from the marshes\" (Diodorus 13.113.1)"); judgeRebels(s); }
    else lose(s, "The gate does not burn in time, and the horsemen hold the walls.");
  } else if (id === "bargain") {
    const pay = Math.min(s.silver, K.bargainSilver);
    if (pay) silver(s, -pay, "the price of your return");
    powerChange(s, "rich", 1, "you bargained your way back into the city");
    mood(s, "rich", 1, "you bought peace with them");
    sc.beats.push("You buy your way back in. The men who shut the gates walk free.");
    event(s, PLAYER, "You bargain your way back into Syracuse. The horsemen keep their lives and their horses.", "you chose to bargain");
  } else {
    C.waiting = s.season;
    sc.beats.push("You camp outside your own city and wait.");
    event(s, PLAYER, "You camp outside Syracuse and wait for the rebels to quarrel.", "you chose to wait");
  }
}
function judgeRebels(s: GameState) {
  const sc = addScene(s, { kind: "crisis", title: "The men who shut the gates", art: "assembly", faces: [PLAYER], beats: [], good: true, result: "Syracuse is yours again" });
  (sc as any).kicker = "Back in the city";
  sc.beats.push("The leaders of the horsemen are brought before you.");
  openChoice(s, sc, CONQUEST.seizure.verdict, "rebelVerdict", "rebelSettle", "What becomes of them?");
  sc.mark = "You took Syracuse back.";
}
HOOKS.rebelSettle = (s: GameState, sc: any) => rebelVerdict(s, "banish", sc.id);
export function rebelVerdict(s: GameState, id: string, sceneId?: string) {
  const sc = scene$(s, sceneId, "rebelSettle");
  if (!sc || (sc as any).answered) return;
  close(sc);
  sc.picks.verdict = id;
  count(s, `rebels_${id}`);
  if (id === "kill") { powerChange(s, "rich", -1, "their leaders were killed"); mood(s, "rich", -1, "you killed their sons"); event(s, PLAYER, "You kill the leaders of the horsemen in the market place.", "\"some of them he killed\" (Diodorus 13.113.3)"); }
  else if (id === "banish") {
    powerChange(s, "rich", -1, "their leaders were banished");
    const aetna = s.island!.cities.aetna;
    if (aetna && aetna.side === "exiles") aetna.men += 1;
    event(s, PLAYER, "You banish the leaders of the horsemen. They ride for Aetna.", "\"others he banished from the city ... fled from the city and occupied Aetnê\" (Diodorus 13.113.3)");
  } else { mood(s, "rich", 1, "you pardoned the men who shut the gates"); event(s, PLAYER, "You pardon the men who shut the gates against you.", "you chose mercy"); }
}

// ---------- Each season (season.ts worldStep, after the island's own world step) ----------
export function conquestWorld(s: GameState) {
  if (!s.island || !anyOn(s)) return;
  const C = conquest(s);
  if (C.ransomDue) { silver(s, C.ransomDue, "the rest of the ransom"); C.ransomDue = 0; }
  if (newcomersOn(s)) newcomersSeason(s);
  if (landPayOn(s)) coloniesSeason(s);
  if (fatesOn(s) && s.season % 4 === 3) refound(s);
  if (breadOn(s)) hungerChoice(s);
  if (seizeOn(s)) seizeSeason(s);
  if (mirrorOn(s)) speech(s);
  const line = s.season === DATA.start.seasons - 1 ? standingLine(s) : null; // the last season of the decade
  if (line) event(s, "world", line, "what is left of the island");
}
// The sold come back: "the survivors from the cities of Sicily that had been enslaved gathered together, gained back
// their native lands" (14.78.4). Once a year, each sold or razed town may be refounded, hating you.
function refound(s: GameState) {
  const C = conquest(s);
  for (const n of NODES) {
    const t = C.towns[n.id];
    if (!t?.emptied || t.settlers || t.where !== "sold") continue;
    const need = K.refoundNeed - (C.turned !== undefined ? 1 : 0) - (s.island!.war ? 1 : 0);
    const die = d6(s);
    if (die < need) continue;
    const c = city(s, n.id);
    t.emptied = false; t.ruin = false; t.where = "home";
    c.sacked = false; c.men = 1; c.grain = 2; c.lean = -3;
    if (c.side === "syracuse") setSide(s, n.id, "free", "its survivors took it back");
    count(s, "refounded");
    event(s, "world", `Survivors of ${n.name} who were sold into slavery find their way home and rebuild it. They hate you.`, `"the survivors from the cities of Sicily that had been enslaved gathered together, gained back their native lands" (Diodorus 14.78.4; rolled ${die}, needed ${need})`);
  }
}
// The end of the decade: how many Greek towns still stand (read by the chronicle).
export function standingLine(s: GameState): string | null {
  if (!s.island || !scarsOn(s)) return null;
  const greek = NODES.filter((n) => kindOf(n.id) === "greek" && n.id !== "syracuse");
  const gone = greek.filter((n) => conquest(s).towns[n.id]?.emptied).length;
  return `Of the ${greek.length} Greek towns of the island beside Syracuse, ${greek.length - gone} still have their own people.`;
}
void nameOf;
