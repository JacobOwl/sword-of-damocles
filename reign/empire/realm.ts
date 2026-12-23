// The empire as a second act of the same reign: the same season, table, sword and actions. Each town is a seat; the man you send there leaves your sight.
// One thing is new: a man out there is held only by what tied him to you before he left. He writes, and you judge him by it.
// Two years of peace, then a year in which Magon goes from town to town and asks each of your men for his keys.
import * as G from "../core/engine.ts";
import { MEN, TOWNS, YOU, WANTS } from "../core/data.ts";
import * as P_ from "../core/rivals.ts";
import { ACTS, type Act, type Need } from "../core/acts.ts";
import type { Fx, Scene, State, Step } from "../core/types.ts";
import D from "./data/realm.json" with { type: "json" };
import L from "./data/letters.json" with { type: "json" };

export type Tone = "arrived" | "honest" | "stiff" | "sweet" | "excuse" | "luck" | "greed";
export interface Letter { t: number; who: string; town: string; text: string; tone: Tone }
/** One man in one town. `crown`: how far he has got towards being his own master, 0 to 5. You're never shown it. */
export interface Gov { who: string; since: number; crown: number; met?: number; seen?: { t: number; by: string; text: string; bad: boolean }; more?: number; asked?: number; ship?: number }
export interface Front { town: string; force: number; by: "land" | "sea"; all?: boolean }
export interface Realm {
  from: number; land: number; end: number; war: boolean; govs: Record<string, Gov>; letters: Letter[]; short: Record<string, "king" | "luck">; extra: Record<string, number>;
  fronts: Front[]; hit: Record<string, number>; kings: Record<string, string>; used: string[]; heard: Record<string, number>; courted?: string; courtedAt?: number; pick?: string; built?: number; walls?: Record<string, number>; last?: boolean; lastStorm?: number; lastSum?: string; lastN?: number; fires?: string[]; stayed?: string[]; peace?: boolean; past: { who: string; town: string; from: number; to: number; end: string }[];
}
/** Towns you must still hold when Magon goes home. */
export const NEED_TOWNS = 5;
export const PEACE = 8, WAR = 4;
/** What a town that holds costs him. */
export const HOLD = 3;
/** How much of what's left comes to Syracuse when he has no town to leave men in. */
export const LASTING = 0.7;
/** Carthage counts your towns too. Each one past what you need brings more of an army. */
export const feared = (s: State) => 2 * Math.max(0, counted(s).length - NEED_TOWNS);

export const realm = (s: State) => s.flags.realm as Realm;
export const on = (s: State) => !!s.flags.realm;
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const pick = <T>(s: State, xs: T[]) => xs[Math.floor(G.rnd(s) * xs.length)];
const T = (id: string) => TOWNS[id]?.name ?? id;
const n_ = (id: string) => G.short(id);
const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1");
export const fill = (s: State, x: string, r: { A?: string; B?: string; P?: string; N?: number | string; H?: number | string } = {}) => x.replace(/\{A\}/g, r.A ? n_(r.A) : "he").replace(/\{B\}/g, r.B ? (MEN[r.B] ? n_(r.B) : r.B) : "").replace(/\{P\}/g, r.P ? T(r.P) : "").replace(/\{N\}/g, String(r.N ?? "")).replace(/\{H\}/g, String(r.H ?? "")).replace(/\{F\}/g, G.foe(s));

// ---------- the towns ----------
/** Towns you hold with people in them, Syracuse left out. */
export const held = (s: State) => Object.values(s.towns).filter((t) => t.id !== "syracuse" && t.holder === "you" && t.fate !== "moved").map((t) => t.id);
/** What counts at the end: yours, and those that call you a friend. */
export const counted = (s: State) => Object.values(s.towns).filter((t) => t.id !== "syracuse" && ((t.holder === "you" && t.fate !== "moved") || t.holder === "ally")).map((t) => t.id);
export const govOf = (s: State, town: string): Gov | null => realm(s)?.govs[town] ?? null;
export const townOf = (s: State, id: string) => Object.keys(realm(s)?.govs ?? {}).find((t) => realm(s).govs[t].who === id) ?? null;
export const abroad = (s: State) => Object.values(realm(s)?.govs ?? {}).map((g) => g.who);
export const bare = (s: State) => held(s).filter((t) => !govOf(s, t));

/** What holds a man you can't see. Fear stays at home, and his seat is his own now: only debts, marriage, oath and son cross the hills. */
export const ties = (s: State, id: string) => G.links(s, id).filter((l) => l.kind !== "fear" && l.kind !== "seat");
export const tieSum = (s: State, id: string) => ties(s, id).reduce((a, l) => a + l.n, 0);
const wants = (s: State, id: string) => (s.men[id].want === "power" ? (s.men[id].might >= 8 ? 5 : 3) : 1);
/** The truth, for the engine only: is he still yours? */
export const loyal = (s: State, id: string) => s.men[id].love + tieSum(s, id) - (s.men[id].falseOath ? 2 : 0) >= wants(s, id);
/** What a player can know before he goes: his ties alone, against the most he could need. */
export const sound = (s: State, id: string): "yes" | "maybe" | "no" => {
  const c = tieSum(s, id), r = G.reading(s, id), [lo, hi] = ({ "Hates you": [-5, -3], Bitter: [-2, -1], Unsure: [0, 1], Loyal: [2, 3], Devoted: [4, 5] } as Record<string, [number, number]>)[r.label] ?? [-5, 5], need = s.men[id].wantKnown && s.men[id].want === "power" ? wants(s, id) : 1;
  return lo + c - 1 >= need ? "yes" : hi + c < need ? "no" : "maybe"; // gratitude fades out there, so a man on the line isn't sound
};

const wallsOf = (s: State, town: string) => Math.max(1, Math.round((TOWNS[town].need ?? 8) / 2) + (s.towns[town].fate === "settled" ? 3 : s.towns[town].fate === "sacked" ? -2 : 0) + (realm(s).extra[town] ?? 0));
export function strength(s: State, town: string, who = govOf(s, town)?.who): { label: string; n: number }[] {
  const out = [{ label: s.towns[town].fate === "settled" ? "Its walls, and your old soldiers" : who ? "Its walls" : "Its walls, with nobody to command them", n: who || s.towns[town].fate === "settled" ? wallsOf(s, town) : Math.floor(wallsOf(s, town) / 2) }];
  if (who) out.push({ label: `${n_(who)}'s War`, n: G.skillIn(s, who, "war") }, { label: "Half his might", n: Math.floor(s.men[who].might / 2) });
  const f = realm(s).fronts.find((x) => x.town === town);
  if (f?.by === "sea") { const a = s.posts.ships, adm = a && !G.away(s, a) ? Math.floor(G.skillIn(s, a, "war") / 2) : 0; out.push({ label: "Your ships, off the coast", n: Math.floor(s.ships / 3) + adm }); }
  const g = Object.keys(s.plan).find((x) => s.plan[x] === `war-relief:${town}`); if (g) out.push(...relief(s, g));
  return out;
}
const relief = (s: State, id: string) => [{ label: "Half your army", n: Math.floor(s.army / 2) }, { label: `${id === YOU ? "Your" : `${n_(id)}'s`} War`, n: G.skillIn(s, id, "war") }];
export const total = (s: State, town: string, who?: string) => strength(s, town, who).reduce((a, x) => a + x.n, 0);
export const bonus = (s: State, id: string) => (G.skillIn(s, id, "silver") >= 4 ? 2 : 1);
const base = (s: State, town: string) => (s.towns[town].fate === "sacked" ? 0 : (TOWNS[town].silver ?? 0) + (s.towns[town].fate === "spared" ? 1 : 0));
export const pays = (s: State, town: string) => base(s, town) + (govOf(s, town) ? bonus(s, govOf(s, town)!.who) : 0);

/** Masons: silver you send a town now is wall when Magon comes. One town a season, three times each. */
export const WALL = 4, WALL_ADDS = 2, WALL_MOST = 3;
export const wallBlocked = (s: State, town: string): string | null => { const R = realm(s); return R.last ? "It's too late to build." : (R.walls?.[town] ?? 0) >= WALL_MOST ? "They can't go any higher." : R.built === s.t ? "Your masons are already at work this season." : s.silver - G.committed(s) < WALL ? `Needs ${WALL} silver.` : null; };
export function wall(s: State, town: string) { const R = realm(s); if (s.phase !== "plan" || !held(s).includes(town) || wallBlocked(s, town)) return; s.silver -= WALL; R.built = s.t; R.walls = { ...R.walls, [town]: (R.walls?.[town] ?? 0) + 1 }; R.extra[town] = (R.extra[town] ?? 0) + WALL_ADDS; }

// ---------- beginning ----------
export const canBegin = (s: State) => !!s.over?.won && s.over.how !== "master" && !on(s);
/** From the last page of a siege you've won. Nothing you have is taken away. */
export function begin(s: State) {
  if (!canBegin(s)) return;
  G.ruleOn(s); // the first act's own way of going on: the same table, the next general, and a season of its own
  // the first season has one new thing in it, and nothing else
  if (s.flags.asks) s.flags.asks.live = null; // what he was about to ask for belongs to the siege
  s.scenes = []; s.matters = []; s.intents = []; s.phase = "scene"; delete s.flags.staged; s.goals = s.goals.filter((g) => g.done !== undefined);
  s.flags.realm = { from: s.t, land: s.t + PEACE, end: s.t + PEACE + WAR, war: false, govs: {}, letters: [], short: {}, extra: {}, fronts: [], hit: {}, kings: {}, used: [], heard: {}, past: [] } as Realm;
  s.landing = s.t + PEACE;
  // The night the siege ended everybody embraced everybody. It buys you a year in which nobody has the face to begin.
  s.plot = null; s.flags.quiet = s.t + 3; s.kin = 0; s.guard = Math.max(s.guard, 7); for (const id of G.table(s)) G.feel(s, id, 3, "you won the war together");
  for (const t of Object.values(s.towns)) if (t.holder === "carthage" && !["motya", "panormus"].includes(t.id)) s.towns[t.id] = { id: t.id, holder: "free" }; // "the survivors ... gained back their native lands": Diodorus 14.78.4
  const o = D.start; s.scenes.push(mk(s, "start:ruins", o.ruins, {})); if (s.towns.leontini.holder !== "you") s.scenes.push(mk(s, "start:pay", o.pay, {}));
}
type Raw = { title: string; text: string; art?: string; kind?: string; source?: string; guest?: string; options: any[] };
function mk(s: State, id: string, d: Raw, r: { A?: string; B?: string; P?: string; N?: number | string; H?: number | string }): Scene {
  const f = (x?: string) => (x === undefined ? undefined : fill(s, x, r));
  return { kind: "realm", id, A: r.A, B: r.B && MEN[r.B] ? r.B : undefined, town: r.P, who: r.A, art: d.art, source: /^Our scenes?$/.test(d.source ?? "") ? undefined : d.source, history: d.kind === "history", title: f(d.title)!, text: f(d.text)!, ...(d.guest ? { guest: { id: d.guest, name: ({ magon: "Magon of Carthage", pharacidas: "Pharacidas the Spartan" } as Record<string, string>)[d.guest] } } : {}),
    options: d.options.map((o) => ({ ...o, fx: (o.fx ?? []) as Fx[], label: f(o.label)!, hint: f(o.hint), after: f(o.after) })) } as Scene;
}

// ---------- what a man out there feels ----------
const G_LOVE = (s: State, id: string, n: number, why: string) => { const m = s.men[id]; if (!m || !n) return; if (n <= -2 && m.traits.includes("grudging")) n -= 1; m.love = clamp(m.love + n, -5, 5); m.log.push({ t: s.t, love: n, why }); };
function far(s: State, id: string | undefined, xs: [string, number][] | undefined, why: string) {
  if (!id || !xs || !s.men[id]) return; const t = townOf(s, id), g = t ? govOf(s, t) : null;
  for (const [k, n] of xs) { if (k === "love") G_LOVE(s, id, n, why); if (k === "might") s.men[id].might = clamp(s.men[id].might + n, 1, 12); if (k === "crown" && g) g.crown = Math.max(0, g.crown + n); }
}
const bookSays = (s: State, id: string, status: string) => { const b = s.flags.arcs?.prev?.[id]; if (b) b.status = status; }; // the stories shouldn't take a posting for a death
/** He goes. From here on the table doesn't see him, and nor do you. */
function depart(s: State, id: string, town: string) {
  const m = s.men[id], was = !!s.plot?.members.includes(id);
  const p = P_.planOf(s, id), told = !!p?.traces.length; if (p) p.over = "sent"; // he takes his scheme with him
  const ask = s.flags.asks; if (ask?.live?.who === id) { ask.live = null; ask.last = s.t; } // whatever he was asking for, this is his answer
  G.vacate(s, id); if (was) G.leavePlot(s, id);
  m.status = "abroad"; m.tenure = 0; m.promise = null; m.seen = -9; bookSays(s, id, "abroad");
  realm(s).govs[town] = { who: id, since: s.t, crown: was || p?.aim === "gate" ? 2 : p?.aim === "chair" ? 1 : 0 };
  G_LOVE(s, id, m.want === "power" || m.want === "respect" ? 2 : m.want === "safety" ? 0 : 1, `you gave him ${T(town)}`);
  G.story(s, `${G.name(id)} went to hold ${T(town)}.`);
  if (!p || !told) return "";
  return p.known ? (p.aim === "gate" ? ` You know that he's been talking to Carthage. Now he has a gate of his own to talk about.` : p.aim === "chair" ? " He wanted your chair. He can't reach it from there, but he may find that he likes the one he's got." : p.target ? ` ${n_(p.target)} watched him go. That quarrel is over, for now.` : "") : ` ${p.aim === "gate" ? "The business with Carthage" : p.aim === "chair" ? "The business about your chair" : "The business at your table"} has gone quiet since he packed. That may tell you something.`;
}
function comeHome(s: State, id: string, town: string, why: string) {
  const g = govOf(s, town); if (g) realm(s).past.push({ who: id, town, from: g.since, to: s.t, end: why }); delete realm(s).govs[town];
  const m = s.men[id]; m.status = "table"; m.since = s.t; m.tenure = 0; bookSays(s, id, "table");
}
function lose(s: State, town: string, to: "carthage" | "free") { s.towns[town] = { id: town, holder: to }; delete realm(s).extra[town]; delete realm(s).walls?.[town]; }
/** He has stopped being anybody's man but his own. */
const gone = (g: Gov) => g.crown >= 3;

// ---------- letters ----------
function letter(s: State, town: string, tone: Tone) {
  const R = realm(s), g = R.govs[town], by = (L.byman as any)[g.who]?.[tone] as string[] | undefined;
  // nobody sends a letter that you've had before, from him or from anybody else
  const had = (x: string) => R.letters.some((q) => q.text === fill(s, x, { P: q.town })), mine_ = [...(by ?? []), ...((L as any)[tone] as string[])], all = mine_.map((x) => fill(s, x, { P: town })), left = mine_.filter((x) => !had(x)).map((x) => fill(s, x, { P: town })), own = (by ?? []).filter((x) => !had(x)).map((x) => fill(s, x, { P: town }));
  R.letters.push({ t: s.t, who: g.who, town, tone, text: own.length && G.rnd(s) < 0.6 ? own[0] : pick(s, left.length ? left : all) }); if (R.letters.length > 60) R.letters.shift();
}
export const lettersOf = (s: State, town: string) => { const g = govOf(s, town); return g ? realm(s).letters.filter((x) => x.town === town && x.who === g.who && x.t >= g.since) : []; };

/** What a man who's been to look can say. He finds out if his Spying is half the other man's might, as when he watches a man at home; and a friend covers for a friend. */
function look(s: State, by: string, town: string): { text: string; bad: boolean; sure: boolean } {
  const g = govOf(s, town)!, id = g.who, bad = g.crown >= 1 || !loyal(s, id), eye = by === YOU ? 9 : G.skillIn(s, by, "secrets");
  if (by !== YOU && (G.isFriend(s, by, id) || !!s.plot?.members.includes(by))) return { text: `${n_(by)} says: "He's yours. I'd bet my house on it."`, bad: false, sure: false };
  if (eye * 2 < s.men[id].might) return { text: `${n_(by)} was shown what he was meant to see. He couldn't say either way.`, bad: false, sure: false };
  return { text: bad ? (gone(g) ? "The garrison has sworn to him, and not to you." : g.crown >= 1 ? "He's been hiring men, and he hasn't told you." : "He isn't doing anything yet. But he speaks of you as if you were dead.") : "He's yours. He grumbles about you in front of anybody.", bad, sure: true };
}

// ---------- errands ----------
const KINDS = ["hold", "look", "recall", "war-relief"];
const FAC: Record<string, string> = { citizens: "Nobody left at your table for the citizens: people −1 a season", rich: "Nobody left at your table for the rich: silver −1 a season", guard: "Nobody left at your table for the mercenaries: army −1 a season" };
export const lastOf = (s: State, id: string) => { const f = MEN[id].faction; return FAC[f] && G.table(s).filter((x) => MEN[x].faction === f).length === 1 ? FAC[f] : null; };
function preview(s: State, id: string, spot: string): G.Preview | null {
  const [k, town] = spot.split(":"); if (!KINDS.includes(k)) return null;
  const no = (why: string): G.Preview => ({ ok: false, why, result: "fail", gives: [] }), g = govOf(s, town), out = id !== YOU && s.men[id]?.status !== "table";
  if (s.towns[town]?.holder !== "you" || s.towns[town].fate === "moved") return no("It isn't yours.");
  if (k === "recall") return !g || g.who !== id ? no("He isn't there.") : homeCount(s, id) >= 7 ? no("There's no chair free for him. Send somebody out first.") : { ok: true, result: "steady", gives: ["He comes home at the end of the season, if he'll come", `Nobody is left in ${T(town)}`] };
  if (out) return no("He isn't at your table.");
  if (id === YOU ? s.hurt > s.t : s.men[id].hurt > s.t) return no(id === YOU ? "You are wounded this season." : `${n_(id)} is recovering.`);
  if (id !== YOU && s.men[id].mood === "afraid") return no(`${n_(id)} is afraid, and won't leave the city.`);
  if (k === "hold") {
    if (id === YOU) return no("You can't live in two places.");
    if (realm(s).last) return no(`${G.foe(s)} is on the road.`);
    const f = lastOf(s, id), a = total(s, town, id);
    return { ok: true, result: "steady", total: a, gives: [`Silver +${bonus(s, id)} a season`, `Holds it with ${a}`, ...(f ? [f] : [])], note: g ? `${n_(g.who)} would come home.` : undefined };
  }
  if (k === "look") return !g ? no("There's nobody there to look at.") : { ok: true, result: "steady", gives: id === YOU ? ["You see for yourself", `${n_(g.who)}: heart +2`] : [G.skillIn(s, id, "secrets") * 2 >= s.men[g.who].might ? `He'll find out if ${n_(g.who)} is still yours` : `His Spying is too low to see through ${n_(g.who)} (might ${s.men[g.who].might})`] };
  const f = realm(s).fronts.find((x) => x.town === town); if (!f) return no("Nobody is attacking it.");
  const parts = relief(s, id), n = strength(s, town).filter((x) => !relief(s, id).some((p) => p.label === x.label) && x.label !== "Half your army" && !/ War$/.test(x.label.replace(`${g ? n_(g.who) : "@"}'s War`, ""))).reduce((a, x) => a + x.n, 0) + parts.reduce((a, x) => a + x.n, 0);
  return { ok: true, result: n >= f.force ? "sure" : "fail", total: n, need: f.force, parts: `${T(town)} ${n - parts.reduce((a, x) => a + x.n, 0)} + half your army ${parts[0].n} + War ${parts[1].n}`, gives: ["Army −1"] };
}
/** How many chairs would be taken at home next season. */
const homeCount = (s: State, less?: string) => G.table(s).filter((x) => !s.plan[x]?.startsWith("hold:")).length + Object.keys(s.plan).filter((x) => x !== less && s.plan[x].startsWith("recall:")).length;

function jobs(s: State, add: (x: Step) => void) {
  const R = realm(s); R.short = {};
  // Silver is counted before anything else happens: a man who has stopped being yours stops sending it.
  for (const t of held(s)) { const g = R.govs[t]; if (!g || !pays(s, t)) continue; if (g.crown >= 2) R.short[t] = "king"; else if (s.t > g.since && G.rnd(s) < 0.1) R.short[t] = "luck"; }
  for (const id of Object.keys(s.plan)) if (s.plan[id].startsWith("war-relief:")) { s.army = Math.max(0, s.army - 1); s.flags.marching = true; }
  for (const id of Object.keys(s.plan)) {
    const [k, town] = s.plan[id].split(":"); if (k !== "look") continue; const g = R.govs[town]; if (!g) continue;
    if (id === YOU) { const was = g.crown; g.crown = Math.max(0, g.crown - 1); G_LOVE(s, g.who, 2, "you came to see him"); g.met = s.t; const bad = was >= 2 || !loyal(s, g.who), k_ = bad ? "bad" : was >= 1 || s.men[g.who].love < 2 ? "mid" : "good", d = G.inTurn(s, `visit_${k_}`, D.visit[k_] as any[]) as unknown as Raw, say = bad ? "The garrison looks to him before it looks to you." : was >= 1 ? "He's been thinking about it. He hasn't done anything." : "He's yours."; g.seen = { t: s.t, by: YOU, bad, text: say };
      const free = homeCount(s) < 7;
      s.scenes.push(mk(s, "visit", { ...d, kind: "invention", source: D.visit.source, options: [
        { go: "stay", label: "Thank him, and go home", hint: `${say} Heart +2 for the visit`, after: (D.visit.ride as Record<string, string>)[town] },
        { go: "home", label: "Take him back with you", hint: free ? `He'll come: you have six guards with you and he's at breakfast. Nobody is left in ${T(town)}` : "", ...(free ? {} : { blocked: "There's no chair free for him" }), after: "You told him while his horse was being saddled. He looked back at the town once, from the bridge." },
        ...(bad ? [{ go: "seize", label: "Have him killed at his own table", hint: `Dread +2. ${T(town)} stays yours, with nobody in it. ${((xs) => (xs.length ? `${list(xs.map(n_))} won't forgive it` : "The others will hear how it was done"))(G.table(s).filter((x) => G.isFriend(s, x, g.who)))}${ties(s, g.who).length ? ", and whatever tied him to you ends with him" : ""}`, after: "Your six were quicker than his men were. The rest of them stood there, and then somebody began to clear the plates." }] : []),
      ] }, { A: g.who, P: town })); continue; }
    const r = look(s, id, town); g.seen = { t: s.t, by: id, text: r.text, bad: r.bad }; add({ kind: "spies", who: g.who, other: id, title: `${n_(id)} has been to ${T(town)}`, text: r.text, delta: r.sure ? [r.bad ? `${n_(g.who)} isn't yours` : `${n_(g.who)} is yours`] : [], good: r.sure && !r.bad });
  }
}

// ---------- the season out there ----------
function season(s: State, add: (x: Step) => void) {
  const R = realm(s), news = (x: Step) => add(x);
  // men who were sent, and men who were called
  for (const id of Object.keys(s.plan)) {
    const [k, town] = s.plan[id].split(":");
    if (k === "recall" && R.govs[town]?.who === id) {
      const g = R.govs[town];
      if (gone(g) || (g.crown >= 1 && s.men[id].love < 0)) { g.crown = Math.max(3, g.crown); g.seen = { t: s.t, by: "word", bad: true, text: "You called him home, and he didn't come." }; news({ kind: "town", who: id, title: `${n_(id)} isn't coming home`, text: fill(s, G.inTurn(s, "refuse", D.refuse), { A: id, P: town }), delta: ["You know now"], good: false }); }
      else { comeHome(s, id, town, "came home"); if (s.men[id].want === "power" || s.men[id].want === "respect") G.feel(s, id, -1, `you took ${T(town)} away from him`); see(s, id); news({ kind: "town", who: id, title: `${n_(id)} is home from ${T(town)}`, text: `He's thinner, and he's brought you some honey. Might ${s.men[id].might}. ${G.band(s.men[id].love)}.`, delta: [`Nobody is in ${T(town)}`], good: true }); }
    }
  }
  for (const id of Object.keys(s.plan)) {
    const [k, town] = s.plan[id].split(":"); if (k !== "hold" || s.men[id]?.status !== "table" || s.towns[town].holder !== "you") continue; const g = R.govs[town];
    if (g) {
      if (gone(g)) { g.crown = 4; g.seen = { t: s.t, by: "word", bad: true, text: `He wouldn't let ${n_(id)} in.` }; news({ kind: "town", who: g.who, other: id, title: `${n_(g.who)} won't open the gate`, text: fill(s, D.barred, { A: g.who, P: town, B: id }), delta: [`${n_(g.who)} isn't yours`], good: false }); continue; }
      comeHome(s, g.who, town, "was relieved"); see(s, g.who); news({ kind: "town", who: g.who, title: `${n_(g.who)} is home from ${T(town)}`, text: fill(s, G.inTurn(s, "relieved", D.relieved), { B: id, P: town }), good: true });
    }
    const word = depart(s, id, town); news({ kind: "town", who: id, title: `${n_(id)} has gone to ${T(town)}`, text: `His chair is empty. From now on you have his letters.${word}`, delta: [...(lastGone(s, id) ? [lastGone(s, id)!] : [])], good: true });
  }
  if (R.war) fight(s, news); if (s.over) return;
  drift(s, news);
  courting(s, news);
  // a man who made himself a king, and his town taken back
  for (const [town, id] of Object.entries(R.kings)) if (s.towns[town].holder === "you") { delete R.kings[town]; if (s.men[id].status === "gone") { s.men[id].status = "table"; bookSays(s, id, "table"); s.scenes.push(mk(s, "taken", D.taken as Raw, { A: id, P: town })); } }
  if (s.t + 1 >= R.end || R.peace) finish(s);
}
const lastGone = (s: State, id: string) => { const f = MEN[id].faction; return FAC[f] && !G.table(s).some((x) => MEN[x].faction === f) ? FAC[f] : null; };
const see = (s: State, id: string) => G.see(s, id);

/** Out of sight: gratitude fades, might grows, and a man who isn't held begins to think. */
function drift(s: State, news: (x: Step) => void) {
  const R = realm(s);
  for (const town of Object.keys(R.govs)) {
    const g = R.govs[town]; if (g.since === s.t) { letter(s, town, "arrived"); continue; }
    const m = s.men[g.who], n = s.t - g.since;
    if (n % 2 === 0) { m.might = clamp(m.might + (m.traits.includes("modest") ? 0 : 1), 1, 12); }
    if (n % 2 === 1 && m.love > 0 && s.t - (g.met ?? -9) > 2 && !m.traits.includes("steadfast")) G_LOVE(s, g.who, -1, "nobody has been to see him");
    if (m.want === "power" && m.might >= 5 && n % 2 === 0) G_LOVE(s, g.who, -1, "he's used to giving the orders");
    if (m.want === "glory" && !R.war && n % 3 === 0) G_LOVE(s, g.who, -1, "nothing ever happens there");
    if (m.want === "people" && s.people <= 3) G_LOVE(s, g.who, -1, "of what he hears from home");
    if (m.might >= 8 && m.want !== "power" && !m.oath && !m.hostage && !m.traits.includes("modest") && G.rnd(s) < 0.25) { m.want = "power"; m.wantKnown = false; }
    g.crown = loyal(s, g.who) ? Math.max(0, g.crown - 1) : g.crown + 1;
    if (m.want === "silver" && !m.wantKnown && n >= 3) m.wantKnown = true;
    m.hist[s.t] = m.love;
    // Magon writes to them too. A man who's yours passes it on.
    if (!R.war && s.t >= R.from + 3 && s.t - (R.heard[town] ?? -9) >= 4 && G.rnd(s) < 0.3) { R.heard[town] = s.t;
      if (loyal(s, g.who) && g.crown === 0) { g.seen = { t: s.t, by: "word", bad: false, text: `He sent you ${G.foe(s)}'s letter with the seal unbroken.` }; news({ kind: "town", who: g.who, title: `${n_(g.who)} has sent you a letter`, text: `It's from ${G.foe(s)}, and it's addressed to ${n_(g.who)}. He hasn't opened it.`, delta: [`${n_(g.who)} is yours`], good: true }); }
      else { g.ship = s.t; g.crown += 1; const sp = s.posts.spies; if (sp && !G.away(s, sp) && !(sp !== YOU && s.plot?.members.includes(sp))) news({ kind: "spies", who: g.who, title: `A ship at ${T(town)}`, text: `${sp === YOU ? "You've" : `${n_(sp)} has`} heard that a small ship from Carthage lay at ${T(town)} for three nights. ${n_(g.who)} hasn't mentioned it.`, good: false }); } }
    const c = g.crown, lie = m.liar && c < 3, r = G.rnd(s);
    const tone: Tone = R.short[town] === "luck" ? "luck" : R.short[town] === "king" ? "excuse" : c >= 1 && !lie ? (r < 0.62 ? "sweet" : r < 0.82 ? "stiff" : "honest") : m.traits.includes("greedy") && r < 0.25 ? "greed" : m.love <= 0 ? (r < 0.6 ? "stiff" : "honest") : m.love >= 3 && r < 0.15 ? "sweet" : r < 0.82 ? "honest" : "stiff";
    letter(s, town, tone);
    if (c >= 5 && !R.war) crown(s, town);
  }
}
function crown(s: State, town: string) {
  const R = realm(s), g = R.govs[town], id = g.who, d = D.king, x = G.between(s, id).filter((q) => !/given him/.test(q));
  s.men[id].status = "gone"; bookSays(s, id, "gone"); R.kings[town] = id; R.past.push({ who: id, town, from: g.since, to: s.t, end: "made himself its king" }); delete R.govs[town]; lose(s, town, "free");
  G.story(s, `${G.name(id)} made himself king of ${T(town)}.`, true);
  s.scenes.push(mk(s, "king", { ...d, text: G.inTurn(s, "king", d.texts), options: d.options.filter((o) => (o as any).if !== "hostage" || s.men[id].hostage) } as Raw, { A: id, P: town, N: need(s, town), B: `You sent him there yourself. ${x.join(" ")}`.trim() }));
}
/** A town with nobody of yours in it listens to whoever comes. You're told a season before you lose it. */
function courting(s: State, news: (x: Step) => void) {
  const R = realm(s), c = R.courted; delete R.courted;
  if (c && held(s).includes(c) && !govOf(s, c)) { lose(s, c, "free"); news({ kind: "town", title: `${T(c)} has shut its gates`, art: "gate", text: `They've found that they can manage without you. ${G.foe(s)}'s friend made a speech about it, and there was a holiday.`, delta: ["You lose the town"], good: false }); G.story(s, `${T(c)} threw off your rule. Nobody of yours was there.`, true); R.courtedAt = s.t; }
  if (R.war || s.t < R.from + 2 || s.t - (R.courtedAt ?? -9) < 1) return;
  const open = bare(s).filter((t) => s.towns[t].fate !== "settled"); if (open.length) { R.courted = open[(s.seed + s.t) % open.length]; R.courtedAt = s.t; }
}

// ---------- Magon ----------
/** He starts with the towns nearest his own, and comes your way. */
const ROAD = ["motya", "panormus", "acragas", "gela", "messana", "catana", "aetna", "leontini"];
export const landForce = (s: State) => Math.round(s.storm * 0.5), seaForce = (s: State) => Math.round(s.storm * 0.36);
const his = (s: State) => Object.values(s.towns).filter((t) => t.holder === "carthage").map((t) => t.id), turned = (s: State) => [...new Set(realm(s).past.filter((p) => /king|opened|rode/.test(p.end) && ["exile", "gone"].includes(s.men[p.who].status)).map((p) => p.who))];
/** Free towns that call you a friend. They won't, once you've sold one. */
export const allied = (s: State) => Object.values(s.towns).filter((t) => t.holder === "ally").map((t) => t.id);
/** The towns he has had from you. */
export const took = (s: State) => his(s).filter((t) => t !== "motya" && t !== "panormus");
/** With nothing to show for a year, he stops splitting his army. */
export const allForce = (s: State) => Math.round(s.storm * 0.8);
/** What he brings to Syracuse: half of what he has left, the towns he holds, and the men who left you. Every town you lose on the way comes back here. */
export const lastParts = (s: State): { label: string; n: number }[] => [took(s).length ? { label: "Half of what he has left", n: Math.round(s.storm * 0.5) } : { label: "Most of what he has left, since he has no town of yours to leave men in", n: Math.round(s.storm * LASTING) }, { label: `3 for each town he holds (${his(s).length})`, n: his(s).length * 3 }, ...turned(s).map((id) => ({ label: `${n_(id)}, who went over to him`, n: Math.floor(s.men[id].might / 2) }))].filter((x) => x.n);
/** Once he sets out his number is known. What you do to him in that season still counts, one for one. */
const since = (s: State) => { const R = realm(s); return R.lastStorm === undefined ? 0 : s.storm - R.lastStorm; };
export const lastForce = (s: State) => { const R = realm(s); return Math.max(1, (R.lastN ?? lastParts(s).reduce((a, x) => a + x.n, 0)) + since(s)); };
/** What the season's jobs will add to him if nobody goes. */
export const loose = (s: State) => s.matters.filter((m) => !Object.values(s.plan).includes(`matter:${m.uid}`)).reduce((a, m) => a + G.jobStakes(s, m.uid).lose.reduce((b, x) => b + Number(/^Himilcon \+(\d+)$/.exec(x)?.[1] ?? 0), 0), 0);
export const atHome = (s: State) => { const w = s.posts.walls; return s.walls + (w && !G.away(s, w) ? G.skillIn(s, w, "war") : 0); };
function aim(s: State) {
  const R = realm(s), xs = ROAD.filter((t) => held(s).includes(t)).sort((a, b) => (R.hit[a] ?? 0) - (R.hit[b] ?? 0) || ROAD.indexOf(a) - ROAD.indexOf(b)); R.fronts = [];
  if (xs[0]) R.fronts.push({ town: xs[0], force: landForce(s), by: "land" });
  const b = xs.slice(1).find((t) => t !== "aetna" && t !== "leontini") ?? undefined; if (b) R.fronts.push({ town: b, force: seaForce(s), by: "sea" });
}
function falls(s: State, f: Front, text: string, news: (x: Step) => void) { lose(s, f.town, "carthage"); s.storm += 1; news({ kind: "town", art: "sack", title: `${T(f.town)} is lost`, text, delta: [`Himilcon +1`], good: false }); G.story(s, `${G.foe(s)} took ${T(f.town)}.`, true); }
function holds(s: State, f: Front, text: string, news: (x: Step) => void) { s.storm = Math.max(6, s.storm - HOLD); const g = govOf(s, f.town); if (g) { s.men[g.who].might = clamp(s.men[g.who].might + 1, 1, 12); G_LOVE(s, g.who, 1, `he held ${T(f.town)}`); g.seen = { t: s.t, by: "word", bad: false, text: `He held ${T(f.town)} against ${G.foe(s)}.` }; } news({ kind: "siege", who: g?.who, title: `${T(f.town)} held`, text, delta: [`Himilcon −${HOLD}`, ...(g ? [`${n_(g.who)}: might +1`] : [])], good: true }); G.story(s, `${g ? G.name(g.who) : "Your army"} held ${T(f.town)} against ${G.foe(s)}.`, true); }
function fight(s: State, news: (x: Step) => void) {
  const R = realm(s), say = (k: keyof typeof D.gates, f: Front, A?: string) => fill(s, G.inTurn(s, `g_${k}`, D.gates[k] as string[]), { A, P: f.town });
  if (R.last) return stand(s, news);
  for (const f of R.fronts) {
    if (!held(s).includes(f.town)) continue; R.hit[f.town] = s.t; const g = govOf(s, f.town), n = total(s, f.town), miss = f.force - n;
    if (g && (g.crown >= 2 || !loyal(s, g.who))) { // it was never about the walls
      const id = g.who; s.men[id].status = "exile"; bookSays(s, id, "exile"); R.past.push({ who: id, town: f.town, from: g.since, to: s.t, end: `opened the gate to ${G.foe(s)}` }); delete R.govs[f.town]; lose(s, f.town, "carthage"); const own = 1 + Math.ceil(s.men[id].might / 2); s.storm += own; const x = G.between(s, id).filter((q) => !/given him/.test(q));
      s.steps.push({ kind: "town", who: id, art: "gate", title: `${n_(id)} has opened the gate of ${T(f.town)}`, text: `${say("opened", f, id)}${x.length ? `\n\n${x.join(" ")}` : ""}`, delta: ["You lose the town", `${n_(id)} joins Himilcon, with his men`, `Himilcon +${own}`], good: false }); G.story(s, `${G.name(id)} opened ${T(f.town)} to ${G.foe(s)}.`, true); continue;
    }
    if (!g && miss > 0) { falls(s, f, say("empty", f), news); continue; }
    if (miss <= 0) { holds(s, f, g ? say("held", f, g.who) : say("alone", f), news); continue; }
    if (miss <= 5) { R.pick = f.town; s.scenes.push(mk(s, `thread:${f.town}`, D.thread as Raw, { A: g!.who, P: f.town, N: `${["one", "two", "three", "four", "five"][miss - 1]} hundred` })); continue; }
    const id = g!.who, brave = s.men[id].traits.includes("brave") || (s.men[id].love >= 4 && G.rnd(s) < 0.5);
    if (brave) { R.past.push({ who: id, town: f.town, from: g!.since, to: s.t, end: "died at the gate" }); delete R.govs[f.town]; s.men[id].status = "dead"; bookSays(s, id, "dead"); G.story(s, `${G.name(id)} died at the gate of ${T(f.town)}.`, true); falls(s, f, say("dead", f, id), news); }
    else { homeBeaten(s, id, f.town); falls(s, f, say("fell", f, id), news); }
  }
}
/** Seven chairs. A man who gets home when they're full finds the chair he had taken, and goes to his farm. */
function homeBeaten(s: State, id: string, town: string) { const full = G.table(s).length >= 7; comeHome(s, id, town, "lost it, and came home"); s.men[id].might = clamp(s.men[id].might - 2, 1, 12); see(s, id); if (full) { s.men[id].status = "gone"; bookSays(s, id, "gone"); G.story(s, `${G.name(id)} came home, and there was no chair for him.`); } }
/** The last season: everything he has, against your own walls. */
export const summoned = (s: State) => (realm(s).fires ?? []).reduce((a, id) => a + G.skillIn(s, id, "war") + Math.floor(s.men[id].might / 2), 0);
function stand(s: State, news: (x: Step) => void) {
  const R = realm(s); if (s.t % 2 === 1 && R.lastStorm !== undefined) R.lastStorm += 1; // his army grows every other season: he has already set out, and nobody told you about it
  const n = atHome(s) + summoned(s), f = lastForce(s), who = R.fires ?? [];
  if (n < f) { const e = D.ends.fell; s.over = { won: false, how: "breach", title: e.title, text: `${G.foe(s)} came with ${f}. You had ${n} on the walls.\n\n${e.text}`, epithet: G.epithet(s, false) }; G.story(s, `${G.foe(s)} took the city.`, true); return; }
  s.storm = Math.max(4, s.storm - 6); news({ kind: "siege", title: "The walls of Syracuse held", text: `He came with ${f}, and there were ${n} waiting. ${who.length ? `${list(who.map(n_))} stood on the wall beside you.` : ""} He tried it once, in the morning, and by the evening they were taking down their tents.`, delta: [`Himilcon −6`], good: true }); G.story(s, `${G.foe(s)} came to the walls of Syracuse, and went away again.`, true);
}
function finish(s: State) {
  const R = realm(s), xs = counted(s), won = xs.length >= NEED_TOWNS, e = won ? D.ends.won : D.ends.lost, true_ = abroad(s).filter((id) => loyal(s, id));
  s.over = { won, how: "peace", title: !won && xs.length >= NEED_TOWNS - 2 ? (xs.length === NEED_TOWNS - 1 ? "One town short" : "Two towns short") : e.title, epithet: won && xs.length >= 6 ? "the Archon of Sicily" : G.epithet(s, won), text: `${fill(s, e.text)}\n\n${xs.length ? `You hold ${list(xs.map(T))}. ` : "You hold no town but your own. "}${won ? "" : `You needed ${NEED_TOWNS}. `}${abroad(s).length ? (true_.length === abroad(s).length ? `${list(abroad(s).map(n_))} ${abroad(s).length > 1 ? "are" : "is"} still out there, and still yours.` : `Of the men you have out there, ${true_.length ? `${list(true_.map(n_))} ${true_.length > 1 ? "are" : "is"} still yours` : "not one is still yours"}. You may find out about the ${abroad(s).length - true_.length > 1 ? "others" : "other"} later.`) : ""}` };
  G.story(s, won ? `Peace with ${G.foe(s)}. You held ${xs.length} towns.` : `Peace with ${G.foe(s)}. You'd kept ${xs.length ? `only ${list(xs.map(T))}` : "nothing but Syracuse"}.`, true); void R;
}

// ---------- the start of a season ----------
function open(s: State) {
  const R = realm(s), rel = s.t - R.from; if (R.war || s.t >= R.land) s.landing = R.land; else { R.land = s.landing; R.end = R.land + WAR; }
  if (!R.war && s.t >= R.land) {
    const more = feared(s); s.storm += more; if (more) s.steps.push({ kind: "town", art: "carthage", title: "They've counted your towns", text: `Carthage heard that you had ${counted(s).length} of them, and sent for more men in Libya.`, delta: [`Himilcon +${more}`], good: false });
    R.war = true; for (const t of Object.values(s.towns)) if (t.holder === "ally" && s.people < 6) { s.towns[t.id] = { id: t.id, holder: "carthage" }; s.steps.push({ kind: "town", title: `${T(t.id)} has gone over to ${G.foe(s)}`, text: "They were your allies while it was quiet.", good: false }); }
    for (const t of Object.values(s.towns)) if (t.holder === "you" && t.fate === "spared" && s.people < 5 && !govOf(s, t.id)) { lose(s, t.id, "carthage"); s.steps.push({ kind: "town", title: `${T(t.id)} has gone over to ${G.foe(s)}`, text: "You'd let them keep their spears. Nobody of yours was there to ask about it.", good: false }); }
    G.story(s, `${G.foe(s)} landed, ${s.storm} strong.`, true); s.scenes.push(mk(s, "agyris", D.war[0] as Raw, {}));
  }
  if (R.war) {
    const w = s.t - R.land;
    if (w === WAR - 1) { R.last = true; R.fronts = []; R.lastN = lastForce(s); R.lastStorm = s.storm; R.lastSum = list(lastParts(s).map((x) => `${x.label.replace(/^Half/, "half").replace(/^Most/, "most")} ${x.n}`)); s.scenes.push(mk(s, "last", { ...D.last, options: abroad(s).length ? D.last.options : [{ go: "alone", label: "Go up to the wall", hint: "There's nobody out there to call" }] } as Raw, { N: lastForce(s), H: atHome(s) })); return; }
    aim(s);
    if (w === 1) s.scenes.push(mk(s, "desert", D.war[1] as Raw, {}));
    if (w === 2) { // he only asks for a man he couldn't buy: the others he can have for nothing
      const g = Object.entries(R.govs).filter(([, x]) => x.crown === 0 && loyal(s, x.who)).sort((a, b) => s.men[b[1].who].might - s.men[a[1].who].might)[0]; if (g) s.scenes.push(mk(s, "offer", D.war[2] as Raw, { A: g[1].who, P: g[0], N: took(s).length ? landForce(s) : allForce(s), H: took(s).length ? "with most of his army" : "and this time he isn't splitting his army" })); if (g && allied(s).length) { const o = s.scenes[s.scenes.length - 1].options[0]; o.hint += `. ${list(allied(s).map(T))} won't stay the ally of a man who sells his own`; } if (g) { const by = R.fronts.find((f) => f.town === g[0])?.by; if (!took(s).length) R.fronts = [{ town: g[0], force: allForce(s), by: "land", all: true }]; else if (by !== "land") R.fronts = [{ town: g[0], force: landForce(s), by: "land" }, ...R.fronts.filter((f) => f.by === "sea" && f.town !== g[0])]; } else if (!took(s).length && R.fronts[0]) R.fronts = [{ ...R.fronts[0], force: allForce(s), all: true }]; }
    return;
  }
  const gov = Object.entries(R.govs), far_ = D.abroad.find((x) => !R.used.includes(x.id) && x.at <= rel && x.at >= rel - 2 && (!x.town || govOf(s, x.town)) && (!(x as any).if || R.used.includes((x as any).if)) && (x.id !== "magon1" || gov.length > 1) && (x.id !== "athens" || true));
  if (far_ && rel > 0) {
    R.used.push(far_.id); const A = far_.town ? govOf(s, far_.town)!.who : far_.id === "athens" ? (["table", "abroad"].includes(s.men.leptines?.status) ? "leptines" : [...G.table(s), ...abroad(s)].sort((a, b) => s.men[b].might - s.men[a].might)[0]) : undefined;
    s.scenes.push(mk(s, far_.id, far_ as Raw, { A, P: far_.town }));
    return;
  }
  // otherwise one of your own men writes with something to ask
  const due = gov.filter(([, g]) => s.t - g.since >= 2 && s.t - (g.asked ?? -9) >= 4).map(([t, g]) => ({ t, g, m: s.men[g.who] }));
  const c = due.find((x) => x.g.crown >= 2 && !R.used.includes("coin")), low = due.find((x) => x.m.love <= 0 && !R.used.includes(`home:${x.g.who}`)), any = due.find((x) => !R.used.includes(`men:${x.t}`) && s.army >= 5), x = c ?? low ?? any; if (!x) return;
  const d = D.ask.find((q) => q.id === (c ? "coin" : low ? "home" : "men"))!; x.g.asked = s.t; R.used.push(c ? "coin" : low ? `home:${x.g.who}` : `men:${x.t}`);
  const sc = mk(s, `ask:${d.id}`, d as Raw, { A: x.g.who, P: x.t, N: s.t - x.g.since, H: x.m.wantKnown && x.m.want === "power" && x.m.might < 8 && x.m.might + 2 >= 8 ? `. That makes him big enough to want more: he'll need ties worth 5 to hold him, not 3` : "" }); if (d.id === "home" && G.table(s).length >= 7) sc.options[0].blocked = "There's no chair free for him"; s.scenes.push(sc);
}

// ---------- answers ----------
function choose(s: State, sc: Scene, i: number) {
  const R = realm(s), o = sc.options[i] as any, go = o.go as string, A = sc.A, P = sc.town, fx = (sc.resultFx ??= []), id = sc.id ?? "";
  const say = (x: string) => { sc.result = fill(s, x, { A, P }); };
  if (o.far && A) { if (s.men[A].status === "table") for (const [k, n] of o.far) k === "love" ? G.feel(s, A, n, "what you wrote about him") : k === "might" ? G.grow(s, A, n) : 0; else far(s, A, o.far, "what you wrote to him"); for (const [k, n] of o.far) if (k !== "crown") fx.push(`${n_(A)}: ${k === "love" ? "heart" : k} ${G.sgn(n)}`); }
  if (id === "start:ruins") { s.towns.messana = { id: "messana", holder: "you", fate: go === "soldiers" ? "settled" : "spared" }; R.used.push(go); if (go === "locri") s.flags.brides = (s.flags.brides ?? 0) + 1; if (go === "messenians") R.extra.messana = 2; fx.push("Messana is yours"); G.story(s, "You filled Messana with people again.", true); }
  if (id === "start:pay" && go === "land") { s.towns.leontini = { id: "leontini", holder: "you", fate: "settled" }; fx.push("Leontini is yours"); G.story(s, "You gave Leontini to your soldiers instead of their pay.", true); }
  if (id.startsWith("start:")) for (const t of held(s)) if (!(s.flags.held ??= []).includes(t)) s.flags.held.push(t);
  if (id === "magon1" && go === "which") { const g = Object.values(R.govs), bad = g.filter((x) => x.crown > 0 || !loyal(s, x.who)), fair = bad.length && G.rnd(s) < 0.6, who = fair ? bad[0].who : [...g].sort((a, b) => s.men[b.who].love - s.men[a.who].love)[0].who; say(`He answered by the next ship. It's one word, in good Greek letters: ${n_(who)}.`); fx.push("He may be lying"); R.used.push(`named:${who}`); }
  if (id === "magon1" && go === "aloud") for (const g of Object.values(R.govs)) if (g.crown > 0) g.crown -= 1;
  if (id === "sparta" && go === "move") delete R.extra.messana;
  if (id === "rhegium" && go === "back") R.extra.messana = (R.extra.messana ?? 0) - 3;
  if (id === "locri" && go === "bride") { s.flags.brides = (s.flags.brides ?? 0) + 1; fx.push("One more girl to marry off"); }
  if (id === "desert" && go === "fight") { if (s.army >= 10) { s.storm = Math.max(6, s.storm - 4); s.army -= 1; say("It was over by noon. They were standing in their own dust and couldn't see you until you were close. Eight hundred of them didn't get back to the camp."); fx.push(`Himilcon −4`, "Army −1"); } else { s.army = Math.max(0, s.army - 4); say("There weren't enough of you. They let you come all the way up the hill, and then they came down it."); fx.push("Army −4"); } }
  if (id === "desert") aimAgain(s);
  if (id === "agyris") aimAgain(s);
  if (id === "offer" && go === "sell") { const g = govOf(s, P!); if (g) { R.past.push({ who: A!, town: P!, from: g.since, to: s.t, end: `was sold to ${G.foe(s)}` }); delete R.govs[P!]; } s.men[A!].status = "gone"; s.men[A!].trueDeath = undefined; bookSays(s, A!, "gone"); lose(s, P!, "carthage"); R.peace = true; R.fronts = []; for (const x of [...G.table(s)]) if (G.isFriend(s, x, A!)) G.feel(s, x, -2, `you sold ${n_(A!)}`); const left = allied(s); for (const t of left) s.towns[t] = { id: t, holder: "free" }; fx.push(`You lose ${T(P!)}`, ...left.map((t) => `${T(t)} isn't your ally any more`), `${n_(A!)} is gone`, "Peace at the end of the season"); G.story(s, `You sold ${G.name(A!)} to ${G.foe(s)}, with the town he was holding.`, true); }
  if (id === "visit") { const g = govOf(s, P!)!; if (go === "home") { comeHome(s, A!, P!, "was brought home"); see(s, A!); } if (go === "seize") { R.past.push({ who: A!, town: P!, from: g.since, to: s.t, end: "was killed at his own table" }); delete R.govs[P!]; s.men[A!].status = "table"; G.kill(s, A!); s.men[A!].trueDeath = "guilty"; bookSays(s, A!, "dead"); fx.push(`${n_(A!)} dies`, "Dread +2"); } }
  if (id.startsWith("ask:")) { const g = govOf(s, P!); if (go === "yes") { comeHome(s, A!, P!, "came home"); see(s, A!); fx.push(`${n_(A!)} is home`); } if (go === "send") { R.extra[P!] = (R.extra[P!] ?? 0) + 3; } if (go === "ask" && g && g.crown >= 3) fx.push("He doesn't sound frightened"); }
  if (id === "king") {
    say(D.king.after[go as "war"]);
    if (go === "know") { s.towns[P!] = { id: P!, holder: "ally" }; for (const g of Object.values(R.govs)) if (!loyal(s, g.who) || s.men[g.who].want === "power") g.crown += 1; delete R.kings[P!]; fx.push(`${T(P!)} is an ally`); }
    if (go === "boy") { s.men[A!].status = "table"; bookSays(s, A!, "table"); s.men[A!].love = -4; s.men[A!].might = clamp(s.men[A!].might - 3, 1, 12); s.men[A!].seen = s.t; s.dread = clamp(s.dread + 2, 0, 10); delete R.kings[P!]; s.towns[P!] = { id: P!, holder: "you", fate: "spared" }; fx.push(`${T(P!)} is yours`, "Dread +2", `${n_(A!)}: hates you`); }
  }
  if (id.startsWith("thread:")) {
    const f = R.fronts.find((x) => x.town === P)!, g = govOf(s, P!), add = (x: Step) => { s.steps.push(x); }; if (!g || !f) return; const m = s.men[A!];
    if (go === "buy") { s.silver = Math.max(0, s.silver - 4); say(D.thread.paid); fx.push("Silver −4"); holds(s, f, `The Sicels blocked the road. ${G.foe(s)} went away hungry.`, add); }
    if (go === "out") { say(D.thread.came); homeBeaten(s, A!, P!); G_LOVE(s, A!, 2, "you brought his men home"); fx.push(`${n_(A!)}: heart +2`); falls(s, f, "You'd told them to leave it.", add); }
    if (go === "stand") { if (m.love >= 2 || (m.oath && !m.falseOath)) { const dies = !m.traits.includes("lucky") && G.rnd(s) < (m.traits.includes("brave") ? 0.35 : 0.5); say(dies ? D.thread.died : D.thread.stood); holds(s, f, `${n_(A!)} held it, with fewer men than it needed.`, add); if (dies) { R.past.push({ who: A!, town: P!, from: g.since, to: s.t, end: "died holding it" }); delete R.govs[P!]; m.status = "dead"; bookSays(s, A!, "dead"); fx.push(`${n_(A!)} is dead`); G.story(s, `${G.name(A!)} died holding ${T(P!)} for you.`, true); } } else { say(D.thread.left); fx.push(`${n_(A!)} rides away`); R.past.push({ who: A!, town: P!, from: g.since, to: s.t, end: "rode away from it" }); delete R.govs[P!]; m.status = "gone"; bookSays(s, A!, "gone"); falls(s, f, `${n_(A!)} left it in the night.`, add); } }
  }
  if (id === "last") {
    if (go === "fires") { R.fires = []; R.stayed = []; const left: string[] = [];
      for (const [t, g] of Object.entries(R.govs)) if (g.crown < 2 && loyal(s, g.who)) { R.fires.push(g.who); left.push(t); } else R.stayed.push(g.who);
      for (const id2 of R.fires) { const t = townOf(s, id2)!; R.past.push({ who: id2, town: t, from: R.govs[t].since, to: s.t, end: "came when you lit the fires" }); delete R.govs[t]; s.men[id2].status = G.table(s).length < 7 ? "table" : "abroad"; bookSays(s, id2, s.men[id2].status); s.men[id2].seen = s.t; }
      const weak = left.sort((a, b) => wallsOf(s, a) - wallsOf(s, b)).slice(0, Math.floor(left.length / 3)); for (const t of weak) lose(s, t, "carthage");
      say(`${R.fires.length ? `${list(R.fires.map(n_))} came in by the north gate before it was light, with whoever could ride.` : "Nobody came."}${R.stayed.length ? ` ${list(R.stayed.map(n_))} must have seen it. You can see ${R.stayed.length > 1 ? "their towns" : "his town"} from the roof.` : ""}`);
      fx.push(`On the walls: ${atHome(s) + summoned(s)} against ${lastForce(s)}`, ...R.fires.map((x) => `${n_(x)} came`), ...R.stayed.map((x) => `${n_(x)} didn't`), ...weak.map((t) => `${T(t)} is lost`)); G.story(s, R.fires.length ? `You lit the fires, and ${list(R.fires.map(n_))} came.` : "You lit the fires, and nobody came.", true); }
    else say("You went up to the wall at sunset. Nobody said anything about fires. They'd seen you look at the wood.");
  }
}
/** What he lost before he set out changes what he brings. */
function aimAgain(s: State) { for (const f of realm(s).fronts) f.force = f.by === "land" ? landForce(s) : seaForce(s); }

// ---------- what an army needs ----------
/** The towns were emptied by the war and nobody trusts Carthage to protect them, so they're no readier than they were when you began. */
export function need(s: State, town: string) { const k = realm(s).kings[town], g = k ? Math.floor(s.men[k].might / 2) + G.skillIn(s, k, "war") : 0; return (TOWNS[town].need ?? 0) + Math.floor(held(s).length / 2) + g + (s.towns[town].holder === "carthage" ? 1 : 0); }
function income(s: State) {
  const R = realm(s), out: { label: string; n: number }[] = [], men = held(s).filter((t) => R.govs[t]); const b = men.reduce((a, t) => a + bonus(s, R.govs[t].who), 0); if (b) out.push({ label: "What your men send", n: b });
  for (const t of held(s)) if (R.short[t] && s.phase !== "plan") out.push({ label: `Nothing from ${T(t)}`, n: -pays(s, t) });
  return out;
}

// ---------- what the page says ----------
function news(s: State) {
  const R = realm(s), rel = s.t - R.from;
  if (R.last) return [{ title: "The last season", text: `${G.foe(s)} is coming to Syracuse with ${lastForce(s)}: ${R.lastSum ?? "most of what he has left"}${since(s) ? `, and ${Math.abs(since(s))} ${since(s) > 0 ? "more" : "fewer"} since he set out` : ""}. You have ${atHome(s) + summoned(s)}. Your walls count, and the War of the man in that seat${summoned(s) ? ", and the men who came home" : ""}. If you hold, he sails.` }];
  if (R.war && s.t === R.land) return [{ title: `${G.foe(s)}'s way of war`, text: `Each season he goes to two of your towns: one by land with most of his army, and one by sea. You see which, and how strong. A town stands on its walls, its man's War and half his might. Your army can march to one of them. The other one has only the man you sent there. If that man isn't yours any more, the walls don't matter.` }];
  if (rel === 0) return [{ title: "Towns are seats", text: "Pick a man and click a town of yours. He leaves your table and goes to live there. The town pays more, and it has somebody to hold the gate. He can't guard you or join a plot at home. But you won't see him, and fear of you doesn't reach that far. Only debts, marriage, an oath or his son will hold him, so tie him before he goes." }];
  if (rel === 1 && R.letters.length) return [{ title: "Letters", text: "Your men write every season. What they say isn't always true. How they say it may tell you more, once you know how a man writes. If his silver stops, it may be the hail. The only way to be sure is to go and look, or send somebody." }];
  if (rel === 2) return [{ title: "Going to look", text: "Click a town with your man in it. You can send somebody to look at him, go yourself, or call him home. When you go, he's glad of it, and your guard at home is 3 weaker." }];
  return [];
}
function agenda(s: State): Need[] {
  const R = realm(s), out: Need[] = [], go = (t: string) => `spot|war:${t}`, sent = (t: string) => Object.keys(s.plan).find((x) => s.plan[x] === `hold:${t}`), c = counted(s).length;
  for (const f of R.fronts) if (held(s).includes(f.town)) { const n = total(s, f.town), g = govOf(s, f.town), gap = f.force - n; out.push({ what: gap > 0 ? `Save ${T(f.town)}: ${gap} short` : `${T(f.town)} can hold`, why: `${G.foe(s)}${f.by === "sea" ? "'s ships are" : " is"} coming with ${f.force}${f.all ? ", which is nearly everything he has" : ""}, and it has ${n}${g ? `, with ${n_(g.who)} at the gate` : ", with nobody of yours in it"}. ${gap > 0 ? `${f.by === "sea" ? "Your ships and your admiral's War count here. " : ""}Click it to march your army there${gap <= 5 && g ? `. If you don't, it will hang on ${n_(g.who)}` : ""}.` : g ? `That's if ${n_(g.who)} is still yours.` : ""}`, do: go(f.town), tone: gap > 0 ? "bad" : "may", face: g?.who, art: "army" }); }
  if (R.last) { const n = atHome(s) + summoned(s), f = lastForce(s), up = loose(s), slim = n >= f && n < f + up; out.push({ what: n < f ? `Hold Syracuse: ${f - n} short` : slim ? "Syracuse can hold, but only just" : "Syracuse can hold", why: `${f} are coming and you have ${n}: walls ${s.walls}${s.posts.walls ? `, and the War of ${s.posts.walls === YOU ? "you" : n_(s.posts.walls)}` : ""}${summoned(s) ? `, and ${summoned(s)} from the men who came home` : ""}. ${up ? `If nobody goes to the ${s.matters.length > 1 ? "jobs" : "job"} below, he comes with ${f + up}${slim ? " and you lose" : ""}. ` : ""}Put your best soldier on the walls.`, do: "spot|post:walls", tone: n < f || slim ? "bad" : "now", done: n >= f && !slim && !!s.posts.walls, art: "walls" }); }
  for (const [t, id] of Object.entries(R.kings)) out.push({ what: `Take ${T(t)} back from ${n_(id)}`, why: `You sent him there and he kept it. It needs an army of ${need(s, t)}, with the general's War.`, do: go(t), tone: "may", done: Object.values(s.plan).includes(`war:${t}`), face: id });
  for (const t of Object.keys(R.govs)) { const g = R.govs[t]; if (gone(g) && g.seen?.bad && g.seen.by === "word") out.push({ what: `${n_(g.who)} won't give ${T(t)} back`, why: `He'll call himself its king before long. You can go there yourself: he'll have to let you in, and then you have him in front of you.`, do: go(t), tone: "bad", done: s.plan[YOU] === `look:${t}`, face: g.who }); }
  if (!R.last) { // the town that's slipping gets its own line; the others share one
    const xs = bare(s).filter((t) => !R.fronts.some((f) => f.town === t)), slip = xs.find((t) => R.courted === t), rest = xs.filter((t) => t !== slip), gone_ = rest.filter(sent), empty = rest.filter((t) => !sent(t));
    if (slip) { const w = sent(slip); out.push({ what: w ? `${n_(w)} is going to ${T(slip)}` : `Send a man to ${T(slip)}, or lose it`, why: w ? "He leaves at the end of the season." : `There's a friend of ${G.foe(s)} in the town, and nobody of yours. If nobody goes this season, they'll shut the gates.`, do: go(slip), tone: "bad", done: !!w, face: w, art: "secrets" }); }
    if (empty.length) out.push({ what: empty.length > 1 ? `Nobody of yours is in ${list(empty.map(T))}` : `Send a man to ${T(empty[0])}`, why: `A town with nobody in it pays less, falls to any army, and sooner or later listens to somebody else. Every man you send leaves a chair empty here, so you needn't fill them all at once.`, do: go(empty[0]), tone: "now", art: "door" });
    for (const t of gone_) out.push({ what: `${n_(sent(t)!)} is going to ${T(t)}`, why: "He leaves at the end of the season.", do: go(t), tone: "now", done: true, face: sent(t) });
  }
  if (!R.war) for (const [t, g] of Object.entries(R.govs)) if (s.t - g.since >= 4 && s.t - Math.max(g.seen?.t ?? -9, g.met ?? -9) >= 4) { out.push({ what: `See how ${n_(g.who)} is`, why: `Nobody has been to ${T(t)} for a year. Send somebody with Spying, or go yourself.`, do: go(t), tone: "may", done: Object.values(s.plan).includes(`look:${t}`), face: g.who }); break; }
  if (c < NEED_TOWNS && !R.war) out.push({ what: `Win ${NEED_TOWNS - c} more ${NEED_TOWNS - c > 1 ? "towns" : "town"}`, why: `You need ${NEED_TOWNS} when ${G.foe(s)} goes home, and you have ${c}. He'll take some, so have one or two to spare, but each one past ${NEED_TOWNS} when he lands brings 2 more men with him. March on one, or send an envoy. An ally counts, and so does a sacked town. An emptied one doesn't.`, do: `goto|.realm`, tone: "now", done: Object.values(s.plan).some((x) => /^(war|talk):/.test(x)), art: "war" });
  return out;
}
/** What to say about a man out there, from what you know. */
export function known(s: State, g: Gov): string { if (g.seen) return `${g.seen.text}`; return "Nobody has seen him since he left."; }
export const wantsLine = (s: State, id: string) => (s.men[id].wantKnown ? WANTS[s.men[id].want].name.toLowerCase() : null);

export const REALM: Act = { on, preview, jobs, need, income, open, choose, season, news, agenda };
export const load = () => { ACTS.it = REALM; };
