// The bug hunt: plays thousands of seeded games with the rule switches in odd mixes and with players who do strange
// things, checks the game after every season, and lists every way it breaks. Report only: it changes no rule, no data
// and no other script. Every game is fixed by its setup, its player and its seed, so any game replays exactly.
//   node scripts/bug-hunt.ts                                  the full run (about 20,000 games) and the findings
//   node scripts/bug-hunt.ts --scale 0.1                      a tenth of the games, for a quick look
//   node scripts/bug-hunt.ts --one island:standard:clues+feud --player chaos --seed 17
//                                                             replay one game and print every problem it hits
//   node scripts/bug-hunt.ts --shrink                         shrink each distinct failure in the last run's findings
//   node scripts/bug-hunt.ts --list-setups                    print the setups the full run plays, and stop
// A setup is written scenario:tuning:switches (switches joined by "+", or "none"), or preset:<id> for a preset,
// or preset:<id>+<switch>+<switch> for a preset with switches added.
// Writes findings.json, findings.md and runs.md to --out (default docs/playtests/2026-12-19-bug-hunt). The files
// depend only on the code, the data and the options, so a rerun writes the same files; times go to the console.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  startGame, act, chooseEvent, refuseRequest, endSeason, replay, logDigest, menu, preview, secondOptions, thirdOptions,
  openEvents, presetOpts, presetById, DATA, PRESETS, SWITCHES, PACKAGES, OFFICES, SEATS, seatHolder, allScenes, pendingScene,
  pendingChoice, storyBook, fullChronicle, carthageBook, PLAYER, guestPool,
} from "../src/core/index.ts";
import type { GameState, Args, GameOpts } from "../src/core/index.ts";
import { checkSwitches } from "../src/core/switches.ts";
import { freeAction } from "../src/core/actions.ts";
import { botRandom } from "../src/core/bots.ts";
import { PLAYERS } from "./playtest.ts";
import { brokenState } from "./sim-check.ts";

// ---------- Setups ----------
export interface Setup { scenario: "citadel" | "island"; tuning: string; switches: string[]; preset?: string }
const SW_IDS = SWITCHES.map((w) => w.id);
export function specOf(x: Setup): string {
  if (x.preset) {
    const base = presetOpts(x.preset).switches ?? [];
    const extra = x.switches.filter((w) => !base.includes(w));
    return `preset:${x.preset}${extra.length ? "+" + extra.join("+") : ""}`;
  }
  return `${x.scenario}:${x.tuning}:${x.switches.length ? x.switches.join("+") : "none"}`;
}
export function setupOf(spec: string): Setup {
  if (spec.startsWith("preset:")) {
    const [id, ...extra] = spec.slice(7).split("+");
    const o = presetOpts(id);
    return { scenario: (o.scenario ?? "citadel") as Setup["scenario"], tuning: o.tuning, switches: checkSwitches([...(o.switches ?? []), ...extra]), preset: id };
  }
  const [scenario, tuning, sw] = spec.split(":");
  return { scenario: scenario as Setup["scenario"], tuning, switches: checkSwitches(!sw || sw === "none" ? [] : sw.split("+")) };
}
const optsOf = (x: Setup): GameOpts => ({ scenario: x.scenario, switches: x.switches, ...(x.preset ? { preset: x.preset } : {}) });

// What each switch touches, for the pairs (a switch can touch more than one thing). Read from each switch's summary.
export const AREAS: Record<string, string[]> = {
  war: ["armiesBreak", "bargainDisgraces", "commission", "warFocus", "townBoards", "armySupply", "carthageStays", "aweNeedsMarch", "battlePlate", "evenBattles", "battleScenes", "groundChoice", "contingents", "guardBattleOnly", "libyaCrossing", "test5Fixes", "carthageHolds"],
  board: ["contestedBoard", "council", "escalation", "feud", "coalition", "quarrels", "petitionOffers", "devotedHoldsBack", "assemblyDebates", "secrets", "dinners", "townBoards", "commission"],
  plots: ["clues", "truerWhispers", "partialBlows", "plotsBreak", "crisisScenes", "falseRumors", "secrets", "feud", "coalition", "devotedHoldsBack", "exile", "exileStart", "guardBattleOnly", "escalation"],
  carthage: ["carthageChronicle", "carthageHolds", "libyaSpared", "carthageStays", "carthageReturns", "friendsAbroad", "libyaCrossing", "aweNeedsMarch", "warFocus", "fleets", "falseRumors"],
  sea: ["convoys", "fleets", "libyaCrossing", "friendsAbroad", "carthageReturns", "armySupply"],
  purse: ["purseDry", "mintHabit", "greatWorks", "convoys", "petitionOffers", "variedOpening", "storyChronicle", "dinners"],
  // Added 2026-12-29 for the switches made since the first hunt (conquest, the court and its ties, the cost of tyranny).
  conquest: ["townFates", "newcomers", "payInLand", "scarredMap", "theodorusMirror", "cityBread", "citySeized", "nightAssault", "freedmen", "townCasts", "reckoning", "armySupply", "ownMan"],
  court: ["ties", "patrons", "marriageHouses", "nemesisShown", "circle", "ownMan", "householdPays", "contestedBoard", "feud", "dinners", "wiseGuests", "plotsBreak"],
  ruler: ["twoBonds", "strain", "scars", "yourTable", "beliefs", "yourNature", "wiseGuests", "tyrantsBook", "cityLife", "prophecy", "rosyReports", "reckoning", "householdPays", "theodorusMirror", "citySeized"],
};
for (const id of SW_IDS) if (!Object.values(AREAS).some((l) => l.includes(id))) throw new Error(`switch ${id} is in no area`);
for (const l of Object.values(AREAS)) for (const id of l) if (!SW_IDS.includes(id)) throw new Error(`unknown switch ${id} in an area`);

export function pairs(): [string, string][] {
  const out = new Map<string, [string, string]>();
  for (const l of Object.values(AREAS)) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const [a, b] = SW_IDS.indexOf(l[i]) < SW_IDS.indexOf(l[j]) ? [l[i], l[j]] : [l[j], l[i]];
    out.set(`${a}+${b}`, [a, b]);
  }
  return [...out.values()].sort((x, y) => SW_IDS.indexOf(x[0]) - SW_IDS.indexOf(y[0]) || SW_IDS.indexOf(x[1]) - SW_IDS.indexOf(y[1]));
}

// ---------- Players ----------
type R = () => number;
interface Player { id: string; summary: string; play: (s: GameState, r: R, g: GameNotes) => void }
interface GameNotes { fixed?: string; problems: Problem[]; season: number; masher?: boolean }
const pick = <T>(xs: T[], r: R) => xs[Math.floor(r() * xs.length)];
const shuffle = <T>(xs: T[], r: R) => { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const MAX_ACTS = 20; // more paid actions than this in one season means an action costs nothing and can be repeated
type Chooser = (n: number, r: R) => number; // which of n options to take
const atRandom: Chooser = (n, r) => Math.floor(r() * n), last: Chooser = (n) => n - 1, first: Chooser = () => 0;

// A legal move built by the chooser: an action, then its target, second and third choice. The menu's own blocked flag
// and preview decide what is legal, as in the browser.
function moveBy(s: GameState, r: R, ch: Chooser, only?: string): { a: string; args: Args } | null {
  let items = menu(s).filter((m) => !m.blocked && (!only || m.id === only));
  for (let tries = 0; tries < 25 && items.length; tries++) {
    const m = items[ch(items.length, r)];
    const args: Args = {};
    if (m.targets) { if (!m.targets.length) { items = items.filter((x) => x !== m); continue; } args.target = m.targets[ch(m.targets.length, r)].value; }
    const sec = secondOptions(s, m.id, args); if (sec.length) args.second = sec[ch(sec.length, r)].value;
    const th = thirdOptions(s, m.id, args); if (th.length) args.option = th[ch(th.length, r)].value;
    if (m.id === "hostDinner") { const pool = guestPool(s).filter((p) => p.id !== args.target); args.option = (ch === atRandom ? shuffle(pool, r) : ch === last ? pool.slice().reverse() : pool).slice(0, 3).map((p) => p.id).join(","); }
    if (preview(s, m.id, args).ok) return { a: m.id, args };
    if (ch !== atRandom) items = items.filter((x) => x !== m); // a fixed chooser would pick the same thing again
  }
  return null;
}
// Every move goes through act(); a move the preview called legal must be taken.
function take(s: GameState, g: GameNotes, a: string, args: Args) {
  const before = s.inputs.length;
  const res = act(s, a, args);
  if (!res?.ok) problem(g, "an action the menu offered was refused", `${a} ${JSON.stringify(args)} was offered and previewed as legal, then refused: "${res?.error}"`);
  else if (s.inputs.length !== before + 1) problem(g, "an action left no record", `${a} worked but did not add one input`);
  return !!res?.ok;
}
function actBy(s: GameState, r: R, g: GameNotes, ch: Chooser, stopShare = 0) {
  let n = 0;
  while (!s.over && n++ < MAX_ACTS * 2) {
    if (stopShare && r() < stopShare) break;
    if (s.slots < 1 && !menu(s).some((m) => !m.blocked)) break;
    const mv = moveBy(s, r, ch);
    if (!mv) break;
    if (!take(s, g, mv.a, mv.args)) break;
  }
}
function answerBy(s: GameState, r: R, ch: Chooser, share = 1) {
  for (const ev of openEvents(s)) {
    if (r() > share) continue;
    const ok = ev.choices.filter((c) => !c.blocked);
    if (ok.length) chooseEvent(s, ev.inst.uid, ok[ch(ok.length, r)].id);
  }
}
// The scenes that stop the game (battles, plot judgements, crises, debates, the Libyan landing), answered the way the
// browser's scene frame does it (ui/components/scene.ts).
function scenesBy(s: GameState, r: R, g: GameNotes, ch: Chooser) {
  const answers: Record<string, number> = {}; // answers given to each scene: one scene can chain into the next
  for (let i = 0; i < 60 && !s.over; i++) {
    const cur = pendingScene(s) ?? pendingChoice(s);
    if (cur && (answers[cur.id] = (answers[cur.id] ?? 0) + 1) > 12) break;
    const ps = pendingScene(s);
    if (ps?.stage === "choose") {
      const o = ps.turn?.options ?? [];
      if (!o.length) { problem(g, "a battle scene offers nothing to choose", `scene "${ps.title}" waits for a choice but has no options`); return; }
      const refuse = (s.switches ?? []).includes("groundChoice") && r() < 0.15;
      if (!take(s, g, "sceneFight", { target: o[ch(o.length, r)].id, second: refuse ? "refuse" : "fight" })) return;
      continue;
    }
    if (ps?.stage === "after") {
      const o = ps.options ?? [];
      if (!o.length) { problem(g, "a battle scene offers nothing to choose", `scene "${ps.title}" waits for its end but has no options`); return; }
      if (!take(s, g, "sceneAfter", { target: o[ch(o.length, r)].id })) return;
      continue;
    }
    const pc = pendingChoice(s) as any;
    if (pc) {
      const o = pc.choices as { id: string; action: string }[];
      const c = o[ch(o.length, r)];
      if (!take(s, g, c.action, { target: c.id, second: pc.id })) return;
      continue;
    }
    return;
  }
  const still = pendingScene(s) ?? pendingChoice(s);
  if (still && !s.over && (answers[still.id] ?? 0) > 12) problem(g, "a scene cannot be closed", `after twelve answers the scene "${still.title}" (${still.kind}) still waits`);
}
const ACT_IDS = (s: GameState) => menu(s).map((m) => m.id);
const fromPlaytest = (id: string): Player => {
  const p = PLAYERS.find((x) => x.id === id)!;
  return { id, summary: p.summary, play: (s, r) => {
    const atStart = new Set(openEvents(s).map((ev) => ev.inst.uid));
    p.answer(s, r, undefined); p.act(s, r);
    const fresh = s.over ? [] : openEvents(s).filter((ev) => !atStart.has(ev.inst.uid));
    if (fresh.length) p.answer(s, r, new Set(fresh.map((ev) => ev.inst.uid)));
  } };
};
export const HUNT_PLAYERS: Player[] = [
  ...["idle", "random", "careful", "carefulDice", "patron", "tyrant", "hoarder"].map(fromPlaytest),
  { id: "chaos", summary: "The random player, and more: also answers every scene (battles, judgements, crises, debates) at random, gives standing orders, refuses petitions at random, and sometimes ends a season with actions left.", play: (s, r, g) => {
    for (const q of s.requests.slice()) if (r() < 0.3) refuseRequest(s, q.id);
    answerBy(s, r, atRandom, 0.9); scenesBy(s, r, g, atRandom); actBy(s, r, g, atRandom, 0.06); scenesBy(s, r, g, atRandom); answerBy(s, r, atRandom);
  } },
  { id: "same", summary: "Weird: picks one action at the start of the game and does only that, every season, with its first target and first options; answers every matter with its first choice.", play: (s, r, g) => {
    g.fixed ??= (() => { const ids = ACT_IDS(s).filter((x) => x !== "endSeason"); return ids[Math.floor(r() * ids.length)]; })();
    answerBy(s, r, first);
    let n = 0;
    while (!s.over && n++ < MAX_ACTS * 2) { const mv = moveBy(s, r, first, g.fixed); if (!mv || !take(s, g, mv.a, mv.args)) break; }
  } },
  { id: "last", summary: "Weird: always picks the last choice: the last action on the menu with its last target and options, the last answer to every matter and every scene, and grants every petition by never refusing.", play: (s, r, g) => {
    answerBy(s, r, last); scenesBy(s, r, g, last); actBy(s, r, g, last); scenesBy(s, r, g, last); answerBy(s, r, last);
  } },
  { id: "first", summary: "Weird: always picks the first choice, in the same way as the last-choice player.", play: (s, r, g) => {
    answerBy(s, r, first); scenesBy(s, r, g, first); actBy(s, r, g, first); scenesBy(s, r, g, first); answerBy(s, r, first);
  } },
  { id: "masher", summary: "Weird: a button masher. Sends nonsense (unknown actions, wrong targets, answers to matters that do not exist, the same petition refused twice, the season ended twice), repeats every free order many times, then plays at random. Nonsense must change nothing.", play: (s, r, g) => {
    g.masher = true;
    const junk: (() => unknown)[] = [
      () => act(s, "noSuchAction", {}),
      () => { const m = menu(s).filter((x) => x.targets?.length); if (m.length) act(s, pick(m, r).id, { target: "nobody", second: "nothing", option: "x" }); }, // only actions that take a target: others ignore it
      () => chooseEvent(s, "noSuchEvent", "x"),
      () => { const ev = openEvents(s)[0]; if (ev) chooseEvent(s, ev.inst.uid, "noSuchChoice"); },
      () => act(s, "sceneFight", { target: "x", second: "fight" }),
      () => act(s, "plotChoice", { target: "x", second: "noScene" }),
    ];
    for (const j of junk) {
      const before = JSON.stringify(s);
      j();
      if (JSON.stringify(s) !== before) problem(g, "nonsense input changed the game", `${j.toString().replace(/\s+/g, " ").slice(6, 90)} changed the saved game`);
    }
    // Refusing a petition that is already gone must do nothing either.
    const q = s.requests[0];
    if (q) { refuseRequest(s, q.id); const before = JSON.stringify(s); refuseRequest(s, q.id); if (JSON.stringify(s) !== before) problem(g, "nonsense input changed the game", "refusing a petition that was already refused changed the saved game (an input is recorded that does nothing)"); }
    for (const id of ["groundWish", "fleetOrder", "fleetRowers", "battlePlan"]) for (let k = 0; k < 6; k++) { const mv = moveBy(s, r, atRandom, id); if (mv) take(s, g, mv.a, mv.args); }
    answerBy(s, r, atRandom); scenesBy(s, r, g, atRandom); actBy(s, r, g, atRandom); scenesBy(s, r, g, atRandom);
  } },
];
export const playerById = (id: string) => HUNT_PLAYERS.find((p) => p.id === id)!;
const playerIndex = (id: string) => [...id].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7);

// ---------- Problems ----------
export interface Problem { kind: string; text: string; season: number }
function problem(g: GameNotes, kind: string, text: string, season = g.season) { g.problems.push({ kind, text: text.slice(0, 400), season }); }

// Words a player must never see.
const ID_WORDS = new Set<string>();
for (const a of DATA.actions as any[]) ID_WORDS.add(a.id);
for (const w of SWITCHES) ID_WORDS.add(w.id);
for (const p of PRESETS) ID_WORDS.add(p.id);
const BAD_TEXT: [RegExp, string][] = [
  [/\bundefined\b/, "the word undefined"], [/\bNaN\b/, "NaN"], [/\[object/, "[object ...]"], [/\bInfinity\b/, "Infinity"], [/\bnull\b/, "the word null"],
  [/\{[a-zA-Z_.]+\}/, "an unfilled {slot}"], [/\$\{/, "an unfilled ${...}"],
  [/\b[a-z]+[A-Z][A-Za-z]*\b/, "a code-style id (camelCase)"], [/\b(?:c|h|p|e|q|scene|plot|req|secret|army)\d+(?:_\d+)*\b/, "a code-style id (letters and a number)"],
  [/\b[a-z]+_[a-z_]+\b/, "a code-style id (snake_case)"], [/\bcarthage:[a-z]/, "a code-style id (carthage:...)"],
  [/\d\.\d{2,}/, "a raw decimal number"], [/\b(?:mood|lean|fear|rank|standing|stage|dug|level|opinion|weight)\s+-?\d\b/i, "a raw number where a word belongs"],
  [/\(now -\d/, "a negative amount"], [/\s{2,}\S/, "a double space"], [/ [,.;:!?](?:\s|$)/, "a space before a stop"], [/(?<!\.)\.\.(?!\.)/, "two full stops"],
];
// Where a line is shown, in a few words, for the kind of a failure: "a log line", "a matter", "a scene", and so on.
const areaOf = (where: string) => where.replace(/^(log line|matter|scene|action name|a target|why|council briefing|the ending|the chronicle|the story book|Carthage's chronicle).*$/, "$1").replace(/^a target$/, "the menu's targets").replace(/^action name$/, "the menu").replace(/^why$/, "the menu's reasons");
function textProblems(raw: unknown, where: string, out: Problem[], season: number, names: Set<string>) {
  if (typeof raw !== "string") return;
  let t: string = raw;
  const area = areaOf(where);
  // "(Diodorus 14.14 to 14.18, 14.40)" and "Diodorus 13.75.8" are citations, not raw numbers; so is any book, chapter and line.
  t = t.replace(/\([^()]*\b[A-Z][a-z]+\.? \d+[^()]*\)/g, "(Source)").replace(/\b[A-Z][a-z]+\.? \d+(?:\.\d+)+(?:[-–]\d+(?:\.\d+)*)?/g, "Source").replace(/\b\d+\.\d+\.\d+\b/g, "Source");
  for (const [re, what] of BAD_TEXT) {
    if (what === "a raw number where a word belongs" && /\(roll/.test(where)) continue; // a roll's line reads "label -4 next label"
    const m = t.match(re);
    if (!m) continue;
    if (what.startsWith("a code-style id (camelCase)") && !looksLikeId(m[0], t)) continue;
    const detail = what === "a raw number where a word belongs" ? ` "${m[0].replace(/-?\d+/, "#").toLowerCase()}"` : "";
    out.push({ kind: `player-facing text shows ${what}${detail} (in ${area})`, text: `${where}: "${t.slice(0, 220)}" [${m[0]}]`, season });
  }
  // A lowercase id of a person or a place where a name belongs ("leptines", "syracuse").
  for (const w of t.match(/\b[a-z][a-zA-Z]+\b/g) ?? []) if (names.has(w)) { out.push({ kind: `player-facing text shows a name in lower case, as its code id (in ${area})`, text: `${where}: "${w}" in "${t.slice(0, 200)}"`, season }); break; }
}
// camelCase words that are real words in plain English text are rare; ids are the ones the game itself uses, or any
// word with an inner capital that is not a known name like "McCarthy".
function looksLikeId(w: string, _t: string) { return ID_WORDS.has(w) || /^[a-z]+[A-Z]/.test(w); }
function walkStrings(v: unknown, path: string, f: (t: string, path: string) => void, depth = 0) {
  if (depth > 12 || v == null) return;
  if (typeof v === "string") return f(v, path);
  if (Array.isArray(v)) { v.forEach((x, i) => walkStrings(x, `${path}[${i}]`, f, depth + 1)); return; }
  if (typeof v === "object") for (const [k, x] of Object.entries(v)) if (!["id", "face", "art", "kind", "stage", "at", "a", "b", "seat", "who", "by", "foe", "holder", "action", "value", "tpl", "about", "known", "faces", "plot", "uid", "inst", "def", "roles", "args", "choices_ids", "source", "card", "settle", "part", "stance", "rule", "tone", "from"].includes(k)) walkStrings(x, `${path}.${k}`, f, depth + 1);
}

// The words of a scene that the scene frame shows (ui/components/scene.ts).
function sceneTexts(sc: any): [string, string][] {
  const out: [string, string][] = [];
  const put = (t: unknown, p: string) => { if (typeof t === "string") out.push([t, p]); };
  for (const k of ["title", "result", "ask", "mark"]) put(sc[k], k);
  (sc.beats ?? []).forEach((b: unknown, i: number) => put(b, `beat ${i + 1}`));
  for (const o of [...(sc.options ?? []), ...(sc.turn?.options ?? []), ...(sc.choices ?? [])]) { put(o.label, "an option"); put(o.note, "an option's note"); }
  for (const x of sc.speakers ?? []) { put(x.name, "a speaker"); put(x.line, "a speaker's line"); }
  if (sc.turn) { put(sc.turn.text, "the turning point"); put(sc.turn.why, "the turning point's reason"); }
  if (sc.ground) { put(sc.ground.name, "the ground"); put(sc.ground.line, "the ground"); }
  for (const side of ["mine", "theirs"]) for (const m of sc.plate?.[side] ?? []) put(m.label, "the battle plate");
  put(sc.plate?.mineName, "the battle plate"); put(sc.plate?.theirName, "the battle plate");
  return out;
}

// ---------- One game, checked after every season ----------
type Rec = Record<string, number>;
export interface GameResult {
  spec: string; player: string; seed: number; seasons: number; end: string; problems: Problem[]; slow?: { season: number; ms: number; median: number }[];
  runs?: Record<string, number>; // each kind: the most seasons in a row it was seen
}
// The most seasons in a row each kind of problem was seen in one game.
function runsOf(ps: Problem[]): Record<string, number> {
  const by: Record<string, Set<number>> = {};
  for (const p of ps) (by[p.kind] ??= new Set()).add(p.season);
  const out: Record<string, number> = {};
  for (const [k, set] of Object.entries(by)) { let best = 0; for (const x of set) if (!set.has(x - 1)) { let n = 1; while (set.has(x + n)) n++; best = Math.max(best, n); } out[k] = best; }
  return out;
}
const statusOf = (s: GameState, id: string): string | undefined => (s.people[id] ? s.people[id].status : s.census?.people[id] ? (s.census.people[id].alive ? "free" : "dead") : undefined);
const goneStatus = (st: string | undefined) => st === "dead" || st === "absent"; // absent: not yet in the story

function seasonChecks(s: GameState, g: GameNotes, deadBefore: Set<string>, outBefore: Set<string>, logFrom: number, names: Set<string>, scenesSeen: Set<string>) {
  const season = g.season, P = (kind: string, text: string) => problem(g, kind, text, season);
  for (const b of brokenState(s)) P(`broken state (the game's own check): ${b.replace(/-?\d+(\.\d+)?/g, "#").replace(/\b(c|h)#\b/g, "someone")}`, b);
  // Amounts below zero anywhere in the state.
  const neg = (v: unknown, path: string, depth = 0): void => {
    if (depth > 8 || v == null || typeof v !== "object") return;
    for (const [k, x] of Object.entries(v)) {
      if (typeof x === "number" && x < 0 && /^(silver|grain|men|food|mercs|levy|ships|purse|strength|upkeep|owed|guard|walls|land|amount|delivered|slots|blockedSlots)$/.test(k)) P(`an amount below zero: ${k}`, `${path}.${k} = ${x}`);
      else if (typeof x === "number" && !Number.isFinite(x)) P("a number that is not a number (NaN or Infinity) in the state", `${path}.${k} = ${x}`);
      else if (typeof x === "object" && !["log", "inputs", "census", "chapters", "memory"].includes(k)) neg(x, `${path}.${k}`, depth + 1);
    }
  };
  neg(s, "s");
  // Seats and offices: each held by a living man in the city, and the two records of a seat agree.
  const seatHeld = (seat: string, id: string | null | undefined) => {
    if (!id || id === PLAYER) return;
    const st = statusOf(s, id);
    if (st === undefined) P(`a seat held by a man who does not exist: ${seat}`, `${seat} held by ${id}`);
    else if (goneStatus(st) && !s.over) P(`a dead man holds a seat: ${seat}`, `${seat} held by ${id} (${st})`);
    else if ((st === "outside" || st === "held") && !s.over) P(`an exiled or jailed man holds a seat: ${seat} (${st})`, `${seat} held by ${id}, whose status is ${st}${s.people[id]?.where ? `, ${s.people[id].where}` : ""}`);
  };
  for (const o of OFFICES) seatHeld(`office ${o}`, s.offices[o]);
  if (s.board) {
    seatHeld("board captain", s.board.captain);
    for (const x of SEATS) { const bs = s.board.seats[x]; if (bs && bs.holder !== seatHolder(s, x)) P(`two holders for one seat: ${x}`, `the board says ${bs.holder ?? "no one"} holds ${x}, the offices say ${seatHolder(s, x) ?? "no one"}`); }
    for (const [city, id] of Object.entries(s.board.commands ?? {})) seatHeld(`command of ${city}`, id);
  }
  if (s.council) for (const [seat, id] of Object.entries(s.council.seats)) if (id && !s.over) { const st = statusOf(s, id); if (st === "outside" || st === "held") P(`an exiled or jailed man holds a seat: council ${seat} (${st})`, `council seat ${seat} held by ${id} (${st})`); }
  // A dead keeper of the citadel is allowed for (commission.ts keeperValue: "no one keeps the citadel"), and a campaign
  // whose army is gone ends at the season's end (the homecoming), so neither is checked; a dead leader not marked lost is.
  if (s.campaign && !s.over) {
    const id = s.campaign.leader;
    if (id && id !== PLAYER && goneStatus(statusOf(s, id)) && !s.campaign.lost) P("a dead man holds a seat: campaign leader", `the campaign's leader ${id} is ${statusOf(s, id)}`);
  }
  // Plots: no dead, jailed or missing leader.
  for (const pl of s.plots) {
    const st = statusOf(s, pl.leader);
    if (st === undefined || goneStatus(st) || st === "held") P(`a dead, jailed or missing man leads a plot (${st ?? "missing"})`, `plot ${pl.id} led by ${pl.leader} (${st ?? "missing"})`);
    if (!pl.members.includes(pl.leader)) P("a plot's leader is not among its members", `plot ${pl.id}: leader ${pl.leader}, members ${pl.members.join(", ")}`);
    if (new Set(pl.members).size !== pl.members.length) P("a man sworn twice into one plot", `plot ${pl.id}: ${pl.members.join(", ")}`);
  }
  const inPlots = s.plots.flatMap((p) => p.members);
  if (new Set(inPlots).size !== inPlots.length) P("a man in two plots at once", inPlots.filter((x, i) => inPlots.indexOf(x) !== i).join(", "));
  // Armies: one place, a living commander, a known side.
  if (s.island) {
    const ids = s.island.armies.map((a) => a.id);
    if (new Set(ids).size !== ids.length) P("an army in two places (two armies with one id)", ids.join(", "));
    for (const a of s.island.armies) {
      if (!a.commander) P(`an army with no commander (${a.side})`, `army ${a.id} at ${a.at}`);
      else if (a.side === "syracuse" && a.commander !== PLAYER) { const st = statusOf(s, a.commander); if (st === undefined || goneStatus(st)) P("an army led by a dead or missing man (yours)", `army ${a.id} led by ${a.commander} (${st ?? "missing"})`); }
      else if (a.side === "carthage") { const cp = s.island.carthage.people[a.commander]; if (!cp || cp.status === "dead") P("an army led by a dead or missing man (Carthage's)", `army ${a.id} led by ${a.commander} (${cp?.status ?? "missing"})`); }
      if (a.siege && !s.island.cities[a.siege]) P("an army besieges a town that does not exist", `army ${a.id} besieges ${a.siege}`);
      if (a.siege && a.siege !== a.at) P("an army besieges a town it is not at", `army ${a.id} at ${a.at} besieges ${a.siege}`);
    }
    for (const c of Object.values(s.island.cities)) if (!c.side) P("a town with no side", c.id);
  }
  // The dead and the exiled do not act, speak or vote.
  for (const e of s.log.slice(logFrom)) {
    if (!e.visible || e.kind === "chronicle") continue;
    if (deadBefore.has(e.actor)) P(`a dead man acts (a log line in his name)`, `${e.actor} was dead before this season, then: "${e.text.slice(0, 160)}"`);
    const where = `log line (${e.kind}, ${e.step})`;
    textProblems(e.text, where, g.problems, season, names);
    if (e.why !== undefined) textProblems(e.why, `${where}, its reason`, g.problems, season, names);
    if ((e.kind === "change" || e.kind === "event") && !e.why) P(`a log line with no reason (${e.kind})`, `${e.actor}: "${(e.stock ?? e.text).slice(0, 160)}"`);
  }
  if (s.island) for (const sc of allScenes(s)) {
    if (scenesSeen.has(sc.id)) continue;
    scenesSeen.add(sc.id);
    const faces = [...(sc.faces ?? []), ...((sc.speakers ?? []).map((x) => x.face))].filter((f) => f && !f.startsWith("carthage:"));
    for (const f of faces) if (deadBefore.has(f)) P(`a dead man speaks in a scene (${sc.kind})`, `${f} was dead before the season, and appears in "${sc.title}"`);
    for (const f of (sc.speakers ?? []).map((x) => x.face)) if (outBefore.has(f) && statusOf(s, f) === "outside" && sc.kind === "debate") P("an exiled man speaks in an assembly debate", `${f} was outside the city, and speaks in "${sc.title}"`);
    for (const [t, p] of sceneTexts(sc)) textProblems(t, `scene "${sc.title}" (${sc.kind}), ${p}`, g.problems, season, names);
  }
  if (s.council && !s.over) for (const l of s.council.brief) {
    if (deadBefore.has(l.who) || statusOf(s, l.who) === "dead") P("a dead man speaks at your council", `${l.who}: "${l.text.slice(0, 140)}"`);
    textProblems(l.text, "council briefing", g.problems, season, names);
  }
  // Scenes that never close: anything still waiting two seasons on (a scene opened at the end of a season is answered
  // in the next one, and settled when that one ends).
  if (s.island && !s.over) for (const sc of allScenes(s) as any[]) {
    if (sc.season < s.season - 1 && sc.stage !== "done" && (sc.kind === "battle" || sc.kind === "sea")) P(`a scene that never closes (${sc.kind})`, `"${sc.title}" from season ${sc.season + 1} is still at stage ${sc.stage}`);
    if (sc.season < s.season - 1 && sc.open && !sc.answered && sc.choices?.length) P(`a scene that never closes (${sc.kind})`, `"${sc.title}" from season ${sc.season + 1} still waits for an answer`);
  }
  // What the player is shown at the start of a turn: the menu, the matters open.
  if (!s.over && s.step === "player") {
    for (const m of menu(s)) {
      textProblems(m.name, `action name ${m.id}`, g.problems, season, names);
      if (m.blocked) textProblems(m.blocked, `why ${m.id} is blocked`, g.problems, season, names);
      for (const t of m.targets ?? []) textProblems(t.label, `a target of ${m.id}`, g.problems, season, names);
    }
    for (const ev of openEvents(s)) {
      textProblems(ev.title, `matter ${ev.def.id}, its title`, g.problems, season, names);
      textProblems(ev.text, `matter ${ev.def.id}`, g.problems, season, names);
      walkStrings(ev.choices, `matter ${ev.def.id}, its choices`, (t, p) => textProblems(t, p, g.problems, season, names));
    }
  }
}
// Two finished games are the same if every saved value matches; a container made empty by a read (a list made on
// first look) counts the same as a missing one.
function firstDiff(a: unknown, b: unknown, path = "s"): string | null {
  const empty = (x: unknown) => x === undefined || (Array.isArray(x) && !x.length) || (x && typeof x === "object" && !Array.isArray(x) && !Object.keys(x as object).length);
  if (empty(a) && empty(b)) return null;
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || (a === null) !== (b === null)) return `${path}: ${JSON.stringify(a)?.slice(0, 80)} against ${JSON.stringify(b)?.slice(0, 80)}`;
  if (a && typeof a === "object") {
    const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
    for (const k of keys) { const d = firstDiff((a as any)[k], (b as any)[k], `${path}.${k}`); if (d) return d; }
    return null;
  }
  return a === b || (Number.isNaN(a) && Number.isNaN(b)) ? null : `${path}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`;
}

export function playGame(spec: string, playerId: string, seed: number, opts: { maxSeasons?: number; timing?: boolean } = {}): { res: GameResult; s?: GameState } {
  const st = setupOf(spec), pl = playerById(playerId);
  const r = botRandom((seed * 1000003) ^ playerIndex(playerId));
  const g: GameNotes = { problems: [], season: 0 };
  const res: GameResult = { spec, player: playerId, seed, seasons: 0, end: "unfinished", problems: g.problems };
  let s: GameState | undefined;
  const times: number[] = [];
  const max = opts.maxSeasons ?? 40;
  try {
    s = startGame(seed, st.tuning, optsOf(st));
    const names = new Set<string>([...Object.keys(s.people).filter((id) => /^[a-z]+$/.test(id)), ...Object.keys(s.island?.cities ?? {})]);
    const scenesSeen = new Set<string>();
    let played = 0, guard = 0, logFrom = 0;
    g.season = s.season;
    seasonChecks(s, g, new Set(), new Set(), 0, names, scenesSeen);
    logFrom = s.log.length;
    while (!s.over && played < max && guard++ < 80) {
      g.season = s.season;
      if (s.step !== "player") { problem(g, "the game is stuck", `the season opened at step "${s.step}", not the player's turn`); break; }
      const dead = new Set(Object.values(s.people).filter((p) => p.status === "dead").map((p) => p.id));
      if (s.census) for (const p of Object.values(s.census.people)) if (!p.alive) dead.add(p.id);
      const out = new Set(Object.values(s.people).filter((p) => p.status === "outside").map((p) => p.id));
      const t0 = performance.now();
      const paidBefore = s.inputs.length;
      pl.play(s, r, g);
      const paid = s.inputs.slice(paidBefore).filter((x) => x.t === "act" && !freeAction(s!, x.action)).length;
      if (paid > MAX_ACTS) problem(g, "an action that costs nothing (more than 20 paid actions in a season)", `${paid} actions, the last ${(s.inputs.at(-1) as any).action}`);
      const before = s.season;
      if (!s.over) endSeason(s);
      times.push(performance.now() - t0);
      if (!s.over && s.season === before) { problem(g, "the game is stuck", "the season did not end when the player ended it"); break; }
      played++;
      seasonChecks(s, g, dead, out, logFrom, names, scenesSeen);
      logFrom = s.log.length;
    }
    if (!s.over && played < max) problem(g, "the game is stuck", `the game had not ended after ${guard} seasons`);
    res.seasons = played;
    res.end = s.over?.reason ?? (played >= max ? "cut off" : "unfinished");
    // The end of the game: the chronicle and the books the player reads.
    const endT = (t: unknown, where: string) => walkStrings(t, where, (x, p) => textProblems(x, p, g.problems, s!.over?.season ?? s!.season, names));
    if (s.over) endT(s.over.text, "the ending");
    endT(fullChronicle(s), "the chronicle");
    endT(storyBook(s), "the story book");
    if ((s.switches ?? []).includes("carthageChronicle")) endT(carthageBook(s), "Carthage's chronicle");
  } catch (e) {
    const err = e as Error;
    const at = (err.stack ?? "").split("\n").find((l) => l.includes("/src/core/"))?.trim().replace(/^at /, "") ?? "";
    problem(g, `the game crashes: ${err.message.replace(/\d+/g, "#").slice(0, 120)}`, `${err.message} ${at}`);
  }
  if (s) {
    // The whole game again from its seed and inputs: every saved value must come out the same.
    try {
      const again = replay(seed, s.inputs, st.tuning, optsOf(st));
      if (logDigest(again) !== logDigest(s)) {
        const i = s.log.findIndex((e, k) => again.log[k]?.text !== e.text);
        problem(g, "replaying the inputs gives a different game", `from log line ${i}: "${s.log[i]?.text?.slice(0, 120) ?? ""}" became "${again.log[i]?.text?.slice(0, 120) ?? "(nothing)"}"`, s.log[i]?.season ?? s.season);
      } else if (!s.over || again.over) {
        const d = firstDiff(JSON.parse(JSON.stringify(s)), JSON.parse(JSON.stringify(again)));
        if (d && !d.startsWith("s.inputs")) problem(g, "replaying the inputs gives a different state (same log)", d, s.season);
      }
    } catch (e) { problem(g, "replaying the inputs crashes", (e as Error).message, s.season); }
    if (opts.timing !== false && times.length > 3) {
      const sorted = times.slice().sort((a, b) => a - b), median = sorted[Math.floor(sorted.length / 2)];
      const slow = times.map((ms, i) => ({ season: i, ms, median })).filter((x) => x.ms > 20 * median && x.ms > 40);
      if (slow.length) res.slow = slow.map((x) => ({ season: x.season + (s!.startSeason ?? 0), ms: Math.round(x.ms), median: Math.round(x.median * 10) / 10 }));
    }
  }
  res.runs = runsOf(res.problems);
  return { res, s };
}

// A season 20 times slower than the game's usual season, seen again when the same game is played a second time
// in the same warm process (so it is not the first game's start-up).
function confirmSlow(res: GameResult): GameResult {
  if (!res.slow) return res;
  const again = playGame(res.spec, res.player, res.seed).res;
  const keep = (res.slow ?? []).filter((x) => again.slow?.some((y) => y.season === x.season));
  for (const x of keep) res.problems.push({ kind: "a season that takes 20 times longer than usual", text: `season ${x.season + 1} took ${x.ms} ms; this game's usual season takes ${x.median} ms`, season: x.season });
  delete res.slow;
  return res;
}

// ---------- The run: which games ----------
export interface Job { spec: string; player: string; seeds: number[]; group: string }
const ALL = HUNT_PLAYERS.map((p) => p.id);
export function plan(scale = 1): Job[] {
  const jobs: Job[] = [];
  const n = (k: number) => Math.max(1, Math.round(k * scale));
  const seeds = (from: number, k: number) => Array.from({ length: n(k) }, (_, i) => from + i);
  const everything = SW_IDS.filter((x) => x !== "exileStart");
  // 1. The presets and the plain games, every player, 36 seeds.
  const base = [
    "citadel:standard:none", "island:standard:none", ...PRESETS.map((p) => `preset:${p.id}`),
    `island:standard:${everything.join("+")}`, `island:standard:${SW_IDS.join("+")}`, "island:standard:exile+exileStart",
  ];
  for (const spec of base) for (const p of ALL) jobs.push({ spec, player: p, seeds: seeds(1, 36), group: "presets and plain games" });
  // 2. Every switch on alone, in the island game and in the citadel game, every player, 3 seeds.
  for (const w of SW_IDS) for (const sc of ["island", "citadel"]) for (const p of ALL) jobs.push({ spec: `${sc}:standard:${w}`, player: p, seeds: seeds(101, 3), group: "one switch alone" });
  // 3. Every pair of switches that touch the same thing, island game, six players, 2 seeds.
  for (const [a, b] of pairs()) for (const p of ["chaos", "last", "same", "careful", "tyrant", "idle"]) jobs.push({ spec: `island:standard:${a}+${b}`, player: p, seeds: seeds(201, 2), group: "pairs that touch the same thing" });
  // 4. Random mixes: any scenario, balance package and set of switches, sometimes a preset with switches added.
  const rr = botRandom(424242);
  const tunings = PACKAGES.map((x: any) => x.id as string);
  for (let i = 0; i < n(1700); i++) {
    let spec: string;
    const kind = rr();
    if (kind < 0.2) {
      const p = PRESETS[Math.floor(rr() * PRESETS.length)];
      const extra = SW_IDS.filter((w) => !p.switches.includes(w) && rr() < 0.25);
      spec = `preset:${p.id}${extra.length ? "+" + extra.join("+") : ""}`;
    } else {
      const share = 0.1 + rr() * 0.8;
      const sw = SW_IDS.filter(() => rr() < share);
      spec = `${rr() < 0.88 ? "island" : "citadel"}:${tunings[Math.floor(rr() * tunings.length)]}:${sw.length ? sw.join("+") : "none"}`;
    }
    jobs.push({ spec: specOf(setupOf(spec)), player: ALL[Math.floor(rr() * ALL.length)], seeds: seeds(1000 + i * 7, 5), group: "random mixes" });
  }
  return jobs;
}

// ---------- Results ----------
export interface Finding {
  kind: string; games: number; hits: number; examples: { spec: string; player: string; seed: number; season: number; text: string }[];
  bySwitch: Rec; byPlayer: Rec; byGroup: Rec; firstSeason: number;
  longest: number; oneSeason: number; // the most seasons in a row it lasted in one game; games where it lasted one season only
}
type Long = { spec: string; player: string; seed: number; seasons: number }[];
export interface Totals {
  games: number; seasons: number; byGroup: Rec; byGroupGames: Rec; ends: Rec; longestClean: Long; switchGames: Rec; switchBroken: Rec; cleanSetups: number; setups: number;
  // The same, counting only failures of the rules (not wording, numbers in text or nonsense input).
  byGroupRules: Rec; longestCleanRules: Long; switchBrokenRules: Rec;
  aloneGames?: Rec; aloneRules?: Rec; // games with one switch on alone, and those with a failure of the rules
}
// A failure of the words the player reads, or of nonsense input, as against a failure of the game's rules.
export const wordsOnly = (kind: string) => kind.startsWith("player-facing text") || kind.startsWith("nonsense input");
const keepLongest = (l: Long, x: Long[number]) => {
  l.push(x);
  l.sort((a, b) => b.seasons - a.seasons || a.spec.length - b.spec.length || a.spec.localeCompare(b.spec) || a.player.localeCompare(b.player) || a.seed - b.seed);
  l.length = Math.min(l.length, 15);
};
const add = (r: Rec, k: string, v = 1) => { r[k] = (r[k] ?? 0) + v; };
const MAX_EX = 12;
function absorb(findings: Record<string, Finding>, tot: Totals, res: GameResult, group: string) {
  tot.games++; tot.seasons += res.seasons; add(tot.byGroupGames, group); add(tot.ends, res.end);
  const st = setupOf(res.spec);
  for (const w of st.switches) add(tot.switchGames, w);
  const kinds = new Map<string, Problem>();
  for (const p of res.problems) if (!kinds.has(p.kind) || p.season < kinds.get(p.kind)!.season) kinds.set(p.kind, p);
  for (const [k, p] of kinds) {
    const f = (findings[k] ??= { kind: k, games: 0, hits: 0, examples: [], bySwitch: {}, byPlayer: {}, byGroup: {}, firstSeason: 999, longest: 0, oneSeason: 0 });
    f.games++; f.hits += res.problems.filter((x) => x.kind === k).length;
    const run = res.runs?.[k] ?? 1;
    f.longest = Math.max(f.longest, run); if (run === 1) f.oneSeason++;
    f.firstSeason = Math.min(f.firstSeason, p.season);
    add(f.byPlayer, res.player); add(f.byGroup, group);
    for (const w of st.switches) add(f.bySwitch, w);
    if (f.examples.length < MAX_EX) f.examples.push({ spec: res.spec, player: res.player, seed: res.seed, season: p.season, text: p.text });
  }
  const me = { spec: res.spec, player: res.player, seed: res.seed, seasons: res.seasons };
  if (kinds.size) { add(tot.byGroup, group); for (const w of st.switches) add(tot.switchBroken, w); }
  else keepLongest(tot.longestClean, me);
  const rules = [...kinds.keys()].some((k) => !wordsOnly(k));
  if (group === "one switch alone") { const w = res.spec.split(":")[2]; add((tot.aloneGames ??= {}), w); if (rules) add((tot.aloneRules ??= {}), w); }
  if (rules) { add(tot.byGroupRules, group); for (const w of st.switches) add(tot.switchBrokenRules, w); }
  else keepLongest(tot.longestCleanRules, me);
}
const emptyTotals = (): Totals => ({ games: 0, seasons: 0, byGroup: {}, byGroupGames: {}, ends: {}, longestClean: [], switchGames: {}, switchBroken: {}, cleanSetups: 0, setups: 0, byGroupRules: {}, longestCleanRules: [], switchBrokenRules: {} });

// ---------- Shrinking ----------
// The fewest switches that still show a failure, and the earliest season: switches are dropped one at a time (and
// then the balance package and the preset), keeping a drop whenever any of a few seeds with the same player still
// shows the same failure. Then the seeds are searched for the earliest season.
export function reproduces(spec: string, player: string, kind: string, seeds: number[]): { seed: number; season: number } | null {
  let best: { seed: number; season: number } | null = null;
  for (const seed of seeds) {
    const { res } = playGame(spec, player, seed, { timing: false });
    const p = res.problems.find((x) => x.kind === kind);
    if (p && (!best || p.season < best.season)) { best = { seed, season: p.season }; if (seeds.length > 8) break; }
  }
  return best;
}
export function shrink(kind: string, ex: { spec: string; player: string; seed: number }, budget = 24): { spec: string; player: string; seed: number; season: number; tried: number } {
  let cur = setupOf(ex.spec), tried = 0;
  const seedsFor = (base: number) => [base, ...Array.from({ length: budget - 1 }, (_, i) => 5000 + i)];
  let hit = reproduces(ex.spec, ex.player, kind, [ex.seed]) ?? { seed: ex.seed, season: 99 };
  const test = (x: Setup) => { tried++; return reproduces(specOf(x), ex.player, kind, seedsFor(hit.seed)); };
  // Out of a preset into a plain game with the same switches, then the default balance package.
  if (cur.preset) { const plain: Setup = { scenario: cur.scenario, tuning: cur.tuning, switches: cur.switches }; const h = test(plain); if (h) { cur = plain; hit = h; } }
  if (cur.tuning !== "standard") { const x = { ...cur, tuning: "standard" }; const h = test(x); if (h) { cur = x; hit = h; } }
  if (cur.scenario === "island" && !cur.preset) { /* keep the island: most switches need it */ }
  // Halves first, then one at a time.
  for (let chunk = Math.max(1, Math.floor(cur.switches.length / 2)); chunk >= 1; chunk = Math.floor(chunk / 2)) {
    for (let i = 0; i < cur.switches.length; ) {
      const drop = cur.switches.slice(i, i + chunk);
      const left = cur.switches.filter((w) => !drop.includes(w));
      const x: Setup = { ...cur, switches: checkSwitches(left.filter((w) => !drop.includes(w))) };
      if (x.switches.length < cur.switches.length) { const h = test(x); if (h) { cur = x; hit = h; continue; } }
      i += chunk;
    }
    if (chunk === 1) break;
  }
  // The citadel game, if the failure needs nothing of the island.
  if (cur.scenario === "island" && !cur.preset) { const x = { ...cur, scenario: "citadel" as const }; const h = test(x); if (h) { cur = x; hit = h; } }
  // The earliest season among more seeds.
  const wide = reproduces(specOf(cur), ex.player, kind, Array.from({ length: 40 }, (_, i) => i + 1));
  if (wide && wide.season < hit.season) hit = wide;
  return { spec: specOf(cur), player: ex.player, seed: hit.seed, season: hit.season, tried };
}

// ---------- Workers ----------
interface WorkIn { jobs: (Job & { i: number })[] }
if (!isMainThread && (workerData as any)?.bugHunt) {
  const { jobs, mode } = workerData as { jobs: any[]; mode: "play" | "shrink"; bugHunt: true };
  const out: any[] = [];
  if (mode === "play") {
    for (const job of jobs) for (const seed of job.seeds) {
      const { res } = playGame(job.spec, job.player, seed);
      out.push({ i: job.i, group: job.group, res: confirmSlow(res) });
      if (out.length % 50 === 0) parentPort!.postMessage({ progress: 50 });
    }
  } else for (const j of jobs) out.push({ kind: j.kind, ...shrink(j.kind, j.ex) });
  parentPort!.postMessage({ done: out });
}
async function runPool<T>(items: T[], workers: number, mode: "play" | "shrink", onProgress?: (n: number) => void): Promise<any[]> {
  const file = fileURLToPath(import.meta.url);
  const per = Array.from({ length: workers }, () => [] as T[]);
  items.forEach((x, i) => per[i % workers].push(x)); // dealt round-robin, so the slow kinds of game are spread out
  const results = await Promise.all(per.filter((l) => l.length).map((jobs) => new Promise<any[]>((resolve, reject) => {
    const w = new Worker(file, { workerData: { jobs, mode, bugHunt: true } });
    w.on("message", (m) => { if (m.progress) onProgress?.(m.progress); if (m.done) { resolve(m.done); w.terminate(); } });
    w.on("error", reject);
  })));
  return results.flat();
}

// ---------- Writing it down ----------
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(a / b < 0.01 ? 2 : 1)}%` : "0%");
const top = (r: Rec, k = 4) => Object.entries(r).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k);
export function command(x: { spec: string; player: string; seed: number }) { return `node scripts/bug-hunt.ts --one ${x.spec} --player ${x.player} --seed ${x.seed}`; }
function writeFindings(out: string, findings: Record<string, Finding>, tot: Totals, meta: any, shrunk: Record<string, any>) {
  const list = Object.values(findings).sort((a, b) => b.games - a.games || a.kind.localeCompare(b.kind));
  const L: string[] = [];
  L.push("# Bug hunt: every failure found", "");
  L.push(`Made by \`node scripts/bug-hunt.ts${meta.scale !== 1 ? ` --scale ${meta.scale}` : ""}\`. ${tot.games.toLocaleString("en-US")} games, ${tot.seasons.toLocaleString("en-US")} seasons checked. Report only: nothing was fixed. Each row is one kind of failure; "games" counts the games that showed it at least once.`, "");
  L.push("| # | what breaks | games | share of games | first season seen | lasts (most seasons in a row) | most common switches in those games | players | smallest switch set found | the command that shows it |", "|---|---|---|---|---|---|---|---|---|---|");
  list.forEach((f, i) => {
    const sh = shrunk[f.kind];
    const sw = top(Object.fromEntries(Object.entries(f.bySwitch).map(([k, v]) => [k, v / Math.max(1, tot.switchGames[k] ?? 1)])), 3).map(([k, v]) => `${k} (${Math.round(v * 100)}% of its games)`).join(", ");
    const small = sh ? (setupOf(sh.spec).switches.length ? setupOf(sh.spec).switches.join(", ") : "none") + (sh.spec.startsWith("preset:") ? ` (${sh.spec.split("+")[0]})` : setupOf(sh.spec).scenario === "citadel" ? " (citadel game)" : "") : "not shrunk";
    const cmd = sh ? command(sh) : command(f.examples[0]);
    L.push(`| ${i + 1} | ${f.kind.replace(/\|/g, "/")} | ${f.games} | ${pct(f.games, tot.games)} | ${(sh?.season ?? f.firstSeason) + 1} | ${f.longest} (one season only in ${f.oneSeason} of its games) | ${sw || "none"} | ${top(f.byPlayer, 3).map(([k, v]) => `${k} ${v}`).join(", ")} | ${small} | \`${cmd}\` |`);
  });
  L.push("", "## Examples", "");
  list.forEach((f, i) => {
    L.push(`### ${i + 1}. ${f.kind}`, "");
    for (const e of f.examples.slice(0, 4)) L.push(`- Season ${e.season + 1}, \`${command(e)}\`: ${e.text.replace(/\n/g, " ")}`);
    L.push("");
  });
  writeFileSync(`${out}/findings.md`, L.join("\n") + "\n");
  // The runs: what was played, the longest games without a failure, switches that never break anything.
  const R: string[] = [];
  R.push("# Bug hunt: what was played", "");
  R.push("A failure of the rules is any failure except the wording ones (words, numbers or ids in the text the player reads) and nonsense input changing the game.", "");
  R.push("| group | games | games with any failure | games with a failure of the rules |", "|---|---|---|---|");
  for (const [g, n] of Object.entries(tot.byGroupGames)) R.push(`| ${g} | ${n} | ${tot.byGroup[g] ?? 0} (${pct(tot.byGroup[g] ?? 0, n)}) | ${tot.byGroupRules[g] ?? 0} (${pct(tot.byGroupRules[g] ?? 0, n)}) |`);
  R.push("", `How games ended: ${top(tot.ends, 20).map(([k, v]) => `${k} ${v}`).join(", ")}.`, "");
  for (const [title, list] of [["The longest games with no failure at all", tot.longestClean], ["The longest games with no failure of the rules, and the most switches", tot.longestCleanRules.slice().sort((a, b) => b.seasons - a.seasons || setupOf(b.spec).switches.length - setupOf(a.spec).switches.length || a.spec.localeCompare(b.spec) || a.seed - b.seed)]] as const) {
    R.push(`## ${title}`, "", "| setup | player | seed | seasons | command |", "|---|---|---|---|---|");
    for (const x of list) R.push(`| ${x.spec.length > 90 ? x.spec.slice(0, 90) + "..." : x.spec} | ${x.player} | ${x.seed} | ${x.seasons} | \`${command(x)}\` |`);
    R.push("");
  }
  R.push("## Each switch: games played with it on, and how many had a failure", "", "| switch | games with it on | with any failure | with a failure of the rules | in games with it on alone (island and citadel), failures of the rules |", "|---|---|---|---|---|");
  for (const w of SW_IDS) R.push(`| ${w} | ${tot.switchGames[w] ?? 0} | ${tot.switchBroken[w] ?? 0} (${pct(tot.switchBroken[w] ?? 0, tot.switchGames[w] ?? 0)}) | ${tot.switchBrokenRules[w] ?? 0} (${pct(tot.switchBrokenRules[w] ?? 0, tot.switchGames[w] ?? 0)}) | ${tot.aloneRules?.[w] ?? 0} of ${tot.aloneGames?.[w] ?? 0} |`);
  writeFileSync(`${out}/runs.md`, R.join("\n") + "\n");
}

// ---------- Main ----------
const argv = process.argv;
const str = (k: string, d: string) => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : d; };
const num = (k: string, d: number) => Number(str(k, String(d)));
if (isMainThread && import.meta.url === `file://${process.argv[1]}`) {
  const out = str("--out", "docs/playtests/2026-12-19-bug-hunt");
  const W = num("--workers", availableParallelism());
  if (argv.includes("--list-setups")) {
    for (const j of plan(num("--scale", 1))) console.log(`${j.group} | ${j.spec} | ${j.player} | ${j.seeds.join(",")}`);
  } else if (argv.includes("--one")) {
    const spec = str("--one", ""), player = str("--player", "chaos"), seed = num("--seed", 1);
    const { res, s } = playGame(spec, player, seed);
    const st = setupOf(spec);
    console.log(`${spec}`);
    console.log(`Player: ${player} (${playerById(player).summary}) Seed ${seed}. Switches: ${st.switches.join(", ") || "none"}. Balance: ${st.tuning}.`);
    console.log(`Ended: ${res.end} after ${res.seasons} seasons${s?.over?.text ? `: ${s.over.text}` : ""}.`);
    const seen = new Set<string>();
    for (const p of res.problems) { const k = `${p.kind}|${p.text}`; if (seen.has(k)) continue; seen.add(k); console.log(`PROBLEM in season ${p.season + 1} (${p.kind}): ${p.text}`); }
    if (!res.problems.length) console.log("No problems found.");
    if (argv.includes("--log") && s) for (const e of s.log) if (e.visible) console.log(`  [season ${e.season + 1}, ${e.kind}] ${e.text}${e.why ? `  (${e.why})` : ""}`);
  } else if (argv.includes("--shrink")) {
    const saved = JSON.parse(readFileSync(`${out}/findings.json`, "utf8"));
    const want = str("--kinds", "").split("|").filter(Boolean);
    const todo = Object.values(saved.findings as Record<string, Finding>).filter((f) => !want.length || want.includes(f.kind)).map((f) => {
      // The example with the fewest switches is the best start.
      const ex = f.examples.slice().sort((a, b) => setupOf(a.spec).switches.length - setupOf(b.spec).switches.length || a.season - b.season)[0];
      return { kind: f.kind, ex };
    });
    process.stderr.write(`Shrinking ${todo.length} failures on ${W} workers...\n`);
    const t0 = performance.now();
    const done = await runPool(todo, W, "shrink");
    const shrunk = saved.shrunk ?? {};
    for (const d of done) shrunk[d.kind] = { spec: d.spec, player: d.player, seed: d.seed, season: d.season };
    saved.shrunk = shrunk;
    writeFileSync(`${out}/findings.json`, JSON.stringify(saved, null, 1) + "\n");
    writeFindings(out, saved.findings, saved.totals, saved.meta, shrunk);
    process.stderr.write(`Done in ${((performance.now() - t0) / 1000).toFixed(0)} s. Wrote ${out}/findings.json and findings.md.\n`);
  } else {
    const scale = num("--scale", 1);
    const jobs = plan(scale).map((j, i) => ({ ...j, i }));
    const games = jobs.reduce((a, j) => a + j.seeds.length, 0);
    process.stderr.write(`Playing ${games} games (${jobs.length} setups and players) on ${W} workers...\n`);
    const t0 = performance.now();
    let doneN = 0;
    const rows = await runPool(jobs, W, "play", (n) => { doneN += n; if (doneN % 1000 < n) process.stderr.write(`  ${doneN} of ${games} games, ${((performance.now() - t0) / 1000).toFixed(0)} s\n`); });
    // In the order of the plan, not the order the workers finished, so a rerun writes the same files.
    rows.sort((a, b) => a.i - b.i || a.res.seed - b.res.seed);
    const findings: Record<string, Finding> = {}, tot = emptyTotals();
    for (const row of rows) absorb(findings, tot, row.res, row.group);
    process.stderr.write(`Done in ${((performance.now() - t0) / 1000).toFixed(0)} s. ${Object.keys(findings).length} kinds of failure.\n`);
    mkdirSync(out, { recursive: true });
    const old = existsSync(`${out}/findings.json`) && argv.includes("--keep-shrunk") ? JSON.parse(readFileSync(`${out}/findings.json`, "utf8")).shrunk ?? {} : {};
    const meta = { scale, games };
    writeFileSync(`${out}/findings.json`, JSON.stringify({ meta, totals: tot, findings, shrunk: old }, null, 1) + "\n");
    writeFindings(out, findings, tot, meta, old);
    process.stderr.write(`Wrote ${out}/findings.json, findings.md and runs.md. Next: node scripts/bug-hunt.ts --shrink\n`);
  }
}
