// The same battle, led by different men: node scripts/battle-odds.ts [games]. Shows how much the commander's skill and heart are worth. Reports only.
import { battleMove, fightBot, startBattle } from "../reign/core/battle.ts";
import * as G from "../reign/core/engine.ts";
const N = +(process.argv[2] ?? 400), hearts = { "hates you": -4, unsure: 1, loyal: 3, devoted: 5 }, rows: string[] = [];
for (const margin of [1, 0, -1, -2, -3]) for (const war of [1, 3, 5]) for (const careful of [true, false]) {
  const out: string[] = [];
  for (const [n, love] of Object.entries(hearts)) {
    let won = 0, games = 0;
    for (let i = 1; i <= N; i++) {
      const s = G.newGame(i, "tyrant", false), id = G.table(s).find((x) => G.skillIn(s, x, "war") === war) ?? G.table(s)[0]; if (G.skillIn(s, id, "war") !== war) continue;
      s.men[id].love = love; s.men[id].owes = 0 as any; s.men[id].oath = false; s.army = 7; s.silver = 6; const st = { rng: i * 31 + 7 }, b = startBattle(s, { kind: "town", who: id, town: ["leontini", "catana", "gela", "acragas"][i % 4], margin });
      s.scenes = [{ kind: "fight", fight: b } as any]; while (!b.done) battleMove(s, b, fightBot(s, () => G.rnd(st), careful)); games++; won += +!!b.won;
    }
    out.push(`${n} ${games ? Math.round((100 * won) / games) : "-"}%`);
  }
  rows.push(`numbers ${margin >= 0 ? "+" : ""}${margin}, War ${war}, ${careful ? "good choices  " : "random choices"}: ${out.join(", ")}`);
}
console.log(rows.join("\n"));
