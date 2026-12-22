// A small first year, played on the real engine. It opens one system a season and hides the rest. Mock-up only: the game itself never imports this.
import * as G from "../../reign/core/engine.ts";
import * as R from "../../reign/core/rivals.ts";
import { isFight } from "../../reign/core/battle.ts";
import { MATTERS, MEN, TOWNS, YOU, YOUR_SKILLS, type MatterDef } from "../../reign/core/data.ts";
import type { Man, Skill, State, Step } from "../../reign/core/types.ts";

R.plans.on = false;
export { G, isFight, MEN, TOWNS, YOU };

// ---------- the jobs of the first year: the game's own jobs, cut down to what the player has met ----------
export interface Job extends MatterDef { season: number; threat: boolean; from: [number, number]; act: string; win_: string; lose_: string; none: string }
const job = (j: Partial<Job> & Pick<Job, "id" | "title" | "at" | "skill" | "need" | "text" | "win" | "lose" | "season" | "threat" | "from" | "act" | "win_" | "lose_" | "none">): Job => ({ kind: "history", ...j }) as Job;
export const JOBS: Job[] = [
  job({ id: "y1messana", season: 0, threat: true, title: "Messana is marching", at: [742, 176], from: [792, 84], skill: "tongue", need: 4, win: [], lose: [["army", -2], ["silver", -1]], act: "talk to Messana", win_: "Messana turns back", lose_: "Messana burns your farms", none: "Nobody is going to meet them.", text: "The generals of Messana are marching on you. Their own soldiers never voted for it. Somebody who speaks well could turn them round.", source: "Diodorus 14.40" }),
  job({ id: "y1pay", season: 1, threat: true, title: "The soldiers want their pay", at: [606, 408], from: [560, 440], skill: "silver", need: 3, win: [], lose: [["army", -2]], act: "settle the soldiers' pay", win_: "The soldiers are paid and quiet", lose_: "Unpaid soldiers walk home", none: "Nobody is seeing to it.", text: "The hired soldiers at the camp say the accounts are wrong. Somebody good with money has to go through them." }),
  job({ id: "y1raid", season: 1, threat: true, title: "Raiders from Aetna", at: [566, 262], from: [592, 284], skill: "war", need: 4, win: [["silver", 1]], lose: [["silver", -2]], act: "stop the raiders", win_: "The raiders are driven off", lose_: "Raiders burn the farms", none: "Nobody is stopping them.", text: "The horsemen you drove out live at Aetna now. They're burning farms." }),
  job({ id: "y1grain", season: 2, threat: true, title: "Pirates off the cape", at: [738, 428], from: [806, 486], skill: "war", need: 3, win: [], lose: [["silver", -3]], act: "guard the grain ships", win_: "The grain ships come in", lose_: "Pirates take the grain, and you buy more", none: "Nobody is guarding the ships.", text: "Pirates are waiting for the grain ships. If they take the grain you'll have to buy more." }),
  job({ id: "y1hills", season: 2, threat: false, title: "The hill towns", at: [530, 226], from: [530, 226], skill: "tongue", need: 3, win: [["army", 2]], lose: [], act: "hire spearmen in the hills", win_: "Hill spearmen join you", lose_: "The hill spearmen go to somebody else", none: "Nobody is asking them.", text: "The people of the hills will sell their spears to somebody this year. It might as well be you." }),
  job({ id: "y1fever", season: 3, threat: true, title: "Fever at the camp", at: [606, 408], from: [560, 440], skill: "silver", need: 3, win: [], lose: [["army", -2]], act: "deal with the fever", win_: "The fever passes", lose_: "Fever kills your soldiers", none: "Nobody is seeing to it.", text: "There's fever at the soldiers' camp by the marsh. They need clean water, and somebody to pay for it. Whoever goes is out of the city all winter." }),
];
MATTERS.push(...JOBS);
export const jobOf = (uid: string) => JOBS.find((j) => j.id === uid)!;

// ---------- plain names ----------
export const SKILL: Record<Skill, string> = { war: "War", silver: "Money", tongue: "Speech", secrets: "Spying" };
export const POST: Record<string, { name: string; skill: Skill | null; gives: string; act: string; empty: string }> = {
  treasury: { name: "Treasury", skill: "silver", gives: "silver", act: "run the treasury", empty: "Nobody runs the treasury" },
  army: { name: "Army", skill: "war", gives: "army", act: "train the army", empty: "Nobody trains the army" },
  door: { name: "Your door", skill: null, gives: "guard", act: "guard your door", empty: "Nobody guards your door" },
};
export const LESSON = [
  { title: "Send your men out", text: "Every place needs a man. Click a man, then click where he should go.", fact: "Red means it will hurt you when the season ends." },
  { title: "Hold on to your men", text: "Aristotle has joined you, and he doesn't like you. A man you don't hold will turn on you.", fact: "You get one order a season. Use it to hold one man." },
  { title: "Take a town", text: "Your army can march on Leontini. A new man, Theodorus, has come too.", fact: "The man who takes a town comes home stronger. So choose who." },
  { title: "Somebody wants you dead", text: "One of your men will try to kill you this winter. He's stronger than your guard.", fact: "Work out who it could be, and be safe whoever it is." },
];
export const SEASON = ["spring", "summer", "autumn", "winter"];
export const posts = (s: State) => (s.t >= 3 ? ["treasury", "army", "door"] : ["treasury", "army"]);
export const marching = (s: State) => s.t === 2;
export const youGo = (s: State) => s.t >= 2;
export const skillOf = (id: string, k: Skill) => (id === YOU ? YOUR_SKILLS[k] : MEN[id].skills[k]);
export const best = (id: string): Skill => (["war", "silver", "tongue", "secrets"] as Skill[]).sort((a, b) => skillOf(id, b) - skillOf(id, a))[0];

// ---------- setting the table ----------
const man = (id: string, love: number, since = 0): Man => ({ id, might: MEN[id].might, love, want: "people", wantKnown: false, seen: 99, liar: false, status: "table", bound: false, traits: ["steadfast"], tenure: 0, titles: [], scars: [], owes: 0, oath: false, hostage: false, promise: null, since, hurt: 0, log: [], hist: [], broke: 0 }); // broke: nobody breaks down in the first year
export function begin(seed: number): State {
  const s = G.newGame(seed, "learn", false);
  Object.assign(s, { silver: 5, people: 5, dread: 2, walls: 2, ships: 2, army: 4, guard: 6, traits: [], order: ["leptines", "philistus", "damon"], men: { leptines: man("leptines", 3), philistus: man("philistus", 2), damon: man("damon", 0) }, rivals: [], plot: null, story: [] });
  for (const p in s.posts) s.posts[p] = null;
  s.flags = { brides: 0, quiet: 99, ties: [], lastPlot: 0 };
  return open(s);
}
/** Everything the engine has laid out for the season goes, and the first year's own things take its place. */
function open(s: State): State {
  s.scenes = []; s.intents = []; s.trial = null; s.goals = []; s.phase = "plan"; s.flags.midplan = false; s.flags.pending = null; s.flags.start = { ...s.posts }; s.flags.enemy = undefined; s.flags.courted = undefined; s.barks = {};
  s.matters = JOBS.filter((j) => j.season === s.t).map((j) => ({ uid: j.id, id: j.id, need: j.need }));
  if (s.t === 1 && !s.men.aristotle) { s.men.aristotle = man("aristotle", -1, 1); s.order.push("aristotle"); }
  if (s.t === 2) {
    if (!s.men.theodorus) { s.men.theodorus = man("theodorus", 0, 2); s.order.push("theodorus"); }
    // the plot starts in autumn, quietly: the man you hold least, out of those who could turn
    const loose = s.order.filter((id) => id !== "theodorus" && G.hold(s, id) <= 1); s.flags.y1lead = pickLead(s, loose.length ? loose : ["theodorus"]); plot(s);
  }
  if (s.t === 3 && !s.plot) { const loose = s.order.filter((id) => G.hold(s, id) <= 1); if (loose.length) { s.flags.y1lead = pickLead(s, loose); plot(s); } }
  if (s.t === 3 && s.plot) { s.plot.born = 1; s.plot.silver = Math.max(2, G.guardNow(s) + 3 - G.brings(s, s.flags.y1lead)); s.plot.reported = G.plotAll(s); s.flags.y1clues = clues(s, s.flags.y1lead); }
  return s;
}
const pickLead = (s: State, xs: string[]) => { const low = Math.min(...xs.map((id) => G.hold(s, id))), at = xs.filter((id) => G.hold(s, id) <= low + 1); return at[s.seed % at.length]; };
const plot = (s: State) => { s.plot = { members: [s.flags.y1lead], silver: 3, born: s.t, clues: [], reported: 0, known: [] }; };

// ---------- who could it be ----------
export interface Fact { text: string; fits: string[] }
/** Two things a servant saw, both true of him, that leave two men if two will do it. */
function clues(s: State, lead: string): Fact[] {
  const t = G.table(s), all: { text: string; f: (id: string) => boolean }[] = [
    { text: "He's good at war", f: (x) => skillOf(x, "war") >= 4 }, { text: "He's no soldier", f: (x) => skillOf(x, "war") <= 2 }, { text: "He speaks well", f: (x) => skillOf(x, "tongue") >= 3 }, { text: "He's a poor speaker", f: (x) => skillOf(x, "tongue") <= 2 },
    { text: "He's good with money", f: (x) => skillOf(x, "silver") >= 3 }, { text: "He's bad with money", f: (x) => skillOf(x, "silver") <= 2 }, { text: "He's a powerful man (might 4 or more)", f: (x) => s.men[x].might >= 4 }, { text: "He isn't a powerful man (might 3 or less)", f: (x) => s.men[x].might <= 3 },
  ];
  const ok = all.filter((c) => c.f(lead)).map((c) => ({ text: c.text, fits: t.filter(c.f) })).filter((c) => c.fits.length < t.length); let out: Fact[] = ok.slice(0, 2), n = 9;
  for (const a of ok) for (const b of ok) if (a !== b) { const k = a.fits.filter((x) => b.fits.includes(x)).length, score = (k === 2 ? 0 : k === 3 ? 1 : 5) + (a.fits.length === k || b.fits.length === k ? 0.5 : 0); if (score < n) { n = score; out = [a, b]; } }
  return out;
}
export const suspects = (s: State): string[] => { const c = (s.flags.y1clues ?? []) as Fact[]; return G.table(s).filter((id) => c.every((x) => x.fits.includes(id))); };
/** What happens tonight if this is the man. */
export function ifHim(s: State, id: string): { live: boolean; why: string; them: number; you: number } {
  const them = s.plot!.reported, all = G.guardNow(s), door = s.posts.door === id && !G.away(s, id), you = all - (door ? G.doorMight(s, id) : 0), n = G.short(id);
  if (G.away(s, id)) return { live: true, why: `${n} is out of the city, so he can't reach you.`, them, you };
  if (s.men[id].love >= 1 && G.hold(s, id) >= 4) return { live: true, why: `You hold ${n} so firmly that he'd confess.`, them, you };
  return them > you ? { live: false, why: door ? `${n} opens your door to them.` : `Your guard is ${them - you} short.`, them, you } : { live: true, why: "Your guard stops them.", them, you };
}

// ---------- the one list: what will happen, and then what did ----------
export interface Row { id: string; tone: "bad" | "warn" | "good" | "calm"; kind: "job" | "post" | "march" | "man" | "plot" | "news"; what: string; why: string; chips: [string, number][]; who?: string | null; fix?: string; to?: string }
const sg = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
export const you = (id: string, he: string, yo: string) => (id === YOU ? yo : `${G.short(id)} ${he}`);
export const isShort = (id: string, k: Skill, need: number) => skillOf(id, k) < need - 1;
const chipsOf = (fx: any[]): [string, number][] => fx.map(([k, n]) => [k, n] as [string, number]);
export function rowsOf(s: State, sums = true): Row[] {
  const out: Row[] = [], hold = (id: string) => G.hold(s, id);
  if (s.t === 3) {
    if (s.plot) {
      const sus = suspects(s), res = sus.map((id) => ({ id, r: ifHim(s, id) })), bad = res.filter((x) => !x.r.live);
      out.push({ id: "plot", kind: "plot", tone: bad.length ? "bad" : "good", what: bad.length ? "You may be killed this winter" : "You're safe, whoever it is", why: "", chips: [], ...(bad.length ? { fix: "make yourself safe", to: G.occupant(s, "post:door") ? `man:${bad[0]}` : "post:door" } : {}) });
    } else out.push({ id: "plot", kind: "news", tone: "good", what: "Nobody is plotting against you", why: "You hold every man at your table.", chips: [] });
  }
  for (const m of s.matters) {
    const j = jobOf(m.id), who = G.occupant(s, `matter:${m.uid}`), pv = who ? G.preview(s, who, `matter:${m.uid}`) : null, ok = pv && pv.result !== "fail";
    if (ok) out.push({ id: `matter:${m.uid}`, kind: "job", tone: "good", what: j.win_, why: pv!.result === "price" ? `${you(who!, "is", "You're")} 1 short in ${SKILL[j.skill]}, so it costs 2 silver.` : `${you(who!, "has", "You have")} ${SKILL[j.skill]} ${pv!.total}. It needs ${m.need}.`, chips: [...chipsOf(j.win), ...(pv!.result === "price" ? [["silver", -2] as [string, number]] : [])], who });
    else out.push({ id: `matter:${m.uid}`, kind: "job", tone: j.threat ? "bad" : "warn", what: j.lose_, why: who ? `${you(who, "has", "You have")} ${SKILL[j.skill]} ${pv!.total}. It needs ${m.need}.` : j.none, chips: j.threat ? chipsOf(j.lose) : [], who, fix: j.act, to: `matter:${m.uid}` });
  }
  if (marching(s) && s.towns.leontini.holder !== "you") {
    const who = G.occupant(s, "war:leontini"), pv = who ? march(s, who) : null, close = pv?.close, win = pv?.win;
    if (!who) out.push({ id: "war:leontini", kind: "march", tone: "warn", what: "Leontini stays free", why: "It would pay you silver every season.", chips: [], fix: "march on Leontini", to: "war:leontini" });
    else out.push({ id: "war:leontini", kind: "march", tone: win ? "good" : "bad", what: win ? "You take Leontini" : "You're beaten at Leontini", why: `Army ${pv!.army} and ${who === YOU ? "your" : `${G.short(who)}'s`} War ${skillOf(who, "war")} make ${pv!.total}. It needs ${pv!.need}.${win ? (close ? " It's close, so you lose more men." : " They won't fight.") : ""}`, chips: [["army", win ? (close ? -2 : -1) : -3], ...(win && who !== YOU ? [[`${G.short(who)}'s might`, 2] as [string, number]] : [])], who, ...(win ? {} : { fix: "send a better general", to: "war:leontini" }) });
  }
  for (const p of posts(s)) {
    if (p === "door" && !s.plot) continue;
    const d = POST[p], who = G.occupant(s, `post:${p}`), id = `post:${p}`;
    if (p === "door") { if (who) out.push({ id, kind: "post", tone: "good", what: "Your guard is stronger", why: who === YOU ? "You stand your own watch." : `${G.short(who)}'s might is ${s.men[who].might}. All of it counts.`, chips: [["guard", who === YOU ? 3 : G.doorMight(s, who)]], who }); continue; }
    if (!who) { out.push({ id, kind: "post", tone: "warn", what: d.empty, why: p === "treasury" ? "You only get what the harbour pays." : "It doesn't grow.", chips: [], fix: d.act, to: id }); continue; }
    if (p === "army" && s.silver + (G.occupant(s, "post:treasury") ? yieldOf(s, G.occupant(s, "post:treasury")!, "treasury") : 0) < G.workCost(s, "army")) { out.push({ id, kind: "post", tone: "warn", what: "The army isn't trained", why: `It costs ${G.workCost(s, "army")} silver, and you won't have it.`, chips: [], who, fix: "find silver", to: "post:treasury" }); continue; }
    const n = yieldOf(s, who, p), k = skillOf(who, d.skill!), cost = p === "army" ? G.workCost(s, "army") : 0;
    out.push({ id, kind: "post", tone: "good", what: p === "treasury" ? "The treasury brings in silver" : "The army grows", why: `${you(who, "has", "You have")} ${SKILL[d.skill!]} ${k}${p === "army" ? (k >= 4 ? ", so he trains 2" : ". With 4 he'd train 2") : ""}.`.replace("so he", who === YOU ? "so you" : "so he").replace("With 4 he", who === YOU ? "With 4 you" : "With 4 he"), chips: [[d.gives, n], ...(cost ? [["silver", -cost] as [string, number]] : [])], who });
  }
  if (s.t >= 1) for (const id of G.table(s).sort((a, b) => hold(a) - hold(b))) {
    const idle = !G.jobOf(s, id), h = hold(id) - (idle && s.men[id].since !== s.t ? 1 : 0);
    if (h <= 1) out.push({ id: `man:${id}`, kind: "man", tone: "warn", what: `${G.short(id)} ${h < 0 ? (hold(id) < 0 ? "is ready to turn on you" : "will be ready to turn on you") : "could turn on you"}`, why: idle ? "He has no work, and little holds him." : "Little holds him.", chips: [], who: id, ...(s.decreeUsed ? {} : { fix: `hold ${G.short(id)}`, to: `man:${id}` }) });
    else if (idle) out.push({ id: `man:${id}`, kind: "man", tone: "calm", what: `${G.short(id)} has no work`, why: s.men[id].since === s.t ? "He's new, so he doesn't mind yet." : "He'll like you a little less.", chips: [], who: id });
  }
  for (const what of ["army", "silver"] as const) { let left = s[what]; for (const r of [...out.filter((x) => x.kind === "post"), ...out.filter((x) => x.kind !== "post")]) for (const c of r.chips) if (c[0] === what) { if (left + c[1] < 0) c[1] = -left; left += c[1]; } } // you can't lose what you haven't got
  for (const r of out) r.chips = r.chips.filter(([, n]) => n);
  if (sums) { const f = forecast(s), rest = f.silver - s.silver - out.flatMap((r) => r.chips).filter(([k]) => k === "silver").reduce((a, [, n]) => a + n, 0), c = structuredClone(s); c.army = f.army; if (out.find((r) => r.id === "war:leontini")?.tone === "good") c.towns.leontini.holder = "you";
    out.push({ id: "purse", kind: "news", tone: "calm", what: "Everyday money", why: G.income(c).map((x) => `${{ "Harbour dues": "Harbour", "Your towns": "Leontini", "Soldiers and rowers": "Soldiers' pay" }[x.label] ?? x.label} ${sg(x.n)}`).join(". ") + ".", chips: [["silver", rest]] }); }
  const rank = { bad: 0, warn: 1, good: 2, calm: 3 }; return out.map((r, i) => ({ r, i })).sort((a, b) => rank[a.r.tone] - rank[b.r.tone] || a.i - b.i).map((x) => x.r);
}
/** The army as it will be on the day it marches: the season's training and the new spearmen come first. */
export function atMarch(s: State): number {
  const a = G.occupant(s, "post:army"), tr = G.occupant(s, "post:treasury"), pays = a && s.silver + (tr ? yieldOf(s, tr, "treasury") : 0) >= G.workCost(s, "army"); let n = s.army + (pays ? yieldOf(s, a!, "army") : 0);
  for (const m of s.matters) { const w = G.occupant(s, `matter:${m.uid}`), ok = w && G.preview(s, w, `matter:${m.uid}`).result !== "fail"; for (const [k, v] of ok ? jobOf(m.id).win : jobOf(m.id).lose) if (k === "army") n += v as number; }
  return Math.max(0, n);
}
export function march(s: State, who: string): { total: number; need: number; win: boolean; close: boolean; army: number } { const army = atMarch(s), total = army + skillOf(who, "war"), need = G.townNeed(s, "leontini"); return { army, total, need, win: total >= need, close: isFight("war", total - need) }; }
export const yieldOf = (s: State, id: string, p: string): number => { const g = G.preview(s, id, `post:${p}`).gives[0]; return Number(/[+−](\d+)/.exec(g)?.[1] ?? 0); };

// ---------- playing a season ----------
export interface News { title: string; text: string; who?: string; good: boolean }
export interface Done { rows: (Row & { off?: boolean })[]; news: News[]; took: string | null; was: Nums; now: Nums; before: State }
export interface Nums { silver: number; army: number; guard: number }
const nums = (s: State): Nums => ({ silver: s.silver, army: s.army, guard: G.guardNow(s) });
/** What the numbers will be, as far as the player can know: a secret plotter is left out of it. */
export function forecast(s: State): Nums { const c = structuredClone(s); c.plot = null; run(c); return nums(c); }
function run(s: State): { steps: Step[]; took: string | null } {
  const mem = G.table(s).map((id) => [id, s.men[id].log.length] as [string, number]), t = s.t, dread = s.dread; let took: string | null = null;
  G.endSeason(s); const steps = [...s.steps], add = (x: Step) => { steps.push(x); };
  for (let n = 0; n < 9 && s.phase === "scene" && s.t === t && !s.over; n++) {
    const f = s.scenes.find((x) => x.kind === "fight");
    if (f) { const b = f.fight, who = b.lead as string, town = b.town as string, pv = G.preview({ ...s, phase: "plan" } as State, who, `war:${town}`); if (pv.total! >= pv.need!) G.won(s, who, town, 2, add); else { s.army = Math.max(0, s.army - 3); add({ kind: "war", who, title: "Beaten", text: "", good: false }); } }
    const keep = s.scenes.find((x) => x.kind === "loyal"); if (keep) s.flags.y1foiled = keep.text;
    s.scenes = []; const at = s.steps.length; G.next(s); steps.push(...s.steps.slice(at));
  }
  if (s.towns.leontini.holder === "you" && !s.towns.leontini.fate) took = "leontini";
  // kept out of the first year: the people, a voice for each party, gratitude that fades
  if (t === 3) s.guard = 6;
  s.people = 5; s.dread = Math.max(2, dread); s.guard = Math.max(6, s.guard);
  if (steps.some((x) => x.title === "Nobody speaks for the mercenaries")) s.army += 1; if (steps.some((x) => x.title === "Nobody speaks for the citizens")) s.people = 5; if (steps.some((x) => x.title === "Nobody speaks for the rich families")) s.silver += 1;
  for (const [id, n] of mem) for (const l of s.men[id].log.slice(n)) if (l.why === "gratitude fades") s.men[id].love += 1;
  return { steps, took };
}
export function end(s: State): Done {
  const before = structuredClone(s), rows = rowsOf(s) as Done["rows"], was = nums(s), news: News[] = [], lead = s.plot?.members[0], members = s.plot?.members ?? [];
  if (before.t === 3 && lead) { // the night goes as the page said it would: small changes between your order and the night (a tired guard, a man digging in) are taken out of his purse
    const w = ifHim(s, lead), silver = s.plot!.silver, tryIt = (k: number) => { const c = structuredClone(s); c.plot!.silver = silver + k; run(c); return !(c.over || c.flags.y1foiled); };
    const k = [0, -1, 1, -2, 2, -3, 3, -4, 4].find((x) => tryIt(x) === w.live); if (k) s.plot!.silver = silver + k;
  }
  const seated = lead ? posts(s).find((p) => p !== "door" && G.occupant(s, `post:${p}`) === lead) : undefined, { steps, took } = run(s);
  if (seated && lead) { const r = rows.find((x) => x.id === `post:${seated}`)!; r.off = true; r.chips = r.chips.map(([k, n], i) => (i ? [k, n] : [k, n - 1])); if (before.t === 2) news.push({ title: `${G.short(lead)} held back`, text: `He should have brought ${sg(yieldOf(before, lead, seated))} ${POST[seated].gives}, and he brought ${sg(yieldOf(before, lead, seated) - 1)}. A man does that when he's turned against you.`, who: lead, good: false }); }
  const conf = steps.find((x) => x.kind === "plot" && x.who && /comes to you at night/.test(x.title)); if (conf) news.push({ title: `${G.short(conf.who!)} confesses`, text: "He'd planned to kill you. You hold him too firmly now, and he came and told you himself. The plot is over.", who: conf.who, good: true });
  if (before.t === 3 && before.plot && !conf) {
    const n = G.short(members[0]);
    if (s.over) news.push({ title: "You're killed", text: `It was ${n}.`, who: members[0], good: false });
    else if (s.flags.y1foiled) news.push({ title: "You're stabbed, and you live", text: `It was ${n}. ${before.plot.reported} came against ${ifHim(before, members[0]).you}. The first of them missed your heart.`, who: members[0], good: false });
    else news.push({ title: `It was ${n}`, text: `${ifHim(before, members[0]).why} He waited all winter for a chance and didn't get one.`, who: members[0], good: true });
  }
  if (s.plot) s.plot.members = s.plot.members.slice(0, 1);
  if (s.t === 2 && before.t === 1) s.plot = null;
  if (!s.over && s.t !== before.t) open(s);
  return { rows, news, took, was, now: s.over ? was : nums(s), before };
}
/** What you do with a town you've taken. */
export const FATES = [
  { id: "spared", name: "Spare it", gives: [["silver a season", 2]] as [string, number][], text: "They keep their farms and pay you." },
  { id: "sacked", name: "Sack it", gives: [["silver now", 6]] as [string, number][], text: "You take everything once. It never pays again." },
  { id: "settled", name: "Give it to your soldiers", gives: [["army now", 2], ["silver a season", 1]] as [string, number][], text: "More men join you. It pays a little." },
];
export function fate(s: State, i: number) { const f = FATES[i]; s.towns.leontini.fate = f.id as "spared"; if (i === 1) s.silver += 6; if (i === 2) s.army += 2; }
/** Why he turned, and what would have saved you. */
export function saved(b: State): string[] {
  const lead = b.plot!.members[0], n = G.short(lead), out: string[] = [], need = b.plot!.reported - (G.guardNow(b) - (b.posts.door && !G.away(b, b.posts.door) ? (b.posts.door === YOU ? 3 : G.doorMight(b, b.posts.door)) : 0));
  const good = G.table(b).filter((x) => x !== lead && G.doorMight(b, x) >= need).map(G.short); if (good.length) out.push(`${good.join(" or ")} at your door would have stopped them.`);
  out.push(`${n} at the soldiers' camp would have been too far away to strike.`); return out;
}
