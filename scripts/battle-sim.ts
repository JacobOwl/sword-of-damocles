// Counts what happens in battles: node scripts/battle-sim.ts [games]. Reports only, tunes nothing.
import { BOTS } from "../reign/core/bots.ts";
import { fightBot, type Battle } from "../reign/core/battle.ts";
import * as G from "../reign/core/engine.ts";
const N = +(process.argv[2] ?? 300);
for (const bot of BOTS.slice(2)) {
  const who: Record<string, [number, number]> = {}, tally = (k: string, won: boolean) => { (who[k] ??= [0, 0])[won ? 0 : 1]++; };
  const won: Record<string, [number, number]> = {}, ids: Record<string, Record<string, number>> = {}; let fights = 0, dead = 0, games = 0, blocked = 0, taps = 0; const per: number[] = [];
  for (let i = 1; i <= N; i++) {
    const s = G.newGame(i, "tyrant", false), st = { rng: i * 7919 + 13 }, r = () => G.rnd(st); let n = 0, st0 = [0, 0, 0]; games++;
    for (let k = 0; k < 2000 && !s.over; k++) {
      if (s.phase === "scene") {
        const sc = s.scenes[0]; if (sc.result !== undefined) { G.next(s); continue; }
        if (sc.kind !== "fight") { G.choose(s, bot.scene(s, r)); continue; }
        const b = sc.fight as Battle, m = b.moment!, c = fightBot(s, r, !["random", "routine", "idle", "autopilot"].includes(bot.id)); if (m.stage === "open" && b.lead) { st0 = [b.start, G.skillIn(s, b.lead, "war"), b.lead === "you" ? 3 : G.hold(s, b.lead)]; } if (m.choices.every((x) => x.blocked)) throw new Error(`stuck: ${m.id} seed ${i}`);
        if (/\{|undefined|NaN/.test(m.title + m.text + JSON.stringify(m.choices.map((x) => [x.label, x.chips, x.win, x.lose])).replace(/[{}]/g, "") ) || /\{/.test(m.title + m.text)) throw new Error(`bad text: ${m.id}`);
        blocked += m.choices.filter((x) => x.blocked).length; taps++; const key = `${m.stage} ${m.id}`; (ids[key] ??= {})[m.choices[c].label.slice(0, 34)] = (ids[key][m.choices[c].label.slice(0, 34)] ?? 0) + 1;
        G.choose(s, c); if (b.done) { fights++; n++; dead += b.lost.length; const w = (won[b.kind] ??= [0, 0]); if (b.won !== null) { w[b.won ? 0 : 1]++; tally(`starts at ${st0[0]}`, b.won); tally(`led by War ${st0[1] >= 4 ? "4+" : st0[1] <= 1 ? "0-1" : "2-3"}`, b.won); tally(`his heart ${st0[2] < 0 ? "against you" : st0[2] < 2 ? "unsure" : st0[2] < 6 ? "steady" : "devoted"}`, b.won); } }
      } else { bot.plan(s, r); if ((s.phase as string) === "plan" && !s.over && (s.decreeUsed || !s.flags.tried)) G.endSeason(s); }
    }
    if (!s.over) throw new Error(`no ending, seed ${i}`); per.push(n);
  }
  per.sort((a, b) => a - b); console.log(`\n${bot.name}: ${(fights / games).toFixed(1)} battles a game (middle half ${per[N >> 2]} to ${per[(3 * N) >> 2]}, most ${per[N - 1]}), ${(taps / fights).toFixed(1)} choices each, ${dead} men lost, won/lost ${JSON.stringify(won)}`);
  console.log("  " + Object.keys(who).sort().map((k) => `${k}: ${Math.round((100 * who[k][0]) / (who[k][0] + who[k][1]))}% of ${who[k][0] + who[k][1]}`).join("\n  "));
  if (process.argv[3]) for (const k of Object.keys(ids).sort()) console.log(`  ${k}: ${Object.entries(ids[k]).sort((a, b) => b[1] - a[1]).map(([a, n]) => `${n} ${a}`).join(" | ")}`);
}
