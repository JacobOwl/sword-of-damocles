// Scripted players, to check that no fixed routine wins and that attention does.
import * as W from "./works.ts";
import { MEN, POSTS, TOWNS, YOU, matterDef } from "./data.ts";
import * as G from "./engine.ts";
import * as R from "./rivals.ts";
import { risk } from "./clear.ts";
import { fightBot } from "./battle.ts";
import type { State } from "./types.ts";

type R = () => number;
export interface Bot { id: string; name: string; scene: (s: State, r: R) => number; plan: (s: State, r: R) => void }
const free = (s: State) => [YOU, ...G.table(s)].filter((id) => !(id === YOU ? s.hurt > s.t : s.men[id].hurt > s.t));
const okOpts = (s: State) => s.scenes[0].options.map((o, i) => (G.optionBlocked(s, o) ? -1 : i)).filter((i) => i >= 0);

export const random: Bot = {
  id: "random", name: "Clicks at random", scene: (s, r) => { const o = okOpts(s); return o[Math.floor(r() * o.length)]; },
  plan: (s, r) => { for (const id of free(s)) { if (r() < 0.45) continue; const spots = allSpots(s).filter((x) => G.preview(s, id, x).ok); if (spots.length) G.place(s, id, spots[Math.floor(r() * spots.length)]); } if (r() < 0.5) { const t = G.table(s); const w = t[Math.floor(r() * t.length)]; const k = (["honour", "strip", "try", "example", "kill", "raise"] as const)[Math.floor(r() * 6)]; G.decree(s, { kind: k, who: k === "raise" ? G.candidates(s)[0] : w }); if (s.trial) G.judge(s); } },
};
export const idle: Bot = { id: "idle", name: "Does nothing", scene: (s) => okOpts(s)[0], plan: () => {} };
export function allSpots(s: State): string[] {
  return [...POSTS.map((p) => `post:${p.id}`), ...s.matters.map((m) => `matter:${m.uid}`), ...(s.landed ? ["camp"] : Object.values(TOWNS).filter((t) => t.need && !["you"].includes(s.towns[t.id].holder)).flatMap((t) => [`war:${t.id}`, ...(t.talk && (s.towns[t.id].holder !== "ally" || s.flags.courted?.town === t.id) ? [`talk:${t.id}`] : [])]))];
}
// The autopilot: the same priorities every season, best man for each job, never reads anybody's heart.
export const autopilot: Bot = {
  id: "autopilot", name: "Same routine every season", scene: (s) => okOpts(s)[0],
  plan: (s) => routine(s, false),
};
function routine(s: State, careful: boolean, avoid: string[] = []) {
  const men = free(s), used = new Set<string>();
  for (const p of POSTS) if (s.posts[p.id] && !men.includes(s.posts[p.id]!)) s.posts[p.id] = null;
  const hold = (id: string) => careful && id !== YOU && s.men[id].tenure >= 3;
  const best = (f: (id: string) => number, pool = men) => pool.filter((x) => !used.has(x)).sort((a, b) => f(b) - f(a))[0];
  const send = (id: string | undefined, spot: string) => { if (!id) return false; if (!G.preview(s, id, spot).ok) return false; G.place(s, id, spot); used.add(id); return true; };
  // a town, if it is sure
  if (!s.landed) for (const t of Object.values(TOWNS).filter((t) => t.need && s.towns[t.id].holder !== "you" && s.towns[t.id].holder !== "ally" && G.canMarch(s, t.id)).sort((a, b) => a.need! - b.need!)) {
    const pool = careful ? [YOU, ...men.filter((x) => x !== YOU && s.men[x].might <= 4)].filter((x) => men.includes(x)) : men;
    if (careful && t.talk) { const id = best((x) => G.skillIn(s, x, "tongue"), men.filter((x) => !hold(x))); if (id && G.preview(s, id, `talk:${t.id}`).result === "sure") { send(id, `talk:${t.id}`); break; } }
    const id = best((x) => G.skillIn(s, x, "war") + (x === YOU && careful ? 1.5 : 0), pool); const pv = id ? G.preview(s, id, `war:${t.id}`) : null; if (id && pv!.ok && pv!.total! >= pv!.need!) { send(id, `war:${t.id}`); break; }
  } else { const id = best((x) => G.skillIn(s, x, "war")); if (id && ["sure"].includes(G.preview(s, id, "camp").result)) send(id, "camp"); }
  // the seats that will be attacked
  for (const a of s.attacks) { const id = s.landed ? best((x) => G.skillIn(s, x, "war")) : undefined; if (id && !used.has(id)) send(id, `post:${a.on}`); }
  // soldiers from the field for whatever they can save
  if (careful && s.landed && s.attacks.length) {
    const short = (on: "walls" | "ships" | "army") => { const a = s.attacks.find((x) => x.on === on); return a ? a.force + 1 - G.defence(s, on).total : -99; };
    for (const on of (["walls", "ships"] as const).slice().sort((a, b) => short(a) - short(b))) { const n = short(on); if (n > 0 && G.field(s) - n >= 0 && (short("army") + n <= 0 || n < 99 && s.attacks.every((a) => a.on !== "army"))) G.lend(s, on, n); }
    if (G.canHire(s) && s.attacks.some((a) => short(a.on) > 0)) G.hire(s);
  }
  // jobs on the map
  for (const m of s.matters) { const d = matterDef(m.id), spot = `matter:${m.uid}`; const id = best((x) => G.skillIn(s, x, d.skill) - (hold(x) ? 0.5 : 0) + (careful && d.star && x === YOU ? 1 : 0)); if (id && G.skillIn(s, id, d.skill) + (s.silver > 5 ? 1 : 0) >= m.need) { if (G.skillIn(s, id, d.skill) < m.need) G.setBacking(s, spot, 1); send(id, spot); } }
  // the remaining seats
  const order = s.silver < 3 ? ["door", "treasury", "spies", "bread", "walls", "army", "ships"] : s.people <= 4 ? ["door", "bread", "spies", "walls", "army", "treasury", "ships"] : ["door", "spies", "treasury", "army", "walls", "ships", "bread"];
  for (const p of order) {
    const cur = s.posts[p]; if (cur && !used.has(cur) && men.includes(cur) && (careful || true)) { if (!avoid.includes(cur) || p !== "door") { used.add(cur); continue; } }
    if (G.occupant(s, `post:${p}`)) continue;
    const def = POSTS.find((x) => x.id === p)!;
    const id = best((x) => (p === "door" ? (x === YOU ? 3 : avoid.includes(x) ? -5 : s.men[x].might) : G.skillIn(s, x, def.skill as any)), men.filter((x) => !used.has(x) && !G.postOf(s, x))); send(id, `post:${p}`);
  }
}
// The attentive player: keeps hearts warm, gives everyone work, reads the clues, and strikes only when they point at one man.
export const attentive: Bot = {
  id: "attentive", name: "Pays attention to people",
  scene: (s, r) => {
    const sc = s.scenes[0], ok = okOpts(s);
    if (sc.kind === "goal") return ok[Math.floor(r() * ok.length)];
    if (sc.kind === "fate") return 0;
    if (sc.kind === "feast") { const q = suspects(s)[0]; return Math.max(0, sc.options.findIndex((o) => o.tag === q)); }
    if (sc.kind === "sentence") return sc.options.length < 4 ? 0 : s.men[sc.who!].love >= -2 ? 3 : s.dread < 4 ? 0 : 2;
    if (sc.kind === "battle") return s.army >= 7 && !G.optionBlocked(s, sc.options[0]) ? 0 : sc.who !== YOU && G.skillIn(s, sc.who!, "war") >= 4 && s.men[sc.who!].might <= 4 ? 1 : ok.includes(0) && s.landed ? 0 : 2;
    if (sc.kind === "rival" && (s.flags.careful as boolean)) { if (sc.id === "letter" || sc.id === "letter2") return ok.includes(1) ? 1 : 2; if (sc.id === "sale") return 0; if (sc.id === "talk") return G.hold(s, sc.A!) >= 4 ? 2 : 1; }
    if (sc.id === "postern") return risk(s, sc.A!).k === "held" ? 0 : ok.includes(2) && s.silver >= 5 ? 2 : 1;
    let best = ok[0], bv = -99;
    for (const i of ok) { let v = r() * 0.5; for (const f of sc.options[i].fx) { const [k, a, b] = f as any; v += k === "love" ? b * (s.men[(sc as any)[a] ?? a]?.love < 1 ? 1.2 : 0.7) : k === "kill" ? -6 : k === "exile" ? -5 : k === "dread" ? -a * 0.7 : k === "guard" ? a * 1.6 : k === "watchful" ? (s.plot ? a * 1.2 : 0) : k === "might" ? -b * 0.6 : k === "storm" ? -a * 0.5 : ["silver", "people", "walls", "ships", "army"].includes(k) ? a * 0.8 : k === "clue" || k === "reveal" ? 1 : k === "promise" ? 0.5 : k === "bind" ? 3 : k === "recruit" ? 3 : 0; } if (v > bv) { bv = v; best = i; } }
    return best;
  },
  plan: (s) => {
    const t = G.table(s), sus = suspects(s);
    if (G.feastReady(s) && s.plot && s.plot.clues.length >= 2) { G.holdFeast(s); return; }
    if (W.canPay(s) && s.silver >= 8) { W.pay(s); if ((s.phase as string) !== "plan") return; }
    if (W.canStart(s) && s.silver >= 10) { W.start(s); return; }
    const seen = (id: string) => G.reading(s, id);
    const sour = t.filter((id) => ["Hates you", "Bitter"].includes(seen(id).label));
    const danger = !!s.plot && G.plotGuess(s).hi + 1 > G.guardNow(s);
    routine(s, true, [...sus.slice(0, 1), ...sour]);
    if (s.posts.spies && !s.plot) { const w = t.filter((x) => x !== s.posts.spies && s.t - s.men[x].seen > 3).sort((a, b) => s.men[b].might - s.men[a].might)[0]; if (w) G.setWatch(s, w); } else if (s.plot && s.plot.clues.length >= 3 && sus[0] && !s.plot.known.includes(sus[0])) G.setWatch(s, sus[0]);
    const known = s.plot?.known.filter((x) => t.includes(x)) ?? [];
    if (sus[0] && s.plot && s.plot.clues.length >= 3 && s.men[sus[0]].owes) G.callIn(s, sus[0], "walk");
    if (!s.plot) for (const x of t) if (s.men[x].owes > 1 && s.men[x].might >= 6) G.callIn(s, x, "small");
    const target = known.filter((x) => s.men[x].status === "table").sort((a, b) => s.men[b].might - s.men[a].might)[0];
    if (target && s.plot && G.decreeInfo(s, { kind: "try", who: target }).ok) {
      G.decree(s, { kind: "try", who: target });
      const count = () => G.votes(s).filter((v) => v.shown === "guilty" || v.shown === "leaning").length + (G.crowdVote(s) ? 1 : 0), all = G.votes(s).length + 1;
      for (const v of G.votes(s)) if (count() * 2 <= all && v.shown !== "guilty") { if (s.men[v.id].owes) G.callVote(s, v.id); else if (s.silver >= 4) G.buyVote(s, v.id); }
      if (count() * 2 > all) { G.judge(s); return; }
      if (danger && !s.flags.example) { s.trial = null; s.decreeUsed = false; G.decree(s, { kind: "example", who: target }); return; }
      G.dropTrial(s); if (s.trial) { G.judge(s); return; }
    }
    if (known.length) { const k = known.sort((a, b) => s.men[b].might - s.men[a].might)[0]; if (danger) G.decree(s, { kind: "kill", who: k }); else G.decree(s, { kind: "bind", who: k }) ?? G.decree(s, { kind: "honour", who: k }); }
    else if (danger && s.plot && s.plot.clues.length >= 3 && sus.length) G.decree(s, { kind: s.men[sus[0]].might >= 5 ? "strip" : "honour", who: sus[0] });
    else if (t.length < 6) G.decree(s, { kind: "raise", who: G.candidates(s)[0] });
    else { const w = [...sour, ...t.filter((x) => seen(x).label === "Unsure")][0]; if (w) G.decree(s, { kind: "honour", who: w }); }
  },
};
// Generous to everyone: honours or marries somebody every season, takes the next town, never strikes and never reads a clue.
export const generous: Bot = {
  id: "generous", name: "Generous to everybody",
  scene: (s, r) => { const sc = s.scenes[0]; if (sc.kind === "saying") { const i = sc.options.findIndex((o) => o.tag === "Enrich your friends"); if (i >= 0) return i; } return attentive.scene(s, r); },
  plan: (s) => {
    routine(s, true); if (s.phase !== "plan") return;
    const t = [...G.table(s)].sort((a, b) => s.men[a].love - s.men[b].love), wed = t.find((x) => G.decreeInfo(s, { kind: "bind", who: x }).ok);
    if (t.length < 6) G.decree(s, { kind: "raise", who: G.candidates(s)[0] }); else if (wed) G.decree(s, { kind: "bind", who: wed }); else for (const who of t) if (G.decree(s, { kind: "honour", who })) break;
  },
};
// The conqueror: soldiers first, a town every season he can, and the best general every time. He honours his general and nobody else.
export const warpath: Bot = {
  id: "warpath", name: "Marches every season", scene: (s, r) => { const sc = s.scenes[0], ok = okOpts(s); return sc.kind === "fate" ? 2 : sc.kind === "battle" ? (ok.includes(0) ? 0 : 1) : sc.kind === "goal" ? 0 : attentive.scene(s, r); },
  plan: (s) => {
    const men = free(s), t = G.table(s), used = new Set<string>(), by = (k: any) => [...men].filter((x) => !used.has(x)).sort((a, b) => G.skillIn(s, b, k) - G.skillIn(s, a, k))[0];
    const gen = by("war"), spots = s.landed ? ["camp"] : Object.values(TOWNS).filter((x) => x.need && s.towns[x.id].holder !== "you").sort((a, b) => a.need! - b.need!).map((x) => `war:${x.id}`);
    const go = spots.find((x) => { const p = G.preview(s, gen, x); return p.ok && (p.result === "sure" || (p.result === "close" && s.army >= 8)); });
    if (go) { G.place(s, gen, go); used.add(gen); }
    const door = [...men].filter((x) => !used.has(x) && x !== YOU).sort((a, b) => G.doorMight(s, b) - G.doorMight(s, a))[0]; if (door) { G.place(s, door, "post:door"); used.add(door); }
    for (const [post, k] of [["army", "war"], ["treasury", "silver"], ["spies", "secrets"], ["walls", "silver"], ["ships", "war"], ["bread", "tongue"]] as const) { if (s.landed && s.attacks.length && !s.attacks.some((a) => a.on === post) && ["walls", "ships"].includes(post)) continue; const id = by(k); if (!id) break; G.place(s, id, `post:${post}`); used.add(id); }
    if (t.length < 6) G.decree(s, { kind: "raise", who: G.candidates(s)[0] }); else G.decree(s, { kind: s.men[gen]?.oath ? "honour" : "oath", who: gen === YOU ? t[0] : gen });
  },
};
export function suspects(s: State): string[] {
  if (!s.plot) return [];
  const t = G.table(s), score = (id: string) => s.plot!.clues.filter((c) => G.fits(s, id, c)).length + (s.plot!.known.includes(id) ? 9 : 0) - (["Loyal", "Devoted"].includes(G.reading(s, id).label) ? 2 : 0) + (["Hates you", "Bitter"].includes(G.reading(s, id).label) ? 2 : 0);
  return [...t].sort((a, b) => score(b) - score(a));
}
/** The attentive player, who also follows the men with plans and has it out with them. */
export const watchful: Bot = {
  id: "watchful", name: "Follows the men with plans", scene: (s, r) => { s.flags.careful = true; return attentive.scene(s, r); },
  plan: (s, r) => {
    const known = R.active(s).find((x) => x.known && !s.plot?.members.includes(x.who)); if (known && R.accuseInfo(s, known.who).ok) { R.accuse(s, known.who); return; }
    attentive.plan(s, r); if ((s.phase as string) !== "plan" || s.plot) return;
    const row = R.rows(s).find((x) => !x.who), w = row?.suspects.filter((x) => x !== s.posts.spies).sort((a, b) => s.men[b].might - s.men[a].might)[0]; if (w) G.setWatch(s, w);
  },
};
export const BOTS = [idle, random, autopilot, warpath, generous, attentive, watchful];
export function play(seed: number, bot: Bot, mode: any = "tyrant"): State {
  const s = G.newGame(seed, mode, false); const st = { rng: seed * 7919 + 13 }; const r = () => G.rnd(st);
  for (let n = 0; n < 900 && !s.over; n++) {
    if (s.phase === "scene") { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, s.scenes[0].kind === "fight" ? fightBot(s, r, !["random", "autopilot", "idle"].includes(bot.id)) : bot.scene(s, r)); }
    else { bot.plan(s, r); if ((s.phase as string) === "plan" && !s.over) { if (s.decreeUsed || !s.flags.tried) G.endSeason(s); } }
  }
  return s;
}
void MEN;
