// Your actions on the island (Phase 2). Names, costs and texts are in data/actions.json (scenario "island");
// the rules are here. actions.ts adds these to the menu.
import { PLAYER, capital, holds } from "./state.ts";
import { on } from "./switches.ts";
import { event, silver, grain, clock } from "./ops.ts";
import {
  ISLAND, NODES, assault, assaultMods, assaultNeed, bloc, city, cityWalls, disband, friendly, march, menWords, muster, musterSize,
  nodeName, path, reachable, sideName, yourArmy, carthageArmy, hostileTo, armyName, punicHeld, CARTHAGE,
} from "./island.ts";
import { endWar, startWar } from "./carthage.ts";
import { applyTerms, card, carthageAccepts, termsFor, termsText } from "./war.ts";
import { BATTLE, planDef } from "./plate.ts";
import { SUPPLY, ravage, ravageCheck, reinforce, reinforceCheck, reinforceFrom } from "./supply.ts";
import { TOWNS, courtHouse, courtHouseMods, courtableSeat, houseName, seatsOf } from "./towns.ts";
import type { Args, GameState, Mod } from "./types.ts";
import { townHold, useHold, townLeader, SECRETS } from "./secrets.ts";
import { afterScene, fightScene, pendingScene, GROUND } from "./scenes.ts";
import { bindPart, bindTargets, envoyTargets, sendEnvoy, CONT } from "./contingents.ts";
import { payMan, returnsState, sendHerald } from "./returns.ts";
import { ABROAD, abroadOn, askHelp, envoyMen, envoyPowers, giftTargets, giveGift, helpCheck, marriageTargets, offerMarriage, recruitCheck, recruitLaconia, sendEnvoyAbroad } from "./abroad.ts";
import { crossCheck, crossToLibya, homeCheck, libyaLanding, landingOpen, marchCheck, marchInLibya, marchTargets, plunder, plunderCheck, raze, razeCheck, sailHome, slipAway, armyInLibya, libyaOn } from "./libya.ts";
import { crisisChoice, debateMove, plotChoice, pendingChoice } from "./crises.ts";
import { FLEETS, buildCheck, buildSquadron, carryArmy, carryCheck, carryTargets, fleetState, setOrder, setRowers, strikeCheck, strikeFleet, youOrder, admiralName, beachedAt } from "./fleets.ts";
import { prefers } from "./carthage.ts";
import { HOOKS } from "./hooks.ts";
import {
  CONQUEST, emptyTowns, freeCheck, freeSlaves, hungerPick, landCheck, offerTerms, rebelVerdict, seizeChoice, sendBack, sendBackCheck,
  settleCheck, settleGroup, settleMercs, settleTargets, settleWays, speechAnswer, termsCheck, termsMods, townFate,
} from "./conquest.ts";
import { campaignCheck, commanderOptions, commissionOn, keeperOptions, musterNotes, startCampaign } from "./commission.ts";

const R = ISLAND.rules;
interface Option { value: string; label: string }
interface Impl {
  target?: (s: GameState) => Option[];
  targetLabel?: string;
  third?: (s: GameState, a: Args) => Option[];
  thirdLabel?: string;
  notes?: (s: GameState, a: Args) => string[];
  second?: (s: GameState, a: Args) => Option[];
  secondLabel?: string;
  check?: (s: GameState, a: Args) => string | null;
  odds?: (s: GameState, a: Args) => Mod[] | null;
  need?: number;
  run: (s: GameState, a: Args, ok: boolean, die: number) => void;
}
// Switch "commission": you may raise and order the army without the generalship (at a price shown on the muster).
const general = (s: GameState) => (holds(s, PLAYER, "generalship") || commissionOn(s) ? null : "you don't hold the generalship");

export const ISLAND_IMPL: Record<string, Impl> = {
  muster: {
    target: (s) => (commissionOn(s) ? commanderOptions(s) : undefined) as Option[],
    third: (s, a) => (commissionOn(s) ? keeperOptions(s, a) : []),
    targetLabel: "Who leads it",
  thirdLabel: "Keeper of the citadel",
    notes: musterNotes,
    second: (s) => !s.island ? [] : [
      { value: "levy", label: `The levies only (${menWords(musterSize(s, false).total)}; the guard stays at your door)` },
      { value: "guard", label: `The levies and the guard (${menWords(musterSize(s, true).total)}; your defense loses the guard)` },
    ],
    secondLabel: "Who marches",
    check: (s) => general(s) ?? (yourArmy(s) ? "your army is already in the field: men can't be added to it there. Bring it home to a town of yours and disband it, then muster again" : s.silver < 2 ? "needs 2 silver" : s.grain < R.grainOnMuster ? `needs ${R.grainOnMuster} months of grain` : null),
    run: (s, a) => {
      silver(s, -2, "mustering the army");
      grain(s, -R.grainOnMuster, "food for the army's baggage");
      muster(s, a.second === "guard");
      if (commissionOn(s)) startCampaign(s, a.target!, a.option);
    },
  },
  sendArmy: {
    target: (s) => {
      const a = s.island && yourArmy(s);
      if (!a) return [];
      return reachable(s, a.at).map((id) => {
        const c = city(s, id);
        const d = path(a.at, id)!.days.at(-1);
        const foe = s.island!.armies.find((o) => o.side !== "syracuse" && o.at === id);
        return { value: id, label: `${nodeName(id)} (${d} days; ${sideName(c.side)}${foe ? `; ${armyName(s, foe)} is there` : ""})` };
      });
    },
    second: (s, a) => {
      const c = a.target && s.island ? city(s, a.target) : undefined;
      if (!c || friendly("syracuse", c.side)) return [{ value: "spare", label: "Simply march there" }];
      return [{ value: "spare", label: "If it falls, spare it" }, { value: "sack", label: "If it falls, sack it (loot, but every free town will fear and hate you)" }];
    },
    secondLabel: "Orders",
    check: (s) => general(s) ?? (!yourArmy(s) ? "you have no army in the field" : yourArmy(s)!.moved === s.season ? "the army has marched this season" : null),
    run: (s, a) => {
      const army = yourArmy(s)!;
      army.onTake = a.second === "sack" ? "sack" : "spare";
      const c = city(s, a.target!);
      march(s, army, a.target!, hostileTo(s, "syracuse", c.side) ? `you sent it against ${nodeName(a.target!)}` : `you sent it to ${nodeName(a.target!)}`);
    },
  },
  assault: {
    check: (s) => {
      const a = yourArmy(s);
      return general(s) ?? (!a?.siege ? "your army is not besieging a city" : a.siege === "carthago" ? "Carthage cannot be stormed: its walls run from sea to sea (Diodorus 20.59.2)" : a.siegeSince === s.season ? "the siege lines need a season first" : s.flags.assaulted === s.season ? "the army has stormed once this season" : null);
    },
    odds: (s) => assaultMods(s, yourArmy(s)!),
    need: assaultNeed(),
    run: (s, _a, ok) => { s.flags.assaulted = s.season; assault(s, yourArmy(s)!, ok); },
  },
  forage: {
    check: (s) => {
      const a = yourArmy(s);
      if (general(s)) return general(s);
      if (!a) return "you have no army in the field";
      if (friendly("syracuse", city(s, a.at).side)) return "your army is in friendly country";
      if (a.food >= R.foodMax) return "the baggage is full";
      return null;
    },
    run: (s) => {
      const a = yourArmy(s)!;
      a.food = Math.min(R.foodMax, a.food + 1);
      event(s, PLAYER, `Your army strips the farms around ${nodeName(a.at)} (food for one more season).`, "Forage");
      const c = city(s, a.at);
      c.grain = Math.max(0, c.grain - 2);
      c.lean = Math.max(-3, c.lean - 1);
      event(s, "world", `${nodeName(a.at)} loses 2 months of grain and hates you more for it.`, "your army foraged its land");
    },
  },
  disband: {
    check: (s) => {
      const a = yourArmy(s);
      if (!a) return "you have no army in the field";
      return friendly("syracuse", city(s, a.at).side) ? null : "the army must be in a city of yours to disband";
    },
    run: (s) => { disband(s, yourArmy(s)!); campaignCheck(s); },
  },
  embassyCity: {
    target: (s) => !s.island ? [] : NODES.filter((n) => ["free", "tributary"].includes(city(s, n.id).side) && !s.island!.armies.some((a) => a.siege === n.id))
      .map((n) => ({ value: n.id, label: `${n.name} (${sideName(city(s, n.id).side)})` })),
    check: (s) => (s.silver < 1 ? "needs 1 silver" : null),
    odds: (s, a) => {
      const c = city(s, a.target!);
      const m: Mod[] = [];
      if (c.lean) m.push({ label: c.lean > 0 ? `${nodeName(c.id)} leans your way` : `${nodeName(c.id)} leans against you`, value: c.lean });
      if (c.fear) m.push({ label: "they fear your army", value: c.fear });
      if (punicHeld(s, c.id)) m.push({ label: "Carthage's men still hold it", value: -2 });
      else if (s.island!.war && c.side === "tributary") m.push({ label: "at war, the tribute towns want to be free", value: 1 });
      const ya = yourArmy(s);
      if (ya && (ya.at === c.id || (path(ya.at, c.id)?.days.at(-1) ?? 99) <= 6)) m.push({ label: "your army is near", value: 1 });
      const ca = carthageArmy(s);
      if (ca && (ca.at === c.id || (path(ca.at, c.id)?.days.at(-1) ?? 99) <= 6)) m.push({ label: "Carthage's army is near", value: -2 });
      if (c.side === "tributary" && !s.island!.war) m.push({ label: "they fear Carthage's anger", value: -1 });
      if (townHold(s, c.id)) m.push({ label: "you hold a secret over its first man", value: SECRETS.knobs.embassyHold });
      m.push(...(HOOKS.outrageMods?.(s, c.id) ?? [])); // switch "scarredMap": outrage by kind
      return m;
    },
    need: R.embassyNeed,
    run: (s, a, ok) => {
      silver(s, -1, "gifts for the embassy");
      const c = city(s, a.target!);
      if (townHold(s, c.id)) useHold(s, PLAYER, townLeader(s, c.id)!, "your envoys remind its first man what you know");
      const prev = c.side;
      if (!ok) { event(s, PLAYER, `${nodeName(c.id)} sends your envoys home with nothing.`, "Embassy failed"); return; }
      c.side = "ally";
      c.since = s.season;
      c.lean = Math.max(c.lean, 1);
      s.counters.alliances = (s.counters.alliances ?? 0) + 1;
      event(s, PLAYER, `${nodeName(c.id)} becomes your ally.`, "Embassy to a city");
      if (prev === "tributary") { clock(s, R.angerEmbassyDefect, `${nodeName(c.id)} stopped paying Carthage`); s.flags.tributeLost = s.season; }
    },
  },
  declareWar: {
    check: (s) => (s.island!.war ? "you are already at war" : null),
    run: (s) => {
      s.flags.atWar = s.season;
      clock(s, 10, "you declared war");
      startWar(s, "You declare war on Carthage.", "Declare war on Carthage");
      bloc(s, "people", -1, "Syracuse has declared war");
    },
  },
  acceptPeace: {
    check: (s) => (!s.island!.war ? "you are not at war" : s.island!.carthage.offer < s.season - 1 ? "Carthage has offered no terms" : card(s) && !card(s)!.terms ? "you sent Carthage's envoys home" : null),
    run: (s) => {
      const c = card(s); // switch "warFocus": the envoys' terms
      if (c?.terms) { const t = c.terms; applyTerms(s, t, "you accepted Carthage's terms"); endWar(s, "you accepted Carthage's terms", termsText(t)); }
      else endWar(s, "you accepted Carthage's terms");
    },
  },
  // Switch "warFocus": you send envoys with the terms the war's ledger supports; Carthage takes them only if weary or losing.
  // Switch "battlePlate": set your army's plan for its next battle. Free: an order, not an action.
  battlePlan: {
    target: () => BATTLE.plans.map((p: any) => ({ value: p.id, label: `${p.name}: ${p.text}` })),
    second: () => [{ value: "all", label: "Commit every man" }, { value: "reserve", label: "Keep a reserve (-1, but a defeat is a retreat to camp)" }],
    check: (s) => (!yourArmy(s) ? "you have no army in the field" : null),
    run: (s, a) => {
      const army = yourArmy(s)!;
      army.plan = a.target as any;
      army.reserve = a.second === "reserve";
      event(s, PLAYER, `Your orders for the next battle: ${planDef(a.target)?.name.toLowerCase()}${army.reserve ? ", with a reserve held back" : ""}.`, "Battle plan");
    },
  },
  // Switch "armySupply": burn a hostile town's crops; bring fresh men to the army.
  ravage: {
    check: (s) => general(s) ?? ravageCheck(s, yourArmy(s)),
    notes: (s) => { const a = yourArmy(s); return a && !ravageCheck(s, a) ? [`${nodeName(a.at)} gets no harvest for a year and loses ${SUPPLY.knobs.ravageGrain} months of grain; it fears you more and hates you more.`] : []; },
    run: (s) => ravage(s, yourArmy(s)!),
  },
  reinforce: {
    check: (s) => general(s) ?? reinforceCheck(s, yourArmy(s)),
    notes: (s) => { const a = yourArmy(s); const f = a && reinforceFrom(s, a); return f ? [`The men would come from ${nodeName(f)}.`] : []; },
    run: (s) => reinforce(s, yourArmy(s)!),
  },
  // Switch "townBoards": court the highest house of a town that is not yet yours.
  courtHouse: {
    target: (s) => NODES.filter((n) => n.id !== "syracuse" && courtableSeat(s, n.id) >= 0 && !s.island!.armies.some((a) => a.siege === n.id))
      .map((n) => ({ value: n.id, label: `${n.name}: ${houseName(s, seatsOf(s, n.id)[courtableSeat(s, n.id)])}` })),
    check: (s) => (s.silver < TOWNS.knobs.courtCost ? `needs ${TOWNS.knobs.courtCost} silver` : null),
    odds: (s, a) => courtHouseMods(s, a.target!),
    need: TOWNS.knobs.courtNeed,
    run: (s, a, ok) => courtHouse(s, a.target!, ok),
  },
  // The conquest switches (thread 54, src/core/conquest.ts). Choices inside a scene use no action.
  townFate: {
    target: (s) => CONQUEST.fates.map((f: any) => ({ value: f.id, label: f.label })),
    check: (s) => (!on(s, "townFates") ? "the switch is off" : null),
    run: (s, a) => townFate(s, a.target!, a.second),
  },
  speechAnswer: {
    target: () => CONQUEST.speech.choices.map((o: any) => ({ value: o.id, label: o.label })),
    check: (s) => (!on(s, "theodorusMirror") ? "the switch is off" : null),
    run: (s, a) => speechAnswer(s, a.target!, a.second),
  },
  hungerChoice: {
    target: () => CONQUEST.hungry.map((o: any) => ({ value: o.id, label: o.label })),
    check: (s) => (!on(s, "cityBread") ? "the switch is off" : null),
    run: (s, a) => hungerPick(s, a.target!, a.second),
  },
  seizeChoice: {
    target: () => CONQUEST.seizure.choices.map((o: any) => ({ value: o.id, label: o.label })),
    check: (s) => (!on(s, "citySeized") ? "the switch is off" : null),
    run: (s, a) => seizeChoice(s, a.target!, a.second),
  },
  rebelVerdict: {
    target: () => CONQUEST.seizure.verdict.map((o: any) => ({ value: o.id, label: o.label })),
    check: (s) => (!on(s, "citySeized") ? "the switch is off" : null),
    run: (s, a) => rebelVerdict(s, a.target!, a.second),
  },
  settleNewcomers: {
    target: (s) => settleTargets(s),
    targetLabel: "Who",
    second: () => settleWays(),
    secondLabel: "How",
    check: (s) => settleCheck(s),
    run: (s, a) => settleGroup(s, a.target!, a.second ?? "citizens"),
  },
  freeSlaves: { check: (s) => freeCheck(s), run: (s) => freeSlaves(s) },
  sendBackSlaves: { check: (s) => sendBackCheck(s), run: (s) => sendBack(s) },
  settleMercs: {
    target: (s) => (s.island ? emptyTowns(s).map((n) => ({ value: n.id, label: n.name })) : []),
    targetLabel: "Which town",
    check: (s) => landCheck(s),
    run: (s, a) => settleMercs(s, a.target!),
  },
  offerSiegeTerms: {
    check: (s) => general(s) ?? termsCheck(s),
    odds: (s) => termsMods(s),
    need: 5,
    run: (s, _a, ok) => offerTerms(s, ok),
  },
  // Switch "battleScenes": the choices inside a battle scene (ui/components/scene.ts). Free: they use no action.
  sceneFight: {
    target: (s) => (pendingScene(s)?.stage === "choose" ? pendingScene(s)!.turn!.options.map((o) => ({ value: o.id, label: o.label })) : []),
    second: (s) => [{ value: "fight", label: "Fight" }, ...(on(s, "groundChoice") ? [{ value: "refuse", label: "Try to refuse battle" }] : [])],
    check: (s) => (pendingScene(s)?.stage !== "choose" ? "no battle waits to be fought" : null),
    run: (s, a) => fightScene(s, a.target, a.second === "refuse"),
  },
  sceneAfter: {
    target: (s) => (pendingScene(s)?.stage === "after" ? (pendingScene(s)!.options ?? []).map((o) => ({ value: o.id, label: o.label })) : []),
    check: (s) => (pendingScene(s)?.stage !== "after" ? "no battle waits for its end" : null),
    run: (s, a) => afterScene(s, a.target),
  },
  // Switch "fleets": the fleet's order, its rowers, the crossing, and a strike at Carthage's fleet.
  fleetOrder: {
    target: () => FLEETS.orders.filter((o: any) => o.id !== "carry").map((o: any) => ({ value: o.id, label: `${o.name}: ${o.text}` })),
    check: (s) => (!youOrder(s) ? `${capital(admiralName(s))} holds the fleet and does not take your orders` : null),
    run: (s, a) => setOrder(s, a.target as any),
  },
  fleetRowers: {
    target: (s) => FLEETS.rowers.filter((r: any) => r.id !== fleetState(s).rowers).map((r: any) => ({ value: r.id, label: `${r.name}: ${r.text}` })),
    check: (s) => (!youOrder(s) ? `${capital(admiralName(s))} holds the fleet and does not take your orders` : null),
    run: (s, a) => setRowers(s, a.target as any),
  },
  // Switches "crisisScenes" and "assemblyDebates": answers inside a scene (they use no action).
  plotChoice: {
    target: (s) => ((pendingChoice(s)?.kind === "plot" ? (pendingChoice(s) as any).choices : []) as any[]).map((o) => ({ value: o.id, label: o.label })),
    check: (s) => (pendingChoice(s)?.kind !== "plot" ? "no plot waits for your judgement" : null),
    run: (s, a) => plotChoice(s, a.target!, a.second),
  },
  crisisChoice: {
    target: (s) => ((pendingChoice(s)?.kind === "crisis" && !(pendingChoice(s) as any).settle ? (pendingChoice(s) as any).choices : []) as any[]).map((o) => ({ value: o.id, label: o.label })),
    check: (s) => (pendingChoice(s)?.kind !== "crisis" || (pendingChoice(s) as any).settle ? "no council waits for your choice" : null),
    run: (s, a) => crisisChoice(s, a.target!, a.second),
  },
  debateMove: {
    target: (s) => ((pendingChoice(s)?.kind === "debate" ? (pendingChoice(s) as any).choices : []) as any[]).map((o) => ({ value: o.id, label: o.label })),
    check: (s) => (pendingChoice(s)?.kind !== "debate" ? "no debate is under way" : null),
    run: (s, a) => debateMove(s, a.target!, a.second),
  },
  // Switch "libyaCrossing": carry the war to Libya (a what-if).
  crossLibya: {
    check: (s) => general(s) ?? crossCheck(s),
    run: (s) => crossToLibya(s),
  },
  libyaLanding: {
    target: (s) => ((landingOpen(s) as any)?.choices ?? []).map((o: any) => ({ value: o.id, label: o.label })),
    check: (s) => (!landingOpen(s) ? "no landing waits for your choice" : null),
    run: (s, a) => libyaLanding(s, a.target!, a.second),
  },
  libyaMarch: {
    target: (s) => marchTargets(s),
    check: (s) => general(s) ?? marchCheck(s),
    run: (s, a) => marchInLibya(s, a.target!),
  },
  libyaPlunder: {
    check: (s) => general(s) ?? plunderCheck(s),
    run: (s) => plunder(s),
  },
  libyaRaze: {
    check: (s) => general(s) ?? razeCheck(s),
    run: (s) => raze(s),
  },
  libyaHome: {
    check: (s) => general(s) ?? homeCheck(s),
    run: (s) => sailHome(s),
  },
  libyaSlip: {
    check: (s) => (!libyaOn(s) ? "the switch is off" : !armyInLibya(s) ? "your army is not in Libya" : yourArmy(s)!.commander !== PLAYER ? "you are not with the army" : null),
    run: (s) => slipAway(s),
  },
  // Switch "friendsAbroad": the powers across the sea.
  envoyAbroad: {
    target: (s) => (abroadOn(s) ? envoyPowers(s) : []),
    targetLabel: "To",
    second: (s) => (abroadOn(s) ? envoyMen(s) : []),
    secondLabel: "Who goes",
    check: (s) => (!abroadOn(s) ? "the switch is off" : !envoyMen(s).length ? "no friend of yours is free to go" : null),
    run: (s, a) => sendEnvoyAbroad(s, a.target!, a.second!),
  },
  offerMarriage: {
    target: (s) => (abroadOn(s) ? marriageTargets(s) : []),
    check: (s) => (!abroadOn(s) ? "the switch is off" : !marriageTargets(s).length ? "both towns have answered already" : null),
    run: (s, a) => offerMarriage(s, a.target as any),
  },
  askHelpAbroad: {
    target: () => [{ value: "sparta", label: "Sparta" }, { value: "corinth", label: "Corinth" }],
    check: (s, a) => (!abroadOn(s) ? "the switch is off" : a.target ? helpCheck(s, a.target) : (helpCheck(s, "sparta") && helpCheck(s, "corinth"))),
    run: (s, a) => askHelp(s, a.target as any),
  },
  giftAbroad: {
    target: (s) => (abroadOn(s) ? giftTargets(s) : []),
    check: (s) => (!abroadOn(s) ? "the switch is off" : s.silver < ABROAD.knobs.giftSilver ? `needs ${ABROAD.knobs.giftSilver} silver` : null),
    run: (s, a) => giveGift(s, a.target!),
  },
  recruitLaconia: {
    check: (s) => (!abroadOn(s) ? "the switch is off" : recruitCheck(s)),
    run: (s) => recruitLaconia(s),
  },
  buildSquadron: {
    check: (s) => buildCheck(s),
    run: (s) => buildSquadron(s),
  },
  sailArmy: {
    target: (s) => carryTargets(s),
    check: (s) => general(s) ?? carryCheck(s),
    run: (s, a) => carryArmy(s, a.target!),
  },
  strikeFleet: {
    check: (s) => strikeCheck(s),
    notes: (s) => (beachedAt(s) ? ["Its ships were drawn up on the beach when its army landed: +2 for you."] : []),
    run: (s) => strikeFleet(s),
  },
  groundWish: {
    target: () => GROUND.wishes.map((w: any) => ({ value: w.id, label: `${w.name}: ${w.text}` })),
    check: (s) => (!yourArmy(s) ? "you have no army in the field" : null),
    run: (s, a) => { (yourArmy(s) as any).wish = a.target; },
  },
  // Switch "contingents": bind a contingent against Carthage's envoys; send your own into Carthage's camp.
  bindPart: {
    target: (s) => bindTargets(s),
    second: () => [{ value: "hostages", label: "Take hostages (its town cools toward you)" }, { value: "paid", label: `Pay them (${CONT.knobs.payCost} silver, this season)` }],
    check: (s, a) => (!yourArmy(s) ? "you have no army in the field" : a.second === "paid" && s.silver < CONT.knobs.payCost ? `needs ${CONT.knobs.payCost} silver` : null),
    run: (s, a) => bindPart(s, a.target!, a.second === "paid" ? "paid" : "hostages"),
  },
  sendEnvoyPart: {
    target: (s) => envoyTargets(s),
    check: (s) => (!carthageArmy(s) ? "Carthage has no army in Sicily" : s.silver < CONT.knobs.envoyCost ? `needs ${CONT.knobs.envoyCost} silver` : null),
    run: (s, a) => sendEnvoy(s, a.target!),
  },
  // Switch "carthageReturns": tip Carthage's council before it debates.
  sendHerald: {
    target: () => [{ value: "demand", label: "A demand: give up the Greek towns, or war (Carthage's people lean to war)" }, { value: "terms", label: "Terms: peace, each keeps what it holds (Carthage's Elders lean to waiting)" }],
    check: (s) => (returnsState(s)?.herald?.season === s.season ? "your herald is already on his way" : null),
    run: (s, a) => sendHerald(s, a.target === "terms" ? "terms" : "demand"),
  },
  payMan: {
    target: (s) => CARTHAGE.blocs.filter((b: any) => b.votes).map((b: any) => ({ value: b.id, label: `${capital(b.name)}: ${prefers(s, b.id).goal === "war" ? "now for war" : prefers(s, b.id).goal === "peace" ? "now for peace" : "now for waiting"}` })),
    check: (s) => (s.silver < CARTHAGE.returns.payCost ? `needs ${CARTHAGE.returns.payCost} silver` : null),
    run: (s, a) => payMan(s, a.target!),
  },
  offerPeace: {
    notes: (s) => (card(s) ? [`Your terms would be: ${termsText(termsFor(s, "syracuse"))}`] : []),
    check: (s) => (!s.island!.war ? "you are not at war" : !card(s) ? "not in this game" : s.flags.peaceOffered === s.season ? "your envoys are already on their way" : null),
    run: (s) => {
      s.flags.peaceOffered = s.season;
      const t = termsFor(s, "syracuse");
      const r = carthageAccepts(s);
      if (r.ok) { event(s, PLAYER, `Your envoys put your terms to Carthage's council, and it accepts: ${r.why}.`, "Offer peace"); applyTerms(s, t, "the peace you offered"); endWar(s, "the peace you offered", termsText(t)); }
      else event(s, PLAYER, `Your envoys put your terms to Carthage's council, and it refuses: ${r.why}.`, "Offer peace");
    },
  },
};

// The plain words for a city's state, for the UI and the bots.
export function cityLine(s: GameState, id: string): string {
  const c = city(s, id);
  const w = cityWalls(s, id);
  return `${capital(sideName(c.side))}; ${w ? `walls ${w}` : "no walls"}; ${c.grain} months of grain`;
}
