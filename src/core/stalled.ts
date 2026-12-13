// Switch "plotsBreak": a plot that has stopped growing does not wait forever.
// Found by the story-metrics rerun (2026-12-06): most plots sat at Whispers about five points under your defense for
// the whole game, so their warnings came to nothing and no name was ever spoken. Now, once a plot has gone `stall`
// seasons without rising a stage (a patient leader waits `patient` seasons more), it may break each season on a
// hidden die of `breaks` or more, and its own people settle it:
//   1. Betrayed: a plotter with a reason to waver (he likes you, he is your kin, he is bound to you, or he is loyal,
//      dutiful or cautious by nature) comes to you and names them all, on a die of 3 or more. The plot breaks.
//   2. A desperate blow: a bold leader (or one with three plotters, a rival of rank 2 or more, or a Survivor) stops
//      waiting. The plot is Named at once and strikes at the end of next season with whatever strength it has, so you
//      get one season's warning with names. If that blow fails, or only wounds you, the guard takes him alive.
//   3. It fades: any other leader gives it up, for now. His grudges stay, and he can start again.
// Every outcome is logged with its reason, and every roll is in the designer log.
import { d6 } from "./rng.ts";
import { alive, capital, seasonName, stageName } from "./state.ts";
import { event, log, opinion, powerChange, setStatus } from "./ops.ts";
import { on, switchById } from "./switches.ts";
import { pronoun } from "./pronouns.ts";
import type { GameState, Person, Plot } from "./types.ts";

export const plotsBreakOn = (s: GameState) => on(s, "plotsBreak");
export const breakKnobs = () => (switchById("plotsBreak") as any).knobs as { stall: number; patient: number; breaks: number; betray: number };

const WAVERING = ["loyal", "dutiful", "cautious"];
const BOLD = ["bold", "fiery", "brave", "vengeful", "harsh", "ambitious"];
const list = (xs: string[]) => (xs.length < 2 ? xs[0] ?? "" : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

// How many seasons this plot's leader waits before it breaks.
export function stallLimit(s: GameState, pl: Plot) {
  const k = breakKnobs();
  return k.stall + (s.people[pl.leader]?.traits.includes("patient") ? k.patient : 0);
}
// A plot is stalled when it has not risen a stage for that long, is not yet Named, and is not already desperate.
export const stalled = (s: GameState, pl: Plot) => pl.stage < 3 && pl.desperate === undefined && s.season - pl.stageSince >= stallLimit(s, pl);

// Why a plotter might go to you: the words are the reason shown with the line.
function waverReason(s: GameState, q: Person): string | undefined {
  if (q.opinion >= 1) return `${pronoun(s, q.id, "his")} opinion of you is ${q.opinion > 0 ? "+" : ""}${q.opinion}`;
  if (q.faction === "family" && q.opinion >= 0) return `${pronoun(s, q.id, "he")} is your kin`;
  if (q.bound) return `${pronoun(s, q.id, "he")} is bound to you`;
  const t = q.traits.find((x) => WAVERING.includes(x));
  if (t) return `${pronoun(s, q.id, "he")} is ${t} by nature`;
  return undefined;
}

const dropPlot = (s: GameState, pl: Plot) => { s.plots = s.plots.filter((p) => p !== pl); s.flags.plotBroken = s.season; };

// Settle one stalled plot. Returns true when the plot is gone (betrayed or abandoned).
export function breakStalled(s: GameState, pl: Plot): boolean | "waits" {
  const leader = s.people[pl.leader];
  const waited = s.season - pl.stageSince;
  const why = `the plot has stayed at ${stageName(pl.stage)} for ${waited} seasons`;
  // Not every season: a stalled plot breaks on a die of `breaks` or more, so no two games break on the same day.
  const k = breakKnobs();
  const when = d6(s);
  log(s, { actor: pl.leader, text: `${capital(leader.name)}'s stalled plot: rolled ${when}, needs ${k.breaks}. ${when >= k.breaks ? "It breaks this season." : "It holds a while longer."}`,
    why, visible: false, kind: "roll", roll: { die: when, mods: [], total: when, need: k.breaks, ok: when >= k.breaks } });
  if (when < k.breaks) return "waits";
  // 1. Betrayed.
  const wavers = pl.members.filter((m) => m !== pl.leader && m !== pl.informer).map((m) => s.people[m])
    .filter((q) => q.status === "free" && alive(q) && waverReason(s, q))
    .sort((a, b) => b.opinion - a.opinion || pl.members.indexOf(a.id) - pl.members.indexOf(b.id));
  if (wavers.length) {
    const q = wavers[0];
    const die = d6(s);
    const need = breakKnobs().betray;
    log(s, { actor: q.id, text: `${capital(q.name)} weighs going to you: rolled ${die}, needs ${need}. ${die >= need ? `${capital(pronoun(s, q.id, "he"))} goes.` : "Not yet."}`,
      why: `${why}; ${waverReason(s, q)}`, visible: false, kind: "roll", roll: { die, mods: [], total: die, need, ok: die >= need } });
    if (die >= need) {
      const rest = pl.members.filter((m) => m !== q.id);
      event(s, q.id, `${capital(q.name)} comes to you in secret. ${capital(leader.name)} has been gathering men against you since ${seasonName(pl.started)}, and ${q.name} was one of them. The plot breaks. Every plotter is named: ${rest.map((m) => s.people[m].name).join(", ")}.`,
        `${why}; ${waverReason(s, q)}`);
      for (const m of rest) s.people[m].exposed = true;
      for (const f of pl.backers) { powerChange(s, f, -1, "its plot was betrayed"); s.factions[f].backing = undefined; }
      opinion(s, q.id, 1, `${pronoun(s, q.id, "he")} chose you over the plot`);
      s.counters.plotsBetrayed = (s.counters.plotsBetrayed ?? 0) + 1;
      dropPlot(s, pl);
      return true;
    }
  }
  // 2. A desperate blow.
  const rank = leader.rival?.rank ?? 0;
  const bold = leader.traits.some((t) => BOLD.includes(t)) || pl.members.length >= 3 || rank >= 2 || !!leader.rival?.scars.includes("Survivor");
  if (bold && leader.status === "free") {
    pl.desperate = s.season;
    pl.stage = 3; pl.stageSince = s.season; pl.namedSince = s.season;
    for (const m of [pl.leader, ...pl.members.filter((m) => m !== pl.leader)].slice(0, 2)) if (!pl.known.includes(m)) pl.known.push(m);
    const he = pronoun(s, leader.id, "he");
    log(s, { actor: "world", visible: true, kind: "warning", why: `${why}, and ${leader.name} will not wait any longer`,
      text: `Named: ${capital(leader.name)} is done waiting. ${capital(pronoun(s, leader.id, "his"))} plot has not grown in ${waited} seasons, and ${he} means to strike at the end of next season with what ${he} has. The names now spoken: ${list(pl.known.map((k) => s.people[k].name))}.` });
    s.counters.plotsDesperate = (s.counters.plotsDesperate ?? 0) + 1;
    return false;
  }
  // 3. It fades: the leader gives up, for now. His grudges stay, and he can start again.
  const lf = leader.faction;
  const where = pl.stage >= 2 && lf !== "ruler" ? ` among ${lf === "family" ? "your own household" : s.factions[lf as keyof typeof s.factions]?.short ?? "the city"}` : "";
  event(s, "world", `The ${pl.stage >= 2 ? "rumors" : "whispers"}${where} have stopped. Whoever was behind them has given up, for now.`, `${why}; ${leader.name} gave it up, and keeps ${pronoun(s, leader.id, "his")} grudge`);
  s.counters.plotsFaded = (s.counters.plotsFaded ?? 0) + 1;
  dropPlot(s, pl);
  return true;
}

// A desperate blow that fails: the guard takes its leader alive, and what happens to him is yours to choose.
export function desperateTaken(s: GameState, pl: Plot) {
  const leader = s.people[pl.leader];
  if (!leader || leader.status !== "free") return;
  event(s, pl.leader, `${capital(leader.name)} struck before ${pronoun(s, leader.id, "he")} was ready, and the guard takes ${pronoun(s, leader.id, "him")} alive.`, "a desperate blow that failed");
  setStatus(s, pl.leader, "held", "taken in his own failed blow");
  s.counters.desperateTaken = (s.counters.desperateTaken ?? 0) + 1;
}
