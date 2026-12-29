// Plays the reign game with scripted players: node scripts/reign-sim.ts [games] [mode]
import { BOTS, play } from "../reign/core/bots.ts";
const N = +(process.argv[2] ?? 300), mode = process.argv[3] ?? "tyrant";
for (const b of BOTS) {
  const how: Record<string, number> = {}; let won = 0, len = 0, kills = 0, plots = 0, towns = 0, sword: number[] = [], w = [0, 0, 0], n12 = 0, dread = 0, breaches = 0, storm = 0;
  for (let i = 1; i <= N; i++) {
    const s = play(i, b, mode); if (!s.over) throw new Error(`no ending: ${b.id} seed ${i} t${s.t} ${s.phase}`);
    how[s.over.how] = (how[s.over.how] ?? 0) + 1; won += +s.over.won; len += s.t; kills += s.flags.kills ?? 0; plots += s.story.filter((x) => x.k === "plotBegan" || x.text.startsWith("A plot began")).length; towns += s.story.filter((x) => / took (L|C|A|M|G|P)/.test(x.text)).length;
    if (s.over.how === "sword") sword.push(s.t); if (s.landed) { n12++; w[0] += s.walls; w[1] += s.ships; w[2] += s.army; storm += s.storm; } dread += s.dread; breaches += s.breaches;
  }
  console.log(`${b.name.padEnd(28)} wins ${((100 * won) / N).toFixed(0)}%  ${JSON.stringify(how)}  seasons ${(len / N).toFixed(1)}  plots ${(plots / N).toFixed(1)} kills ${(kills / N).toFixed(1)} towns ${(towns / N).toFixed(1)}  reached siege ${((100 * n12) / N).toFixed(0)}%  end walls/ships/army ${w.map((x) => (x / Math.max(1, n12)).toFixed(0)).join("/")} storm ${(storm / Math.max(1, n12)).toFixed(0)} dread ${(dread / N).toFixed(1)} breaches ${(breaches / N).toFixed(1)}`);
}
