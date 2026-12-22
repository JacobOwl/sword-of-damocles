// The man who means to be a king. One of the men you sent away, or one you kept, has a plan of his own. He works at it every two years,
// he uses only what he has, and each piece of work leaves a trace. When he's ready he puts on a crown, and the men he's won go with him.
// The model is Leptines and Philistus, who married their houses together across the sea without telling Dionysius (Plutarch, Dion 11).
import * as G from "../core/engine.ts";
import * as T from "../core/ties.ts";
import type { Fx, State, Step } from "../core/types.ts";
import { PLACES } from "./places.ts";
import tracesJ from "./data/traces.json" with { type: "json" };
import { apply, clients, emp, farHold, fxText, homeHold, nextTo, pick, placeOf, step, tell } from "./core.ts";
import type { Crown, EScene } from "./types.ts";

const at = (s: State, id: string) => s.men[id]?.status === "table";
export const crownOf = (s: State): Crown | null => { const c = emp(s).crown; return c && at(s, c.who) ? c : null; };
/** How loosely he's held, wherever he is. */
/** What each free town that listens to him adds to a man who has begun to think of himself as a king. */
const pull = (s: State, id: string) => s.men[id].might + (s.men[id].want === "power" ? 3 : 0) + clients(s, id).length * 2 - slack(s, id) * 1.2;
const slack = (s: State, id: string) => { const p = placeOf(s, id); return p ? farHold(s, id, p) : homeHold(s, id) - 2; };
const listed = (xs: string[]) => xs.map(G.short).join(", ").replace(/, ([^,]*)$/, " and $1");
const listed2 = (xs: string[]) => xs.map((x) => PLACES[x].name).join(", ").replace(/, ([^,]*)$/, " and $1");
export const suspects = (s: State) => { const c = crownOf(s); return !c ? [] : c.known ? [c.who] : G.table(s).filter((x) => !c.clear.includes(x)); };

/** The sign that a piece of work leaves behind, in words you haven't read before if there are any left. */
function said(s: State, k: string): string { const e = emp(s), n = (e.used[`trace_${k}`] = (e.used[`trace_${k}`] ?? -1) + 1), xs = (tracesJ as any)[k] as string[]; return xs[n % xs.length]; }
/** Does somebody start? The bigger and the looser he is, the likelier it's him. */
function begin(s: State) {
  const e = emp(s); if (e.turn < Math.max(1, e.crownQuiet)) return;
  const can = G.table(s).filter((x) => { const m = s.men[x], p = placeOf(s, x); return m.might >= 3 && !G.has(s, x, "coward") && !(G.has(s, x, "pious") && m.oath) && slack(s, x) <= (m.want === "power" ? 4 : 2) + (p && PLACES[p].ring >= 2 ? 1 : 0) + Math.min(2, clients(s, x).length) && !s.plot?.members.includes(x); });
  const who = can.sort((a, b) => pull(s, b) - pull(s, a) || a.localeCompare(b))[0];
  if (who) e.crown = { who, born: e.turn, men: [], spears: 0, known: false, clear: [], traces: [], moves: [] };
}
/** Clears a couple of men who couldn't have done it, and says how you know. */
function trace(s: State, c: Crown, text: string, not: string[] = []) {
  const ok = G.table(s).filter((x) => x !== c.who && !c.men.includes(x) && !c.clear.includes(x)), here = !placeOf(s, c.who), side = ok.filter((x) => !!placeOf(s, x) === here), other = side.length && G.rnd(s) < 0.6 ? side : [pick(s, ok)].filter(Boolean), out = [...new Set([...not.filter((x) => ok.includes(x)), ...other])].slice(0, Math.max(0, Math.min(3, G.table(s).filter((x) => !c.clear.includes(x)).length - (c.traces.length ? 2 : 3)))); // at least three it could be after the first sign, and two after the next
  c.clear.push(...out);
  const why = !out.length ? "" : other === side ? (here ? ` ${listed(out)} ${out.length > 1 ? "were" : "was"} abroad, and couldn't have done it.` : ` ${listed(out)} ${out.length > 1 ? "were" : "was"} here in the city all year.`) : ` It wasn't ${listed(out)}: you've had ${out.length > 1 ? "their" : "his"} accounts read.`;
  c.traces.push({ t: emp(s).turn, text: text + why }); step(s, { kind: "crown", title: "Somebody is busy", text: text + why, good: false });
}
/** One piece of work. He takes the best of what's open to him, and not the same thing twice running. */
export function work(s: State) {
  const e = emp(s); if (e.crown && !crownOf(s)) { e.crown = null; e.crownQuiet = e.turn + 1; }
  if (!e.crown) { begin(s); if (!e.crown) return; }
  const c = e.crown, id = c.who, m = s.men[id], here = placeOf(s, id), far = slack(s, id); if (c.ear) return;
  if (s.plot?.members.includes(id)) return;
  if (far >= 6) { e.past.push({ who: id, end: "gave it up", turn: e.turn }); e.crown = null; e.crownQuiet = e.turn + 2; step(s, { kind: "note", title: "Whoever it was has stopped", text: "The recruiters have gone home, and nobody's asking about ships.", good: true }); return; }
  c.men = c.men.filter((x) => at(s, x) && slack(s, x) <= 5);
  // is he ready?
  const age = e.turn - c.born; if (age >= 2 && c.traces.length >= 2 && (c.men.length >= 1 || c.spears >= 2) && far <= 4) return rise(s, c);
  const won = G.table(s).filter((x) => x !== id && !c.men.includes(x) && !G.isRival(s, x, id) && !T.tied(s, x, id) && slack(s, x) <= 4 && !(s.men[x].oath && !s.men[x].falseOath && s.men[x].love >= 2));
  const opts: { k: string; n: number }[] = [];
  if (won.length) opts.push({ k: "wed", n: 5 + (here ? 1 : 0) + (m.want === "power" ? 1 : 0) - c.men.length * 2 });
  opts.push({ k: "spears", n: 3 + (G.skillIn(s, id, "war") >= 3 ? 2 : 0) + (here ? 1 : -2) - c.spears });
  const enemy = G.table(s).filter((x) => x !== id && !c.men.includes(x) && placeOf(s, x) && slack(s, x) >= 2).sort((a, b) => (here ? +nextTo(placeOf(s, b)!, here) - +nextTo(placeOf(s, a)!, here) : 0) || slack(s, b) - slack(s, a))[0];
  if (enemy) opts.push({ k: "letter", n: 3 + (G.skillIn(s, id, "tongue") >= 4 || G.has(s, id, "schemer") ? 2 : 0) });
  opts.push({ k: "door", n: 2 + (G.skillIn(s, id, "secrets") >= 3 ? 2 : 0) + (s.plot ? 2 : 0) });
  const own = clients(s, id); if (own.length) opts.push({ k: "statue", n: 3 + own.length + (here ? -1 : 1) });
  const best = opts.map((o) => ({ ...o, n: o.n - (c.last === o.k ? 3 : 0) + G.rnd(s) * 2.5 })).sort((a, b) => b.n - a.n)[0].k; c.last = best;
  if (best === "wed") {
    const w = won.sort((a, b) => (here ? +nextTo(placeOf(s, b) ?? "", here) - +nextTo(placeOf(s, a) ?? "", here) : 0) || slack(s, a) - slack(s, b))[0]; c.men.push(w); (s.flags.ties ??= []).push({ a: id, b: w, kind: "marriage", t: s.t, known: false });
    c.moves.push(`married his house to ${G.short(w)}'s`); trace(s, c, said(s, "wed"));
  } else if (best === "spears") { c.spears++; G.grow(s, id, 1); c.moves.push("hired spears of his own"); trace(s, c, said(s, "spears")); }
  else if (best === "statue") { G.grow(s, id, 1); c.moves.push(`had ${PLACES[own[0]].name} vote him a gold crown`); trace(s, c, said(s, "statue"), G.table(s).filter((x) => !clients(s, x).length)); }
  else if (best === "door") { if (s.plot) s.plot.silver += 2; else s.flags.seed = (s.flags.seed ?? 0) + 2; c.moves.push("sent silver to men in Syracuse who wanted you dead"); trace(s, c, said(s, "door")); }
  else { c.moves.push(`wrote to you about ${G.short(enemy)}`); e.scenes.push(slander(s, enemy)); c.traces.push({ t: e.turn, text: `Somebody wrote to you, without a name, to say that ${G.short(enemy)} meant to be a king.` }); c.clear.push(enemy); }
}
function slander(s: State, x: string): EScene {
  const p = placeOf(s, x)!, n = G.short(x);
  return { kind: "hint", art: "letter", title: `A letter about ${n}`, roles: { A: x, P: p }, who: [x], text: `There's no name at the bottom of it. It says that ${n} has been having a crown made at ${PLACES[p].name}, by a goldsmith called Chersis, in the street behind the fish market. It gives the weight.`, options: [
    { label: `Call ${n} home`, fx: [["comehome", x], ["love", x, -2]], after: `He came at once. He'd brought the goldsmith with him, who had made him a cup. ${PLACES[p].name} has nobody in it.` },
    { label: "Send a man to look in the goldsmith's shop", cost: 2, fx: [["silver", -2], ["reveal", x]], after: `There was a goldsmith called Chersis. He was making a cup. You know now what ${n} feels about you, and you know that somebody wanted you to think otherwise.` },
    { label: `Send ${n} the letter`, fx: [["love", x, 1], ["drift", x, -1]], after: "He wrote back that the weight was wrong for a crown. He'd like to know who sent it, and so would you." }] };
}
/** The day comes. He crowns himself, and the men he's won go with him, or open your door. */
function rise(s: State, c: Crown) {
  const e = emp(s), id = c.who, here = placeOf(s, id), men = [...c.men]; e.crown = null; e.crownQuiet = e.turn + 3; e.past.push({ who: id, end: here ? "made himself a king" : "came for your chair", turn: e.turn });
  const own = here ? [] : clients(s, id).sort((a, b) => PLACES[b].silver - PLACES[a].silver);
  if (!here && own.length >= 2) { // the towns that listen to him have made him an offer
    for (const x of own.slice(1)) { e.places[x].holder = "free"; e.places[x].patron = undefined; }
    for (const x of men) if (!placeOf(s, x)) { if (s.plot) { if (!s.plot.members.includes(x)) s.plot.members.push(x); } else { s.plot = { members: [x], silver: 3, born: s.t, clues: [], reported: 0, known: [] }; G.giveClue(s, true); } }
    crown(s, id, own[0], false, men); const sc = e.scenes[e.scenes.length - 1]; sc.text = `${G.short(id)} has gone. His house was empty this morning, and there was a cup on the table with some wine in it.\n\n${listed2(own)} ${own.length > 2 ? "have all" : "have both"} written to say that they've chosen a leader. They thank you for the introduction.`; sc.title = `King ${G.short(id)}`; return;
  }
  if (!here) { // he never left: it's your chair he wants
    const all = [id, ...men.filter((x) => !placeOf(s, x))]; if (s.plot) { for (const x of all) if (!s.plot.members.includes(x)) s.plot.members.push(x); s.plot.silver += c.spears; } else { s.plot = { members: all, silver: 2 + c.spears * 2 + (s.flags.seed ?? 0), born: s.t, clues: [], reported: 0, known: [] }; s.flags.seed = 0; }
    G.giveClue(s, true); step(s, { kind: "plot", title: "They've begun to count your guards", text: "The man who was so busy has stopped. A cook heard your name, and the number of men on your stairs.", good: false }); tell(s, "Somebody at your own table had finished getting ready."); return;
  }
  for (const x of men) { const q = placeOf(s, x); if (q) e.places[q].drift = 2; else if (s.plot) { if (!s.plot.members.includes(x)) s.plot.members.push(x); } else { s.plot = { members: [x], silver: 3 + (s.flags.seed ?? 0), born: s.t, clues: [], reported: 0, known: [] }; s.flags.seed = 0; G.giveClue(s, true); } }
  crown(s, id, here, false, men);
}

// ---------- the crown ----------
export function crown(s: State, id: string, pl: string, refused: boolean, men: string[] = []) {
  const e = emp(s), p = e.places[pl], m = s.men[id], n = G.short(id), t = PLACES[pl].name; if (e.crown?.who === id) { e.past.push({ who: id, end: "made himself a king", turn: e.turn }); e.crown = null; e.crownQuiet = e.turn + 2; }
  p.holder = "rebel"; p.king = id; p.drift = 0; delete s.plan[id]; m.status = "exile"; m.love = Math.min(m.love, -2); G.leavePlot(s, id); e.ears = e.ears.filter((x) => x !== pl); tell(s, `${G.name(id)} made himself king in ${t}.`, true);
  const far = men.filter((x) => placeOf(s, x));
  e.scenes.push({ kind: "crown", place: pl, art: "letter", title: refused ? `${n} isn't coming home` : `King ${n}`, who: [id], roles: { A: id, P: pl }, text: `${refused ? `You wrote to ${n} and told him to come home. The answer came back with the same messenger. He's well, and he'll stay where he is. The messenger says that he was wearing a crown.` : `No silver has come from ${t}, and no letter. A merchant paid his harbour dues this morning with a new coin, and it has ${n}'s head on it.`}${far.length ? `\n\n${listed(far)} ${far.length > 1 ? "have" : "has"} sent him presents.` : ""}`, options: [
    ...(m.hostage ? [{ label: "Write to him about his son's health", fx: [["dread", 2], ["name", -1]] as Fx[], go: "son", hint: `${n} gives ${t} back and comes home. His heart: hates you` }] : []),
    ...(m.owes ? [{ label: "Send him the list of what he owes you", fx: [] as Fx[], go: "debt", hint: m.owes >= 2 ? `${n} comes home, and all his debts are paid` : `He sends you silver this once, and keeps the crown. The debt is paid` }] : []),
    { label: `Write to him as "my brother, the King of ${t}"`, fx: [["dread", -2]], go: "brother", hint: "He's a friend, and pays 1 silver. The men you've sent away will see that it can be done" },
    { label: "Send no answer, and count your ships", fx: [], go: "war", hint: `${t} is an enemy town. It has its walls, and his might of ${m.might}` }] });
}
export function crownChoice(s: State, sc: EScene, i: number) {
  const e = emp(s), o = sc.options[i], id = sc.roles.A, m = s.men[id], p = e.places[sc.place!], n = G.short(id), t = PLACES[p.id].name; apply(s, o.fx, sc.roles); sc.resultFx = fxText(s, o.fx);
  const home = () => { p.holder = "you"; p.king = undefined; p.bare = -1; m.status = "table"; m.seen = s.t; };
  if (o.go === "son") { home(); m.love = -4; G.grow(s, id, -3); m.log.push({ t: s.t, love: -4, why: "you wrote to him about his son" }); sc.result = `You wrote that the boy was well, except for a cough, and that you worried about him on the stairs. ${n} was on the quay in six days. He'd left the crown behind.`; tell(s, `You wrote to ${n} about his son, and he gave ${t} back.`, true); }
  if (o.go === "debt") { if (m.owes >= 2) { home(); m.owes = 0; m.love = -1; G.grow(s, id, -2); sc.result = `It was a short list. He came home on the next ship. He has never mentioned it, and you haven't either.`; tell(s, `${n} paid what he owed you, with ${t}.`, true); } else { m.owes = 0; s.silver += PLACES[p.id].silver + 2; sc.result = "The silver came, all of it, with a note to say that you were even now."; sc.resultFx.push(`Silver +${PLACES[p.id].silver + 2}`); } }
  if (o.go === "brother") { p.holder = "ally"; p.patron = undefined; p.calm = 0; for (const x of G.table(s)) { const q = placeOf(s, x); if (q && farHold(s, x, q) <= 2) e.places[q].drift = Math.min(2, e.places[q].drift + 1); } sc.result = "They say that he wept when he read it. He's had it copied, and he has sent the copies round to the others."; tell(s, `You called ${n} a king.`, true); }
  if (o.go === "war") sc.result = "The coin has a ship on the back of it. It's one of yours.";
}

// ---------- having it out with him ----------
export function accuseInfo(s: State, id: string): { ok: boolean; why?: string; gives: string } {
  const e = emp(s), c = crownOf(s), gives = "If he's the one, you'll have it out with him. If he isn't, he'll never forget that you asked: heart −2."; if (!c) return { ok: false, why: "You've no reason to think it of anybody.", gives };
  if (e.orders <= 0) return { ok: false, why: "You've given both your orders.", gives }; if (c.known && c.who !== id) return { ok: false, why: "It isn't him.", gives }; if (c.ear) return { ok: false, why: "You've dealt with him.", gives }; return { ok: true, gives };
}
export function accuse(s: State, id: string): Step | null {
  if (!accuseInfo(s, id).ok) return null; const e = emp(s), c = crownOf(s)!, n = G.short(id), p = placeOf(s, id); e.orders--;
  if (c.who !== id) { c.clear.push(id); G.feel(s, id, -2, "you asked if he meant to be a king, and he didn't"); return { kind: "crown", who: id, title: `${n} doesn't know what you mean`, text: "He thought that it was a joke, and then he saw that it wasn't.", delta: ["It isn't him", "Heart −2"], good: false }; }
  c.known = true; s.men[id].seen = s.t; s.men[id].wantKnown = true; const men = c.men.filter((x) => at(s, x)); for (const x of men) { const q = T.tied(s, id, x); if (q) q.known = true; }
  e.scenes.push({ kind: "accuse", art: "hearth", title: `You know, and ${n} knows`, who: [id], roles: { A: id, ...(p ? { P: p } : {}) }, text: `${p ? `You crossed over to ${PLACES[p].name} with two ships and no warning, and found him at dinner.` : "You sent everyone else out of the room."} You told him what he'd been doing, a year at a time: that he ${c.moves.join(", and ")}. ${men.length ? `${listed(men)} ${men.length > 1 ? "were" : "was"} with him in it.` : "He'd been doing it alone."}\n\nHe asks what you're going to do.`, options: [
    { label: "\"You'll stand next to me. Say so to nobody else\"", fx: [["love", id, 3], ["might", id, 2], ["boy", -2]], go: "second", hint: `${n} drops it. He'll expect to come after you, and your son will hear of it` },
    { label: "\"Come down to the temple with me and swear\"", fx: [], go: "swear", blocked: s.men[id].oath ? "He swore it once already" : undefined, hint: `${n} comes home and takes the great oath. Heart −1. It holds him, unless you break it` },
    { label: "\"Go on with it, and tell me who joins you\"", fx: [["owe", id, 1]], go: "ear", hint: `He's your ear among the governors. You learn what every man abroad feels, now and each time the letters come. He'll be bigger by the end (might +1)`, },
    { label: "Take everything he has", fx: [["might", id, -4], ["love", id, -4], ["dread", 1]], go: "break", hint: p ? `${n} loses ${PLACES[p].name} and comes home hating you` : `${n} stays at your table, and hates you` }] });
  return { kind: "crown", who: id, title: `It was ${n}`, text: "", good: true };
}
export function accuseChoice(s: State, sc: EScene, i: number) {
  const e = emp(s), o = sc.options[i], id = sc.roles.A, p = placeOf(s, id), n = G.short(id); sc.resultFx = fxText(s, o.fx, sc.roles); apply(s, o.fx, sc.roles, "you found out what he was doing");
  const stop = (end: string) => { e.past.push({ who: id, end, turn: e.turn }); e.crown = null; e.crownQuiet = e.turn + 3; };
  const out = () => { if (p) { delete s.plan[id]; e.places[p].drift = 0; } };
  if (o.go === "second") { stop("became your second man"); if (p) e.places[p].drift = 0; s.flags.second = id; sc.result = "He'd stood up when you came in. He sat down again, and moved the lamp so that you could both see."; }
  if (o.go === "swear") { stop("swore the great oath"); out(); G.feel(s, id, -1, "you made him swear"); s.men[id].oath = true; s.men[id].falseOath = false; sc.resultFx.push("Two links: the great oath"); sc.result = "He went down into the sanctuary in the purple, with the torch. When he came up again his hand was burned. He'd held it too near."; }
  if (o.go === "ear") { e.crown!.ear = true; for (const x of G.table(s)) if (placeOf(s, x)) G.see(s, x); sc.resultFx.push("You know what your governors feel"); sc.result = "He gave you the first name before you'd finished your wine."; }
  if (o.go === "break") { stop("was broken"); out(); sc.result = "The Campanians were paid off that afternoon. He watched from the window while they queued."; }
  tell(s, `You found out what ${n} was doing. He ${o.go === "second" ? "is your second man now" : o.go === "swear" ? "swore to you" : o.go === "ear" ? "tells you what he hears" : "has nothing left"}.`, true);
}
