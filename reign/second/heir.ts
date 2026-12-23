// The younger Dionysius, as a reign of its own: the same season, table, sword and actions as the first act, with other men and another enemy.
// One thing is new. Every man at the table starts out held, but the bond was made with your father. It loosens by 1 a season until you tie him yourself.
// No page code here. install() changes the shared content in place, so only a page or a script that plays this reign may call it.
import * as G from "../core/engine.ts";
import { loosest, risk } from "../core/clear.ts";
import * as T from "../core/ties.ts";
import * as D from "../core/data.ts";
import { ARCS } from "../arcs/arcs.ts";
import { ACTS, type Act, type Need } from "../core/acts.ts";
import type { Fx, Link, Mode, Scene, State, Step } from "../core/types.ts";
import rivalsJ from "../data/rivals.json" with { type: "json" };
import battlesJ from "../data/battles.json" with { type: "json" };
import linesJ from "../data/lines.json" with { type: "json" };
import SG from "../data/signs.json" with { type: "json" };
import C from "./data/cast.json" with { type: "json" };
import S from "./data/story.json" with { type: "json" };
import F from "./data/battles.json" with { type: "json" };
import J from "./data/jobs.json" with { type: "json" };

/** The season the enemy lands, and how many he stays. */
export const LANDS = 13, STAYS = 4;
/** How strong the exiles are at the start, by level. */
const STORM: Record<Mode, number> = { learn: 25, tyrant: 31, damocles: 34 };
/** What Dion is worth to them, over and above any other man. */
export const DION_BRINGS = 3;
/** At this might he stops wanting only the people's good. If you frighten it out of him under the sword, he begins again at the second. */
export const turnsAt = (s: State) => (s.flags.dionWants === undefined ? 9 : 12);
export interface CastMan { id: string; name: string; face: string; father?: number; held?: string; start?: boolean }
export const CAST = C.men as unknown as CastMan[];
export const castOf = (id: string) => CAST.find((m) => m.id === id);
const MAX_TABLE = 7;

export const on = (s: State) => !!s.flags.heir;
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const at = (s: State, id: string) => s.men[id]?.status === "table";
const gone = (s: State, id: string) => s.men[id]?.status === "exile";
const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1");

// ---------- your father's bonds ----------
const bonds = (s: State): Record<string, number> => (s.flags.father ??= {});
export const father = (s: State, id: string) => bonds(s)[id] ?? 0;
/** A man you've tied yourself stays where he is: your father's bond doesn't loosen any more. */
export const kept = (s: State, id: string) => { const m = s.men[id]; return m.bound || m.oath || m.hostage; };
/** Not this season: you did him a favour, or you've told them all that you've read the list. */
export const paused = (s: State, id: string) => s.flags[`hon_${id}`] === s.t || s.flags.frozen === s.t;
export type Bond = "kept" | "paused" | "loose" | "gone";
export const bondOf = (s: State, id: string): Bond => (!father(s, id) ? "gone" : kept(s, id) ? "kept" : paused(s, id) ? "paused" : "loose");
/** Those your father still holds, the loosest first. */
export const heirlooms = (s: State) => G.table(s).filter((id) => castOf(id)?.father).sort((a, b) => father(s, a) - father(s, b) || s.men[b].might - s.men[a].might);

function links(s: State, id: string): Link[] {
  const n = father(s, id); if (!n) return [];
  return [{ kind: "father", n, name: "Your father's bond", why: `${castOf(id)?.held ?? "He served your father."} ${kept(s, id) ? "You've tied him yourself since, so it won't loosen any more." : `It loosens by 1 every season${paused(s, id) ? ", but not this one" : ""}, until you marry him into your house, make him swear, or take his son.`}` }];
}
function loosen(s: State, add: (x: Step) => void) {
  const went: string[] = [], ended: string[] = [];
  const was = (s.flags.tied ??= {}) as Record<string, boolean>, cut: string[] = [];
  for (const id of heirlooms(s)) { const k = kept(s, id); if (was[id] && !k && father(s, id)) cut.push(id); was[id] = k; }
  for (const id of cut) add({ kind: "bond", who: id, title: `Nothing keeps your father's bond on ${G.short(id)} now`, text: "What tied him to you yourself is broken. What your father had on him has begun to loosen again.", delta: ["It gets 1 weaker each season again"], good: false });
  for (const id of heirlooms(s)) if (bondOf(s, id) === "loose") { bonds(s)[id] -= 1; (bonds(s)[id] ? went : ended).push(id); }
  for (const id of ended) {
    const xs = S.lapse, text = G.inTurn(s, "lapse", xs).replace(/\{A\}/g, G.short(id));
    add({ kind: "bond", who: id, title: `${G.short(id)} isn't your father's man any more`, text, delta: ["Your father's bond: gone"], good: false });
    G.story(s, `${G.name(id)} stopped being your father's man.`);
  }
  if (went.length) add({ kind: "bond", title: "Your father's bonds are looser", text: `Another season has gone by since the funeral. ${went.length > 1 ? `What your father had on ${list(went.map(G.short))} counts for a little less.` : `What your father had on ${G.short(went[0])} counts for a little less.`}`, delta: went.map((id) => `${G.short(id)}: ${father(s, id) + 1} to ${father(s, id)}`), good: false });
}

// ---------- the enemy ----------
/** Whoever comes for you at the end: Dion, if you drove him out; Heracleides, if you drove out only him; or a stranger with their money. */
export const leader = (s: State) => (s.flags.leader as string) ?? (gone(s, "dion") ? "dion" : gone(s, "heracleides") ? "heracleides" : s.t >= LANDS - 1 ? "callippus" : "exiles");
export const NAMES: Record<string, string> = { dion: "Dion", heracleides: "Heracleides", callippus: "Callippus", exiles: "The exiles" };
const foe = (s: State) => NAMES[leader(s)];

function sent(s: State, id: string) {
  // whatever he was coming to say this evening, he can't say it now
  if (s.flags.asks?.live?.who === id) { s.flags.asks.live = null; s.flags.asks.last = s.t; }
  s.scenes = s.scenes.filter((x, i) => !i || x.who !== id);
  if (id !== "dion") return;
  s.storm += DION_BRINGS; s.flags.dionAway = s.t;
  G.story(s, "Dion had friends in every city in Greece, and he went to all of them.", true);
}
/** What he does from Athens, by the season. The man he tries is always the one you hold least, so a man you've tied is safe from him. */
export const ABROAD = S.abroad as { t: number; aim: "man" | "debt" | "people" | "town"; kind: string; source: string; title: string; text: string; heldTitle?: string; held?: string }[];
export const target = (s: State) => loosest(s)[0]?.id;
function abroad(s: State, add: (x: Step) => void) {
  const d = ABROAD.find((x) => x.t === s.t); if (!d || !gone(s, "dion") || s.landed) return;
  const id = target(s), town = ["acragas", "gela", "leontini"].find((x) => s.towns[x].holder === "you");
  if ((d.aim === "man" || d.aim === "debt") && !id) return;
  if (d.aim === "town" && !town) return;
  if (d.aim === "people" && !s.flags.did?.plato) return; // it was during Plato's visit
  const fill = (x: string) => x.replace(/\{A\}/g, id ? G.short(id) : "").replace(/\{T\}/g, town ? D.TOWNS[town].name : ""), delta: string[] = [];
  let title = d.title, text = d.text, good = false;
  if (d.aim === "people") { s.people = clamp(s.people - 1, 0, 10); delta.push("People −1"); }
  else if (d.aim === "town") { s.towns[town!] = { id: town!, holder: "carthage" }; delta.push(`${D.TOWNS[town!].name} has gone over to Dion`, `Silver −${D.TOWNS[town!].silver ?? 0} a season`); }
  else if (G.hold(s, id) >= risk(s, id).need) { title = d.heldTitle!; text = d.held!; good = true; delta.push("You hold him"); }
  else {
    const m = s.men[id];
    if (d.aim === "debt" && m.owes > 0) { m.owes -= 1; delta.push(`${G.short(id)}: owes you 1 less`); }
    else if (d.aim === "debt" && father(s, id)) { bonds(s)[id] -= 1; delta.push(`Your father's bond on ${G.short(id)}: ${father(s, id) + 1} to ${father(s, id)}`); }
    const n = d.aim === "debt" ? 1 : 2; G.feel(s, id, -n, "Dion has been kind to him"); delta.push(`${G.short(id)}: heart −${n}`);
  }
  s.storm += 1; delta.push("Dion +1");
  add({ kind: "abroad", who: "dion", art: d.aim === "town" ? "gate" : d.aim === "debt" ? "coins" : d.aim === "people" ? "assembly" : "letter", title: fill(title), text: fill(text), delta, good });
  G.story(s, `${fill(title)}.`);
}
function dionHome(s: State) {
  const m = s.men.dion; if (!m || m.status !== "exile") return;
  s.storm = Math.max(4, s.storm - DION_BRINGS - Math.ceil(m.might / 2));
  m.status = "table"; m.since = s.t; m.tenure = 0; m.love = Math.max(m.love, 1); m.might = clamp(m.might + 2, 1, 12); bonds(s).dion = 0;
  G.story(s, "You let Dion come home.", true);
}
const FIRST = ["acragas", "gela"];
function land(s: State) {
  s.landed = true; s.landing = s.t;
  const L = leader(s); s.flags.leader = L; const F = NAMES[L];
  const swing = s.people <= 2 ? 6 : s.people <= 4 ? 3 : s.people >= 8 ? -4 : 0; s.storm = Math.max(10, s.storm + swing); s.flags.landedWith = s.storm;
  const over = FIRST.filter((t) => ["you", "ally"].includes(s.towns[t].holder)); for (const t of over) s.towns[t] = { id: t, holder: "carthage" };
  const ex = Object.values(s.men).filter((m) => m.status === "exile" && m.id !== L).map((m) => G.short(m.id));
  G.story(s, `${F} landed, and marched on Syracuse, ${s.storm} strong.`, true);
  const who = L === "dion" ? "Dion has landed in the west with a few ships. When he set out he had fewer than eight hundred men." : L === "heracleides" ? "Heracleides has landed in the west with a few ships, and not a thousand men." : "An Athenian called Callippus has landed in the west with a few ships. He says that he studied with Plato, and he has the exiles' money.";
  const text = `${who} ${over.length ? `He marched by ${list(over.map((t) => D.TOWNS[t].name))}, and they went over to him. ` : ""}Farmers joined him on the road, with what arms they had.${ex.length ? ` ${list(ex)} ${ex.length > 1 ? "are" : "is"} with him.` : ""}\n\n${swing > 0 ? `This morning the people of the city put on their best clothes and went out to the gate to meet him, and nobody stopped them.` : swing < 0 ? "He expected the people of the city to come out to meet him. Some did. Most of them have stayed indoors, because they've been fairly happy." : "Some of the people have gone out to meet him. The others are waiting to see who wins."} He's ${s.storm} strong now.\n\nHold the citadel until next summer. You have four seasons to get through. If they break in three times, it's over.`;
  s.scenes.push(mk(s, { id: "land", art: "gate", kind: L === "dion" ? "history" : "invention", title: L === "dion" ? "Dion has come home" : `${F} has landed`, source: L === "dion" ? "Plutarch, Dion 25 to 29. In life you were in Italy that week, and Timocrates had the city" : "Our scene, on Dion's march in Plutarch, Dion 25 to 29", text, options: [
    { label: "Bring everybody you can inside the walls", fx: [["army", 1], ["people", -1]], after: "The gates were open until noon. You could see who was running towards you, and who was walking the other way." },
    { label: "Burn the farms along his road", fx: [["storm", -3], ["people", -2], ["silver", -2]], cost: 2, after: "The smoke was in the city by evening. The farmers have gone to him, but they've gone hungry." },
    { label: "Tell them that you'll give up the tyranny, and talk", fx: [["storm", -2], ["guard", -2]], after: "They stopped to argue about whether you meant it. Your own officers have been asking you the same thing.", hint: "It buys time, and it frightens your friends" },
  ] }));
}

// ---------- the story ----------
interface Raw { /** what to say instead, when something you did makes the text untrue */ alt?: { if: Record<string, string>; from: string; to: string }[]; id: string; t?: number; if?: Record<string, string>; kind?: string; art?: string; title: string; text: string; source?: string; who?: string; guest?: string; options: { label: string; fx?: any[]; do?: string[]; set?: string; deed?: string; if?: Record<string, string>; cost?: number; after?: string; hint?: string }[] }
const NEEDS_HIM = new Set(["love", "might", "owe", "kill", "banish", "exile", "accident", "reveal", "bind"]);
const fits = (s: State, c: Record<string, string> = {}) => Object.entries(c).every(([k, v]) =>
  k === "flag" ? !!s.flags.did?.[v] : k === "flagNot" ? !s.flags.did?.[v] : k === "timNot" ? !at(s, "timocrates") : k === "herNot" ? !at(s, "heracleides") && gone(s, "heracleides") : ((id) => (v === "table" ? at(s, id) : v === "exile" ? gone(s, id) : v === "dead" ? s.men[id]?.status === "dead" : false))(({ dion: "dion", her: "heracleides", tim: "timocrates", phil: "philistus" } as Record<string, string>)[k]));
function mk(s: State, d: Raw): Scene {
  const alts = (d.alt ?? []).filter((a) => fits(s, a.if)), F = (x?: string) => (x === undefined ? x : alts.reduce((y, a) => y.replace(a.from, a.to), x).replace(/\{F\}/g, foe(s))), W = [...G.table(s)].sort((a, b) => s.men[a].love - s.men[b].love)[0], guests = C.guests as Record<string, { name: string }>;
  return { kind: "realm", id: d.id, art: d.art, W, ...(d.who ? { who: d.who, A: d.who } : {}), ...(d.guest ? { guest: { id: d.guest, name: guests[d.guest].name } } : {}), title: F(d.title)!, text: F(d.text)!, source: /^Our scene\.?$/.test(d.source ?? "") ? undefined : d.source, history: d.kind === "history",
    options: d.options.filter((o) => fits(s, o.if)).map((o) => ({ label: F(o.label)!, cost: o.cost, after: F(o.after), hint: F(o.hint), do: o.do, set: o.set, deed: o.deed, fx: (o.fx ?? []).filter(([k, a]) => !NEEDS_HIM.has(k) || at(s, a)) as Fx[], ...(o.do?.includes("philistus") && G.table(s).length >= MAX_TABLE ? { blocked: "Seven chairs, all taken" } : {}) })) } as Scene;
}
export const SCENES = S.scenes as unknown as Raw[];
export const sceneFor = (s: State) => SCENES.find((d) => d.t === s.t && fits(s, d.if));

function open(s: State) {
  if (!s.landed) s.landing = LANDS; // nobody hurries him, and nobody keeps him
  const d = sceneFor(s); if (d) s.scenes.unshift(mk(s, d));
}
function join(s: State, id: string, love: number) {
  s.pool = s.pool.filter((x) => x !== id); if (!s.men[id]) { s.men[id] = G.makeMan(s, id); s.order.push(id); }
  const m = s.men[id]; m.status = "table"; m.love = love; m.since = s.t; bonds(s)[id] = castOf(id)?.father ?? 0;
}
function choose(s: State, sc: Scene, i: number) {
  const o = sc.options[i] as Scene["options"][number] & { do?: string[]; set?: string };
  if (o.set) (s.flags.did ??= {})[o.set] = s.t;
  G.story(s, `${sc.title.replace(/[.:]$/, "")}. ${(o.after ?? "").split("\n")[0]}`);
  for (const k of o.do ?? []) {
    if (k === "loosenAll") for (const id in bonds(s)) bonds(s)[id] = Math.max(0, bonds(s)[id] - 1);
    if (k === "drown" && at(s, "philistus")) { G.fall(s, "philistus"); G.story(s, "Philistus took out the ships, and he was killed.", true); }
    if (k === "freeze") s.flags.frozen = s.t;
    if (k === "philistus") { join(s, "philistus", 3); if (at(s, "dion") && !G.isRival(s, "dion", "philistus")) s.rivals.push(["dion", "philistus"]); G.story(s, "Philistus came home, after twenty years.", true); }
    if (k === "dionHome") dionHome(s);
    if (k === "timMarried" && at(s, "timocrates")) s.men.timocrates.bound = true;
    if (k === "locri") { s.over = { won: false, how: "peace", title: "A ship for Locri", text: "", epithet: "the Guest" }; G.story(s, "You sailed for Italy with your father's treasure.", true); end(s); s.phase = "over"; s.scenes = []; for (const id of G.table(s)) s.men[id].hist[s.t] = s.men[id].love; }
  }
}

// ---------- a season ----------
function season(s: State, add: (x: Step) => void) {
  loosen(s, add); abroad(s, add);
  if (JUMPS[s.t]) years(s, add);
  const d = s.men.dion; if (!d || d.status !== "table") return;
  if (s.t % 2 && d.might < 12) { d.might += 1; add({ kind: "bond", who: "dion", title: "Dion is a bigger man", text: G.inTurn(s, "dion", ["The judges have begun to ask him what he thinks before they ask you.", "He settled a quarrel between two villages, and both of them have sent him a cheese.", "Some of the young men have given up wine, because he doesn't drink it.", "He walked across the market, and people got up from their benches."]), delta: ["Dion: might +1"], good: false }); }
  if (d.want !== "power" && d.might >= turnsAt(s)) {
    s.flags.dionWants = s.t; d.want = "power"; d.wantKnown = true; G.feel(s, "dion", -1, "he thinks that he could do it better");
    add({ kind: "note", who: "dion", title: "Dion thinks that he could do it better", text: "He hasn't said so. But he's had a plan of a government drawn up, with kings in it, and a council, and laws, and he left it where you'd find it. There was no place in it for you.", delta: ["He wants your chair now", `Might ${d.might}`], good: false });
    G.story(s, "Dion had grown great, and he began to think that he could do it better.", true); return;
  }
  if (d.might >= 9 && s.t % 2 === 0 && !s.landed) { s.guard = Math.max(1, s.guard - 1); add({ kind: "bond", who: "dion", title: "Your guards salute Dion first", text: G.inTurn(s, "salute", ["It's only that he remembers their names. You've heard two of them say that things would be simpler if he were the one upstairs.", "He'd stopped to ask one of them about his mother. You hadn't known that the man had a mother.", "You were walking beside him. The sergeant looked at him, and then at you, and then he put his hand up.", "He's asked them not to. They do it when he's gone past."]), delta: ["Guard −1"], good: false }); }
}
/** The two times that years go by at once, and how it's put. */
const JUMPS: Record<number, string> = { 7: "Five", 11: "Three" };
/** Ties keep a man where he is while the years go by, and he does well out of them. A man with nothing to keep him forgets you. */
function years(s: State, add: (x: Step) => void) {
  const all = G.table(s), tied = all.filter((id) => kept(s, id)), free = all.filter((id) => !kept(s, id));
  for (const id of tied) s.men[id].might = Math.min(12, s.men[id].might + 1);
  for (const id of free) G.feel(s, id, -1, "years went by, and you gave him nothing to remember you by");
  if (tied.length) add({ kind: "bond", title: `${JUMPS[s.t]} years go by, and your own men do well`, text: "They're your kin, or they've sworn to you, or you have their sons. They've bought land, and people have got used to asking them for things.", delta: tied.map((id) => `${G.short(id)}: might +1`), good: true });
  if (free.length) add({ kind: "bond", title: `${JUMPS[s.t]} years go by, and the others forget you`, text: "You never gave them a reason to stay. They come when they're called, and they've stopped bringing you news.", delta: free.map((id) => `${G.short(id)}: heart −1`), good: false });
}
/** Dion has been your sister's husband for years. A wedding can't hold him again. */
const bar = (_s: State, d: { kind: string; who: string }) => (d.kind === "bind" && d.who === "dion" ? "He's your sister's husband already." : null);
function gives(s: State, d: { kind: string; who: string }): string[] {
  const n = father(s, d.who); if (!n || kept(s, d.who)) return [];
  return ["bind", "oath", "hostage"].includes(d.kind) ? [`Your father's bond stays at ${n} for as long as this holds`] : d.kind === "honour" && !paused(s, d.who) ? ["Your father's bond won't loosen this season"] : [];
}
/** On a first reign the parts of the game arrive one at a time. Tying a man comes first here, because it's what this reign is about. */
const OPENS: Record<string, number> = { ask: 3, signs: 3, spies: 1, watch: 1, walls: 2, raise: 2, plot: 2, sayings: 3, plans: 4, strip: 3, kill: 3, try: 3, odds: 3, example: 4, feast: 4, hire: 4, goal: 4 };
/** A man asks, and comes back two or three seasons later. Nobody asks when years would go by before he did. */
const ASKS = [2, 3, 4, 8];
const shut = (s: State, key: string) => key === "work" || (key === "ask" && !s.flags.asks?.live && !ASKS.includes(s.t)) || (key === "goal" && s.t < 4) || (!!s.flags.staged && s.t < (OPENS[key] ?? 0));

function news(s: State): { title: string; text: string }[] {
  if (s.landed) return s.flags.staged && s.t === s.landing ? [{ title: `${foe(s)} is at the walls`, text: "Each season he strikes the weakest of your three places, and one other. You can move soldiers from the field to the walls or the harbour, for that season only. You may not be able to hold everything. Three breaches and the citadel falls." }] : [];
  if (s.t === 8) return [{ title: "Five years have gone by", text: "Somebody is coming to take the city in five seasons. You'll have to hold the walls, the harbour and the field." }];
  if (JUMPS[s.t]) return [{ title: `${JUMPS[s.t]} years will go by after this season`, text: "A man you've tied to you yourself will do well in them: might +1. A man you haven't will forget you: heart −1. This is your last order before they do." }];
  if (s.t === 12) return [{ title: "Three more years have gone by", text: `${foe(s) === "The exiles" ? "They land" : `${foe(s)} lands`} next season. If the people are at 4 or less they'll help ${foe(s) === "The exiles" ? "them" : "him"}. At 8 or more they'll stay at home.` }];
  if (!s.flags.staged) return [];
  if (s.t === 1) return [{ title: "The spies", text: "A man you don't hold well enough may plot to kill you. Whoever is on the spies brings you clues about who it is. He can also follow one man and tell you what that man feels." }];
  if (s.t === 2) return [{ title: "The walls, and new men", text: "You can put a man on the walls now. If there's an empty chair at your table, click it to bring in somebody new. A new man never belonged to your father." }];
  if (s.t === 3) return [{ title: "Getting rid of a man", text: "For a man you can't win back: a trial, his honours taken away, or the knife. If you drive a man out, he'll join whoever comes for you." }];
  if (s.t === 4) return [{ title: "Men with schemes of their own", text: "From now on, one of them may be working at something without telling you. You'll see signs of it here before you know who it is." }];
  return [];
}
function agenda(s: State): Need[] {
  if (s.landed || s.decreeUsed) return [];
  // the man you hold least, so that this and "Give your one order" never send you to two different men
  const x = loosest(s)[0]; if (!x || bondOf(s, x.id) !== "loose") return [];
  const id = x.id, n = father(s, id);
  return [{ what: `Make ${G.short(id)} your own man`, why: `Your father's bond on him goes from ${n} to ${n - 1} this season.`, do: `Click him. ${bar(s, { kind: "bind", who: id }) ? "An oath or his son stops it." : "A marriage, an oath or his son stops it."} A favour stops it for now.`, tone: "now", face: id }];
}

// ---------- the start and the end ----------
export function newGame(seed: number, mode: Mode = "tyrant", staged = false): State {
  install(); const s = G.newGame(seed, mode, true, staged);
  Object.assign(s, { silver: 12, ships: 9, army: 9, walls: 7, people: 5, dread: 1, landing: LANDS, storm: STORM[mode], men: {}, order: [], friends: [] });
  Object.assign(s.flags, { heir: true, father: {}, did: {}, sparta: { met: 0, owes: false, cold: true, paid: false, came: true } });
  for (const t of ["leontini", "catana", "messana", "gela", "acragas"]) s.towns[t] = { id: t, holder: "you" };
  s.scenes = C.prologue.map((p) => ({ kind: "rise", id: p.id, art: p.art, title: p.title, text: p.text, source: p.source.startsWith("Our scene.") ? p.source.slice(11) : p.source, history: p.history, tag: p.year, options: p.options.map((o) => ({ label: o.label, fx: o.fx, after: o.after, tag: o.trait, hint: `${D.YOURS[o.trait].name}: ${D.YOURS[o.trait].does}` })) })) as unknown as Scene[];
  return s;
}
function seat(s: State) {
  for (const m of CAST) if (m.start) { s.men[m.id] = G.makeMan(s, m.id); s.order.push(m.id); bonds(s)[m.id] = m.father ?? 0; }
  if (s.traits.includes("merciful")) s.men.dion.love = Math.min(4, s.men.dion.love + 2);
  s.pool = CAST.map((m) => m.id).filter((id) => !s.men[id] && id !== "philistus");
  Object.assign(s.posts, { door: "phormio", treasury: "nymphodorus", bread: "theodotes", army: "heracleides", ships: "dion", ...(s.flags.staged ? {} : { walls: "timocrates" }) });
  const pick = (xs: string[]) => xs[Math.floor(G.rnd(s) * xs.length)];
  s.men[pick(G.table(s).filter((x) => !G.has(s, x, "drunkard")))].liar = true;
  const p = s.men[pick(G.table(s).filter((x) => x !== "dion" && x !== "phormio"))]; p.want = "power"; p.wantKnown = false;
  T.begin(s); G.story(s, "You buried your father, and six of his men sat at your table."); G.openSeason(s);
}
/** The last page, in this reign's words. */
function end(s: State) {
  const o = s.over; if (!o) return; const F = foe(s), dion = leader(s) === "dion", they = G.table(s).length;
  if (o.epithet === "the Breaker of Carthage") o.epithet = "the Unshaken";
  if (o.epithet === "the Conqueror") o.epithet = o.won ? "the Unfallen" : "the Heir"; // the towns were his father's
  if (o.how === "held") { o.title = "You still have the citadel"; o.text = `It's summer again. ${F} was before your gate for four seasons, and ${s.breaches ? (s.breaches === 1 ? "he got in once, and was thrown out" : "he got in twice, and was thrown out") : "he never once got in"}. ${dion ? "The citizens have elected somebody else in his place, and then somebody else again. He's gone to live in Leontini, where they made him a citizen." : "His men haven't been paid, and they've begun to go home."}\n\nYour father said that he was leaving you a rule fastened with bonds of adamant. ${they ? `Of the men he left you with it, ${(() => { const n = CAST.filter((m) => m.start && at(s, m.id)).length; return n === 6 ? "all six are" : n === 0 ? "none is" : n === 1 ? "one is" : `${["two", "three", "four", "five"][n - 2]} are`; })()} still at your table.` : ""}`; }
  if (o.how === "broke") { o.title = `${F} has run`; o.text = `Your men went over the wall before dawn, while ${F}'s were still asleep. By noon it was finished. ${dion ? "They carried Dion out of it on a shield. He'd got as far as the harbour when you last heard, and the citizens who'd cheered him in were arguing about whose fault it was." : "He got away to the coast with a few of them."}\n\nPeople are coming to the citadel to tell you that they never liked him.`; }
  if (o.how === "breach") { o.title = "The citadel is open"; o.text = `They came in by the third breach a little before dawn. The citizens were in front, in their festival clothes, with whatever they'd found to fight with. They knew where everything was, because their fathers had built it.\n\nYour friends had a boat ready below the wall. ${dion ? "From the water you could see Dion's helmet at the top of the stairs. He'd stopped there. He seemed to be looking at the furniture." : "From the water you could see lamps going from room to room."}`; }
  if (o.how === "peace") { o.title = "A ship for Locri"; o.text = `You went aboard at night with your father's treasure and the friends who wanted to come. Your son Apollocrates stood at the top of the harbour steps. He's holding the citadel for you. You told him that it wouldn't be for long.\n\nThey were kind to you at Locri. You're a guest there now. You have a good house, and you've begun to make furniture again.`; o.epithet = "the Guest"; }
}

export const act: Act = {
  on, own: true, seat, foe, links, gives, bar, shut, land, sent, end, open, choose, season, news, agenda,
  preview: () => null, jobs: () => {}, income: () => [],
  need: (_s, town) => D.TOWNS[town].need ?? 0,
};

// ---------- the swap ----------
const AUD_OUT = new Set("triumph philistuswedding dream barber spear theste brides winding himilconoffer insult exileletter ball motyan bed mercland motherwedding rundownmother betters harvestarms troublemakers backinside hangmansdaughter honestguest olympia tworobes gylippus twentydays samecup whosewasit wrongship greekletter whatwalls letter letterBack spring springBack boy boyBack cityforsale cityforsaleBack leadcoins plotseer damocles oracle".split(" "));
const JOBS_IN = new Set("grainfleet quarry mercs strike tin asclepius plaguetown corinth festival wreck murder barleyharvest agyrium entella ennatyrant palici goldbowl pyrgi sikels".split(" "));
const SIEGE_IN = new Set("s_water s_deserters s_sortie s2_ferries s2_noises".split(" "));
const ARCS_IN = new Set("son chair pledge scar stone tongue niece".split(" "));
const BARK_OUT = /Carthag|clerk|Punic|Libya|Sparta|Leptines|Philistus|your brother|your peace/i;
const refill = <X>(xs: X[], ys: X[]) => { xs.splice(0, xs.length, ...ys); };
const elsewhere = (d: any) => (d.source && d.kind === "history" ? { ...d, kind: "invention", source: `Borrowed for this reign. The story is told of another ruler or another year: ${d.source}` } : d);
let done = false;
/** Puts the younger Dionysius's men, jobs and stories where the elder's were. Once is enough, and there's no way back in the same process. */
export function install() {
  if (done) return; done = true; ACTS.it = act;
  for (const k of Object.keys(D.MEN)) delete D.MEN[k];
  for (const m of C.men as any[]) D.MEN[m.id] = m;
  Object.assign(D.YOUR_SKILLS, C.you.skills);
  D.CALENDAR.it = (t) => { const [y, w] = t < 8 ? [367 - Math.floor(t / 4), t % 4] : t < 12 ? [361, t % 4] : [357 - Math.floor((t - 12) / 4), t % 4]; return w === 3 ? `Winter ${y}/${y - 1} BC` : `${D.SEASONS[w]} ${y} BC`; };
  // Three of these signs were told of this very ruler. The bees were his father's, and the moon goes dark at Zacynthus in his own story.
  const own = ["pigs", "sweetsea", "eagle"], signs = SG as any; refill(signs.signs, JSON.parse(JSON.stringify(signs.signs).replace(/Carthage should hear/g, "The exiles should hear").replace(/towards Carthage/g, "towards Italy")).filter((d: any) => !["bees", "moon"].includes(d.id)).map((d: any) => (own.includes(d.id) ? { ...d, kind: "history", source: "Plutarch, Dion 24, who tells it of you, about 357 BC. What your men say is invented" } : d)));
  refill(D.PROLOGUE, []); // newGame here lays its own
  for (const [k, v] of Object.entries(C.yours)) Object.assign(D.YOURS[k], v);
  const plain = (x: any): any => JSON.parse(JSON.stringify(x).replace(/your wife's ghost/g, "your father's ghost").replace(/ask your wife whose/g, "ask your father whose").replace(/You were a clerk,\\" he said, after a time\. \\"I'd forgotten it\./g, "You can count,\\\" he said, after a time. \\\"Nobody told me.").replace(/disliked your verses/g, "disliked your chairs"));
  refill(D.AUDIENCES, D.AUDIENCES.filter((a) => !AUD_OUT.has(a.id)).map((a) => elsewhere(plain(a))));
  refill(D.MATTERS, [...(J.matters as any[]), ...D.MATTERS.filter((m) => JOBS_IN.has(m.id)).map(elsewhere)]);
  refill(D.SIEGE, [...(J.siege as any[]), ...D.SIEGE.filter((m) => SIEGE_IN.has(m.id)).map(elsewhere)]);
  refill(ARCS, ARCS.filter((a) => ARCS_IN.has(a.id)));
  for (const b of D.BARKS) refill(b.say, b.say.filter((x) => !BARK_OUT.test(x)));
  refill(D.BARKS, D.BARKS.filter((b) => b.say.length && !b.if.id)); refill(D.VOWS, D.VOWS.filter((x) => !BARK_OUT.test(x)));
  // what a man with a plan leaves behind him
  const R = rivalsJ as any; R.title.gate = "Somebody is writing to the exiles";
  R.crowd = ["They hissed in the theatre when Timocrates came in. Eleven of the men who hissed had new sandals.", "Someone has drawn a small chair on the citadel gate, with a saw beside it. The paint was good, and it wasn't cheap.", R.crowd[2]];
  R.rumour = ["They're saying at the barber's that {B} has a house in Corinth, with a garden. Nobody there has seen it. They'd all heard it from someone.", "A sailor swears that {B} dined with one of the exiles at Rhegium. He swore it twice, in the same words.", "It's being said that {B} laughs at your chairs when you've left the room, and does your voice."];
  R.coin = "Three gold pieces from Corinth were changed at the banker's by the harbour. A slave brought them, and he'd been told not to say whose slave he was.";
  R.scenes.letter.text = R.scenes.letter.text.replace("a man in Carthage", "one of the exiles");
  const B = battlesJ as any, sub = (xs: string[], from: string, to: string) => refill(xs, xs.map((x) => x.replace(from, to)));
  const OUT = new Set(["suburb", "supper", "withoutyou", "marsh", "moonless", "dascon", "sickcamp"]); refill(B.open, [...(F.open as any[]), ...B.open.filter((o: any) => !OUT.has(o.id))]);
  sub(B.after.siegeWon, "The Carthaginians went", "They went"); sub(B.after.siegeLost, "shouting in Punic from inside", "singing from inside");
  B.ends.campWon.text = "The camp is yours. A man has come to you by night from {F}, who offers three hundred talents if you'll let him go down to the coast with the men who came with him. Nobody else knows.";
  B.camp.take.text = "They went down to the coast in the dark, about two hundred of them. You were slow to sound the alarm, and people remarked on it. He'd come back one day, and so the city would go on needing you.";
  B.camp.burn.text = "Old men and boys came out to take what they could from the tents, and the whole city stood on the walls to watch. {F} got away to the coast with a few men.";
  const L = linesJ as any; sub(L.army, "Some Spartans came", "Some old soldiers of your father's came");
}
