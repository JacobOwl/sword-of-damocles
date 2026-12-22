// Plays the empire act many times from first acts that were really won. node scripts/empire-sim.ts [games] [bot,bot]
import { BOTS, run, wonReign } from "../reign/empire/bots.ts";
import { emp, held } from "../reign/empire/core.ts";
import { stands } from "../reign/empire/end.ts";
const games = Number(process.argv[2] ?? 40), only = process.argv[3]?.split(","), starts: string[] = [];
for (let seed = 1; starts.length < games && seed < games * 20; seed++) { const s = wonReign(seed); if (s) starts.push(JSON.stringify(s)); }
console.log(`${starts.length} won first acts`);
for (const bot of BOTS.filter((b) => !only || only.includes(b.id))) {
  const c: Record<string, number> = {}, add = (k: string, n = 1) => { c[k] = (c[k] ?? 0) + n; }; let crash = 0;
  for (const j of starts) { try { const s = run(JSON.parse(j), bot), e = emp(s), o = e.over; if (!o) { add("STUCK"); continue; } add(o.won ? "WON" : "lost"); add(`how:${o.how}`); add("turns", e.turn); add("kings", s.story.filter((x) => / made himself king /.test(x.text)).length); add("found", e.past.filter((x) => !x.end.startsWith("made") && !x.end.startsWith("came")).length); add("far", stands(o.rows).far); add("city", +stands(o.rows).city); add("held", held(s).length); add("ally", Object.values(e.places).filter((p) => p.holder === "ally").length); add("silver", s.silver); add("dread", s.dread); add("people", s.people); add("name", e.name); add("score", o.score); add("carthWars", e.carth.wars); } catch (err) { crash++; if (crash <= 2) console.log(bot.id, (err as Error).stack?.split("\n").slice(0, 5).join("\n")); } }
  const n = starts.length - crash, avg = (k: string) => ((c[k] ?? 0) / n).toFixed(1);
  console.log(`${bot.name.padEnd(42)} won ${String(Math.round((100 * (c.WON ?? 0)) / n)).padStart(3)}%  sword ${c["how:sword"] ?? 0} carthage ${c["how:carthage"] ?? 0} bed ${c["how:legacy"] ?? 0}${c.STUCK ? ` STUCK ${c.STUCK}` : ""}${crash ? ` CRASH ${crash}` : ""} | turns ${avg("turns")} kings ${avg("kings")} stopped ${avg("found")} | stand ${avg("far")} city ${avg("city")} (held ${avg("held")} friends ${avg("ally")}) | silver ${avg("silver")} dread ${avg("dread")} people ${avg("people")} name ${avg("name")} wars ${avg("carthWars")}`);
}
