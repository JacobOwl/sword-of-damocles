// The last season of the siege: somebody has offered to open a gate, and you have to decide whom you believe in.
import D from "../data/gate.json" with { type: "json" };
import { YOU } from "./data.ts";
import * as G from "./engine.ts";
import { risk } from "./clear.ts";
import { need } from "./asks.ts";
import type { Scene, State } from "./types.ts";

/** The man it falls to: whoever holds the arm that will be hit hardest, or else the greatest man you have. */
const whose = (s: State) => { const on = [...s.attacks].sort((a, b) => b.force - a.force).map((a) => s.posts[a.on]).find((x) => x && x !== YOU && !s.plot?.known.includes(x)); return on ?? G.table(s).filter((x) => !s.plot?.known.includes(x)).sort((a, b) => s.men[b].might - s.men[a].might)[0]; };
export function open(s: State): Scene | null {
  if (!s.landed || s.t !== G.endAt(s) - 1 || s.flags.postern) return null;
  s.flags.postern = s.t; const a = whose(s); if (!a || !s.attacks.length) return null;
  const f = (x: string) => fill(s, x, a);
  return { kind: "ask", id: "postern", who: a, A: a, title: D.title, text: f(D.text), art: "gate", options: [
    { label: f(D.trust.label), fx: [], hint: `${f(D.trust.hint)} ${{ held: "You hold him, as far as you can tell.", says: "He says he's loyal.", could: "You can't be sure of him.", would: "You don't hold him now.", in: "" }[risk(s, a).k]}`.trim() + (s.breaches >= 2 ? " A third breach is the end of the city." : ""), after: "" },
    { label: D.self.label, fx: [], hint: D.self.hint, after: D.self.after },
    { label: D.brick.label, fx: [["silver", -3], ["people", -1]], cost: 3, after: D.brick.after },
  ] };
}
const fill = (s: State, x: string, a: string) => x.replace(/\{A\}/g, G.short(a)).replace(/\{F\}/g, G.foe(s));
export function answer(s: State, sc: Scene, i: number) {
  if (i === 1) { s.hurt = s.t + 1; for (const p of Object.keys(s.posts)) if (s.posts[p] === YOU) s.posts[p] = null; sc.resultFx = ["The gate stays shut", "You're busy this season"]; return; }
  if (i !== 0) return;
  const a = sc.A!, good = G.hold(s, a) >= need(s, a) && !s.plot?.members.includes(a);
  if (good) for (const x of s.attacks) x.force = Math.max(3, Math.round(x.force * 0.75)); else s.breaches += 1;
  sc.result = fill(s, good ? D.trust.good : D.trust.bad, a);
  sc.resultFx = [good ? "Every attack a quarter weaker" : `Breach ${Math.min(3, s.breaches)} of 3`, ...(good ? [`${G.short(a)}: might +1`] : [`${G.short(a)} goes over to ${G.foe(s)}`])];
  if (good) { G.grow(s, a, 1); G.story(s, `${G.name(a)} shut the small gate on six hundred of ${G.foe(s)}'s men.`, true); }
  else { G.defect(s, a); G.story(s, `${G.name(a)} opened the small gate to ${G.foe(s)}.`, true); G.fallen(s, a); }
}
