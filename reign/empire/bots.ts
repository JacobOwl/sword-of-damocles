// Scripted players for the second act: to check that no fixed habit always works, and that attention to the men does.
import * as G from "../core/engine.ts";
import { YOU, TOWNS } from "../core/data.ts";
import { attentive as actOne, idle as nothing, play, random as clicks, type Bot } from "../core/bots.ts";
import { fightBot } from "../core/battle.ts";
import type { State } from "../core/types.ts";
import * as C from "../core/clear.ts";
import { ACTS } from "../core/acts.ts";
import * as M from "./realm.ts";

type R = () => number;
export interface EBot { id: string; name: string; home: Bot; /** who goes to an empty town; null: nobody */ sends: (s: State, r: R) => string | null; reads: boolean; helps: boolean; ties?: boolean; most: number; scene?: (s: State, r: R) => number | null }
const ready = (s: State) => G.table(s).filter((x) => s.men[x].hurt <= s.t && !s.plan[x]);
const top = (xs: string[], f: (x: string) => number) => [...xs].sort((a, b) => f(b) - f(a))[0] ?? null;
const okay = (s: State, id: string, sp: string) => G.preview(s, id, sp).ok;

function plan(s: State, b: EBot, r: R) {
  if (s.phase !== "plan") return; const R_ = M.realm(s), out = () => M.abroad(s).length + Object.values(s.plan).filter((x) => x.startsWith("hold:")).length;
  if (b.ties && !s.decreeUsed) for (const x of G.table(s)) { if (G.decree(s, { kind: "oath", who: x })) break; }
  // a man who might go out there is sworn first, if he can be
  if (b.reads && !s.decreeUsed) for (const x of [...ready(s)].sort((p, q) => fair(s, q) - fair(s, p)).slice(0, 3)) if (M.sound(s, x) !== "yes" && !s.men[x].oath && G.decree(s, { kind: "oath", who: x })) break;
  // the letters
  if (b.reads) for (const [t, g] of Object.entries(R_.govs)) {
    const l = M.lettersOf(s, t), last = l[l.length - 1], odd = !!last && (last.tone === "sweet" || last.tone === "excuse"), old = s.t - Math.max(g.since, g.seen?.t ?? -9) >= 4, sure = g.seen?.bad && s.t - g.seen.t <= 3, ship = g.ship !== undefined && !!s.posts.spies && s.t - g.ship <= 2;
    if (sure && okay(s, YOU, `look:${t}`) && !Object.values(s.plan).some((x) => x.startsWith("look:")) && G.guardNow(s) - 3 > G.plotGuess(s).hi) { G.place(s, YOU, `look:${t}`); continue; }
    if (sure && okay(s, g.who, `recall:${t}`)) { G.place(s, g.who, `recall:${t}`); continue; }
    if ((odd || ship || old) && !Object.values(s.plan).includes(`look:${t}`) && !(g.seen && s.t - g.seen.t <= 1)) { const w = top(ready(s).filter((x) => G.skillIn(s, x, "secrets") * 2 >= s.men[g.who].might && !G.isFriend(s, x, g.who)), (x) => G.skillIn(s, x, "secrets") - (G.postOf(s, x) === "door" ? 3 : 0)); if (w) G.place(s, w, `look:${t}`); else if (okay(s, YOU, `look:${t}`) && G.guardNow(s) - 3 > G.plotGuess(s).hi) G.place(s, YOU, `look:${t}`); }
  }
  // empty towns, the one in danger first
  for (const t of M.bare(s).sort((a, c) => +(R_.courted === c) - +(R_.courted === a) || (TOWNS[c].need ?? 0) - (TOWNS[a].need ?? 0))) { if (out() >= b.most || R_.last || G.table(s).length <= (b.reads ? 4 : 3)) break; const w = b.sends(s, r); if (w && okay(s, w, `hold:${t}`)) G.place(s, w, `hold:${t}`); }
  if (b.home !== nothing && b.home !== clicks && s.silver >= (b.reads ? 6 : 9)) { const t = M.held(s).filter((x) => !M.wallBlocked(s, x)).sort((x, y) => +!!M.govOf(s, y) - +!!M.govOf(s, x) || M.total(s, x) - M.total(s, y))[0]; if (t) M.wall(s, t); }
  // Magon
  if (b.helps && R_.fronts.length) { const f = R_.fronts.map((x) => ({ x, gap: x.force - M.total(s, x.town) })).filter((x) => x.gap > 0 && M.held(s).includes(x.x.town)).sort((p, q) => p.gap - q.gap)[0]; if (f) { const w = top([...ready(s), ...(s.hurt > s.t ? [] : [YOU])].filter((x) => okay(s, x, `war-relief:${f.x.town}`)), (x) => G.skillIn(s, x, "war") - (x === YOU ? 1 : 0)); if (w && G.preview(s, w, `war-relief:${f.x.town}`).result === "sure") G.place(s, w, `war-relief:${f.x.town}`); } }
  if (R_.last) { const w = top(ready(s), (x) => G.skillIn(s, x, "war")); if (w) G.place(s, w, "post:walls"); }
}
function answer(s: State, b: EBot, r: R): number {
  const sc = s.scenes[0], ok = sc.options.map((o, i) => (G.optionBlocked(s, o) ? -1 : i)).filter((i) => i >= 0), at = (go: string) => { const i = sc.options.findIndex((o: any) => o.go === go); return ok.includes(i) ? i : -1; };
  if (sc.kind === "fight") return fightBot(s, r, b.home !== clicks && b.home !== nothing);
  if (sc.kind !== "realm") return b.home.scene(s, r);
  if (!b.reads) return b.home === clicks ? ok[Math.floor(r() * ok.length)] : ok[0];
  const try_ = (...xs: string[]) => xs.map(at).find((i) => i >= 0) ?? ok[0], A = sc.A!, bad = A ? M.govOf(s, sc.town ?? "")?.seen?.bad : false;
  if (sc.id === "visit") return try_(bad ? "home" : "stay", "seize", "stay");
  if (sc.id?.startsWith("thread:")) return try_("buy", s.men[A].oath ? "stand" : "out");
  if (sc.id === "offer") return M.counted(s).length - 1 - M.allied(s).length >= M.NEED_TOWNS ? try_("sell") : try_("refuse"); if (sc.id === "last") return M.atHome(s) >= M.lastForce(s) ? try_("alone") : try_("fires", "alone");
  if (sc.id === "desert") return s.army >= 10 ? try_("fight") : try_("wait"); if (sc.id === "agyris") return try_("gifts", "visit");
  return try_("land", "repay", "aloud", "keep", "both", "bride", "refuse", "gift", "ask", "war");
}
/** A second-act ruler has great men to deal with: hold the biggest one you don't hold, and cut him down if nothing holds him. */
const steady: Bot = { ...actOne, id: "steady", plan: (s, r) => {
  if (s.phase === "plan" && !s.plot && !s.decreeUsed) for (const x of [...G.table(s)].sort((a, b) => s.men[b].might - s.men[a].might)) {
    const k = C.risk(s, x), m = s.men[x]; if (k.k === "held" || m.might < 5) continue; if (["bind", "oath", "honour", "hostage"].some((d) => { const g = C.after(s, { kind: d as "oath", who: x }); return g && G.decreeInfo(s, { kind: d as "oath", who: x }).ok && (g.k === "held" || (d === "bind" && k.k !== "would")) && !!G.decree(s, { kind: d as "oath", who: x }); })) break;
    if (k.k === "would" && m.might >= 7 && G.decree(s, { kind: s.men[x].oath ? "hostage" : "strip", who: x })) break; }
  actOne.plan(s, r);
} };
const fair = (s: State, id: string) => { const k = M.sound(s, id); return (k === "yes" ? 6 : k === "maybe" ? 0 : -20) + G.skillIn(s, id, "war") + s.men[id].might / 3 - (G.postOf(s, id) === "door" ? 3 : 0) - (M.lastOf(s, id) ? 2 : 0); };
export const BOTS: EBot[] = [
  { id: "idle", name: "Does nothing", home: nothing, sends: () => null, reads: false, helps: false, most: 0 },
  { id: "random", name: "Clicks at random", home: clicks, sends: (s, r) => { const x = ready(s); return x[Math.floor(r() * x.length)] ?? null; }, reads: false, helps: false, most: 4 },
  { id: "home", name: "Rules well at home, sends nobody", home: steady, sends: () => null, reads: false, helps: true, most: 0 },
  { id: "big", name: "Sends the biggest man, reads nothing", home: steady, sends: (s) => top(ready(s), (x) => s.men[x].might), reads: false, helps: true, most: 9 },
  { id: "oaths", name: "Swears everybody, reads nothing", home: steady, sends: (s) => top(ready(s).filter((x) => s.men[x].oath), (x) => G.skillIn(s, x, "war")), reads: false, helps: true, ties: true, most: 9 },
  { id: "soldier", name: "Sends the best soldiers, reads nothing", home: steady, sends: (s) => top(ready(s), (x) => G.skillIn(s, x, "war")), reads: false, helps: true, most: 9 },
  { id: "attentive", name: "Pays attention to the men", home: steady, sends: (s) => { const w = top(ready(s), (x) => fair(s, x)); return w && fair(s, w) > 0 ? w : null; }, reads: true, helps: true, ties: true, most: 4 },
];
/** A first act that was won, by the scripted player who pays attention. */
export function wonReign(seed: number): State | null { const s = play(seed, actOne, "tyrant"); return s.over?.won && s.over.how !== "master" ? s : null; }
export function run(s: State, b: EBot, seed = s.seed, until = 999): State {
  if (!ACTS.it) M.load(); const st = { rng: seed * 7919 + 17 }, r = () => G.rnd(st); if (!M.on(s)) M.begin(s);
  for (let n = 0; n < 1500 && !s.over && s.t < until; n++) {
    if (s.phase === "scene") { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, answer(s, b, r)); continue; }
    if (s.flags.planned !== s.t) { s.flags.planned = s.t; b.home.plan(s, r); if (s.trial) G.judge(s); } if ((s.phase as string) !== "plan" || s.over) continue;
    plan(s, b, r); if (s.phase === "plan") G.endSeason(s);
  }
  return s;
}
