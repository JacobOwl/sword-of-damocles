// Counts the sentences a player sees most, for the wording drafts in docs/drafts/wordings-variants.md.
// Report only: it changes no rule, no data and no other script. It plays the playtest bot's three players (the careful
// ruler, the patron, the iron hand) on a preset, 30 seasons a game, exactly as scripts/story-metrics.ts plays them,
// and reads every line the player can see. Names, towns and numbers are taken out, so "Leptines's opinion of you falls
// to -2." and "Nicoteles's opinion of you falls to -1." count as one sentence.
//   node docs/drafts/wordings-variants/count-repeats.ts --setup test5 --games 100 --out /tmp/test5.json
//   node docs/drafts/wordings-variants/count-repeats.ts --setup second --games 100 --out /tmp/second.json
// It also counts, for each season, sentences seen twice or more in that one season, and pairs of different sentences
// that keep turning up in the same season (the candidates for "says the same thing twice").
// Every number depends only on the code, the data and the options, so a rerun gives the same file.
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { startGame, endSeason, openEvents, NODES, PLAYER, presetOpts } from "../../../src/core/index.ts";
import type { GameState, LogEntry } from "../../../src/core/index.ts";
import { botRandom } from "../../../src/core/bots.ts";
import { PLAYERS } from "../../../scripts/playtest.ts";

const SEASONS = 30;
const PLAYER_IDS = ["careful", "patron", "tyrant"];
const playerIndex = (id: string) => [...id].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7); // as in playtest.ts
const PRESET_OF: Record<string, string> = { second: "secondIslandTest", test5: "test5", costOfTyranny: "costOfTyranny" };

function play(setup: string, playerId: string, seed: number): GameState {
  const o = presetOpts(PRESET_OF[setup] ?? setup);
  const pl = PLAYERS.find((p) => p.id === playerId)!;
  const r = botRandom((seed * 1000003) ^ playerIndex(playerId));
  const s = startGame(seed, o.tuning, { scenario: o.scenario, switches: o.switches, preset: o.preset });
  let guard = 0;
  while (!s.over && s.season < SEASONS && guard++ < 70) {
    if (s.step !== "player") break;
    const atStart = new Set(openEvents(s).map((ev) => ev.inst.uid));
    pl.answer(s, r, undefined);
    pl.act(s, r);
    const fresh = s.over ? [] : openEvents(s).filter((ev) => !atStart.has(ev.inst.uid));
    if (fresh.length) pl.answer(s, r, new Set(fresh.map((ev) => ev.inst.uid)));
    if (!s.over) endSeason(s);
  }
  return s;
}

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function keyer(s: GameState) {
  const names = new Set<string>();
  for (const p of Object.values(s.people)) if (p.id !== PLAYER) names.add(p.name);
  for (const p of Object.values((s as any).island?.carthage?.people ?? {})) names.add((p as any).name);
  const people = [...names].filter(Boolean).sort((a, b) => b.length - a.length).map(esc);
  const personRe = new RegExp(`\\b(${people.join("|")})\\b`, "gi");
  const townRe = new RegExp(`\\b(${NODES.map((n) => esc(n.name)).join("|")})\\b`, "g");
  const k = (raw: string) => raw
    .replace(/\b[A-Z][a-z]+ son of [A-Z][a-z]+(, of [A-Z][a-z]+)?/g, "[someone]")
    .replace(personRe, "[someone]")
    .replace(townRe, "[a town]")
    .replace(/[+-]?\d(?:[\d,]*\d)?/g, "N")
    .trim();
  // The people a line names, and the line with one of them put as [X] (for "the same man, twice in one season").
  const who = (raw: string) => [...new Set([...raw.matchAll(personRe)].map((m) => m[0]))];
  const about = (raw: string, name: string) => k(raw.replace(new RegExp(`\\b${esc(name)}\\b`, "gi"), "[X]"));
  return Object.assign(k, { who, about });
}
const split = (t: string) => t.split(/(?<=[.!?:)])\s+(?=[A-Z("[])/);

interface Rec {
  setup: string; player: string; seed: number; seasons: number; lines: number;
  sent: Record<string, { n: number; kind: string; ex: string; stock: number; lead: number }>; // lead: first sentence of its line
  twice: Record<string, number>; // sentence -> seasons in which it was seen twice or more
  pairs: Record<string, number>; // "a || b" -> seasons both were seen (top sentences only)
  chron: Record<string, number>; // the story chronicle's sentences
  line: Record<string, { n: number; kind: string; ex: string }>; // whole lines (the plain line, before any varied sentence)
  why: Record<string, number>; // the reasons shown under a line
  longest: { len: number; text: string }[];
  samePerson: Record<string, number>; // "line a || line b" said about the same man in the same season
  chronEcho: number; chronSent: number; // story-chronicle sentences that repeat a line seen that same season
}

function record(setup: string, playerId: string, seed: number): Rec {
  const s = play(setup, playerId, seed);
  const key = keyer(s);
  const rec: Rec = { setup, player: playerId, seed, seasons: Math.min(SEASONS, (s.over?.season ?? s.season) + 1), lines: 0, sent: {}, twice: {}, pairs: {}, chron: {}, line: {}, why: {}, longest: [], samePerson: {}, chronEcho: 0, chronSent: 0 };
  const per = new Map<string, Set<string>>(); // season:name -> lines about him
  const logSent = new Map<number, Set<string>>();
  const bySeason = new Map<number, Map<string, number>>();
  for (const e of s.log as LogEntry[]) {
    if (!e.visible || e.season >= SEASONS) continue;
    if (e.kind === "chronicle") { for (const x of split(e.text)) { const k = key(x); if (k) { rec.chron[k] = (rec.chron[k] ?? 0) + 1; rec.chronSent++; const k2 = k.replace(/^(Again|Once more|Still|Then), /, ""); if (logSent.get(e.season)?.has(k2) || logSent.get(e.season)?.has(k2.replace(/ \((again|the [a-z]+ time)\)\./, "."))) rec.chronEcho++; } } continue; }
    for (const x of split(e.text)) { const k = key(x); if (k) { const ss = logSent.get(e.season) ?? new Set<string>(); ss.add(k); logSent.set(e.season, ss); } }
    for (const nm of key.who(e.stock ?? e.text)) { const pk = `${e.season}:${nm.toLowerCase()}`; const set = per.get(pk) ?? new Set<string>(); set.add(key.about(e.stock ?? e.text, nm)); per.set(pk, set); }
    rec.lines++;
    { const lk = key(e.stock ?? e.text); const v = (rec.line[lk] ??= { n: 0, kind: e.kind, ex: e.stock ?? e.text }); v.n++; }
    const parts = split(e.text);
    parts.forEach((x, i) => {
      const k = key(x);
      if (!k) return;
      const v = (rec.sent[k] ??= { n: 0, kind: e.kind, ex: x, stock: 0, lead: 0 });
      v.n++;
      if (i === 0) v.lead++;
      if (e.stock && e.stock !== e.text) v.stock++;
      const m = bySeason.get(e.season) ?? new Map<string, number>();
      m.set(k, (m.get(k) ?? 0) + 1);
      bySeason.set(e.season, m);
    });
    if (e.why) for (const x of split(e.why)) { const k = key(x); if (k) rec.why[k] = (rec.why[k] ?? 0) + 1; }
    if (e.text.length > 160) rec.longest.push({ len: e.text.length, text: key(e.text) });
  }
  for (const m of bySeason.values()) {
    for (const [k, n] of m) if (n >= 2) rec.twice[k] = (rec.twice[k] ?? 0) + 1;
    const ks = [...m.keys()].filter((k) => k.length > 12).sort();
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const p = `${ks[i]} || ${ks[j]}`; rec.pairs[p] = (rec.pairs[p] ?? 0) + 1; }
  }
  for (const set of per.values()) { const ks = [...set].sort(); for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const p = `${ks[i]} || ${ks[j]}`; rec.samePerson[p] = (rec.samePerson[p] ?? 0) + 1; } }
  rec.longest = rec.longest.sort((a, b) => b.len - a.len).slice(0, 20);
  return rec;
}

const argv = process.argv;
const opt = (k: string, d: string) => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : d; };
const self = fileURLToPath(import.meta.url);
if (import.meta.url === `file://${argv[1]}`) {
  const setup = opt("--setup", "test5"), N = Number(opt("--games", "100"));
  const part = opt("--part", "");
  const jobs: [string, number][] = [];
  for (const p of PLAYER_IDS) for (let seed = 1; seed <= N; seed++) jobs.push([p, seed]);
  if (part) {
    const [k, W] = part.split("/").map(Number);
    for (let i = k; i < jobs.length; i += W) process.stdout.write(JSON.stringify(record(setup, jobs[i][0], jobs[i][1])) + "\n");
  } else {
    const W = Number(opt("--workers", String(availableParallelism())));
    const recs: Rec[] = [];
    await Promise.all(Array.from({ length: W }, (_, k) => new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, [self, "--setup", setup, "--games", String(N), "--part", `${k}/${W}`], { stdio: ["ignore", "pipe", "inherit"] });
      let buf = "";
      child.stdout.on("data", (d) => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { recs.push(JSON.parse(buf.slice(0, i))); buf = buf.slice(i + 1); } });
      child.on("exit", (c) => (c === 0 ? resolve() : reject(new Error(`part ${k} exited ${c}`))));
    })));
    recs.sort((a, b) => PLAYER_IDS.indexOf(a.player) - PLAYER_IDS.indexOf(b.player) || a.seed - b.seed);
    // Fold the games into one table.
    const G = recs.length;
    const tot: Record<string, { n: number; games: number; kind: string; ex: string; stock: number; lead: number; byPlayer: Record<string, number>; twiceSeasons: number }> = {};
    const lineTot: Record<string, { n: number; games: number; kind: string; ex: string }> = {};
    const chron: Record<string, number> = {}, why: Record<string, number> = {}, pairs: Record<string, number> = {};
    const longest: { len: number; text: string }[] = [];
    const same: Record<string, number> = {};
    let seasons = 0, lines = 0, echo = 0, csent = 0;
    for (const r of recs) {
      seasons += r.seasons; lines += r.lines; echo += r.chronEcho; csent += r.chronSent;
      for (const [k, n] of Object.entries(r.samePerson)) same[k] = (same[k] ?? 0) + n;
      for (const [k, v] of Object.entries(r.sent)) {
        const t = (tot[k] ??= { n: 0, games: 0, kind: v.kind, ex: v.ex, stock: 0, lead: 0, byPlayer: {}, twiceSeasons: 0 });
        t.n += v.n; t.games++; t.stock += v.stock; t.lead += v.lead; t.byPlayer[r.player] = (t.byPlayer[r.player] ?? 0) + v.n;
      }
      for (const [k, n] of Object.entries(r.twice)) if (tot[k]) tot[k].twiceSeasons += n;
      for (const [k, v] of Object.entries(r.line)) { const t = (lineTot[k] ??= { n: 0, games: 0, kind: v.kind, ex: v.ex }); t.n += v.n; t.games++; }
      for (const [k, n] of Object.entries(r.chron)) chron[k] = (chron[k] ?? 0) + n;
      for (const [k, n] of Object.entries(r.why)) why[k] = (why[k] ?? 0) + n;
      for (const [k, n] of Object.entries(r.pairs)) pairs[k] = (pairs[k] ?? 0) + n;
      longest.push(...r.longest);
    }
    const seen = new Set<string>();
    const longU = longest.sort((a, b) => b.len - a.len).filter((x) => (seen.has(x.text) ? false : (seen.add(x.text), true))).slice(0, 60);
    const top = (o: Record<string, number>, n: number) => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n);
    const sentences = Object.entries(tot).sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1)).slice(0, 5000).map(([k, v]) => ({ key: k, perGame: +(v.n / G).toFixed(2), games: v.games, kind: v.kind, example: v.ex, varied: v.stock, lead: v.lead, total: v.n, byPlayer: Object.fromEntries(PLAYER_IDS.map((p) => [p, +((v.byPlayer[p] ?? 0) / (G / 3)).toFixed(2)])), twiceInASeasonPerGame: +(v.twiceSeasons / G).toFixed(2) }));
    // Pair "lift": how much more often two sentences share a season than chance would give.
    const perSeason = (k: string) => (tot[k]?.n ?? 0) / seasons;
    const pairList = top(pairs, 20000).filter(([, n]) => n / G >= 0.5).map(([p, n]) => { const [a, b] = p.split(" || "); return { a, b, perGame: +(n / G).toFixed(2), lift: +((n / seasons) / Math.max(1e-9, Math.min(1, perSeason(a)) * Math.min(1, perSeason(b)))).toFixed(2) }; }).filter((x) => x.lift >= 3).sort((x, y) => y.perGame - x.perGame).slice(0, 300);
    writeFileSync(opt("--out", `/tmp/${setup}.json`), JSON.stringify({ setup, games: G, seasonsPerGame: +(seasons / G).toFixed(2), linesPerGame: +(lines / G).toFixed(1), distinct: Object.keys(tot).length, sentences, lines: Object.entries(lineTot).sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1)).slice(0, 3000).map(([k, v]) => ({ key: k, perGame: +(v.n / G).toFixed(2), games: v.games, kind: v.kind, example: v.ex })), chronicle: top(chron, 80).map(([k, n]) => ({ key: k, perGame: +(n / G).toFixed(2) })), why: top(why, 60).map(([k, n]) => ({ key: k, perGame: +(n / G).toFixed(2) })), pairs: pairList, samePerson: top(same, 200).map(([p, n]) => ({ pair: p, perGame: +(n / G).toFixed(2) })), chronicleSentencesPerGame: +(csent / G).toFixed(1), chronicleEchoesPerGame: +(echo / G).toFixed(1), longest: longU }, null, 1) + "\n");
    process.stderr.write(`${G} games, ${setup}: done.\n`);
  }
}
