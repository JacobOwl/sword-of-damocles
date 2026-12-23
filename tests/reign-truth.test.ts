// What the game says about a man has to match what's so, or what you've been told.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../reign/core/engine.ts";
import * as E from "../reign/core/enemy.ts";
import * as Rv from "../reign/core/rivals.ts";
import { attentive, generous } from "../reign/core/bots.ts";
import { fightBot } from "../reign/core/battle.ts";
import { MATTERS } from "../reign/core/data.ts";
import { agenda } from "../reign/ui/agenda.ts";
import type { Scene } from "../reign/core/types.ts";

test("when a man leaves a plot the count drops by what he brought, and you hear it if he was the one counting", () => {
  const s = G.newGame(4, "learn", false, true); s.t = 5; const [a, b] = G.table(s);
  s.posts.spies = a; s.plot = { members: [b, a], silver: 3, born: 2, clues: [], reported: 0, known: [] }; s.plot.reported = G.plotAll(s);
  assert.match(agenda(s).find((x) => x.what === "Who wants you dead?")!.why, new RegExp(`^${G.short(a)} says that`));
  G.leavePlot(s, a); assert.equal(s.plot!.reported, G.plotAll(s)); assert.match(s.plot!.grew!, /was counting them for you/);
  G.leavePlot(s, a); assert.equal(s.plot!.reported, G.plotAll(s), "leaving twice changes nothing");
});
test("a witness isn't burned, and nobody looks at his handwriting", () => {
  for (const i of [0, 1, 2, 3]) for (const guilty of [true, false]) {
    const s = G.newGame(8, "learn", false, true); s.t = 6; s.phase = "scene"; const [a, b, c] = G.table(s); s.posts.spies = c; s.silver = 20;
    s.plot = guilty ? { members: [b], silver: 3, born: 5, clues: [], reported: 5, known: [] } : null;
    s.flags.plans = [{ who: a, aim: "ruin", target: b, due: "letter2", born: 1, men: [], court: {}, sore: {}, step: 0, traces: [], clear: [], blocks: 0, low: 0, log: [], known: false }];
    const sc = Rv.open(s) as Scene; assert.ok(sc, "the witness is brought"); assert.equal(sc.id, "letter2"); s.scenes = [sc];
    const said = sc.options.map((o) => `${o.label} ${o.deed ?? ""}`).join(" "); G.choose(s, i);
    assert.doesNotMatch(`${said} ${s.scenes[0].result} ${s.story.at(-1)!.text}`, /\b[Bb]urned|\b[Bb]urn it|handwriting|the letter\b|undefined|\{/);
  }
});
test("in whole reigns no scene shows code, the tallest man is the tallest, and nobody swears twice", () => {
  let seen = 0;
  for (let i = 1; i <= 40; i++) for (const b of [attentive, generous]) {
    const s = G.newGame(i, "learn", false, true), st = { rng: i * 7919 + 13 }, r = () => G.rnd(st);
    for (let k = 0; k < 1500 && !s.over; k++) {
      if (s.phase === "scene") {
        const sc = s.scenes[0]; if (sc.result === undefined) {
          seen++; assert.doesNotMatch(JSON.stringify([sc.title, sc.text, sc.options.map((o) => [o.label, o.after])]), /\{[A-Z]\}|undefined/, sc.id);
          if (sc.id === "tallstalk") assert.equal(s.men[sc.A!].might, Math.max(...G.table(s).map((x) => s.men[x].might)));
          if (sc.id === "greatoath") assert.ok(!s.men[sc.A!].oath);
        }
        if (sc.result !== undefined) G.next(s); else G.choose(s, sc.kind === "fight" ? fightBot(s, r, true) : b.scene(s, r));
      } else { b.plan(s, r); for (const m of s.matters) assert.doesNotMatch(G.jobTitle(s, m.uid), /\{/); if (s.phase === "plan" && !s.over && (s.decreeUsed || !s.flags.tried)) G.endSeason(s); }
    }
  }
  assert.ok(seen > 1000);
});
test("men who came at night are guilty when you kill them, and nobody's oath is broken by it", () => {
  let n = 0;
  for (let i = 1; i <= 60; i++) {
    const s = G.newGame(i, "learn", false, true); s.t = 5; s.phase = "plan"; const [a, b, c] = G.table(s); s.men[a].oath = s.men[c].oath = true; s.men[b].oath = false;
    s.plot = { members: [a, b], silver: 0, born: 1, clues: [], reported: 0, known: [] }; s.guard = 1; for (let g = 0; g < 20 && G.plotAll(s) - G.guardNow(s) > 2; g++) s.guard++;
    if (s.posts.door === a || s.posts.door === b) s.posts.door = null;
    G.endSeason(s); for (let k = 0; k < 30 && !s.over && s.scenes[0] && s.scenes[0].kind !== "loyal"; k++) if (s.scenes[0].result !== undefined) G.next(s); else G.choose(s, s.scenes[0].options.findIndex((o) => !G.optionBlocked(s, o)));
    if (s.over || s.scenes[0]?.kind !== "loyal") continue; n++;
    G.choose(s, 0); assert.ok(!s.flags.innocents, "nobody innocent died"); for (const x of [a, b]) if (s.men[x].status === "dead") assert.equal(s.men[x].trueDeath, "guilty"); if (s.men[c].status === "table") assert.ok(s.men[c].oath);
  }
  assert.ok(n > 5, `${n} nights`);
});
test("a man who's gone doesn't come in with what he was waiting to say", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 4; s.phase = "scene"; const [a, b] = G.table(s);
  const sc = (kind: any, who: string) => ({ kind, who, A: who, title: "", text: "", art: "", options: [] }) as Scene;
  s.scenes = [sc("sentence", a), sc("ask", a), sc("ask", b), sc("audience", a)]; G.exile(s, a);
  assert.deepEqual(s.scenes.slice(0, 2).map((x) => [x.kind, x.who]), [["sentence", a], ["ask", b]]); assert.ok(!s.scenes.slice(1).some((x) => x.who === a && x.kind !== "enemy"));
});
test("what you've found out isn't forgotten when he says he's loyal", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 4; s.dread = 0; const [a] = G.table(s), m = s.men[a]; m.traits = []; m.mood = undefined; m.liar = true; m.love = -4;
  G.see(s, a); assert.equal(G.reading(s, a).label, "Hates you"); s.t += 3; assert.equal(G.reading(s, a).label, "Says he's loyal"); s.t += 4; assert.equal(G.reading(s, a).label, "Loyal");
});
test("a just man needs one vote fewer, and a house can be taken only once", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 5; s.phase = "plan"; const [a] = G.table(s); s.trial = { who: a, called: [], bought: [] };
  const n = G.needed(s); s.flags.sayings = ["justBlessed"]; assert.equal(G.needed(s), n - 1); s.flags.sayings = [];
  const fine = () => { s.trial = { who: a, called: G.table(s).filter((x) => x !== a), bought: [] }; s.scenes = []; const had = s.silver; G.judge(s); G.choose(s, 2); return s.silver - had; };
  assert.equal(fine(), 6); assert.equal(fine(), 1);
});
test("a favour answers what a man asked for at once, and the list says when it won't hold him", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 6; s.phase = "plan"; s.plot = null; s.silver = 20; s.decreeUsed = false; const [a] = G.table(s), m = s.men[a];
  m.want = "power"; m.wantKnown = true; m.might = 7; m.love = 0; m.owes = 0; m.oath = m.bound = m.hostage = false; m.seen = s.t; m.traits = [];
  s.flags.asks = { last: 4, log: {}, live: { who: a, want: "power", asked: 4, due: 7, stage: "put off" } };
  const row = () => agenda(s).find((x) => x.what.endsWith("is waiting for an answer"))!;
  assert.match(row().why, /mightier for it/); assert.ok(!row().done); G.decree(s, { kind: "honour", who: a }); assert.ok(row().done);
});
test("a man who lies to you after you'd found him out isn't shown as held, and the list shows every effect of a job", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 9; s.phase = "plan"; s.dread = 0; const [a] = G.table(s), m = s.men[a]; m.traits = []; m.mood = undefined; m.love = -4; m.found = { t: 8, label: "Bitter" }; m.seen = 9; s.flags[`lieseen_${a}`] = true;
  assert.equal(G.reading(s, a).label, "Says he's loyal"); m.found = undefined; assert.equal(G.reading(s, a).label, "Loyal");
  const id = "Capture Carthage's grain", d = MATTERS.find((x: any) => x.title === id)!; s.matters = [{ uid: `${d.id}-9`, id: d.id, need: 5 }];
  assert.match(agenda(s).find((x) => x.what === id)!.why, /Himilcon −4.*Carthage comes a season sooner/);
});
test("his camp is harder to burn in the season he lands", () => {
  const s = G.newGame(3, "learn", false, true); s.landed = true; s.t = s.landing; const n = G.campNeed(s); s.t++; assert.equal(G.campNeed(s), n - 5);
});
test("the horsemen's leader gets away three times and is taken the fourth", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 4; s.phase = "plan"; E.meet(s); const e = E.enemy(s)!, def = { id: "n_raid" }; assert.equal(e.status, "out");
  for (let k = 0; k < 4; k++) { assert.equal(e.status, "out"); assert.equal(/gets away/.test(E.enemyFx(s, ["enemy", -2])!), k > 0 && k < 3 && e.might === 1); E.enemyApply(s, ["enemy", -2]); E.after(s, def, "you", () => {}); }
  assert.equal(e.beaten, 4); assert.equal(e.status, "caught");
});
test("when somebody is on the market already, the list says what else would calm the people", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 4; s.phase = "plan"; s.people = 1; const [a] = G.table(s); s.posts.bread = null;
  const why = () => agenda(s).find((x) => x.what === "Calm the people")!.why; assert.match(why(), /Put somebody on the market/);
  s.posts.bread = a; assert.doesNotMatch(why(), /Put somebody/); assert.match(why(), /would do more on the market|nobody would do better/);
});
test("a job makes a man mightier once in the report, and no plot is named before there is one", () => {
  const s = G.newGame(3, "learn", false, true); s.plot = null; assert.deepEqual(G.fxText(s, [["plot", 1]] as any), ["The next plot starts stronger"]);
  s.plot = { members: [], silver: 0, born: 1, clues: [], reported: 0, known: [] }; assert.deepEqual(G.fxText(s, [["plot", 1]] as any), ["Plot +1"]);
});
test("a man who leaves the plot and tells you so isn't suspected of it, and nobody asks him back", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 5; s.phase = "plan"; const [a, b] = G.table(s); s.plot = { members: [b, a], silver: 0, born: 3, clues: [{ t: 4, test: "fac:x", text: "" } as any], reported: 0, known: [] }; s.men[a].owes = 1; s.men[a].love = 0;
  const c = { test: `might:${s.men[a].might >= 4 ? "big" : "small"}` } as any; assert.ok(G.fits(s, a, c)); assert.ok(G.callIn(s, a, "walk"));
  assert.ok(!s.plot!.members.includes(a)); assert.equal(G.fits(s, a, c), false); assert.equal(G.seems(s, a, c), false); s.t += 4; assert.ok(G.fits(s, a, c));
});
test("a man who broke the great oath can't swear it again, and one who's out on your work isn't moved out of his seat", () => {
  const s = G.newGame(3, "learn", false, true); s.t = 5; s.phase = "plan"; s.decreeUsed = false; const [a, b] = G.table(s); s.men[a].forsworn = true; assert.equal(G.decreeInfo(s, { kind: "oath", who: a }).ok, false);
  const d = MATTERS.find((x: any) => !x.siege)!; s.matters = [{ uid: `${d.id}-5`, id: d.id, need: 1 }]; for (const k in s.posts) (s.posts as any)[k] = null; s.posts.bread = b; s.men[b].tenure = 4; s.flags.start = { ...s.posts };
  assert.equal(G.place(s, b, `matter:${d.id}-5`), null); G.place(s, a, "post:bread"); G.endSeason(s); assert.ok(!s.men[b].log.some((x) => /moved him out/.test(x.why)));
});
