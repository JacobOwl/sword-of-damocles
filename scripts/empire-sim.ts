// Plays the second act many times from first acts that were really won. node scripts/empire-sim.ts [games] [bot,bot]
import { BOTS, run, wonReign } from "../reign/empire/bots.ts";
import { counted, held, realm, abroad } from "../reign/empire/realm.ts";
const games = Number(process.argv[2] ?? 40), only = process.argv[3]?.split(","), starts: string[] = [];
for (let seed = 1; starts.length < games && seed < games * 20; seed++) { const s = wonReign(seed); if (s) starts.push(JSON.stringify(s)); }
console.log(`${starts.length} won first acts`);
for (const bot of BOTS.filter((b) => !only || only.includes(b.id))) {
  const c: Record<string, number> = {}, ends: Record<string, number> = {}, add = (k: string, n = 1) => { c[k] = (c[k] ?? 0) + n; }; let crash = 0;
  for (const j of starts) try {
    const s = run(JSON.parse(j), bot); if (!s.over) { add("STUCK"); continue; } add(s.over.won ? "WON" : "lost"); add(`how:${s.over.how}`); add("seasons", s.t - realm(s).from); add("towns", counted(s).length); add("held", held(s).length); add("out", abroad(s).length); add("silver", s.silver); add("army", s.army); add("storm", s.storm); add("letters", realm(s).letters.length);
    for (const p of realm(s).past) ends[p.end.replace(/ to \w+$/, "")] = (ends[p.end.replace(/ to \w+$/, "")] ?? 0) + 1;
  } catch (err) { crash++; if (crash <= 2) console.log(bot.id, (err as Error).stack?.split("\n").slice(0, 6).join("\n")); }
  const n = starts.length - crash, avg = (k: string) => ((c[k] ?? 0) / n).toFixed(1);
  console.log(`${bot.name.padEnd(40)} won ${String(Math.round((100 * (c.WON ?? 0)) / n)).padStart(3)}% | sword ${c["how:sword"] ?? 0} city ${c["how:breach"] ?? 0} peace ${c["how:peace"] ?? 0} master ${c["how:master"] ?? 0}${c.STUCK ? ` STUCK ${c.STUCK}` : ""}${crash ? ` CRASH ${crash}` : ""} | seasons ${avg("seasons")} towns ${avg("towns")} held ${avg("held")} out ${avg("out")} silver ${avg("silver")} army ${avg("army")} storm ${avg("storm")}\n    ${Object.entries(ends).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / n).toFixed(1)}`).join(", ")}`);
}
