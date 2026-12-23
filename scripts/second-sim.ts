// Plays the younger Dionysius many times. node scripts/second-sim.ts [games] [bot,bot] [level] [first]
import { BOTS, run } from "../reign/second/bots.ts";
import { leader } from "../reign/second/heir.ts";
import * as G from "../reign/core/engine.ts";
const games = Number(process.argv[2] ?? 40), only = process.argv[3] && process.argv[3] !== "all" ? process.argv[3].split(",") : null, mode = (process.argv[4] ?? "tyrant") as "tyrant", first = process.argv[5] === "first";
for (const bot of BOTS.filter((b) => !only || only.includes(b.id))) {
  const c: Record<string, number> = {}, add = (k: string, n = 1) => { c[k] = (c[k] ?? 0) + n; }; let crash = 0;
  for (let seed = 1; seed <= games; seed++) try {
    const s = run(seed, bot, mode, first, (x) => { if (x.landed && !x.flags.seenLand) { x.flags.seenLand = true; add("atland"); add("lstorm", x.storm); add("lwalls", x.walls); add("lships", x.ships); add("larmy", x.army); add("lsilver", x.silver); add("lpeople", x.people); } });
    if (!s.over) { add("STUCK"); continue; } add(s.over.won ? "WON" : "lost"); add(`how:${s.over.how}`); add("seasons", s.t); add("table", G.table(s).length); add("breaches", s.breaches); add(`foe:${leader(s)}`); if (s.over.how === "sword") add(s.t < 13 ? "early" : "late");
  } catch (err) { crash++; if (crash <= 2) console.log(bot.id, seed, (err as Error).stack?.split("\n").slice(0, 6).join("\n")); }
  const n = games - crash, avg = (k: string) => ((c[k] ?? 0) / n).toFixed(1), l = (k: string) => ((c[k] ?? 0) / (c.atland || 1)).toFixed(1);
  console.log(`${bot.name.padEnd(34)} won ${String(Math.round((100 * (c.WON ?? 0)) / n)).padStart(3)}% | knife ${c["how:sword"] ?? 0} (${c.early ?? 0} before) citadel ${c["how:breach"] ?? 0} sailed ${c["how:peace"] ?? 0} broke ${c["how:broke"] ?? 0}${c.STUCK ? ` STUCK ${c.STUCK}` : ""}${crash ? ` CRASH ${crash}` : ""} | seasons ${avg("seasons")} table ${avg("table")} breaches ${avg("breaches")} | landing: storm ${l("lstorm")} walls ${l("lwalls")} ships ${l("lships")} army ${l("larmy")} silver ${l("lsilver")} people ${l("lpeople")} | ${Object.keys(c).filter((k) => k.startsWith("foe:")).map((k) => `${k.slice(4)} ${c[k]}`).join(" ")}`);
}
