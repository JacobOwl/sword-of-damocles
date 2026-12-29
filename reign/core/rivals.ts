// The men who play the game back. At most two at a time have an aim of their own, and work at it season after season:
// your chair, the ruin of another man at the table, or a gate left open for Carthage. Each picks the move that helps him most
// as things stand, and changes course when you block him. He pays for nothing with nothing: he uses the men, seats and might
// he really has, he can't act while he's out of the city, and every move leaves a trace that rules somebody out.
import * as G from "./engine.ts";
import { shut } from "./clear.ts";
import * as T from "./ties.ts";
import { MEN, POSTS } from "./data.ts";
import D from "../data/rivals.json" with { type: "json" };
import type { Fx, Scene, State, Step, Want } from "./types.ts";

export type Aim = "chair" | "ruin" | "gate";
export type Way = "friends" | "seat" | "crowd" | "soldiers";
interface Won { id: string; h: number; offer: string }
export interface Rival {
  who: string; aim: Aim; target?: string; born: number; men: Won[]; court: Record<string, number>; ask?: string; asked?: string; dropped?: string; sold?: boolean; sore: Partial<Record<Way, number>>;
  step: number; blocks: number; low: number; known: boolean; clear: string[]; due?: "letter" | "letter2"; pact?: string; struck?: boolean; ready?: boolean; turned?: boolean; over?: string;
  traces: { t: number; text: string }[]; log: { t: number; text: string; turn?: boolean }[];
}
/** One switch for all of it: off, and the men have no plans of their own. */
export const plans = { on: true };
const all = (s: State): Rival[] => (s.flags.plans ??= []);
const at = (s: State, id?: string) => !!id && s.men[id]?.status === "table";
/** Men with a plan still running. */
export const active = (s: State) => all(s).filter((r) => !r.over && at(s, r.who));
export const planOf = (s: State, id: string) => active(s).find((r) => r.who === id);
/** While one of them is at work for your chair, no other plot starts merely because the city has been calm. */
export const busy = (s: State) => active(s).some((r) => r.aim === "chair" && !r.turned);
/** His mind is made up: a kind word doesn't bring him to your door at night. */
export const set = (s: State, id: string) => active(s).some((r) => r.who === id && r.aim === "chair" && r.struck && G.hold(s, id) < 6);
/** A man he has won over comes when he calls. */
export const wonBy = (s: State, id: string, members: string[]) => active(s).find((r) => members.includes(r.who) && r.men.some((x) => x.id === id));

const seatName = (p?: string) => (p === "door" ? "your door" : (POSTS.find((x) => x.id === p)?.name.replace(/^The /, "the ") ?? "a seat"));
const cap = (x: string) => x.replace(/^./, (c) => c.toUpperCase());
const fill = (x: string, r: { A?: string; B?: string; P?: string; K?: string }) => cap(x.replace(/\{A\}/g, r.A ? G.short(r.A) : "").replace(/\{B\}/g, r.B ? G.short(r.B) : "").replace(/\{P\}/g, r.P ? seatName(r.P) : "").replace(/\{K\}/g, r.K ?? ""));
/** His own dice, so that he doesn't shift yours. */
const dice = (s: State, n: number) => G.rnd({ rng: s.seed * 131 + s.t * 7331 + n * 97 });
const nth = (s: State, xs: string[], r: Rival) => xs[(s.seed + r.traces.length + all(s).indexOf(r)) % xs.length];
const OFFER: Record<Want, string> = { glory: "the army", silver: "the treasury", respect: "the first place after his own", safety: "his life", people: "a vote in the assembly", power: "half of it" };
const AIM: Record<Aim, string> = { chair: "He wanted your chair.", ruin: "He wanted {B} gone.", gate: "He meant to let Carthage in." };

// ---------- what you can work out ----------
/** Who it could still be. Every move he makes clears the men who were away, and the man he worked on. */
export const suspects = (s: State, r: Rival) => (r.known ? [r.who] : G.table(s).filter((x) => !r.clear.includes(x)));
/** The last time he changed his mind, and why: you know him now, so you can follow it. */
const turn = (r: Rival) => { const l = [...r.log].reverse().find((x) => x.turn); return l && l.t > (r.traces[r.traces.length - 1]?.t ?? -1) ? ` ${l.text}` : ""; };
export interface Row { key: string; who?: string; title: string; text: string; tip: string; suspects: string[]; traces: { t: number; text: string }[] }
/** What the side panel shows: one row for each plan you've had wind of. */
export function rows(s: State): Row[] {
  return active(s).filter((r) => r.traces.length && !r.turned).map((r) => {
    const sus = suspects(s, r), title = fill(D.title[r.aim], { B: r.target });
    return { key: `plan${all(s).indexOf(r)}`, who: r.known ? r.who : undefined, title: r.known ? `${G.short(r.who)}: ${r.aim === "chair" ? "he wants your chair" : r.aim === "gate" ? "he's talking to Carthage" : `he wants ${G.short(r.target!)} gone`}` : title, suspects: sus, traces: r.traces.slice(-3),
      text: r.known ? `${now(s, r)}${turn(r)} Send for him, or watch and wait.` : `It could be ${sus.length === 1 ? "one man" : `any of ${sus.length}`}.`,
      tip: "One man, working at one thing over several seasons. He can't do anything while he's out of the city, so whenever something happens, everybody who was away is cleared. So is the man it was done to. Your spies clear more of them, or follow one man and find out." };
  });
}
function trace(s: State, r: Rival, add: (x: Step) => void, text: string, about: (string | undefined)[], delta: string[] = []) {
  for (const id of G.table(s)) if (id !== r.who && (about.includes(id) || G.away(s, id)) && !r.clear.includes(id)) r.clear.push(id);
  if (r.dropped) { text = fill(D.dropped, { P: r.dropped }) + text; r.dropped = undefined; } // you hear that he's turned to something else
  r.traces.push({ t: s.t, text });
  const left = suspects(s, r), one = !r.known && left.length === 1 && left[0] === r.who;
  if (one) { r.known = true; delta = [...delta, `It can only be ${G.short(r.who)}`]; }
  const b = about.find((x) => at(s, x));
  add({ kind: "rival", who: r.known ? r.who : undefined, other: b, title: r.known ? G.short(r.who) + (r.aim === "chair" ? " is at work" : r.aim === "gate" ? " and Carthage" : ` against ${G.short(r.target!)}`) : fill(D.title[r.aim], { B: r.target }), text, delta: [...delta, ...(r.known ? [] : [`${left.length} men it could be`])], good: false });
}
const note = (s: State, r: Rival, text: string, turn = false) => { r.log.push({ t: s.t, text: cap(text), ...(turn ? { turn } : {}) }); };
function end(s: State, r: Rival, why: string, text: string) { r.over = why; note(s, r, text, true); }

// ---------- taking up a plan ----------
/** Who'd listen to him: not a man you hold well, not his enemy. */
const wins = (s: State, r: Rival, x: string) => x !== r.who && !r.men.some((m) => m.id === x) && !G.isRival(s, r.who, x) && !s.men[x].oath && !s.men[x].hostage && !G.has(s, x, "coward") && !planOf(s, x) && G.hold(s, x) <= 6 && !(s.men[x].love >= 1 && G.hold(s, x) >= 4);
function begin(s: State) {
  const now = active(s), max = s.mode === "learn" || s.t < 3 ? 1 : 2; if (shut(s, "plans") || now.length >= max || s.t < (s.mode === "damocles" ? 0 : 1)) return;
  const last = Math.max(-9, ...all(s).map((r) => r.log[r.log.length - 1]?.t ?? r.born)); if (s.t - last < 2 && all(s).length && !now.length) return; // a season to breathe
  if (dice(s, 1) > (now.length ? 0.35 : 0.7)) return;
  const free = G.table(s).filter((x) => !planOf(s, x) && s.men[x].since < s.t && !s.plot?.members.includes(x) && !all(s).some((r) => r.who === x && s.t - r.born < 6)), m = s.men, near = s.landing - s.t;
  const opts: { r: Partial<Rival>; w: number }[] = [];
  for (const x of free) {
    const h = G.hold(s, x), j = dice(s, 11 + x.charCodeAt(0) + x.length) * 3;
    if (!s.plot && !now.some((r) => r.aim === "chair") && !G.has(s, x, "coward") && !m[x].oath && h <= (s.flags.asks?.log[x]?.refused !== undefined || s.flags.asks?.log[x]?.given !== undefined ? 6 : 2) && m[x].love < 3 && (m[x].want === "power" || (m[x].might >= 5 && (G.has(s, x, "proud") || m[x].love < 2)))) opts.push({ r: { who: x, aim: "chair" }, w: 4 + m[x].might / 2 - h / 2 + j });
    if (!s.landed && near <= 5 && MEN[x].faction !== "family" && m[x].love <= 1 && !m[x].hostage && (m[x].want === "silver" || m[x].want === "safety" || m[x].love < 0) && !all(s).some((r) => r.aim === "gate")) opts.push({ r: { who: x, aim: "gate" }, w: 6 - m[x].love + j });
    if (!s.landed && !now.some((r) => r.aim === "ruin") && !["safety", "people"].includes(m[x].want) && !G.has(s, x, "modest")) {
      const big = G.table(s).filter((y) => y !== x && !G.isFriend(s, x, y) && !T.tied(s, x, y)).map((y) => [m[y].might + (G.isRival(s, x, y) ? 4 : 0) + (planOf(s, y) ? 3 : 0) + (G.postOf(s, y) && !G.postOf(s, x) ? 2 : 0) + dice(s, 40 + y.length + y.charCodeAt(1)) * 2, y] as [number, string]).sort((p, q) => q[0] - p[0])[0];
      if (big) opts.push({ r: { who: x, aim: "ruin", target: big[1] }, w: 1 + (m[x].want === "respect" || m[x].want === "glory" ? 2 : 0) + (G.isRival(s, x, big[1]) ? 2 : 0) + j });
    }
  }
  const b = opts.sort((p, q) => q.w - p.w)[0]; if (!b) return;
  const r: Rival = { born: s.t, men: [], court: {}, sore: {}, step: 0, blocks: 0, low: -1, known: false, clear: G.table(s).filter((x) => s.men[x].since >= s.t), traces: [], log: [], ...b.r } as Rival;
  all(s).push(r); note(s, r, fill(AIM[r.aim], { B: r.target }));
}

// ---------- a season of it ----------
export function season(s: State, add: (x: Step) => void) {
  for (const r of all(s)) if (!r.over && !at(s, r.who)) end(s, r, "gone", s.men[r.who].status === "dead" ? "He died before he'd finished." : "You were rid of him before he'd finished.");
  for (const r of active(s)) { watch(s, r, add); if (r.turned) continue; blocked(s, r, add); if (!r.over) move(s, r, add); }
  deal(s, add);
  spies(s, add);
  if (!s.over && plans.on) begin(s);
}
const SPIES = (s: State) => { const o = s.posts.spies; return o && !G.away(s, o) ? o : null; };
/** Have him followed, and you learn what he's about. */
function watch(s: State, r: Rival, add: (x: Step) => void) {
  const o = SPIES(s); if (s.watch !== r.who || r.known || !o || o === r.who || r.men.some((x) => x.id === o) || r.pact === o) return;
  if (G.skillIn(s, o, "secrets") * 2 < s.men[r.who].might) return;
  r.known = true; G.story(s, `Your spies followed ${G.name(r.who)}, and found out what he was doing.`, true);
  add({ kind: "rival", who: r.who, title: `What ${G.short(r.who)} does at night`, text: `${now(s, r)} He hasn't noticed that he was followed.`, delta: ["You know what he's after"], good: true });
}
/** What following a man tells you about his nights, when it doesn't tell you everything. */
export function shadow(s: State, id: string, spy: string): string {
  const live = active(s).filter((r) => !r.known && !r.turned && r.traces.length), r = live.find((x) => x.who === id); if (!live.length) return "";
  if (r && r.who !== spy && r.pact !== spy && !r.men.some((x) => x.id === spy)) return G.skillIn(s, spy, "secrets") * 2 < s.men[id].might ? " He goes out at night, and your men have lost him every time." : "";
  if (!r) for (const x of live) if (!x.clear.includes(id)) x.clear.push(id);
  return " He goes home at night and stays there.";
}
/** Where his plan stands, in a sentence. */
export function now(s: State, r: Rival): string {
  const men = r.men.filter((x) => at(s, x.id)).map((x) => `${G.short(x.id)}, who's been promised ${x.offer}`);
  if (r.aim === "ruin") return `He's been spreading stories about ${G.short(r.target!)}, and he pays for them.`;
  if (r.aim === "gate") return `He's taken Carthage's gold${r.ready ? ", and he's told them which part of the wall to come to" : ", and he's looking for something to sell for it"}.`;
  return `He means to sit where you sit. ${men.length ? `He has ${men.join("; and ")}.` : "He has nobody yet."}`;
}
/** Your spies can't always say who it is, but they can say who it isn't. */
function spies(s: State, add: (x: Step) => void) {
  const o = SPIES(s), r = active(s).filter((x) => x.traces.length && !x.known && !x.turned)[0]; if (!o || s.watch || s.plot || !r) return;
  const bad = o === r.who || r.men.some((x) => x.id === o), can = G.table(s).filter((x) => x !== r.who && x !== o && !r.clear.includes(x)); if (!can.length || bad) return;
  const c = can[Math.floor(dice(s, 5) * can.length)]; r.clear.push(c);
  const left = suspects(s, r); if (left.length === 1) r.known = true;
  add({ kind: "rival", who: r.known ? r.who : c, title: `It isn't ${G.short(c)}`, text: `Your spies can account for every night of his this season.${r.known ? ` That leaves ${G.short(r.who)}.` : ""}`, delta: [r.known ? `It's ${G.short(r.who)}` : `${left.length} men it could be`], good: true });
}
/** He looks at what you've done since last season, and thinks again. */
function blocked(s: State, r: Rival, add: (x: Step) => void) {
  const sore = (w: Way) => { r.sore[w] = s.t + 3; r.blocks++; };
  for (const x of [...r.men]) {
    const gone = !at(s, x.id), back = !gone && (G.hold(s, x.id) >= Math.max(5, x.h + 3) || s.men[x.id].oath || s.men[x.id].hostage); if (!gone && !back) continue;
    r.men = r.men.filter((y) => y !== x); sore("friends"); note(s, r, gone ? `He lost ${G.short(x.id)}, whom he'd counted on.` : `You took ${G.short(x.id)} back from him.`, true);
    if (back && !G.away(s, r.who)) trace(s, r, add, fill(D.lost, { B: x.id }), [x.id], [`${G.short(x.id)} is yours again`]);
  }
  if (r.asked) { const p = r.asked; r.asked = undefined; if (G.postOf(s, r.who) !== p) { sore("seat"); note(s, r, `He asked for ${seatName(p)}, and you gave him nothing.`, true); if (r.traces.length) r.dropped = p; } else note(s, r, `He asked for ${seatName(p)}, and you gave it to him.`); }
  if (r.struck && !s.plot?.members.includes(r.who)) { // it came apart, and he's still here
    r.struck = false; r.men = []; r.blocks += 2; r.low = s.t + 3;
    if (G.hold(s, r.who) >= 4) return end(s, r, "beaten", "It came to nothing, and you had too much hold on him for a second try.");
    note(s, r, "It came to nothing. He began again.", true);
  }
  if (r.aim === "chair" && s.men[r.who].love >= 4 && G.hold(s, r.who) >= 7 && !r.struck) return end(s, r, "won", "He gave it up. He'd come to like you, and you held him in too many ways.");
  if (r.aim === "chair" && s.men[r.who].want === "safety") return end(s, r, "won", "He'd sat under your sword, and he didn't want the chair any more.");
  if (r.aim === "ruin" && (!at(s, r.target) || s.men[r.target!].might <= 1)) { G.grow(s, r.who, 1); return end(s, r, "done", `${G.short(r.target!)} was out of his way. You'd done it for him.`); }
  if (r.aim === "gate" && !s.landed && s.t > s.landing) return end(s, r, "gone", "Carthage had gone home without him.");
}
const strikeSilver = (s: State) => (s.mode === "learn" ? 2 : 3) + Math.min(4, G.year(s));
/** What he could bring against you tonight, and what he'd meet. He counts honestly, and he counts your guards too. */
export function weigh(s: State, r: Rival) {
  const mine = [r.who, ...r.men.filter((x) => at(s, x.id)).map((x) => x.id)], door = s.posts.door, own = !!door && mine.includes(door);
  return { force: mine.reduce((a, x) => a + G.brings(s, x), 0) + strikeSilver(s) + s.kin, guard: G.guardNow(s) - (own ? G.doorMight(s, door!) : 0) };
}
function move(s: State, r: Rival, add: (x: Step) => void) {
  if (G.away(s, r.who)) { note(s, r, "You'd sent him out of the city, and he could do nothing."); return; }
  if (s.t <= r.low) return;
  if (s.watch === r.who && SPIES(s) && G.has(s, r.who, "schemer")) { r.low = s.t + 1; r.blocks++; note(s, r, "He saw that he was being followed, and stayed at home.", true); if (r.traces.length) add({ kind: "rival", title: "It has gone quiet", text: D.quiet, good: true }); return; }
  if (r.aim === "ruin") return ruin(s, r, add);
  if (r.aim === "gate") return gate(s, r, add);
  if (r.struck) return grow(s, r, add);
  const w = weigh(s, r);
  // never before you've had two chances to notice him
  if (!s.plot && (r.known || r.traces.length >= 2) && w.force >= w.guard + 1 && (s.flags.quiet ?? -1) < s.t) return strike(s, r, add);
  if (s.t - r.born >= 9 && r.blocks >= 3) return end(s, r, "tired", "He'd been stopped too often, and he let it go.");
  grow(s, r, add);
}
/** The move that helps him most, as things stand. What you've just blocked, he leaves alone for a while. */
function grow(s: State, r: Rival, add: (x: Step) => void) {
  const m = s.men[r.who], open = (k: Way) => (r.sore[k] ?? -1) < s.t, opts: { k: Way; x?: string; w: number }[] = [], door = s.posts.door;
  if (open("friends") && r.men.length < 3) for (const x of G.table(s).filter((y) => wins(s, r, y) && !G.away(s, y))) opts.push({ k: "friends", x, w: G.brings(s, x) + (x === door ? G.doorMight(s, x) : 0) - Math.max(0, G.hold(s, x)) * 0.8 + (r.court[x] ? 2 : 0) + (T.tied(s, x, r.who) ? 2 : 0) });
  if (open("seat") && !r.struck && !["door", "army"].includes(G.postOf(s, r.who) ?? "")) { const p = door && door !== G.YOU_ID && !r.men.some((x) => x.id === door) ? "door" : "army"; if (!r.men.some((x) => x.id === s.posts[p])) opts.push({ k: "seat", x: p, w: 4 + (r.blocks ? 1 : 0) + m.might / 4 }); }
  if (open("crowd") && s.people >= 1 && s.people <= 6) opts.push({ k: "crowd", w: 1 + (6 - s.people) + (G.skillIn(s, r.who, "tongue") >= 3 ? 2 : 0) });
  if (open("soldiers") && m.might < 9) opts.push({ k: "soldiers", w: 2 + (MEN[r.who].faction === "guard" ? 2 : 0) + (G.postOf(s, r.who) === "army" ? 2 : 0) });
  // two men in the same place don't do the same thing, and neither of them is always right: any move near the best may be the one
  const love: Record<Way, number> = { friends: G.has(s, r.who, "schemer") || G.has(s, r.who, "charming") ? 2 : 0, seat: G.has(s, r.who, "proud") || G.has(s, r.who, "steadfast") ? 2 : 0, crowd: G.has(s, r.who, "beloved") || MEN[r.who].faction === "citizens" ? 3 : 0, soldiers: G.has(s, r.who, "brave") ? 2 : 0 };
  for (const o of opts) o.w += love[o.k];
  opts.sort((p, q) => q.w - p.w); const near = opts.filter((o) => o.w >= opts[0].w - 2).slice(0, 3), b = near[Math.floor(dice(s, 21) * near.length)]; if (!b) { r.low = s.t; return; }
  if (b.k === "friends") {
    const x = b.x!, need = Math.max(1, Math.ceil(G.hold(s, x) / 2)), n = (r.court[x] = (r.court[x] ?? 0) + 1);
    if (n < need) { note(s, r, `He began to work on ${G.short(x)}.`); return trace(s, r, add, fill(nth(s, D.court, r), { B: x }), [x]); }
    const offer = OFFER[s.men[x].want]; r.men.push({ id: x, h: G.hold(s, x), offer }); note(s, r, `He won ${G.short(x)}, and promised him ${offer}.`);
    if (r.struck && s.plot && s.plot.members.length < 4 && !s.plot.members.includes(x) && !G.outOfIt(s, x)) { s.plot.members.push(x); (s.plot.drew ??= {})[x] = { by: r.who, kind: "promise" }; }
    return trace(s, r, add, fill(D.win[s.men[x].want], { B: x }), [x], [`Somebody has a hold on ${G.short(x)}`]);
  }
  if (b.k === "seat") { r.ask = b.x; r.sore.seat = s.t + 2; note(s, r, `He decided that he needed ${seatName(b.x)}.`); return trace(s, r, add, fill(G.inTurn(s, "ask", D.ask), { P: b.x }), [s.posts[b.x!] ?? undefined]); }
  if (b.k === "crowd") { s.people = Math.max(0, s.people - 1); r.sore.crowd = s.t + 2; note(s, r, "He paid men to turn the people against you."); return trace(s, r, add, nth(s, D.crowd, r), [], ["People −1"]); }
  G.grow(s, r.who, 1); r.sore.soldiers = s.t + 1; note(s, r, "He spent money on your soldiers."); trace(s, r, add, nth(s, D.soldiers, r), [], ["Somebody's might +1"]);
}
function strike(s: State, r: Rival, add: (x: Step) => void) {
  r.struck = true; const men = r.men.map((x) => x.id).slice(0, 3);
  s.plot = { members: [r.who, ...men], drew: Object.fromEntries(men.map((x) => [x, { by: r.who, kind: "promise" }])), silver: strikeSilver(s) + (s.flags.seed ?? 0), born: s.t, clues: [], reported: 0, known: r.known ? [r.who] : [] }; s.flags.seed = 0; s.flags.lastPlot = s.t;
  s.plot.reported = G.plotAll(s); const c = G.giveClue(s, true), w = weigh(s, r);
  note(s, r, `He counted his men and your guards, ${w.force} against ${w.guard}, and called his friends together.`, true);
  add({ kind: "plot", who: r.known ? r.who : undefined, title: r.known ? `${G.short(r.who)} has called his friends together` : "They have begun to meet", text: `The man who wanted your chair thinks that he can take it now. ${men.length ? `He has ${men.length === 1 ? "one other" : `${men.length} others`} with him.` : "He's alone in it, so far."} ${c?.text ?? ""}`, good: false });
  G.story(s, G.lineOf(s, "plotBegan", {}), false, undefined, "plotBegan");
}
function ruin(s: State, r: Rival, add: (x: Step) => void) {
  const B = r.target!; if (r.due || s.landed) return;
  r.step++;
  if (r.step === 1) { note(s, r, `He put a story about against ${G.short(B)}.`); return trace(s, r, add, fill(nth(s, D.rumour, r), { B }), [B]); }
  if (r.step === 2) { r.due = "letter"; return; }
  if (r.step === 3) { G.grow(s, B, -1); G.grow(s, r.who, 1); note(s, r, `The letter had done nothing, so he took the credit for ${G.short(B)}'s work instead.`, true); return trace(s, r, add, `The letter against ${G.short(B)} came to nothing, so he's trying something else. ${fill(nth(s, D.spoil, r), { B })}`, [B], [`${G.short(B)}: might −1`]); }
  if (r.step === 4) { r.due = "letter2"; return; }
  if (s.men[r.who].might >= 4 && G.hold(s, r.who) <= 5 && !active(s).some((x) => x.aim === "chair") && !G.has(s, r.who, "coward")) { r.aim = "chair"; r.born = s.t; r.blocks = 0; r.sore = {}; r.clear = []; r.traces = []; r.known = false; note(s, r, `You wouldn't rid him of ${G.short(B)}. He began to think that the fault was in you.`, true); s.men[r.who].want = "power"; return; }
  if (!G.isRival(s, r.who, B)) s.rivals.push([r.who, B]);
  end(s, r, "tired", `You wouldn't rid him of ${G.short(B)}. He stopped trying, and they were enemies.`);
}
function gate(s: State, r: Rival, add: (x: Step) => void) {
  if (r.step === 0) { r.step = 1; note(s, r, "He took Carthage's gold."); return trace(s, r, add, D.coin, []); }
  const holds = ["walls", "ships", "army"].find((p) => { const h = s.posts[p]; return !!h && (h === r.who || r.men.some((x) => x.id === h)); });
  if (holds) { if (!r.ready) { r.ready = true; note(s, r, `He sold them ${seatName(holds)}.`); trace(s, r, add, fill(D.post, { P: holds }), []); } return; }
  r.ready = false;
  const p = ["walls", "ships"].find((q) => s.posts[q] && s.posts[q] !== G.YOU_ID && wins(s, r, s.posts[q]!)) ?? "";
  if (p && r.step >= 2) { const x = s.posts[p]!; r.men.push({ id: x, h: G.hold(s, x), offer: "a house in Carthage" }); note(s, r, `He bought ${G.short(x)}, who had ${seatName(p)}.`); return trace(s, r, add, fill(D.win.safety, { B: x }), [x], [`Somebody has a hold on ${G.short(x)}`]); }
  if ((r.sore.seat ?? -1) < s.t) { r.step = 2; r.ask = "walls"; r.sore.seat = s.t + 2; note(s, r, "He needed a part of the wall to sell."); trace(s, r, add, fill(G.inTurn(s, "ask", D.ask), { P: "walls" }), [s.posts.walls ?? undefined]); } else r.step = 2;
}
/** Two men with plans find each other out, and each is useful to the other. */
function deal(s: State, add: (x: Step) => void) {
  const [a, b] = active(s).filter((r) => !r.turned && !G.away(s, r.who)); if (!a || !b || a.pact || b.pact || G.isRival(s, a.who, b.who) || a.target === b.who || b.target === a.who || !(a.blocks + b.blocks) || dice(s, 9) > 0.5) return;
  a.pact = b.who; b.pact = a.who; const c = [a, b].find((r) => r.aim === "chair"), o = c === a ? b : a;
  note(s, a, `He came to an understanding with ${G.short(b.who)}.`, true); note(s, b, `He came to an understanding with ${G.short(a.who)}.`, true);
  if (c && c.men.length < 3) c.men.push({ id: o.who, h: Math.max(G.hold(s, o.who), 2), offer: o.aim === "ruin" ? `${G.short(o.target!)}'s head` : "a friend in Carthage" });
  add({ kind: "rival", title: "Two of them agree", text: D.pact, delta: ["Two plans may be one"], good: false });
}

// ---------- the start of a season ----------
/** His request goes among the others; his letter or his offer comes to you as a scene. */
export function open(s: State): Scene | null {
  if (s.t < 1) return null;
  for (const r of active(s)) if (r.ask && !r.turned) {
    const p = r.ask; r.ask = undefined; if (s.posts[p] === r.who) continue;
    r.asked = p; s.intents = [{ who: r.who, kind: "seat" as const, post: p }, ...s.intents.filter((i) => i.who !== r.who)].slice(0, 2);
  }
  for (const r of active(s)) if (r.aim === "gate" && r.ready && s.landed && !G.away(s, r.who)) {
    const p = ["walls", "ships", "army"].find((q) => s.posts[q] === r.who || r.men.some((x) => x.id === s.posts[q])), a = s.attacks.find((x) => x.on === p);
    if (a) { a.force += 4; note(s, r, `He let them in by ${seatName(p)}.`); if (!r.known) r.traces.push({ t: s.t, text: fill(D.gate, { P: p }) }); (s.flags.shown ??= []).push(a.on); }
  }
  if (s.landed || s.scenes.some((x) => x.kind === "landing")) return null;
  const l = active(s).find((r) => r.due && at(s, r.target)); if (l) return letter(s, l);
  const pair = active(s).filter((r) => r.pact && !r.turned && !r.sold && planOf(s, r.pact)).sort((a, b) => G.hold(s, b.who) - G.hold(s, a.who))[0];
  if (pair && planOf(s, pair.pact!)!.blocks + pair.blocks >= 2) return sale(s, pair);
  return null;
}
const roles = (r: Rival) => ({ A: r.who, B: r.target });
/** Is there anything in it? Only if the man he accuses really is working against you. */
const real = (s: State, id: string) => !!s.plot?.members.includes(id) || active(s).some((r) => r.who === id && r.aim !== "ruin");
function letter(s: State, r: Rival): Scene {
  const k: "letter" | "letter2" = r.due === "letter2" && s.flags.dyer ? "letter" : r.due!; if (k === "letter2") s.flags.dyer = true; r.due = undefined; const o = SPIES(s), hand = o && o !== r.who && o !== r.target && o !== G.YOU_ID, B = G.short(r.target!), A = G.short(r.who);
  r.known = true; // he has walked in and shown you whose enemy he is
  note(s, r, k === "letter" ? `He brought you a letter in ${B}'s name. ${real(s, r.target!) ? "It was a true one." : "He'd had it written."}` : `He brought you a witness against ${B}.`);
  return { kind: "rival", id: k, who: r.who, ...roles(r), art: k === "letter" ? "letter" : "trial", title: fill(D.scenes[k].title, roles(r)), text: fill(D.scenes[k].text, roles(r)), options: [
    { label: `Take ${B}'s seat and honours from him`, fx: [["unseat", "B"], ["might", "B", -2], ["love", "B", -3], ["love", "A", 1]], after: "", deed: `you took everything from him because of a ${k === "letter" ? "letter" : "dyer"}` },
    { label: k === "letter" ? "Have the handwriting compared" : "Have the dyer questioned", cost: 3, blocked: hand ? undefined : "Needs a spymaster who isn't one of the two", fx: [["silver", -3]], after: "", hint: `Silver −3. You learn if it's true. ${A} will hear that you asked.` },
    { label: k === "letter" ? `Burn it, and tell ${B}` : `Send the dyer home, and tell ${B}`, fx: [["love", "B", 2], ["love", "A", -2], ["enemies", "A", "B"]], after: "", deed: `you told ${B} who had ${k === "letter" ? "brought you the letter" : "spoken against him"}` },
    { label: "Thank him, and do nothing", fx: [], after: "", hint: "Nothing happens tonight. He'll remember that." },
  ] } as Scene;
}
function sale(s: State, r: Rival): Scene {
  r.sold = true; const post = POSTS.find((p) => p.skill === best(r.who) && s.posts[p.id] !== r.who)?.id ?? "treasury";
  return { kind: "rival", id: "sale", who: r.who, A: r.who, art: "coins", title: fill(D.scenes.sale.title, roles(r)), text: fill(D.scenes.sale.text, { A: r.who, P: post }), options: [
    { label: "\"You'll have it.\"", fx: [["promise", "A"], ["might", "A", 1], ["love", "A", 1]], after: "" },
    { label: "Offer silver instead", cost: 4, fx: [["silver", -4]], after: "", hint: "Silver −4. He tells you the name, and leaves something out." },
    { label: "\"And what did you say, when he asked you?\"", fx: [["love", "A", -2]], after: "", deed: "he came to you with a name and you asked what he'd been doing", hint: "You learn what he's been doing himself. The other man is warned." },
    { label: "Send him home", fx: [["love", "A", -1]], after: "", deed: "he came to you with a name and you sent him home", hint: "He'll go back to the other man." },
  ] } as Scene;
}
const best = (id: string) => (["war", "silver", "tongue", "secrets"] as const).reduce((a, b) => (MEN[id].skills[b] > MEN[id].skills[a] ? b : a));

// ---------- sending for him ----------
export function accuseInfo(s: State, id: string): { ok: boolean; why?: string; gives: string } {
  const gives = planOf(s, id)?.known ? "You talk it over, and decide what he's going to be." : "If you're right, he'll have to deal with you. If you're wrong: heart −2, and the real one hears of it.";
  if (s.phase !== "plan" || !at(s, id)) return { ok: false, why: "Not now.", gives };
  if (s.flags.sent === s.t) return { ok: false, why: "You've had this talk with one man this season.", gives };
  if (!planOf(s, id)?.known && !rows(s).length) return { ok: false, why: "You've heard of nothing that he could be doing.", gives };
  if (s.plot?.members.includes(id)) return { ok: false, why: "He's past talking to. There's a plot.", gives };
  if (planOf(s, id)?.turned) return { ok: false, why: "He's working for you already.", gives };
  return { ok: true, gives };
}
export function accuse(s: State, id: string) {
  if (!accuseInfo(s, id).ok) return;
  s.inputs.push({ k: "accuse", id }); s.flags.sent = s.t; s.flags.midplan = true; s.phase = "scene"; const r = planOf(s, id);
  if (!r) {
    for (const x of active(s)) { if (!x.clear.includes(id)) x.clear.push(id); if (!x.known) { x.low = s.t; x.blocks++; note(s, x, `You accused ${G.short(id)} of what he was doing himself. He took more care after that.`, true); } }
    s.scenes = [{ kind: "rival", id: "wrong", who: id, A: id, art: "walls", title: fill(D.scenes.wrong.title, { A: id }), text: fill(D.scenes.wrong.text, { A: id }), options: [{ label: "Beg his pardon", fx: [["love", "A", -2]], after: "He said that it was nothing. He went home by the long way, and he's told his wife.", deed: "you accused him of what another man was doing" }, { label: "\"See that it stays so.\"", fx: [["love", "A", -3], ["dread", 1]], after: "He was silent all the way back along the wall.", deed: "you accused him of what another man was doing" }] } as Scene]; return;
  }
  r.known = true; const p = G.postOf(s, id);
  s.scenes = [{ kind: "rival", id: "talk", who: id, A: id, art: "walls", title: fill(D.scenes.talk.title, { A: id }), text: fill(D.scenes.talk.text, { A: id, K: now(s, r) }), options: [
    { label: r.aim === "ruin" ? "\"You may have your quarrel. Do it in the open.\"" : "\"There's room for a second man. Be that.\"", fx: r.aim === "ruin" ? [["enemies", "A", "B"], ["love", "A", 1]] : [["love", "A", 3], ["might", "A", 2], ["owe", "A", 1]], after: "", hint: r.aim === "ruin" ? undefined : `${G.short(id)}: heart +3, might +2, and he owes you. He gives it up. The others will want to know why.` },
    { label: "\"It stops tonight.\"", fx: [["love", "A", -1], ["owe", "A", 1], ["dread", 1]], after: "", deed: "you walked him along the wall and told him where the guards were standing", hint: "He stops, and owes you for his life. It doesn't change what he wants." },
    { label: "\"Go on with it, and tell me everything.\"", fx: [], after: "", hint: "If his heart and what binds him come to 4 or more, he's your ear among the others. If not, he'll say yes, and go on." },
    ...(p ? [{ label: "Take his seat, and say why to nobody", fx: [["unseat", "A"], ["might", "A", -2], ["love", "A", -3]] as Fx[], after: "", deed: "you took his seat and wouldn't tell anybody why" }] : []),
  ].map((o) => ({ ...o, fx: o.fx as Fx[] })), B: r.target } as Scene];
}

/** What came of your answer. Called after the option's own effects. */
export function answer(s: State, sc: Scene, i: number) {
  if (sc.kind !== "rival") return; const r = active(s).find((x) => x.who === sc.A); if (!r) { sc.result = sc.options[i].after || ""; return; }
  const A = G.short(r.who), B = r.target ? G.short(r.target) : "", out = (t: string, fx: string[] = []) => { sc.result = t; sc.resultFx = [...(sc.resultFx ?? []), ...fx]; };
  if (sc.id === "letter" || sc.id === "letter2") {
    const t = real(s, r.target!), him = planOf(s, r.target!), dyer = sc.id === "letter2"; // the second time it's a witness and not a letter
    if (i === 0) { G.grow(s, r.who, 1); end(s, r, "done", `You did it for him. ${t ? `${B} had been guilty, as it happens.` : `${B} had done nothing.`}`); G.story(s, `${G.name(r.who)} brought you a ${dyer ? "witness" : "letter"}, and you broke ${B} for it.`, true); return out(`${dyer ? `${B} asked to see the dyer, and you had him brought in. ${B} said that he'd never bought cloth from him.` : `${B} asked to see the letter, and you showed it to him. He said that it was very well written.`} ${A} was sorry for him at dinner, and said so more than once.`, [`${A}: might +1`]); }
    if (i === 1) {
      if (t) { if (him) him.known = true; if (s.plot?.members.includes(r.target!) && !s.plot.known.includes(r.target!)) s.plot.known.push(r.target!); end(s, r, "done", `${dyer ? "The dyer had told the truth" : "The letter was true"}, and you found it out. He'd got what he wanted.`); G.feel(s, r.who, 1, "you believed him, and he was right"); G.story(s, dyer ? `The dyer told the truth about ${B}.` : `The letter against ${B} was true.`, true); return out(dyer ? `They asked him the same things for two nights, and he never changed his answers. One of the letters was still in his house, in ${B}'s hand.` : `The clerks sat over it for two nights. The hand is ${B}'s, and so is the spelling.`, [`${B} is guilty`, `${A}: heart +1`]); }
      r.known = true; r.blocks += 2; r.low = s.t + 1; note(s, r, dyer ? "You had his witness questioned, and he knew it." : "You had the handwriting looked at, and he knew it.", true); G.story(s, dyer ? `The dyer who spoke against ${B} had been paid by ${A}.` : `The letter against ${B} was forged, and ${A} had brought it.`, true); if (dyer) return out(`On the second night he said that he'd never carried a letter in his life. ${A} had paid off his debts.`, [`${A} paid the witness`, "He doesn't know that you're sure"]); return out(`The hand is ${B}'s, or very like it. But the wax is the kind they use for ${A}'s own accounts, and the clerk has seen a good deal of it.`, [`${A} forged it`, "He doesn't know that you're sure"]);
    }
    if (i === 2) { r.blocks++; note(s, r, dyer ? `You sent the witness home, and told ${B}.` : `You burned it, and told ${B}.`, true); if (dyer) return out(`You sent the dyer home, and then you sent for ${B}. He thanked you. Then he asked who'd brought the man, and you told him.`); return out(`You burned it at the lamp with ${B} standing there. He thanked you. Then he asked who'd brought it, and you told him.`); }
    r.blocks++; note(s, r, "You thanked him, and did nothing.", true); return out(dyer ? "He bowed, and took the dyer away with him. You've had the man's name written down." : "He bowed and left it on the table. You've put it in the box with the others.");
  }
  if (sc.id === "sale") {
    const q = planOf(s, r.pact!); if (!q) return out("The man he meant has gone already.");
    if (i === 0 || i === 1) { q.known = true; q.pact = undefined; if (i === 0) { end(s, r, "sold", `He sold you ${G.short(q.who)} for a promise.`); s.flags[`sold_${r.who}`] = q.who; } else { r.pact = undefined; note(s, r, `He sold you ${G.short(q.who)} for silver, and kept his own plans to himself.`, true); } if (!G.isRival(s, r.who, q.who)) s.rivals.push([r.who, q.who]); q.men = q.men.filter((x) => x.id !== r.who); note(s, q, `${A} sold him to you.`, true); G.story(s, `${G.name(r.who)} sold you ${G.short(q.who)}'s name.`, true); return out(`"It's ${G.short(q.who)}," he said. ${now(s, q)}`, [`You know what ${G.short(q.who)} is after`, ...(i ? [] : [`He expects a seat by season's end`])]); }
    if (i === 2) { r.known = true; q.low = s.t + 1; q.blocks++; r.pact = q.pact = undefined; note(s, r, "He'd come to sell another man, and you asked about himself.", true); note(s, q, `${A} had been to see you. He took more care after that.`, true); return out(`He hadn't expected it. He talked for some time about his duty to you. ${now(s, r)}`, [`You know what ${A} is after`]); }
    note(s, r, "You wouldn't buy what he had to sell.", true); return out("He said that he'd only wanted to be useful. He didn't go straight home.");
  }
  if (i === 0) {
    end(s, r, "bought", r.aim === "ruin" ? "You told him to have his quarrel in the open." : "You offered him the second place, and he took it."); r.known = true; if (r.aim !== "ruin") { if (s.men[r.who].want === "power") { s.men[r.who].want = "respect"; s.men[r.who].wantKnown = true; } const w = G.watcher(s, r.who); if (w) { G.feel(s, w, -1, `you made ${A} the second man in the city`); return finish2(`He asked if you meant it, and you gave him your hand. At the next dinner he sat beside you. ${G.short(w)} saw where he sat.`, [`${G.short(w)}: heart −1`]); } }
    return finish2(r.aim === "ruin" ? `${A} insulted ${B} at dinner the same evening. Everybody was relieved to have it said.` : "He asked if you meant it, and you gave him your hand.");
  }
  if (i === 1) { end(s, r, "stopped", "You told him to stop, and he stopped."); return finish2(`He said that it would stop. He thanked you for not calling the guard, and you said that they were at the foot of the stairs.`); }
  if (i === 2) {
    if (G.hold(s, r.who) >= 4) { r.turned = true; r.known = true; r.log.push({ t: s.t, text: "He went on with it, and told you everything.", turn: true }); const q = active(s).find((x) => x !== r); if (q) q.known = true; const n = r.men.filter((x) => at(s, x.id)); for (const x of n) G.see(s, x.id); r.over = "turned"; s.guard = Math.min(15, s.guard + 2); G.story(s, `${G.name(r.who)} worked for you after that, among your enemies.`, true); return finish2(`He thought about it for the length of the wall. ${n.length ? `Then he told you who'd listened to him: ${n.map((x) => G.short(x.id)).join(" and ")}.` : "Then he said that nobody had listened to him yet, and that he'd tell you when they did."}${q ? ` He gave you another name besides, ${G.short(q.who)}. ${now(s, q)}` : ""}`, ["Guard +2", ...n.map((x) => `You learn what ${G.short(x.id)} feels`), ...(q ? [`You know what ${G.short(q.who)} is after`] : [])]); }
    r.known = false; r.clear = []; r.traces = []; r.low = s.t + 1; note(s, r, "He agreed to be your ear, and went on as before.", true); return finish2("He said yes at once. He said that he'd been hoping you would ask.");
  }
  r.blocks += 2; r.low = s.t + 1; note(s, r, "You took his seat, and he knew why.", true); return finish2("He handed over the keys the next morning, counted them out, and asked for a receipt.");
  function finish2(t: string, fx: string[] = []) { out(t, fx); }
}

// ---------- afterwards ----------
/** What each of them was doing behind you, season by season, for the last page. */
export function verdicts(s: State): { who: string; aim: string; lines: { t: number; text: string; turn?: boolean }[] }[] {
  return all(s).filter((r) => r.log.length > 1 || !r.over).map((r) => ({ who: r.who, aim: r.log[0].text, lines: r.log.slice(1).filter((x, i, a) => i === 0 || x.text !== a[i - 1].text) }));
}
