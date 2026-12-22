// The men's own stories: what each man remembers, the arcs that grow out of it, and what the years do to him.
// Headless and deterministic, like the rest of the rules. It has its own dice (seed and season), so it never shifts the engine's.
// Content is in reign/data/arcs.json. How it plugs in: docs/reign-stories.md.
import arcJ from "../data/arcs.json" with { type: "json" };
import { MEN, POSTS, TOWNS, TRAITS, YOURS } from "../core/data.ts";
import * as G from "../core/engine.ts";
import type { State, Scene, Step, Fx, Man } from "../core/types.ts";

// ---------- shapes ----------
type Role = "A" | "B" | "C" | "K";
type Roles = Partial<Record<Role | "p" | "q", string>>;
/** What must be true of a man. A trait, a memory, a relation to another role. */
export interface ManIf {
  id?: string | string[]; notIds?: string[]; faction?: string | string[]; notFaction?: string; trait?: string | string[]; not?: string | string[]; want?: string; loveMin?: number; loveMax?: number; mightMin?: number; mightMax?: number;
  post?: string; idle?: boolean; seated?: boolean; plot?: boolean; known?: boolean; mem?: string | string[]; no?: string | string[]; within?: number; times?: number; mark?: string; hostage?: boolean; oath?: boolean; bound?: boolean; owes?: boolean; scar?: boolean;
  war?: number; tongue?: number; secrets?: number; silver?: number; friendOf?: Role; rivalOf?: Role; notRivalOf?: Role; notFriendOf?: Role; about?: Role; status?: Man["status"]; free?: boolean; liar?: boolean; death?: "guilty" | "innocent"; from?: Role;
}
export interface When { min?: number; max?: number; siege?: boolean; dreadMin?: number; dreadMax?: number; peopleMin?: number; peopleMax?: number; silverMin?: number; silverMax?: number; shipsMin?: number; plot?: boolean; townsMin?: number; ended?: string; notEnded?: string; exiles?: boolean }
export interface Cond { when?: When; A?: ManIf; B?: ManIf; C?: ManIf; K?: ManIf; chance?: number }
export interface End { end: string; epi?: string; story?: string }
export interface ArcOption { label: string; fx: Fx[]; after: string; cost?: number; to?: string; end?: string; if?: Cond; you?: string; tag?: string }
export interface Beat {
  wait?: number; when?: Cond; by?: number; else?: string; roles?: Partial<Record<Role, Man["status"]>>; cast?: Partial<Record<Role, ManIf>>;
  art?: string; title?: string; text?: string; v?: { if?: Cond; say: string }[]; options?: ArcOption[]; source?: string;
  route?: { if?: Cond; to: string }[]; quiet?: boolean; good?: boolean; fx?: Fx[]; to?: string; end?: string;
}
export interface Arc { id: string; kind: "history" | "invention"; name: string; source?: string; cast: Partial<Record<Role, ManIf>>; when?: When; weight?: number; once?: boolean; start: string; beats: Record<string, Beat>; gone?: Partial<Record<Role, string>>; ends: Record<string, { epi: string; story?: string }> }
export interface Mem { t: number; who: string; what: string; o?: string; p?: string }
interface Live { arc: string; beat: string; t: number; r: Roles; lines: string[] }
interface Book {
  mem: Mem[]; logged: Record<string, number>; prev: Record<string, { status: string; scars: number; titles: number; hostage: boolean; bound: boolean; oath: boolean; owes: number }>;
  live: Live[]; begun?: string[]; done: { arc: string; end: string; r: Roles; t: number; lines: string[] }[]; marks: Record<string, { k: string; o?: string; t: number }[]>;
  drift: string[]; lastStart: number; lastQuiet: number; told: number; why: Record<string, string>; said: string[];
}
export const ARCS = arcJ.arcs as unknown as Arc[];
export const EARNED = arcJ.traits as Record<string, { name: string; does: string }>;
const LOOKS = arcJ.looks as { re: string; what: string }[];
const DRIFT = arcJ.drift as unknown as { id: string; if: ManIf; when?: When; trait?: string; lose?: string; title?: string; fx?: Fx[]; head: string; say: string; good?: boolean }[];
const LINES = arcJ.lines as { mem?: string; mark?: string; trait?: string; loveMin?: number; loveMax?: number; say: string[] }[];
const arcOf = (id: string) => ARCS.find((a) => a.id === id)!;
const arr = <T>(x: T | T[] | undefined): T[] => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
const dice = (s: State, salt: number) => { const st = { rng: (Math.imul(s.seed, 48271) ^ Math.imul(s.t + 1, 69621) ^ Math.imul(salt, 16807)) | 0 }; G.rnd(st); return () => G.rnd(st); };
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

export function book(s: State): Book {
  return (s.flags.arcs ??= { mem: [], logged: {}, prev: {}, live: [], done: [], marks: {}, drift: [], lastStart: -9, lastQuiet: -9, told: 0, why: {}, said: [] } as Book);
}

// ---------- remembering ----------
const townIn = (x: string) => Object.values(TOWNS).find((t) => x.includes(t.name))?.name;
const manIn = (x: string) => Object.keys(MEN).find((id) => x.includes(G.short(id)));
const postIn = (x: string) => POSTS.find((p) => x.includes(p.name.toLowerCase()))?.name.replace(/^(The|Your) /, "").toLowerCase();
/** Reads what happened to each man since the last look: his own log, and what changed about him. */
export function remember(s: State) {
  const b = book(s), put = (who: string, what: string, more: Partial<Mem> = {}) => b.mem.push({ t: s.t, who, what, ...more });
  for (const id of s.order) {
    const m = s.men[id], was = b.prev[id];
    for (const x of m.log.slice(b.logged[id] ?? 0)) for (const l of LOOKS) if (new RegExp(l.re).test(x.why)) { const o = manIn(x.why); b.mem.push({ t: x.t, who: id, what: l.what, ...(o && o !== id ? { o } : {}), ...(townIn(x.why) ? { p: townIn(x.why) } : postIn(x.why) ? { p: postIn(x.why) } : {}) }); break; }
    b.logged[id] = m.log.length;
    if (was) {
      if (m.scars.length > was.scars) put(id, "scar", { p: m.scars[m.scars.length - 1] });
      if (m.status !== was.status) {
        put(id, m.status === "table" ? "back" : m.status);
        if (m.status !== "table") for (const o of G.table(s)) if (G.isFriend(s, o, id)) put(o, m.status === "dead" ? "friendDead" : "friendGone", { o: id }); else if (G.isRival(s, o, id)) put(o, "rivalDead", { o: id }); else if (m.status === "dead" && MEN[o].faction === MEN[id].faction) put(o, "mourns", { o: id });
      }
      if (m.hostage && !was.hostage) put(id, "son"); if (m.bound && !was.bound) put(id, "married"); if (m.oath && !was.oath) put(id, "swore");
      if (m.owes < was.owes) put(id, "paid");
    }
    b.prev[id] = { status: m.status, scars: m.scars.length, titles: m.titles.length, hostage: m.hostage, bound: m.bound, oath: m.oath, owes: m.owes };
  }
  // things only the chronicle says
  for (const x of s.story.slice(b.told)) { const k = / left the plot and confessed/.test(x.text) ? "confessed" : /^You forgave .*, in public/.test(x.text) ? "forgiven" : null, id = k && manIn(x.text); if (k && id) b.mem.push({ t: x.t, who: id, what: k }); }
  b.told = s.story.length;
  // a town he took, and what you did with it
  for (const t of Object.values(s.towns)) if (t.fate && !b.drift.includes(`f:${t.id}:${t.fate}`)) { b.drift.push(`f:${t.id}:${t.fate}`); const taker = [...b.mem].reverse().find((x) => x.what === "town" && x.p === TOWNS[t.id].name); if (taker && s.men[taker.who]?.status === "table") put(taker.who, t.fate, { p: TOWNS[t.id].name }); }
}
export const mems = (s: State, id: string, what?: string) => book(s).mem.filter((x) => x.who === id && (!what || x.what === what));
const marked = (s: State, id: string, k: string) => (book(s).marks[id] ?? []).find((x) => x.k === k);

// ---------- conditions ----------
function whenOk(s: State, w: When | undefined): boolean {
  if (!w) return true; const b = book(s), towns = Object.values(s.towns).filter((t) => t.holder === "you").length - 1;
  return !((w.min ?? 0) > s.t || (w.max ?? 99) < s.t || (w.siege !== undefined && w.siege !== s.landed) || (w.dreadMin ?? 0) > s.dread || (w.dreadMax ?? 99) < s.dread || (w.peopleMin ?? 0) > s.people || (w.peopleMax ?? 99) < s.people || (w.silverMin ?? 0) > s.silver || (w.silverMax ?? 99) < s.silver || (w.shipsMin ?? 0) > s.ships || (w.plot !== undefined && w.plot !== !!s.plot) || (w.townsMin ?? 0) > towns
    || (w.ended && !b.done.some((d) => `${d.arc}:${d.end}` === w.ended || d.arc === w.ended)) || (w.notEnded && b.done.some((d) => `${d.arc}:${d.end}` === w.notEnded || d.arc === w.notEnded)) || (w.exiles && !Object.values(s.men).some((m) => m.status === "exile")));
}
function manOk(s: State, id: string, c: ManIf | undefined, r: Roles): boolean {
  if (!c) return true; const m = s.men[id]; if (!m || m.status !== (c.status ?? "table")) return false;
  const has = (t: string) => m.traits.includes(t), b = book(s);
  if (c.id && !arr(c.id).includes(id)) return false; if (c.notIds?.includes(id)) return false; if (c.faction && !arr(c.faction).includes(MEN[id].faction)) return false; if (c.notFaction && MEN[id].faction === c.notFaction) return false;
  if (c.trait && !arr(c.trait).some(has)) return false; if (c.not && arr(c.not).some(has)) return false; if (c.want && m.want !== c.want) return false;
  if (m.love < (c.loveMin ?? -9) || m.love > (c.loveMax ?? 9) || m.might < (c.mightMin ?? 0) || m.might > (c.mightMax ?? 99)) return false;
  if (c.post && s.posts[c.post] !== id) return false; if (c.idle && G.postOf(s, id)) return false; if (c.seated && !G.postOf(s, id)) return false;
  if (c.plot !== undefined && c.plot !== !!s.plot?.members.includes(id)) return false; if (c.known !== undefined && c.known !== !!s.plot?.known.includes(id)) return false;
  if (c.mem) { const k = b.mem.filter((x) => x.who === id && arr(c.mem).includes(x.what) && s.t - x.t <= (c.within ?? 99) && (!c.about || x.o === r[c.about])); if (k.length < (c.times ?? 1)) return false; }
  if (c.no && b.mem.some((x) => x.who === id && arr(c.no).includes(x.what))) return false;
  if (c.mark) { const k = marked(s, id, c.mark); if (!k || (c.about && k.o !== r[c.about])) return false; }
  for (const k of ["hostage", "oath", "bound", "liar"] as const) if (c[k] !== undefined && c[k] !== !!m[k]) return false;
  if (c.owes !== undefined && c.owes !== m.owes > 0) return false; if (c.scar !== undefined && c.scar !== m.scars.some((x) => !/Lame|Three-Fingered/.test(x))) return false;
  for (const k of ["war", "tongue", "secrets", "silver"] as const) if (c[k] && G.skillIn(s, id, k) < c[k]!) return false;
  if (c.friendOf && !G.isFriend(s, id, r[c.friendOf]!)) return false; if (c.rivalOf && !G.isRival(s, id, r[c.rivalOf]!)) return false; if (c.notRivalOf && G.isRival(s, id, r[c.notRivalOf]!)) return false; if (c.notFriendOf && G.isFriend(s, id, r[c.notFriendOf]!)) return false;
  if (c.death && m.trueDeath !== c.death) return false;
  if (c.free && b.live.some((l) => l.r.A === id)) return false;
  return true;
}
const condOk = (s: State, c: Cond | undefined, r: Roles, roll: () => number) => !c || (whenOk(s, c.when) && (["A", "B", "C", "K"] as Role[]).every((k) => !c[k] || (r[k] && manOk(s, r[k]!, c[k], r))) && (c.chance === undefined || roll() < c.chance));

/** Casting: A first, then the others against him. If A is chosen for a memory, that memory fills {p} and may name the next man. */
function castArc(s: State, a: Arc, roll: () => number): Roles | null {
  const b = book(s), t = G.table(s), all = s.order, shuffle = <T>(xs: T[]) => xs.map((x) => [roll(), x] as const).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  if (!whenOk(s, a.when) || b.live.some((l) => l.arc === a.id) || b.done.some((d) => d.arc === a.id) || b.begun?.includes(a.id)) return null; // a story you've met isn't told twice, even if it was cut short
  const roles = (["A", "B", "C", "K"] as Role[]).filter((k) => a.cast[k]);
  const fillIn = (i: number, r: Roles): Roles | null => {
    if (i === roles.length) return r;
    const k = roles[i], c = a.cast[k]!, pool = shuffle((c.status ?? "table") === "table" ? t : all).filter((id) => !Object.values(r).includes(id) && manOk(s, id, k === "A" ? { free: true, ...c } : c, r));
    for (const id of pool) {
      const nr: Roles = { ...r, [k]: id };
      if (c.mem) { const x = b.mem.filter((y) => y.who === id && arr(c.mem).includes(y.what) && (!c.about || y.o === r[c.about])).pop()!; if (x.p) nr[r.p ? "q" : "p"] ??= x.p; if (x.o) { const next = roles[i + 1]; if (next && a.cast[next]!.from === k) { if (!manOk(s, x.o, a.cast[next], nr) || Object.values(r).includes(x.o)) continue; nr[next] = x.o; const out = fillIn(i + 2, nr); if (out) return out; continue; } } else if (roles[i + 1] && a.cast[roles[i + 1]]!.from === k) continue; }
      if (c.mark) { const x = marked(s, id, c.mark)!, next = roles[i + 1]; if (x.o && next && a.cast[next]!.from === k) { if (!manOk(s, x.o, a.cast[next], nr) || Object.values(r).includes(x.o)) continue; nr[next] = x.o; const out = fillIn(i + 2, nr); if (out) return out; continue; } }
      const out = fillIn(i + 1, nr); if (out) return out;
    }
    return null;
  };
  return fillIn(0, {});
}

// ---------- words ----------
const say = (x: string, r: Roles, v = "") => x.replace(/\{([ABCKpqv])\}/g, (_m, k) => (k === "v" ? v : k === "p" || k === "q" ? r[k as "p"] ?? "the war" : r[k as Role] ? G.short(r[k as Role]!) : "someone"));
const vary = (s: State, bt: Beat, r: Roles, roll: () => number) => bt.v?.find((x) => condOk(s, x.if, r, roll))?.say ?? "";

// ---------- a story moves on ----------
const roleGone = (s: State, l: Live, bt: Beat) => (["A", "B", "C", "K"] as Role[]).find((k) => l.r[k] && s.men[l.r[k]!]?.status !== (bt.roles?.[k] ?? arcOf(l.arc).cast[k]?.status ?? "table"));
function finishArc(s: State, l: Live, end: string) {
  const b = book(s), a = arcOf(l.arc), e = a.ends[end]; b.live = b.live.filter((x) => x !== l && x.arc !== l.arc); b.done.push({ arc: l.arc, end, r: l.r, t: s.t, lines: l.lines });
  if (e?.story) { const text = say(e.story, l.r); l.lines.push(text); s.story.push({ t: s.t, text, big: true }); }
}
/** Moves through the parts nobody sees: routes on what is true, and men who are gone. Returns the beat that is ready now, if any. */
function settle(s: State, l: Live, roll: () => number): Beat | null {
  const b = book(s), a = arcOf(l.arc);
  for (let n = 0; n < 8; n++) {
    const bt = a.beats[l.beat], gone = roleGone(s, l, bt);
    if (gone) { const g = a.gone?.[gone]; if (g && g !== l.beat && a.beats[g]) { l.beat = g; continue; } if (g && a.ends[g]) finishArc(s, l, g); else b.live = b.live.filter((x) => x !== l); return null; }
    if (s.t - l.t < (bt.wait ?? 0)) return null;
    if (!condOk(s, bt.when, l.r, roll)) { if (bt.by !== undefined && s.t - l.t >= bt.by) { if (bt.else && a.beats[bt.else]) { l.beat = bt.else; continue; } if (bt.else) finishArc(s, l, bt.else); else b.live = b.live.filter((x) => x !== l); } return null; }
    if (bt.route) { const to = bt.route.find((x) => condOk(s, x.if, l.r, roll))!.to; if (!a.beats[to]) { finishArc(s, l, to); return null; } l.beat = to; continue; }
    if (bt.cast) { let ok = true; for (const k of Object.keys(bt.cast) as Role[]) if (!l.r[k]) { const id = G.table(s).find((x) => !Object.values(l.r).includes(x) && manOk(s, x, bt.cast![k], l.r)); if (id) l.r[k] = id; else ok = false; } if (!ok) { if (bt.else && a.beats[bt.else]) { l.beat = bt.else; continue; } if (bt.else) finishArc(s, l, bt.else); else b.live = b.live.filter((x) => x !== l); return null; } }
    return bt;
  }
  return null;
}
function toScene(s: State, l: Live, bt: Beat, roll: () => number): Scene {
  const a = arcOf(l.arc), b = book(s); if (!(b.begun ??= []).includes(l.arc)) b.begun.push(l.arc);
  const v = say(vary(s, bt, l.r, roll), l.r), f = (x: string) => say(x, l.r, v), src = bt.source ?? a.source;
  const opts = bt.options!.filter((o) => (!o.you || G.mine(s, o.you)) && condOk(s, o.if, l.r, roll)).map((o) => {
    const t = o.tag ?? (o.you ? YOURS[o.you].name : o.if?.A?.trait ? `${G.short(l.r.A!)}: ${TRAITS[arr(o.if.A.trait).find((x) => G.has(s, l.r.A!, x)) ?? ""]?.name ?? ""}` : o.if?.B?.trait ? `${G.short(l.r.B!)}: ${TRAITS[arr(o.if.B.trait).find((x) => G.has(s, l.r.B!, x)) ?? ""]?.name ?? ""}` : undefined);
    return { label: f(o.label), fx: o.fx, cost: o.cost ?? (-(o.fx.find((x) => x[0] === "silver" && (x[1] as number) < 0)?.[1] as number ?? 0) || undefined), after: f(o.after), tag: t, arc: bt.options!.indexOf(o) } as Scene["options"][number];
  });
  return { kind: "audience", id: `arc:${l.arc}:${l.beat}`, A: l.r.A, B: l.r.B, K: l.r.K, ...(l.r.C ? { N: l.r.C } : {}), arc: say(a.name, l.r), art: bt.art ?? "letter", source: src, history: a.kind === "history", title: f(bt.title!), text: f(bt.text!), options: opts } as Scene;
}
/** Called when a season opens: the next chapter of a story that is due, or the start of a new one, or null. */
export function arcScene(s: State): Scene | null {
  remember(s); if (s.t < 1) return null;
  const b = book(s), roll = dice(s, 7);
  for (const l of [...b.live].sort((p, q) => p.t - q.t)) { const bt = settle(s, l, roll); if (bt && !bt.quiet && bt.options) return toScene(s, l, bt, roll); }
  if (b.live.length >= 4 || (b.lastStart === s.t - 1 && roll() < 0.35)) return null;
  const c = ARCS.map((a) => ({ a, r: castArc(s, a, roll) })).filter((x): x is { a: Arc; r: Roles } => !!x.r).map((x) => ({ ...x, w: (x.a.weight ?? 3) + roll() * 5 - ((s.flags.stale as string[] | undefined)?.includes(`arc:${x.a.id}`) ? 6 : 0) })).sort((p, q) => q.w - p.w);
  for (const { a, r } of c) {
    const l: Live = { arc: a.id, beat: a.start, t: s.t, r, lines: [] }; b.live.push(l); const bt = settle(s, l, roll);
    if (bt && !bt.quiet && bt.options) { b.lastStart = s.t; return toScene(s, l, bt, roll); }
    if (!bt) b.live = b.live.filter((x) => x !== l); // it couldn't open here
  }
  return null;
}
/** Called after an answer is applied: where the story goes next. */
export function arcChoose(s: State, sc: Scene, i: number) {
  if (!sc.id?.startsWith("arc:")) return; const [, id, beat] = sc.id.split(":"), b = book(s), l = b.live.find((x) => x.arc === id); if (!l) return;
  const o = arcOf(id).beats[beat].options![(sc.options[i] as any).arc ?? i];
  l.lines.push(`${sc.title}: ${sc.options[i].label.replace(/^"|"$/g, "")}.`); l.t = s.t;
  if (o.end) finishArc(s, l, o.end); else if (o.to) l.beat = o.to; else b.live = b.live.filter((x) => x !== l);
}
/** Called after hearts: quiet chapters, earned traits doing their work, and what the years do to a man. At most one line a season, plus what a trait did. */
export function arcsEnd(s: State, add: (x: Step) => void) {
  const b = book(s), roll = dice(s, 11); remember(s); earned(s, add); grudges(s, add);
  for (const l of [...b.live]) {
    const a = arcOf(l.arc), bt = a.beats[l.beat]; if (!bt.quiet || s.t - l.t < (bt.wait ?? 1)) continue; const now = settle(s, l, roll); if (!now?.quiet) continue;
    const v = say(vary(s, now, l.r, roll), l.r), delta = now.fx ? G.fxText(s, now.fx, l.r as any) : [];
    G.apply(s, now.fx ?? [], l.r as any, say(a.name, l.r)); add({ kind: "note", who: l.r.A, title: say(now.title!, l.r, v), text: say(now.text!, l.r, v), good: now.good, delta });
    l.lines.push(say(now.title!, l.r, v) + "."); l.t = s.t; b.lastQuiet = s.t;
    if (now.end) finishArc(s, l, now.end); else if (now.to) l.beat = now.to; else b.live = b.live.filter((x) => x !== l);
    return;
  }
  if (b.lastQuiet === s.t) return;
  for (const id of G.table(s)) for (const d of DRIFT) {
    if (b.drift.includes(`${id}:${d.id}`) || !whenOk(s, d.when) || !manOk(s, id, d.if, {})) continue;
    const m = s.men[id]; if (d.trait && (m.traits.includes(d.trait) || m.traits.length > 3)) continue;
    b.drift.push(`${id}:${d.id}`); const last = [...b.mem].reverse().find((x) => x.who === id && arr(d.if.mem).includes(x.what)), r: Roles = { A: id, B: last?.o, p: last?.p };
    const fx: Fx[] = [...(d.lose && m.traits.includes(d.lose) ? [["untrait", "A", d.lose] as Fx] : []), ...(d.trait ? [["trait", "A", d.trait] as Fx] : []), ...(d.title ? [["title", "A", d.title] as Fx] : []), ...(d.fx ?? [])], delta = G.fxText(s, fx, r as any);
    G.apply(s, fx, r as any, "what the years did"); add({ kind: "note", who: id, title: say(d.head, r), text: say(d.say, r), good: d.good, delta }); b.lastQuiet = s.t;
    s.story.push({ t: s.t, text: `${say(d.head, r)}.` });
    return;
  }
}
/** Grudges with a reason: a man who has watched the same man win twice, or lost a friend to him. */
function grudges(s: State, add: (x: Step) => void) {
  const b = book(s), key = (x: string, y: string) => [x, y].sort().join("|");
  for (const [x, y] of s.rivals) if (!b.why[key(x, y)]) { const m = [...b.mem].reverse().find((z) => (z.who === x && z.o === y) || (z.who === y && z.o === x)); b.why[key(x, y)] = m?.what === "outshone" ? `since ${m.p ?? "the war"}` : m?.what === "insult" ? "since the insult" : "since you set them on each other"; }
  if (b.lastQuiet === s.t) return;
  for (const id of G.table(s)) for (const o of G.table(s)) {
    if (o === id || G.isRival(s, id, o) || G.isFriend(s, id, o)) continue; const k = b.mem.filter((x) => x.who === id && x.what === "outshone" && x.o === o); if (k.length < 2) continue;
    s.rivals.push([id, o]); b.why[key(id, o)] = `since ${k[k.length - 1].p ?? "the war"}`; b.lastQuiet = s.t;
    add({ kind: "note", who: id, other: o, title: `${G.short(id)} can't forgive ${G.short(o)}`, text: `First ${k[0].p}, then ${k[1].p}. "He's never even noticed I mind," says ${G.short(id)}. "That's the part I mind."`, good: false, delta: ["They become enemies"] }); s.story.push({ t: s.t, text: `${G.name(id)} never forgave ${G.name(o)} for ${k[1].p}.` }); return;
  }
}
/** Traits a man earned in a story, and what each one does every season. */
function earned(s: State, add: (x: Step) => void) {
  for (const id of G.table(s)) {
    const m = s.men[id], has = (t: string) => m.traits.includes(t); if (!m.traits.some((t) => EARNED[t])) continue;
    if (has("humbled") && m.might > 5) m.might = 5;
    if (has("frank")) { m.seen = s.t; m.wantKnown = true; }
    if (has("yours") && m.love < 2) { const n = 2 - m.love; G.feel(s, id, Math.min(n, 2), "he made up his mind about you years ago"); }
    if (has("sleepless") && s.posts.door === id && s.plot && !s.plot.members.includes(id)) { const c = G.giveClue(s, true); if (c) add({ kind: "plot", who: id, title: `${G.short(id)} doesn't sleep`, text: `He walks the corridors instead. ${c.text}`, good: true }); }
    if (has("seashy") && s.posts.ships === id && !G.away(s, id)) { G.feel(s, id, -1, "you put him back in charge of ships"); }
    if (has("sung") && s.t % 4 === 3) { s.people = clamp(s.people + 1, 0, 10); add({ kind: "note", who: id, title: `They sing about ${G.short(id)}`, text: "Winter evenings, new verses. You're in it. You hold his horse.", good: true, delta: ["People +1"] }); }
    if (has("hollow") && m.love > 1) m.love = 1;
  }
}

// ---------- effects the engine doesn't know ----------
export function arcFxText(s: State, f: Fx, r: Record<string, string | undefined>): string | undefined {
  const [k, a, b] = f as [string, string, any], id = r[a] ?? a, who = MEN[id] ? G.short(id) : "", o = r[b] ? G.short(r[b]!) : "";
  switch (k) {
    case "trait": return `${who} becomes: ${TRAITS[b]?.name ?? EARNED[b]?.name}`;
    case "untrait": return s.men[id]?.traits.includes(b) ? `${who} is no longer: ${TRAITS[b]?.name ?? EARNED[b]?.name}` : undefined;
    case "title": return `They'll call him "${say(b, r as Roles)}"`;
    case "scar": return `${who} is scarred: ${b}`;
    case "want": return undefined; // hearts change in the dark
    case "die": return `${who} dies`;
    case "rival": return `${who} and ${o} become enemies`;
    case "friend": return `${who} and ${o} become friends`;
    case "peace": return G.isRival(s, id, r[b]!) ? `${who} and ${o} stop being enemies` : undefined;
    case "leaveplot": return s.plot?.members.includes(id) ? `${who} leaves the plot` : undefined;
    case "expose": return s.plot?.members.includes(id) ? `You learn that ${who} is in the plot` : undefined;
    case "sonhome": return `${who}'s son goes home`;
    case "ill": return `${who} can't work for ${b} season${b > 1 ? "s" : ""}`;
    case "unbind": return `${who}: the marriage is over`;
    case "seat": return `${who} takes ${POSTS.find((p) => p.id === b)!.name.toLowerCase()}`;
    case "leave": return `${who} leaves Sicily`;
    case "son": return `${who}'s son stays at your court`;
    case "sink": return "Every heart at the table −1";
    case "lift": return "Every heart at the table +1";
    case "brides": return b > 0 ? "Your house has one more to marry" : undefined;
  }
  return undefined;
}
export function arcApply(s: State, f: Fx, r: Record<string, string | undefined>, why: string) {
  const [k, a, b] = f as [string, string, any], id = r[a] ?? a, m = s.men[id], o = r[b];
  if (k === "sink" || k === "lift") { for (const x of G.table(s)) G.feel(s, x, k === "sink" ? -1 : 1, why); return; }
  if (!m) return; const bk = book(s);
  if (k === "trait") { if (!m.traits.includes(b)) m.traits.push(b); }
  else if (k === "untrait") m.traits = m.traits.filter((t) => t !== b);
  else if (k === "title") { const t = say(b, r as Roles); if (!m.titles.includes(t)) m.titles.push(t); }
  else if (k === "scar") { if (!m.scars.includes(b)) m.scars.push(b); }
  else if (k === "want") { m.want = b; m.wantKnown = false; }
  else if (k === "die") { G.fall(s, id); m.log.push({ t: s.t, love: 0, why }); }
  else if (k === "rival" && o) { if (!G.isRival(s, id, o)) s.rivals.push([id, o]); s.friends = s.friends.filter(([x, y]) => !((x === id && y === o) || (x === o && y === id))); bk.why[[id, o].sort().join("|")] = why; }
  else if (k === "friend" && o) { s.rivals = s.rivals.filter(([x, y]) => !((x === id && y === o) || (x === o && y === id))); if (!G.isFriend(s, id, o)) s.friends.push([id, o]); }
  else if (k === "peace" && o) s.rivals = s.rivals.filter(([x, y]) => !((x === id && y === o) || (x === o && y === id)));
  else if (k === "leaveplot") G.leavePlot(s, id);
  else if (k === "expose") { if (s.plot?.members.includes(id) && !s.plot.known.includes(id)) s.plot.known.push(id); }
  else if (k === "leave") { G.fall(s, id); m.status = "gone"; }
  else if (k === "son") m.hostage = true;
  else if (k === "sonhome") m.hostage = false;
  else if (k === "ill") m.hurt = Math.max(m.hurt, s.t + b);
  else if (k === "unbind") m.bound = false;
  else if (k === "seat") { const p = G.postOf(s, id); if (p) s.posts[p] = null; s.posts[b] = id; }
  else if (k === "note") (bk.marks[id] ??= []).push({ k: b, ...(f[3] && r[f[3] as string] ? { o: r[f[3] as string] } : {}), t: s.t });
  else if (k === "unnote") bk.marks[id] = (bk.marks[id] ?? []).filter((x) => x.k !== b);
  else if (k === "brides") s.flags.brides = (s.flags.brides ?? 0) + b;
}

// ---------- for the page ----------
/** Something a man says this season because of what he remembers. Null most of the time. */
export function arcBark(s: State, id: string): string | null {
  const b = book(s), roll = dice(s, 100 + s.order.indexOf(id)), m = s.men[id]; if (roll() > 0.4) return null;
  const masked = s.dread >= 4 && !m.traits.includes("drunkard") && !m.traits.includes("frank");
  const fit = LINES.map((l) => { const mm = l.mem ? [...b.mem].reverse().find((x) => x.who === id && x.what === l.mem && s.t - x.t <= 5) : undefined, k = l.mark ? marked(s, id, l.mark) : undefined; return (l.mem && !mm) || (l.mark && !k) || (l.trait && !m.traits.includes(l.trait)) || m.love < (l.loveMin ?? -9) || m.love > (l.loveMax ?? 9) || ((masked || m.liar) && l.loveMax !== undefined) ? null : { l, r: { A: id, B: mm?.o ?? k?.o, p: mm?.p } as Roles }; }).filter((x) => !!x).flatMap((x) => x!.l.say.filter((y) => !b.said.includes(y) && (!y.includes("{B}") || x!.r.B) && (!y.includes("{p}") || x!.r.p)).map((y) => ({ y, r: x!.r })));
  if (!fit.length) return null; const g = fit[Math.floor(roll() * fit.length)]; b.said.push(g.y); return say(g.y, g.r);
}
/** His story so far, in one or two plain lines, for the man's panel. */
export function storyOf(s: State, id: string): string[] {
  const b = book(s), out: string[] = [];
  for (const d of b.done) if (d.r.A === id || d.r.B === id) out.push(...(arcOf(d.arc).ends[d.end]?.story ? [say(arcOf(d.arc).ends[d.end].story!, d.r)] : []));
  for (const l of b.live) if (l.r.A === id && l.lines.length) out.push(l.lines[l.lines.length - 1]);
  const said = new Set<string>(); for (const x of [...b.mem].reverse()) { const t = (arcJ.recall as Record<string, string>)[x.what]; if (!t || said.has(x.what) || x.who !== id) continue; said.add(x.what); if ((t.includes("{p}") && !x.p) || (t.includes("{B}") && !x.o)) continue; if (out.length < 3) out.push(say(t, { A: id, B: x.o, p: x.p })); }
  return out.slice(0, 3);
}
/** Who he can't stand and why, for the panel: "Hates Leptines, since Gela." */
export const grudgesOf = (s: State, id: string): string[] => s.rivals.filter(([x, y]) => (x === id || y === id) && s.men[x === id ? y : x]?.status === "table").map(([x, y]) => { const o = x === id ? y : x, w = book(s).why[[id, o].sort().join("|")]; return `Hates ${G.short(o)}${w ? `, ${w}` : ""}.`; });
/** What became of him: one sentence for the end screen, or null if his life with you left no story. */
export function epilogue(s: State, id: string): string | null {
  const b = book(s), d = [...b.done].reverse().find((x) => x.r.A === id && arcOf(x.arc).ends[x.end]?.epi) ?? [...b.done].reverse().find((x) => x.r.B === id && /^(He and )?\{B\}/.test(arcOf(x.arc).ends[x.end]?.epi ?? ""));
  if (!d) return null; const epi = arcOf(d.arc).ends[d.end].epi, other = d.r.A !== id;
  return say(epi, other && epi.startsWith("He and {B}") ? { ...d.r, A: d.r.B, B: d.r.A } : d.r);
}
