// Battles: one scene, at most three choices. The ground, then a man, then whose victory it was.
// A battle is won with bonds: the line starts from the ordinary numbers, a man on it does something, and what holds him to you decides whether that can be put right.
// Headless and deterministic, like the engine. All the words and situations are in ../data/battles.json.
import J from "../data/battles.json" with { type: "json" };
import { SCARS, TOWNS, YOU } from "./data.ts";
import * as G from "./engine.ts";
import type { Fx, Link, Scene, State, Step } from "./types.ts";

export type Kind = "town" | "camp" | "landing" | "siege";
export type Front = "walls" | "ships" | "army";
export interface Setup { kind: Kind; who: string | null; margin: number; town?: string; front?: Front }
/** Chances are always in sixths. lo and hi differ when you can't tell what a man feels; ifLoyal means the number trusts the face he shows you. */
export interface Odds { lo: number; hi: number; note: string }
export interface Choice { key: string; label: string; chips: string[]; line?: number; odds?: Odds; cost?: number; blocked?: string; hint?: string; tag?: Link["kind"] | "want"; win?: string[]; lose?: string[]; winLine?: number; loseLine?: number; home?: boolean }
export interface Moment { id: string; stage: "open" | "crisis" | "end"; title: string; text: string; art: string; source?: string; history?: boolean; who?: string; choices: Choice[] }
export interface Beat { label: string; text: string; chips: string[]; from: number; to: number; roll?: { needed: number; got: number; ok: boolean }; who?: string; push?: { n: number; why: { text: string; n: number }[] } }
export interface Battle {
  kind: Kind; town?: string; front?: Front; lead: string | null; second: string | null; line: number; start: number; back: string;
  moment: Moment | null; beats: Beat[]; hitText: string; raw: any; who: string | null; other: string | null; won: boolean | null; done: boolean; lost: string[]; fled?: boolean;
}
const D = J as any;
export const LINE_MAX = 6, PUSH = -4;
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const pick = <T>(s: State, xs: T[]) => xs[Math.floor(G.rnd(s) * xs.length)];
const alive = (s: State, id: string | null): id is string => !!id && (id === YOU || s.men[id]?.status === "table");

// ---------- who is there ----------
/** The general rides with every march, unless he leads it. If he can't, the biggest man with nothing to do goes along. */
export function secondFor(s: State, lead: string | null, kind: Kind): string | null {
  const well = (id: string | null) => alive(s, id) && id !== lead && id !== YOU && !G.away(s, id) && s.men[id].hurt <= s.t;
  if (well(s.posts.army)) return s.posts.army;
  if (kind === "camp" && well(s.posts.ships)) return s.posts.ships;
  return G.table(s).filter((id) => well(id) && !G.postOf(s, id)).sort((a, b) => s.men[b].might - s.men[a].might)[0] ?? null;
}
const placeOf = (s: State, b: Battle) => (b.kind === "town" ? TOWNS[b.town!].name : b.kind === "camp" ? `${G.foe(s)}'s camp` : b.kind === "landing" ? "Catana" : { walls: "the walls", ships: "the harbour", army: "the field" }[b.front!]);
const fill = (s: State, b: Battle, x: string) => {
  const nm = (id: string | null) => (id ? (id === YOU ? "you" : G.short(id)) : "someone"), r: Record<string, string> = { L: nm(b.lead), S: nm(b.second), W: nm(b.who), O: nm(b.other), F: G.foe(s), P: placeOf(s, b), N: String(s.storm) };
  return x.replace(/\{([LSWOF])'s\}/g, (_m, k) => (r[k] === "you" ? "your" : `${r[k]}'s`)).replace(/\{L(was)\}/g, () => (r.L === "you" ? "you were" : `${r.L} was`)).replace(/\{([LSWOFPN])\}/g, (_m, k) => r[k]).replace(/(^|[.!?]["”]? |\n)(you|your)\b/g, (_m, a, w) => `${a}Y${w.slice(1)}`);
};
const roles = (b: Battle) => ({ L: b.lead ?? undefined, S: b.second ?? undefined, W: b.who ?? undefined, O: b.other ?? undefined });

// ---------- the odds ----------
const sixths = (hold: number) => (hold < 0 ? 1 : hold < 2 ? 2 : hold < 4 ? 3 : hold < 6 ? 4 : 5);
/** Will he do it for you? What you see is honest: exact if you've read him, a guess from his face if you haven't, and nothing at all when he's too afraid to show it. */
function heart(s: State, id: string, base = 0): { real: number; seen: Odds } {
  const at = (love: number) => clamp(sixths(love + G.chain(s, id)) + base, 1, 5), real = clamp(sixths(G.hold(s, id)) + base, 1, 5), r = G.reading(s, id), n = G.short(id);
  if (r.sure) return { real, seen: { lo: real, hi: real, note: s.men[id].falseOath ? "if his oath is good" : "you know his heart" } };
  if (r.tone === "mask") return { real, seen: { lo: at(-5), hi: at(5), note: `nobody will tell you what ${n} feels` } };
  const mid = { "Hates you": -4, Bitter: -1, Unsure: 0, Loyal: 2, Devoted: 4 }[r.label] ?? 0;
  return { real, seen: { lo: at(mid), hi: at(mid), note: "if he's what he seems" } };
}
function odds(s: State, b: Battle, r: any): { real: number; seen: Odds } {
  const id = ({ L: b.lead, S: b.second, W: b.who, O: b.other, you: YOU } as any)[r.of] ?? b.lead ?? YOU, base = (r.base ?? 0) + (r.id?.[id] ?? 0);
  if (r.k === "fate") { const n = r.n + (G.has(s, id, "lucky") ? 1 : 0); return { real: n, seen: { lo: n, hi: n, note: "" } }; }
  if (r.k === "heart") { if (id !== YOU) return heart(s, id, base); return { real: 5, seen: { lo: 5, hi: 5, note: "you're there yourself" } }; }
  const n = clamp(G.skillIn(s, id, r.k) + base + (G.has(s, id, "lucky") ? 1 : 0), 1, 5);
  return { real: n, seen: { lo: n, hi: n, note: `${id === YOU ? "your" : `${G.short(id)}'s`} ${G.SKILL_NAME[r.k as "war"]}` } };
}
export const oddsText = (o: Odds) => (o.lo === o.hi ? `${o.lo} in 6` : `${o.lo} to ${o.hi} in 6`);

/** What winning and losing are worth, said before you choose. */
export function stakes(b: Battle): { win: string[]; rout?: string[]; lose: string[] } | null {
  if (b.kind === "town") return { win: ["The town is yours"], rout: ["Silver +2"], lose: ["Army −2"] };
  if (b.kind === "camp") return { win: ["The war is over"], lose: ["Army −3"] };
  if (b.kind === "landing") return { win: ["Himilcon −3", "Ships −1"], rout: ["Himilcon −5"], lose: ["Himilcon −1", "Ships −4"] };
  return null;
}
/** By how much you have to be ahead at the end for it to be a rout. */
export const ROUT = 3;

// ---------- turning a data entry into choices ----------
const chipsOf = (s: State, b: Battle, x: any) => {
  const r = roles(b), out = G.fxText(s, (x.fx ?? []) as Fx[], r).filter((c) => !/^You: | owes you/.test(c));
  for (const [k, w, n] of (x.fx ?? []) as Fx[]) if (k === "owe") out.push(fill(s, b, (n as number) > 0 ? `{${w}} owes you a debt` : `Spends a debt {${w}} owed you`));
  if (x.dies) out.push(fill(s, b, "{W} dies")); if (x.hurt) out.push(x.hurt === "you" ? "You're wounded" : fill(s, b, "{W} is wounded"));
  return out;
};
function toChoice(s: State, b: Battle, o: any, key: string): Choice {
  const c: Choice = { key, label: fill(s, b, o.label), chips: chipsOf(s, b, o), cost: o.cost, hint: o.hint ?? (o.go === "stop" ? "No battle" : undefined) }; if (o.go === "home") c.home = true;
  if (o.roll) { c.odds = odds(s, b, o.roll).seen; c.winLine = o.win.line; c.loseLine = o.lose.line; c.win = chipsOf(s, b, o.win); c.lose = chipsOf(s, b, o.lose); } else if (o.line !== undefined) c.line = o.line;
  if (o.cost && s.silver < o.cost) c.blocked = `Needs ${o.cost} silver`;
  for (const [k, n] of (o.fx ?? []) as Fx[]) if (["army", "ships", "walls"].includes(k) && (n as number) < 0 && (s as any)[k] < -(n as number)) c.blocked = `Needs ${k === "army" ? "an army" : k} of ${-(n as number)}`;
  return c;
}
/** The strongest link that can be pulled in a battle, or none. */
function pull(s: State, id: string): Link["kind"] | null {
  const m = s.men[id]; if (!m) return null;
  return m.owes ? "debt" : m.oath ? "oath" : m.bound ? "marriage" : m.hostage ? "hostage" : s.dread >= 6 && !m.traits.includes("brave") ? "fear" : null;
}
const pullables = (s: State, id: string) => { const m = s.men[id], out: Link["kind"][] = []; if (m.owes) out.push("debt"); if (m.oath) out.push("oath"); if (m.bound) out.push("marriage"); if (m.hostage) out.push("hostage"); if (!out.length && pull(s, id) === "fear") out.push("fear"); return out; };
const okIf = (s: State, b: Battle, c: any) => !c || (!(c.minShips && s.ships < c.minShips) && !(c.second && !b.second));

function build(s: State, b: Battle, raw: any, stage: Moment["stage"]): Moment {
  const list: any[] = [];
  for (const o of raw.options ?? []) {
    if (!okIf(s, b, o.if)) continue;
    if (o.chain) {
      const ks = b.who && b.who !== YOU ? pullables(s, b.who) : [];
      if (!ks.length) list.push({ ...D.chain.debt, line: o.line, dead: o.none });
      for (const k of ks.slice(0, raw.options.length > 3 ? 1 : 2)) list.push({ ...D.chain[k], line: o.line + (k === "fear" ? -1 : 0), link: k });
    } else if (o.want) { const m = s.men[b.who!], w = D.want[m.wantKnown ? m.want : "unknown"]; list.push({ ...w, want: true }); } else list.push(o);
  }
  // When it's going badly there is always the road home, and it's a loss that you can afford.
  if (stage === "crisis" && b.line < 0 && (b.kind === "town" || b.kind === "camp")) list.push(D.home);
  b.raw = list;
  const m: Moment = { id: raw.id, stage, title: fill(s, b, raw.title), text: fill(s, b, raw.text), art: raw.art, source: raw.source || undefined, history: raw.kind === "history", who: stage === "crisis" ? b.who ?? undefined : undefined, choices: list.map((o, i) => { const c = toChoice(s, b, o, String(i)); if (o.dead) { c.blocked = o.dead; c.chips = []; } if (o.link) c.tag = o.link; if (o.want) c.tag = "want"; return c; }) };
  return m;
}

// ---------- the opening ----------
function opening(s: State, b: Battle): any {
  const used: string[] = (s.flags.bopen ??= []), all = (D.open as any[]).filter((m) => m.in === b.kind);
  let raw: any;
  if (b.kind === "town") { const any_ = all.filter((m) => !m.place); raw = (s.flags.held?.includes(b.town) ? undefined : all.find((m) => m.place === b.town && !used.includes(m.id))) ?? any_.find((m) => !used.includes(m.id)) ?? pick(s, any_); }
  else if (b.kind === "siege") {
    if (!b.lead) {
      raw = { ...all.find((m) => m.id === "nobody") };
      const free = G.table(s).filter((id) => !G.away(s, id) && s.men[id].hurt <= s.t && !["walls", "ships", "army"].includes(G.postOf(s, id) ?? "")).sort((x, y) => G.skillIn(s, y, "war") - G.skillIn(s, x, "war")).slice(0, 2);
      raw.options = [...free.map((id) => ({ label: `Send ${G.short(id)}`, line: Math.max(0, G.skillIn(s, id, "war") - 1), sends: id, hint: `War ${G.skillIn(s, id, "war")}`, fx: [["love", id, 1], ["might", id, 1]], say: `${G.short(id)} went up at a run, and the captains were glad to be told what to do.` })), { label: "Go up yourself", line: Math.max(0, G.skillIn(s, YOU, "war") - 1), sends: YOU, hint: `War ${G.skillIn(s, YOU, "war")}`, fx: [["guard", 1]], say: "You went up yourself. The men made room for you and began to shout to the others that you were there." }];
      return raw;
    }
    const f = all.filter((m) => m.front === b.front); raw = f.find((m) => !used.includes(m.id)) ?? f[Math.floor(G.rnd(s) * f.length)];
  } else { const can = all.filter((m) => m.needs !== "plague" || s.plagued), fresh = can.filter((m) => !used.includes(m.id)); raw = pick(s, fresh.length ? fresh : can); }
  used.push(raw.id); return raw;
}

// ---------- the man ----------
/** The moment that fits the men who are really there. A bitter man stands still, a brave one runs ahead, and a loyal one does what nobody asked him to. */
function crisis(s: State, b: Battle): any {
  const used: Record<string, number> = (s.flags.bcrisis ??= {}), here = [b.lead, b.second].filter((x): x is string => alive(s, x) && x !== YOU), led = b.lead === YOU;
  const out: { raw: any; w: string | null; o: string | null; n: number }[] = [];
  for (const raw of D.crisis as any[]) {
    if (!raw.in.includes(b.kind)) continue;
    const n0 = raw.p - (used[raw.id] ?? 0) * 6 + G.rnd(s) * 4, other = (w: string) => (w === b.lead ? b.second : b.lead) ?? YOU;
    if (raw.you) { if (led && !(raw.plot && (!s.plot || used[raw.id])) && !(raw.id === "alone" && b.second)) out.push({ raw, w: YOU, o: b.second ?? YOU, n: n0 }); continue; }
    if (raw.pair) { if (here.length === 2 && G.isRival(s, here[0], here[1])) out.push({ raw, w: here[0], o: here[1], n: n0 }); continue; }
    for (const w of here) {
      const m = s.men[w], c = raw.w ?? {}, plots = !!s.plot?.members.includes(w);
      if (c.second && (w !== b.second || b.lead === null)) continue;
      if (c.loveMax !== undefined && !(m.love <= c.loveMax || (c.orPlot && plots))) continue;
      if (c.loveMin !== undefined && (m.love < c.loveMin || plots)) continue;
      if (c.mightMin && m.might < c.mightMin) continue;
      if (raw.id === "cutoff" && w === b.lead && G.hold(s, w) < 0) continue; // he hung back, so he isn't surrounded
      if ((c.traits || c.ids || c.wants) && !(c.traits?.some((t: string) => m.traits.includes(t)) || c.ids?.includes(w) || c.wants?.includes(m.want))) continue;
      if (raw.id === "still" && m.want === "power" && !plots && m.love > -2) continue;
      out.push({ raw, w, o: other(w), n: n0 + (raw.id === "cutoff" ? (m.might >= 7 ? 2 : 0) : 0) });
    }
  }
  const best = out.sort((x, y) => y.n - x.n)[0]; if (!best) return null;
  used[best.raw.id] = (used[best.raw.id] ?? 0) + 1; b.who = best.w; b.other = best.o; return best.raw;
}

/** What the man in command is worth once it starts. The enemy always pushes back by four; his skill and his heart change that, and you find out what his heart was. */
export function command(s: State, id: string | null): { text: string; n: number }[] {
  if (!alive(s, id)) return []; const war = G.skillIn(s, id, "war"), out: { text: string; n: number }[] = [];
  if (war >= 4) out.push({ text: D.push.good, n: 1 }); else if (war <= 1) out.push({ text: D.push.poor, n: -1 });
  if (id !== YOU) { const h = G.hold(s, id); if (h < 0) out.push({ text: D.push.never, n: -2 }); else if (h < 3) out.push({ text: D.push.slow, n: -1 }); else if (h >= 6) out.push({ text: D.push.sworn, n: 1 }); }
  return out;
}

// ---------- the end ----------
function ending(s: State, b: Battle): any {
  const me = b.lead === YOU || !alive(s, b.lead), two = alive(s, b.second) && b.second !== b.lead;
  const mk = (k: string, opts: Record<string, any>) => ({ ...D.ends[k], id: k, kind: "history", options: Object.entries(opts).filter(([, v]) => v).map(([o, v]) => ({ ...D.ends[k].options[o], ...v, end: o })) });
  if (b.kind === "landing") return b.won
    ? mk("seaWon", { chase: { fx: [["storm", -4], ["ships", -2], ["dread", 1]] }, home: { fx: [["storm", -1], ["people", 1]] } })
    : mk("seaLost", { home: { fx: [["people", -1]] }, march: { fx: [["army", -3], ["storm", -4]] } });
  if (b.kind === "camp" && b.won) return mk("campWon", { take: { fx: [["silver", 10]] }, burn: { fx: [["people", 2]] }, his: me ? null : { fx: [["might", "L", 3], ["love", "L", 2]] } });
  if (b.won) return mk(me ? "creditYou" : "credit", {
    his: me ? null : { why: "he took {P}", fx: [["might", "L", 2], ["love", "L", G.has(s, b.lead!, "modest") ? 1 : 2]] },
    yours: { why: "you took the credit for {P}", fx: me ? [["guard", 1]] : [["guard", 1], ["love", "L", -2]] },
    men: { fx: me ? [["army", 1], ["people", 1]] : [["army", 1], ["people", 1], ["might", "L", 1]] },
    second: two ? { fx: [["might", "S", 2], ["love", "S", 2], ...(me ? [] : [["love", "L", -2], ["feud", "L", "S"]])] } : null,
  });
  const lie = { roll: { k: "tongue", of: "you" }, win: { say: "", fx: [["people", 1]] }, lose: { say: "", fx: [["people", -2], ["guard", -1]] } };
  return mk(me ? "blameYou" : "blame", { his: me ? null : { why: "you blamed him for {P}", fx: [["might", "L", -2], ["love", "L", -3]] }, yours: { why: "you took the blame for {P}", fx: me ? [["guard", -1]] : [["guard", -1], ["love", "L", 2], ["owe", "L", 1]] }, lie });
}

// ---------- running it ----------
export function startBattle(s: State, x: Setup): Battle {
  const b: Battle = { kind: x.kind, town: x.town, front: x.front, lead: x.who, second: x.kind === "siege" ? null : secondFor(s, x.who, x.kind), line: 0, start: 0, back: "", moment: null, beats: [], hitText: "", raw: null, who: null, other: null, won: null, done: false, lost: [] };
  b.line = b.start = clamp(x.margin - (x.kind === "town" ? 1 : 0), -4, 1);
  const raw = opening(s, b); b.back = raw.back ?? (b.kind === "town" ? "battle-town" : "battle-hill");
  b.moment = build(s, b, raw, "open"); return b;
}
/** Answer the moment in front of you. Effects land at once; the next moment, or the end, is ready when it returns. */
export function battleMove(s: State, b: Battle, i: number): void {
  const m = b.moment, c = m?.choices[i], o = b.raw?.[i]; if (!m || !c || c.blocked || b.done) return;
  const from = b.line, beat: Beat = { label: c.label, text: "", chips: [], from, to: from, who: m.who }; let part = o;
  if (o.cost) s.silver -= o.cost;
  const run = (x: any) => {
    let fx = (x.fx ?? []) as Fx[]; const feud = fx.find((f) => f[0] === "feud"); fx = fx.filter((f) => f[0] !== "feud");
    beat.chips.push(...chipsOf(s, b, x)); if (feud) { beat.chips.push("They become enemies"); if (!G.isRival(s, b.lead!, b.second!)) s.rivals.push([b.lead!, b.second!]); }
    G.apply(s, fx, roles(b), fill(s, b, x.why ?? `what happened at ${placeOf(s, b)}`));
    if (x.title && b.who && b.who !== YOU && s.men[b.who].titles.length < 3 && !s.men[b.who].titles.includes(x.title)) s.men[b.who].titles.push(x.title);
    if (x.dies) fall(s, b, b.who!); if (x.hurt) wound(s, x.hurt === "you" ? YOU : b.who!);
    b.line = clamp(b.line + (x.line ?? 0), -LINE_MAX, LINE_MAX);
  };
  if (o.cost) beat.chips.push(`Silver −${o.cost}`);
  if (o.roll) {
    const real = odds(s, b, o.roll).real, got = 1 + Math.floor(G.rnd(s) * 6), ok = got <= real; beat.roll = { needed: real, got, ok };
    if (o.fx) run({ fx: o.fx }); part = ok ? o.win : o.lose; run(part);
    if (o.roll.k === "heart") { const w = ({ L: b.lead, S: b.second, W: b.who, O: b.other } as any)[o.roll.of]; if (w && w !== YOU && alive(s, w)) G.see(s, w); }
  } else {
    if (o.link === "oath" && s.men[b.who!].falseOath) { s.men[b.who!].oath = false; s.men[b.who!].falseOath = false; s.men[b.who!].forsworn = true; G.see(s, b.who!); beat.chips.push("The oath was false"); part = { line: 0, say: o.false }; }
    run(part);
  }
  if (o.sends) { b.lead = o.sends; b.who = null; }
  beat.text = fill(s, b, (Array.isArray(part.say) ? pick(s, part.say as string[]) : part.say) || (o.end === "lie" ? D.ends[m.id].options.lie[beat.roll!.ok ? "win" : "lose"] : "")); beat.to = b.line; b.beats.push(beat);
  if (m.stage === "end") { finish(s, b, o.end); return; }
  if (o.go === "stop") { b.done = true; b.moment = null; return; }
  if (m.stage === "open") {
    const why = command(s, b.lead).map((w) => ({ ...w, text: fill(s, b, w.text) })), n = PUSH + why.reduce((a, w) => a + w.n, 0);
    beat.push = { n, why }; b.line = clamp(b.line + n, -LINE_MAX, LINE_MAX); if (alive(s, b.lead) && b.lead !== YOU && why.some((w) => w.text !== fill(s, b, D.push.good) && w.text !== fill(s, b, D.push.poor))) G.see(s, b.lead);
    const raw = crisis(s, b);
    if (raw) { b.moment = build(s, b, raw, "crisis"); return; }
  }
  if (o.go === "home") b.fled = true;
  b.won = !b.fled && b.line >= 0; const k = (b.kind === "landing" ? "sea" : b.kind) + (b.won ? "Won" : "Lost"); b.hitText = b.fled ? "" : fill(s, b, pick(s, D.after[k] as string[]));
  if (b.kind === "landing") { G.apply(s, b.won ? [["storm", b.line >= ROUT ? -5 : -3], ["ships", -1]] : [["storm", -1], ["ships", -4]]); if (alive(s, b.lead) && b.lead !== YOU) G.grow(s, b.lead, b.won ? 2 : -1); beat.chips.push(...(b.won ? [`Himilcon −${b.line >= ROUT ? 5 : 3}`, "Ships −1"] : ["Himilcon −1", "Ships −4"])); }
  if (b.kind === "siege") { finish(s, b, ""); return; }
  if (!b.won && b.kind !== "landing") { const n = b.fled ? 1 : b.kind === "camp" ? 3 : 2; s.army = Math.max(0, s.army - n); beat.chips.push(`Army −${n}`); }
  if (b.won && b.kind === "town" && b.line >= ROUT) { s.silver += 2; beat.chips.push("Silver +2"); beat.text += " They ran so fast that they left the pay chest on its cart."; }
  b.who = null; b.moment = build(s, b, ending(s, b), "end");
}
function fall(s: State, b: Battle, id: string) { // killed by the enemy: no dread, no feud, and nobody can prove anything
  const m = s.men[id]; m.trueDeath = G.guilty(s, id) || m.caught !== undefined ? "guilty" : "innocent"; m.status = "dead"; G.vacate(s, id); G.leavePlot(s, id); b.lost.push(id);
  for (const o of G.table(s)) G.feel(s, o, G.isFriend(s, o, id) ? -1 : 0, `${G.short(id)} died in your war`);
  G.story(s, `${G.name(id)} died at ${placeOf(s, b)}.`, true); if (b.lead === id) { b.lead = b.second; b.second = null; }
}
function wound(s: State, id: string) {
  if (id === YOU) { s.hurt = s.t + 2; return; }
  const m = s.men[id]; if (!m || m.status !== "table") return; m.hurt = s.t + 2; const c = pick(s, SCARS.filter((x) => !m.scars.includes(x))); if (c && m.scars.length < 2) m.scars.push(c);
}
function finish(s: State, b: Battle, end: string) {
  b.done = true; b.moment = null; const who = b.lead && b.lead !== YOU ? G.name(b.lead) : "You", at = placeOf(s, b), add = (x: Step) => { s.steps.push(x); };
  if (b.kind === "siege") { s.flags.fought = { on: b.front, held: b.won, who: b.lead, t: s.t, text: b.hitText }; return; }
  if (b.kind === "landing") { G.story(s, b.won ? `${who} beat ${G.foe(s)}'s fleet off Catana.` : `${G.foe(s)} beat your fleet off Catana. ${who} commanded.`, true); return; }
  if (b.kind === "town") {
    if (b.won) { G.won(s, b.lead ?? YOU, b.town, 1, add, end || "none"); return; }
    add({ kind: "war", who: b.lead ?? undefined, title: `Beaten at ${at}`, text: b.hitText || D.home.say, delta: [b.fled ? "Army −1" : "Army −2"], good: false, art: "arms" }); G.story(s, end === "lie" ? `${who} lost at ${at}. You announced a victory.` : `${who} ${b.lead === YOU ? "were" : "was"} beaten at ${at}.`, true); return;
  }
  if (!b.won) { add({ kind: "war", who: b.lead ?? undefined, title: "The attack on the camp fails", text: b.hitText || D.home.say, delta: [b.fled ? "Army −1" : "Army −3"], good: false, art: "camp" }); G.story(s, `${who} ${b.lead === YOU ? "were" : "was"} beaten at ${at}.`, true); return; }
  const e = D.camp[end], w = end === "take" && !s.flags.example && !(s.flags.innocents > 0) ? "the Patient" : G.epithet(s, true, true); if (end === "take") s.flags.talents = true;
  s.over = { won: true, how: "broke", title: fill(s, b, e.title), text: fill(s, b, e.text), epithet: w };
  G.story(s, end === "take" ? `${who} broke the siege. You took three hundred talents and let ${G.foe(s)} sail.` : `${who} broke the siege.`, true);
}

// ---------- the scene the engine queues ----------
/** Mirrors the battle's current moment into an ordinary scene, so the queue, number keys and scripted players all work as usual. */
export function fightScene(s: State, x: Setup): Scene { const b = startBattle(s, x), sc = { kind: "fight", who: x.who ?? undefined, town: x.town, art: "arms", title: "", text: "", options: [], fight: b } as unknown as Scene; mirror(sc, b); return sc; }
export function mirror(sc: Scene, b: Battle) {
  if (b.moment) { sc.title = b.moment.title; sc.text = b.moment.text; sc.art = b.moment.art; sc.options = b.moment.choices.map((c) => ({ label: c.label, fx: [], cost: c.cost, blocked: c.blocked })); }
  if (b.done) { const l = b.beats[b.beats.length - 1]; sc.options = []; sc.result = l?.text ?? ""; sc.resultFx = l?.chips ?? []; }
}
/** Which march becomes a battle: only the close ones. Attacks on the camp always do. */
export const isFight = (kind: string, margin: number) => (kind === "camp" ? margin >= -4 : margin >= -3 && margin <= 1);
/** The one assault this season worth watching: the closest to call, or none. */
export function assault(s: State): Setup | null {
  const xs = s.attacks.map((a) => { const d = G.defence(s, a.on); return { kind: "siege" as Kind, who: d.who, margin: d.total - a.force, front: a.on as Front }; }).filter((x) => x.margin >= -4 && x.margin <= 1).sort((a, b) => Math.abs(a.margin + 1) - Math.abs(b.margin + 1));
  return xs[0] ?? null;
}
/** The landing: the admiral meets him with what ships there are. */
export function landing(s: State): Setup { const a = s.posts.ships, who = a && !G.away(s, a) ? a : secondFor(s, null, "landing") ?? YOU; return { kind: "landing", who, margin: s.ships + G.skillIn(s, who, "war") - Math.round(s.storm * 0.62) }; }

/** A scripted player's answer: pull a bond when the line needs it, otherwise the cheapest thing that wins. */
export function fightBot(s: State, r: () => number, careful = true): number {
  const b = (s.scenes[0] as any).fight as Battle, m = b.moment!, ok = m.choices.map((c, i) => ({ c, i })).filter((x) => !x.c.blocked); if (!careful) return ok[Math.floor(r() * ok.length)].i;
  if (m.stage === "end") { const w = ["yours", "his", "men"].map((k) => b.raw.findIndex((o: any) => o.end === k)); const big = b.lead && b.lead !== YOU && s.men[b.lead].might >= 5; const i = b.won && b.kind === "town" ? (big ? w[2] : w[1]) : -1; return i >= 0 && !m.choices[i].blocked ? i : ok[0].i; }
  const need = m.stage === "open" ? 1 - b.line : -b.line, val = (x: { c: Choice; i: number }) => {
    const o = b.raw[x.i], price = (x.c.cost ?? 0) * 0.5 + ((o.fx ?? []) as any[]).reduce((a: number, f: any) => a + ({ army: -f[1] * 0.7, ships: -f[1] * 0.6, people: -f[1] * 0.7, guard: -f[1], dread: f[1] * 0.8, love: -f[2] * 0.6, loveFaction: -f[2] * 0.8, storm: f[1] * 0.4, plot: f[1] * 0.4 } as any)[f[0]] || 0, 0);
    if (o.go === "stop") return b.line < -1 ? 1.5 : -1.5; const p = x.c.odds ? (x.c.odds.lo + x.c.odds.hi) / 12 : 1, wl = x.c.winLine ?? x.c.line ?? 0, ll = x.c.loseLine ?? wl;
    return (wl >= need ? p : p * 0.3) * 6 + (ll >= need ? (1 - p) * 6 : 0) - price - (o.dies ? 4 : 0) + r() * 0.4;
  };
  return ok.sort((x, y) => val(y) - val(x))[0].i;
}

