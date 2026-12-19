// Switch "nightAssault" (thread 55, docs/council/2026-12-19-three-story-specs.md, Spec 1): a night assault on a town
// you besiege, led by you or by a captain. One night can end a siege; a near miss gets your men inside and thrown out,
// and that shows every town held by fear that you can be beaten: they drive out your partisans and go free
// (Diodorus 14.88.5). A wide miss only costs men and the siege lines. Words and numbers in data/night.json.
import nightJson from "../../data/night.json" with { type: "json" };
import { on } from "./switches.ts";
import { PLAYER, capital, holds } from "./state.ts";
import { event, log, opinion } from "./ops.ts";
import { d6 } from "./rng.ts";
import { HOOKS } from "./hooks.ts";
import { NODES, assaultMods, assaultNeed, city, cityWalls, lean, loseMen, nodeName, setSide, takeCity, yourArmy } from "./island.ts";
import { commissionOn } from "./commission.ts";
import { addStrain } from "./tyranny.ts";
import { newsOfDefeat } from "./towns.ts";
import { addScene, allScenes } from "./scenes.ts";
import type { Args, GameState, Mod } from "./types.ts";

export const NIGHT = nightJson as any;
const K = NIGHT.knobs;
const T = NIGHT.text;
export const nightOn = (s: GameState) => on(s, "nightAssault") && !!s.island;
export interface NightState { corslet?: number; tries: number }
const st = (s: GameState): NightState => ((s.island as any).night ??= { tries: 0 });
const count = (s: GameState, k: string, by = 1) => { s.counters[k] = (s.counters[k] ?? 0) + by; };
const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const isWinter = (s: GameState) => s.season % 4 === 1;

// The storm helps: in winter, or where the wall is strong, the guard is careless (Diodorus 14.88.2).
export const stormy = (s: GameState, id: string) => isWinter(s) || cityWalls(s, id) >= K.strongWalls;
// Who can lead the climb: you, if you lead the army, or a man who would follow you there.
export function leaders(s: GameState): { value: string; label: string }[] {
  const a = yourArmy(s);
  if (!a) return [];
  if (a.commander !== PLAYER) return [{ value: a.commander, label: capital(s.people[a.commander]?.name ?? "your general") }];
  const men = Object.values(s.people).filter((p) => !p.player && p.status === "free" && p.opinion >= 0 && (p.faction === "family" || p.faction === "guard"))
    .sort((x, y) => y.opinion - x.opinion || x.id.localeCompare(y.id)).slice(0, 3);
  return [{ value: PLAYER, label: "Yourself" }, ...men.map((p) => ({ value: p.id, label: capital(p.name) }))];
}
export function nightCheck(s: GameState): string | null {
  if (!nightOn(s)) return "needs the switch \"Night assault\"";
  if (!holds(s, PLAYER, "generalship") && !commissionOn(s)) return "you don't hold the generalship";
  const a = yourArmy(s);
  if (!a?.siege) return "your army is not besieging a city";
  if (a.siege === "carthago") return "Carthage cannot be stormed: its walls run from sea to sea (Diodorus 20.59.2)";
  if (!cityWalls(s, a.siege)) return "it has no walls to climb: storm it by day";
  if (a.siegeSince === s.season) return "the siege lines need a season first";
  if (s.flags.assaulted === s.season) return "the army has stormed once this season";
  return null;
}
export function nightMods(s: GameState, a: Args): Mod[] {
  const army = yourArmy(s)!;
  const m = assaultMods(s, army);
  if (stormy(s, army.siege!)) m.push({ label: isWinter(s) ? "a winter storm hides the climb" : "the guard is careless where the wall is strong", value: K.stormNight });
  if ((a.target ?? army.commander) === PLAYER) m.push({ label: "you climb first", value: K.youLead });
  const c = st(s).corslet;
  if (c !== undefined && (a.target ?? army.commander) === PLAYER) m.push({ label: T.corsletDaring, value: 1 });
  return m;
}

export function nightAssault(s: GameState, a: Args, ok: boolean, die: number) {
  const army = yourArmy(s)!;
  const id = army.siege!;
  const town = nodeName(id);
  const who = a.target ?? army.commander;
  const you = who === PLAYER;
  const mods = nightMods(s, a);
  const total = die + mods.reduce((t, x) => t + x.value, 0);
  const need = assaultNeed();
  const chance = [1, 2, 3, 4, 5, 6].filter((d) => d + total - die >= need).length;
  s.flags.assaulted = s.season;
  st(s).tries += 1;
  count(s, "nightAssaults");
  const storm = stormy(s, id);
  const sc = addScene(s, {
    kind: "crisis", title: fill(storm ? T.titleStorm : T.title, { town }), art: "torchlight", faces: [who], beats: [], good: ok,
    result: "", mark: "",
  });
  (sc as any).kicker = T.kicker;
  sc.beats.push(storm ? T.climbStorm : T.climb, you ? T.youClimb : fill(T.captainClimbs, { name: capital(s.people[who]?.name ?? "your captain") }));
  sc.beats.push(fill(T.odds, { n: chance, die, total, need }));
  if (ok) {
    count(s, "nightTaken");
    sc.result = "The town is yours";
    sc.beats.push(fill(T.taken, { town }), fill(T.takenFear, { town }));
    sc.mark = `${town} was taken in a night assault.`;
    for (const n of NODES) { const c = city(s, n.id); if (n.id !== id && c.fear > 0) c.fear = Math.min(3, c.fear + 1); }
    event(s, PLAYER, `${town} falls in a night assault.`, "the night assault succeeded");
    takeCity(s, army, "stormed");
    return;
  }
  if (total >= need - K.closeMiss) {
    count(s, "nightThrownOut");
    sc.result = "In, and thrown out";
    sc.beats.push(T.thrownOut);
    sc.mark = `The night assault on ${town} got inside and was thrown out.`;
    loseMen(s, army, Math.max(1, Math.ceil(army.men / K.thrownOutLoss)), "killed in the streets after the night assault");
    if (you) wound(s, sc);
    shame(s, id, sc);
  } else {
    count(s, "nightFoot");
    sc.result = "Beaten at the foot of the wall";
    sc.beats.push(T.foot);
    sc.mark = `The night assault on ${town} was beaten at the foot of the wall.`;
    loseMen(s, army, Math.max(1, Math.ceil(army.men / K.footLoss)), "dead under the walls in the night");
    if (s.island!.armies.includes(army)) army.siegeSince = s.season; // the lines must be dug again
  }
  event(s, PLAYER, `The night assault on ${town} fails: ${sc.result!.toLowerCase()}.`, "the night assault failed");
  if (!you && s.people[who]?.status === "free") {
    (sc as any).choices = NIGHT.choices.map((o: any) => ({ id: o.id, label: o.label, note: o.note, action: "nightBlame" }));
    (sc as any).open = true;
    (sc as any).settle = "nightSettle";
    (sc as any).captain = who;
    sc.ask = T.ask;
  }
}
// On the wall: a wound, strain in the body, and the mark "Saved only his corslet" (Diodorus 14.88.4).
function wound(s: GameState, sc: any) {
  if (d6(s) > K.woundOn) return;
  count(s, "nightWounded");
  sc.beats.push(T.wounded);
  s.blockedSlots += 1;
  event(s, PLAYER, "Your wound keeps you to your bed. You lose an action next season.", "wounded in the night assault");
  addStrain(s, K.woundStrain, "you were wounded on the wall");
  if (st(s).corslet === undefined) {
    st(s).corslet = s.season;
    log(s, { actor: PLAYER, text: `${T.corslet}: your men have seen you climb (+1 when you lead an assault), and the city has seen you bleed (−1 to your defense for a year).`, why: "\"Dionysius himself saved only his corslet\" (Diodorus 14.88.4)", visible: true, kind: "change" });
  }
}
// The shame spreads: each town on your side held mainly by fear may drive out your partisans and go free.
function shame(s: GameState, where: string, sc: any) {
  let n = 0;
  for (const node of NODES) {
    const c = city(s, node.id);
    if (node.id === where || node.id === "syracuse" || !(c.side === "syracuse" || c.side === "ally")) continue;
    if (c.fear < K.shameFearAtLeast || c.lean > K.shameLeanAtMost) continue;
    if (yourArmy(s)?.at === node.id) continue;
    if (d6(s) >= K.shameHoldsOn) continue;
    n += 1;
    count(s, "nightTownsLost");
    sc.beats.push(fill(T.shame, { town: nodeName(node.id), where: nodeName(where) }));
    event(s, "world", fill(T.shame, { town: nodeName(node.id), where: nodeName(where) }), T.shameWhy);
    setSide(s, node.id, "free", "it drove out your partisans after the failed night assault");
    lean(s, node.id, -1, "your partisans there were driven out");
  }
  if (!n) sc.beats.push(T.noShame);
  newsOfDefeat(s, where); // switch "townBoards": your friends on the town boards
}

// ---------- The blame (a captain led and failed) ----------
const blameScene = (s: GameState, sceneId?: string) => allScenes(s).find((x) => (sceneId ? x.id === sceneId : true) && (x as any).settle === "nightSettle" && (x as any).open && !(x as any).answered);
export const blamePending = (s: GameState) => blameScene(s);
export function nightBlame(s: GameState, id: string, sceneId?: string) {
  const sc = blameScene(s, sceneId);
  if (!sc) return;
  (sc as any).answered = true; (sc as any).open = false;
  sc.picks.blame = id;
  const p = s.people[(sc as any).captain];
  if (!p) return;
  if (id === "blame") {
    sc.beats.push(fill(T.blame, { name: capital(p.name) }));
    opinion(s, p.id, K.blameOpinion, "you blamed him before the army for the night assault");
  } else {
    sc.beats.push(fill(T.share, { name: capital(p.name) }));
    opinion(s, p.id, K.shareOpinion, "you shared the blame for the night assault");
    addStrain(s, K.shareStrain, "you took the blame for the night assault");
  }
}
HOOKS.nightSettle = (s: GameState, sc: any) => nightBlame(s, "share", sc.id);

// The mark of the wall: −1 to your defense for a year.
HOOKS.nightDefense = (s: GameState): Mod[] => {
  const c = s.island ? (s.island as any).night?.corslet : undefined;
  return c !== undefined && s.season - c < K.corsletSeasons ? [{ label: T.corsletDefense, value: -1 }] : [];
};

export const NIGHT_IMPL = {
  nightAssault: {
    target: (s: GameState) => leaders(s),
    check: (s: GameState) => nightCheck(s),
    odds: (s: GameState, a: Args) => nightMods(s, a),
    need: assaultNeed(),
    run: (s: GameState, a: Args, ok: boolean, die: number) => nightAssault(s, a, ok, die),
  },
  nightBlame: {
    target: (s: GameState) => (blamePending(s) ? NIGHT.choices.map((o: any) => ({ value: o.id, label: o.label })) : []),
    check: (s: GameState) => (blamePending(s) ? null : "no one waits for the blame"),
    run: (s: GameState, a: Args) => nightBlame(s, a.target!, a.second),
  },
};
