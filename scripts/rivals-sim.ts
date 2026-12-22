// What the men with plans get up to: node scripts/rivals-sim.ts [games] [mode] [seed to print]
import { attentive, generous, play, watchful } from "../reign/core/bots.ts";
import { plans, verdicts } from "../reign/core/rivals.ts";
import { short } from "../reign/core/engine.ts";
const N = +(process.argv[2] ?? 200), mode = process.argv[3] ?? "tyrant", show = +(process.argv[4] ?? 0);
for (const on of process.argv[5] ? [process.argv[5] === "on"] : [false, true]) for (const b of [attentive, generous, watchful]) {
  plans.on = on; let won = 0, len = 0, n = 0, turns = 0, traces = 0, by = 0, sword = 0; const how: Record<string, number> = {}, aims: Record<string, number> = {};
  for (let i = 1; i <= N; i++) { const s = play(i, b, mode); won += +s.over!.won; sword += +(s.over!.how === "sword"); len += s.t; if (s.over!.how === "sword" && s.over!.killers?.some((k) => s.flags.plans?.some((r: any) => r.who === k && r.struck))) by++;
    for (const r of s.flags.plans ?? []) { n++; aims[r.aim] = (aims[r.aim] ?? 0) + 1; how[r.over ?? (r.struck ? "struck" : "running")] = (how[r.over ?? (r.struck ? "struck" : "running")] ?? 0) + 1; turns += r.log.filter((x: any) => x.turn).length; traces += r.traces.length; } }
  console.log(`plans ${on ? "on " : "off"} ${b.name.padEnd(28)} wins ${((100 * won) / N).toFixed(0)}%  seasons ${(len / N).toFixed(1)}  plans ${(n / N).toFixed(1)}  traces ${(traces / N).toFixed(1)}  changes of course ${(turns / N).toFixed(1)}  knifed ${sword}, by one of them ${by}`, aims, how);
}
if (show) { plans.on = true; const s = play(show, watchful, mode); for (const v of verdicts(s)) { console.log(`\n${short(v.who)}: ${v.aim}`); v.lines.forEach((l) => console.log(`  ${l.t} ${l.turn ? "* " : ""}${l.text}`)); } console.log(s.over!.how, s.over!.killers); }
