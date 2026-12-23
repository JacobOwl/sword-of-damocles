// Scripted players for the younger Dionysius: to check that no fixed habit always works, and that tying the right men does.
import * as G from "../core/engine.ts";
import * as C from "../core/clear.ts";
import { attentive, autopilot, generous, idle, random, type Bot } from "../core/bots.ts";
import { fightBot } from "../core/battle.ts";
import type { Decree, State } from "../core/types.ts";
import * as H from "./heir.ts";

const give = (s: State, kind: Decree["kind"], who: string) => !!G.decree(s, { kind, who });
/** The same order every season, to the first man who'll take it; and seats filled by the core's routine. */
const habit = (id: string, name: string, kinds: Decree["kind"][], letter?: number): Bot => ({ id, name,
  scene: (s, r) => (letter !== undefined && s.scenes[0].id === "letter" && !G.optionBlocked(s, s.scenes[0].options[letter]) ? letter : attentive.scene(s, r)),
  plan: (s, r) => { const big = [...G.table(s)].sort((a, b) => s.men[b].might - s.men[a].might); for (const k of kinds) if (big.some((x) => give(s, k, x))) break; autopilot.plan(s, r); } });
/** Reads the table: ties the man it can least afford to lose, reads clues, keeps the city fed before the landing. */
const careful: Bot = { id: "careful", name: "Ties the right men", scene: (s, r) => (s.scenes[0].id === "zacynthus" || s.scenes[0].id === "gathering") && !G.optionBlocked(s, s.scenes[0].options[1]) && s.people <= 7 ? 1 : attentive.scene(s, r),
  plan: (s, r) => {
    if (!s.plot && !s.decreeUsed) for (const x of [...G.table(s)].sort((a, b) => s.men[b].might - s.men[a].might)) {
      const now = C.risk(s, x), power = s.men[x].wantKnown && s.men[x].want === "power"; if (now.k === "held" && (H.kept(s, x) || !H.father(s, x))) continue; if (H.kept(s, x) && s.men[x].oath && !power) continue;
      if ((power ? ["bind", "hostage", "oath"] : ["oath", "bind", "honour", "hostage"]).some((k) => { const d = { kind: k, who: x } as Decree, g = C.after(s, d); return g && g.k !== "would" && G.decreeInfo(s, d).ok && !!G.decree(s, d); })) break;
    }
    attentive.plan(s, r);
  } };
/** The same, but once Dion wants the chair it puts him under the sword. */
const wary: Bot = { id: "wary", name: "Ties the right men, seats Dion under the sword", scene: (s, r) => { const sc = s.scenes[0], i = sc.options.findIndex((o) => o.tag === "dion"); return sc.kind === "feast" && i >= 0 && s.men.dion?.want === "power" ? i : careful.scene(s, r); },
  plan: (s, r) => {
    const d = s.men.dion, big = d?.status === "table" && d.want === "power" && d.might >= 5;
    if (big && G.feastReady(s)) { G.holdFeast(s); delete s.flags.planned; return; }
    careful.plan(s, r);
  } };
export const BOTS: Bot[] = [idle, random, autopilot, generous, attentive, habit("oaths", "Swears a man every season", ["oath", "honour"]), habit("sons", "Takes a son every season", ["hostage", "honour"]), habit("favours", "A favour every season", ["honour"]), habit("weds", "Weds, then swears, then favours", ["bind", "oath", "honour"]), habit("killdion", "Swears everybody, kills Dion", ["oath", "honour"], 3), habit("keepdion", "Swears everybody, keeps Dion", ["oath", "honour"], 2), habit("boat", "Swears everybody, exiles Dion", ["oath", "honour"], 0), careful, wary, { ...careful, id: "carefulboat", name: "Ties the right men, exiles Dion", scene: (s, r) => (s.scenes[0].id === "letter" ? 0 : careful.scene(s, r)) }];
export function run(seed: number, b: Bot, mode: "learn" | "tyrant" | "damocles" = "tyrant", staged = false, look?: (s: State) => void): State {
  const s = H.newGame(seed, mode, staged), st = { rng: seed * 7919 + 17 }, r = () => G.rnd(st), plays = b.id !== "idle" && b.id !== "random";
  for (let n = 0; n < 1500 && !s.over; n++) {
    if (s.phase === "scene") { const sc = s.scenes[0]; look?.(s); if (sc.result !== undefined) G.next(s); else G.choose(s, sc.kind === "rise" ? Math.floor(r() * 3) : sc.kind === "fight" ? fightBot(s, r, plays) : b.scene(s, r)); continue; }
    if (s.flags.planned !== s.t) { s.flags.planned = s.t; b.plan(s, r); if (s.trial) G.judge(s); }
    if ((s.phase as string) === "plan" && !s.over) { look?.(s); G.endSeason(s); }
  }
  return s;
}
