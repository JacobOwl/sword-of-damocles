// City politics: five switches from the council of 2026-12-18 (docs/council/2026-12-18-city-politics.md).
// Jacob: "Build all 5". Every rule and number is invention (data/politics.json); the passages behind each piece are
// on docs/research/city-politics.md.
//
// - "ties": a short list of typed ties between people and you (blood, marriage, patron, favour, friendship), each
//   with its reason, strong or weak. You can call on one: a strong tie rests after use, a weak one is spent
//   (CK3's hooks; CK2 Conclave's favours called in for a year's votes).
// - "patrons": a man who raised you (Philistus paid your fine, 13.91.4; Hipparinus put you forward, Politics 1306a)
//   expects a seat. Each year unpaid the tie weakens; twice and it sours into a grudge and a rival. Paid, it holds.
// - "marriageHouses": followers named after a man (Hermocrates' men) count at the vote and in a plot for whoever
//   leads them; when their head dies they pass to his kin or go leaderless, and a marriage claims them (13.96.3).
// - "nemesisShown": a man who survives you once is Marked, with the deed he remembers; he says it when he comes
//   back and when he strikes, and he climbs while you leave him alone (Shadow of Mordor's nemesis system).
// - "circle": up to seven people closest to you (King of Dragon Pass's clan ring), shown as a ring on the screen;
//   they join through ties and standing, leave by death, prison, exile or turning, and one speaks each season.
import pj from "../../data/politics.json" with { type: "json" };
import { PLAYER, alive, capital, nameOf, officesOf, others, plotOf, seasonName } from "./state.ts";
import { event, grudge, makeRival, opinion, silver } from "./ops.ts";
import { on } from "./switches.ts";
import { pronoun } from "./pronouns.ts";
import { HOOKS } from "./hooks.ts";
import { seatName, seatsOf, standingOf } from "./board.ts";
import { feudOf } from "./feud.ts";
import type { GameState, Mod, Person, Plot, Request } from "./types.ts";

export type TieKind = "blood" | "marriage" | "patron" | "favour" | "friendship";
export interface Tie {
  a: string; // the other person (b is you, PLAYER)
  b: string;
  kind: TieKind;
  strength: "strong" | "weak";
  why: string;
  season: number;
  via?: string; // marriage: the spouse it runs through; when she dies the tie weakens
  rest?: number; // strong tie: the last season it rests after you called on it
  owes?: string; // favour: who owes whom (a person id or PLAYER)
  mourned?: boolean;
}
export interface House { id: string; name: string; founder: string; head: string | null; strength: number; faction: string; since: number; leaderless?: number }
export interface Debt { id: string; patron: string; why: string; next: number; step: number; end?: { season: number; how: "repaid" | "soured" | "gone" } }
export interface Mark { season: number; deed: string; climbed: number }
export interface Gone { id: string; why: string; season: number }
export interface PoliticsState {
  ties: Tie[];
  houses: House[];
  debts: Debt[];
  marked: Record<string, Mark>;
  circle: { members: string[]; gone: Gone[] };
  called: Record<string, number>; // person -> last season his voice is yours at the vote
  voice?: { season: number; who: string; text: string };
}

export const POLITICS = pj as unknown as {
  knobs: Record<string, number>;
  ties: { id: string; a: string; tie: TieKind; strength: "strong" | "weak"; via?: string; why: string }[];
  houses: { id: string; name: string; founder: string; head: string | null; strength: number; faction: string }[];
  patrons: { id: string; patron: string; why: string }[];
  names: { id: string; name: string; short: string }[];
  lines: { return: string[]; strike: string[]; marked: string; climb: string[] };
  circle: { start: string[]; gone: { id: string; why: string }[] };
};
const K = POLITICS.knobs;
export const POLITICS_SWITCHES = ["ties", "patrons", "marriageHouses", "nemesisShown", "circle"];
export const politicsOn = (s: GameState) => POLITICS_SWITCHES.some((id) => on(s, id));
const P = (s: GameState): PoliticsState => s.politics!;
const person = (s: GameState, id: string | null | undefined): Person | undefined => (id && id !== PLAYER ? s.people[id] : undefined);
const free = (p: Person | undefined) => !!p && p.status === "free";
const count = (s: GameState, k: string) => { s.counters[k] = (s.counters[k] ?? 0) + 1; };
// Picks a line without the game's dice, so the words never change what happens (the board does the same).
const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const pickLine = (lines: string[], key: string) => lines[hash(key) % lines.length];
const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

// ---------- Start ----------

export function initPolitics(s: GameState) {
  if (!politicsOn(s)) return;
  s.politics = { ties: [], houses: [], debts: [], marked: {}, circle: { members: [], gone: [] }, called: {} };
  const st = P(s);
  if (on(s, "nemesisShown")) for (const n of POLITICS.names) if (s.people[n.id]) s.people[n.id].name = n.name;
  if (on(s, "ties")) for (const t of POLITICS.ties) if (s.people[t.a]) st.ties.push({ a: t.a, b: PLAYER, kind: t.tie, strength: t.strength, why: t.why, season: s.season, ...(t.via ? { via: t.via } : {}), ...(t.via && s.people[t.via]?.status === "dead" ? { mourned: true } : {}) });
  if (on(s, "marriageHouses")) for (const h of POLITICS.houses) {
    const house: House = { id: h.id, name: h.name, founder: h.founder, head: h.head, strength: h.strength, faction: h.faction, since: s.season };
    if (!h.head) house.leaderless = s.season;
    st.houses.push(house);
  }
  if (on(s, "patrons")) for (const d of POLITICS.patrons) if (s.people[d.patron] && alive(s.people[d.patron])) {
    st.debts.push({ id: d.id, patron: d.patron, why: d.why, next: s.season + K.patronFirstCheck, step: 0 });
    if (on(s, "ties")) st.ties.push({ a: d.patron, b: PLAYER, kind: "patron", strength: "strong", why: d.why, season: s.season });
  }
  if (on(s, "circle")) {
    st.circle.members = POLITICS.circle.start.filter((id) => free(s.people[id])).slice(0, K.circleSize);
    st.circle.gone = POLITICS.circle.gone.filter((g) => s.people[g.id]).map((g) => ({ id: g.id, why: g.why, season: 0 }));
  }
}

// ---------- Ties ----------

export const tiesOn = (s: GameState) => on(s, "ties") && !!s.politics;
export const tiesWith = (s: GameState, pid: string) => (s.politics?.ties ?? []).filter((t) => t.a === pid && t.b === PLAYER);
export const strongTie = (s: GameState, pid: string) => tiesWith(s, pid).some((t) => t.strength === "strong" && t.kind !== "favour");
// The tie you could call on now: a rested strong tie first, else a favour he owes you.
export function usableTie(s: GameState, pid: string): Tie | undefined {
  const ts = tiesWith(s, pid);
  return ts.find((t) => t.strength === "strong" && t.kind !== "favour" && (t.rest ?? -1) < s.season) ?? ts.find((t) => t.kind === "favour" && t.owes === pid);
}
export const tieWord = (t: Tie) => (t.kind === "favour" ? (t.owes === PLAYER ? "you owe him" : "he owes you") : t.kind === "patron" ? "patron" : t.kind);

function addTie(s: GameState, t: Omit<Tie, "b" | "season">) {
  const st = P(s);
  if (st.ties.some((x) => x.a === t.a && x.kind === t.kind && x.owes === t.owes && x.via === t.via)) return false;
  st.ties.push({ ...t, b: PLAYER, season: s.season });
  return true;
}

function tieUpkeep(s: GameState) {
  const st = P(s);
  for (const t of st.ties) {
    if (t.via && !t.mourned && s.people[t.via]?.status === "dead") {
      t.mourned = true;
      if (t.strength === "strong") {
        t.strength = "weak";
        event(s, t.a, `With ${s.people[t.via].name} dead, ${s.people[t.a].name}'s tie to you is only a memory of a marriage.`, "the marriage that bound you is over");
        count(s, "tiesMourned");
      }
    }
  }
  // A favour you owe (the old "you owe him a favour") is a weak tie; once it is repaid the tie goes.
  for (const p of others(s)) {
    const has = st.ties.find((t) => t.a === p.id && t.kind === "favour" && t.owes === PLAYER);
    if (p.owedFavor && !has && alive(p)) addTie(s, { a: p.id, kind: "favour", strength: "weak", why: "he did you a service, and you owe him", owes: PLAYER });
    if (!p.owedFavor && has) st.ties = st.ties.filter((t) => t !== has);
  }
  // Dead men's ties are kept in the record but count for nothing.
  for (const [pid, until] of Object.entries(st.called)) if (until < s.season || !free(s.people[pid])) delete st.called[pid];
}

// A petition you grant leaves the man owing you (switch "ties").
HOOKS.granted = (s: GameState, r: Request) => {
  if (!tiesOn(s)) return;
  const p = s.people[r.from];
  if (!p || !alive(p)) return;
  if (addTie(s, { a: r.from, kind: "favour", strength: "weak", why: `you granted his petition, ${seasonName(s.season)}`, owes: r.from })) {
    count(s, "favoursGained");
    event(s, r.from, `${capital(p.name)} owes you for it.`, "a granted petition is a favour you can call in");
  }
};
// A marriage binds the house to you (switch "ties"); kin = who married (you or your family), spouse = the bride or groom.
HOOKS.married = (s: GameState, kin: string, spouse: string, head: string) => {
  if (!tiesOn(s)) return;
  const by = kin === PLAYER ? `you married ${s.people[spouse]?.name ?? "a woman of his house"}` : `${s.people[kin].name} married ${s.people[spouse]?.name ?? "one of his house"}`;
  for (const id of new Set([head, spouse])) if (id !== PLAYER && s.people[id] && id !== kin) addTie(s, { a: id, kind: "marriage", strength: "strong", why: by, via: kin === PLAYER ? spouse : kin });
};

function callTargets(s: GameState): Person[] {
  if (!s.board) return [];
  return others(s).filter((p) => free(p) && !!usableTie(s, p.id) && (seatsOf(s, p.id).length > 0 || standingOf(s, p.id) >= 2 || Object.values(s.board!.commands).includes(p.id)));
}

// ---------- Houses ----------

export const housesOn = (s: GameState) => on(s, "marriageHouses") && !!s.politics;
export const housesOf = (s: GameState, pid: string) => (s.politics?.houses ?? []).filter((h) => h.head === pid);
// The houses whose men stand with you: those you lead, and those led by kin or in-laws bound to you who are not your enemies.
export function housesForYou(s: GameState): House[] {
  return (s.politics?.houses ?? []).filter((h) => {
    if (h.head === PLAYER) return true;
    const p = person(s, h.head);
    return !!p && free(p) && !p.rival && (p.political?.rank ?? 0) < 2 && p.opinion >= 0 && strongTie(s, p.id);
  });
}

function heirOf(s: GameState, dead: Person): Person | undefined {
  return dead.kin.map((k) => s.people[k]).find((k) => k && !k.player && k.status !== "dead" && k.status !== "absent");
}

function houseUpkeep(s: GameState) {
  for (const h of P(s).houses) {
    const head = person(s, h.head);
    if (head && head.status === "dead") {
      const heir = heirOf(s, head);
      if (heir) {
        h.head = heir.id;
        h.since = s.season;
        event(s, heir.id, `${h.name} follow ${heir.name} now.`, `${head.name} is dead, and ${heir.name} is ${pronoun(s, head.id, "his")} nearest kin`);
        count(s, "housesPassed");
      } else {
        h.head = null;
        h.leaderless = s.season;
        event(s, "world", `${h.name} have no one to follow.`, `${head.name} is dead, and no kin of ${pronoun(s, head.id, "his")} is left to lead them`);
        count(s, "housesLeaderless");
      }
    }
    if (h.head === null && h.leaderless !== undefined && s.season - h.leaderless >= K.houseClaimWait) {
      const taken = new Set(P(s).houses.map((x) => x.head));
      const c = others(s).filter((p) => free(p) && !taken.has(p.id) && !strongTie(s, p.id) && (p.rival || (p.political?.rank ?? 0) >= 2 || standingOf(s, p.id) >= 3))
        .sort((a, b) => standingOf(s, b.id) - standingOf(s, a.id) || (b.rival?.rank ?? 0) - (a.rival?.rank ?? 0) || (a.id < b.id ? -1 : 1))[0];
      if (c) {
        h.head = c.id;
        h.since = s.season;
        delete h.leaderless;
        event(s, c.id, `${capital(c.name)} marries into ${h.founder}'s house. ${h.name} are ${pronoun(s, c.id, "his")} now.`, `they waited ${K.houseClaimWait} seasons for a leader, and no one of yours claimed them`);
        count(s, "housesClaimedByOthers");
      }
    }
  }
}

const houseLabel = (hs: House[]) => hs.map((h) => h.name).join(" and ");
// Votes: the men of a house speak for its head (switch "marriageHouses").
HOOKS.voteParts = (s: GameState, pid: string): Mod[] => {
  if (!s.politics) return [];
  const out: Mod[] = [];
  if (pid === PLAYER && tiesOn(s)) {
    const n = Object.keys(P(s).called).length;
    if (n) out.push({ label: n === 1 ? "a man who owes you his voice" : "men who owe you their voices", value: Math.min(2, n * K.calledVote) });
  }
  if (housesOn(s)) {
    const hs = pid === PLAYER ? housesForYou(s) : housesOf(s, pid);
    const v = Math.min(K.houseVoteCap, hs.reduce((a, h) => a + h.strength, 0));
    if (v) out.push({ label: houseLabel(hs), value: v });
  }
  return out;
};
// A plot: the men of a house follow their head into it.
HOOKS.plotParts = (s: GameState, pl: Plot): Mod[] => {
  if (!housesOn(s)) return [];
  const hs = P(s).houses.filter((h) => h.head && pl.members.includes(h.head) && h.strength >= 2);
  return hs.length ? [{ label: houseLabel(hs), value: Math.min(2, hs.length) }] : [];
};

// ---------- Patrons ----------

export const patronsOn = (s: GameState) => on(s, "patrons") && !!s.politics;
export const openDebts = (s: GameState) => (s.politics?.debts ?? []).filter((d) => !d.end);
export const debtOf = (s: GameState, pid: string) => openDebts(s).find((d) => d.patron === pid);
function repaid(s: GameState, pid: string): string | null {
  const p = s.people[pid];
  const seats = s.board ? seatsOf(s, pid) : officesOf(s, pid);
  if (seats.length) return `${pronoun(s, pid, "he")} holds ${seats.map((x) => seatName(x)).join(" and ")}`;
  const cmd = s.board && Object.entries(s.board.commands).find(([, who]) => who === pid);
  if (cmd) return `${pronoun(s, pid, "he")} holds a city's command for you`;
  if (tiesWith(s, pid).some((t) => t.kind === "marriage" && t.strength === "strong") || (p.bound && p.married)) return "your houses are joined by marriage";
  return null;
}
export const debtLine = (s: GameState, d: Debt) => d.step === 0 ? `${capital(d.why)}. He expects a seat for it.` : `${capital(d.why)}. He has had nothing for it, and says so.`;

function patronUpkeep(s: GameState) {
  for (const d of openDebts(s)) {
    const p = s.people[d.patron];
    if (!p || p.status === "dead") { d.end = { season: s.season, how: "gone" }; continue; }
    const paid = p.status === "free" ? repaid(s, d.patron) : null;
    if (paid) {
      d.end = { season: s.season, how: "repaid" };
      opinion(s, d.patron, 1, `you repaid what ${pronoun(s, d.patron, "he")} did for you: ${paid}`);
      event(s, d.patron, `${capital(p.name)} is repaid: ${paid}. The debt becomes a friendship.`, d.why);
      for (const t of tiesWith(s, d.patron)) if (t.kind === "patron") { t.strength = "strong"; t.why = `${d.why}; repaid`; }
      count(s, "patronsRepaid");
      continue;
    }
    if (p.status === "held") { sour(s, d, "you put the man who raised you under guard"); continue; }
    if (s.season < d.next) continue;
    d.next = s.season + K.patronEvery;
    d.step += 1;
    if (d.step === 1) {
      for (const t of tiesWith(s, d.patron)) if (t.kind === "patron") t.strength = "weak";
      opinion(s, d.patron, -1, `a year, and nothing for what ${pronoun(s, d.patron, "he")} did for you`);
      event(s, d.patron, `${capital(p.name)} reminds you that ${d.why}. ${capital(pronoun(s, d.patron, "he"))} has had nothing for it.`, "a patron's debt unpaid for a year: the tie weakens");
      count(s, "patronsReminded");
    } else sour(s, d, `${d.why}, and you never repaid it`);
  }
}
function sour(s: GameState, d: Debt, why: string) {
  d.end = { season: s.season, how: "soured" };
  P(s).ties = P(s).ties.filter((t) => !(t.a === d.patron && t.kind === "patron"));
  grudge(s, d.patron, why);
  makeRival(s, d.patron, "Humiliated", why);
  count(s, "patronsSoured");
}

// ---------- The nemesis, made visible ----------

export const nemesisShownOn = (s: GameState) => on(s, "nemesisShown") && !!s.politics;
export const markedMen = (s: GameState) => Object.entries(s.politics?.marked ?? {}).filter(([id]) => s.people[id] && s.people[id].status !== "dead").map(([id, m]) => ({ p: s.people[id], m }));
const markVars = (s: GameState, pid: string, m: Mark) => ({ name: capital(s.people[pid].name), deed: capital(m.deed), when: seasonName(m.season) });

// Feud: he lived through something you did to him. The first time marks him.
HOOKS.survived = (s: GameState, pid: string, what: string) => {
  if (!nemesisShownOn(s)) return;
  const st = P(s);
  if (st.marked[pid]) return;
  const deed = what.replace(/^(he |she )/, "");
  st.marked[pid] = { season: s.season, deed: youDid(deed), climbed: 0 };
  event(s, pid, fill(POLITICS.lines.marked, markVars(s, pid, st.marked[pid])), "he survived you once; a second time makes him your Nemesis");
  count(s, "marked");
};
// The deed in his words: "came home from exile" -> "you drove him out"; other lines are kept as the feud wrote them.
function youDid(what: string): string {
  if (/came home from exile/.test(what)) return "you drove him from the city, and he came back";
  if (/escaped/.test(what)) return `you sent men for him and he ${what}`;
  return what;
}
HOOKS.status = (s: GameState, pid: string, was: string, now: string) => {
  if (!s.politics) return;
  if (nemesisShownOn(s) && P(s).marked[pid] && now === "free" && (was === "outside" || was === "held")) {
    const m = P(s).marked[pid];
    event(s, pid, fill(pickLine(POLITICS.lines.return, `${pid}${s.season}`), markVars(s, pid, m)), "a Marked man remembers");
    count(s, "markedReturns");
  }
};
HOOKS.strikeLine = (s: GameState, pid: string) => {
  if (!nemesisShownOn(s) || !P(s).marked[pid]) return;
  event(s, pid, fill(pickLine(POLITICS.lines.strike, `${pid}${s.season}`), markVars(s, pid, P(s).marked[pid])), "a Marked man strikes");
};
function markedUpkeep(s: GameState) {
  if (s.season % 4 !== 0) return;
  for (const { p, m } of markedMen(s)) {
    if (p.status !== "free" && p.status !== "outside") continue;
    if (m.climbed >= K.markedClimbCap) continue;
    const last = Math.max(m.season, ...(feudOf(p)?.chapters ?? []).map((c) => c.season));
    if (s.season - last < K.markedQuiet) continue;
    m.climbed += 1;
    p.infl += 1;
    event(s, p.id, fill(pickLine(POLITICS.lines.climb, `${p.id}${s.season}`), markVars(s, p.id, m)), `a Marked man left alone for ${K.markedQuiet} seasons: his following grows`);
    count(s, "markedClimbs");
  }
}

// ---------- The circle ----------

export const circleOn = (s: GameState) => on(s, "circle") && !!s.politics;
export const circleMembers = (s: GameState) => (s.politics?.circle.members ?? []).map((id) => s.people[id]);
export type CircleWord = "Devoted" | "Loyal" | "Wary" | "Bitter";
export function circleWord(s: GameState, p: Person): CircleWord {
  if (p.opinion >= 3 || (p.opinion >= 2 && strongTie(s, p.id))) return "Devoted";
  if (p.opinion >= 1) return "Loyal";
  if (p.opinion === 0 && !p.grudges.length) return "Wary";
  return "Bitter";
}
// Two members who want the same seat will not share a table (Republic of Rome's opposed statesmen).
export function opposedPairs(s: GameState): [Person, Person][] {
  const ms = circleMembers(s);
  const out: [Person, Person][] = [];
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    const a = ms[i], b = ms[j];
    const quarrel = !!s.dinners?.quarrels.some((t) => (t.a === a.id && t.b === b.id) || (t.a === b.id && t.b === a.id));
    if (quarrel || (a.wants && a.wants === b.wants)) out.push([a, b]);
  }
  return out;
}
function leaveWhy(s: GameState, p: Person): string | null {
  if (p.status === "dead") return "dead";
  if (p.status === "held") return "held under guard";
  if (p.status !== "free") return "gone from the city";
  if (p.rival && p.rival.rank >= 2) return "turned against you";
  if ((p.political?.rank ?? 0) >= 2) return "wants your place";
  return null;
}
function joinWhy(s: GameState, p: Person): string | null {
  if (p.rival || (p.political?.rank ?? 0) >= 2 || p.opinion < 0) return null;
  const t = tiesWith(s, p.id).find((x) => x.strength === "strong" && x.kind !== "favour");
  if (t) return t.why;
  if (standingOf(s, p.id) >= 3 && p.opinion >= 1) return "he has risen high, and stands with you";
  if (s.board?.captain === p.id && p.opinion >= 1) return "he commands your guard";
  return null;
}
function circleUpkeep(s: GameState) {
  const c = P(s).circle;
  for (const id of c.members.slice()) {
    const why = leaveWhy(s, s.people[id]);
    if (!why) continue;
    c.members = c.members.filter((x) => x !== id);
    c.gone.push({ id, why, season: s.season });
    event(s, id, `${capital(s.people[id].name)} is gone from your circle: ${why}.`, "your circle is the people closest to you");
    count(s, "circleLeaves");
  }
  if (c.members.length < K.circleSize) {
    const cand = others(s).filter((p) => free(p) && !c.members.includes(p.id) && joinWhy(s, p))
      .sort((a, b) => Number(strongTie(s, b.id)) - Number(strongTie(s, a.id)) || standingOf(s, b.id) - standingOf(s, a.id) || (a.id < b.id ? -1 : 1))[0];
    if (cand) {
      c.members.push(cand.id);
      c.gone = c.gone.filter((g) => g.id !== cand.id);
      event(s, cand.id, `${capital(cand.name)} joins your circle: ${joinWhy(s, cand)}.`, "a seat at your side was empty");
      count(s, "circleJoins");
    }
  }
  // Once a year, two members who will not share a table: the less loyal of them cools.
  if (s.season % 4 === 1) for (const [a, b] of opposedPairs(s)) {
    const lo = a.opinion < b.opinion || (a.opinion === b.opinion && a.id > b.id) ? a : b;
    const hi = lo === a ? b : a;
    opinion(s, lo.id, -1, `${pronoun(s, lo.id, "he")} will not sit at the same table as ${hi.name}`);
  }
  // One voice a season, in turn round the ring. Words only: it changes nothing.
  if (c.members.length) {
    const p = s.people[c.members[s.season % c.members.length]];
    P(s).voice = { season: s.season, who: p.id, text: voiceLine(s, p) };
  } else delete P(s).voice;
}
function voiceLine(s: GameState, p: Person): string {
  const n = capital(p.name);
  if (plotOf(s, p.id)) return `${n} has not come to your table this season.`;
  const d = debtOf(s, p.id);
  if (d && d.step >= 1) return `"${capital(d.why)}," ${n} reminds you. "I have had nothing for it."`;
  const opp = opposedPairs(s).find(([a, b]) => a.id === p.id || b.id === p.id);
  if (opp) return `${n} will not sit at the same table as ${(opp[0].id === p.id ? opp[1] : opp[0]).name}.`;
  if (p.wants && (s.board ? seatsOf(s, p.id) : officesOf(s, p.id)).indexOf(p.wants as any) < 0) return `${n} wants ${seatName(p.wants)}, and lets you know it.`;
  const w = circleWord(s, p);
  if (w === "Devoted") return `${n} says ${pronoun(s, p.id, "he")} will stand by you, whatever comes.`;
  if (w === "Loyal") return `${n} brings you the market's talk, and nothing worse.`;
  if (w === "Wary") return `${n} watches you and says little.`;
  return `${n} answers you shortly.`;
}
HOOKS.defenseParts = (s: GameState): Mod[] => {
  if (!circleOn(s)) return [];
  const ms = circleMembers(s);
  const out: Mod[] = [];
  if (ms.filter((p) => p.opinion >= 1 && free(p)).length >= K.circleLoyalForDefense) out.push({ label: "a loyal circle around you", value: 1 });
  if (ms.length <= K.circleSize - K.circleEmptyForWeakness) out.push({ label: "empty seats at your side", value: -1 });
  return out;
};

// ---------- Each season, before your turn ----------

export function politicsSeason(s: GameState) {
  if (!s.politics) return;
  if (tiesOn(s)) tieUpkeep(s);
  if (housesOn(s)) houseUpkeep(s);
  if (patronsOn(s)) patronUpkeep(s);
  if (nemesisShownOn(s)) markedUpkeep(s);
  if (circleOn(s)) circleUpkeep(s);
}

// ---------- Your actions (data/actions.json) ----------

type Opt = { value: string; label: string };
interface PImpl { target?: (s: GameState) => Opt[]; check?: (s: GameState, a: any) => string | null; odds?: (s: GameState, a: any) => Mod[] | null; notes?: (s: GameState, a: any) => string[]; run: (s: GameState, a: any, ok: boolean, die: number) => void }
const leaderless = (s: GameState) => (s.politics?.houses ?? []).filter((h) => h.head === null);
export const POLITICS_IMPL: Record<string, PImpl> = {
  callOnTie: {
    target: (s) => callTargets(s).map((p) => ({ value: p.id, label: `${capital(p.name)} (${tieWord(usableTie(s, p.id)!)})` })),
    check: (s, a) => (a.target && P(s).called[a.target] !== undefined ? "his voice is already yours this year" : null),
    notes: (s, a) => { const t = a.target && usableTie(s, a.target); return t ? [t.kind === "favour" ? "A favour is spent once used." : `A ${t.kind} tie rests for ${K.strongRest} seasons after you call on it.`] : []; },
    odds: () => null,
    run: (s, a) => {
      const p = s.people[a.target];
      const t = usableTie(s, p.id)!;
      s.board!.friends[p.id] = s.season + K.calledSeasons - 1;
      P(s).called[p.id] = s.season + K.calledSeasons - 1;
      if (t.kind === "favour") P(s).ties = P(s).ties.filter((x) => x !== t);
      else t.rest = s.season + K.strongRest;
      count(s, "tiesCalled");
      event(s, PLAYER, `You call on ${p.name} (${t.why}). For a year ${pronoun(s, p.id, "he")} uses ${pronoun(s, p.id, "his")} place as you wish, and ${pronoun(s, p.id, "his")} voice is yours at the vote.`, t.kind === "favour" ? "Call on a tie: the favour is spent" : `Call on a tie: it rests for ${K.strongRest} seasons`);
    },
  },
  claimHouse: {
    target: (s) => leaderless(s).map((h) => ({ value: h.id, label: `${h.name} (strength ${h.strength})` })),
    check: (s) => (s.silver < K.houseClaimCost ? `needs ${K.houseClaimCost} silver for the wedding` : null),
    odds: () => null,
    run: (s, a) => {
      const h = P(s).houses.find((x) => x.id === a.target)!;
      silver(s, -K.houseClaimCost, `the wedding into ${h.founder}'s house`);
      h.head = PLAYER;
      h.since = s.season;
      delete h.leaderless;
      count(s, "housesClaimedByYou");
      event(s, PLAYER, `You marry a woman of ${h.founder}'s house. ${h.name} are yours now.`, "Marry into a fallen man's house (Dionysius married Hermocrates' daughter \"to make firm the tyranny\", Diodorus 13.96.3)");
    },
  },
};

// What a bot does with these (every bot shares it, through the common list in bots.ts).
export function politicsChoices(s: GameState): { a: string; args?: { target?: string; second?: string } }[] {
  if (!s.politics) return [];
  const out: { a: string; args?: { target?: string; second?: string } }[] = [];
  if (tiesOn(s) && s.season % 4 === 1) {
    const t = callTargets(s).filter((p) => P(s).called[p.id] === undefined).sort((a, b) => standingOf(s, b.id) - standingOf(s, a.id) || (a.id < b.id ? -1 : 1))[0];
    if (t) out.push({ a: "callOnTie", args: { target: t.id } });
  }
  if (housesOn(s) && s.silver >= K.houseClaimCost + 2) for (const h of leaderless(s)) out.push({ a: "claimHouse", args: { target: h.id } });
  // A patron reminded once: give him a city's command, if one is free (the cheapest seat).
  if (patronsOn(s) && s.board) for (const d of openDebts(s)) {
    const city = Object.values(s.island?.cities ?? {}).find((c) => c.id !== "syracuse" && ["syracuse", "ally"].includes(c.side) && !s.board!.commands[c.id]);
    if (d.step >= 1 && city && free(s.people[d.patron])) out.push({ a: "giveCommand", args: { target: d.patron, second: city.id } });
  }
  return out;
}
