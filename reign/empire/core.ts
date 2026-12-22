// The empire act: the same ruler, the same men, the same chains, over a longer distance. Headless and deterministic.
// A turn is two years: letters and silver come in -> scenes -> send your men, two orders -> pass() -> the next letters.
// It keeps its state in s.flags.empire and uses only what ../core/engine.ts exports.
import * as G from "../core/engine.ts";
import { MEN, YOU, dateOf as seasonOf } from "../core/data.ts";
import type { Decree, Fx, Skill, State, Step } from "../core/types.ts";
import placesJ from "./data/places.json" with { type: "json" };
import lettersJ from "./data/letters.json" with { type: "json" };
import chancesJ from "./data/chances.json" with { type: "json" };
import worksJ from "./data/works.json" with { type: "json" };
import carthJ from "./data/carthage.json" with { type: "json" };
import courtJ from "./data/court.json" with { type: "json" };
import warsJ from "./data/wars.json" with { type: "json" };
import type { EEnd, EScene, Empire, JobDef, Letter, Opt, Place, PlaceDef, Row, Tone } from "./types.ts";

export const HOME = placesJ.home;
export const PLACES = Object.fromEntries((placesJ.places as any[]).map((p) => [p.id, p])) as Record<string, PlaceDef>;
export const JOBS = Object.fromEntries((chancesJ.jobs as any[]).map((j) => [j.id, j])) as Record<string, JobDef>;
export const WORKS = worksJ.works as { id: string; kind: string; name: string; cost: number; does: string; fx: Fx[]; source: string; after: string }[];
export const RIVALS = carthJ.men;
const COURT = courtJ as any, WARS = warsJ as any, LET = lettersJ as any;
/** Turns you have if nobody shortens them: 396 to 368 BC. */
export const LAST = 14;
/** The seats that still matter at home. */
export const SEATS = [
  { id: "door", name: "Your door", does: "His might stands between you and the knife.", skill: "might" },
  { id: "spies", name: "The ears", does: "He puts ears in distant towns, and hears what's said at home.", skill: "secrets" },
  { id: "treasury", name: "The city", does: "He runs Syracuse: silver from his Silver, and calm from his Tongue.", skill: "silver" },
] as const;
const NEAR: [string, string][] = [["acragas", "lilybaeum"], ["acragas", "tauromenium"], ["messana", "tauromenium"], ["messana", "rhegium"], ["rhegium", "locri"], ["locri", "croton"], ["croton", "thurii"], ["thurii", "taras"], ["taras", "lissus"]];
export const nextTo = (a: string, b: string) => NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const pick = <T>(s: State, xs: T[]) => xs[Math.floor(G.rnd(s) * xs.length)];
export const emp = (s: State) => s.flags.empire as Empire;
export const bc = (e: Empire, turn = e.turn) => 396 - 2 * turn;
export const age = (e: Empire) => 34 + 2 * e.turn;
export const dateOf = (s: State, t = s.t) => { const e = emp(s); return e && t >= e.t0 ? `${bc(e, t - e.t0)} BC` : seasonOf(t); };
const tell = (s: State, text: string, big = false) => { s.story.push({ t: s.t, text, big }); };
const step = (s: State, x: Step) => { emp(s).steps.push(x); };
export const govOf = (s: State, place: string) => Object.keys(s.plan).find((id) => s.plan[id] === `gov:${place}`) ?? null;
export const placeOf = (s: State, id: string) => (s.plan[id]?.startsWith("gov:") ? s.plan[id].slice(4) : null);
export const atHome = (s: State) => G.table(s).filter((id) => !placeOf(s, id));
const held = (s: State) => Object.values(emp(s).places).filter((p) => p.holder === "you");
const best = (id: string): Skill => (["war", "silver", "tongue", "secrets"] as Skill[]).reduce((a, b) => (MEN[id].skills[b] > MEN[id].skills[a] ? b : a));
const fill = (x: string, r: Record<string, string>) => x.replace(/\{([A-Z])\}/g, (_m, k) => (r[k] ? (MEN[r[k]] ? G.short(r[k]) : PLACES[r[k]]?.name ?? r[k]) : "someone"));

// ---------- the beginning ----------
export function begin(s: State): Empire {
  const holds = (...ids: string[]) => ids.some((id) => ["you", "ally"].includes(s.towns[id]?.holder));
  s.over = null; s.landed = false; s.plagued = false; s.attacks = []; s.scenes = []; s.steps = []; s.matters = []; s.intents = []; s.plot = null; s.trial = null; s.phase = "plan"; s.watch = null; s.backing = {}; s.plan = {}; s.hurt = 0;
  s.t += 1; s.landing = s.t + 999; s.flags.brides = 2; s.flags.midplan = false; s.flags.pending = null; s.flags.seed = 0; s.flags.quiet = s.t;
  for (const p of ["army", "ships", "walls", "bread"]) s.posts[p] = null;
  for (const id of G.table(s)) { s.men[id].hurt = 0; s.men[id].tenure = 0; s.men[id].promise = null; }
  s.army = Math.max(7, s.army); s.ships = Math.max(5, s.ships); s.silver = Math.max(8, s.silver); s.people = Math.max(4, s.people);
  const places = Object.fromEntries(Object.values(PLACES).map((d) => [d.id, { id: d.id, holder: (d.start ?? (d.carthage ? "carthage" : "free")) as Place["holder"], since: 0, drift: 0, bare: 0, weak: 0 }]));
  if (holds("acragas", "gela")) places.acragas.holder = "you";
  if (holds("messana")) places.messana.holder = "you";
  if (holds("motya")) places.lilybaeum.holder = "you";
  const e: Empire = { t0: s.t, turn: 0, name: clamp(6 - Math.floor(s.dread / 3), 3, 6), places, split: 0, carth: { next: 2, force: 0, wars: 0, here: false, lost: 0, weights: Object.fromEntries(RIVALS.map((r) => [r.id, r.weight])) }, boy: { able: 0, heart: 1 }, orders: 2, hires: 0, scenes: [], jobs: [], letters: [], ears: [], steps: [], works: [], poems: 0, stable: 0, used: {}, over: null, pending: "", reported: 0, best: 0, log: [] };
  s.flags.empire = e; tell(s, "Carthage was gone. You were thirty-four, and there was the rest of the world.", true);
  open(s);
  e.scenes.unshift({ kind: "begin", title: "The sea is empty", art: "warship", roles: {}, options: [{ label: "Unroll the bigger map", fx: [] }], text: "They've gone. The harbour's full of broken oars, and for the first morning in years nobody is coming to kill you from outside.\n\nItaly is a day's sail away. You can't be in two places. So you'll have to send men, and the further you send a man, the less there is holding him." });
  return e;
}

// ---------- distance ----------
export interface Part { label: string; n: number }
/** What the distance does to a man there: everything except his heart. */
export function farParts(s: State, id: string, place: string): Part[] {
  const e = emp(s), out: Part[] = [{ label: "His chain", n: G.chain(s, id) }, { label: `Distance to ${PLACES[place].name}`, n: -PLACES[place].ring }];
  if (s.men[id].might >= 7) out.push({ label: "He's a very big man", n: -1 });
  const pal = Object.keys(s.plan).find((o) => o !== id && placeOf(s, o) && nextTo(placeOf(s, o)!, place) && G.isFriend(s, id, o) && e.places[placeOf(s, o)!].drift > 0);
  if (pal) out.push({ label: `${G.short(pal)}, his friend next door, is slipping`, n: -1 });
  return out;
}
export const farChain = (s: State, id: string, place: string) => farParts(s, id, place).reduce((a, p) => a + p.n, 0);
/** What really holds a governor. Never shown: his heart is in it. */
export const farHold = (s: State, id: string, place: string) => s.men[id].love + farChain(s, id, place) - (s.men[id].falseOath ? 2 : 0) - (s.men[id].want === "power" && s.men[id].might >= 6 ? 1 : 0);
/** What you may know about a man. From far away you only know how he left, unless somebody has looked. */
export function reading(s: State, id: string): { label: string; sure: boolean; tone: string } {
  const p = placeOf(s, id); if (!p) return G.reading(s, id);
  if (s.men[id].seen >= s.t) { const r = G.reading(s, id); return r; }
  return { label: "Out of sight", sure: false, tone: "mask" };
}

// ---------- money ----------
export function income(s: State): Part[] {
  const e = emp(s), out: Part[] = [{ label: "Harbour dues", n: 3 }], allies = Object.values(e.places).filter((p) => p.holder === "ally").length;
  if (allies) out.push({ label: "Friendly towns", n: allies });
  const up = Math.max(0, Math.floor(s.army / 4) + (e.works.includes("docks") ? 0 : Math.floor(s.ships / 5)) - (G.mine(s, "paymaster") ? 1 : 0));
  if (up) out.push({ label: "Soldiers and rowers", n: -up });
  return out;
}
export const cityYield = (s: State, id: string) => ({ silver: 1 + Math.ceil(G.skillIn(s, id, "silver") / 2) - (G.has(s, id, "greedy") ? 1 : 0), people: G.skillIn(s, id, "tongue") >= 4 ? 1 : 0 });
export const hireCost = (s: State, k: "army" | "ships") => 1 + G.workCost(s, k);
export function hire(s: State, k: "army" | "ships") { const e = emp(s), c = hireCost(s, k); if (e.hires >= 2 || s.silver - spent(s) < c || s[k] >= 20) return; s.silver -= c; s[k] = clamp(s[k] + 2, 0, 20); e.hires++; e.log.push(["hire", k]); }
export const spent = (s: State) => Object.entries(s.backing).reduce((a, [k, n]) => a + (Object.values(s.plan).includes(k) ? n : 0), 0);
export function build(s: State, id: string) { const e = emp(s), w = WORKS.find((x) => x.id === id)!; if (e.building || e.works.includes(id) || s.silver - spent(s) < w.cost) return; s.silver -= w.cost; e.building = id; e.log.push(["build", id]); }
export const earsMax = (s: State) => { const h = s.posts.spies, e = emp(s); return (h && !G.away(s, h) ? (G.skillIn(s, h, "secrets") >= 4 ? 2 : 1) : 0) + (e.works.includes("ear") ? 1 : 0); };
export function setEar(s: State, place: string) { const e = emp(s), i = e.ears.indexOf(place); if (i >= 0) e.ears.splice(i, 1); else if (e.ears.length < earsMax(s) && govOf(s, place)) e.ears.push(place); }

// ---------- where a man can go ----------
export const leagueFree = (s: State) => Object.values(PLACES).filter((d) => d.league && ["free", "rebel"].includes(emp(s).places[d.id].holder)).map((d) => d.id);
export function leader(e: Empire) { return RIVALS.reduce((a, b) => (e.carth.weights[b.id] > e.carth.weights[a.id] ? b : a)); }
export function carthParts(s: State): Part[] {
  const e = emp(s), l = leader(e), out: Part[] = [{ label: "What Carthage can raise", n: 15 + 3 * e.carth.wars }];
  if (e.carth.force) out.push({ label: "Letters, bribes and grudges", n: e.carth.force });
  if (l.id === "hanno") out.push({ label: "Hanno is paying for it", n: 4 }); if (l.id === "suniatus") out.push({ label: "Suniatus leads, and doesn't mean it", n: -3 });
  const g = govOf(s, "acragas"); if (e.places.acragas.holder === "you" && g) out.push({ label: `${G.short(g)} holds Acragas`, n: -2 - Math.floor(G.skillIn(s, g, "war") / 2) });
  if (e.places.lilybaeum.holder === "you") out.push({ label: "They've no harbour in Sicily", n: -4 });
  return out;
}
export const carthForce = (s: State) => Math.max(8, carthParts(s).reduce((a, p) => a + p.n, 0));
export function needParts(s: State, target: string): Part[] {
  const e = emp(s); if (target === "carthage") return carthParts(s);
  const d = PLACES[target], p = e.places[target], out: Part[] = [];
  if (p.holder === "rebel" && p.king) { out.push({ label: "Its walls", n: Math.ceil((d.need ?? 12) * 0.5) }, { label: `${G.short(p.king)}'s might`, n: s.men[p.king].might }); }
  else out.push({ label: "Its walls and men", n: d.need ?? 0 }, ...(e.turn >= 4 ? [{ label: "They've seen you coming", n: Math.floor(e.turn / 4) }] : []));
  if (d.league && p.holder === "free") { const o = leagueFree(s).filter((x) => x !== target).length; if (o) out.push(e.split > e.turn ? { label: "The league is watching the Lucanians", n: 0 } : { label: "The league marches to help", n: Math.min(3, o) }); const ex = Object.values(s.men).filter((m) => m.status === "exile" && !Object.values(e.places).some((q) => q.king === m.id)).length; if (ex && target === "croton") out.push({ label: "Men you exiled", n: Math.min(3, ex) }); }
  if (d.ring >= 2 && !d.carthage && e.places.messana.holder === "you") out.push({ label: "You hold the strait", n: -2 });
  if (target === "rhegium" && ["you", "ally"].includes(e.places.locri.holder)) out.push({ label: "Locri lets you land", n: -2 });
  if (p.weak) out.push({ label: "You've already bled it", n: -p.weak });
  return out;
}
export const needOf = (s: State, target: string) => Math.max(4, needParts(s, target).reduce((a, p) => a + p.n, 0));
export const reachable = (s: State, place: string) => { const d = PLACES[place], e = emp(s); if (d.found) return s.ships >= 4; if (d.ring === 1 || d.carthage) return true; if (d.ring === 2) return s.ships >= 4; return NEAR.some(([a, b]) => (a === place || b === place) && ["you", "ally"].includes(e.places[a === place ? b : a].holder)); };
export interface Pv { ok: boolean; why?: string; total?: number; need?: number; result: "sure" | "close" | "price" | "fail" | "steady"; parts?: string; gives: string[]; bad?: string[] }
export function preview(s: State, id: string, spot: string): Pv {
  const no = (why: string): Pv => ({ ok: false, why, result: "fail", gives: [] }), e = emp(s), [k, a] = spot.split(":"), back = s.backing[spot] ?? 0, me = id === YOU;
  if (me && s.hurt > s.t) return no("You're still in bandages."); if (!me && s.men[id].hurt > s.t) return no("He's still in bandages.");
  if (k === "gov") { if (me) return no("You can't rule from there."); if (e.places[a].holder !== "you") return no("It isn't yours."); const f = farChain(s, id, a); return { ok: true, result: "steady", gives: [`Silver +${PLACES[a].silver}`, PLACES[a].ring === 1 ? "Near" : PLACES[a].ring === 2 ? "Far" : "Very far"], bad: f <= 0 ? ["Nothing but his heart would hold him there"] : undefined }; }
  if (k === "post") { if (a === "door") return { ok: true, result: "steady", gives: [me ? "Guard +3" : `Guard ${G.sgn(G.doorMight(s, id))}`] }; if (a === "spies") return { ok: true, result: "steady", gives: [G.skillIn(s, id, "secrets") >= 4 ? "Two pairs of ears" : "One pair of ears"] }; const y = cityYield(s, id); return { ok: true, result: "steady", gives: [`Silver +${y.silver}`, ...(y.people ? ["People +1"] : [])] }; }
  if (k === "job") { const j = e.jobs.find((x) => x.uid === a)!, d = JOBS[j.id], n = G.skillIn(s, id, d.skill), total = n + back; return { ok: true, total, need: j.need, result: total >= j.need ? "sure" : total === j.need - 1 ? "price" : "fail", parts: `${G.SKILL_NAME[d.skill]} ${n}${back ? ` + ${back} silver` : ""}`, gives: fxText(s, total >= j.need - 1 ? d.win : d.lose, roles(s)) }; }
  if (k === "talk") { const d = PLACES[a], n = G.skillIn(s, id, "tongue"), g = Math.floor(e.name / 2), total = n + g + back, need = (d.talk ?? 9) + (s.dread >= 6 ? 2 : 0); if (!reachable(s, a)) return no("You've no friend near enough."); return { ok: true, total, need, result: total >= need ? "sure" : "fail", parts: `Tongue ${n} + your name ${g}${back ? ` + ${back} silver` : ""}`, gives: total >= need ? [`${d.name} becomes a friend`, "Silver +1"] : ["Name −1"] }; }
  if (k === "found") { const d = PLACES[a], n = G.skillIn(s, id, "silver"); if (s.ships < 4) return no("You need 4 ships."); if (s.silver - spent(s) + (s.plan[id] === spot ? 0 : 0) < d.found!) return no(`Needs ${d.found} silver.`); return { ok: true, result: n >= 2 ? "sure" : "fail", total: n, need: 2, parts: `Silver ${n}`, gives: [`A new city: ${d.name}`, `Silver −${d.found}`] }; }
  if (k === "war") { if (a !== "carthage" && !reachable(s, a)) return no("You need a friend next to it first, or 4 ships."); const n = G.skillIn(s, id, "war") + (me && G.mine(s, "relentless") ? 1 : 0), total = s.army + n + back, need = needOf(s, a); return { ok: true, total, need, result: total >= need ? "sure" : total >= need - 4 ? "close" : "fail", parts: `Army ${s.army} + War ${n}${back ? ` + ${back} silver` : ""}`, gives: total >= need - 4 ? [a === "carthage" ? "You can beat them" : `You can take ${PLACES[a].name}`] : ["Army −3"] }; }
  return no("No.");
}
/** Send a man. A governor has to answer the call home first, and he may not. Returns why not, or null. */
export function send(s: State, id: string, spot: string | null): string | null {
  const e = emp(s), was = placeOf(s, id);
  if (spot) { const pv = preview(s, id, spot); if (!pv.ok) return pv.why ?? "He can't."; }
  if (was && spot === `gov:${was}`) return null;
  if (was && e.places[was].since < e.turn && !recall(s, id)) return null;
  const old = G.postOf(s, id); delete s.plan[id]; if (old) s.posts[old] = null;
  if (!spot) return null;
  const [k, a] = spot.split(":");
  if (k === "post") { s.posts[a] = id; return null; }
  const there = Object.keys(s.plan).find((o) => s.plan[o] === spot || (spot.startsWith("war:") && s.plan[o].startsWith("war:")));
  if (there) { if (k === "gov" && e.places[a].since < e.turn && !recall(s, there)) return null; delete s.plan[there]; }
  s.plan[id] = spot;
  if (k === "gov") { e.places[a].since = e.turn; e.places[a].drift = 0; s.flags[`left_${id}`] = G.reading(s, id).label; }
  return null;
}
/** The test: you write "come home". True if he does. */
export function recall(s: State, id: string): boolean {
  const e = emp(s), pl = placeOf(s, id)!, p = e.places[pl], h = farHold(s, id, pl);
  e.log.push(["recall", id]);
  if (p.drift >= 2 || h <= -3) { crown(s, id, pl, true); return false; }
  if (p.drift === 1) { G.feel(s, id, -1, "you called him home, and he knew why"); step(s, { kind: "home", who: id, title: `${G.short(id)} comes home`, text: "He took his time about it. On the quay he looks at your face first, and then at the men behind you.", good: true }); }
  delete s.plan[id]; p.drift = 0; s.men[id].seen = s.t; e.ears = e.ears.filter((x) => x !== pl);
  return true;
}

// ---------- effects ----------
const roles = (s: State): Record<string, string> => { const w = [...G.table(s)].sort((a, b) => s.men[a].love - s.men[b].love)[0]; return w ? { W: w } : {}; };
export function fxText(s: State, fx: Fx[], r: Record<string, string> = {}): string[] {
  const n1 = (x: any) => G.sgn(x as number), out: string[] = [], nm = (k: any) => { const id = r[k] ?? k; return MEN[id] ? G.short(id) : PLACES[id]?.name ?? ""; };
  for (const f of fx) { const [k, a, b] = f as [string, any, any];
    if (k === "name") out.push(`Name ${n1(a)}`); else if (k === "able") out.push("Your son learns"); else if (k === "boy") out.push(a > 0 ? "Your son warms to you" : "Your son grows colder");
    else if (k === "drift") out.push(b > 0 ? `${nm(a)} slips a little` : `${nm(a)} is steadied`); else if (k === "carth") out.push(`Carthage ${n1(a)}`); else if (k === "next") out.push(a > 0 ? "Carthage comes two years later" : "Carthage comes two years sooner");
    else if (k === "split") out.push(`The league can't help its members for ${a * 2} years`); else if (k === "comehome") out.push(`${nm(a)} comes home`); else if (k === "loose") out.push("Far away, he'll have nothing here to lose"); else if (k === "unhostage") out.push("One bond gone: his son"); else if (k === "bound") out.push("Two links: marriage");
    else if (k === "weak") out.push(`${nm(a)} is ${b} easier to take`); else if (k === "cw") out.push(`${RIVALS.find((x) => x.id === a)!.name} ${b > 0 ? "rises" : b < -4 ? "is finished" : "falls back"} in Carthage`); else if (k === "owned") out.push("You own Suniatus"); else if (k === "refound") out.push("Their town stands again, as a friend"); else if (k === "stable") out.push("Better horses for the Games");
    else if (k === "love" && a === "W") out.push("The coldest heart at your table +1"); else if (k === "kin" && a < 0) out.push("One family forgives you"); else out.push(...G.fxText(s, [f], r)); }
  return out.filter((x, i, l) => x && l.indexOf(x) === i);
}
export function apply(s: State, fx: Fx[], r: Record<string, string> = {}, why = "what you decided") {
  const e = emp(s);
  for (const f of fx) { const [k, a, b] = f as [string, any, any], id = r[a] ?? a;
    if (k === "name") e.name = clamp(e.name + a, 0, 10); else if (k === "able") e.boy.able = clamp(e.boy.able + a, 0, 6); else if (k === "boy") e.boy.heart = clamp(e.boy.heart + a, -5, 5);
    else if (k === "drift") { const p = placeOf(s, id); if (p) e.places[p].drift = clamp(e.places[p].drift + b, 0, 2); } else if (k === "carth") e.carth.force = clamp(e.carth.force + a, -8, 6); else if (k === "next") { if (!e.carth.here) e.carth.next = Math.max(e.turn + 1, e.carth.next + a); }
    else if (k === "split") e.split = e.turn + a; else if (k === "comehome") { const p = placeOf(s, id); if (p) { delete s.plan[id]; e.places[p].drift = 0; s.men[id].seen = s.t; } } else if (k === "loose") { s.men[id].hostage = false; s.men[id].bound = false; } else if (k === "unhostage") s.men[id].hostage = false; else if (k === "bound") s.men[id].bound = true;
    else if (k === "weak") e.places[id].weak += b; else if (k === "cw") e.carth.weights[a] = Math.max(0, e.carth.weights[a] + b); else if (k === "owned") { e.carth.owned = true; e.carth.weights.suniatus += 1; } else if (k === "refound") { const p = Object.values(e.places).find((x) => x.holder === "empty"); if (p) p.holder = "ally"; } else if (k === "stable") e.stable += 1; else if (k === "enemies" && !(r.A && r.B)) continue;
    else G.apply(s, [f], r, why); }
  if (e.works.includes("gymnasia")) s.people = Math.max(4, s.people);
}

// ---------- the start of two years ----------
function open(s: State) {
  const e = emp(s); e.pending = ""; e.orders = 2; s.decreeUsed = false; e.hires = 0; s.backing = {}; e.letters = []; e.jobs = [];
  s.flags.start = { ...s.posts }; s.flags.cands = [...s.pool].map((x) => [G.rnd(s), x] as [number, string]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
  if (s.plot) e.reported = plotNow(s); s.plot && (s.plot.reported = e.reported);
  if (e.turn >= LAST) { e.scenes.push(deathbed(s, false)); return; }
  mail(s);
  const ok = Object.values(JOBS).filter((j) => (j.from ?? 0) <= e.turn && (j.to ?? 99) >= e.turn && !(j.once && e.used[j.id] !== undefined) && !(e.used[j.id] > e.turn - 4) && (!j.place || e.places[j.place].holder === "you") && (!j.kin || s.kin > 0));
  for (let i = 0; i < 2 && ok.length; i++) { const once = ok.filter((j) => j.once), from = once.length && G.rnd(s) < 0.65 ? once : ok, j = pick(s, from); ok.splice(ok.indexOf(j), 1); e.used[j.id] = e.turn; e.jobs.push({ uid: `${j.id}-${e.turn}`, id: j.id, need: j.need }); }
  if (!e.carth.here && e.turn >= e.carth.next) { e.carth.here = true; const l = leader(e); e.scenes.push({ kind: "carthage", who: [], art: "camp", title: `${l.id === "suniatus" ? "They've come, late" : `${l.name} has landed`}`, roles: {}, text: `${carthForce(s)} strong, in the west. ${e.places.acragas.holder === "you" ? (govOf(s, "acragas") ? `${G.short(govOf(s, "acragas")!)} is in their way at Acragas, and that has cost them something already.` : "Acragas is yours, and there's nobody in it.") : "There's nothing of yours between them and the road."}\n\nSend an army to meet them this time, or they'll take what they can reach.`, options: [{ label: "Look at the map", fx: [] }] }); tell(s, "Carthage came back.", true); }
  if (e.turn === 1 && s.flags.a_betters === undefined) { const o = COURT.oracle; e.oracle = true; e.scenes.push({ kind: "oracle", title: o.title, art: o.art, text: o.text, source: o.source, history: true, roles: {}, options: o.options }); }
  if (s.flags.a_betters !== undefined) e.oracle = true;
  if (e.turn >= 2 && e.turn % 2 === 0) e.scenes.push(games(s));
  if (e.poems >= 2 && e.turn >= 9 && !e.used.tragedy) { e.used.tragedy = e.turn; const g = COURT.tragedy; e.scenes.push({ kind: "tragedy", title: g.title, art: g.art, source: g.source, history: true, text: g.text, roles: {}, options: [{ label: "Send it", fx: [], hint: e.poems >= 3 ? "It's good enough to win" : "It might win. It might not" }, { label: "Put it in a drawer", fx: [], after: "It's a deep drawer. You check, now and then, that it's still in there.", hint: "The best thing you ever made, and nobody will read it" }] }); }
  const c = court(s); if (c) e.scenes.push(c);
}
function why(s: State, id: string, pl: string): Letter["why"] { const p = emp(s).places[pl]; return p.drift >= 1 ? "drift" : G.has(s, id, "greedy") && G.rnd(s) < 0.6 ? "greed" : G.rnd(s) < 0.16 ? "luck" : ""; }
function mail(s: State) {
  const e = emp(s), said = (s.flags.eheard ??= []) as string[];
  for (const p of held(s)) {
    const d = PLACES[p.id], id = govOf(s, p.id);
    if (!id) { s.silver += Math.max(0, d.silver - 1); continue; }
    const w = e.turn === p.since ? "" : why(s, id, p.id), owed = d.silver, sent = Math.max(0, owed - (w === "drift" ? (p.drift >= 2 ? 99 : 1) : w ? 1 : 0)), h = farHold(s, id, p.id), m = s.men[id];
    const flat = m.liar || G.has(s, id, "charming"), tone: Tone = p.since >= e.turn - 1 && !w && h > 0 ? "arrived" : w === "drift" ? (p.drift >= 2 ? "excuse" : "sweet") : w === "luck" ? "luck" : w === "greed" ? "greed" : h <= 0 ? "sweet" : flat && G.rnd(s) < 0.5 ? "sweet" : m.love >= 1 ? "honest" : "stiff";
    const own = (LET.byman[id]?.[tone] ?? []).filter((x: string) => !said.includes(x)), gen = LET[tone].filter((x: string) => !said.includes(x)), from = own.length && G.rnd(s) < 0.6 ? own : gen.length ? gen : LET[tone], t = pick(s, from) as string; said.push(t);
    s.silver += sent;
    const riv = Object.keys(s.plan).find((o) => o !== id && placeOf(s, o) && nextTo(placeOf(s, o)!, p.id) && G.isRival(s, o, id) && e.places[placeOf(s, o)!].drift === 0);
    let sure = ""; if (e.ears.includes(p.id) || riv) { m.seen = s.t; m.wantKnown = true; const st = p.drift >= 1 || h <= 0 ? `He's stopped being yours. ${p.drift >= 2 ? "He'll call himself a king within two years." : "It isn't too late yet."}` : h === 1 ? "He's yours, but only just." : "He's yours."; sure = `${riv && !e.ears.includes(p.id) ? `${G.short(riv)}, next door, hates him and writes to you about it` : "Your ears"}: ${w === "luck" ? "The bad luck was real. " : w === "greed" ? "He keeps some for himself, and that's all it is. " : ""}${st}`; }
    e.letters.push({ place: p.id, who: id, text: fill(t, { P: p.id }), tone, sent, owed, why: w, sure: sure || undefined });
  }
  e.ears = [];
}
function games(s: State): EScene {
  const e = emp(s), g = COURT.games, n = Math.floor(e.turn / 2) - 1, good = e.name + e.stable * 2 - Math.floor(s.dread / 3) >= 4;
  return { kind: "games", art: "palm", title: g.title[n % g.title.length], text: g.text, source: g.source, history: true, roles: {}, options: [
    { label: g.teams.label, cost: 3, fx: [["silver", -3], ["name", good ? 2 : -1]], after: good ? g.teams.after_good : g.teams.after_bad, hint: good ? "They'd be glad to see you win" : "They'd be glad to see you lose. Too many people are afraid of you" },
    { label: g.poems.label, cost: 1, fx: [["silver", -1], ["name", [-2, 0, 2, 1][Math.min(3, e.poems)]]], after: g.poems.after[Math.min(2, e.poems)], hint: e.poems ? "They're getting better. You're nearly sure of it" : "You think they're good. Everyone at your table thinks so", go: "poem" },
    { label: g.gift.label, cost: 2, fx: [["silver", -2], ["name", 1]], after: g.gift.after }, { label: g.stay.label, fx: [], after: g.stay.after }] };
}
function court(s: State): EScene | null {
  const e = emp(s), t = G.table(s), cands: { a: any; r: Record<string, string>; w: number }[] = [];
  const fit = (c: any, id: string) => { const p = placeOf(s, id), m = s.men[id]; return !(c.id && c.id !== id) && !(c.away && !p) && !(c.home && p) && !(c.at && p !== c.at) && !(c.ringMin && (!p || PLACES[p].ring < c.ringMin)) && !(c.driftMin && (!p || e.places[p].drift < c.driftMin)) && !(c.loveMin !== undefined && m.love < c.loveMin) && !(c.loveMax !== undefined && m.love > c.loveMax) && !(c.mightMin && m.might < c.mightMin) && !(c.hostage && !m.hostage) && !(c.best && !c.best.includes(best(id))); };
  for (const a of COURT.scenes) {
    if (e.used[a.id] !== undefined && (a.once || e.turn - e.used[a.id] < 5)) continue;
    if (a.boyscene) { if (a.turn !== e.turn) continue; cands.push({ a, r: {}, w: 99 }); continue; }
    if ((a.min ?? 1) > e.turn || (a.max ?? 99) < e.turn || (a.nameMax ?? 99) < e.name || (a.silverMax ?? 99) < s.silver) continue;
    if (a.place && Object.entries(a.place).some(([p, hs]) => !(hs as string[]).includes(e.places[p].holder))) continue;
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
export function choose(s: State, i: number) {
  const e = emp(s), sc = e.scenes[0]; if (!sc || sc.result !== undefined) return; const o = sc.options[i]; if (!o || blocked(s, o)) return;
  e.log.push(["choose", i]);
  if (sc.kind === "begin" || sc.kind === "carthage") { e.scenes.shift(); return settle(s); }
  if (sc.kind === "war") return warChoice(s, sc, i);
  if (sc.kind === "fate") return fateChoice(s, sc, i);
  if (sc.kind === "crown") return crownChoice(s, sc, i);
  if (sc.kind === "deathbed") { reckonEnd(s, o.go!); e.scenes = []; return; }
  if (sc.kind === "tragedy") { if (i === 1) { sc.result = o.after!; tell(s, "You put your play in a drawer."); return; } const win = e.poems >= 3 || G.rnd(s) < 0.5; sc.result = win ? COURT.tragedy.win : COURT.tragedy.lose; if (win) { apply(s, [["name", 3]]); sc.resultFx = ["Name +3", "You have beaten your betters"]; s.flags.tragedy = true; tell(s, "Your play won at Athens. You had beaten your betters.", true); } else tell(s, "Your play came third at Athens."); return; }
  sc.resultFx = fxText(s, o.fx, sc.roles); apply(s, o.fx, sc.roles, `your answer to "${sc.title}"`);
  if (o.go === "poem") e.poems++;
  if (sc.kind === "foiled") tell(s, `They came for you, and failed. ${["You killed them", "You exiled them", "You pardoned them"][i]}.`, true);
  else tell(s, `${sc.title}: ${o.label.replace(/^"|"$/g, "")}.`);
  sc.result = o.after ?? "";
}
export function next(s: State) { const e = emp(s); if (e.scenes[0]?.result !== undefined) e.scenes.shift(); if (s.flags.tragedy === true) { s.flags.tragedy = "won"; e.scenes = [deathbed(s, true)]; return; } settle(s); }
function settle(s: State) { const e = emp(s); if (e.scenes.length || e.over) return; if (e.pending === "rest") { e.pending = ""; rest(s); } else if (e.pending === "open") { e.pending = ""; turn(s); } }

// ---------- orders: the same bonds, twice in two years ----------
export function orderInfo(s: State, d: Decree) {
  const e = emp(s), far = !!placeOf(s, d.who), none = { ok: false, cost: 0, gives: [] as string[] };
  if (e.orders <= 0) return { ...none, why: "You've given both your orders." };
  if (far && !["honour", "bind", "hostage", "kill"].includes(d.kind)) return { ...none, why: "He'd have to be here. Call him home first." };
  s.decreeUsed = false; const back = s.backing; s.backing = {}; const i = G.decreeInfo(s, d); s.backing = back; if (i.ok && s.silver - spent(s) < i.cost) return { ...i, ok: false, why: `Needs ${i.cost} silver.` };
  if (d.kind === "example" && i.ok) return { ...i, gives: i.gives.map((x) => x.replace("for a year", "for two years")) };
  if (far && d.kind === "kill" && i.ok && s.men[d.who].seen < s.t) return { ...i, ok: false, why: "Not at that distance. You'd need ears in his house this year." };
  return i;
}
export function order(s: State, d: Decree): Step | null {
  const e = emp(s); if (!orderInfo(s, d).ok) return null; const far = placeOf(s, d.who), plotWas = !!s.plot;
  s.decreeUsed = false; const back = s.backing; s.backing = {}; const x = G.decree(s, d); s.backing = back; if (!x) return null; e.orders--; s.decreeUsed = false;
  if (far && s.men[d.who].status !== "table") { e.places[far].drift = 0; e.places[far].bare = 0; e.name = clamp(e.name - 1, 0, 10); x.text = "He was at dinner. The news took nine days to reach you, and the silver only eight."; }
  if (far && d.kind === "honour") e.places[far].drift = Math.max(0, e.places[far].drift - 1);
  if (d.kind === "example" || d.kind === "kill") e.name = clamp(e.name - (d.kind === "example" ? 2 : 0), 0, 10);
  if (d.kind === "example") s.flags.quiet = s.t + 1; void plotWas;
  return x;
}
export const callInfo = G.callInfo;
export function call(s: State, id: string, c: "truth" | "walk" | "small"): Step | null {
  const far = placeOf(s, id), e = emp(s); if (!far || c !== "walk") { const x = G.callIn(s, id, c); return x; }
  const m = s.men[id]; if (m.owes < 1) return null; m.owes--; const p = e.places[far];
  if (p.drift > 0) { p.drift = 0; G.feel(s, id, 1, "you gave him a way out"); m.seen = s.t; return { kind: "call", who: id, title: `${G.short(id)} remembers what he owes`, text: "You send him the ledger, copied out in your own hand, and nothing else. The next ship brings all the silver, and a little over.", delta: ["He's yours again, for now"], good: true }; }
  G.feel(s, id, -2, "you accused him, and he'd done nothing"); m.seen = s.t; return { kind: "call", who: id, title: `${G.short(id)} doesn't understand`, text: "He writes back the same day, very hurt, with his accounts. They're perfect.", delta: ["He was loyal", "Heart −2"], good: false };
}
/** Money and rumours in Carthage. One order. */
export function carthInfo(s: State, who: string, k: "pay" | "accuse") { const e = emp(s), sp = s.posts.spies, sk = sp && !G.away(s, sp) ? G.skillIn(s, sp, "secrets") : 0; if (e.orders <= 0) return { ok: false, why: "You've given both your orders." }; if (e.carth.here) return { ok: false, why: "They've landed. It's past talking." }; if (e.carth.weights[who] <= 0) return { ok: false, why: "He's finished." }; if (s.silver - spent(s) < (k === "pay" ? 3 : 2)) return { ok: false, why: `Needs ${k === "pay" ? 3 : 2} silver.` }; if (k === "accuse" && sk < 3) return { ok: false, why: "Needs a master of ears with Secrets 3." }; return { ok: true, why: "" }; }
export function meddle(s: State, who: string, k: "pay" | "accuse"): Step | null {
  if (!carthInfo(s, who, k).ok) return null; const e = emp(s), n = RIVALS.find((x) => x.id === who)!.name; e.orders--; e.log.push(["meddle", who, k]);
  if (k === "pay") { s.silver -= 3; e.carth.weights[who] += 1; return { kind: "carth", title: `${n} has a good year`, text: "Friends, votes, a new harbour front with his name on it. Nobody asks. In Carthage that's manners.", delta: [`${n} rises in Carthage`], good: true }; }
  s.silver -= 2; e.carth.weights[who] = Math.max(0, e.carth.weights[who] - 1); e.carth.force += who === "suniatus" ? 1 : 0; return { kind: "carth", title: `A rumour about ${n}`, text: "It's about money, so everyone believes it. It happens to be true, which you hadn't known.", delta: [`${n} falls back in Carthage`], good: true };
}

// ---------- two years pass ----------
export function pass(s: State) {
  const e = emp(s); if (e.scenes.length || e.over || s.trial || s.scenes.length) return; e.log.push(["pass", { ...s.plan }, { ...s.posts }, { ...s.backing }, [...e.ears]]); e.steps = [];
  s.silver -= spent(s);
  const c = s.posts.treasury; if (c && !G.away(s, c)) { const y = cityYield(s, c); s.silver += y.silver; if (y.people) s.people = clamp(s.people + 1, 0, 10); step(s, { kind: "seat", who: c, title: "The city", text: "The drains work.", delta: [`Silver +${y.silver}`, ...(y.people ? ["People +1"] : [])], good: true }); }
  if (e.building) { const w = WORKS.find((x) => x.id === e.building)!; e.works.push(w.id); e.building = undefined; apply(s, w.fx); step(s, { kind: "work", title: w.name, text: w.after, delta: fxText(s, w.fx), good: true }); tell(s, `You built it: ${w.name.toLowerCase()}.`, true); }
  for (const j of e.jobs) {
    const spot = `job:${j.uid}`, id = Object.keys(s.plan).find((x) => s.plan[x] === spot), d = JOBS[j.id], r = roles(s);
    if (!id) { apply(s, d.lose, r, d.title); step(s, { kind: "job", title: d.title, text: "Nobody went.", delta: fxText(s, d.lose, r), good: false }); continue; }
    const pv = preview(s, id, spot), won = pv.result !== "fail"; if (pv.result === "price") s.silver = Math.max(0, s.silver - 2);
    apply(s, won ? d.win : d.lose, r, d.title); const dl = fxText(s, won ? d.win : d.lose, r); if (pv.result === "price") dl.push("Silver −2");
    if (won && d.star && id !== YOU) { s.men[id].might = clamp(s.men[id].might + 1, 1, 12); dl.push(`${G.short(id)}: might +1`); } if (id !== YOU) G.feel(s, id, won ? 1 : -1, won ? "you gave him something worth doing" : `he failed at "${d.title}"`);
    step(s, { kind: "job", who: id, title: d.title, text: won ? (id === YOU ? "You went yourself." : `${G.short(id)} saw to it.`) : `${G.short(id)} came back with nothing.`, delta: dl, good: won }); if (won && d.star) tell(s, `${G.short(id)} settled it: ${d.title.toLowerCase()}.`);
  }
  for (const id of Object.keys(s.plan)) { const [k, a] = s.plan[id].split(":");
    if (k === "talk") { const pv = preview(s, id, s.plan[id]), p = e.places[a]; if (pv.result === "sure") { p.holder = "ally"; p.since = e.turn; p.calm = 0; if (id !== YOU) G.feel(s, id, 1, `he won ${PLACES[a].name}`); step(s, { kind: "town", who: id, title: `${PLACES[a].name} is a friend`, text: "Two dinners, one funeral, and a very small loan.", delta: ["Silver +1 every two years"], good: true }); tell(s, `${G.short(id)} talked ${PLACES[a].name} into friendship.`, true); } else { e.name = clamp(e.name - 1, 0, 10); step(s, { kind: "town", who: id, title: `${PLACES[a].name} says no`, text: "They'd heard about you.", delta: ["Name −1"], good: false }); } }
    if (k === "found") { const pv = preview(s, id, s.plan[id]), d = PLACES[a]; s.silver = Math.max(0, s.silver - (pv.result === "sure" ? d.found! : 2)); if (pv.result === "sure") { const p = e.places[a]; p.holder = "you"; p.since = e.turn; p.drift = 0; s.plan[id] = `gov:${a}`; s.flags[`left_${id}`] = G.reading(s, id).label; e.places[a].bare = -1; step(s, { kind: "town", who: id, title: `${d.name} is founded`, text: `There's a wall, a well and a street. ${G.short(id)} has named the street after himself, as a joke.`, delta: [`Silver −${d.found}`, `${G.short(id)} holds it`], good: true }); tell(s, `${G.short(id)} founded ${d.name} on the Adriatic.`, true); } else step(s, { kind: "town", who: id, title: "No city this time", text: "They built it on the flood side.", delta: ["Silver −2"], good: false }); }
    if (k === "war") march(s, id, a);
  }
  if (e.scenes.length) { e.pending = "rest"; return; } rest(s);
}
function back(s: State) { for (const id of Object.keys(s.plan)) if (!s.plan[id].startsWith("gov:")) delete s.plan[id]; }
function march(s: State, id: string, t: string) {
  const e = emp(s), pv = preview(s, id, `war:${t}`), miss = pv.need! - pv.total!, rebel = e.places[t]?.holder === "rebel", w = WARS[rebel ? "other" : t] ?? WARS.other, r: Record<string, string> = { A: id, T: t, M: leader(e).name };
  if (pv.result === "fail") { s.army = Math.max(0, s.army - 3); if (id !== YOU) { G.feel(s, id, -1, "you sent him to lose"); s.men[id].might = Math.max(1, s.men[id].might - 1); } step(s, { kind: "war", who: id, art: "arms", title: `Beaten ${t === "carthage" ? "by Carthage" : `at ${PLACES[t].name}`}`, text: "It was never close.", delta: ["Army −3"], good: false }); tell(s, `${G.short(id)} was beaten ${t === "carthage" ? "by Carthage" : `at ${PLACES[t].name}`}.`, true); return; }
  if (miss <= -4 && !w.special) return void won(s, id, t, 1);
  const sp = w.special, me = id === YOU, opts: Opt[] = [], brave = me || G.skillIn(s, id, "war") >= 4 || G.has(s, id, "brave"), n = me ? "you" : G.short(id);
  if (miss <= 0) opts.push({ label: "Do it the ordinary way", fx: [], go: "plain", hint: "You win. Army −2" }); else opts.push({ label: "Throw in every reserve", fx: [], go: "all", hint: `You win. Army −${3 + miss}`, blocked: s.army < 5 + miss ? `Needs an army of ${5 + miss}` : undefined });
  if (sp) { const ok = sp.brave ? brave : sp.ships ? s.ships >= sp.ships : sp.skill ? G.skillIn(s, id, sp.skill) >= sp.min : true, needs = sp.brave ? "needs a brave man, or War 4" : sp.ships ? `needs ${sp.ships} ships` : sp.skill ? `needs ${G.SKILL_NAME[sp.skill as Skill]} ${sp.min}` : ""; opts.push({ label: sp.label, fx: sp.fx ?? [], go: ok ? "special" : "botch", hint: ok ? `You win. ${[`Army ${G.sgn(sp.army)}`, ...fxText(s, sp.fx ?? [])].join(", ")}${needs ? ` (${needs}, and ${me ? "you have it" : "he has it"})` : ""}` : `It fails: ${needs}. Army ${G.sgn(sp.loseArmy)}${sp.loseMan ? `, and ${n} ${me ? "are" : "is"} hurt or worse` : ""}` }); }
  if (miss > 0) opts.push({ label: me ? "Go in yourself, in front" : `Let ${n} lead the charge`, fx: [], go: "lead", hint: me ? "You win. You're wounded for two years" : brave ? `You win. ${n}: might +3 in all, and a scar` : `You win, and ${n} dies doing it` });
  if (w.wait) opts.push({ label: w.wait.label, fx: w.wait.fx, go: "wait", hint: `${fxText(s, w.wait.fx).join(", ")}. They stay, and they'll be stronger (+2)` });
  if (t === "rhegium" && !rebel && !e.places.rhegium.weak) opts.push({ label: "Take their ships, their silver and a hundred hostages, and go", fx: [["ships", 3], ["silver", 4]], go: "terms", hint: "Ships +3, silver +4. Rhegium stays free, and 5 easier next time" });
  opts.push({ label: "Sound the retreat", fx: [], go: "retreat", hint: `Army −1${me ? "" : `. ${n}: heart −1`}` });
  e.scenes.push({ kind: "war", place: t, who: [id], short: miss, art: w.art, title: fill(w.title, r), text: fill(w.text, r), source: w.source, history: !!w.source, roles: r, options: opts });
}
function warChoice(s: State, sc: EScene, i: number) {
  const o = sc.options[i], t = sc.place!, id = sc.roles.A, w = WARS[t] ?? {}, e = emp(s), sp = w.special, me = id === YOU, where = t === "carthage" ? "Carthage's army" : PLACES[t].name;
  const lose = (text: string, army: number, d: string[] = []) => { s.army = clamp(s.army + army, 0, 20); sc.result = text; sc.resultFx = [`Army ${G.sgn(army)}`, ...d]; tell(s, `${G.short(id)} failed against ${where}.`, true); };
  if (o.go === "retreat") { if (!me) G.feel(s, id, -1, "you called him back from a battle"); return lose("The dust closes behind you.", -1); }
  if (o.go === "terms") { apply(s, o.fx); e.places.rhegium.weak = 5; sc.result = "Seventy ships come out of the harbour in a line, rowed by men who can see what that means. You sail home. You haven't finished."; sc.resultFx = fxText(s, o.fx); tell(s, "You took Rhegium's ships and a hundred hostages, and left it standing.", true); return; }
  if (o.go === "wait") { apply(s, o.fx); e.carth.force = Math.min(6, e.carth.force + 2); s.flags.truce = e.turn; sc.result = w.wait.text; sc.resultFx = fxText(s, o.fx); tell(s, "You gave Carthage a truce."); return; }
  if (o.go === "botch") { const d: string[] = []; if (sp.loseShips) { s.ships = clamp(s.ships + sp.loseShips, 0, 20); d.push(`Ships ${G.sgn(sp.loseShips)}`); } if (sp.loseName) { apply(s, [["name", sp.loseName]]); d.push(`Name ${G.sgn(sp.loseName)}`); } if (sp.loseMan && !me) { s.men[id].status = "dead"; delete s.plan[id]; d.push(`${G.short(id)} is dead`); tell(s, `${name(id)} died fighting Carthage.`, true); } else if (me) { s.hurt = s.t + 2; d.push("You're wounded"); } return lose(fill(sp.lose, sc.roles), sp.loseArmy, d); }
  let loss = 2, text = "It takes a day. By evening it's a list of names.";
  if (o.go === "all") { loss = 3 + sc.short!; text = "It works by weight, the way it always works. It takes a day to count them."; }
  if (o.go === "special") { loss = -sp.army; text = fill(sp.win, sc.roles); apply(s, sp.fx ?? [], sc.roles); }
  if (o.go === "lead") { loss = 2; const brave = G.skillIn(s, id, "war") >= 4 || G.has(s, id, "brave"); if (me) { s.hurt = s.t + 2; text = "You don't remember much of it. The surgeon does."; } else if (brave) { s.men[id].might = clamp(s.men[id].might + 1, 1, 12); s.men[id].scars.push("carries a limp from " + where.replace("Carthage's army", "the hill")); text = "He goes up first, bleeding, roaring, and they follow him because nobody could not."; } else { text = `${G.short(id)} was never a soldier. He ran at them like one.`; s.men[id].status = "dead"; delete s.plan[id]; tell(s, `${name(id)} died taking ${where}.`, true); } }
  sc.result = text; won(s, id, t, loss); sc.resultFx = [`Army −${loss}`, ...(sp?.fx && o.go === "special" ? fxText(s, sp.fx) : []), ...(s.men[id]?.status === "dead" ? [`${G.short(id)} is dead`] : me ? [] : [`${G.short(id)}: might +2`])];
}
const name = (id: string) => G.name(id);
function won(s: State, id: string, t: string, loss: number) {
  const e = emp(s), alive = id === YOU || s.men[id].status === "table"; s.army = Math.max(0, s.army - loss);
  if (id === YOU) s.guard = clamp(s.guard + 1, 1, 15); else if (alive) { s.men[id].might = clamp(s.men[id].might + 2, 1, 12); G.feel(s, id, s.men[id].want === "glory" ? 2 : 1, t === "carthage" ? "he beat Carthage" : `he took ${PLACES[t].name}`); if (s.men[id].titles.length < 4) s.men[id].titles.push(t === "carthage" ? "Beat Carthage in the field" : `Taker of ${PLACES[t].name}`); }
  G.table(s).filter((x) => x !== id && s.men[x].want === "glory").forEach((x) => G.feel(s, x, -1, `${G.short(id)} got the victory, not him`));
  if (t === "carthage") {
    e.carth.here = false; e.carth.wars++; e.carth.lost = 0; e.carth.force = 0; e.carth.next = e.turn + 5 + (leader(e).id === "suniatus" ? 1 : 0); tell(s, `${G.short(id)} beat Carthage in the west.`, true); step(s, { kind: "war", who: id, art: "arms", title: "Carthage is beaten", text: "Their ships were small on the water by evening.", delta: [`Army −${loss}`], good: true });
    const can = e.places.lilybaeum.holder === "carthage"; e.scenes.push({ kind: "fate", id: "carthage", art: "camp", title: "They'd like to go home", source: "Diodorus 15.15.4, 15.74.3", history: true, who: [id], roles: { A: id }, text: `An old man in good purple has walked up to your tent, alone. What would it take?${e.oracle ? "\n\nSomeone behind you says it very quietly: your betters." : ""}`, options: [
      { label: "\"Everything. Get off my island\"", fx: [], go: "finish", blocked: can ? (s.army < 10 ? "Needs an army of 10" : undefined) : "You hold it all already", hint: "You take the Carthaginian west. Army −4, dread +1. They'll be back sooner" },
      { label: "\"What it cost me. In silver\"", fx: [["silver", 8]], go: "silver", hint: "Silver +8" },
      { label: "\"Go in peace. Tell them I was fair\"", fx: [["name", 2], ["next", 2]], go: "peace", hint: "Name +2. They wait four years longer" }] }); return;
  }
  const p = e.places[t], king = p.holder === "rebel" ? p.king : undefined; p.holder = "you"; p.since = e.turn; p.drift = 0; p.bare = -1; p.weak = 0; p.king = undefined; if (t === "rhegium" && !king) s.ships = clamp(s.ships + 4, 0, 20);
  step(s, { kind: "war", who: id, art: "gate", title: `${PLACES[t].name} is yours`, text: id === YOU ? "They carried you through the gate." : alive ? `They carried ${G.short(id)} through the gate.` : `They carried ${G.short(id)} through the gate, on his shield.`, delta: [`Army −${loss}`, ...(t === "rhegium" && !king ? ["Ships +4"] : [])], good: true }); tell(s, `${G.short(id)} took ${PLACES[t].name}.`, true);
  if (king) { const k = G.short(king), m = s.men[king]; e.scenes.push({ kind: "prisoner", art: "dagger", title: `${k}, in your tent`, who: [king], roles: { A: king }, text: `He's still wearing it. It's a good crown, thin, well made. He takes it off himself, and looks for somewhere to put it.`, options: [
    { label: "\"Kill him\"", fx: [["execute", "A"], ["name", -1]], after: "You keep the crown. It's too small." }, { label: "\"Sit down. You look tired\"", fx: [["pardon", "A"]], after: "He sits. He doesn't cry until you pour the wine yourself.", hint: `${k} comes back to your table: heart 2, might 2, and 2 debts. Name +1, and other men learn what it costs`, go: "pardon", blocked: G.table(s).length >= 7 ? "Your table's full" : undefined }] }); void m; }
  const f = WARS.fates[king ? "default" : t] ?? WARS.fates.default, d = PLACES[t];
  e.scenes.push({ kind: "fate", place: t, art: "gate", title: fill(f.title, { T: t }), text: f.text, source: f.source, history: !!f.source, who: [], roles: { A: id }, options: [
    { label: `Garrison it${alive && id !== YOU ? `, under ${G.short(id)}` : ""}`, fx: t === "tauromenium" ? [["army", 1]] : [], go: "hold", hint: `Pays ${d.silver} silver, if a man holds it. ${t === "tauromenium" ? "Your old soldiers get the houses" : d.gift}`, after: alive && id !== YOU ? `He chooses the house with the view. You chose him.` : "It'll need a man. They all need a man." },
    { label: "Empty it. Move them all to Syracuse", fx: [["silver", 5], ["people", 1], ["dread", 1], ["name", -2]], go: "empty", hint: "It's gone for good, and needs nobody", after: "It takes eleven days to walk everyone down to the ships. Then the walls. Then somebody ploughs a line across where the market was, though nobody told him to." },
    { label: "Let them go. No ransom, no garrison", fx: [["name", 3], ["dread", -1]], go: "free", hint: "A friend: pays 1 silver, and stays while your name is good", after: "They don't move. You have to say it again. They send you a gold crown in the spring, and they'd paid for it themselves." }] });
}
function fateChoice(s: State, sc: EScene, i: number) {
  const e = emp(s), o = sc.options[i];
  if (sc.id === "carthage") { apply(s, o.fx, sc.roles); sc.resultFx = fxText(s, o.fx); if (o.go === "finish") { const p = e.places.lilybaeum; p.holder = "you"; p.since = e.turn; p.bare = -1; p.drift = 0; s.army -= 4; s.dread = clamp(s.dread + 1, 0, 10); e.carth.next = e.turn + 4; s.flags.master3 = true; sc.resultFx = ["The Carthaginian west is yours", "Army −4", "Dread +1"]; sc.result = "It takes until autumn. You stand on the last rock in Sicily and look at Africa, which looks back. All of it's yours. Nothing happens to you. You notice you'd been waiting."; tell(s, "All Sicily was yours, from end to end.", true); } else { sc.result = o.go === "silver" ? "It's heavier than you expected, and it's all in very small coins." : "He's surprised enough to bow. In Carthage they argue for a year about what you meant."; tell(s, o.go === "silver" ? "You sold Carthage its peace." : "You let Carthage go home."); } return; }
  const p = e.places[sc.place!], id = sc.roles.A, n = PLACES[p.id].name; apply(s, o.fx, sc.roles); sc.resultFx = fxText(s, o.fx); sc.result = o.after ?? "";
  if (o.go === "hold") { p.holder = "you"; if (id !== YOU && s.men[id].status === "table") { s.plan[id] = `gov:${p.id}`; s.flags[`left_${id}`] = G.reading(s, id).label; } tell(s, `You garrisoned ${n}.`); }
  if (o.go === "empty") { p.holder = "empty"; tell(s, `You emptied ${n} and moved its people to Syracuse.`, true); }
  if (o.go === "free") { p.holder = "ally"; p.calm = 0; tell(s, `You let ${n} go free. Some said it was the finest thing you ever did.`, true); }
}

// ---------- a man crowns himself ----------
function crown(s: State, id: string, pl: string, refused: boolean) {
  const e = emp(s), p = e.places[pl], m = s.men[id], n = G.short(id), t = PLACES[pl].name; p.holder = "rebel"; p.king = id; p.drift = 0; delete s.plan[id]; m.status = "exile"; m.love = Math.min(m.love, -2); if (s.plot) { s.plot.members = s.plot.members.filter((x) => x !== id); if (!s.plot.members.length) s.plot = null; }
  e.ears = e.ears.filter((x) => x !== pl); tell(s, `${name(id)} made himself king in ${t}.`, true); G.table(s).filter((x) => placeOf(s, x) && PLACES[placeOf(s, x)!].ring >= 2 && farHold(s, x, placeOf(s, x)!) <= 1).forEach((x) => { e.places[placeOf(s, x)!].drift = Math.max(1, e.places[placeOf(s, x)!].drift); });
  e.scenes.push({ kind: "crown", place: pl, art: "letter", title: refused ? `${n} isn't coming home` : `King ${n}`, who: [id], roles: { A: id, P: pl }, text: refused ? `You wrote three words. He's written back one, and it isn't "yes". The messenger says there's a crown. The messenger says it suits him.` : `No silver from ${t}. No letter. Then a coin, in a merchant's change, new and very shiny. It has ${n}'s head on it.`, options: [
    ...(m.hostage ? [{ label: "Write to him about his son's health", fx: [["dread", 2], ["name", -1]] as Fx[], go: "son", hint: `${n} gives ${t} back, and comes home. He'll never forgive it` }] : []),
    ...(m.owes ? [{ label: "Send him the list of what he owes you", fx: [] as Fx[], go: "debt", hint: m.owes >= 2 ? `${n} comes home. All his debts are spent` : `He sends you ${t}'s silver this once, and keeps the crown. The debt is spent` }] : []),
    { label: "\"My brother, the King of " + t + "\"", fx: [["dread", -2]], go: "brother", hint: "He's a friend now, not a subject. Every man you've sent away is watching" },
    { label: "Say nothing. Count your ships", fx: [], go: "war", hint: `${t} is an enemy: its walls, and his might of ${m.might}` }] });
}
function crownChoice(s: State, sc: EScene, i: number) {
  const e = emp(s), o = sc.options[i], id = sc.roles.A, m = s.men[id], p = e.places[sc.place!], n = G.short(id), t = PLACES[p.id].name; apply(s, o.fx, sc.roles); sc.resultFx = fxText(s, o.fx);
  const home = () => { p.holder = "you"; p.king = undefined; p.bare = -1; m.status = "table"; m.seen = s.t; };
  if (o.go === "son") { home(); m.love = -4; m.might = Math.max(1, m.might - 3); m.log.push({ t: s.t, love: -4, why: "you wrote to him about his son" }); sc.result = `You write that the boy's well. That he has a cough, but he's well. That the stairs here are steep. ${n} is on the quay in six days, without the crown.`; tell(s, `You wrote to ${n} about his son. He gave ${t} back.`, true); }
  if (o.go === "debt") { if (m.owes >= 2) { home(); m.owes = 0; m.love = -1; m.might = Math.max(1, m.might - 2); sc.result = `It's a short list. He built that whole city on it. He comes home and never once mentions it, and neither do you.`; tell(s, `${n} paid what he owed you, with ${t}.`, true); } else { m.owes = 0; s.silver += PLACES[p.id].silver + 2; sc.result = `The silver comes, to the last coin, with a note: "Now we're even." You'd rather he'd stolen it.`; sc.resultFx.push(`Silver +${PLACES[p.id].silver + 2}`); } }
  if (o.go === "brother") { p.holder = "ally"; p.calm = 0; for (const x of G.table(s)) { const q = placeOf(s, x); if (q && farHold(s, x, q) <= 2) e.places[q].drift = Math.min(2, e.places[q].drift + 1); } sc.result = "He weeps when he reads it. The other governors read it too. You can almost hear them thinking."; tell(s, `You called ${n} a king.`, true); }
  if (o.go === "war") sc.result = "You turn the coin over. On the back there's a ship. One of yours.";
}

// ---------- the rest of the two years ----------
function rest(s: State) {
  const e = emp(s); back(s);
  if (e.carth.here && s.flags.truce !== e.turn) invade(s); if (e.over) return;
  // the men far away
  for (const p of Object.values(e.places)) {
    if (p.holder === "ally") { const bad = e.name <= 3 || s.dread >= 8; if (bad && p.king === undefined) { p.calm = (p.calm ?? 0) + 1; if (p.calm >= 2) { p.holder = "free"; p.calm = 0; step(s, { kind: "town", title: `${PLACES[p.id].name} is busy that day`, text: "And every other day. They've stopped being your friends, very politely.", good: false }); tell(s, `${PLACES[p.id].name} dropped you.`); } } else p.calm = 0; continue; }
    if (p.holder !== "you") continue; const id = govOf(s, p.id), n = PLACES[p.id].name;
    if (!id) { p.bare++; if (p.bare >= 2) { p.holder = PLACES[p.id].carthage ? "carthage" : "free"; p.bare = 0; step(s, { kind: "town", title: `${n} is gone`, text: "Nobody took it. There was just nobody there to say no.", good: false }); tell(s, `You lost ${n}. Nobody was in it.`, true); } continue; }
    p.bare = 0; const m = s.men[id], away = e.turn - p.since, ring = PLACES[p.id].ring;
    if (away >= 1 && away % 2 === 1) m.might = clamp(m.might + (G.has(s, id, "modest") ? 0 : 1), 1, 12);
    if (away === 0 && ["power", "respect", "silver"].includes(m.want)) { G.feel(s, id, 1, `you gave him ${n}`); m.wantKnown ||= G.rnd(s) < 0.5; } if (away === 0 && m.want === "safety" && ring >= 2) G.feel(s, id, -1, `you sent him to ${n}, and he was frightened`);
    if (ring >= 2 && away >= 2 && away % 2 === 0 && !G.has(s, id, "steadfast")) G.feel(s, id, -1, "he hasn't seen your face in years");
    const h = farHold(s, id, p.id); if (h < 0) p.drift += h <= -4 ? 2 : 1; else if (h >= 2) p.drift = Math.max(0, p.drift - 1);
    if (p.drift >= 3) crown(s, id, p.id, false);
  }
  if (e.places.tauromenium.holder === "you" && govOf(s, "tauromenium")) s.army = clamp(s.army + 1, 0, 20);
  // the men at home
  for (const id of atHome(s)) { const m = s.men[id]; if (!G.jobOf(s, id) && !e.steps.some((x) => x.who === id)) G.feel(s, id, G.has(s, id, "proud") ? -2 : -1, "two years on the bench"); else if (m.love > 2 && !G.has(s, id, "steadfast") && G.rnd(s) < 0.4) G.feel(s, id, -1, "gratitude fades"); }
  if (s.dread >= 6) G.table(s).filter((id) => s.men[id].love > 0 && G.rnd(s) < 0.35).forEach((id) => G.feel(s, id, -1, "he's tired of being afraid"));
  if (e.turn >= 5 && e.boy.able >= 4 && e.boy.heart < 0 && !s.flags.boywarn) { s.flags.boywarn = true; step(s, { kind: "note", title: "Your son has opinions", text: "He's clever, he's cold, and people have started standing next to him. If there's a plot, he'll be good for 3 of it.", good: false }); }
  if (s.people > 7) s.people--; else if (s.people < 5 && s.dread < 7) s.people++; if (s.dread > 5 || e.turn % 2) s.dread = clamp(s.dread - 1, 0, 10); if (s.guard > 6 && e.turn % 2) s.guard--;
  const inc = income(s).reduce((a, x) => a + x.n, 0); s.silver += inc; if (s.silver < 0) { s.silver = 0; s.army = Math.max(0, s.army - 2); step(s, { kind: "note", title: "The purse is empty", text: "Soldiers are walking home, in good order.", delta: ["Army −2"], good: false }); }
  sword(s); if (e.over) return; plotting(s);
  for (const id of G.table(s)) s.men[id].hist[s.t] = s.men[id].love;
  if (e.scenes.length) { e.pending = "open"; return; } turn(s);
}
function turn(s: State) { const e = emp(s); e.turn++; s.t++; open(s); }
function invade(s: State) {
  const e = emp(s), f = carthForce(s), out = ["lilybaeum", "acragas", "tauromenium", "messana"].find((x) => ["you", "ally", "rebel"].includes(e.places[x].holder) && !(x === "lilybaeum" && e.places[x].holder !== "you"));
  if (out) { const p = e.places[out], g = govOf(s, out); p.holder = "carthage"; if (out !== "lilybaeum") p.holder = "carthage"; p.king = undefined; if (g) { delete s.plan[g]; G.feel(s, g, -2, "you left him to face Carthage alone"); s.men[g].might = Math.max(1, s.men[g].might - 2); } e.carth.lost++; step(s, { kind: "siege", who: g ?? undefined, title: `Carthage takes ${PLACES[out].name}`, text: g ? `${G.short(g)} held it for three months, and looked east the whole time.` : "Nobody was there to stop them.", good: false }); tell(s, `Carthage took ${PLACES[out].name}.`, true);
    if (e.carth.lost >= 2) { e.carth.here = false; e.carth.lost = 0; e.carth.wars++; e.carth.next = e.turn + 4; const pay = Math.min(6, s.silver); s.silver -= pay; apply(s, [["name", -1]]); step(s, { kind: "note", title: "You pay them to leave", text: "A thousand talents, on your knees, in good Greek.", delta: [`Silver −${pay}`, "Name −1"], good: false }); } return; }
  const w = [...atHome(s)].sort((a, b) => G.skillIn(s, b, "war") - G.skillIn(s, a, "war"))[0], d = s.army + 5 + (w ? G.skillIn(s, w, "war") : 0) + Math.floor(s.people / 2);
  if (d >= f) { s.army = Math.max(0, s.army - 3); e.carth.here = false; e.carth.wars++; e.carth.next = e.turn + 4; step(s, { kind: "siege", who: w, title: "They reach the walls, and stop", text: "You've done this before. So have the walls.", delta: ["Army −3"], good: true }); tell(s, "Carthage reached the walls of Syracuse, and broke on them.", true); return; }
  end(s, "carthage", "Syracuse falls", `There was nothing left between them and the gate. ${f} came, and you had ${d}.\n\nYou'd built an empire out of men who were somewhere else.`);
}

// ---------- the knife at home ----------
/** The plot tonight: the men who are in the city, their silver, the families of the dead, and perhaps your son. */
export function plotParts(s: State): Part[] { const e = emp(s), p = s.plot; if (!p) return []; const out = p.members.filter((id) => !placeOf(s, id)).map((id) => ({ label: G.short(id), n: s.men[id].might + (G.has(s, id, "schemer") ? 2 : 0) })); if (p.silver) out.push({ label: "Their silver", n: p.silver }); if (s.kin) out.push({ label: "Families of the dead", n: s.kin }); if (boyIn(e)) out.push({ label: "Your son", n: 3 }); return out; }
const boyIn = (e: Empire) => e.turn >= 8 && e.boy.able >= 3 && e.boy.heart < 0;
export const plotNow = (s: State) => plotParts(s).reduce((a, p) => a + p.n, 0);
function sword(s: State) {
  const e = emp(s), p = s.plot; if (!p) return; p.members = p.members.filter((id) => s.men[id].status === "table"); const here = p.members.filter((id) => !placeOf(s, id)); if (!p.members.length) { s.plot = null; return; }
  if (e.turn + e.t0 <= p.born || !here.length) return; const n = plotNow(s), g = G.guardNow(s), door = s.posts.door && p.members.includes(s.posts.door) ? s.posts.door : null, gd = door ? g - G.doorMight(s, door) * 2 : g;
  if (n >= gd) {
    if (G.mine(s, "actor") && !e.acted) { e.acted = true; step(s, { kind: "note", title: "They kill the wrong man", text: "Someone in your cloak, in your chair, with your cough. You'd paid him well for the part.", good: true }); return foil(s, here); }
    const names = here.map(name).join(", ").replace(/, ([^,]*)$/, " and $1"); e.over = null; end(s, "sword", "The sword falls", `${names} came on a warm night, ${n} strong against your ${Math.max(0, gd)}.${door ? ` ${name(door)}, at your door, opened it.` : ""}\n\nYou had ships at Lissus, and a man in every harbour from there to Acragas. None of them was in the room.`, here); return;
  }
  if (e.turn + e.t0 - p.born >= 2) foil(s, here);
}
function foil(s: State, ids: string[]) { s.plot = null; s.flags.quiet = s.t + 1; const nm = ids.map(name).join(", "); emp(s).scenes.push({ kind: "foiled", art: "dagger", title: "The hair holds", who: ids.slice(0, 3), roles: {}, text: `They got as far as the second door. You have them now: ${nm}.\n\nThey've stopped looking at you. They're looking at the ceiling.`, options: [{ label: "Kill them all", fx: ids.map((x) => ["kill", x] as Fx), after: "It takes one morning. You sleep, that night, quite well. That's what frightens you." }, { label: "Exile them", fx: ids.map((x) => ["exile", x] as Fx), after: "Croton has a street for them already." }, { label: "Pardon them, to their faces", fx: [...ids.flatMap((x) => [["love", x, 3], ["owe", x, 2]] as Fx[]), ["dread", -2], ["name", 1]], after: "They don't understand it. In Athens somebody writes it down." }] }); }
function plotting(s: State) {
  const e = emp(s), here = atHome(s), shy = (id: string) => (G.has(s, id, "pious") && s.dread <= 3) || G.has(s, id, "coward");
  if (!s.plot) {
    if ((s.flags.quiet ?? -1) >= s.t) return;
    const sour = here.filter((id) => !shy(id) && (G.hold(s, id) <= 0 || (s.men[id].want === "power" && s.men[id].might >= 6 && G.hold(s, id) <= 3))).sort((a, b) => s.men[b].might - s.men[a].might);
    if (!sour.length) return; s.plot = { members: [sour[0]], silver: 1 + (s.flags.seed ?? 0) + Math.floor(e.turn / 4), born: s.t, clues: [], reported: 0, known: [] }; s.flags.seed = 0; G.giveClue(s, true); step(s, { kind: "plot", title: "The hair creaks", text: `Someone in Syracuse has noticed how few of your friends are still in it. ${s.plot.clues[0]?.text ?? ""}`, good: false }); tell(s, "A plot began at home."); return;
  }
  const p = s.plot; for (const id of here.filter((x) => !p.members.includes(x) && !shy(x) && G.hold(s, x) <= 1).slice(0, 1)) p.members.push(id); p.silver++;
  const sp = s.posts.spies; if (sp && !p.members.includes(sp)) { const n = G.skillIn(s, sp, "secrets") >= 4 ? 2 : 1, got: string[] = []; for (let i = 0; i < n; i++) { const c = G.giveClue(s, true); if (c) got.push(c.text); } if (got.length) step(s, { kind: "spies", who: sp, title: "At home", text: got.join(" "), good: true }); }
}

// ---------- what outlives you ----------
export interface Heir { id: string; label: string; pull: number; why: string }
export function heirs(s: State): Heir[] {
  const e = emp(s), a = e.boy.able, out: Heir[] = [{ id: "boy", label: "Your son", pull: a >= 5 ? 2 : a >= 3 ? 1 : a >= 1 ? 0 : -1, why: a >= 5 ? "He's able, and they know it." : a >= 3 ? "He'll do. He's been taught." : a >= 1 ? "He's willing." : "He makes very good chairs." }];
  for (const id of G.table(s).filter((x) => s.men[x].might >= 5).sort((x, y) => s.men[y].might - s.men[x].might).slice(0, 2)) out.push({ id, label: G.short(id), pull: s.men[id].might >= 9 ? 2 : 1, why: `Might ${s.men[id].might}. The others are used to him, and some of them hate it.` });
  return out;
}
/** Who would still be yours the morning after. Uses the truth if you're dead, and only what you can see if you're asking. */
export function reckon(s: State, heir: string, truth: boolean): Row[] {
  const e = emp(s), h = heirs(s).find((x) => x.id === heir), pull = h?.pull ?? 0, rows: Row[] = [], heirMan = MEN[heir] ? heir : null;
  for (const p of Object.values(e.places)) { const d = PLACES[p.id];
    if (p.holder === "ally") { const need = 6 - Math.min(1, Math.max(0, pull)), parts = [{ label: "Your name in Greece", n: e.name }, { label: "What friendship needs", n: -need }], sc = e.name - need; rows.push({ id: p.id, name: d.name, holds: sc >= 0, score: sc, worth: d.ring + 1, why: p.king ? `${G.short(p.king)} keeps his word to a dead man, or he doesn't` : sc >= 0 ? "They stayed because they wanted to" : "They were friends with you, not with your name", parts, year: 0 }); continue; }
    if (p.holder !== "you") continue; const id = govOf(s, p.id);
    if (!id) { rows.push({ id: p.id, name: d.name, holds: false, score: -3, worth: d.ring + 1, why: "There was nobody in it", parts: [], year: 0 }); continue; }
    const m = s.men[id], seen = truth || reading(s, id).sure, parts: Part[] = [{ label: seen ? `His heart: ${G.band(m.love).toLowerCase()}` : "His heart, if he's as he was", n: seen ? m.love : Math.max(0, Math.min(2, m.love)) }];
    if (m.oath) parts.push({ label: "The great oath", n: truth && m.falseOath ? 0 : 2 }); if (m.bound) parts.push({ label: "He's family", n: 2 }); if (pull) parts.push({ label: heir === id ? "He's the heir" : pull > 0 ? "The heir is worth following" : "The heir isn't", n: heir === id ? 9 : pull }); if (heirMan && heirMan !== id && (G.isRival(s, id, heirMan) || m.want === "power")) parts.push({ label: `He won't serve ${G.short(heirMan)}`, n: -2 });
    parts.push({ label: "Distance", n: -d.ring }); if (m.hostage) parts.push({ label: "His son is free to go", n: -1 }); if (s.dread >= 4) parts.push({ label: "He isn't afraid any more", n: s.dread >= 7 ? -2 : -1 });
    const sc = parts.reduce((a, q) => a + q.n, 0); rows.push({ id: p.id, name: d.name, holds: sc >= 1, score: sc, worth: d.ring + 1 + (d.silver >= 3 ? 1 : 0), who: id, why: sc >= 1 ? (m.oath && !m.falseOath ? "He'd sworn, and he meant it" : m.bound ? "They were family" : "He was fond of you. It surprised everyone") : m.hostage ? "His son came home, and told him things" : m.owes ? "The man he owed was dead" : s.dread >= 4 ? "He'd only ever been afraid" : "It was a long way, and there was nobody to stop him", parts, year: 0 }); }
  const dm = s.posts.door, hs = s.people - 5 + pull + (dm && dm !== YOU ? 1 : 0) - (s.kin > 2 ? 2 : s.kin ? 1 : 0); rows.push({ id: "syracuse", name: "Syracuse", holds: hs >= 0, score: hs, worth: 4, why: hs >= 0 ? "They went on opening the shops" : "They pulled down the citadel, singing", parts: [{ label: "The people", n: s.people - 5 }, ...(pull ? [{ label: "The heir", n: pull }] : []), ...(dm && dm !== YOU ? [{ label: "A man at the door", n: 1 }] : []), ...(s.kin ? [{ label: "Families of the dead", n: s.kin > 2 ? -2 : -1 }] : [])], year: 0 });
  const y0 = bc(e); [...rows].filter((r) => !r.holds).sort((a, b) => a.score - b.score).forEach((r, i) => { r.year = y0 - 1 - i - Math.max(0, 3 + Math.min(0, r.score)); }); return rows;
}
export const legacy = (rows: Row[]) => ({ score: rows.filter((r) => r.holds).reduce((a, r) => a + r.worth, 0), of: rows.reduce((a, r) => a + r.worth, 0) });
export const bestHeir = (s: State) => heirs(s).map((h) => ({ h, n: legacy(reckon(s, h.id, false)).score })).sort((a, b) => b.n - a.n)[0].h;
function deathbed(s: State, wine: boolean): EScene {
  const e = emp(s), hs = heirs(s); return { kind: "deathbed", art: "hearth", title: wine ? "The night you won" : "The physicians have stopped arguing", source: "Diodorus 15.73.5 to 15.74.4; Plutarch, Dion 6", history: true, roles: {}, text: `${wine ? "You drink to Athens, and to Hector, and to the god who told you. By morning you can't feel your hands. Your betters. It was only ever poets." : `You're ${age(e)}. You've died in your sleep every night for thirty years, and it turns out to be like this: a lamp, a bad smell, people being kind.`}\n\nThey've left the door open. They want a name.`, options: [...hs.map((h) => ({ label: h.label, fx: [] as Fx[], go: h.id, hint: h.why })), { label: "\"Nobody. Give them back the city\"", fx: [] as Fx[], go: "nobody", hint: s.people >= 6 && s.dread <= 4 ? "They'd know what to do with it" : "They've forgotten how. You saw to that" }] };
}
/** The one door out, from the story: Damocles was allowed to leave. Cicero says Dionysius never could. */
export function door(s: State): { label: string; ok: boolean }[] { const e = emp(s); return [{ label: "Nobody's afraid of you (dread 2 or less)", ok: s.dread <= 2 }, { label: "The people would walk with you (people 6 or more)", ok: s.people >= 6 }, { label: "No family is owed blood", ok: s.kin === 0 }, { label: "There's no plot", ok: !s.plot }, { label: "You're past fifty", ok: age(e) >= 50 }]; }
export function getUp(s: State) {
  const e = emp(s); if (e.scenes.length || !door(s).every((d) => d.ok)) return; const rows = reckon(s, "nobody", true); rows.forEach((r) => { if (r.id === "syracuse") { r.holds = true; r.why = "They voted. It took all day"; } }); const l = legacy(rows); tell(s, "You got up from under the sword, and walked home.", true);
  e.over = { won: true, how: "walked", title: "You get up", epithet: "who got up", rows, ...l, text: "You take the ring off and put it on the table. You send the guard home. Nobody moves, because nobody has ever seen this done.\n\nThen you walk out, down the hill, through the market. A woman selling onions looks at you, and looks again. \"You're in the way,\" she says.\n\nBehind you, on one horsehair, over an empty chair, it's still hanging." };
}
function reckonEnd(s: State, heir: string) {
  const e = emp(s), none = heir === "nobody", rows = reckon(s, heir, true); if (none) rows.forEach((r) => { if (r.id === "syracuse") { r.holds = s.people >= 6 && s.dread <= 4; r.why = r.holds ? "They voted, and nobody was stabbed" : "They couldn't agree on who should speak first"; } });
  const l = legacy(rows), best_ = l.score, far = rows.filter((r) => r.holds && r.id !== "syracuse").length, total = rows.length - 1, syr = rows.find((r) => r.id === "syracuse")!.holds;
  const works = e.works.length; const [title, line] = far >= 5 && far >= total * 0.7 && syr ? ["Bonds of adamant", "It held. Not the fear: that went out with the lamp. It was the other thing."] : best_ >= 9 && syr ? ["A name that opened doors", "A good part of it stood. Your heir spent it slowly, and well, and thought it was his."] : syr && far >= 1 ? ["Your father's city", "Syracuse stood, and a little of the rest. In the harbours of Italy they turned your statues round and carved someone else on the back."] : syr ? ["A fair winding-sheet", "You died in your own bed, a tyrant, which hardly anyone does. By summer it was all gone but the city."] : best_ > 0 ? ["The shape of it", "Syracuse went first. A few men, a long way off, went on keeping faith with nobody."] : ["One horsehair", "You'd held it up with your own two hands. Nobody had noticed, until you put them down."];
  tell(s, `You died, at ${age(e)}. ${none ? "You named nobody." : `You named ${MEN[heir] ? G.short(heir) : "your son"}.`}`, true);
  e.over = { won: best_ >= 9 || (syr && far >= 1), how: "legacy", title, epithet: title_(s), rows, ...l, heir, text: `${line}${works ? `\n\n${works > 1 ? "The things you built" : "The thing you built"} went on standing. People asked who'd made ${works > 1 ? "them" : "it"}, and were told.` : ""}` };
}
const title_ = (s: State) => { const e = emp(s), k = s.flags.kills ?? 0; return e.name >= 8 && s.dread <= 3 ? "the Just" : e.poems >= 3 ? "the Poet" : k >= 5 ? "the Butcher" : s.dread >= 7 ? "the Feared" : held(s).length >= 5 ? "the Great" : e.works.length >= 3 ? "the Builder" : Object.values(e.places).filter((p) => p.holder === "empty").length >= 2 ? "who moved cities" : "the Elder"; };
function end(s: State, how: EEnd["how"], title: string, text: string, killers?: string[]) { const e = emp(s), rows = reckon(s, "boy", true); rows.forEach((r) => { if (how === "carthage" && r.id === "syracuse") { r.holds = false; r.why = "Carthage was in it"; } }); tell(s, how === "sword" ? `You were killed by ${killers!.map(name).join(" and ")}.` : "Carthage took Syracuse.", true); e.over = { won: false, how, title, text, epithet: title_(s), rows, ...legacy(rows), killers, heir: "boy" }; }
/** A pardoned king comes back to the table small, warm and in debt. */
export function afterPrisoner(s: State, sc: EScene, i: number) { if (sc.kind === "prisoner" && sc.options[i]?.go === "pardon") { const m = s.men[sc.roles.A]; m.status = "table"; m.love = 2; m.might = 2; m.owes = 2; emp(s).name = clamp(emp(s).name + 1, 0, 10); G.table(s).forEach((id) => { const p = placeOf(s, id); if (p && farHold(s, id, p) <= 0) emp(s).places[p].drift = Math.min(2, emp(s).places[p].drift + 1); }); } }
void COURT;
