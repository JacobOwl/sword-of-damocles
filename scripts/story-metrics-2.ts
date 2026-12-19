// Story metrics, round two: did Test 5's new war features make games more worth retelling, switch by switch?
// Plays the Second island test, Test 5, Test 5 with each of its eleven new switches turned off one at a time, and
// Test 5 with all eleven off, with the playtest bot's three players, and reads each game's log for story beats: round
// one's eight kinds (scripts/story-metrics.ts) and six war beats. It also counts the words a player reads and the
// choices put to the player each season. Report only: it changes no rule and no data, and no file of round one.
//   node scripts/story-metrics-2.ts                              the full run: 150 games per arm and player, 20 seasons
//   node scripts/story-metrics-2.ts --games 20                   a quicker run (games per arm and player)
//   node scripts/story-metrics-2.ts --one test5:careful:17       one game: its beats season by season, words and choices
//   node scripts/story-metrics-2.ts --one test5:careful:17 --log ... then every line the player saw, season by season
//   node scripts/story-metrics-2.ts --one off-fleets:patron:3    the same game rules with one switch off (arm ids below)
//   node scripts/story-metrics-2.ts --json recs.json             ... and save every game's record
//   node scripts/story-metrics-2.ts --from recs.json             rewrite the files from saved records, without playing
// Writes results.md, games.md, three charts and one beat sheet for each of the six games picked for retelling (sheets/)
// to --out (default docs/playtests/2026-12-19-story-metrics-2). Every file depends only on the code, the data and the
// options, so a rerun writes the same files. Times go to the console only.
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  startGame, endSeason, replay, logDigest, openEvents, newGame, seasonName, officeName, OFFICES, PLAYER, MOODS,
  presetOpts, SWITCHES, allScenes, storyBook,
} from "../src/core/index.ts";
import type { GameState, LogEntry, GameOpts, Scene } from "../src/core/index.ts";
import { botRandom } from "../src/core/bots.ts";
import { PLAYERS, setupById } from "./playtest.ts";
import { KINDS as ROUND_ONE_KINDS, PLAYER_IDS, PLAYER_NAMES, seen } from "./story-metrics.ts";
import { brokenState } from "./sim-check.ts";

// ---------- The arms ----------
export const SEASONS = 20; // Test 5 is twenty seasons long (autumn 400 BC to the end of the decade); every arm plays twenty
const T5 = presetOpts("test5");
// The eleven switches Test 5 added: every switch whose name says "(test 5", in the order of data/switches.json.
export const ELEVEN = SWITCHES.filter((w) => /\(test 5/.test(w.name)).map((w) => w.id);
if (ELEVEN.length !== 11 || ELEVEN.some((x) => !T5.switches!.includes(x))) throw new Error(`expected Test 5's eleven switches, found ${ELEVEN.join(", ")}`);
const switchName = (id: string) => SWITCHES.find((w) => w.id === id)!.name.replace(/\s*\((test 5|war and geopolitics focus|war council)[^)]*\)/, "");
export interface Arm { id: string; name: string; tuning: string; opts: GameOpts; off?: string }
const second = setupById("second");
export const ARMS: Arm[] = [
  { id: "second", name: "Second island test", tuning: second.tuning, opts: second.opts },
  { id: "test5", name: "Test 5", tuning: T5.tuning, opts: { scenario: T5.scenario, switches: T5.switches, preset: T5.preset } },
  ...ELEVEN.map((w) => ({ id: `off-${w}`, name: `Test 5 without "${switchName(w)}"`, off: w, tuning: T5.tuning, opts: { scenario: T5.scenario, switches: T5.switches!.filter((x) => x !== w), preset: T5.preset } })),
  { id: "none", name: "Test 5 with all eleven off", tuning: T5.tuning, opts: { scenario: T5.scenario, switches: T5.switches!.filter((x) => !ELEVEN.includes(x)), preset: T5.preset } },
];
export const armById = (id: string) => ARMS.find((a) => a.id === id);
const playerIndex = (id: string) => [...id].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7); // as in playtest.ts

// ---------- One game ----------
// Played exactly as round one and the playtest bot play a season (answer, act, answer what came up during the turn,
// end the season), for twenty seasons from the arm's first season. Scenes and matters are kept as they come up, since
// the game keeps only the last few scenes.
export interface Played { s: GameState; s0: number; scenes: Map<string, Scene>; matters: Map<string, { season: number; choices: number; words: number }> }
export function play(arm: Arm, playerId: string, seed: number): Played {
  const pl = PLAYERS.find((p) => p.id === playerId)!;
  const r = botRandom((seed * 1000003) ^ playerIndex(playerId));
  const s = startGame(seed, arm.tuning, arm.opts);
  const s0 = s.season, end = s0 + SEASONS;
  const scenes = new Map<string, Scene>(), matters: Played["matters"] = new Map();
  const grab = () => {
    for (const sc of allScenes(s)) scenes.set(sc.id, sc);
    for (const ev of openEvents(s)) if (!matters.has(ev.inst.uid)) matters.set(ev.inst.uid, { season: s.season, choices: ev.choices.length, words: words(ev.choices.map((c) => c.label).join(" ")) });
  };
  let guard = 0;
  while (!s.over && s.season < end && guard++ < SEASONS + 40) {
    if (s.step !== "player") break;
    grab();
    const atStart = new Set(openEvents(s).map((ev) => ev.inst.uid));
    pl.answer(s, r, undefined);
    pl.act(s, r);
    grab();
    const fresh = s.over ? [] : openEvents(s).filter((ev) => !atStart.has(ev.inst.uid));
    if (fresh.length) pl.answer(s, r, new Set(fresh.map((ev) => ev.inst.uid)));
    if (!s.over) endSeason(s);
    grab();
  }
  return { s, s0, scenes, matters };
}
const words = (x: string) => (x.match(/[A-Za-z0-9][A-Za-z0-9'’,.-]*/g) ?? []).length;

// ---------- The beats ----------
// Round one's eight kinds, read as round one reads them (copied from scripts/story-metrics.ts, readBeats, with the
// first season and the last taken from the arm, so a game that opens in season 21 is read from there), and six war beats.
export const WAR_KINDS = [
  { id: "battle", name: "A battle turned by the ground or a call", reads: "A \"Battle at X.\" line whose result the ground or the battle's turning point decided: take away the ground's bonuses (\"horse on the open plain\", \"knows the broken hills\", \"caught half across the river\", \"you took the higher ground first\") and the turning point's (\"a wing gives way\", \"the charge reined in\", \"a headlong charge\", \"you fight in the front rank\", \"a reserve held back\", \"caught while trying to slip away\"), and the winner would have lost or drawn. Once per battle." },
  { id: "contingent", name: "A contingent that broke or went home", reads: "\"Catana's levy go home to Catana.\" (unpaid and far from home), \"The horsemen leave your army and go home.\" or \"... leave Carthage's army.\" (they turned in a battle), and \"the citizens' levy turns against you\" (or \"... joins them\") on a battle line. Once per contingent per season." },
  { id: "fleet", name: "A fleet lost or a blockade that bit", reads: "A sea battle lost by either side (\"A defeat at sea\", \"A rout at sea\", \"A victory at sea\", \"A great victory at sea\"), \"Magon's fleet sails into the Great Harbour of Syracuse, burns ships ...\", \"Carthage's ships fall on your fleet on the beach of Libya ...\", \"... falls on the transports at sea\", and a port town that \"has eaten its last grain and gives in\" while the last order your fleet was given was to blockade. Once per line." },
  { id: "comeback", name: "Carthage coming back after a defeat", reads: "Carthage loses (\"Your army wins the battle at X\", \"Himilcon's army is destroyed\", \"... sails home\", \"the Carthaginians slip away\", \"... is recalled from Sicily\", or a peace is made) and then, in a later season, lands again: \"Himilcon lands at Panormus with about 50,000 men.\" Once per landing." },
  { id: "abroad", name: "A friend abroad who helped or let you down", reads: "Help that came (\"Pharacidas the Spartan sails into the Great Harbour\", \"Corinth's ships arrive\", \"A band of Lacedaemonian mercenaries lands\", \"... bringing thirty warships from your allies\", the Spartan who \"rises and speaks for you. The vote fails\", \"Locri's assembly agrees\") or let you down (\"... sail home: Sparta is no longer your friend\", \"Locri's assembly refuses your offer\", \"Rhegium's assembly votes not to accept\"). Once per line." },
  { id: "libya", name: "A crossing to Libya", reads: "\"... carries your army from Syracuse to the Quarries\" or \"Telling no one where, you put the army on the ships and sail south.\" Once per crossing." },
] as const;
export const KINDS = [...ROUND_ONE_KINDS.map((k) => ({ ...k, war: false })), ...WAR_KINDS.map((k) => ({ ...k, war: true }))];
export type Kind = (typeof KINDS)[number]["id"];
export interface Beat { season: number; kind: Kind; text: string; who?: string[]; from?: number } // seasons counted from the arm's first (0 = its first season)
const FACTIONS = ["citizens", "rich", "guard", "family"] as const;
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const lc = (x: string) => x.toLowerCase();
const capital = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const num = (x: string) => Number(x.replace(/,/g, ""));
const and = (xs: string[]) => (xs.length < 2 ? xs[0] ?? "" : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
function namesOf(s: GameState) {
  const byName = new Map<string, string>();
  for (const p of Object.values(s.people)) if (p.id !== PLAYER) byName.set(lc(p.name), p.id);
  for (const p of Object.values(s.island?.carthage.people ?? {})) byName.set(lc(p.name), `carthage:${p.id}`);
  const nameOf = (id: string) => (id.startsWith("carthage:") ? s.island!.carthage.people[id.slice(9)].name : s.people[id]?.name ?? id);
  const idOf = (x: string) => byName.get(lc(x.trim()));
  const listed = (x: string) => x.split(/, | and /).map(idOf).filter((v): v is string => !!v);
  return { idOf, nameOf, listed };
}

// Round one's reading, copied: the beats in absolute seasons, as there.
function roundOneBeats(s: GameState, start: GameState, s0: number, end: number) {
  const { idOf, nameOf, listed } = namesOf(s);
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push({ ...b, text: capital(b.text) });
  const lines = seen(s).filter((e) => e.season >= s0 && e.season < end);
  const sn = (n: number) => seasonName(n);
  const youKin = new Set(s.people[PLAYER]?.kin ?? []);
  const isKin = (id: string) => youKin.has(id) || s.people[id]?.faction === "family";
  const lvl: Record<string, Record<string, number>> = {};
  const top = (id: string) => Math.max(0, ...Object.values(lvl[id] ?? {}));
  const climb = (e: LogEntry, name: string, sys: string, to: number) => {
    const id = idOf(name); if (!id) return;
    const before = top(id);
    (lvl[id] ??= {})[sys] = Math.max(lvl[id][sys] ?? 0, to);
    if (top(id) > before && e.season > s0) add({ season: e.season, kind: "climb", text: `${nameOf(id)} becomes ${top(id) === 2 ? (sys === "enemy" ? "your Nemesis" : "a pretender") : "a rival"}`, who: [id] });
  };
  const fall = (name: string, sys: string, to: number) => { const id = idOf(name); if (id && lvl[id]?.[sys] !== undefined) lvl[id][sys] = Math.min(lvl[id][sys], to); };
  const seatNames = new Map<string, string>(OFFICES.map((o) => [lc(officeName(o)), o]));
  const holder: Record<string, string> = Object.fromEntries(OFFICES.map((o) => [o, start.offices[o] ?? ""]));
  holder.captain = start.people.aristotle ? "aristotle" : "";
  const lost: Record<string, number> = {};
  let regained = null as { season: number; seats: string[] } | null;
  const flushRegained = () => { if (regained) { add({ season: regained.season, kind: "seat", text: `You win back ${and(regained.seats.map((x) => (x === "captain" ? "the guard's command" : officeName(x))))}`, from: Math.min(...regained.seats.map((x) => lost[`was:${x}`] ?? regained!.season)) }); regained = null; } };
  let exileSeason = -99, homeSeason = -99;
  const seatTo = (e: LogEntry, seat: string, who: string) => {
    const was = holder[seat];
    holder[seat] = who;
    if (e.season === exileSeason || e.season === homeSeason) { delete lost[seat]; return; }
    if (was === PLAYER && who !== PLAYER) lost[seat] = e.season;
    else if (who === PLAYER && was !== PLAYER && lost[seat] !== undefined && lost[seat] < e.season) {
      if (regained && regained.season !== e.season) flushRegained();
      lost[`was:${seat}`] = lost[seat];
      (regained ??= { season: e.season, seats: [] }).seats.push(seat);
      delete lost[seat];
    }
  };
  const best: Record<string, number> = {};
  for (const p of Object.values(start.people)) best[p.id] = p.opinion;
  const revealed = new Set<string>();
  const reveal = (e: LogEntry, ids: string[]) => {
    for (const id of ids) {
      if (id.startsWith("carthage:") || revealed.has(id)) continue;
      revealed.add(id);
      const kin = isKin(id), friend = (best[id] ?? -9) >= 2;
      if (kin || friend) add({ season: e.season, kind: "turncoat", text: `${nameOf(id)}, ${kin ? "your kin" : "once your friend"}, is in a plot against you`, who: [id] });
    }
  };
  let firstWarned = -1;
  const foodWarn: Record<string, number> = {}, grainWarn: Record<string, number> = {};
  let starvingCounted = -99;
  const series: Record<string, { low: number; peak: number; peakAt: number }> = {};
  const halved = (pk: number, v: number) => v <= pk / 2;
  const point = (e: LogEntry, key: string, v: number, minRise: number, minPeak: number, label: (lo: number, pk: number, v: number) => string, fell = halved) => {
    const x = (series[key] ??= { low: v, peak: v, peakAt: e.season });
    if (v > x.peak) { x.peak = v; x.peakAt = e.season; }
    if (x.peak - x.low >= minRise && x.peak >= minPeak && fell(x.peak, v)) {
      add({ season: e.season, kind: "reversal", text: label(x.low, x.peak, v), from: x.peakAt });
      series[key] = { low: v, peak: v, peakAt: e.season };
    } else if (v < x.low) series[key] = { low: v, peak: v, peakAt: e.season };
  };
  const moodKey: Record<string, (typeof FACTIONS)[number]> = Object.fromEntries(FACTIONS.map((f) => [lc(s.factions[f].short), f]));
  for (const f of FACTIONS) series[`mood:${f}`] = { low: start.factions[f].mood, peak: start.factions[f].mood, peakAt: s0 };
  series.silver = { low: start.silver, peak: start.silver, peakAt: s0 };
  series.guard = { low: start.guard.strength, peak: start.guard.strength, peakAt: s0 };
  const moodRe = new RegExp(`^The (${FACTIONS.map((f) => esc(lc(s.factions[f].short).replace(/^the /, ""))).join("|")}) (warm|sour) to (${MOODS.join("|")})\\.`);
  const dead = new Set<string>();
  const died = (e: LogEntry, id: string | undefined, how: string) => { if (!id || dead.has(id)) return; dead.add(id); add({ season: e.season, kind: "death", text: `${nameOf(id)} ${how}`, who: [id] }); };
  let warStart = -1, exileStart = -1, relapses = 0;
  let m: RegExpMatchArray | null;
  for (const e of lines) {
    const t = e.text;
    if (regained && regained.season !== e.season) flushRegained();
    if ((m = t.match(/^(.+?) no longer hides it: (?:he|she) wants your place/))) climb(e, m[1], "ladder", 1);
    else if ((m = t.match(/^(.+?) is a rival in the city now\./))) climb(e, m[1], "ladder", 1);
    else if ((m = t.match(/^Two factions now speak of (.+?) as the (?:man|woman) who should rule Syracuse/))) climb(e, m[1], "ladder", 2);
    else if ((m = t.match(/^(.+?) is a pretender in the city now\./))) climb(e, m[1], "ladder", 2);
    else if ((m = t.match(/^(.+?) is no longer a pretender\./))) fall(m[1], "ladder", 1);
    else if ((m = t.match(/^(.+?) is no longer a rival\./))) fall(m[1], "ladder", 0);
    else if ((m = t.match(/^(.+?) becomes a political rival \(/))) climb(e, m[1], "political", 1);
    else if ((m = t.match(/^The family names (.+?) your heir\. .* becomes a political rival/))) climb(e, m[1], "political", 1);
    else if ((m = t.match(/^(.+?) is now a Pretender, and works in the open/)) || (m = t.match(/^(.+?) rises to Pretender\./))) climb(e, m[1], "political", 2);
    else if ((m = t.match(/^(.+?) is no longer a political rival\./))) fall(m[1], "political", 0);
    else if ((m = t.match(/^(.+?) becomes your rival \(/)) || (m = t.match(/^(.+?) is your rival again/))) climb(e, m[1], "enemy", 1);
    else if ((m = t.match(/^(.+?) is now your Nemesis/)) || (m = t.match(/^(.+?) rises to rank \d+, Nemesis/))) climb(e, m[1], "enemy", 2);
    else if ((m = t.match(/^(.+?) is no longer your rival\./))) fall(m[1], "enemy", 0);
    if ((m = t.match(/^You hold (the [a-z ]+)\.$/)) && seatNames.has(m[1])) seatTo(e, seatNames.get(m[1])!, PLAYER);
    else if ((m = t.match(/^(.+?) holds (the [a-z ]+)\.$/)) && seatNames.has(m[2])) seatTo(e, seatNames.get(m[2])!, idOf(m[1]) ?? m[1]);
    else if ((m = t.match(/^(The [a-z ]+) stands empty\.$/)) && seatNames.has(lc(m[1]))) seatTo(e, seatNames.get(lc(m[1]))!, "");
    else if (t === "You command the guard.") seatTo(e, "captain", PLAYER);
    else if ((m = t.match(/^(.+?) commands the guard\.$/))) seatTo(e, "captain", idOf(m[1]) ?? m[1]);
    else if (t === "The guard has no captain.") seatTo(e, "captain", "");
    if ((m = t.match(/^(.+?)'s? opinion of you (?:rises|falls) to ([+-]?\d+)\./))) { const id = idOf(m[1]); if (id) best[id] = Math.max(best[id] ?? -9, Number(m[2])); }
    if ((m = t.match(/^(.+?) is in a plot against you, led by (.+?)\./))) reveal(e, [idOf(m[1]), idOf(m[2])].filter((x): x is string => !!x));
    else if ((m = t.match(/^(.+?) is in a plot against you, and leads it/))) reveal(e, [idOf(m[1])].filter((x): x is string => !!x));
    else if ((m = t.match(/^You learn that (.+?) leads a plot against you/))) reveal(e, [idOf(m[1])].filter((x): x is string => !!x));
    else if ((m = t.match(/^You learn that (.+?) is sworn into (.+?)'?s? plot against you/))) reveal(e, [idOf(m[1]), idOf(m[2])].filter((x): x is string => !!x));
    else if ((m = t.match(/^(.+?) joins (.+?)'s? plot\b/))) reveal(e, [idOf(m[1]), idOf(m[2])].filter((x): x is string => !!x));
    if ((m = t.match(/The names now spoken: (.+?)\.$/))) reveal(e, listed(m[1]));
    if ((m = t.match(/every plotter is named: (.+?)\.$/i))) reveal(e, listed(m[1]));
    if ((m = t.match(/You are killed by men you trusted\. (.+?) led them\./))) reveal(e, [idOf(m[1])].filter((x): x is string => !!x));
    if (e.kind === "warning" && /^(Whispers|Rumors|Named): /.test(t) && firstWarned < 0) firstWarned = e.season;
    if ((t.startsWith("The plot strikes.") || t.startsWith("The hunters strike")) && firstWarned >= 0 && firstWarned < e.season) {
      add({ season: e.season, kind: "warning", text: `A blow warned of since ${sn(firstWarned)} falls`, from: firstWarned });
      firstWarned = -1;
    }
    if ((m = t.match(/^(.+?) eats the last of its food\./))) foodWarn[m[1]] = e.season;
    if ((m = t.match(/^(.+?) has run out of food\./)) && foodWarn[m[1]] !== undefined && e.season - foodWarn[m[1]] <= 2 && e.season > foodWarn[m[1]]) {
      add({ season: e.season, kind: "warning", text: `${m[1]}, warned it was eating the last of its food, runs out`, from: foodWarn[m[1]] }); delete foodWarn[m[1]];
    }
    if ((m = t.match(/^(.+?) has \d+ months of grain left under siege\./))) grainWarn[m[1]] = grainWarn[m[1]] ?? e.season;
    if ((m = t.match(/^(.+?) has eaten its last grain and gives in\./)) || (t.startsWith("Syracuse is starving.") && (m = ["", "Syracuse"]))) {
      const w = grainWarn[m[1]];
      if (w !== undefined && e.season - w <= 3 && e.season > w && !(m[1] === "Syracuse" && starvingCounted >= w)) {
        add({ season: e.season, kind: "warning", text: `${m[1]}, warned its grain was nearly gone, starves`, from: w });
        if (m[1] === "Syracuse") starvingCounted = e.season; else delete grainWarn[m[1]];
      }
    }
    if ((m = t.match(/^Silver ([+-]\d+) \(now (-?\d+)\)\./))) point(e, "silver", Number(m[2]), 5, 10, (lo, pk, v) => `Your silver climbs from ${lo} to ${pk}, then falls to ${v}`);
    if ((m = t.match(/^Guard strength ([+-]\d+) \(now (\d+)\)\./))) point(e, "guard", Number(m[2]), 2, 4, (lo, pk, v) => `Your guard grows from ${lo} to ${pk}, then falls to ${v}`);
    if ((m = t.match(/^You muster the army at .*?: about ([\d,]+) men/))) series.army = { low: 0, peak: num(m[1]), peakAt: e.season };
    if ((m = t.match(/^Your army (?:loses|gains) about [\d,]+ men(?: of the levy)? \(now about ([\d,]+) men\)\./)) && series.army) point(e, "army", num(m[1]), 1, 1, (_lo, pk, v) => `Your army of about ${pk.toLocaleString("en-US")} men is cut to about ${v.toLocaleString("en-US")}`);
    if (t.startsWith("Your army is destroyed.") && series.army) { point(e, "army", 0, 1, 1, (_lo, pk) => `Your army of about ${pk.toLocaleString("en-US")} men is destroyed`); delete series.army; }
    if (/^Your army (breaks up|comes home and disbands)/.test(t)) delete series.army;
    if ((m = t.match(moodRe))) {
      const f = moodKey[`the ${m[1]}`], v = MOODS.indexOf(m[3] as (typeof MOODS)[number]);
      if (v === 0 && m[2] === "sour") relapses++;
      point(e, `mood:${f}`, v, 2, 3, (lo, pk, x) => `${capital(s.factions[f].short)} warm from ${MOODS[lo]} to ${MOODS[pk]}, then sour to ${MOODS[x]}`, (pk, x) => pk - x >= 2);
    }
    if ((m = t.match(/^(.+?) is dead\.$/)) && e.actor !== "world") died(e, idOf(m[1]), `dies (${e.why ?? "no reason given"})`);
    if (t.startsWith("Himilcon goes about the temples of Carthage")) died(e, idOf("Himilcon"), "starves himself to death in Carthage");
    if ((m = t.match(/^(.+?) falls in the battle\./))) died(e, idOf(m[1]), "falls in battle");
    if (s.over?.reason === "killed" && t === s.over.text && !dead.has(PLAYER)) { dead.add(PLAYER); add({ season: e.season, kind: "death", text: `You are killed: ${t.replace(/\.$/, "")}`, who: [PLAYER] }); }
    if (/^(Carthage declares war on Syracuse|Syracuse is at war with Carthage|You declare war on Carthage)\./.test(t) && warStart < 0) warStart = e.season;
    if (t.startsWith("Peace is made between Syracuse and Carthage.") && warStart >= 0) { add({ season: e.season, kind: "war", text: `A war with Carthage, ${sn(warStart)} to ${sn(e.season)}`, from: warStart }); warStart = -1; }
    if (t.startsWith("You are not finished. You flee to")) {
      exileStart = e.season; exileSeason = e.season;
      for (const k of Object.keys(lost)) delete lost[k];
    }
    if (t.startsWith("You come home.") && exileStart >= 0) { homeSeason = e.season; add({ season: e.season, kind: "exile", text: `Exiled in ${sn(exileStart)}, home in ${sn(e.season)}`, from: exileStart }); exileStart = -1; }
  }
  flushRegained();
  return { beats, relapses, unfinishedWar: warStart >= 0, exiledAtEnd: exileStart >= 0 };
}

// The war beats, in absolute seasons.
const TURN_MODS = /^(horse on |knows the |caught half across the river|you took the higher ground first|a wing gives way|the charge reined in|a headlong charge|you fight in the front rank|a reserve held back|caught while trying to slip away)/;
interface Side { name: string; total: number; mods: { v: number; label: string }[] }
// "Battle at X. A's army rolled 4 +5 its strength +1 ... = 11; your army rolled 2 +6 its strength -2 a wing gives way = 6."
export function parseBattle(t: string): { at: string; a: Side; b: Side } | undefined {
  const m = t.match(/^Battle at (.+?)\. (.+)\.$/);
  if (!m) return undefined;
  const sides = m[2].split("; ").map((x): Side | undefined => {
    const y = x.match(/^(.+?) rolled (\d+)(.*?) = (-?\d+)$/);
    if (!y) return undefined;
    const mods = [...y[3].matchAll(/ ([+-]\d+) (.+?)(?= [+-]\d+ |$)/g)].map((z) => ({ v: Number(z[1]), label: z[2] }));
    return { name: y[1], total: Number(y[4]), mods };
  });
  if (sides.length !== 2 || !sides[0] || !sides[1]) return undefined;
  return { at: m[1], a: sides[0], b: sides[1] };
}
function warBeats(s: GameState, s0: number, end: number) {
  const beats: Beat[] = [];
  const lines = seen(s).filter((e) => e.season >= s0 && e.season < end);
  const sn = (n: number) => seasonName(n);
  const once = new Set<string>();
  const add = (key: string, b: Beat) => { if (once.has(key)) return; once.add(key); beats.push({ ...b, text: capital(b.text) }); };
  let lastFleetOrder = "", beaten = -1, beatenHow = "";
  const loss = (season: number, how: string) => { if (beaten < 0) { beaten = season; beatenHow = how; } };
  let m: RegExpMatchArray | null;
  for (const e of lines) {
    const t = e.text;
    // --- a battle turned by the ground or a call
    const bt = parseBattle(t);
    if (bt) {
      const turned = (x: Side) => x.mods.filter((q) => TURN_MODS.test(q.label));
      const without = (x: Side) => x.total - turned(x).reduce((a, q) => a + q.v, 0);
      const d = Math.sign(bt.a.total - bt.b.total), d0 = Math.sign(without(bt.a) - without(bt.b));
      if (d !== d0) {
        const labels = [...turned(bt.a), ...turned(bt.b)].map((q) => q.label);
        const ground = labels.some((x) => /^(horse on |knows the |caught half across|you took the higher ground)/.test(x));
        add(`battle:${e.season}:${bt.at}`, { season: e.season, kind: "battle", text: `The battle at ${bt.at} turns on ${ground ? "the ground" : "a call in the battle"} (${and(labels)})` });
      }
      for (const x of [bt.a, bt.b]) for (const q of x.mods) if ((m = q.label.match(/^(.+?) (turns against you|joins them)$/))) add(`cont:${e.season}:${m[1]}`, { season: e.season, kind: "contingent", text: `${m[1]} ${m[2] === "joins them" ? "change sides in the battle at" : "turn against you in the battle at"} ${bt.at}` });
    }
    if ((m = t.match(/^(.+?) wins the battle at (.+?)\./)) && /^your army/i.test(m[1])) loss(e.season, `beaten at ${m[2]}`);
    // --- a contingent that broke or went home
    if ((m = t.match(/^(.+?) leave (your army|Carthage's army)(?: and go home)?\.$/))) add(`cont:${e.season}:${m[1]}`, { season: e.season, kind: "contingent", text: `${m[1]} leave ${m[2] === "your army" ? "your army and go home" : "Carthage's army"} after turning in the battle` });
    if ((m = t.match(/^([A-Z][^.]*?) go home to ([A-Z][a-z]+)\.$/))) add(`cont:${e.season}:${m[1]}`, { season: e.season, kind: "contingent", text: `${m[1]} go home to ${m[2]}, unpaid and far from home` });
    // --- a fleet lost or a blockade that bit
    if ((m = t.match(/orders the fleet: ([a-z ]+)\.$/))) lastFleetOrder = m[1];
    if ((m = t.match(/^(The battle at the crossing|The battle in the lane|The battle off Syracuse|The fleet strikes the beach): rolled .*\. (A defeat at sea|A rout at sea|A victory at sea|A great victory at sea)\.$/)))
      add(`fleet:${e.season}:${m[1]}`, { season: e.season, kind: "fleet", text: `${m[1].replace(/^The fleet strikes the beach$/, "The strike at the beach")}: ${lc(m[2])}, and ${/victory/.test(m[2]) ? "Carthage loses ships" : "your fleet loses ships"}` });
    if ((m = t.match(/^(.+?) sails into the Great Harbour of Syracuse, burns ships/))) add(`fleet:${e.season}:raid`, { season: e.season, kind: "fleet", text: `${m[1]} raids the Great Harbour of Syracuse` });
    if (t.startsWith("Carthage's ships fall on your fleet on the beach of Libya")) add(`fleet:${e.season}:beach`, { season: e.season, kind: "fleet", text: "Carthage's ships burn a squadron on the beach of Libya" });
    if ((m = t.match(/^(.+?) falls on the transports at sea/))) add(`fleet:${e.season}:transports`, { season: e.season, kind: "fleet", text: `${m[1]} falls on Carthage's transports at sea` });
    if ((m = t.match(/^(.+?) has eaten its last grain and gives in\./)) && lastFleetOrder === "blockade") add(`fleet:${e.season}:blockade:${m[1]}`, { season: e.season, kind: "fleet", text: `${m[1]}, blockaded by your fleet, starves and gives in` });
    // --- Carthage coming back after a defeat
    if ((m = t.match(/^(.+?)'s army is destroyed\./)) && !/^your/i.test(m[1])) loss(e.season, `its army destroyed`);
    if (/^Carthage's army is destroyed\./.test(t)) loss(e.season, "its army destroyed");
    if (/^(.+?)'s army sails home to Libya\./.test(t) || /sails home by night with Carthage's own citizens/.test(t) || t.startsWith("On the fourth night the Carthaginians slip away") || /army is recalled from Sicily/.test(t)) loss(e.season, "its army gone home");
    if (t.startsWith("Peace is made between Syracuse and Carthage.")) loss(e.season, "a peace");
    if ((m = t.match(/^(.+?) lands at (.+?) with /)) && beaten >= 0 && beaten < e.season) {
      add(`back:${e.season}`, { season: e.season, kind: "comeback", text: `Carthage, ${beatenHow} in ${sn(beaten)}, comes back: ${m[1]} lands at ${m[2]}`, from: beaten });
      beaten = -1;
    }
    // --- a friend abroad who helped or let you down
    const helped = [/^Pharacidas the Spartan sails into the Great Harbour/, /^Corinth's ships arrive/, /^A band of Lacedaemonian mercenaries lands/, /bringing thirty warships from your allies/, /Pharacidas the Spartan rises and speaks for you\. The vote fails/, /^Locri's assembly agrees/, /^Against all expectation, Rhegium's assembly accepts/];
    const letDown = [/^(.+?) (?:sail|go) home: (.+?) is no longer your friend/, /^Locri's assembly refuses your offer/, /^Rhegium's assembly votes not to accept/];
    for (const re of helped) if (re.test(t)) add(`abroad:${e.season}:${re.source}`, { season: e.season, kind: "abroad", text: `Help from abroad: ${t.replace(/\.$/, "").replace(/^(.{0,110}\S*).*$/, "$1")}` });
    for (const re of letDown) if (re.test(t)) add(`abroad:${e.season}:${re.source}`, { season: e.season, kind: "abroad", text: `Let down from abroad: ${t.replace(/\.$/, "").replace(/^(.{0,110}\S*).*$/, "$1")}` });
    // --- a crossing to Libya
    if (/carries your army from Syracuse to the Quarries/.test(t) || t.startsWith("Telling no one where, you put the army on the ships and sail south.")) add(`libya:${e.season}`, { season: e.season, kind: "libya", text: `Your army crosses to Libya` });
  }
  return beats;
}

export function readBeats(p: Played, arm: Arm, seed: number) {
  const { s, s0 } = p, end = s0 + SEASONS;
  const start = newGame(seed, arm.tuning, arm.opts);
  const one = roundOneBeats(s, start, s0, end);
  const beats = [...one.beats, ...warBeats(s, s0, end)].map((b) => ({ ...b, season: b.season - s0, ...(b.from !== undefined ? { from: b.from - s0 } : {}) }));
  const order = KINDS.map((k) => k.id as string);
  beats.sort((a, b) => a.season - b.season || order.indexOf(a.kind) - order.indexOf(b.kind));
  const over = s.over && s.over.season < end ? s.over : undefined;
  const played = over ? over.season - s0 + 1 : Math.min(s.season - s0, SEASONS);
  const busy = new Set<number>();
  for (const b of beats) { busy.add(b.season); if (b.from !== undefined && b.kind !== "warning" && b.kind !== "reversal") busy.add(b.from); }
  let run = 0, longest = 0, longestFrom = 0;
  for (let i = 0; i < played; i++) { if (busy.has(i)) run = 0; else { run++; if (run > longest) { longest = run; longestFrom = i - run + 1; } } }
  return { beats, played, over, relapses: one.relapses, quiet: { length: longest, from: longestFrom }, unfinishedWar: one.unfinishedWar, exiledAtEnd: one.exiledAtEnd };
}

// ---------- Words and choices ----------
// Words: every line of the log the player can see (not the chronicle, as in round one), the text of every scene card
// (its title, lines, speakers, turning point, answers on offer, result) and the answers offered on each matter.
// Choices: each matter put to the player, and each choice a scene asks for (a battle's turning point and its
// aftermath, a sea battle's plan and aftermath, judging plotters, the citadel council, the landing in Libya, a debate).
// Bots take a scene's default answer, so a scene's choices are counted whether or not the bot made them.
function sceneWords(sc: Scene) {
  const parts: string[] = [sc.title, sc.result ?? "", sc.ask ?? "", ...sc.beats, ...(sc.speakers ?? []).map((x) => `${x.name} ${x.stance} ${x.line}`)];
  if (sc.turn) parts.push(sc.turn.text, ...sc.turn.options.map((o) => `${o.label} ${o.note ?? ""}`));
  for (const o of sc.options ?? []) parts.push(`${o.label} ${o.note ?? ""}`);
  for (const o of ((sc as any).choices ?? []) as { label: string; note?: string }[]) parts.push(`${o.label} ${o.note ?? ""}`);
  return words(parts.join(" "));
}
const sceneChoices = (sc: Scene) => Object.keys(sc.picks ?? {}).length + (sc.kind === "debate" ? 1 : 0);

// ---------- One game's record ----------
export interface GameRec {
  arm: string; player: string; seed: number; end: string; endSeason: number; played: number; beats: Beat[]; quiet: { length: number; from: number };
  firstTen: number; kinds: Partial<Record<Kind, number>>; problems: string[];
  words: number; logWords: number; sceneWords: number; matters: number; sceneChoices: number; scenes: number;
  killed: number; carthageWins: number; fell: number; youWinWar: number; facts: Record<string, number>;
}
export function record(armId: string, playerId: string, seed: number): GameRec {
  const arm = armById(armId)!;
  const problems: string[] = [];
  const blank = { arm: armId, player: playerId, seed, end: "crash", endSeason: -1, played: 0, beats: [], quiet: { length: 0, from: 0 }, firstTen: 0, kinds: {}, words: 0, logWords: 0, sceneWords: 0, matters: 0, sceneChoices: 0, scenes: 0, killed: 0, carthageWins: 0, fell: 0, youWinWar: 0, facts: {} };
  let p: Played;
  try { p = play(arm, playerId, seed); } catch (e) { return { ...blank, problems: [`crash: ${(e as Error).message}`] }; }
  const { s, s0 } = p, end = s0 + SEASONS;
  const b = brokenState(s);
  if (b.length) problems.push(`broken state: ${b.join("; ")}`);
  try {
    const again = replay(seed, s.inputs, arm.tuning, arm.opts);
    if (logDigest(again) !== logDigest(s)) problems.push("replaying the inputs gives a different game");
  } catch (e) { problems.push(`replay crash: ${(e as Error).message}`); }
  const r = readBeats(p, arm, seed);
  const kinds: Partial<Record<Kind, number>> = {};
  for (const x of r.beats) kinds[x.kind] = (kinds[x.kind] ?? 0) + 1;
  const lines = seen(s).filter((e) => e.season >= s0 && e.season < end);
  const scs = [...p.scenes.values()].filter((x) => x.season >= s0 && x.season < end);
  const mts = [...p.matters.values()].filter((x) => x.season >= s0 && x.season < end);
  const logWords = lines.reduce((a, e) => a + words(e.text), 0), sw = scs.reduce((a, x) => a + sceneWords(x), 0), mw = mts.reduce((a, x) => a + x.words, 0);
  const fell = lines.some((e) => e.text.startsWith("Syracuse falls to Carthage")) ? 1 : 0;
  const peaces = lines.filter((e) => e.text.startsWith("Peace is made between Syracuse and Carthage."));
  const carthagePeace = peaces.some((e) => /You pay Carthage|goes back to Carthage/.test(e.text)) ? 1 : 0;
  const yourPeace = peaces.some((e) => /Carthage pays you|pays Carthage no more tribute/.test(e.text)) ? 1 : 0;
  const c = s.counters as Record<string, number>;
  const facts: Record<string, number> = {
    battles: lines.filter((e) => e.text.startsWith("Battle at ")).length,
    seaBattles: lines.filter((e) => /^(The battle at the crossing|The battle in the lane|The battle off Syracuse|The fleet strikes the beach): rolled/.test(e.text)).length,
    landings: lines.filter((e) => / lands at .+ with /.test(e.text)).length,
    wars: lines.filter((e) => /^(Carthage declares war on Syracuse|You declare war on Carthage)\./.test(e.text)).length,
    peaces: peaces.length, carthagePeace, yourPeace,
    strikes: lines.filter((e) => e.text.startsWith("The plot strikes.")).length,
    exiles: lines.filter((e) => e.text.startsWith("You are not finished. You flee to")).length,
    actions: s.inputs.filter((x) => x.t === "act").length,
    peopleInBeats: new Set(r.beats.flatMap((x) => x.who ?? []).filter((x) => x !== PLAYER)).size,
    linesSeen: lines.length, matterWords: mw,
    relapses: r.relapses, unfinishedWar: r.unfinishedWar ? 1 : 0,
    debates: c.debates ?? 0,
  };
  const why = r.over?.reason;
  const ending = !why ? (r.exiledAtEnd ? "exile" : "ruling") : why === "survived" ? "ruling" : why === "exileEnd" ? "exile" : why;
  return {
    arm: armId, player: playerId, seed, end: ending, endSeason: ending === "ruling" || ending === "exile" ? -1 : r.over!.season - s0, played: r.played,
    beats: r.beats, quiet: r.quiet, firstTen: r.beats.filter((x) => x.season < 10).length, kinds, problems,
    words: logWords + sw + mw, logWords, sceneWords: sw, matters: mts.length, sceneChoices: scs.reduce((a, x) => a + sceneChoices(x), 0), scenes: scs.length,
    killed: r.over?.reason === "killed" ? 1 : 0, carthageWins: fell || carthagePeace ? 1 : 0, fell, youWinWar: yourPeace, facts,
  };
}

// ---------- Sums ----------
// Everything below reads the records only, so the files depend on the games and nothing else.
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0);
const median = (xs: number[]) => { const a = [...xs].sort((x, y) => x - y), n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0; };
const sd = (xs: number[]) => { const m = mean(xs); return xs.length > 1 ? Math.sqrt(sum(xs.map((x) => (x - m) ** 2)) / (xs.length - 1)) : 0; };
const se = (xs: number[]) => (xs.length ? sd(xs) / Math.sqrt(xs.length) : 0);
const f0 = (x: number) => Math.round(x).toLocaleString("en-US"), f1 = (x: number) => x.toFixed(1), f2 = (x: number) => x.toFixed(2);
const sg = (x: number, f = f1) => { const a = f(Math.abs(x)); return /[1-9]/.test(a) ? `${x > 0 ? "+" : "−"}${a}` : f(0); };
const pct = (a: number, b: number) => `${b ? Math.round((100 * a) / b) : 0}%`;
const md = (x: string) => x.replace(/([|*_<>`\\])/g, "\\$1");
const WAR = WAR_KINDS.map((k) => k.id as Kind);
const warCount = (r: GameRec) => sum(WAR.map((k) => r.kinds[k] ?? 0));
const perSeason = (r: GameRec, x: number) => (r.played ? x / r.played : 0);
const choicesPS = (r: GameRec) => perSeason(r, r.matters + r.sceneChoices);
const wordsPS = (r: GameRec) => perSeason(r, r.words);
const PAYOFF: Kind[] = ["seat", "warning", "war", "exile", "comeback"];
// Round one's test of the first ten seasons: a man (not you) in two kinds of beat by then, and something begun and closed.
function storyByTen(r: GameRec) {
  const bs = r.beats.filter((b) => b.season < 10);
  const per = new Map<string, Set<Kind>>();
  for (const b of bs) for (const w of b.who ?? []) if (w !== PLAYER) (per.get(w) ?? per.set(w, new Set()).get(w)!).add(b.kind);
  return [...per.values()].some((k) => k.size >= 2) && bs.some((b) => PAYOFF.includes(b.kind));
}
// A game's story score, to pick the best: every kind of beat counts, but at most twice (a purge of nine deaths is one
// story told nine times), and each person (not you) in two kinds of beat or more counts once more, up to three.
export function storyScore(r: GameRec) {
  const per = new Map<string, Set<Kind>>();
  for (const b of r.beats) for (const w of b.who ?? []) if (w !== PLAYER) (per.get(w) ?? per.set(w, new Set()).get(w)!).add(b.kind);
  const arcs = [...per.values()].filter((k) => k.size >= 2).length;
  return sum(KINDS.map((k) => Math.min(2, r.kinds[k.id] ?? 0))) + Math.min(3, arcs);
}
export function pickGames(recs: GameRec[]) {
  const ok = recs.filter((r) => r.arm === "test5" && !r.problems.length);
  const best = PLAYER_IDS.map((p) => [...ok.filter((r) => r.player === p)].sort((a, b) => storyScore(b) - storyScore(a) || warCount(b) - warCount(a) || wordsPS(a) - wordsPS(b) || a.seed - b.seed)[0]);
  const dull = PLAYER_IDS.map((p) => [...ok.filter((r) => r.player === p && r.played >= SEASONS)].sort((a, b) => a.beats.length - b.beats.length || b.quiet.length - a.quiet.length || a.seed - b.seed)[0]);
  return { best, dull };
}
interface ArmSum {
  n: number; beats: number[]; war: number[]; firstTen: number[]; quiet: number[]; words: number[]; choices: number[]; matters: number[]; scenes: number[];
  killed: number[]; deathAt: number[]; carthage: number[]; fell: number[]; youWin: number[]; story10: number[]; quiet8: number[];
}
function armSum(rs: GameRec[]): ArmSum {
  const ok = rs.filter((r) => !r.problems.length);
  return {
    n: ok.length, beats: ok.map((r) => r.beats.length), war: ok.map(warCount), firstTen: ok.map((r) => r.firstTen), quiet: ok.map((r) => r.quiet.length),
    words: ok.map(wordsPS), choices: ok.map(choicesPS), matters: ok.map((r) => perSeason(r, r.matters)), scenes: ok.map((r) => perSeason(r, r.sceneChoices)),
    killed: ok.map((r) => r.killed), deathAt: ok.filter((r) => r.killed).map((r) => r.endSeason + 1), carthage: ok.map((r) => r.carthageWins), fell: ok.map((r) => r.fell),
    youWin: ok.map((r) => r.youWinWar), story10: ok.map((r) => (storyByTen(r) ? 1 : 0)), quiet8: ok.map((r) => (r.quiet.length >= 8 ? 1 : 0)),
  };
}
const replayCmd = (r: { arm: string; player: string; seed: number }) => `node scripts/story-metrics-2.ts --one ${r.arm}:${r.player}:${r.seed}`;
const ENDS: Record<string, string> = { exile: "in exile at the end", ruling: "still ruling", killed: "killed", fallen: "Syracuse fell", deposed: "deposed", exiled: "in exile", crash: "crashed" };
const endText = (r: GameRec) => (r.end === "ruling" || r.end === "exile" ? ENDS[r.end] : `${ENDS[r.end] ?? r.end} in season ${r.endSeason + 1}`);
const kindName = (k: Kind) => KINDS.find((x) => x.id === k)!.name;
const SHORT: Record<Kind, [string, string]> = { climb: ["rise", "rises"], seat: ["seat", "seats"], turncoat: ["turncoat", "turncoats"], reversal: ["reversal", "reversals"], death: ["death", "deaths"], warning: ["warning", "warnings"], war: ["war", "wars"], exile: ["exile", "exiles"], battle: ["turned battle", "turned battles"], contingent: ["contingent", "contingents"], fleet: ["sea beat", "sea beats"], comeback: ["comeback", "comebacks"], abroad: ["friend abroad", "friends abroad"], libya: ["crossing", "crossings"] };
const kindsText = (r: GameRec) => KINDS.filter((k) => r.kinds[k.id]).map((k) => `${r.kinds[k.id]} ${SHORT[k.id][r.kinds[k.id] === 1 ? 0 : 1]}`).join(", ") || "none";
const sheetName = (r: GameRec) => `${r.player === "tyrant" ? "iron-hand" : r.player}-${r.seed}.md`;
const playerName = (p: string) => PLAYER_NAMES[p];
const armName = (id: string) => armById(id)!.name;

// The switch table: what each of the eleven adds, read as Test 5 against Test 5 with that switch off. A difference is
// "beyond chance" when it is more than twice its standard error (the games of two arms are separate samples).
// The beat each switch was built to make, if any: "other beats" leaves it out, so a switch is not credited only for
// the new lines it writes.
const OWN: Record<string, Kind | undefined> = { battleScenes: "battle", groundChoice: "battle", evenBattles: "battle", contingents: "contingent", carthageReturns: "comeback", fleets: "fleet", friendsAbroad: "abroad", libyaCrossing: "libya" };
export function switchRows(recs: GameRec[]) {
  const t5 = armSum(recs.filter((r) => r.arm === "test5"));
  const wordsPerBeat = (mean(t5.words) * SEASONS) / Math.max(0.01, mean(t5.beats));
  const key = (r: GameRec) => `${r.player}:${r.seed}`;
  const base = new Map(recs.filter((r) => r.arm === "test5" && !r.problems.length).map((r) => [key(r), r]));
  return ELEVEN.map((w) => {
    // Paired by player and seed: the same game with and without the switch, which share every roll until the switch
    // first matters. The difference is the mean of the per-game differences; its error band is twice their standard error.
    const pairs = recs.filter((r) => r.arm === `off-${w}` && !r.problems.length && base.has(key(r))).map((o) => [base.get(key(o))!, o] as const);
    const d = (f: (r: GameRec) => number) => { const xs = pairs.map(([a, b]) => f(a) - f(b)); return { v: mean(xs), e: 2 * se(xs) }; };
    const own = OWN[w];
    const beats = d((r) => r.beats.length), war = d(warCount), other = d((r) => r.beats.length - (own ? r.kinds[own] ?? 0 : 0)), words = d(wordsPS), first = d((r) => r.firstTen), quiet = d((r) => r.quiet.length);
    const choices = d(choicesPS), killed = d((r) => r.killed), carthage = d((r) => r.carthageWins), story10 = d((r) => (storyByTen(r) ? 1 : 0));
    const same = pairs.filter(([a, b]) => a.beats.length === b.beats.length && a.words === b.words && a.end === b.end).length / Math.max(1, pairs.length);
    const real = (x: { v: number; e: number }) => Math.abs(x.v) > x.e;
    const extraWordsPerBeat = beats.v > 0 ? (words.v * SEASONS) / beats.v : Infinity;
    let verdict: string;
    if (real(beats) && beats.v > 0) verdict = !real(words) || words.v <= 0 || extraWordsPerBeat <= 2 * wordsPerBeat ? "earns its place" : "adds story, at a high price in reading";
    else if (real(beats) && beats.v < 0) verdict = "costs story";
    else if (own && real(war) && war.v > 0 && real(other) && other.v < 0) verdict = "swaps other story for its own lines";
    else if (real(words) && words.v > 0) verdict = "only adds reading";
    else verdict = "no clear effect either way";
    return { id: w, name: switchName(w), beats, war, words, first, quiet, choices, killed, carthage, story10, verdict, extraWordsPerBeat, wordsPerBeat, same, pairs: pairs.length, own, other };
  });
}

// ---------- The three charts (plain SVG; light and dark, with each value under the pointer) ----------
const FONT = `font-family="system-ui, -apple-system, 'Segoe UI', sans-serif"`;
const STYLE = `<style>
  .bg{fill:#ffffff} .t1{fill:#191919} .t2{fill:#666666} .grid{stroke:#e7e7e7} .axis{stroke:#c2c2c2}
  .s1{fill:#257de0} .s2{fill:#f47230} .s3{fill:#00b894} .l1{stroke:#257de0} .l2{stroke:#f47230} .l3{stroke:#00b894} .w1{stroke:#257de0} .w2{stroke:#f47230} .hit{fill:transparent}
  @media (prefers-color-scheme: dark){ .bg{fill:#191919} .t1{fill:#efefef} .t2{fill:#9c9c9c} .grid{stroke:#303030} .axis{stroke:#474747}
    .s1{fill:#338ced} .s2{fill:#e76624} .s3{fill:#00a888} .l1{stroke:#338ced} .l2{stroke:#e76624} .l3{stroke:#00a888} .w1{stroke:#338ced} .w2{stroke:#e76624} }
</style>`;
const xmlEsc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const niceMax = (v: number) => { const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 10]; const p = 10 ** Math.floor(Math.log10(v || 1)); for (const s of steps) if (s * p >= v) return s * p; return 10 * p; };
// A horizontal bar from x0 to x1 (either way), its far end rounded (4px), its base square on the axis.
function hbar(x0: number, x1: number, y: number, h: number, cls: string, rounded = true) {
  const w = Math.abs(x1 - x0), r = rounded ? Math.min(4, w, h / 2) : 0;
  if (w <= 0.05) return "";
  if (x1 >= x0) return `<path class="${cls}" d="M${f1(x0)},${y}h${f1(w - r)}a${r},${r} 0 0 1 ${r},${r}v${f1(h - 2 * r)}a${r},${r} 0 0 1 -${r},${r}h-${f1(w - r)}z"/>`;
  return `<path class="${cls}" d="M${f1(x0)},${y}h-${f1(w - r)}a${r},${r} 0 0 0 -${r},${r}v${f1(h - 2 * r)}a${r},${r} 0 0 0 ${r},${r}h${f1(w - r)}z"/>`;
}
const shortArm = (id: string) => (id === "second" ? "Second island test" : id === "test5" ? "Test 5" : id === "none" ? "Test 5, all eleven off" : `… without ${switchName(armById(id)!.off!).replace(/^(?!Carthage|Test)./, (c) => c.toLowerCase())}`);

export function armChart(recs: GameRec[]) {
  const W = 800, left = 300, right = 70, top = 112, row = 30, barH = 16;
  const rows = ARMS.map((a) => { const x = armSum(recs.filter((r) => r.arm === a.id)); return { a, all: mean(x.beats), war: mean(x.war) }; });
  const max = niceMax(Math.max(...rows.map((x) => x.all)));
  const plotW = W - left - right, H = top + rows.length * row + 50;
  const X = (v: number) => left + (v / max) * plotW;
  const step = max > 20 ? 5 : 2;
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} role="img" aria-labelledby="t d">`, STYLE);
  out.push(`<title id="t">Beats per game in each arm</title>`);
  out.push(`<desc id="d">Average beats per game over ${SEASONS} seasons, all three players together: round one's eight kinds and the six war beats. ${rows.map((x) => `${x.a.name}: ${f1(x.all)} beats, ${f1(x.war)} of them war beats`).join(". ")}.</desc>`);
  out.push(`<rect class="bg" width="${W}" height="${H}"/>`);
  out.push(`<text class="t1" x="24" y="32" font-size="17" font-weight="600">Beats per game in each arm</text>`);
  out.push(`<text class="t2" x="24" y="54" font-size="13">Average over ${SEASONS} seasons, the careful ruler, the patron and the iron hand together, ${rows[0] ? armSum(recs.filter((r) => r.arm === "test5")).n : 0} games an arm.</text>`);
  out.push(`<text class="t2" x="24" y="71" font-size="13">The Second island test starts in 405 BC; every Test 5 arm starts in autumn 400 BC, two years before the war.</text>`);
  out.push(`<rect class="s1" x="24" y="86" width="12" height="12" rx="2"/><text class="t1" x="42" y="96" font-size="13">Round one's eight kinds</text>`);
  out.push(`<rect class="s2" x="210" y="86" width="12" height="12" rx="2"/><text class="t1" x="228" y="96" font-size="13">The six war beats</text>`);
  for (const v of ticks) out.push(`<line class="grid" x1="${f1(X(v))}" x2="${f1(X(v))}" y1="${top - 6}" y2="${top + rows.length * row}" stroke-width="1"/>`);
  rows.forEach((x, i) => {
    const y = top + i * row + (row - barH) / 2, mid = X(x.all - x.war);
    out.push(`<g><title>${xmlEsc(`${x.a.name}: ${f1(x.all)} beats a game, ${f1(x.all - x.war)} of round one's kinds and ${f1(x.war)} war beats`)}</title>`);
    out.push(`<text class="t1" x="${left - 12}" y="${y + barH - 3}" font-size="13" text-anchor="end"${x.a.id === "test5" ? ` font-weight="600"` : ""}>${xmlEsc(shortArm(x.a.id))}</text>`);
    out.push(hbar(left, mid - (x.war > 0.05 ? 1 : 0), y, barH, "s1", x.war <= 0.05), hbar(mid + 1, X(x.all), y, barH, "s2"));
    out.push(`<text class="t2" x="${f1(X(x.all) + 6)}" y="${y + barH - 3}" font-size="12">${f1(x.all)}</text>`);
    out.push(`<rect class="hit" x="0" y="${top + i * row}" width="${W}" height="${row}"/></g>`);
  });
  const base = top + rows.length * row;
  out.push(`<line class="axis" x1="${left}" x2="${left}" y1="${top - 6}" y2="${base}" stroke-width="1"/>`);
  for (const v of ticks) out.push(`<text class="t2" x="${f1(X(v))}" y="${base + 18}" font-size="12" text-anchor="middle">${v}</text>`);
  out.push(`<text class="t2" x="${left + plotW / 2}" y="${base + 38}" font-size="12" text-anchor="middle">beats per game</text>`);
  out.push(`</svg>`);
  return out.join("\n") + "\n";
}

export function switchChart(rows: ReturnType<typeof switchRows>) {
  const W = 900, labelW = 230, panelW = 290, gapP = 50, top = 124, row = 30, barH = 14;
  const H = top + rows.length * row + 56;
  const even = (v: number) => { const p = 10 ** Math.floor(Math.log10(v)); for (const k of [1, 2, 4, 6, 8, 10]) if (k * p >= v) return k * p; return 10 * p; };
  const bMax = even(Math.max(...rows.map((r) => Math.abs(r.beats.v) + r.beats.e), 0.5));
  const wMax = even(Math.max(...rows.map((r) => Math.abs(r.words.v) + r.words.e), 5));
  const p1 = labelW + 20, p2 = p1 + panelW + gapP;
  const X1 = (v: number) => p1 + panelW / 2 + (v / bMax) * (panelW / 2), X2 = (v: number) => p2 + panelW / 2 + (v / wMax) * (panelW / 2);
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} role="img" aria-labelledby="t d">`, STYLE);
  out.push(`<title id="t">What each of Test 5's eleven switches adds</title>`);
  out.push(`<desc id="d">For each switch, Test 5 against Test 5 with that switch off: beats per game it adds, and words a player reads per season it adds, each with a line showing twice its standard error. ${rows.map((r) => `${r.name}: ${sg(r.beats.v, f2)} beats, ${sg(r.words.v, f0)} words a season`).join(". ")}.</desc>`);
  out.push(`<rect class="bg" width="${W}" height="${H}"/>`);
  out.push(`<text class="t1" x="24" y="32" font-size="17" font-weight="600">What each of Test 5's eleven switches adds</text>`);
  out.push(`<text class="t2" x="24" y="54" font-size="13">Test 5 against Test 5 with that one switch off, ${SEASONS} seasons, three players together. The thin line on each bar</text>`);
  out.push(`<text class="t2" x="24" y="71" font-size="13">spans twice the standard error, game by game: a bar whose line crosses zero is within chance.</text>`);
  out.push(`<text class="t1" x="${p1 + panelW / 2}" y="102" font-size="13" font-weight="600" text-anchor="middle">Beats it adds per game</text>`);
  out.push(`<text class="t1" x="${p2 + panelW / 2}" y="102" font-size="13" font-weight="600" text-anchor="middle">Words it adds per season</text>`);
  const base = top + rows.length * row;
  for (const [X, mx] of [[X1, bMax], [X2, wMax]] as [(v: number) => number, number][]) {
    for (const v of [-mx, -mx / 2, 0, mx / 2, mx]) {
      out.push(`<line class="${v === 0 ? "axis" : "grid"}" x1="${f1(X(v))}" x2="${f1(X(v))}" y1="${top - 6}" y2="${base}" stroke-width="1"/>`);
      out.push(`<text class="t2" x="${f1(X(v))}" y="${base + 18}" font-size="12" text-anchor="middle">${v === 0 ? "0" : sg(v, (x: number) => String(+x.toFixed(2)))}</text>`);
    }
  }
  out.push(`<text class="t2" x="${p1 + panelW / 2}" y="${base + 38}" font-size="12" text-anchor="middle">fewer beats ← → more beats</text>`);
  out.push(`<text class="t2" x="${p2 + panelW / 2}" y="${base + 38}" font-size="12" text-anchor="middle">less reading ← → more reading</text>`);
  rows.forEach((r, i) => {
    const y = top + i * row + (row - barH) / 2, c = y + barH / 2;
    out.push(`<g><title>${xmlEsc(`${r.name}: ${sg(r.beats.v, f2)} beats a game (± ${f2(r.beats.e)}), ${sg(r.words.v, f0)} words a season (± ${f0(r.words.e)}). ${capital(r.verdict)}.`)}</title>`);
    out.push(`<text class="t1" x="${labelW}" y="${y + barH - 2}" font-size="13" text-anchor="end">${xmlEsc(r.name)}</text>`);
    out.push(hbar(X1(0), X1(r.beats.v), y, barH, "s1"), hbar(X2(0), X2(r.words.v), y, barH, "s2"));
    out.push(`<line class="axis" x1="${f1(X1(r.beats.v - r.beats.e))}" x2="${f1(X1(r.beats.v + r.beats.e))}" y1="${c}" y2="${c}" stroke-width="1.5"/>`);
    out.push(`<line class="axis" x1="${f1(X2(r.words.v - r.words.e))}" x2="${f1(X2(r.words.v + r.words.e))}" y1="${c}" y2="${c}" stroke-width="1.5"/>`);
    out.push(`<rect class="hit" x="0" y="${top + i * row}" width="${W}" height="${row}"/></g>`);
  });
  out.push(`</svg>`);
  return out.join("\n") + "\n";
}

export function seasonChart(recs: GameRec[]) {
  const W = 760, H = 430, left = 64, right = 190, top = 124, bottom = 56;
  const series = (["second", "test5", "none"] as const).map((id, k) => {
    const rs = recs.filter((r) => r.arm === id && !r.problems.length);
    const ys = Array.from({ length: SEASONS }, (_, i) => { const going = rs.filter((r) => r.played > i); return { going: going.length, beats: going.length ? sum(going.map((r) => r.beats.filter((b) => b.season === i).length)) / going.length : 0 }; });
    return { id, name: id === "none" ? "Test 5, all eleven off" : armName(id), cls: `l${k + 1}`, ys };
  });
  const max = niceMax(Math.max(...series.flatMap((x) => x.ys.map((y) => y.beats))));
  const plotW = W - left - right, plotH = H - top - bottom;
  const X = (i: number) => left + (i / (SEASONS - 1)) * plotW, Y = (v: number) => top + plotH - (v / max) * plotH;
  const step = max <= 1 ? 0.25 : max <= 3 ? 0.5 : 1;
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} role="img" aria-labelledby="t d">`, STYLE);
  out.push(`<title id="t">Beats per season</title>`);
  out.push(`<desc id="d">Average beats in each of the ${SEASONS} seasons, counted from each arm's first season, among the games still being played that season. ${series.map((x) => `${x.name}: ${x.ys.map((y) => f2(y.beats)).join(", ")}`).join(". ")}.</desc>`);
  out.push(`<rect class="bg" width="${W}" height="${H}"/>`);
  out.push(`<text class="t1" x="24" y="32" font-size="17" font-weight="600">Beats per season</text>`);
  out.push(`<text class="t2" x="24" y="54" font-size="13">Average beats in each season, among the games still being played then. Seasons are counted</text>`);
  out.push(`<text class="t2" x="24" y="71" font-size="13">from each game's start: 405 BC for the Second island test, autumn 400 BC for Test 5.</text>`);
  let lx = 24; // legend entries side by side, each as wide as its name (about 7px a letter at 13px)
  for (const x of series) { out.push(`<line class="${x.cls}" x1="${lx}" x2="${lx + 16}" y1="92" y2="92" stroke-width="2" stroke-linecap="round"/><text class="t1" x="${lx + 22}" y="96" font-size="13">${xmlEsc(x.name)}</text>`); lx += 22 + x.name.length * 7 + 24; }
  for (const v of ticks) {
    out.push(`<line class="${v === 0 ? "axis" : "grid"}" x1="${left}" x2="${left + plotW}" y1="${f1(Y(v))}" y2="${f1(Y(v))}" stroke-width="1"/>`);
    out.push(`<text class="t2" x="${left - 8}" y="${f1(Y(v) + 4)}" font-size="12" text-anchor="end">${v}</text>`);
  }
  for (const i of [0, 4, 9, 14, 19]) out.push(`<text class="t2" x="${f1(X(i))}" y="${top + plotH + 18}" font-size="12" text-anchor="middle">${i + 1}</text>`);
  out.push(`<text class="t2" x="${left + plotW / 2}" y="${top + plotH + 38}" font-size="12" text-anchor="middle">season</text>`);
  out.push(`<text class="t2" x="${left - 8}" y="${top - 14}" font-size="12" text-anchor="end">beats</text>`);
  for (const x of series) out.push(`<path class="${x.cls}" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="${x.ys.map((y, i) => `${i ? "L" : "M"}${f1(X(i))},${f1(Y(y.beats))}`).join("")}"/>`);
  // end labels, nudged apart if they would touch
  const ends = series.map((x) => ({ x, y: Y(x.ys[SEASONS - 1].beats) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;
  for (const e of ends) out.push(`<text class="t1" x="${left + plotW + 8}" y="${f1(e.y + 4)}" font-size="13">${xmlEsc(e.x.name)}</text>`);
  for (let i = 0; i < SEASONS; i++) {
    const x0 = i === 0 ? left : (X(i - 1) + X(i)) / 2, x1 = i === SEASONS - 1 ? left + plotW : (X(i) + X(i + 1)) / 2;
    out.push(`<g><title>Season ${i + 1}: ${series.map((x) => `${x.name} ${f2(x.ys[i].beats)} beats (${x.ys[i].going} games going)`).join("; ")}</title><rect class="hit" x="${f1(x0)}" y="${top}" width="${f1(x1 - x0)}" height="${plotH}"/></g>`);
  }
  out.push(`</svg>`);
  return out.join("\n") + "\n";
}

// ---------- The files ----------
function writeReport(out: string, recs: GameRec[], N: number) {
  const L: string[] = [];
  const row = (...xs: (string | number)[]) => L.push(`| ${xs.join(" | ")} |`);
  const headL = (left: number[], ...xs: string[]) => { row(...xs); L.push(`|${xs.map((_, i) => (left.includes(i) ? " --- " : " ---: ")).join("|")}|`); };
  const head = (...xs: string[]) => headL([0], ...xs);
  const of = (arm: string, p?: string) => recs.filter((r) => r.arm === arm && (!p || r.player === p));
  const sums = Object.fromEntries(ARMS.map((a) => [a.id, armSum(of(a.id))])) as Record<string, ArmSum>;
  const pm = (xs: number[], f = f1) => `${f(mean(xs))} ± ${f(2 * se(xs))}`;

  L.push(`# Story metrics, round two: the numbers`, ``);
  L.push(`Written by \`node scripts/story-metrics-2.ts\`. ${recs.length.toLocaleString("en-US")} games: ${ARMS.length} arms, each played ${N} times by each of ${PLAYER_IDS.map(playerName).join(", ")} (seeds 1 to ${N}), ${SEASONS} seasons each or until the ruler falls. The players are the playtest bot's, as in round one. The report that reads these numbers is [report.md](report.md); every Test 5 game is listed in [games.md](games.md).`, ``);
  const problems = recs.filter((r) => r.problems.length);
  L.push(problems.length ? `**${problems.length} games had a problem** and are left out of the tables: ${problems.map((r) => `${armName(r.arm)}, ${playerName(r.player)} seed ${r.seed} (${r.problems.join("; ")})`).join("; ")}.` : `Every game ran without a crash, every game's state checked out at the end, and replaying each game's moves gave the same game.`, ``);

  L.push(`## The arms`, ``);
  L.push(`- **Second island test**: the preset round one measured, as it is on main now (it has since gained "Stalled plots break" and "Fewer, truer whispers"). It opens in 405 BC; these games play its first ${SEASONS} seasons.`);
  L.push(`- **Test 5**: the preset "Test 5: the deeper war". It opens in autumn 400 BC, two years before Carthage's great war, and runs ${SEASONS} seasons to the end of the decade. Besides the eleven new switches it has the Near-war test's six war switches, and it does not have the two plot switches the Second island test gained.`);
  L.push(`- **Test 5 without one switch**: Test 5 with one of its eleven new switches turned off, everything else the same. Eleven arms.`);
  L.push(`- **Test 5 with all eleven off**: Test 5's opening and rules with none of the eleven. Not asked for; added because it is the fair baseline for "what did the eleven add together". The Second island test differs from Test 5 in its opening year and in eight other switches as well.`, ``);
  L.push(`The eleven switches, in the game's order: ${ELEVEN.map((w) => `**${switchName(w)}**`).join(", ")}.`, ``);

  L.push(`## What counts`, ``, `A beat is something a player would mention when telling someone about the game, read from the lines the player can see in the log; the quotes are the game's own words. Round one's eight kinds are read exactly as round one reads them. The six war beats are new.`, ``);
  for (const k of KINDS) L.push(`- **${k.name}${k.war ? " (war beat)" : ""}.** ${k.reads}`);
  L.push(``, `The **longest quiet stretch** is the longest run of seasons with no beat, as in round one. **Words a player reads per season**: every line of the log the player can see (not the chronicle, as in round one), the text of every scene card (title, lines, speakers, the turning point and the answers on offer, the result), and the answers offered on each matter, divided by the seasons played. **Choices per season**: each matter put to the player, and each choice a scene asks for (a battle's turning point and aftermath, a sea battle's plan and aftermath, judging plotters, the citadel council, the landing in Libya, an assembly debate). The bots take a scene's default answer, so a scene's choices are counted whether or not a bot made them. The three actions a season are the same in every arm and are not counted. **Carthage wins** when Syracuse falls to Carthage, or a peace is made on Carthage's terms (you pay it, or towns go back to it). **Killed** is a game that ends with your death before the ${SEASONS} seasons are up.`, ``);
  L.push(`**Within chance:** each number in the arm tables is shown with ± twice its standard error. The switch table compares games in pairs (the same player and seed with the switch on and off) and marks which differences are beyond chance.`, ``);

  L.push(`## Every arm`, ``, `All three players together, ${sums.test5.n} games an arm.`, ``);
  head("Arm", "Beats per game", "War beats", "Beats in the first ten seasons", "Longest quiet stretch", "Words read per season", "Choices per season", "Killed", "Season of death, middle game", "Carthage wins", "A story by season 10");
  for (const a of ARMS) {
    const x = sums[a.id];
    row(a.id === "test5" ? `**${a.name}**` : md(a.name), pm(x.beats), pm(x.war, f2), pm(x.firstTen), pm(x.quiet), pm(x.words, f0), pm(x.choices), pct(sum(x.killed), x.n), x.deathAt.length ? median(x.deathAt) : "none", pct(sum(x.carthage), x.n), pct(sum(x.story10), x.n));
  }
  L.push(``, `"A story by season 10" is round one's test: by the tenth season someone (not you) is in two kinds of beat, and something begun has closed (a seat won back, a warning come true, a war ended, a return from exile, or now Carthage come back).`, ``);
  L.push(`![Beats per game in each arm](beats-by-arm.svg)`, ``);

  L.push(`## The three main arms, player by player`, ``);
  for (const arm of ["second", "test5", "none"]) {
    L.push(`### ${armName(arm)}`, ``);
    head("", ...PLAYER_IDS.map(playerName));
    const P = (f: (x: ArmSum) => string) => PLAYER_IDS.map((p) => f(armSum(of(arm, p))));
    row("Beats per game", ...P((x) => f1(mean(x.beats))));
    row("War beats per game", ...P((x) => f2(mean(x.war))));
    row("Beats in the first ten seasons", ...P((x) => f1(mean(x.firstTen))));
    row("Longest quiet stretch", ...P((x) => f1(mean(x.quiet))));
    row("Games with a quiet stretch of 8 seasons or more", ...P((x) => pct(sum(x.quiet8), x.n)));
    row("Words read per season", ...P((x) => f0(mean(x.words))));
    row("Choices per season: matters", ...P((x) => f1(mean(x.matters))));
    row("Choices per season: scenes", ...P((x) => f2(mean(x.scenes))));
    row("Killed", ...P((x) => pct(sum(x.killed), x.n)));
    row("Season of death, middle game", ...P((x) => (x.deathAt.length ? String(median(x.deathAt)) : "none")));
    row("Syracuse falls to Carthage", ...P((x) => pct(sum(x.fell), x.n)));
    row("Carthage wins (falls, or a peace on its terms)", ...P((x) => pct(sum(x.carthage), x.n)));
    row("A peace on your terms", ...P((x) => pct(sum(x.youWin), x.n)));
    row("A story by season 10", ...P((x) => pct(sum(x.story10), x.n)));
    L.push(``);
  }

  L.push(`## When the ruler dies`, ``, `The season of death (counted from the game's start) among the games where the player is killed, in bands.`, ``);
  head("Arm", "Seasons 1 to 5", "6 to 10", "11 to 15", "16 to 20", "Killed in all");
  for (const a of ARMS) {
    const x = sums[a.id], band = (lo: number, hi: number) => x.deathAt.filter((d) => d >= lo && d <= hi).length;
    row(md(a.name), band(1, 5), band(6, 10), band(11, 15), band(16, 20), `${sum(x.killed)} of ${x.n}`);
  }
  L.push(``);

  L.push(`## Beats by kind`, ``, `Average per game, and in brackets the share of games with at least one.`, ``);
  const main = ["second", "test5", "none"];
  head("Beat", ...main.map(armName));
  for (const k of KINDS) {
    const cell = (rs: GameRec[]) => { const ok = rs.filter((r) => !r.problems.length); return `${f2(mean(ok.map((r) => r.kinds[k.id] ?? 0)))} (${pct(ok.filter((r) => r.kinds[k.id]).length, ok.length)})`; };
    row(k.name, ...main.map((a) => cell(of(a))));
  }
  L.push(``);
  L.push(`### What the war beats mostly are in Test 5`, ``, `The five commonest war beats of each kind across Test 5's games, with how many games had each. Names of men and numbers are kept.`, ``);
  for (const k of WAR_KINDS) {
    const c = new Map<string, number>();
    for (const r of of("test5").filter((x) => !x.problems.length)) for (const t of new Set(r.beats.filter((b) => b.kind === k.id).map((b) => b.text.replace(/(Spring|Summer|Autumn|Winter) [\d/]+ BC/g, "[a season]").replace(/\d+/g, "N")))) c.set(t, (c.get(t) ?? 0) + 1);
    const top = [...c].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 5);
    L.push(`- **${k.name}:** ${top.length ? top.map(([t, n]) => `"${md(t)}" (${n})`).join("; ") : "none"}.`);
  }
  L.push(``);
  L.push(`### What else happened`, ``, `Averages per game: how often the war happened at all, behind the beats.`, ``);
  head("Per game", ...main.map(armName));
  const F = (k: string, f = f2) => main.map((a) => f(mean(of(a).filter((r) => !r.problems.length).map((r) => r.facts[k] ?? 0))));
  row("Land battles", ...F("battles")); row("Sea battles", ...F("seaBattles")); row("Carthaginian landings", ...F("landings")); row("Wars declared", ...F("wars")); row("Peaces made", ...F("peaces"));
  row("Plots that struck", ...F("strikes")); row("Flights into exile", ...F("exiles")); row("Assembly debates", ...F("debates")); row("Actions taken", ...F("actions", f1)); row("Lines seen", ...F("linesSeen", f0));
  row("A war still going at the end", ...main.map((a) => pct(of(a).filter((r) => r.facts.unfinishedWar).length, of(a).length)));
  L.push(``);

  // The switch table
  const sw = switchRows(recs);
  L.push(`## The eleven switches`, ``, `Each switch read as Test 5 against Test 5 with that switch off, game by game: the same player and seed with the switch on and off, which share every roll until the switch first matters. A positive number is what the switch adds. A number in bold is beyond chance (more than twice the standard error of the per-game differences, shown after ±). "Other beats" leaves out the war beat the switch was built to make (battles turned for the battle switches, contingents, Carthage's comebacks, the fleet, friends abroad, Libya), so a switch is not credited only for writing its own new lines. "Same game" is the share of pairs where turning the switch off changed nothing the counts can see. "Words per extra beat" is the reading each beat the switch adds costs; Test 5 as a whole costs ${f0(sw[0].wordsPerBeat)} words a beat.`, ``);
  const cell = (x: { v: number; e: number }, f = f2) => (Math.abs(x.v) > x.e ? `**${sg(x.v, f)}**` : sg(x.v, f)) + ` ± ${f(x.e)}`;
  headL([0, 12], "Switch", "Beats per game", "War beats", "Other beats", "First ten seasons", "Longest quiet", "Words per season", "Words per extra beat", "Choices per season", "Killed (points)", "Carthage wins (points)", "Same game", "Verdict");
  for (const r of sw) row(md(r.name), cell(r.beats), cell(r.war), r.own ? cell(r.other) : "the same", cell(r.first), cell(r.quiet), cell(r.words, f0), r.beats.v <= 0 ? "no beats added" : r.words.v <= 0 ? "none: less reading" : f0(r.extraWordsPerBeat), cell(r.choices), cell({ v: 100 * r.killed.v, e: 100 * r.killed.e }, f0), cell({ v: 100 * r.carthage.v, e: 100 * r.carthage.e }, f0), pct(Math.round(r.same * 1000), 1000), r.verdict);
  L.push(``, `The verdict, read from the beats per game in all: **earns its place** when the switch adds beats beyond chance and the words it adds, per beat, are no more than twice Test 5's own cost per beat; **adds story, at a high price in reading** when it adds beats but costs more than that; **costs story** when Test 5 has fewer beats with it on, beyond chance; **swaps other story for its own lines** when the beats in all do not move beyond chance, but its own war beat rises and the other beats fall, both beyond chance; **only adds reading** when the beats do not move and the words rise beyond chance; **no clear effect either way** when neither moves beyond chance.`, ``);
  L.push(`![What each switch adds](switches.svg)`, ``);
  L.push(`The same switches, player by player (beats per game it adds, then words per season):`, ``);
  head("Switch", ...PLAYER_IDS.flatMap((p) => [`${playerName(p)}: beats`, "words"]));
  for (const w of ELEVEN) {
    row(md(switchName(w)), ...PLAYER_IDS.flatMap((p) => { const a = armSum(of("test5", p)), b = armSum(of(`off-${w}`, p)); return [sg(mean(a.beats) - mean(b.beats)), sg(mean(a.words) - mean(b.words), f0)]; }));
  }
  L.push(``);
  L.push(`![Beats per season](beats-by-season.svg)`, ``);
  head("Season", ...main.flatMap((a) => [`${armName(a)}: beats`, "games going"]));
  const ps = main.map((a) => { const rs = of(a).filter((r) => !r.problems.length); return Array.from({ length: SEASONS }, (_, i) => { const g = rs.filter((r) => r.played > i); return [g.length ? sum(g.map((r) => r.beats.filter((b) => b.season === i).length)) / g.length : 0, g.length]; }); });
  for (let i = 0; i < SEASONS; i++) row(i + 1, ...ps.flatMap((x) => [f2(x[i][0]), x[i][1]]));
  L.push(``);

  // The six games
  const { best, dull } = pickGames(recs);
  L.push(`## The six games retold`, ``, `From Test 5's games: for each player, the game with the best story score and, among the games that ran all ${SEASONS} seasons, the game with the fewest beats (a game cut short by the ruler's death has few beats only because it is short). The story score counts each kind of beat at most twice (a purge of nine deaths is one story told nine times) and adds one for each person (not you) in two kinds of beat or more, up to three. Ties for the best go to more war beats, then fewer words; for the dullest, to the longer quiet stretch. Each has a sheet with its beats and the game's own chronicle.`, ``);
  headL([0, 1, 6, 7, 8], "", "Player", "Seed", "Beats", "Story score", "War beats", "Ended", "Sheet", "Replay");
  [...best.map((r) => ["Best", r] as const), ...dull.map((r) => ["Dullest", r] as const)].forEach(([label, r]) => row(label, playerName(r.player), r.seed, r.beats.length, storyScore(r), warCount(r), endText(r), `[sheet](sheets/${sheetName(r)})`, `\`${replayCmd(r)}\``));
  L.push(``);
  writeFileSync(`${out}/results.md`, L.join("\n"));

  // games.md: every Test 5 game
  const G: string[] = [`# Story metrics, round two: every Test 5 game`, ``, `${of("test5").length} games of Test 5, ${SEASONS} seasons each, written by \`node scripts/story-metrics-2.ts\`. The numbers are in [results.md](results.md). Replay any game of any arm with \`node scripts/story-metrics-2.ts --one ARM:PLAYER:SEED\`; the arms are ${ARMS.map((a) => `\`${a.id}\``).join(", ")}.`, ``];
  for (const p of PLAYER_IDS) {
    G.push(`## ${capital(playerName(p))}`, ``, `| Seed | Ended | Beats | War beats | First ten seasons | Story score | Kinds | Longest quiet | Words a season |`, `| ---: | --- | ---: | ---: | ---: | ---: | --- | --- | ---: |`);
    for (const r of of("test5", p)) G.push(`| ${r.seed} | ${endText(r)} | ${r.beats.length} | ${warCount(r)} | ${r.firstTen} | ${storyScore(r)} | ${kindsText(r)} | ${r.quiet.length ? `${r.quiet.length} (seasons ${r.quiet.from + 1} to ${r.quiet.from + r.quiet.length})` : "none"} | ${f0(wordsPS(r))} |`);
    G.push(``);
  }
  writeFileSync(`${out}/games.md`, G.join("\n"));
  writeFileSync(`${out}/beats-by-arm.svg`, armChart(recs));
  writeFileSync(`${out}/switches.svg`, switchChart(sw));
  writeFileSync(`${out}/beats-by-season.svg`, seasonChart(recs));

  // A sheet for each of the six games: its beats and the game's own chronicle, to retell from.
  mkdirSync(`${out}/sheets`, { recursive: true });
  const t5 = armById("test5")!;
  for (const [why, r] of [...best.map((r) => ["the best story score among this player's Test 5 games", r] as const), ...dull.map((r) => [`the fewest beats among this player's Test 5 games that ran all ${SEASONS} seasons`, r] as const)]) {
    const p = play(t5, r.player, r.seed), s = p.s;
    const S: string[] = [`# ${capital(playerName(r.player))}, seed ${r.seed}`, ``, `Test 5, ${SEASONS} seasons at most: ${why}. Ended: ${endText(r)}${s.over && r.endSeason >= 0 ? ` (${md(s.over.text)})` : ""}.`, ``];
    S.push(`Replay: \`${replayCmd(r)}\` (add \`--log\` for every line the player saw).`, ``);
    S.push(`**${r.beats.length} beats** (story score ${storyScore(r)}): ${kindsText(r)}. **Longest quiet stretch:** ${r.quiet.length ? `${r.quiet.length} seasons, ${seasonName(p.s0 + r.quiet.from)} to ${seasonName(p.s0 + r.quiet.from + r.quiet.length - 1)}` : "none"}. **Words read per season:** ${f0(wordsPS(r))}.`, ``, `## The beats`);
    let last = -1;
    for (const b of r.beats) { if (b.season !== last) { last = b.season; S.push(``, `**Season ${b.season + 1}, ${seasonName(p.s0 + b.season)}**`, ``); } S.push(`- ${kindName(b.kind)}: ${md(b.text)}.`); }
    S.push(``, `## The game's own chronicle`, ``, `As the game tells it in the story view, up to the last season played.`, ``);
    const book = storyBook(s, Math.min(s.over ? s.over.season : s.season - 1, p.s0 + SEASONS - 1));
    for (const x of book.seasons) if (x.season >= p.s0) S.push(`**Season ${x.season - p.s0 + 1}, ${x.name}.** ${x.paragraphs.map(md).join(" ")}`, ``);
    if (book.ending && s.over && r.endSeason >= 0) S.push(`**The end.** ${md(book.ending)}`, ``);
    writeFileSync(`${out}/sheets/${sheetName(r)}`, S.join("\n"));
  }
  process.stderr.write(`Wrote results.md, games.md, three charts and six sheets to ${out}.\n`);
}

// ---------- The command line ----------
const argv = process.argv;
const opt = (k: string, d: string) => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : d; };
const self = fileURLToPath(import.meta.url);
if (import.meta.url === `file://${process.argv[1]}`) {
  if (argv.includes("--part")) {
    // A child process: plays every game whose number in the list falls to it, and writes one record per line.
    const [k, n] = opt("--part", "0/1").split("/").map(Number);
    const N = Number(opt("--games", "150"));
    let i = 0;
    for (const a of ARMS) for (const p of PLAYER_IDS) for (let seed = 1; seed <= N; seed++, i++) if (i % n === k) process.stdout.write(JSON.stringify(record(a.id, p, seed)) + "\n");
  } else if (argv.includes("--one")) {
    const [a, p, seedS] = opt("--one", "").split(":");
    const arm = armById(a), seed = Number(seedS);
    if (!arm) { console.error(`Unknown arm "${a}". Try one of: ${ARMS.map((x) => x.id).join(", ")}.`); process.exit(2); }
    if (!PLAYERS.some((x) => x.id === p)) { console.error(`Unknown player "${p}". Try careful, patron or tyrant.`); process.exit(2); }
    const r = record(arm.id, p, seed), pl = play(arm, p, seed);
    console.log(`${arm.name}, played by ${PLAYERS.find((x) => x.id === p)!.name}, seed ${seed}, ${SEASONS} seasons at most.`);
    console.log(`Ended: ${endText(r)}. ${r.beats.length} beats (${warCount(r)} war beats). Longest quiet stretch: ${r.quiet.length} seasons. Words read per season: ${f0(wordsPS(r))}. Choices per season: ${f1(choicesPS(r))}.${r.problems.length ? ` Problems: ${r.problems.join("; ")}.` : ""}\n`);
    let last = -1;
    for (const b of r.beats) { if (b.season !== last) { last = b.season; console.log(`${seasonName(pl.s0 + b.season)} (season ${b.season + 1})`); } console.log(`  ${kindName(b.kind)}: ${b.text}.`); }
    if (argv.includes("--log")) {
      let season = -1;
      for (const e of seen(pl.s).filter((x) => x.season >= pl.s0 && x.season < pl.s0 + SEASONS)) { if (e.season !== season) { season = e.season; console.log(`\n== ${seasonName(season)} ==`); } console.log(e.text); }
    }
  } else if (argv.includes("--from")) {
    // Rewrite every file from records saved with --json, without playing again (the sheets still replay their games).
    const recs: GameRec[] = JSON.parse(readFileSync(opt("--from", ""), "utf8"));
    const out = opt("--out", "docs/playtests/2026-12-19-story-metrics-2");
    mkdirSync(out, { recursive: true });
    writeReport(out, recs, Math.max(...recs.map((r) => r.seed)));
  } else {
    const N = Number(opt("--games", "150")), W = Number(opt("--workers", String(availableParallelism())));
    const out = opt("--out", "docs/playtests/2026-12-19-story-metrics-2");
    const t0 = performance.now();
    process.stderr.write(`Playing ${(N * PLAYER_IDS.length * ARMS.length).toLocaleString("en-US")} games of ${SEASONS} seasons on ${W} processes...\n`);
    const recs: GameRec[] = [];
    await Promise.all(Array.from({ length: W }, (_, k) => new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, [self, "--part", `${k}/${W}`, "--games", String(N)], { stdio: ["ignore", "pipe", "inherit"] });
      let buf = "";
      child.stdout.on("data", (d) => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { recs.push(JSON.parse(buf.slice(0, i))); buf = buf.slice(i + 1); } });
      child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`part ${k} exited with ${code}`))));
    })));
    process.stderr.write(`Played in ${((performance.now() - t0) / 1000).toFixed(0)} s.\n`);
    const ai = (id: string) => ARMS.findIndex((a) => a.id === id);
    recs.sort((a, b) => ai(a.arm) - ai(b.arm) || PLAYER_IDS.indexOf(a.player) - PLAYER_IDS.indexOf(b.player) || a.seed - b.seed);
    mkdirSync(out, { recursive: true });
    const json = opt("--json", "");
    if (json) writeFileSync(json, JSON.stringify(recs) + "\n");
    writeReport(out, recs, N);
    process.stderr.write(`Done in ${((performance.now() - t0) / 1000).toFixed(0)} s.\n`);
  }
}
