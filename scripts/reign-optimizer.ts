// A player that optimizes: node scripts/reign-optimizer.ts [generations] [mode] [start.json]
// It plays by a table of weights, sees only what a player sees, and breeds the weights that win most. Then it says what those weights do.
// Use it to look for a solved way to play. A high win rate here with little variety means that the game has one.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { readFileSync, writeFileSync } from "node:fs";
import { fightBot } from "../reign/core/battle.ts";
import { allSpots, suspects, type Bot } from "../reign/core/bots.ts";
import { POSTS, TOWNS, YOU, matterDef } from "../reign/core/data.ts";
import * as G from "../reign/core/engine.ts";
import * as WK from "../reign/core/works.ts";
import type { State } from "../reign/core/types.ts";

const KINDS = ["honour", "bind", "oath", "hostage", "strip", "try", "example", "kill", "raise"] as const;
const FEATS = ["always", "might", "love", "suspect", "links", "danger", "owes"];
const FX = ["silver", "people", "dread", "walls", "ships", "army", "guard", "storm", "love", "might", "clue", "kill", "exile", "bind", "owe", "recruit", "plot"];
const SPOT = ["door", "spies", "treasury", "bread", "army", "ships", "walls", "poor", "hated", "attacked", "spyPlot", "skill", "stay", "bigMan", "youDoor", "town", "townMight", "matter", "matterYou", "talk", "camp", "armyCap", "navyCap", "wallCap", "early"];
const MISC = ["workAt", "hireAt", "watch", "walk", "small", "smallAt", "feast", "decreeMin", "fate0", "fate1", "fate2", "fate3"];
export const NAMES = [...KINDS.flatMap((k) => FEATS.map((f) => `${k}:${f}`)), ...FX.map((f) => `fx:${f}`), ...SPOT.map((f) => `spot:${f}`), ...MISC.map((f) => `misc:${f}`)];
const IX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const seenLove: Record<string, number> = { "Hates you": -4, Bitter: -1.5, Unsure: 0.5, Loyal: 2.5, Devoted: 4.5, '"Loyal"': 1.5, '"Devoted"': 1, "Careful words": 0 };

export function player(w: number[]): Bot {
  const W = (n: string) => w[IX[n]];
  const free = (s: State) => [YOU, ...G.table(s)].filter((id) => !(id === YOU ? s.hurt > s.t : s.men[id].hurt > s.t));
  const love = (s: State, id: string) => seenLove[G.reading(s, id).label] ?? 0;
  return {
    id: "optimizer", name: "Optimizes",
    scene: (s, r) => {
      const sc = s.scenes[0], ok = sc.options.map((o, i) => (G.optionBlocked(s, o) ? -1 : i)).filter((i) => i >= 0);
      if (sc.kind === "fate") return [0, 1, 2, 3].sort((a, b) => W(`misc:fate${b}`) - W(`misc:fate${a}`))[0];
      if (sc.kind === "feast") { const q = suspects(s)[0]; return Math.max(0, sc.options.findIndex((o) => o.tag === q)); }
      let best = ok[0], bv = -1e9;
      for (const i of ok) {
        let v = r() * 0.2; const o = sc.options[i];
        for (const [k, a, b] of o.fx as any[]) { const n = typeof b === "number" ? b : typeof a === "number" ? a : 1, key = k.startsWith("love") ? "love" : k === "trueclue" || k.startsWith("reveal") ? "clue" : k === "execute" ? "kill" : k === "banish" || k === "leave" ? "exile" : k; if (IX[`fx:${key}`] !== undefined) v += W(`fx:${key}`) * n; }
        if (v > bv) { bv = v; best = i; }
      }
      return best;
    },
    plan: (s) => {
      const t = G.table(s), sus = suspects(s), score = (id: string) => (s.plot ? (s.plot.known.includes(id) ? 3 : Math.max(0, 2 - sus.indexOf(id)) * Math.min(1, s.plot.clues.length / 3)) : 0);
      if (W("misc:feast") > 0 && G.feastReady(s) && s.plot && s.plot.clues.length >= 2) { G.holdFeast(s); return; }
      if (WK.canPay(s) && s.silver >= 4 + Math.max(0, W("misc:workAt"))) { WK.pay(s); if ((s.phase as string) !== "plan") return; }
      if (WK.canStart(s) && s.silver >= 6 + Math.max(0, W("misc:workAt"))) { WK.start(s); return; }
      if (G.canHire(s) && s.silver >= 10 + Math.max(0, W("misc:hireAt") * 3)) G.hire(s);
      const danger = s.plot ? (G.plotGuess(s).hi + 1 > G.guardNow(s) ? 2 : 1) : 0;
      // everyone to his work, best pair first
      const men = free(s); const spots = allSpots(s); for (const p of POSTS) s.posts[p.id] = s.posts[p.id] && men.includes(s.posts[p.id]!) ? s.posts[p.id] : null;
      const was: Record<string, string | null> = Object.fromEntries(men.map((x) => [x, G.postOf(s, x)]));
      for (const p of POSTS) s.posts[p.id] = null; for (const k of Object.keys(s.plan)) delete s.plan[k];
      const pairs: [number, string, string][] = [];
      for (const spot of spots) for (const id of men) {
        const [k, a] = spot.split(":"); let v = -99;
        if (k === "post") {
          const def = POSTS.find((p) => p.id === a)!, sk = a === "door" ? (id === YOU ? 3 + W("spot:youDoor") : G.doorMight(s, id) * 0.6 + love(s, id) * 0.6 - score(id) * 2) : G.skillIn(s, id, def.skill as any);
          v = W(`spot:${a}`) + W("spot:skill") * sk * 0.5 + (was[id] === a ? W("spot:stay") : 0) - (id === YOU ? 0 : W("spot:bigMan") * s.men[id].might * 0.1);
          if (a === "treasury" && s.silver < 4) v += W("spot:poor") * 2; if (a === "bread" && s.people <= 4) v += W("spot:hated") * 2; if (a === "spies" && s.plot) v += W("spot:spyPlot");
          if (s.attacks.some((x) => x.on === a)) v += W("spot:attacked") * 2 + G.skillIn(s, id, "war");
          if (a === "army" && s.army > 6 + W("spot:armyCap") * 2) v -= 4; if (a === "ships" && s.ships > 6 + W("spot:navyCap") * 2) v -= 4; if (a === "walls" && s.walls > 6 + W("spot:wallCap") * 2) v -= 4;
        } else {
          const pv = G.preview(s, id, spot); if (!pv.ok || pv.result === "fail") continue; const sure = pv.result === "sure" ? 1 : 0;
          if (k === "war") v = W("spot:town") + sure * 2 - (id === YOU ? 0 : W("spot:townMight") * s.men[id].might * 0.2) + (s.t < 6 ? W("spot:early") : 0) - TOWNS[a].need! * 0.1;
          else if (k === "camp") v = W("spot:camp") + sure * 6 + (pv.total! - pv.need!);
          else if (k === "talk") v = W("spot:talk") + sure * 2;
          else { const m = s.matters.find((x) => x.uid === a)!; v = W("spot:matter") + sure + (id === YOU && matterDef(m.id).star ? W("spot:matterYou") : 0); }
        }
        pairs.push([v, id, spot]);
      }
      pairs.sort((a, b) => b[0] - a[0]); const used = new Set<string>(), done = new Set<string>();
      for (const [v, id, spot] of pairs) { if (v < 0) break; if (used.has(id) || done.has(spot) || ((spot.startsWith("war") || spot === "camp") && [...done].some((x) => x.startsWith("war") || x === "camp"))) continue; if (!G.preview(s, id, spot).ok) continue; G.place(s, id, spot); used.add(id); done.add(spot); }
      if (s.posts.spies) { const x = s.plot && sus[0] && W("misc:watch") > 0 ? sus[0] : [...t].filter((x) => x !== s.posts.spies).sort((a, b) => s.men[a].seen - s.men[b].seen || s.men[b].might - s.men[a].might)[0]; if (x) G.setWatch(s, x); }
      if (s.plot && s.plot.clues.length >= 3 && W("misc:walk") > 0 && sus[0] && s.men[sus[0]].owes) G.callIn(s, sus[0], "walk");
      if ((s.phase as string) !== "plan") return;
      if (W("misc:small") > 0) for (const x of t) if (s.men[x].owes >= 1 && s.men[x].might >= 5 + W("misc:smallAt")) G.callIn(s, x, "small");
      let top: [number, string, string] = [W("misc:decreeMin"), "", ""];
      for (const k of KINDS) for (const id of k === "raise" ? [G.candidates(s)[0]] : t) {
        if (!id || !G.decreeInfo(s, { kind: k, who: id }).ok) continue; const m = s.men[id];
        if ((k === "strip" || k === "kill") && G.oathsAtRisk(s, id).length > 1 && score(id) < 3) continue; const f = k === "raise" ? [1, 0, 0, 0, 0, danger, (6 - t.length)] : [1, (m.might - 4) / 3, love(s, id) / 3, score(id), G.chain(s, id) / 3, danger, m.owes];
        const v = f.reduce((a, x, i) => a + x * W(`${k}:${FEATS[i]}`), 0); if (v > top[0]) top = [v, k, id];
      }
      if (top[1]) {
        if (top[1] === "try") {
          G.decree(s, { kind: "try", who: top[2] }); const yes = () => G.votes(s).filter((v) => v.shown === "guilty" || v.shown === "leaning").length + (G.crowdVote(s) ? 1 : 0), all = G.votes(s).length + 1;
          for (const v of G.votes(s)) if (yes() * 2 <= all && v.shown !== "guilty") { if (s.men[v.id].owes) G.callVote(s, v.id); else if (s.silver >= 4) G.buyVote(s, v.id); }
          if (yes() * 2 > all) G.judge(s); else { G.dropTrial(s); if (s.trial) G.judge(s); }
        } else G.decree(s, { kind: top[1] as any, who: top[2] });
      }
    },
  };
}
export const tally: Record<string, number> = {};
function run(seed: number, bot: Bot, mode: any, count = false): State {
  const s = G.newGame(seed, mode, false), st = { rng: seed * 7919 + 13 }, r = () => G.rnd(st); let stuck = 0;
  for (let n = 0; n < 900 && !s.over; n++) {
    if (s.phase === "scene") { if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, s.scenes[0].kind === "fight" ? fightBot(s, r, true) : bot.scene(s, r)); }
    else { const t = s.t; bot.plan(s, r); if ((s.phase as string) === "plan" && !s.over) { if (s.trial) G.judge(s); if (count) { for (const i of s.inputs.slice(tally.__at ?? 0)) { const k = i.k === "decree" ? `decree ${i.d.kind}` : i.k === "callIn" ? `call ${i.c}` : i.k; tally[k] = (tally[k] ?? 0) + 1; } tally.__at = s.inputs.length; tally.seasons = (tally.seasons ?? 0) + 1; } if ((s.phase as string) === "plan" && !s.over) G.endSeason(s); } if (s.t === t && ++stuck > 60) break; }
  }
  if (count) tally.__at = 0;
  return s;
}
const fitness = (w: number[], from: number, n: number, mode: string) => { let v = 0, won = 0; const b = player(w); for (let i = from; i < from + n; i++) { const s = run(i, b, mode); won += +!!s.over?.won; v += s.over?.won ? 1 : Math.min(0.25, s.t / 60); } return [v / n, won / n]; };

if (!isMainThread) { if (workerData?.optimizer) parentPort!.on("message", ({ id, w, from, n, mode }) => parentPort!.postMessage({ id, f: fitness(w, from, n, mode) })); }
else if (process.argv[1]?.endsWith("reign-optimizer.ts")) {
  const gens = +(process.argv[2] ?? 30), mode = process.argv[3] ?? "tyrant", file = process.argv[4];
  const st = { rng: 12345 }, r = () => G.rnd(st), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
  const guess: Record<string, number> = { "honour:always": 1, "honour:love": -1, "bind:always": 2, "bind:suspect": 1, "raise:owes": 0.8, "raise:always": 1, "kill:always": -3, "kill:suspect": 1.4, "try:always": -2, "try:suspect": 1.3, "example:always": -3, "example:suspect": 1, "oath:always": 0.5, "hostage:always": 0, "strip:always": -1, "spot:door": 4, "spot:spies": 3, "spot:treasury": 3, "spot:bread": 2, "spot:army": 2.5, "spot:ships": 2, "spot:walls": 2.5, "spot:poor": 1, "spot:hated": 1, "spot:attacked": 2, "spot:skill": 1, "spot:stay": 0.5, "spot:town": 3, "spot:matter": 3, "spot:talk": 2, "spot:camp": 1, "spot:armyCap": 4, "spot:navyCap": 4, "spot:wallCap": 4, "fx:silver": 0.8, "fx:people": 0.8, "fx:dread": -0.7, "fx:walls": 0.8, "fx:ships": 0.8, "fx:army": 0.8, "fx:guard": 1.6, "fx:storm": -0.5, "fx:love": 1, "fx:might": -0.5, "fx:clue": 1, "fx:kill": -6, "fx:exile": -4, "fx:bind": 3, "fx:owe": 1, "fx:recruit": 3, "fx:plot": -1, "misc:workAt": 3, "misc:hireAt": 3, "misc:watch": 1, "misc:walk": 1, "misc:small": 1, "misc:smallAt": 1, "misc:feast": 1, "misc:decreeMin": 0, "misc:fate0": 1 };
  let mean = file ? NAMES.map((n) => JSON.parse(readFileSync(file, "utf8"))[n] ?? 0) : NAMES.map((n) => guess[n] ?? 0), sd: number[] = NAMES.map(() => (file ? 0.6 : 1.1));
  const workers = Array.from({ length: 4 }, () => new Worker(new URL(import.meta.url), { workerData: { optimizer: true } }));
  const all = (jobs: { w: number[]; from: number; n: number }[]) => new Promise<number[][]>((done) => { const out: number[][] = []; let next = 0, left = jobs.length; const give = (k: Worker) => { if (next < jobs.length) { k.postMessage({ id: next, ...jobs[next], mode }); next++; } }; for (const k of workers) { k.removeAllListeners("message"); k.on("message", ({ id, f }) => { out[id] = f; if (--left) give(k); else done(out); }); give(k); } });
  const POP = 48, ELITE = 10;
  for (let g = 0; g < gens; g++) {
    const pop = [mean, ...Array.from({ length: POP - 1 }, () => mean.map((m, i) => m + sd[i] * gauss()))], n = g < gens / 2 ? 40 : 80, res = await all(pop.map((w) => ({ w, from: 1000 + g * 100, n })));
    const top = res.map((f, i) => ({ f, i })).sort((a, b) => b.f[0] - a.f[0]).slice(0, ELITE).map((x) => pop[x.i]);
    const m2 = mean.map((_, i) => top.reduce((a, w) => a + w[i], 0) / ELITE); sd = sd.map((d, i) => Math.max(0.12, 0.6 * d + 0.4 * Math.sqrt(top.reduce((a, w) => a + (w[i] - m2[i]) ** 2, 0) / ELITE))); mean = m2;
    if (g % 5 === 4 || g === gens - 1) console.log(`generation ${g + 1}: average player ${(100 * res[0][1]).toFixed(0)}%, best ${(100 * Math.max(...res.map((x) => x[1]))).toFixed(0)}%`);
  }
  const final = await all(Array.from({ length: 8 }, (_, i) => ({ w: mean, from: 50000 + i * 50, n: 50 }))); for (const k of workers) k.terminate();
  console.log(`\n${mode}, 400 fresh games: wins ${(100 * final.reduce((a, x) => a + x[1], 0) / 8).toFixed(1)}%`);
  const how: Record<string, number> = {}; for (let i = 60000; i < 60100; i++) { const s = run(i, player(mean), mode, true); const k = s.over ? s.over.how : "stuck"; how[k] = (how[k] ?? 0) + 1; }
  console.log(how, Object.fromEntries(Object.entries(tally).filter(([k]) => k !== "__at" && k !== "seasons").map(([k, v]) => [k, (v / 100).toFixed(1)])), "seasons", tally.seasons / 100);
  writeFileSync(file ?? "/tmp/optimizer.json", JSON.stringify(Object.fromEntries(NAMES.map((n, i) => [n, +mean[i].toFixed(2)])), null, 1));
  console.log(NAMES.map((n, i) => [n, mean[i], sd[i]] as const).filter((x) => x[2] < 0.75).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 40).map((x) => `${x[0]} ${x[1].toFixed(1)}`).join(", "));
}
