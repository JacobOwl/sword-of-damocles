// The one who got away: one enemy who survives, comes back changed, and remembers. Modelled on the Nemesis system of Shadow of Mordor.
import enemyJ from "../data/enemy.json" with { type: "json" };
import { MEN, TOWNS, YOU } from "./data.ts";
import type { MatterDef } from "./data.ts";
import type { Fx, Scene, State, Step } from "./types.ts";
import * as G from "./engine.ts";

export interface Enemy {
  face: string; man?: string; name: string; who: string; line: string; might: number; status: "out" | "caught" | "dead" | "seated" | "peace";
  scars: string[]; title?: string; grudges: { t: number; text: string; say?: string }[]; beaten: number; boasts: string[]; said?: string; spared?: number; deadline?: number;
}
export const MOVES = enemyJ.moves as unknown as (MatterDef & { done: string; missed: string })[];
export const enemy = (s: State): Enemy | null => s.flags.enemy ?? null;
export const enemyOut = (s: State) => (enemy(s)?.status === "out" ? enemy(s) : null);
export const enemyFull = (e: Enemy) => (e.title ? `${e.name} ${e.title}` : e.name);
export const fillE = (s: State, x: string, m?: string) => x.replace(/\{E\}/g, enemy(s)?.name ?? "the exile").replace(/\{M\}/g, m ? (m === YOU ? "You" : G.short(m)) : "your captain");
const seed = (s: State) => { const st = { rng: s.seed * 131 + 77 }; for (let i = 0; i < 3; i++) G.rnd(st); return st; };

/** He's there from the first year. Which man, and why he hates you, follows from the night of the riders. */
export function meet(s: State) {
  if (enemy(s) || s.t < 1) return;
  const st = seed(s), r = enemyJ.riders[Math.floor(G.rnd(st) * enemyJ.riders.length)];
  const used = ["theodorus", "arcesilaus", "argeius", "zoippus", "antisthenes", "dexippus"].filter((x) => s.pool.includes(x)), face = used[Math.floor(G.rnd(st) * used.length)] ?? s.pool[0];
  if (face) s.pool = s.pool.filter((x) => x !== face);
  const k = (["relentless", "forgiving", "haunted"] as const).find((x) => s.traits.includes(x)) ?? "forgiving";
  const e: Enemy = { face, name: G.short(face), who: "He leads the horsemen at Aetna", line: r.fits, might: k === "forgiving" ? 4 : 3, status: "out", scars: k === "relentless" ? ["Blind in one eye"] : [], grudges: [], beaten: 0, boasts: [] };
  if (k === "relentless") { e.title = "the Burned"; e.grudges.push({ t: 0, text: "You killed his friends in the street.", say: "Thirty of my friends died in your street." }); } else if (k === "forgiving") e.grudges.push({ t: 0, text: "You let him go, and he's ashamed of it.", say: "You let me ride out once. I've had to hear about it ever since." }); else e.grudges.push({ t: 0, text: "Your wife died in the house he broke into, and he knows you know.", say: "I'm told you never go into the front room." });
  s.flags.enemy = e;
  G.story(s, `${e.name} raised the exiles at Aetna against you.`, true);
  s.scenes.push({ kind: "enemy", who: face, art: k === "relentless" ? "fire" : "horse", title: `${e.name}, at Aetna`, history: true, source: "The horsemen and their flight to Aetna: Diodorus 13.112 to 13.113, 14.7 to 14.8. Who leads them is invented.", text: `${fillE(s, enemyJ.arrive[k])}\n\n${e.line}`, options: [{ label: "Remember his name", fx: [], after: "You had it written on a tablet, and the tablet put where you'd see it in the mornings.", hint: "He makes a move most seasons. It shows on the map. Stop him and he shrinks. Leave him and he grows, and he'll be on the first ship when Carthage lands." }] });
}
/** A man you send away goes to him, or becomes him. */
export function sentAway(s: State, id: string, left = false) {
  const m = s.men[id], e = enemy(s), why = m.log.filter((x) => x.love < 0).slice(-1)[0]?.why;
  const g = { t: s.t, text: `${left ? `${G.short(id)} left you` : `You sent ${G.short(id)} away`}${why ? ` (${why})` : ""}.`, say: `${G.short(id)} sends you his greeting. He's holding my horse.` };
  if (e && e.status === "out") { e.might = Math.min(12, e.might + Math.ceil(m.might / 2)); e.grudges.push(g); e.said = `${G.short(id)} has joined him, and has told him everything he knows about your table.`; return; }
  const n: Enemy = { face: id, man: id, name: G.short(id), who: `Once at your own table`, line: "He sat at your table. He knows which door you sleep behind.", might: Math.max(3, m.might), status: "out", scars: [...m.scars], title: "the Exile", grudges: [{ t: s.t, text: `${left ? "He left you" : "You sent him away"}${why ? ` (${why})` : ""}.`, say: "I had a chair in there. Who's in it?" }], beaten: 0, boasts: [], said: fillE({ ...s, flags: { ...s.flags, enemy: { name: G.short(id) } } } as State, enemyJ.arrive.exile) };
  s.flags.enemy = n; m.status = "exile";
}
/** His move this season, put on the map as a job. */
export function moves(s: State) {
  const e = enemyOut(s); if (!e || s.landed || s.t < 2 || (s.flags.enemyMoved ?? -9) > s.t - 2 && e.might < 7) return;
  const bag = MOVES.filter((m) => s.flags.enemyLast !== m.id && (m.id !== "n_carthage" || s.t >= 5) && (m.id !== "n_pay" || s.silver >= 4));
  const m = bag[Math.floor(G.rnd(s) * bag.length)]; s.flags.enemyMoved = s.t; s.flags.enemyLast = m.id;
  s.matters.unshift({ uid: `${m.id}-${s.t}`, id: m.id, need: Math.min(6, m.need + (e.might >= 7 ? 1 : 0)) }); if (s.matters.length > 2) s.matters.length = 2;
}
/** He's taken alive the fourth time he's beaten, and not before: he gets away with a few men. */
export const TAKEN = 4;
const least = (e: Enemy) => (e.beaten >= TAKEN - 1 ? 0 : 1);
/** Effects only he has. */
export function enemyFx(s: State, f: Fx): string | null {
  const e = enemy(s); if (f[0] === "enemy") { if (!e) return null; const n = Math.max(least(e) - e.might, f[1] as number); return n ? `${e.name}: might ${G.sgn(n)}` : `${e.name} gets away`; }
  if (f[0] === "turncoat") return "He buys one of your men";
  return null;
}
export function enemyApply(s: State, f: Fx) {
  const e = enemy(s); if (!e) return;
  if (f[0] === "enemy") { e.might = Math.max(least(e), Math.min(12, e.might + (f[1] as number))); return; }
  if (f[0] === "turncoat") { const w = [...G.table(s)].filter((x) => !s.men[x].oath && !s.men[x].bound).sort((a, b) => G.hold(s, a) - G.hold(s, b))[0]; if (w) { G.feel(s, w, -2, `${e.name}'s silver reached him`); if (s.plot) s.plot.silver += 1; else s.flags.seed = (s.flags.seed ?? 0) + 2; } }
}
/** After his move: what he makes of it. Losing marks him, and the third time he's cornered. */
export function after(s: State, def: { id: string; done?: string; missed?: string }, who: string | null, add: (x: Step) => void) {
  const e = enemy(s); if (!e || !def.id.startsWith("n_")) return;
  if (who) {
    e.beaten += 1; const by = who === YOU ? "You" : G.short(who); e.grudges.push({ t: s.t, text: `${by} beat him.`, say: who === YOU ? "You came out to me yourself, that time. I thought better of you for it." : `You sent ${by} to do it.` });
    if (e.beaten === 1 || e.beaten === 3) { const sc = enemyJ.scars.filter((x) => !e.scars.includes(x)); const x = sc[Math.floor(G.rnd(s) * sc.length)]; if (x) { e.scars.push(x); e.title = /eye/.test(x) ? "the One-eyed" : /burn/i.test(x) ? "the Burned" : /stick/.test(x) ? "the Lame" : /ear/.test(x) ? "the Cropped" : "the Three-fingered"; } }
    if (e.might <= 0 || e.beaten >= TAKEN) return corner(s, who);
    e.said = `He got away again. ${e.scars.length ? `${e.scars[e.scars.length - 1]}.` : ""}`.trim();
  } else {
    const left = enemyJ.again.filter((x) => !e.boasts.includes(x) && (!x.includes("{M}"))), x = left[Math.floor(G.rnd(s) * left.length)]; if (x) { e.boasts.push(x); e.said = x; }
    if (e.might >= 7 && !e.title) e.title = "the Horseman";
    if (e.might >= 8 && s.plot) { s.kin += 1; add({ kind: "plot", who: e.face, title: `${e.name} has friends inside`, text: "His silver and the plot at your table have found each other.", delta: ["Plot +1"], good: false }); }
  }
}
export function corner(s: State, who: string) {
  const e = enemy(s)!; if (e.status !== "out") return; e.status = "caught";
  const me = who === YOU, by = me ? "You" : G.short(who); G.story(s, `${me ? "You" : G.name(who)} took ${enemyFull(e)} alive.`, true);
  s.scenes.push({ kind: "enemy", who: e.face, art: "trial", title: `${enemyFull(e)}, in chains`, text: `${by} brought him in tied to a mule. ${e.scars.length ? `${e.scars.map((x) => x.replace(/^./, (c) => c.toLowerCase())).join(", ").replace(/^/, "He has changed: ")}. ` : ""}He doesn't kneel.\n\n"${e.man ? "I ate at your table," : "I was in your house once,"}" he says. "You remember it. I remember it too."`, options: [
    { label: "Kill him in the market, at noon", fx: [["dread", s.traits.includes("ruthless") ? 1 : 2], ["guard", 2]], after: "It took one blow. Afterwards the people went home without talking, and for some weeks nobody spoke of Aetna.", tag: "" },
    { label: "Send him to the quarries", fx: [["silver", 2], ["dread", 1]], after: "He cut stone for your wall. The other prisoners stood up when he passed, and the overseer reported it to you each month.", hint: "He lives. He may come back" },
    { label: "Give him a chair at your table", fx: [["people", 2]], after: "He was silent for a long time. Then he asked which chair.", hint: "He owes you two debts. He hates you", blocked: G.table(s).length >= 7 ? "There's no empty chair" : undefined },
  ] });
}
export function enemyChoice(s: State, i: number, sc: Scene) {
  const e = enemy(s); if (!e || e.status !== "caught") return;
  if (i === 0) { e.status = "dead"; s.flags.enemyKilled = true; if (e.man) s.men[e.man].status = "dead"; G.story(s, `${enemyFull(e)} was killed in the market.`, true); }
  if (i === 1) { e.deadline = s.t + 4 + Math.floor(G.rnd(s) * 3); e.said = "He's in the quarries."; }
  if (i === 2) {
    e.status = "seated"; const id = e.face; if (s.men[id]) { s.men[id].status = "table"; if (!s.order.includes(id)) s.order.push(id); } else G.recruit(s, id);
    const m = s.men[id]; m.love = -2; m.owes = 2; m.might = 3; m.want = "respect"; m.scars = [...e.scars]; m.titles = [`Once ${e.name}, your enemy`]; m.since = s.t; G.story(s, `You gave ${enemyFull(e)} a chair at your table.`, true);
  }
  void sc;
}
/** The quarries don't hold him for ever. */
export function escape(s: State) {
  const e = enemy(s); if (!e || e.status !== "caught" || e.deadline === undefined || s.t < e.deadline || s.landed) return;
  e.status = "out"; e.beaten = 2; e.might = 5; e.deadline = undefined; e.scars.push("Quarry dust in his lungs"); e.title = "of the Quarries"; e.grudges.push({ t: s.t, text: "You sent him to the quarries.", say: "I cut some of this wall. The stones by the gate are mine." }); e.said = "Thirty prisoners went over the wall with him. He'd learned all their names.";
  G.story(s, `${e.name} escaped from the quarries.`, true);
  s.scenes.push({ kind: "enemy", who: e.face, art: "hilltown", title: `${e.name} is out`, text: `A guard was found in the cistern this morning. ${e.name} and thirty others went over the wall in the night, and they went north.\n\nHe left a message with the baker. He says the stone was good.`, options: [{ label: "Send for the captain of the quarries", fx: [], after: "" }] });
}
/** Aetna: the place where it started. */
export function atAetna(s: State, who: string): Scene | null {
  const e = enemyOut(s); if (!e || e.man) return null;
  const me = who === YOU; e.might = Math.max(1, e.might - 2); e.grudges.push({ t: s.t, text: `${me ? "You" : G.short(who)} took Aetna from him.`, say: "You have my house at Aetna. I had the use of yours." });
  return { kind: "enemy", town: "aetna", who: e.face, art: "sack", title: "Aetna", history: true, source: "Dionysius drove the horsemen out of Aetna: Diodorus 14.14 (his men, 403 BC). The rest is invented.", text: `This is where they rode to after they'd been in your house. The town is taken. In ${e.name}'s hall ${me ? "you find" : `${G.short(who)} finds`} a woman's necklace hung on a nail, and you know it.\n\n${e.name} is on the mountain road with six men, and he's still in sight.`, options: [
    { label: "Ride after him, now, alone if you must", fx: [["enemy", -3], ["guard", 2]], after: "You caught him at the snow line and cut him from the saddle, and he went over the edge of the road. Your men found the horse. They didn't find him.", hint: "You're wounded and can't act next season" },
    { label: "Burn the town and everyone in it", fx: [["dread", 3], ["enemy", -2], ["people", -1]], after: "It was done by evening. The smoke went up beside the mountain's own, and in Syracuse they couldn't tell the two apart.", hint: "Aetna pays nothing after" },
    { label: "Take the necklace. Leave the town alone", fx: [["people", 2], ["silver", 1]], after: "You put it on her tomb. The people of Aetna sent a wreath, without being asked." },
  ] };
}
export function aetnaChoice(s: State, i: number) {
  const e = enemy(s); s.towns.aetna.fate = i === 1 ? "sacked" : "spared";
  if (i === 0) { s.hurt = s.t + 2; if (e) { e.scars.push("Broken by a fall on Aetna"); e.title = "the Lame"; } }
  if (i === 1) s.flags.harsh = true;
  if (e && e.might <= 0) e.might = 1;
  void TOWNS;
}
/** When Carthage lands he's with them, unless you've dealt with him. */
export const withCarthage = (s: State) => { const e = enemyOut(s); return e ? { e, n: Math.ceil(e.might / 2) } : null; };
/** In the third season of the siege he asks for you by name. */
export function gate(s: State) {
  const e = enemyOut(s); if (!e || !s.landed || s.t !== s.landing + 1 || s.flags.gate) return; s.flags.gate = true;
  const w = G.table(s).filter((x) => s.men[x].hurt <= s.t).sort((a, b) => G.skillIn(s, b, "war") - G.skillIn(s, a, "war"))[0], n = w ? G.short(w) : "";
  s.scenes.push({ kind: "enemy", who: e.face, A: w, art: "gate", title: `${enemyFull(e)} is at the gate`, text: `He rides up under the wall without a helmet, so that you'll know him. He speaks loudly, for the men on the wall to hear.\n\n"${[...new Set(e.grudges.filter((g) => g.say).map((g) => g.say!))].slice(-3).join(" ")}"\n\nThen he asks if you'll come down.`, options: [
    { label: "Go down to him", fx: [], after: "", hint: G.skillIn(s, YOU, "war") * 2 + 2 >= e.might ? "You'll kill him. You're wounded and can't act for a season" : "He's stronger than you. You'll live, and lose. Guard −3" },
    ...(w ? [{ label: `Send ${n}`, fx: [] as Fx[], after: "", hint: G.skillIn(s, w, "war") * 2 >= e.might ? `${n} kills him. Might +3` : `${n} dies there` }] : []),
    { label: "Shoot him from the wall", fx: [["storm", -1], ["people", -2], ["dread", 1]], after: "Eleven bolts. He had come under a herald's staff, and everyone on the wall had seen it." },
  ] });
}
export function gateChoice(s: State, sc: Scene, i: number) {
  const e = enemy(s)!, w = sc.A, last = sc.options.length - 1, dead = () => { e.status = "dead"; s.storm = Math.max(3, s.storm - 2); };
  if (i === last) { dead(); G.story(s, `${enemyFull(e)} was shot down under a herald's staff.`, true); return; }
  if (i === 0) {
    if (G.skillIn(s, YOU, "war") * 2 + 2 >= e.might) { dead(); s.hurt = s.t + 2; s.guard = Math.min(15, s.guard + 3); sc.result = `You fought on the causeway, and both armies stopped to look. He was better on a horse, so you killed the horse. He said something to you at the end, and you've never told anyone what it was.`; sc.resultFx = ["Guard +3", "Himilcon −2", "You are wounded"]; G.story(s, `You killed ${enemyFull(e)} before the gate.`, true); }
    else { s.guard = Math.max(1, s.guard - 3); s.hurt = s.t + 2; sc.result = `He put you on your back twice, in front of your own wall. The second time he let you get up. "Not here," he said. "In your house."`; sc.resultFx = ["Guard −3", "You are wounded"]; G.story(s, `${enemyFull(e)} beat you before the gate, and let you live.`, true); }
    return;
  }
  const n = G.name(w!);
  if (G.skillIn(s, w!, "war") * 2 >= e.might) { dead(); s.men[w!].might = Math.min(12, s.men[w!].might + 3); s.men[w!].titles.push(`Killed ${e.name}`); sc.result = `${n} went down and killed him at the third pass, and came back up with his ring. It was your own seal-ring, from the house.`; sc.resultFx = ["Himilcon −2", `${G.short(w!)}: might +3`]; G.story(s, `${n} killed ${enemyFull(e)} before the gate.`, true); }
  else { G.fall(s, w!); e.might = Math.min(12, e.might + 1); e.grudges.push({ t: s.t, text: `He killed ${G.short(w!)}.` }); sc.result = `${n} went down to him, and was killed on the causeway. ${e.name} got off his horse and laid the shield over him, and rode back.`; sc.resultFx = [`${G.short(w!)} is dead`]; G.story(s, `${enemyFull(e)} killed ${n} before the gate.`, true); }
}
