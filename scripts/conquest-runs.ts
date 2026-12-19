// The conquest switches (thread 54, docs/council/2026-12-18-conquest.md): bot games counted, never tuned.
//   npm run conquest-runs -- [--seeds 100] [--preset conquestTest] [--bots careful,tyrant,dionysius]
import { runBotGame } from "../src/core/season.ts";
import { presetOpts } from "../src/core/presets.ts";
import { brokenState } from "./sim-check.ts";
const argv = process.argv;
const arg = (k: string, d: string) => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : d; };
const N = Number(arg("--seeds", "100"));
const preset = arg("--preset", "conquestTest");
const bots = arg("--bots", "careful,tyrant,patron").split(",");
const base = presetOpts(preset);
const KEYS = [
  "citiesTaken", "fate_spare", "fate_bring", "fate_bringRaze", "fate_sell", "fate_sellRaze", "fate_ransom", "fate_give", "fate_mercs", "brokenFaith", "razed",
  "settle_citizens", "settle_lots", "walkouts", "slavesFreed", "slavesReturned", "mercColonies", "refounded", "islandTurned", "theodorusSpoke",
  "termsTaken", "termsRefused", "hungry_share", "citySeized", "seize_ride", "seize_bargain", "seize_wait", "rebels_kill", "rebels_banish", "rebels_pardon",
];
for (const bot of bots) {
  const t: Record<string, number> = {};
  let crashes = 0, broken = 0, fell = 0, games = 0;
  const firstBroken: string[] = [];
  for (let seed = 1; seed <= N; seed++) {
    try {
      const s = runBotGame(seed, { bot, tuning: base.tuning, scenario: base.scenario, switches: base.switches, preset: base.preset });
      games++;
      for (const k of KEYS) t[k] = (t[k] ?? 0) + (s.counters[k] ?? 0);
      if (s.over?.reason === "fallen") fell++;
      const b = brokenState(s).join("; ");
      if (b) { broken++; if (firstBroken.length < 3) firstBroken.push(`seed ${seed}: ${b}`); }
    } catch (e) { crashes++; if (crashes < 4) console.error(`${bot} seed ${seed}:`, (e as Error).stack?.split("\n").slice(0, 5).join("\n")); }
  }
  console.log(`\n${bot} on ${preset}: ${games} games, crashes ${crashes}, broken states ${broken}, Syracuse fell or you fell in ${fell}`);
  for (const b of firstBroken) console.log(`  broken: ${b}`);
  console.log("  " + KEYS.filter((k) => t[k]).map((k) => `${k} ${t[k]}`).join(", "));
}
