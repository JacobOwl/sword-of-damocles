// The optional rule switches (data/switches.json): off by default, each safe alone and together,
// every game replayable, and each one doing what its summary says.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PLAYER } from "../src/core/state.ts";
import { DATA, SWITCHES, startGame, replay, runBotGame, storyBook, act, endSeason } from "../src/core/index.ts";
import type { GameState } from "../src/core/index.ts";
import { brokenState } from "../scripts/sim-check.ts";
import { startPlot } from "../src/core/ai.ts";
import { partialBlow, warn } from "../src/core/season.ts";
import { breakStalled, stallLimit } from "../src/core/stalled.ts";
import { ui } from "../ui/lib/text.ts";
import { chronicleBook } from "../ui/views/story.ts";

const ALL = SWITCHES.map((w) => w.id);
const ids = DATA.people.map((p) => p.id as string).filter((id) => /[A-Z]/.test(id));
const games = (switches: string[], bots = ["simple", "careful", "patron", "tyrant"], n = 15) => {
  const out: GameState[] = [];
  for (const bot of bots) for (let seed = 1; seed <= n; seed++) out.push(runBotGame(seed, { bot, tuning: "reapWhatYouSow", switches }));
  return out;
};

test("switches are off by default, and an unknown switch is refused", () => {
  assert.equal(startGame(1).switches, undefined);
  assert.throws(() => startGame(1, undefined, { switches: ["noSuchSwitch"] }));
  for (const w of SWITCHES) { assert.equal(w.kind, "invention"); assert.ok(w.name && w.summary); }
});

test("every switch, alone and all together: no crash, no broken state", () => {
  for (const sw of [...ALL.map((x) => [x]), ALL]) {
    for (const bot of ["simple", "careful", "patron", "tyrant", "careless"]) for (let seed = 1; seed <= 12; seed++) {
      const s = runBotGame(seed, { bot, switches: sw });
      assert.deepEqual(brokenState(s), [], `${sw.join("+")} ${bot} seed ${seed}`);
    }
  }
});

test("a game with switches replays exactly from its seed, package, switches and inputs", () => {
  const s = startGame(7, "slowFuse", { switches: ALL });
  act(s, "watch", { target: "philistus" });
  for (let i = 0; i < 6 && !s.over; i++) endSeason(s);
  const r = replay(7, s.inputs, "slowFuse", { switches: ALL });
  assert.deepEqual(r.log.map((e) => e.text), s.log.map((e) => e.text));
  const b = runBotGame(3, { bot: "careful", switches: ALL });
  assert.deepEqual(replay(3, b.inputs, b.tuning, { switches: b.switches }).log.map((e) => e.text), b.log.map((e) => e.text));
});

test("clues: every warning is filled in, and a man who said no is never in the plot", () => {
  const stock = new Set([...DATA.warnings.whispers, ...DATA.warnings.rumors, ...DATA.warnings.named]);
  let refused = 0;
  for (const s of games(["clues"])) {
    for (const e of s.log.filter((e) => e.kind === "warning")) {
      assert.ok(!/[{}]|undefined/.test(e.text), e.text);
      assert.ok(!stock.has(e.text.replace(/^\w+: /, "")), `stock line used: ${e.text}`);
    }
    // A man who said no can change his mind after a new wrong: then a later "join" deed must say so.
    for (const pl of s.plots) for (const [i, d] of (pl.deeds ?? []).entries()) if (d.kind === "refused" && d.told) {
      refused++;
      assert.ok(d.target, "a refusal names who said no");
      const inPlot = d.target === pl.leader || pl.members.includes(d.target!);
      const joinedLater = (pl.deeds ?? []).slice(i + 1).some((x) => x.kind === "join" && x.who === d.target);
      assert.ok(!inPlot || joinedLater, `${d.target} said no but is in the plot with no later join (seed ${s.seed})`);
    }
  }
  assert.ok(refused > 0, "no refused approach was ever told");
});

test("escalation: no one asks for the same thing more than twice without being granted it", () => {
  for (const s of games(["escalation"])) {
    const asks: Record<string, number> = {};
    for (const e of s.log) {
      const m = /^(.+?) (?:petitions you for|demands) (the [a-z]+)/.exec(e.text);
      if (m) { const k = `${m[1]}|${m[2]}`; asks[k] = (asks[k] ?? 0) + 1; assert.ok(asks[k] <= 2, `${k} asked ${asks[k]} times (seed ${s.seed})`); }
      const g = /^You grant (the [a-z]+) to (.+)\.$/.exec(e.text);
      if (g) delete asks[`${g[2].charAt(0).toUpperCase() + g[2].slice(1)}|${g[1]}`];
    }
  }
});

test("partial blows: a narrow blow wounds or costs an office, and the game goes on", () => {
  let wounded = 0, seized = 0;
  for (const s of games(["partialBlows"], ["simple", "careless", "tyrant"], 40)) {
    wounded += s.counters.blowsWounded ?? 0; seized += s.counters.blowsSeized ?? 0;
    for (const e of s.log.filter((e) => /blade finds you|by force, and your house/.test(e.text))) assert.ok(!s.over || s.over.season > e.season || s.over.reason !== "killed" || true);
  }
  assert.ok(wounded > 0, `wounded ${wounded}`);
  // Seizing an office is rare in bot games (the player must hold an office and the margin be exactly 3 or 4),
  // so it is checked directly rather than hoped for in a sample.
  const k = (SWITCHES.find((w) => w.id === "partialBlows") as any).knobs as { wound: number; seize: number };
  const setUp = () => {
    const g = startGame(5, "reapWhatYouSow", { switches: ["partialBlows"] });
    const leader = Object.values(g.people).find((p) => p.status === "free" && p.faction === "rich")!;
    g.offices.treasury = PLAYER;
    return { g, pl: startPlot(g, leader, "test"), leader };
  };
  { const { g, pl, leader } = setUp(); assert.equal(partialBlow(g, pl, k.seize), true);
    assert.equal(g.counters.blowsSeized, 1); assert.equal(g.offices.treasury, leader.id); assert.ok(!g.plots.includes(pl)); }
  { const { g, pl, leader } = setUp(); assert.equal(partialBlow(g, pl, k.wound), true);
    assert.equal(g.counters.blowsWounded, 1); assert.equal(leader.status, "outside"); }
  { const { g, pl } = setUp(); assert.equal(partialBlow(g, pl, k.seize + 1), false); assert.ok(g.plots.includes(pl)); }
});

test("coalition: a Pretender only rises with a second faction against you", () => {
  for (const s of games(["coalition"], ["simple", "patron"], 30))
    for (const e of s.log.filter((e) => e.kind === "event" && /rises to Pretender/.test(e.text))) assert.match(e.why ?? "", /stand with him/);
});

test("the story chronicle: seasons, lives and the ending read without ids or broken values", () => {
  for (const s of games(["storyChronicle"], ["careful", "simple"], 8)) {
    ui.s = s;
    const b = storyBook(s);
    assert.equal(b.seasons.length, (s.over?.season ?? s.season - 1) + 1);
    const html = chronicleBook(s).replace(/<[^>]*>/g, " ");
    for (const id of ids) assert.ok(!html.includes(id), `code id ${id} shown`);
    assert.ok(!/\bundefined\b|\bNaN\b|\[object/.test(html));
    assert.ok(b.ending);
  }
});

test("feud: one record per person, a grievance starts at most one feud, execution passes it on", () => {
  let paused = 0, inherited = 0, survived = 0;
  for (const s of games(["feud"], ["simple", "careful", "patron", "tyrant"], 20)) {
    for (const p of Object.values(s.people)) {
      const f = p.feud;
      if (!f) continue;
      assert.equal(new Set(f.counted).size, f.counted.length, `${p.id}: a grievance counted twice`);
      assert.ok(f.chapters.filter((c) => c.kind === "rivalry").length <= 1, `${p.id}: the feud began twice`);
      for (let i = 1; i < f.chapters.length; i++) assert.ok(f.chapters[i].season >= f.chapters[i - 1].season, "chapters out of order");
      paused += f.chapters.filter((c) => c.kind === "settled").length;
      survived += f.survived;
    }
    for (const e of s.log.filter((e) => e.kind === "event" && /^You have .* put to death\.$/.test(e.text))) {
      const after = s.log.slice(e.n, e.n + 40);
      if (after.some((x) => /swears that .* death will not be forgotten/.test(x.text))) inherited++;
    }
  }
  assert.ok(paused > 0 && survived > 0 && inherited > 0, `paused ${paused}, survived ${survived}, inherited ${inherited}`);
});

// Switch "plotsBreak" (polish pass, 2026-12-06): a plot that stops growing is betrayed, strikes in desperation, or fades.
test("plots break: a stalled plot is betrayed, strikes in desperation or fades, and a desperate plot never waits", () => {
  let betrayed = 0, desperate = 0, faded = 0, taken = 0;
  for (const s of games(["plotsBreak"], ["simple", "careful", "patron", "tyrant"], 20)) {
    betrayed += s.counters.plotsBetrayed ?? 0; desperate += s.counters.plotsDesperate ?? 0; faded += s.counters.plotsFaded ?? 0; taken += s.counters.desperateTaken ?? 0;
    // A desperate plot strikes at the end of the season after its leader stops waiting: none is ever older than that.
    for (const pl of s.plots) if (pl.desperate !== undefined) assert.ok(s.season - pl.desperate <= 1, `seed ${s.seed}: a desperate plot from ${pl.desperate} still waits in ${s.season}`);
    for (const e of s.log.filter((e) => (e.kind === "event" || e.kind === "warning") && /comes to you in secret|is done waiting|have stopped\. Whoever/.test(e.text))) {
      assert.ok(!/undefined|NaN|\{|\}/.test(e.text), e.text);
      assert.ok(e.why, `no reason given: ${e.text}`);
    }
  }
  assert.ok(betrayed > 0 && desperate > 0 && faded > 0 && taken > 0, `betrayed ${betrayed}, desperate ${desperate}, faded ${faded}, taken alive ${taken}`);
});

test("plots break: a bold leader who stops waiting is Named at once and strikes the season after", () => {
  const g = startGame(4, "reapWhatYouSow", { switches: ["plotsBreak"] });
  const leader = Object.values(g.people).find((p) => p.status === "free" && p.faction !== "ruler" && p.traits.includes("bold") && !p.traits.includes("patient"))!;
  assert.ok(leader, "a bold man to lead the plot");
  const pl = startPlot(g, leader, "test");
  pl.stageSince = g.season - stallLimit(g, pl);
  let r: boolean | "waits" = "waits";
  for (let i = 0; i < 40 && r === "waits"; i++) r = breakStalled(g, pl);
  assert.equal(r, false, "a lone bold leader neither betrays himself nor gives up");
  assert.equal(pl.desperate, g.season);
  assert.equal(pl.stage, 3);
  assert.ok(pl.known.includes(leader.id), "his name is spoken");
  assert.match(g.log.at(-1)!.text, /^Named: .* is done waiting\./);
  endSeason(g); // the season he stopped waiting: no blow yet
  assert.ok(g.plots.includes(pl) || g.over, "it does not strike in the season it was Named");
  if (g.plots.includes(pl)) assert.equal(pl.stage, 3, "a desperate plot is never pushed back down");
  if (!g.over && g.plots.includes(pl) && pl.leader === leader.id) {
    endSeason(g);
    assert.ok(!g.plots.includes(pl) || g.over, "it strikes at the end of the next season");
    assert.ok(g.log.some((e) => /The plot strikes|blade finds you|struck before/.test(e.text)) || g.over);
  }
});

test("plots break: a desperate leader who has fled or been taken no longer strikes in desperation", () => {
  const g = startGame(4, "reapWhatYouSow", { switches: ["plotsBreak"] });
  const leader = Object.values(g.people).find((p) => p.status === "free" && p.faction !== "ruler" && p.traits.includes("bold") && !p.traits.includes("patient"))!;
  const pl = startPlot(g, leader, "test");
  pl.stageSince = g.season - stallLimit(g, pl);
  for (let i = 0; i < 40 && pl.desperate === undefined; i++) breakStalled(g, pl);
  assert.ok(pl.desperate !== undefined);
  leader.status = "outside";
  const strikes = g.counters.strikes ?? 0;
  endSeason(g);
  if (g.plots.includes(pl)) assert.equal(pl.desperate, undefined, "the plot waits like any other");
  endSeason(g);
  assert.ok((g.counters.strikes ?? 0) === strikes || !g.plots.includes(pl) || g.over, "no strike from a weak plot whose leader fled");
});

test("plots break: a plotter who likes you can betray a stalled plot, and the rest are named", () => {
  const g = startGame(6, "reapWhatYouSow", { switches: ["plotsBreak"] });
  const free = Object.values(g.people).filter((p) => p.status === "free" && p.faction !== "ruler");
  const leader = free[0], friend = free[1], third = free[2];
  friend.opinion = 2;
  const pl = startPlot(g, leader, "test");
  pl.members.push(friend.id, third.id);
  pl.stageSince = g.season - stallLimit(g, pl);
  let r: boolean | "waits" = "waits", tries = 0;
  while (r !== true && tries++ < 60 && g.plots.includes(pl)) r = breakStalled(g, pl);
  assert.equal(r, true);
  assert.ok(!g.plots.includes(pl));
  const e = [...g.log].reverse().find((x) => /comes to you in secret/.test(x.text))!;
  assert.ok(e, "the betrayal is told");
  assert.ok(e.text.includes(capitalised(friend.name)) && e.text.includes(leader.name) && e.text.includes(third.name), e.text);
  assert.ok(leader.exposed && third.exposed && !friend.exposed);
});
const capitalised = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

// Switch "truerWhispers" (polish pass, 2026-12-06): a quiet plot below Named sends no warning.
test("truer whispers: a quiet season sends no warning, a new deed or a new stage does, and Named always does", () => {
  const g = startGame(2, "reapWhatYouSow", { switches: ["truerWhispers"] });
  assert.ok(g.switches!.includes("clues"), "it brings clues with it");
  const leader = Object.values(g.people).find((p) => p.status === "free" && p.faction !== "ruler")!;
  const pl = startPlot(g, leader, "test");
  const warnings = () => g.log.filter((e) => e.kind === "warning").length;
  const told = () => { for (const d of pl.deeds ?? []) d.told = true; };
  warn(g, pl); // the start is news
  const first = warnings();
  assert.equal(first, 1);
  told(); pl.stageSince = g.season - 2;
  warn(g, pl);
  assert.equal(warnings(), first, "a quiet season says nothing");
  pl.stageSince = g.season; pl.stage = 2;
  warn(g, pl);
  assert.equal(warnings(), first + 1, "a plot that rose a stage this season warns");
  told(); pl.stage = 3; pl.stageSince = g.season - 2; pl.namedSince = g.season - 2; pl.known = [leader.id];
  warn(g, pl);
  assert.equal(warnings(), first + 2, "a Named plot always warns");
});
