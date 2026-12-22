// Scripted players for the empire act: to check that no one way of ruling always works, and that attention to the men does.
import * as G from "../core/engine.ts";
import * as T from "../core/ties.ts";
import { YOU } from "../core/data.ts";
import { attentive as actOne, play } from "../core/bots.ts";
import { fightBot } from "../core/battle.ts";
import type { State } from "../core/types.ts";
import * as M from "./core.ts";
import * as C from "./crowns.ts";
import * as E from "./end.ts";

type R = () => number;
export interface EBot { id: string; name: string; fate: (s: State) => "hold" | "empty" | "free"; plan: (s: State, r: R) => void; careful: boolean; taste: Record<string, number>; heir?: string }
const men = (s: State) => M.atHome(s).filter((x) => s.men[x].hurt <= s.t);
const okv = (s: State, id: string, spot: string) => { const p = M.preview(s, id, spot); return p.ok ? p : null; };
const by = (s: State, xs: string[], k: any) => [...xs].sort((a, b) => G.skillIn(s, b, k) - G.skillIn(s, a, k));

/** What every scripted ruler does: fill the seats and the empty towns, meet Carthage, take what's sure, send the rest on errands. */
function routine(s: State, o: { gov: (id: string, pl: string) => number; war: boolean; talk: boolean; max: number; bigDoor?: boolean; looksAfter?: boolean }) {
  const e = M.emp(s), used = new Set<string>(), free = () => men(s).filter((x) => !used.has(x)), put = (id: string | undefined, spot: string) => { if (!id || !okv(s, id, spot)) return false; M.send(s, id, spot); used.add(id); return true; };
  for (const p of M.held(s)) if (!M.govOf(s, p.id)) { const w = free().sort((a, b) => o.gov(b, p.id) - o.gov(a, p.id))[0]; put(w, `gov:${p.id}`); }
  const door = free().sort((a, b) => (o.bigDoor ? 1 : G.reading(s, b).tone === "good" ? 1 : 0) * G.doorMight(s, b) - (o.bigDoor ? 1 : G.reading(s, a).tone === "good" ? 1 : 0) * G.doorMight(s, a))[0]; if (door && G.doorMight(s, door) >= 3) put(door, "post:door");
  const warrior = () => by(s, [...free(), ...(s.hurt > s.t || used.has(YOU) ? [] : [YOU])], "war")[0], tryWar = (t: string, risk: boolean) => { const w = warrior(); if (!w) return false; const pv = okv(s, w, `war:${t}`); if (!pv) return false; const gap = pv.need! + (risk ? 0 : 2) - pv.total!; if (gap > 3 || (gap > 0 && s.silver < gap)) return false; if (gap > 0) M.setBacking(s, `war:${t}`, gap); return put(w, `war:${t}`); };
  let war = false; if (e.carth.here) { const w = warrior(); const pv = w && okv(s, w, "war:carthage"); if (pv && pv.total! + 3 >= pv.need! - 3) { M.setBacking(s, "war:carthage", Math.min(3, s.silver)); war = put(w, "war:carthage"); } }
  if (o.looksAfter) { // a town that asks gets an answer, from a man who'd keep it
    const sound = (id: string) => (id === YOU ? 0 : ({ good: 3, mid: 0, mask: 0 } as any)[G.reading(s, id).tone] ?? -4) + (id !== YOU && s.men[id].oath ? 2 : 0) + (id !== YOU && s.men[id].bound ? 2 : 0) - (id !== YOU ? s.men[id].might / 4 : 0);
    const best = (spot: string) => [...free(), ...(used.has(YOU) || s.hurt > s.t ? [] : [YOU])].map((id) => ({ id, pv: okv(s, id, spot) })).filter((x) => x.pv && x.pv.need! - x.pv.total! <= Math.min(3, s.silver - M.spent(s))).sort((a, b) => sound(b.id) - Math.max(0, b.pv!.need! - b.pv!.total!) - sound(a.id) + Math.max(0, a.pv!.need! - a.pv!.total!))[0];
    for (const j of e.jobs.filter((x) => x.q)) { const w = best(`job:${j.uid}`); if (w) { M.setBacking(s, `job:${j.uid}`, Math.max(0, w.pv!.need! - w.pv!.total!)); put(w.id, `job:${j.uid}`); } }
    for (const p of Object.values(e.places)) if (p.holder === "ally" && !p.king && (p.patron === "none" || (p.patron === YOU && e.turn >= 9))) { const w = best(`talk:${p.id}`); if (w && w.id !== YOU) { M.setBacking(s, `talk:${p.id}`, Math.max(0, w.pv!.need! - w.pv!.total!)); put(w.id, `talk:${p.id}`); } }
  }
  const spy = by(s, free(), "secrets")[0]; if (!s.posts.spies || used.has(s.posts.spies)) put(spy, "post:spies"); else used.add(s.posts.spies);
  const mayor = by(s, free(), "silver")[0]; if (mayor) put(mayor, "post:treasury");
  const mineCount = M.held(s).length;
  if (o.talk) for (const d of Object.values(M.PLACES).filter((x) => x.talk && ["free", "rebel"].includes(e.places[x.id].holder)).sort((a, b) => a.talk! - b.talk!)) { const w = by(s, [...free(), ...(used.has(YOU) || s.hurt > s.t ? [] : [YOU])], "tongue")[0]; if (!w) break; const pv = okv(s, w, `talk:${d.id}`); if (!pv) continue; const gap = pv.need! - pv.total!; if (gap <= 3 && s.silver >= Math.max(0, gap)) { M.setBacking(s, `talk:${d.id}`, Math.max(0, gap)); put(w, `talk:${d.id}`); break; } }
  if (o.war && !war && !e.carth.here && mineCount < o.max) for (const d of Object.values(M.PLACES).filter((x) => x.need && ["free", "rebel", "carthage"].includes(e.places[x.id].holder)).sort((a, b) => M.needOf(s, a.id) - M.needOf(s, b.id))) if (tryWar(d.id, false)) break;
  if (mineCount < o.max && e.places.lissus.holder === "free" && s.silver >= 8) put(by(s, free(), "silver")[0], "found:lissus");
  for (const j of e.jobs) { const d = M.jobDef(j), w = by(s, [...free(), ...(used.has(YOU) || s.hurt > s.t ? [] : [YOU])], d.skill)[0]; if (!w) break; const pv = okv(s, w, `job:${j.uid}`); if (!pv) continue; const gap = pv.need! - pv.total!; if (gap <= 0 || (gap <= 2 && s.silver >= 5)) { M.setBacking(s, `job:${j.uid}`, Math.max(0, gap)); put(w, `job:${j.uid}`); } }
  while (s.silver - M.spent(s) >= 7 && s.army < 14 && M.hire(s, "army")) { /* buy men */ } if (s.ships < 4) M.hire(s, "ships");
}
const recruit = (s: State) => { while (G.table(s).length < 7 && M.order(s, { kind: "raise", who: G.candidates(s)[0] })) { /* fill the table */ } };
const works = (s: State) => { for (const w of M.WORKS) if (s.silver - M.spent(s) >= w.cost + 5 && M.build(s, w.id)) break; };

export const idle: EBot = { id: "idle", name: "Does nothing", fate: () => "hold", careful: false, taste: {}, plan: () => {} };
/** The biggest man to every town, a new town whenever he can, and never reads a letter. */
export const grabber: EBot = { id: "grabber", name: "Takes everything, reads nothing", fate: () => "hold", careful: false, taste: { silver: 1, army: 1 }, plan: (s) => { recruit(s); routine(s, { gov: (id) => s.men[id].might, war: true, talk: false, max: 9, bigDoor: true }); works(s); } };
/** Fear: hostages for all, towns emptied, anyone suspected is killed. */
export const fearful: EBot = { id: "fear", name: "Rules by fear", fate: (s) => (M.held(s).length >= 3 ? "empty" : "hold"), careful: true, taste: { dread: 0.8, silver: 0.6, guard: 1 }, plan: (s) => { recruit(s); const t = G.table(s); if (s.plot) { const w = suspects(s)[0]; if (w) M.order(s, { kind: "kill", who: w }); } for (const x of t) if (!s.men[x].hostage && M.order(s, { kind: "hostage", who: x })) break; routine(s, { gov: (id) => G.chain(s, id), war: true, talk: false, max: 4 }); works(s); } };
/** Goodwill by the book: frees every town, talks to the rest, honours somebody each time. */
export const kindly: EBot = { id: "kind", name: "Frees every town", fate: () => "free", careful: false, taste: { name: 1.2, love: 0.8, people: 0.7, dread: -0.8 }, plan: (s) => { recruit(s); routine(s, { gov: (id) => s.men[id].love, war: true, talk: true, max: 9 }); for (const x of G.table(s).sort((a, b) => s.men[a].love - s.men[b].love)) if (M.order(s, { kind: "honour", who: x })) break; works(s); } };
/** The same bonds on every man before he goes, and nothing else. */
export const binder: EBot = { id: "binder", name: "Oaths and brides for all, reads nothing", fate: () => "hold", careful: false, taste: { love: 0.6, silver: 0.6 }, plan: (s) => { recruit(s); for (const x of M.atHome(s)) { if (!s.men[x].oath) M.order(s, { kind: "oath", who: x }); else if (!s.men[x].bound) M.order(s, { kind: "bind", who: x }); } routine(s, { gov: (id) => G.chain(s, id), war: true, talk: true, max: 7 }); works(s); } };
/** Stays home, builds, and hopes. */
export const homebody: EBot = { id: "home", name: "Stays home", fate: () => "free", careful: false, taste: { people: 1, guard: 1 }, plan: (s) => { recruit(s); routine(s, { gov: (id) => s.men[id].love, war: false, talk: false, max: 1 }); works(s); } };

function suspects(s: State): string[] { if (!s.plot) return []; const sc = (id: string) => s.plot!.clues.filter((c) => G.fits(s, id, c)).length + (s.plot!.known.includes(id) ? 9 : 0) + ({ poor: 2, bad: 3, good: -2 } as any)[G.reading(s, id).tone] || 0; return M.atHome(s).sort((a, b) => sc(b) - sc(a)); }
/** Reads the letters, sends ears where the silver is short, brings men home before they go, binds a man before he leaves, and thinks about who's next door to whom. */
export const attentive: EBot = {
  id: "attentive", name: "Pays attention to the men", fate: (s) => (M.held(s).length > Math.min(4, G.table(s).length - 3) ? "free" : "hold"), careful: true, taste: { love: 0.8, name: 0.9, people: 0.6, dread: -0.5, silver: 0.7, guard: 0.7, reveal: 1, boy: 0.8, able: 0.9, drift: -1.5, might: -0.4 },
  plan: (s) => {
    const e = M.emp(s), t = () => G.table(s);
    // the man who'd be king
    const c = C.crownOf(s), sus = C.suspects(s); if (c && !c.ear && (c.known || sus.length === 1)) { C.accuse(s, sus[0]); return; }
    const know = s.plot?.known.filter((x) => G.table(s).includes(x) && !M.placeOf(s, x)) ?? [], danger = s.plot && G.plotGuess(s).hi + 2 > G.guardNow(s), w = know[0] ?? (danger && (s.plot?.clues.length ?? 0) >= 3 ? suspects(s)[0] : undefined);
    if (w) { if (know.length && M.order(s, { kind: "try", who: w })) { for (const v of G.votes(s)) if (v.shown !== "guilty") { if (s.men[v.id].owes) G.callVote(s, v.id); else if (s.silver >= 5) G.buyVote(s, v.id); } G.judge(s); if (s.scenes.length) return; } else if (danger) M.order(s, { kind: know.length ? "kill" : "strip", who: w }); }
    // letters
    for (const l of e.letters) { const m = s.men[l.who]; if (m?.status !== "table" || M.placeOf(s, l.who) !== l.place) continue; const bad = l.sure ? /stopped being yours|be a king/.test(l.sure) : false, doubt = !l.sure && (l.tone === "sweet" || l.tone === "excuse"); if ((bad || (doubt && l.owed > l.sent)) && m.owes && M.call(s, l.who, "walk")) continue; if (bad || l.tone === "excuse") M.send(s, l.who, null); else if (doubt || l.owed > l.sent) { if (e.ears.length < M.earsMax(s)) M.setEar(s, l.place); } }
    if (e.scenes.length) return;
    recruit(s);
    for (const x of M.atHome(s).sort((a, b) => s.men[b].might - s.men[a].might)) { if (G.reading(s, x).tone !== "good") { if (M.order(s, { kind: "honour", who: x })) continue; } if (!s.men[x].bound && M.order(s, { kind: "bind", who: x })) continue; if (!s.men[x].oath && G.reading(s, x).tone === "good") M.order(s, { kind: "oath", who: x }); }
    const pals = (id: string, pl: string) => M.held(s).filter((p) => M.nextTo(p.id, pl)).map((p) => M.govOf(s, p.id)).filter(Boolean).reduce((a, o) => a + (G.isRival(s, id, o!) ? 1.5 : G.isFriend(s, id, o!) ? -1 : 0), 0);
    routine(s, { gov: (id, pl) => G.chain(s, id) + ({ good: 2, mid: 0, mask: 0 } as any)[G.reading(s, id).tone] - (s.men[id].might >= 7 ? 1.5 : 0) + pals(id, pl) - (s.men[id].wantKnown && s.men[id].want === "power" ? 2 : 0), war: true, talk: true, max: Math.max(3, G.table(s).length - 3), looksAfter: true });
    for (const l of e.letters) if (e.ears.length < M.earsMax(s) && M.placeOf(s, l.who) === l.place && !e.ears.includes(l.place)) M.setEar(s, l.place); works(s); void T;
  },
};
/** The same care, and every town let go: what a good player does if letting go is always right. */
export const liberator: EBot = { ...attentive, id: "liberator", name: "Pays attention, and frees every town", fate: () => "free" };
export const BOTS = [idle, homebody, grabber, fearful, kindly, binder, attentive, liberator];

export function answer(s: State, bot: EBot, r: R): number {
  if (s.scenes.length) { const sc = s.scenes[0]; if (sc.kind === "fight") return fightBot(s, r, bot.careful || bot.id !== "idle"); if (sc.kind === "sentence" && sc.options.length > 1) return bot.id === "fear" ? 0 : 3; const ok = sc.options.findIndex((o) => !G.optionBlocked(s, o)); return Math.max(0, ok); }
  const sc = M.emp(s).scenes[0], ok = sc.options.map((_, i) => i).filter((i) => !M.blocked(s, sc.options[i]));
  if (sc.kind === "deathbed") { const h = E.bestHeir(s), i = sc.options.findIndex((o) => o.go === (bot.careful ? h.id : "boy")); return Math.max(0, i); }
  if (sc.kind === "fate" && sc.place) { const i = sc.options.findIndex((o) => o.go === bot.fate(s)); return i; }
  if (sc.kind === "fate") { const i = sc.options.findIndex((o) => o.go === (bot.id === "kind" ? "peace" : bot.careful ? "silver" : "finish")); return ok.includes(i) ? i : ok[0]; }
  if (sc.kind === "accuse") return s.men[sc.roles.A].love >= 1 && !M.emp(s).past.some((x) => x.end.startsWith("became")) ? 0 : sc.options[1].blocked ? 2 : 1;
  if (sc.kind === "hint") return bot.careful && ok.includes(1) ? 1 : bot.careful ? 2 : 0;
  if (sc.kind === "foiled") return bot.id === "fear" ? 0 : bot.id === "kind" ? 2 : 1;
  if (sc.kind === "tragedy") return bot.careful ? 1 : 0;
  let b = ok[0], bv = -99; for (const i of ok) { let v = r() * 0.6; for (const f of sc.options[i].fx) { const [k, a, n] = f as any; v += (bot.taste[k] ?? 0) * (typeof n === "number" ? n : typeof a === "number" ? a : 1); } if (sc.kind === "crown") v += sc.options[i].go === "debt" && s.men[sc.roles.A].owes >= 2 ? 6 : sc.options[i].go === "war" ? 1 : 0; if (v > bv) { bv = v; b = i; } } return b;
}
/** A first act that was won, by the scripted player who pays attention. */
export function wonReign(seed: number): State | null { const s = play(seed, actOne, "tyrant"); return s.over?.won ? s : null; }
export function run(s: State, bot: EBot, seed = s.seed, until = 99): State {
  const st = { rng: seed * 7919 + 17 }, r = () => G.rnd(st); if (!M.emp(s)) M.begin(s);
  for (let n = 0; n < 1500 && !M.emp(s).over && M.emp(s).turn < until; n++) { const e = M.emp(s);
    if (M.answered(s)) M.next(s);
    else if (s.scenes.length) { if (s.scenes[0].result !== undefined) M.next(s); else M.choose(s, answer(s, bot, r)); }
    else if (e.scenes.length) { if (e.scenes[0].result !== undefined) M.next(s); else M.choose(s, answer(s, bot, r)); }
    else { const key = `${e.turn}`; if (s.flags.eplanned !== key) { s.flags.eplanned = key; bot.plan(s, r); if (s.trial) G.judge(s); } else { bot.plan === idle.plan || routineAgain(s, bot, r); } if (!e.scenes.length && !s.scenes.length) M.pass(s); } }
  return s;
}
/** After a scene in the middle of planning, plan again with what's left. */
function routineAgain(s: State, bot: EBot, r: R) { const e = M.emp(s); if (s.flags.ereplan === e.turn) return; s.flags.ereplan = e.turn; bot.plan(s, r); if (s.trial) G.judge(s); }
