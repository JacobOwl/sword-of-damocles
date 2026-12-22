// The empire act: the same ruler, the same men, the same bonds, over a longer distance. Headless and deterministic.
// A turn is two years: letters and silver come in -> scenes -> send your men, two orders -> pass() -> the next letters.
// It keeps its state in s.flags.empire and uses only what ../core exports. Wars are in wars.ts, the men who'd be kings in crowns.ts, the reckoning in end.ts.
import * as G from "../core/engine.ts";
import * as T from "../core/ties.ts";
import { MEN, YOU, dateOf as seasonOf } from "../core/data.ts";
import type { Decree, Fx, Skill, State, Step } from "../core/types.ts";
import lettersJ from "./data/letters.json" with { type: "json" };
import chancesJ from "./data/chances.json" with { type: "json" };
import worksJ from "./data/works.json" with { type: "json" };
import carthJ from "./data/carthage.json" with { type: "json" };
import courtJ from "./data/court.json" with { type: "json" };
import { HOME, PLACES } from "./places.ts";
import * as W from "./wars.ts";
import * as C from "./crowns.ts";
import * as E from "./end.ts";
import type { EScene, Empire, JobDef, Letter, Opt, Place, Tone } from "./types.ts";

export { HOME, PLACES };
export const JOBS = Object.fromEntries((chancesJ.jobs as any[]).map((j) => [j.id, j])) as Record<string, JobDef>;
export const WORKS = worksJ.works as { id: string; kind: string; name: string; cost: number; does: string; fx: Fx[]; source: string; after: string }[];
export const RIVALS = carthJ.men;
const COURT = courtJ as any, LET = lettersJ as any;
/** Turns you have if nobody shortens them: 396 to 368 BC. */
export const LAST = 14;
/** The seats that still matter at home. */
export const SEATS = [
  { id: "door", name: "Your door", does: "His might stands between you and the knife.", skill: "might" },
  { id: "spies", name: "The ears", does: "He puts ears in distant towns, and hears what's said at home.", skill: "secrets" },
  { id: "treasury", name: "The city", does: "He runs Syracuse for you: silver by his Silver, and the people by his Tongue.", skill: "silver" },
] as const;
const NEAR: [string, string][] = [["acragas", "lilybaeum"], ["acragas", "tauromenium"], ["messana", "tauromenium"], ["messana", "rhegium"], ["rhegium", "locri"], ["locri", "croton"], ["croton", "thurii"], ["thurii", "taras"], ["taras", "lissus"]];
export const nextTo = (a: string, b: string) => NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
export const pick = <T,>(s: State, xs: T[]) => xs[Math.floor(G.rnd(s) * xs.length)];
export const emp = (s: State) => s.flags.empire as Empire;
export const bc = (e: Empire, turn = e.turn) => 396 - 2 * turn;
export const age = (e: Empire) => 34 + 2 * e.turn;
export const dateOf = (s: State, t = s.t) => { const e = emp(s); return e && t >= e.t0 ? `${bc(e, t - e.t0)} BC` : seasonOf(t); };
export const tell = (s: State, text: string, big = false) => { s.story.push({ t: s.t, text, big }); };
export const step = (s: State, x: Step) => { emp(s).steps.push(x); };
export const govOf = (s: State, place: string) => Object.keys(s.plan).find((id) => s.plan[id] === `gov:${place}`) ?? null;
export const placeOf = (s: State, id: string) => (s.plan[id]?.startsWith("gov:") ? s.plan[id].slice(4) : null);
export const atHome = (s: State) => G.table(s).filter((id) => !placeOf(s, id));
export const held = (s: State) => Object.values(emp(s).places).filter((p) => p.holder === "you");
const best = (id: string): Skill => (["war", "silver", "tongue", "secrets"] as Skill[]).reduce((a, b) => (MEN[id].skills[b] > MEN[id].skills[a] ? b : a));
export const fill = (x: string, r: Record<string, string>) => x.replace(/\{([A-Z])\}/g, (_m, k) => (r[k] ? (MEN[r[k]] ? G.short(r[k]) : PLACES[r[k]]?.name ?? r[k]) : "someone")).replace(/^the /, "The ").replace(/([.!?]["”]? |\n)the Carth/g, "$1The Carth");
const sum = (xs: { n: number }[]) => xs.reduce((a, x) => a + x.n, 0);

// ---------- the beginning ----------
export const canBegin = (s: State) => !!s.over?.won && !s.flags.empire;
export function begin(s: State): Empire {
  const holds = (...ids: string[]) => ids.some((id) => ["you", "ally"].includes(s.towns[id]?.holder));
  s.over = null; s.landed = false; s.plagued = false; s.attacks = []; s.scenes = []; s.steps = []; s.matters = []; s.intents = []; s.plot = null; s.trial = null; s.phase = "plan"; s.watch = null; s.backing = {}; s.plan = {}; s.hurt = 0;
  s.t += 1; s.landing = s.t + 999; s.flags.brides = 2; s.flags.midplan = false; s.flags.pending = null; s.flags.seed = 0; s.flags.quiet = s.t; delete s.flags.rivals; delete s.flags.courted;
  for (const p of ["army", "ships", "walls", "bread"]) s.posts[p] = null;
  // the army goes home, and its captains are a little smaller for it; and everybody is glad to be alive
  for (const id of G.table(s)) { const m = s.men[id]; m.hurt = 0; m.tenure = 0; m.promise = null; delete m.mood; if (m.might > 6) m.might = Math.min(9, m.might - 1); G.feel(s, id, m.love < 0 ? 2 : 1, "you'd come through the siege together"); }
  s.guard = Math.min(s.guard, 7);
  s.army = clamp(s.army, 7, 14); s.ships = Math.max(5, s.ships); s.silver = clamp(s.silver, 8, 16); s.people = Math.max(4, s.people);
  const places = Object.fromEntries(Object.values(PLACES).map((d) => [d.id, { id: d.id, holder: (d.start ?? (d.carthage ? "carthage" : "free")) as Place["holder"], since: 0, drift: 0, bare: 0, weak: 0 }])) as Record<string, Place>;
  if (holds("acragas", "gela")) places.acragas.holder = "you";
  if (holds("messana")) places.messana.holder = "you";
  if (holds("motya") && holds("panormus")) places.lilybaeum.holder = "you";
  const e: Empire = { t0: s.t, turn: 0, name: clamp(6 - Math.floor(s.dread / 3), 3, 6), places, split: 0, carth: { next: 2, force: 0, wars: 0, here: false, lost: 0, weights: Object.fromEntries(RIVALS.map((r) => [r.id, r.weight])) }, boy: { able: 0, heart: 1 }, orders: 2, hires: 0, scenes: [], jobs: [], letters: [], ears: [], steps: [], works: [], poems: 0, stable: 0, used: {}, over: null, pending: "", crown: null, crownQuiet: 1, past: [] };
  s.flags.empire = e; tell(s, "Carthage went home. You were thirty-four.", true); W.setFoe(s);
  open(s);
  e.scenes.unshift({ kind: "begin", title: "A bigger map", art: "warship", roles: {}, options: [{ label: "Unroll it", fx: [] }], text: `They've gone. Boys are diving in the harbour for the bronze off their ships.\n\nLeptines has brought a map to the table that has Italy on it. It takes four cups to hold it flat. You can't be in Italy and here, so you'll have to send men, and the further away a man is, the less there is to hold him.\n\nYou're thirty-four. If nobody kills you, you've about thirty years. When you die, Syracuse and ${E.NEED} other towns have to stand without you, or you did it for nothing.`.replace("Leptines has", `${s.men.leptines?.status === "table" ? "Leptines" : "Somebody"} has`) });
  return e;
}

// ---------- distance ----------
export interface Part { label: string; n: number }
/** From fifty on, every man you have is thinking about who comes after you. An able son, or a second man they all know of, settles them. */
export const ageing = (s: State) => { const e = emp(s), t = e.turn >= 11 ? -2 : e.turn >= 8 ? -1 : 0; return t && Math.min(1, t + (e.boy.able >= 5 ? 2 : e.boy.able >= 3 || s.men[s.flags.second]?.status === "table" ? 1 : 0)); };
export const homeHold = (s: State, id: string) => G.hold(s, id) + (id === s.flags.second ? 1 : Math.min(0, ageing(s)));
/** What the distance does to a man there: everything except his heart, as far as you know it. `truth` counts what you haven't been told. */
export function farParts(s: State, id: string, place: string, truth = false): Part[] {
  const e = emp(s), d = PLACES[place], out: Part[] = [{ label: "What holds him", n: G.chain(s, id) }, { label: `${d.ring === 1 ? "Near" : d.ring === 2 ? "Far" : "Very far"}: ${d.name}`, n: -d.ring }];
  if (s.men[id].might >= 7) out.push({ label: "He's a very big man", n: -1 });
  const old = ageing(s); if (old) out.push({ label: old < 0 ? "You're old, and he wonders who comes next" : "He's content with your heir", n: old });
  for (const o of G.table(s)) { const q = o !== id ? placeOf(s, o) : null; if (!q || e.places[q].drift < 1) continue; const tie = T.tied(s, id, o);
    if (tie && (tie.known || truth)) { out.push({ label: `${G.short(o)}, his kinsman, is leaving you`, n: -1 }); break; }
    if (nextTo(q, place) && G.isFriend(s, id, o)) { out.push({ label: `${G.short(o)}, his friend next door, is leaving you`, n: -1 }); break; } }
  return out;
}
export const farChain = (s: State, id: string, place: string) => sum(farParts(s, id, place));
/** What really holds a governor. It's never shown, because his heart is in it. */
export const farHold = (s: State, id: string, place: string) => s.men[id].love + sum(farParts(s, id, place, true)) - (s.men[id].falseOath ? 2 : 0) - (s.men[id].want === "power" && s.men[id].might >= 6 ? 1 : 0);
/** From far away you only know how he was when he left, unless somebody has looked. */
export function reading(s: State, id: string): { label: string; sure: boolean; tone: string } {
  if (!placeOf(s, id)) return G.reading(s, id);
  return s.men[id].seen >= s.t ? G.reading(s, id) : { label: "Out of sight", sure: false, tone: "mask" };
}

// ---------- money ----------
export function income(s: State): Part[] {
  const e = emp(s), out: Part[] = [{ label: "Harbour dues", n: 2 }], kings = Object.values(e.places).filter((p) => p.holder === "ally" && p.king).length;
  if (friends(s) - kings >= 2) out.push({ label: "Trade with the free towns", n: Math.floor((friends(s) - kings) / 2) });
  if (kings) out.push({ label: "The kings you call brother", n: kings });
  const up = Math.max(0, Math.floor(s.army / 3) + (e.works.includes("docks") ? 0 : Math.floor(s.ships / 5)) - (G.mine(s, "paymaster") ? 1 : 0));
  if (up) out.push({ label: "Soldiers and rowers", n: -up });
  const court = Math.floor(e.turn / 3) + Math.max(0, G.table(s).length - 5); if (court) out.push({ label: "Your court, and everyone's dinner", n: -court });
  return out;
}
export const cityYield = (s: State, id: string) => ({ silver: 1 + Math.ceil(G.skillIn(s, id, "silver") / 2) - (G.has(s, id, "greedy") ? 1 : 0), people: G.skillIn(s, id, "tongue") >= 4 ? 1 : 0 });
export const hireCost = (s: State, k: "army" | "ships") => 1 + G.workCost(s, k);
export function hire(s: State, k: "army" | "ships") { const e = emp(s), c = hireCost(s, k); if (e.hires >= 2 || s.silver - spent(s) < c || s[k] >= 20) return false; s.silver -= c; s[k] = clamp(s[k] + 2, 0, 20); e.hires++; return true; }
export const spent = (s: State) => Object.entries(s.backing).reduce((a, [k, n]) => a + (Object.values(s.plan).includes(k) ? n : 0), 0);
export function setBacking(s: State, spot: string, n: number) { const was = s.backing[spot] ?? 0; n = clamp(n, 0, 3); if (n > was && s.silver - spent(s) < n - was) return; s.backing[spot] = n; }
export function build(s: State, id: string) { const e = emp(s), w = WORKS.find((x) => x.id === id)!; if (e.building || e.works.includes(id) || s.silver - spent(s) < w.cost) return false; s.silver -= w.cost; e.building = id; return true; }
export const earsMax = (s: State) => { const h = s.posts.spies, e = emp(s); return (h && !G.away(s, h) ? (G.skillIn(s, h, "secrets") >= 4 ? 2 : 1) : 0) + (e.works.includes("ear") ? 1 : 0); };
export function setEar(s: State, place: string) { const e = emp(s), i = e.ears.indexOf(place); if (i >= 0) e.ears.splice(i, 1); else if (e.ears.length < earsMax(s) && govOf(s, place)) e.ears.push(place); }

// ---------- free towns, and the man each of them listens to ----------
export const clients = (s: State, id: string) => Object.values(emp(s).places).filter((p) => p.holder === "ally" && !p.king && p.patron === id).map((p) => p.id);
/** A free town has one friend at your table. It votes as he likes, sends him presents, and makes him bigger. */
export function befriend(s: State, place: string, id: string) {
  const e = emp(s), p = e.places[place], new_ = p.holder !== "ally", was = new_ ? undefined : p.patron, n = PLACES[place].name;
  p.holder = "ally"; p.calm = 0; p.king = undefined; if (new_) p.since = e.turn; if (was === id) return;
  if (was && s.men[was]?.status === "table") { G.feel(s, was, -1, `${n} was his, and you gave it to ${id === YOU ? "yourself" : G.short(id)}`); G.grow(s, was, -1); }
  p.patron = id; if (id !== YOU) G.grow(s, id, 1);
}
export const patronName = (p: Place) => (p.patron === YOU ? "you" : p.patron && p.patron !== "none" ? G.short(p.patron) : "");
/** A job as it stands on the map: one that a town has asked for carries the town's name. */
export function jobDef(j: { id: string; q?: string; more?: boolean }): JobDef { const d = j.more && JOBS[j.id].again ? { ...JOBS[j.id], ...JOBS[j.id].again } as JobDef : JOBS[j.id]; if (!j.q) return d; const q = PLACES[j.q], f = (x: string) => x.replaceAll("{Q}", q.name); return { ...d, title: f(d.title), text: f(d.text), done: f(d.done), fail: f(d.fail), left: f(d.left), at: [q.tag[0] + 70, q.tag[1] - 50] }; }

// ---------- where a man can go ----------
export const leagueFree = (s: State) => Object.values(PLACES).filter((d) => d.league && ["free", "rebel"].includes(emp(s).places[d.id].holder)).map((d) => d.id);
export function leader(e: Empire) { return RIVALS.reduce((a, b) => (e.carth.weights[b.id] > e.carth.weights[a.id] ? b : a)); }
export function carthParts(s: State): Part[] {
  const e = emp(s), l = leader(e), out: Part[] = [{ label: "What Carthage can raise", n: 15 + 3 * e.carth.wars + Math.floor(e.turn / 3) }];
  if (e.carth.force) out.push({ label: "Letters, bribes and grudges", n: e.carth.force });
  if (l.id === "hanno") out.push({ label: "Hanno pays for more men", n: 4 }); if (l.id === "suniatus") out.push({ label: "Suniatus holds back money", n: -3 });
  const g = govOf(s, "acragas"); if (e.places.acragas.holder === "you" && g) out.push({ label: `${G.short(g)} holds Acragas`, n: -1 - G.skillIn(s, g, "war") });
  if (e.places.lilybaeum.holder === "you") out.push({ label: "They've no harbour in Sicily", n: -4 });
  return out;
}
export const carthForce = (s: State) => Math.max(8, sum(carthParts(s)));
export function needParts(s: State, target: string): Part[] {
  const e = emp(s); if (target === "carthage") return carthParts(s);
  const d = PLACES[target], p = e.places[target], out: Part[] = [];
  if (p.holder === "rebel" && p.king) out.push({ label: "Its walls", n: Math.ceil((d.need ?? 12) * 0.6) }, { label: `${G.short(p.king)}'s might`, n: s.men[p.king].might });
  else { out.push({ label: "Its walls and men", n: d.need ?? 0 }); const many = held(s).length + Object.values(e.places).filter((x) => x.holder === "empty").length; if (many >= 2) out.push({ label: "The towns you've taken already", n: Math.min(5, many - 1) }); }
  if (d.league && p.holder === "free") { const o = leagueFree(s).filter((x) => x !== target).length; if (o) out.push(e.split > e.turn ? { label: "The league is busy with the Lucanians", n: 0 } : { label: "The league marches to help", n: Math.min(3, o) }); const ex = Object.values(s.men).filter((m) => m.status === "exile" && !Object.values(e.places).some((q) => q.king === m.id)).length; if (ex && target === "croton") out.push({ label: "Men you exiled", n: Math.min(3, ex) }); }
  if (d.ring >= 2 && !d.carthage && e.places.messana.holder === "you") out.push({ label: "You hold the strait", n: -2 });
  if (target === "rhegium" && ["you", "ally"].includes(e.places.locri.holder)) out.push({ label: "Locri lets you land", n: -2 });
  if (p.weak) out.push({ label: "A gate left open", n: -p.weak });
  return out;
}
export const needOf = (s: State, target: string) => Math.max(4, sum(needParts(s, target)));
export const reachable = (s: State, place: string) => { const d = PLACES[place], e = emp(s); if (d.found) return s.ships >= 4; if (d.ring === 1 || d.carthage) return true; if (d.ring === 2) return s.ships >= 4; return NEAR.some(([a, b]) => (a === place || b === place) && ["you", "ally"].includes(e.places[a === place ? b : a].holder)); };
export interface Pv { ok: boolean; why?: string; total?: number; need?: number; result: "sure" | "close" | "price" | "fail" | "steady"; parts?: string; gives: string[]; bad?: string[]; note?: string }
export function preview(s: State, id: string, spot: string): Pv {
  const no = (why: string): Pv => ({ ok: false, why, result: "fail", gives: [] }), e = emp(s), [k, a] = spot.split(":"), back_ = s.backing[spot] ?? 0, me = id === YOU, m = s.men[id], silver = back_ ? ` + ${back_} silver` : "";
  if (me && s.hurt > s.t) return no("You're wounded."); if (!me && m.hurt > s.t) return no("He's wounded.");
  if (!me && k !== "post" && m.mood === "afraid") return no("He won't leave the city.");
  if (k === "gov") {
    if (me) return no("You can't rule from there."); if (e.places[a].holder !== "you") return no("It isn't yours."); const f = farChain(s, id, a);
    return { ok: true, result: "steady", gives: [`Silver +${PLACES[a].silver}`], bad: f <= 0 ? ["Only his heart would hold him there"] : undefined };
  }
  if (k === "post") {
    if (a === "door") return { ok: true, result: "steady", gives: [me ? "Guard +3" : `Guard ${G.sgn(G.doorMight(s, id))}`] }; if (a === "spies") return { ok: true, result: "steady", gives: [G.skillIn(s, id, "secrets") >= 4 ? "Two pairs of ears" : "One pair of ears"] };
    const y = cityYield(s, id); return { ok: true, result: "steady", gives: [`Silver +${y.silver}`, ...(y.people ? ["People +1"] : [])] };
  }
  if (k === "job") { const j = e.jobs.find((x) => x.uid === a); if (!j) return no("It's over."); const d = jobDef(j), n = G.skillIn(s, id, d.skill), total = n + back_, rr = { ...roles(s), M: id, ...(j.q ? { Q: j.q } : {}) }; return { ok: true, total, need: j.need, result: total >= j.need ? "sure" : total === j.need - 1 ? "price" : "fail", parts: `${G.SKILL_NAME[d.skill]} ${n}${silver}`, gives: fxText(s, total >= j.need - 1 ? d.win : d.lose, rr), note: total === j.need - 1 ? "He'll manage it, but it will cost 2 more silver." : undefined }; }
  if (k === "talk") { const d = PLACES[a], mine = e.places[a].holder === "ally"; if (mine && e.places[a].patron === id) return no(me ? "They listen to you already." : "They listen to him already."); if (!mine && !reachable(s, a)) return no("You've no friend near enough."); const n = G.skillIn(s, id, "tongue"), g = Math.floor(e.name / 2), total = n + g + back_, need = mine ? 5 : talkNeed(s, a); return { ok: true, total, need, result: total >= need ? "sure" : "fail", parts: `Tongue ${n} + your good name ${g}${silver}`, gives: total >= need ? [`${d.name} listens to ${me ? "you" : "him"}`, ...(me ? [] : [`${G.short(id)}: might +1`]), ...(mine && s.men[e.places[a].patron!]?.status === "table" ? [`${G.short(e.places[a].patron!)}: heart −1, might −1`] : [])] : ["Good name −1"] }; }
  if (k === "found") { const d = PLACES[a], n = G.skillIn(s, id, "silver"); if (s.ships < 4) return no("You need 4 ships."); if (s.silver - spent(s) < d.found!) return no(`Needs ${d.found} silver.`); return { ok: true, result: n >= 2 ? "sure" : "fail", total: n, need: 2, parts: `Silver ${n}`, gives: n >= 2 ? [`A new city: ${d.name}`, `Silver −${d.found}`] : ["Silver −2"] }; }
  if (k === "war") {
    if (a !== "carthage" && !reachable(s, a)) return no(PLACES[a].ring === 2 ? "You need 4 ships." : "You need a town or a friend next to it first."); if (a !== "carthage" && !["free", "rebel", "carthage"].includes(e.places[a].holder)) return no("You're not at war with it.");
    if (a === "carthage" && !e.carth.here) return no("They haven't landed.");
    const n = G.skillIn(s, id, "war") + (me && G.mine(s, "relentless") ? 1 : 0), total = s.army + n + back_, need = needOf(s, a), close = W.isClose(a, total - need);
    return { ok: true, total, need, result: close ? "close" : total >= need ? "sure" : "fail", parts: `Army ${s.army} + War ${n}${silver}`, gives: close || total >= need ? [a === "carthage" ? "Carthage goes home" : `${PLACES[a].name} is yours to deal with`] : ["Army −3"], note: close ? "This one will be fought out, and can be lost." : undefined };
  }
  return no("No.");
}
export const talkNeed = (s: State, a: string) => (PLACES[a].talk ?? 9) + (s.dread >= 6 ? 2 : 0) + Math.max(0, friends(s) - 1);
export const friends = (s: State) => Object.values(emp(s).places).filter((x) => x.holder === "ally").length;
/** The more friends you have, the better your name has to be: 3 for the first, and one more for every two after that. The newest go first. */
export const friendNeed = (s: State, place: string) => 3 + Math.floor((Object.values(emp(s).places).filter((p) => p.holder === "ally" && !p.king).sort((a, b) => a.since - b.since || a.id.localeCompare(b.id)).findIndex((p) => p.id === place) + 1) / 2);
/** Send a man. A governor has to answer the call home first, and he may not. Returns why not, or null. */
export function send(s: State, id: string, spot: string | null): string | null {
  const e = emp(s), was = placeOf(s, id);
  if (spot) { const pv = preview(s, id, spot); if (!pv.ok) return pv.why ?? "He can't."; }
  if (was && spot === `gov:${was}`) return null;
  if (was && e.places[was].since < e.turn && !recall(s, id)) return null;
  const old = G.postOf(s, id); delete s.plan[id]; if (old) s.posts[old] = null;
  if (!spot) { recount(s); return null; }
  const [k, a] = spot.split(":");
  if (k === "post") { s.posts[a] = id; recount(s); return null; }
  const there = Object.keys(s.plan).find((o) => s.plan[o] === spot || (k === "war" && s.plan[o].startsWith("war:")));
  if (k === "war" || k === "talk") for (const o of Object.keys(s.plan)) if (s.plan[o] === `${k === "war" ? "talk" : "war"}:${a}`) delete s.plan[o]; // an envoy and an army don't go to the same town
  if (there) { if (k === "gov" && e.places[a].since < e.turn && !recall(s, there)) return null; delete s.plan[there]; }
  s.plan[id] = spot;
  if (k === "gov") { e.places[a].since = e.turn; e.places[a].drift = 0; s.flags[`left_${id}`] = G.reading(s, id).label.replace(/"/g, ""); }
  recount(s); return null;
}
/** You write to him to come home. True if he does. */
export function recall(s: State, id: string): boolean {
  const e = emp(s), pl = placeOf(s, id)!, p = e.places[pl], h = farHold(s, id, pl), c = C.crownOf(s);
  if (p.drift >= 2 || h <= -3 || (c?.who === id && !c.ear && c.men.length + c.spears >= 2 && h <= 3)) { C.crown(s, id, pl, true, c?.who === id ? c.men : []); return false; }
  if (p.drift === 1) { G.feel(s, id, -1, "you called him home, and he knew why"); step(s, { kind: "home", who: id, title: `${G.short(id)} comes home`, text: "He took his time over it. When he came down the plank he looked at your face, and then at the guards.", good: true }); }
  delete s.plan[id]; p.drift = 0; s.men[id].seen = s.t; e.ears = e.ears.filter((x) => x !== pl);
  return true;
}

// ---------- effects ----------
const roles = (s: State): Record<string, string> => { const w = [...G.table(s)].sort((a, b) => s.men[a].love - s.men[b].love)[0]; return w ? { W: w } : {}; };
const OWN: Record<string, (s: State, e: Empire, a: any, b: any, id: string) => void> = {
  name: (_s, e, a) => { e.name = clamp(e.name + a, 0, 10); }, able: (_s, e, a) => { e.boy.able = clamp(e.boy.able + a, 0, 6); }, boy: (_s, e, a) => { e.boy.heart = clamp(e.boy.heart + a, -5, 5); },
  drift: (s, e, _a, b, id) => { const p = placeOf(s, id); if (p) e.places[p].drift = clamp(e.places[p].drift + b, 0, 2); }, carth: (_s, e, a) => { e.carth.force = clamp(e.carth.force + a, -6, 6); }, next: (_s, e, a) => { if (!e.carth.here) e.carth.next = Math.max(e.turn + 1, e.carth.next + a); },
  split: (_s, e, a) => { e.split = e.turn + a; }, comehome: (s, e, _a, _b, id) => { const p = placeOf(s, id); if (p) { delete s.plan[id]; e.places[p].drift = 0; s.men[id].seen = s.t; } }, loose: (s, _e, _a, _b, id) => { s.men[id].hostage = false; s.men[id].bound = false; }, unhostage: (s, _e, _a, _b, id) => { s.men[id].hostage = false; }, bound: (s, _e, _a, _b, id) => { s.men[id].bound = true; },
  weak: (_s, e, _a, b, id) => { e.places[id].weak += b; }, cw: (_s, e, a, b) => { e.carth.weights[a] = Math.max(0, e.carth.weights[a] + b); }, owned: (_s, e) => { e.carth.owned = true; e.carth.weights.suniatus += 1; }, refound: (s_, e) => { const p = Object.values(e.places).find((x) => x.holder === "empty"); if (p) befriend(s_, p.id, YOU); }, stable: (_s, e) => { e.stable += 1; },
  leave: (s, e, _a, _b, id) => { const p = e.places[id]; if (p.holder === "ally") { p.holder = "free"; p.patron = undefined; tell(s, `${PLACES[id].name} dropped you.`, true); } }, friend: (s, _e, _a, b, id) => befriend(s, id, b),
};
export function fxText(s: State, fx: Fx[], r: Record<string, string> = {}): string[] {
  const out: string[] = [], nm = (k: any) => { const id = r[k] ?? k; return MEN[id] ? G.short(id) : PLACES[id]?.name ?? ""; };
  for (const f of fx) { const [k, a, b] = f as [string, any, any];
    if (k === "name") out.push(`Good name ${G.sgn(a)}`); else if (k === "able") out.push("Your son learns"); else if (k === "boy") out.push(a > 0 ? "Your son is closer to you" : "Your son is colder to you");
    else if (k === "drift") out.push(b > 0 ? `${nm(a)} is a little less yours` : `${nm(a)} is a little more yours`); else if (k === "carth") out.push(`Carthage's next army ${G.sgn(a)}`); else if (k === "next") out.push(a > 0 ? `Carthage comes ${a * 2} years later` : "Carthage comes two years sooner");
    else if (k === "split") out.push(`The league can't help its towns for ${a * 2} years`); else if (k === "comehome") out.push(`${nm(a)} comes home`); else if (k === "loose") out.push(`${nm(a)} has no family left in Syracuse`); else if (k === "unhostage") out.push("One bond gone: his son"); else if (k === "bound") out.push("Two links: marriage");
    else if (k === "weak") out.push(`${nm(a)} is ${b} easier to take`); else if (k === "cw") out.push(`${RIVALS.find((x) => x.id === a)!.name} ${b > 0 ? "rises" : b < -4 ? "is finished" : "falls back"} in Carthage`); else if (k === "owned") out.push("You can ruin Suniatus whenever you like"); else if (k === "refound") out.push("Their town stands again, as a friend"); else if (k === "stable") out.push("Better horses for the Games"); else if (k === "leave") out.push(`${nm(a)} leaves you`); else if (k === "friend") { if (r[b]) out.push(r[b] === YOU ? `${nm(a)} listens to you` : `${nm(a)} listens to ${G.short(r[b])} from now on`); else out.push(`${nm(a)} listens to whoever went`); }
    else if (k === "love" && a === "W") out.push("The coldest heart at your table +1"); else if (k === "kin" && a < 0) out.push("One family forgives you"); else if (k === "enemies") { if (r.A && r.B) out.push(`${nm("A")} and ${nm("B")} become enemies`); } else if (k === "loveId" && s.men[a]?.status !== "table") continue; else out.push(...G.fxText(s, [f], r)); }
  return out.filter((x, i, l) => x && l.indexOf(x) === i);
}
export function apply(s: State, fx: Fx[], r: Record<string, string> = {}, why = "what you decided") {
  const e = emp(s);
  for (const f of fx) { const [k, a, b] = f as [string, any, any], id = r[a] ?? a; if (OWN[k]) OWN[k](s, e, a, r[b] ?? b, id); else if (k === "enemies" && !(r.A && r.B)) continue; else if (["kill", "exile", "execute"].includes(k)) { const p = placeOf(s, id); G.apply(s, [f], r, why); if (p) e.places[p].drift = 0; } else G.apply(s, [f], r, why); }
  for (const x of s.story.slice(-8)) x.text = x.text.replace("He went to Carthage.", "He went to Croton.");
  if (e.works.includes("gymnasia")) s.people = Math.max(4, s.people);
}

// ---------- the start of two years ----------
/** Every other time an errand comes round it's told in other words. */
const twice = (e: Empire, id: string) => { const n = e.used[`n_${id}`] ?? 0; e.used[`n_${id}`] = n + 1; return n % 2 === 1; };
/** What your spies count now. A man you have only just sent off still counts, unless you knew about him: otherwise you could find a plotter by sending men away and watching the number. */
export function recount(s: State) { const e = emp(s), p = s.plot; if (!p) return; const gone = p.members.filter((id) => { const q = placeOf(s, id); return q && e.places[q].since === e.turn && !p.known.includes(id) && s.men[id].status === "table"; }); p.reported = plotNow(s) + gone.reduce((a, id) => a + G.brings(s, id), 0); }
function open(s: State) {
  const e = emp(s); e.pending = ""; e.orders = 2; s.decreeUsed = false; e.hires = 0; s.backing = {}; e.letters = []; e.jobs = [];
  s.flags.start = { ...s.posts }; s.flags.cands = [...s.pool].map((x) => [G.rnd(s), x] as [number, string]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
  if (s.plot) s.plot.reported = plotNow(s);
  if (e.turn >= LAST) { e.scenes.push(E.deathbed(s, false)); return; }
  mail(s); if (e.crown?.ear && C.crownOf(s)) for (const id of G.table(s)) if (placeOf(s, id)) G.see(s, id);
  const ok = Object.values(JOBS).filter((j) => (j.from ?? 0) <= e.turn && (j.to ?? 99) >= e.turn && !(j.once && e.used[j.id] !== undefined) && !(e.used[j.id] > e.turn - 4) && !j.asks && (!j.place || e.places[j.place].holder === "you") && (!j.kin || s.kin > 0) && !(j.id === "exiles" && !Object.values(s.men).some((m) => m.status === "exile")) && !(j.id === "suniatus" && e.carth.weights.suniatus <= 0) && !(j.id === "gauls" && e.turn < 4));
  for (let i = 0; i < 2 && ok.length; i++) { const once = ok.filter((j) => j.once), from = once.length && G.rnd(s) < 0.65 ? once : ok, j = pick(s, from); ok.splice(ok.indexOf(j), 1); const more = twice(e, j.id); e.used[j.id] = e.turn; e.jobs.push({ uid: `${j.id}-${e.turn}`, id: j.id, need: j.need + (e.turn >= 6 && j.need <= 4 ? 1 : 0), more }); }
  // the more towns you've let go free, the likelier it is that one of them needs you
  const fr = Object.values(e.places).filter((p) => p.holder === "ally" && !p.king && p.since < e.turn);
  if (fr.length && G.rnd(s) < fr.length * 0.24) { const q = pick(s, fr).id, can = Object.values(JOBS).filter((j) => j.asks?.includes(q) && !(e.used[j.id] > e.turn - 3)); if (can.length) { const j = pick(s, can); const more = twice(e, j.id); e.used[j.id] = e.turn; e.jobs.push({ uid: `${j.id}-${e.turn}`, id: j.id, need: j.need + (e.turn >= 7 ? 1 : 0), q, more }); } }
  W.setFoe(s);
  if (!e.carth.here && e.turn >= e.carth.next) { e.carth.here = true; const g = govOf(s, "acragas"); e.scenes.push({ kind: "carthage", art: "camp", title: `${G.foe(s)} has landed`, roles: {}, text: `${G.foe(s)} has come ashore in the west with an army ${carthForce(s)} strong. ${e.places.acragas.holder === "you" ? (g ? `${G.short(g)} has been burning the farms in front of him, from Acragas.` : "Acragas is yours, and there's nobody in it.") : e.places.lilybaeum.holder === "you" ? "He came past Lilybaeum in the dark, and he's between it and you." : e.places.acragas.holder === "ally" ? "Acragas has shut its gates and is waiting to see what you do." : "There's nothing of yours between him and the coast road."}\n\nIf nobody meets him in the field this time, he'll take the first town he comes to.`, options: [{ label: "Look at the map", fx: [] }] }); tell(s, "Carthage came back.", true); }
  if (e.turn === 1 && !e.oracle) { const o = COURT.oracle; e.oracle = true; e.scenes.push({ kind: "oracle", title: o.title, art: o.art, text: o.text, source: o.source, history: true, roles: {}, options: o.options }); }
  if (e.turn >= 2 && e.turn % 4 === 2) e.scenes.push(games(s));
  if (e.poems >= 2 && e.turn >= 9 && !e.used.tragedy) { e.used.tragedy = e.turn; const g = COURT.tragedy; e.scenes.push({ kind: "tragedy", title: g.title, art: g.art, source: g.source, history: true, text: g.text, roles: {}, options: [{ label: "Send it to Athens", fx: [], hint: e.poems >= 3 ? "It's good enough to win" : "It might win" }, { label: "Put it in a drawer", fx: [], after: "It's in the drawer with your will. You take it out sometimes and change a word." }] }); }
  const c = court(s); if (c) e.scenes.push(c);
}
function why(s: State, id: string, pl: string): Letter["why"] { const p = emp(s).places[pl]; return p.drift >= 1 ? "drift" : G.has(s, id, "greedy") && G.rnd(s) < 0.6 ? "greed" : G.rnd(s) < 0.18 ? "luck" : ""; }
function mail(s: State) {
  const e = emp(s), said = (s.flags.eheard ??= []) as string[], c = C.crownOf(s);
  for (const p of held(s)) {
    const d = PLACES[p.id], id = govOf(s, p.id); if (!id) continue;
    const w = e.turn === p.since ? "" : why(s, id, p.id), owed = d.silver, sent = Math.max(0, owed - (w === "drift" ? (p.drift >= 2 ? 99 : 1) : w ? 1 : 0)), h = farHold(s, id, p.id), m = s.men[id], plotting_ = c?.who === id && !c.ear;
    const flat = m.liar || G.has(s, id, "charming"), tone: Tone = p.since >= e.turn - 1 && !w && h > 0 ? "arrived" : w === "drift" ? (p.drift >= 2 ? "excuse" : "sweet") : w === "luck" ? "luck" : w === "greed" ? "greed" : h <= 0 || plotting_ ? "sweet" : flat && G.rnd(s) < 0.5 ? "sweet" : m.love >= 1 ? "honest" : "stiff";
    const own = (LET.byman[id]?.[tone] ?? []).filter((x: string) => !said.includes(x)), gen = LET[tone].filter((x: string) => !said.includes(x)), from = own.length && G.rnd(s) < 0.6 ? own : gen.length ? gen : LET[tone], t = pick(s, from) as string; said.push(t); s.silver += sent;
    const riv = Object.keys(s.plan).find((o) => o !== id && placeOf(s, o) && nextTo(placeOf(s, o)!, p.id) && G.isRival(s, o, id) && e.places[placeOf(s, o)!].drift === 0);
    let sure = "";
    if (e.ears.includes(p.id) || riv) {
      m.seen = s.t; m.wantKnown = true; if (plotting_ && e.ears.includes(p.id)) { c.known = true; for (const x of c.men) { const q = T.tied(s, id, x); if (q) q.known = true; } } for (const q of T.tiesOf(s, id)) q.known = true;
      const st = plotting_ && c.known ? `He means to be a king. ${c.men.length ? `${c.men.map(G.short).join(" and ")} ${c.men.length > 1 ? "are" : "is"} with him.` : "Nobody has joined him yet."}` : p.drift >= 1 || h <= 0 ? (p.drift >= 2 ? "He's stopped being yours. If you called him home he wouldn't come." : "He's stopped being yours. He'd still come home if you called him.") : h === 1 ? "He's yours, but it wouldn't take much." : "He's yours.";
      sure = `${riv && !e.ears.includes(p.id) ? `${G.short(riv)}, who hates him, writes from next door` : "Your ears in his house"}: ${w === "luck" ? "the bad luck was real. " : w === "greed" ? "he keeps a little for himself, and that's all it is. " : ""}${st}`; }
    e.letters.push({ place: p.id, who: id, text: fill(t, { P: p.id }), tone, sent, owed, why: w, sure: sure || undefined });
  }
  e.ears = [];
}
function games(s: State): EScene {
  const e = emp(s), g = COURT.games, n = Math.floor(e.turn / 4), good = e.name + e.stable * 2 - Math.floor(s.dread / 3) >= 4;
  return { kind: "games", art: "palm", title: g.title[n % g.title.length], text: g.text, source: g.source, history: true, roles: {}, options: [
    { label: g.teams.label, cost: 3, fx: [["silver", -3], ["name", good ? 2 : -1]], after: (good ? g.teams.after_good : g.teams.after_bad)[n % 4], hint: good ? "The Greeks like you well enough to cheer" : "The Greeks would be glad to see you lose" },
    { label: g.poems.label, cost: 1, fx: [["silver", -1], ["name", [-2, 0, 2, 1][Math.min(3, e.poems)]]], after: g.poems.after[Math.min(2, e.poems)], hint: e.poems ? "They're better than they were" : "Everyone at your table says that they're good", go: "poem" },
    { label: g.gift.label, cost: 2, fx: [["silver", -2], ["name", 1]], after: g.gift.after[Math.min(3, e.golds ?? 0)], go: "gold" }, { label: g.stay.label, fx: [], after: g.stay.after[n % g.stay.after.length] }] };
}
function court(s: State): EScene | null {
  const e = emp(s), t = G.table(s), cands: { a: any; r: Record<string, string>; w: number }[] = [];
  const fit = (c: any, id: string) => { const p = placeOf(s, id), m = s.men[id]; return !(c.id && c.id !== id) && !(c.away && !p) && !(c.home && p) && !(c.at && p !== c.at) && !(c.ringMin && (!p || PLACES[p].ring < c.ringMin || e.places[p].since > e.turn - 2)) && !(c.driftMin && (!p || e.places[p].drift < c.driftMin)) && !(c.loveMin !== undefined && m.love < c.loveMin) && !(c.loveMax !== undefined && m.love > c.loveMax) && !(c.mightMin && m.might < c.mightMin) && !(c.hostage && !m.hostage) && !(c.best && !c.best.includes(best(id))); };
  for (const a of COURT.scenes) {
    if (e.used[a.id] !== undefined && (a.once || e.turn - e.used[a.id] < 5)) continue;
    if (a.boyscene) { if (a.turn === e.turn) cands.push({ a, r: {}, w: 99 }); continue; }
    if ((a.min ?? 1) > e.turn || (a.max ?? 99) < e.turn || (a.nameMax ?? 99) < e.name || (a.silverMax ?? 99) < s.silver) continue;
    if (a.place && Object.entries(a.place).some(([p, hs]) => !(hs as string[]).includes(e.places[p].holder))) continue;
    if (a.exiled && !Object.values(s.men).some((m) => m.status === "exile")) continue;
    if (a.carth && !(e.carth.weights[a.carth] > 0 && !e.carth.here)) continue;
    const r: Record<string, string> = roles(s);
    if (a.anyEmpty) { const p = Object.values(e.places).find((x) => x.holder === "empty"); if (!p) continue; r.R = p.id; }
    if (a.placeFree) { const p = a.placeFree.find((x: string) => e.places[x].holder === "free"); if (!p) continue; r.Q = p; }
    if (a.A) { const f = t.filter((id) => fit(a.A, id)); if (!f.length) continue; r.A = pick(s, f); if (placeOf(s, r.A)) r.P = placeOf(s, r.A)!; }
    if (a.B) { const f = t.filter((id) => id !== r.A && fit(a.B, id)); if (!f.length) continue; r.B = pick(s, f); }
    cands.push({ a, r, w: (a.prio ?? 5) + G.rnd(s) * 6 - (e.used[a.id] !== undefined ? 3 : 0) });
  }
  const b = cands.sort((x, y) => y.w - x.w)[0]; if (!b) return null; const { a, r } = b; e.used[a.id] = e.turn;
  return { kind: "court", id: a.id, art: a.art, title: fill(a.title, r), text: fill(a.text, r), source: a.source, history: a.kind === "history", roles: r, who: [r.A, r.B].filter(Boolean), options: a.options.map((o: any) => ({ ...o, label: fill(o.label, r), after: fill(o.after ?? "", r) })) };
}

// ---------- answering ----------
export const blocked = (s: State, o: Opt) => o.blocked ?? (o.cost && s.silver < o.cost ? `Needs ${o.cost} silver` : "");
/** Battles, verdicts and broken oaths wait in the first act's own queue. They're answered first. */
export const coreScene = (s: State) => s.scenes[0] ?? null;
export function choose(s: State, i: number) {
  const e = emp(s); if (s.scenes.length && !answered(s)) { G.choose(s, i); W.afterFight(s); recount(s); return; }
  const sc = e.scenes[0]; if (!sc || sc.result !== undefined) return; const o = sc.options[i]; if (!o || blocked(s, o)) return;
  s.inputs.push({ k: "echoose", i });
  if (sc.kind === "begin" || sc.kind === "carthage") { e.scenes.shift(); return settle(s); }
  if (sc.kind === "fate") return W.fateChoice(s, sc, i);
  if (sc.kind === "crown") return C.crownChoice(s, sc, i);
  if (sc.kind === "accuse") return C.accuseChoice(s, sc, i);
  if (sc.kind === "deathbed") { E.reckonEnd(s, o.go!); e.scenes = []; return; }
  if (sc.kind === "tragedy") {
    if (i === 1) { sc.result = o.after!; tell(s, "You put your play in a drawer."); return; }
    const win = e.poems >= 3 || G.rnd(s) < 0.5; sc.result = win ? COURT.tragedy.win : COURT.tragedy.lose; if (win) { apply(s, [["name", 3]]); sc.resultFx = ["Good name +3", "You've beaten your betters"]; s.flags.tragedy = true; tell(s, "Your play won the prize at Athens.", true); } else tell(s, "Your play came third at Athens."); return;
  }
  sc.resultFx = fxText(s, o.fx, sc.roles); apply(s, o.fx, sc.roles, `what you said about "${sc.title.toLowerCase()}"`);
  if (sc.kind === "prisoner" && o.go === "pardon") {
    const id = sc.roles.A, m = s.men[id]; m.status = "table"; m.love = 2; m.might = 2; m.owes = 2; m.seen = s.t; e.name = clamp(e.name + 1, 0, 10); sc.resultFx = [`${G.short(id)} is at your table`, "Good name +1"]; tell(s, `You pardoned ${G.name(id)}, who'd been a king.`, true);
    for (const x of G.table(s)) { const p = placeOf(s, x); if (p && farHold(s, x, p) <= 0) e.places[p].drift = Math.min(2, e.places[p].drift + 1); }
  }
  if (o.go === "poem") e.poems++; if (o.go === "gold") e.golds = (e.golds ?? 0) + 1;
  tell(s, sc.kind === "foiled" ? `They came for you, and failed. You ${["killed", "exiled", "pardoned"][i]} them.` : `${sc.title.replace(/[.?]$/, "")}. ${(o.after ?? "").split(/(?<=\.) /)[0]}`, sc.kind === "foiled"); sc.result = o.after ?? "";
}
/** What came of your last answer is read before anything it set going (a broken oath, say). */
export const answered = (s: State) => emp(s).scenes[0]?.result !== undefined;
export function next(s: State) {
  const e = emp(s); if (s.scenes.length && !answered(s)) { G.next(s); if (s.scenes.length) return; s.phase = "plan"; return settle(s); }
  if (answered(s)) { e.scenes.shift(); s.inputs.push({ k: "enext" }); }
  if (s.scenes.length) return;
  if (s.flags.tragedy === true) { s.flags.tragedy = "won"; e.scenes = [E.deathbed(s, true)]; return; } settle(s);
}
export function settle(s: State) { const e = emp(s); if (e.scenes.length || s.scenes.length || e.over) return; s.phase = "plan"; if (e.pending === "rest") { e.pending = ""; rest(s); } else if (e.pending === "open") { e.pending = ""; turn(s); } }

// ---------- orders: the same bonds, twice in two years ----------
const asOne = <T,>(s: State, f: () => T): T => { s.decreeUsed = false; const b = s.backing; s.backing = {}; try { return f(); } finally { s.backing = b; } };
export function orderInfo(s: State, d: Decree) {
  const e = emp(s), far = !!placeOf(s, d.who), none = { ok: false, cost: 0, gives: [] as string[] };
  if (e.orders <= 0) return { ...none, why: "You've given both your orders." };
  if (far && !["honour", "hostage", "kill"].includes(d.kind)) return { ...none, why: "He'd have to be here. Call him home first." };
  if (d.kind === "raise" && s.men[d.who]?.status === "table") return { ...none, why: "He has a chair." };
  const i = asOne(s, () => G.decreeInfo(s, d)); if (i.ok && s.silver - spent(s) < i.cost) return { ...i, ok: false, why: `Needs ${i.cost} silver.` };
  if (far && d.kind === "kill" && i.ok && s.men[d.who].seen < s.t) return { ...i, ok: false, why: "Not from here. You'd need ears in his house." };
  return d.kind === "example" ? { ...i, gives: i.gives.map((x) => x.replace("for a year", "for two years")) } : i;
}
export function order(s: State, d: Decree): Step | null {
  const e = emp(s); if (!orderInfo(s, d).ok) return null; const far = placeOf(s, d.who), x = asOne(s, () => G.decree(s, d)); if (!x) return null; e.orders--; s.decreeUsed = false;
  if (far && s.men[d.who].status !== "table") { e.places[far].drift = 0; e.places[far].bare = 0; e.name = clamp(e.name - 1, 0, 10); x.text = "They did it at dinner. It took nine days for the news to reach you."; x.delta = [...(x.delta ?? []), "Good name −1", `${PLACES[far].name} has nobody in it`]; }
  if (far && d.kind === "honour") e.places[far].drift = Math.max(0, e.places[far].drift - 1);
  recount(s);
  if (d.kind === "example") { e.name = clamp(e.name - 2, 0, 10); s.flags.quiet = s.t + 1; }
  return x;
}
export const callInfo = G.callInfo;
export function call(s: State, id: string, c: "truth" | "walk" | "small"): Step | null {
  const far = placeOf(s, id), e = emp(s); if (!far || c !== "walk") { const x = G.callIn(s, id, c); recount(s); return x; }
  const m = s.men[id]; if (!G.callInfo(s, id, c).ok) return null; m.owes--; s.inputs.push({ k: "ecall", id }); const p = e.places[far], cr = C.crownOf(s), n = G.short(id); m.seen = s.t;
  if (cr?.men.includes(id)) { cr.men = cr.men.filter((x) => x !== id); cr.known = true; p.drift = 0; const q = T.tied(s, id, cr.who); if (q) q.known = true; return { kind: "call", who: id, other: cr.who, title: `${n} remembers what he owes`, text: `He came over himself, in a fishing boat. He'd married his daughter into ${G.short(cr.who)}'s house, he said, and he'd only found out afterwards what it was for.`, delta: [`${G.short(cr.who)} means to be a king`, `${n} is out of it`], good: true }; }
  if (p.drift > 0) { p.drift = 0; G.feel(s, id, 1, "you gave him a way out"); return { kind: "call", who: id, title: `${n} remembers what he owes`, text: "You sent him the account, copied out in your own hand. The next ship brought all the silver, and a little over.", delta: ["He's yours again, for now"], good: true }; }
  G.feel(s, id, -2, "you accused him, and he'd done nothing"); return { kind: "call", who: id, title: `${n} doesn't understand`, text: "He wrote back the same day and sent his accounts. There was nothing wrong with them.", delta: ["He's done nothing", "Heart −2"], good: false };
}
/** Money and rumours in Carthage. One order. */
export function carthInfo(s: State, who: string, k: "pay" | "accuse") { const e = emp(s), sp = s.posts.spies, sk = sp && !G.away(s, sp) ? G.skillIn(s, sp, "secrets") : 0, c = k === "pay" ? 3 : 2; const why = e.orders <= 0 ? "You've given both your orders." : e.carth.here ? "They've landed." : e.carth.weights[who] <= 0 ? "He's finished." : s.silver - spent(s) < c ? `Needs ${c} silver.` : k === "accuse" && sk < 3 ? "Needs a man at the ears with Secrets 3." : ""; return { ok: !why, why }; }
export function meddle(s: State, who: string, k: "pay" | "accuse"): Step | null {
  if (!carthInfo(s, who, k).ok) return null; const e = emp(s), n = RIVALS.find((x) => x.id === who)!.name; e.orders--; s.inputs.push({ k: "meddle", who, w: k });
  if (k === "pay") { s.silver -= 3; e.carth.weights[who] += 1; W.setFoe(s); return { kind: "carth", title: `${n} has found some money`, text: "He's paid for a new quay with his name on it. In Carthage nobody asks where a man gets his money.", delta: [`${n} rises in Carthage`], good: true }; }
  s.silver -= 2; e.carth.weights[who] = Math.max(0, e.carth.weights[who] - 1); W.setFoe(s); return { kind: "carth", title: `A story about ${n}`, text: "It was a story about public money, and people believed it. Your man thinks that it may have been true.", delta: [`${n} falls back in Carthage`], good: true };
}

// ---------- two years pass ----------
export function pass(s: State) {
  const e = emp(s); if (e.scenes.length || e.over || s.trial || s.scenes.length || e.pending) return; s.inputs.push({ k: "pass", plan: { ...s.plan }, posts: { ...s.posts }, backing: { ...s.backing }, ears: [...e.ears] }); e.steps = [];
  s.silver = Math.max(0, s.silver - spent(s));
  const c = s.posts.treasury; if (c && !G.away(s, c)) { const y = cityYield(s, c); s.silver += y.silver; if (y.people) s.people = clamp(s.people + 1, 0, 10); step(s, { kind: "seat", who: c, title: "The city", text: ((xs: string[]) => xs[(e.used.cityline = (e.used.cityline ?? -1) + 1) % xs.length])(COURT.city[y.silver >= 3 ? (y.people ? "loved" : "rich") : G.has(s, c, "greedy") ? "greedy" : y.people ? "liked" : "poor"]), delta: [`Silver +${y.silver}`, ...(y.people ? ["People +1"] : [])], good: true }); }
  if (e.building) { const w = WORKS.find((x) => x.id === e.building)!; e.works.push(w.id); e.building = undefined; apply(s, w.fx); step(s, { kind: "work", title: w.name, text: w.after, delta: [w.does], good: true }); tell(s, `${w.name} ${w.id === "ear" ? "was" : "were"} finished.`, true); }
  // the war first, so that it goes as the map said it would
  const w = Object.keys(s.plan).find((id) => s.plan[id].startsWith("war:")); if (w) W.march(s, w, s.plan[w].slice(4));
  for (const j of e.jobs) {
    const spot = `job:${j.uid}`, id = Object.keys(s.plan).find((x) => s.plan[x] === spot), d = jobDef(j), r: Record<string, string> = { ...roles(s), ...(j.q ? { Q: j.q } : {}), ...(id ? { M: id } : {}) };
    if (!id) { apply(s, d.skip, r, d.title); step(s, { kind: "job", title: d.title, text: d.left, delta: fxText(s, d.skip, r), good: false }); continue; }
    const pv = preview(s, id, spot), won = pv.result !== "fail", me = id === YOU; if (pv.result === "price") s.silver = Math.max(0, s.silver - 2);
    const dl = fxText(s, won ? d.win : d.lose, r); apply(s, won ? d.win : d.lose, r, `how it went with "${d.title.toLowerCase()}"`); if (pv.result === "price") dl.push("Silver −2");
    if (won && d.star) { if (me) { s.guard = clamp(s.guard + 1, 1, 15); dl.push("Guard +1"); } else { G.grow(s, id, 1); dl.push(`${G.short(id)}: might +1`); } } if (!me) G.feel(s, id, won ? 1 : -1, won ? "you gave him something worth doing" : `he failed, and everybody knew`);
    step(s, { kind: "job", who: id, title: d.title, text: (won ? d.done : d.fail).replaceAll("{A2}", me ? "you" : "him").replace(/(^|[.?!] )\{A\}/g, (_m, p) => `${p}${me ? "You" : G.short(id)}`).replaceAll("{A}", me ? "you" : G.short(id)), delta: dl, good: won }); if (won && d.star) tell(s, `${d.title}: ${me ? "you" : G.short(id)} settled it.`);
  }
  for (const id of Object.keys(s.plan)) { const [k, a] = s.plan[id].split(":"), pv = k === "talk" || k === "found" ? preview(s, id, s.plan[id]) : null, me = id === YOU;
    if (k === "talk") { const p = e.places[a], d = PLACES[a]; if (pv!.result === "sure") { befriend(s, a, id); if (!me) G.feel(s, id, 1, `he won ${d.name}`); step(s, { kind: "town", who: id, title: `${d.name} listens to ${me ? "you" : G.short(id)}`, text: `${me ? "You" : G.short(id)} went to two dinners and a funeral, and lent somebody a small sum.`, delta: me ? [] : [`${G.short(id)}: might +1`], good: true }); tell(s, `${G.short(id)} talked ${d.name} into friendship.`, true); } else { e.name = clamp(e.name - 1, 0, 10); step(s, { kind: "town", who: id, title: `${d.name} says no`, text: "The assembly listened politely, and voted.", delta: ["Good name −1"], good: false }); } }
    if (k === "found") { const d = PLACES[a], ok = pv!.result === "sure"; s.silver = Math.max(0, s.silver - (ok ? d.found! : 2)); if (ok) { const p = e.places[a]; p.holder = "you"; p.since = e.turn; p.drift = 0; p.bare = -1; if (!me) { s.plan[id] = `gov:${a}`; s.flags[`left_${id}`] = G.reading(s, id).label.replace(/"/g, ""); } step(s, { kind: "town", who: id, title: `${d.name} is founded`, text: "There's a wall, a well and one street. The settlers have drawn lots for the houses.", delta: [`Silver −${d.found}`, me ? "It needs a governor" : `${G.short(id)} holds it`], good: true }); tell(s, `${G.short(id)} founded ${d.name} on the Adriatic.`, true); } else step(s, { kind: "town", who: id, title: "No city this time", text: "They built it on the side of the river that floods.", delta: ["Silver −2"], good: false }); }
  }
  e.pending = "rest"; settle(s);
}
export function back(s: State) { for (const id of Object.keys(s.plan)) if (!s.plan[id].startsWith("gov:")) delete s.plan[id]; }

// ---------- the rest of the two years ----------
function rest(s: State) {
  const e = emp(s); if (s.steps.length) e.steps.push(...s.steps.splice(0)); const went = new Set(Object.keys(s.plan)); back(s);
  if (e.carth.here) invade(s); if (e.over) return;
  const needs = Object.fromEntries(Object.keys(e.places).map((id) => [id, friendNeed(s, id)]));
  for (const p of Object.values(e.places)) { // friends, and the men far away
    const n = PLACES[p.id].name, need = needs[p.id];
    if (p.holder === "ally" && !p.king && p.patron && p.patron !== YOU && s.men[p.patron]?.status !== "table") {
      if (p.patron === "none") { p.holder = "free"; p.patron = undefined; step(s, { kind: "town", title: `${n} has gone its own way`, text: "Nobody came to them from you. They've elected some generals, and one of them is a man you exiled.".replace(/, and one.*/, Object.values(s.men).some((m) => m.status === "exile") ? ", and one of them is a friend of the men you exiled." : ", and they've closed the harbour at night."), good: false }); tell(s, `${n} dropped you.`, true); }
      else { step(s, { kind: "town", title: `${n} has nobody to talk to`, text: `${G.short(p.patron)} was their friend here, and he's gone. If you don't send them somebody else, they'll go too.`, good: false }); p.patron = "none"; } continue; }
    if (p.holder === "ally") { if ((e.name < need || s.dread >= 8) && !p.king) { p.calm = (p.calm ?? 0) + 1; if (p.calm >= 2) { p.holder = "free"; p.patron = undefined; p.calm = 0; step(s, { kind: "town", title: `${n} isn't your friend any more`, text: "Their envoys had been too busy to come, twice. Now they've written to say so.", good: false }); tell(s, `${n} dropped you.`, true); } else step(s, { kind: "town", title: `${n} was too busy to send anyone`, text: `They don't want to be seen with you. ${e.name < need ? `They need your good name to be ${need}, and it's ${e.name}` : "Your dread is 8 or more"}.`, good: false }); } else p.calm = 0; continue; }
    if (p.holder !== "you") continue; const id = govOf(s, p.id);
    if (!id) { p.bare++; if (p.bare >= 1) { p.holder = PLACES[p.id].carthage ? "carthage" : "free"; p.bare = 0; step(s, { kind: "town", title: `${n} has gone back to itself`, text: "There was nobody of yours in it. One morning they opened the assembly and elected some generals.", good: false }); tell(s, `You lost ${n}, because nobody was in it.`, true); } continue; }
    p.bare = 0; const m = s.men[id], away = e.turn - p.since, ring = PLACES[p.id].ring;
    if (away % 2 === 1) G.grow(s, id, G.has(s, id, "modest") ? 0 : 1);
    if (away === 0 && ["power", "respect", "silver"].includes(m.want)) G.feel(s, id, 1, `you gave him ${n}`); if (away === 0 && m.want === "safety" && ring >= 2) G.feel(s, id, -1, `you sent him to ${n}, and he was frightened`);
    if (ring >= 2 && away >= 2 && away % 2 === 0 && !G.has(s, id, "steadfast")) G.feel(s, id, -1, "he hasn't seen your face in years");
    const h = farHold(s, id, p.id); if (h < 0) p.drift += h <= -4 ? 2 : 1; else if (h >= 2) p.drift = Math.max(0, p.drift - 1);
    if (p.drift >= 3) C.crown(s, id, p.id, false);
  }
  if (e.places.tauromenium.holder === "you" && govOf(s, "tauromenium")) s.army = clamp(s.army + 1, 0, 20);
  for (const id of atHome(s)) { const m = s.men[id]; if (m.mood && m.love >= 1) delete m.mood; if (!G.postOf(s, id) && !went.has(id)) G.feel(s, id, G.has(s, id, "proud") ? -2 : -1, "two years with nothing to do"); else if (m.love > 1 && !G.has(s, id, "steadfast") && G.rnd(s) < 0.45) G.feel(s, id, -1, "gratitude fades"); }
  if (s.dread >= 6) G.table(s).filter((id) => s.men[id].love > 0 && G.rnd(s) < 0.35).forEach((id) => G.feel(s, id, -1, "he's tired of being afraid"));
  if (e.turn >= 7 && boyIn(e) && !s.flags.boywarn) { s.flags.boywarn = true; step(s, { kind: "note", title: "Your son", text: "He's clever, and he doesn't like you, and people have begun to stand near him. If there's a plot he'll bring 3 to it.", good: false }); }
  if (s.people > 6) s.people--; else if (s.people < 5 && s.dread < 7 && e.turn % 2) s.people++; if (s.dread > 5 || e.turn % 2) s.dread = clamp(s.dread - 1, 0, 10); if (s.guard > 5) s.guard--; if (e.name > 6) e.name--; if (e.works.includes("gymnasia")) s.people = Math.max(4, s.people);
  s.silver += sum(income(s)); if (s.silver < 0) { s.silver = 0; s.army = Math.max(0, s.army - 2); step(s, { kind: "note", title: "There's no money", text: "Two companies have gone home. They took their tents.", delta: ["Army −2"], good: false }); }
  sword(s); if (e.over) return; plotting(s); C.work(s);
  for (const id of G.table(s)) s.men[id].hist[s.t] = s.men[id].love;
  e.pending = "open"; settle(s);
}
function turn(s: State) { const e = emp(s); e.turn++; s.t++; open(s); }
function invade(s: State) {
  const e = emp(s), f = carthForce(s), F = G.foe(s), road = ["lilybaeum", "acragas", "tauromenium", "messana"].find((x) => ["you", "ally"].includes(e.places[x].holder));
  const leave = () => { e.carth.here = false; e.carth.lost = 0; e.carth.wars++; e.carth.next = e.turn + 4; };
  if (road && e.carth.lost < 2) {
    const p = e.places[road], g = govOf(s, road), n = PLACES[road].name; p.holder = road === "lilybaeum" ? "carthage" : "free"; p.king = undefined; p.drift = 0; if (g) { delete s.plan[g]; G.feel(s, g, -2, "you left him to face Carthage alone"); G.grow(s, g, -2); } e.carth.lost++;
    step(s, { kind: "siege", who: g ?? undefined, title: `${F} takes ${n}`, text: g ? `${G.short(g)} held it for three months. He came home with a hundred men.` : "Nobody was there to stop him.", good: false }); tell(s, `${F} took ${n}.`, true); return;
  }
  const w = [...atHome(s)].sort((a, b) => G.skillIn(s, b, "war") - G.skillIn(s, a, "war"))[0], d = s.army + s.walls + (w ? G.skillIn(s, w, "war") : 0) + Math.floor(s.people / 2);
  if (d >= f) { s.army = Math.max(0, s.army - 3); leave(); step(s, { kind: "siege", who: w, title: `${F} reaches the walls`, text: "He sat in front of them until the marsh made his men sick, and then he went home.", delta: ["Army −3"], good: true }); tell(s, `${F} came as far as the walls of Syracuse.`, true); return; }
  E.end(s, "carthage", "Syracuse falls", `${F} came to the walls, ${f} strong, and you had ${d}. The men who could have stopped him were in Italy, or on the Adriatic, or dead.\n\nHe came in by the gate on the harbour side. He'd been told that you could see the whole city from your house, and he went up to look.`);
}

// ---------- the knife at home ----------
const boyIn = (e: Empire) => e.turn >= 7 && e.boy.able >= 3 && e.boy.heart < 0;
/** The plot tonight: the men who are in the city, their silver, the families of the dead, and perhaps your son. */
export function plotParts(s: State): Part[] { const e = emp(s), p = s.plot; if (!p) return []; const out = p.members.filter((id) => !placeOf(s, id)).map((id) => ({ label: G.short(id), n: G.brings(s, id) })); if (p.silver) out.push({ label: "Their silver", n: p.silver }); if (s.kin) out.push({ label: "Families of the dead", n: s.kin }); if (boyIn(e)) out.push({ label: "Your son", n: 3 }); return out; }
export const plotNow = (s: State) => sum(plotParts(s));
function sword(s: State) {
  const e = emp(s), p = s.plot; if (!p) return; p.members = p.members.filter((id) => s.men[id].status === "table"); if (!p.members.length) { s.plot = null; return; }
  const here = p.members.filter((id) => !placeOf(s, id)); if (s.t - p.born < 2 || !here.length) return;
  for (const id of [...here]) if (id !== p.members[0] && s.men[id].love >= 1 && G.hold(s, id) >= 4) { const lead = p.members[0]; G.leavePlot(s, id); G.see(s, id); if (s.plot && !p.known.includes(lead)) p.known.push(lead); step(s, { kind: "plot", who: id, title: `${G.short(id)} comes to you at night`, text: `He'd sworn with them to kill you, and he couldn't do it. He says that ${G.name(lead)} is in it.`, good: true }); return; }
  const n = plotNow(s), g = G.guardNow(s), d = s.posts.door && p.members.includes(s.posts.door) ? s.posts.door : null, gd = d ? g - G.doorMight(s, d) : g, names = here.map(G.name).join(", ").replace(/, ([^,]*)$/, " and $1");
  if (n > gd) {
    if (G.mine(s, "actor") && !s.flags.eActed) { s.flags.eActed = true; step(s, { kind: "note", title: "They kill the wrong man", text: "He was sitting in your chair, in your cloak. You'd paid him to.", good: true }); return foil(s, here); }
    const at = s.posts.door, by = at && at !== YOU && !d && s.men[at].love >= 2 && !s.men[at].saved ? at : null, over = n - gd;
    if (by && over <= 4) { const m = s.men[by], dies = over >= 3; if (dies) G.fall(s, by); else { m.saved = true; m.scars.push("a scar from the stairs of your house"); G.feel(s, by, 1, "he took the blade meant for you"); } step(s, { kind: "plot", who: by, title: dies ? `${G.short(by)} died on your stairs` : `${G.short(by)} held the stairs`, text: `They came at night, ${n} strong against ${gd}. ${dies ? `He held them until your men came up from the harbour, and he was dead when they got there.` : `He wouldn't move, and he was cut across the face for it.`}`, good: !dies }); tell(s, dies ? `${G.name(by)} died on the stairs in your place.` : `${G.name(by)} held the stairs and saved your life.`, true); return foil(s, here); }
    if (!s.flags.eWounded && over <= 6) { s.flags.eWounded = true; s.hurt = s.t + 2; s.guard = Math.max(1, s.guard - 1); step(s, { kind: "plot", title: "They stabbed you, and you lived", text: `They came at night, ${n} strong against ${gd}. In the dark the second of them struck the first. You'll be in bed until the spring after next, and it won't happen that way twice.`, delta: ["You can't leave the house for two years", "Guard −1"], good: false }); tell(s, "They stabbed you, and you lived.", true); return foil(s, here); }
    return E.end(s, "sword", "The sword falls", `${names} came for you at night, ${n} strong against your ${Math.max(0, gd)}.${d ? ` ${G.name(d)} had the door, and he opened it.` : ""}${fooled(s) ? ` ${fooled(s)}` : ""}\n\nYou had men in every harbour from Acragas to the Adriatic. It was nine days before the last of them heard.`, here);
  }
  if (s.t - p.born >= 3) foil(s, here);
}
/** Your spymaster was one of them, and his count was a lie: say so, or the blow looks like bad luck. */
function fooled(s: State): string { const q = s.plot ? G.plotGuess(s) : null; return q?.by && s.plot!.members.includes(q.by) && !s.plot!.known.includes(q.by) ? `${G.short(q.by)} had been counting them for you. He'd told you ${q.hi}.` : ""; }
function foil(s: State, ids: string[]) { const lie = fooled(s); s.plot = null; s.flags.quiet = s.t + 1; const nm = ids.map(G.name).join(", ").replace(/, ([^,]*)$/, " and $1"), one = ids.length === 1; emp(s).scenes.push({ kind: "foiled", art: "dagger", title: "The hair holds", who: ids.slice(0, 3), roles: {}, text: `They got as far as the second door. You have them now: ${nm}.${lie ? ` ${lie}` : ""}\n\n${ids.map((x) => E.why(s, x)).join(" ")}`, options: [{ label: one ? "Kill him" : "Kill them all", fx: ids.map((x) => ["kill", x] as Fx), after: "It took the morning. At dinner nobody asked for the salt." }, { label: one ? "Exile him" : "Exile them", fx: ids.map((x) => ["exile", x] as Fx), after: "They took a house in Croton, in the street where the others live." }, { label: one ? "Pardon him, to his face" : "Pardon them, to their faces", fx: [...ids.flatMap((x) => [["love", x, 3], ["owe", x, 2]] as Fx[]), ["dread", -2], ["guard", -1], ["name", 1]], after: "It was talked about as far away as Athens. The men themselves didn't talk about it at all." }] }); }
function plotting(s: State) {
  const here = atHome(s), shy = (id: string) => (G.has(s, id, "pious") && s.dread <= 3) || G.has(s, id, "coward"), e = emp(s);
  if (!s.plot) {
    if ((s.flags.quiet ?? -1) >= s.t) return;
    const sour = here.filter((id) => !shy(id) && (homeHold(s, id) <= 0 || (s.men[id].want === "power" && s.men[id].might >= 5 && homeHold(s, id) <= 3))).sort((a, b) => s.men[b].might - s.men[a].might);
    if (!sour.length) return; s.plot = { members: [sour[0]], silver: 3 + (s.flags.seed ?? 0) + Math.floor(e.turn / 3), born: s.t, clues: [], reported: 0, known: [] }; s.flags.seed = 0; const c = G.giveClue(s, true); step(s, { kind: "plot", title: "They have begun to meet", text: `${G.table(s).filter((x) => placeOf(s, x)).length >= 2 ? "Somebody in Syracuse has noticed how many of your friends are abroad." : "There's a back room behind the dyers' where the lamp is lit until very late."} ${c?.text ?? ""}`, good: false }); tell(s, "A plot began at home."); return;
  }
  const p = s.plot; for (const id of here.filter((x) => !p.members.includes(x) && !shy(x) && (homeHold(s, x) <= 1 || !!T.drawnBy(s, x, p.members) && homeHold(s, x) <= 4)).slice(0, 1)) p.members.push(id); p.silver += 2;
  const sp = s.posts.spies; if (sp && !p.members.includes(sp)) { const n = G.skillIn(s, sp, "secrets") >= 4 ? 2 : 1, got: string[] = []; for (let i = 0; i < n; i++) { const c = G.giveClue(s, true); if (c) got.push(c.text); } if (got.length) step(s, { kind: "spies", who: sp, title: "What your ears heard at home", text: got.join(" "), good: true }); }
}
