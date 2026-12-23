// What a player needs said out loud: who is held and who isn't, what ending the season will do, and a first year that starts small.
import * as G from "./engine.ts";
import { POSTS, MEN } from "./data.ts";
import type { State, Decree } from "./types.ts";
import { act } from "./acts.ts";

// ---------- a first year that starts small ----------
/** In a first reign some things are kept back until the season given here. Seats go by their id. */
const OPENS: Record<string, number> = { ask: 3, spies: 1, watch: 1, walls: 2, ships: 2, raise: 2, plot: 2, bind: 3, oath: 3, try: 4, odds: 4, strip: 4, kill: 4, example: 4, hostage: 4, goal: 4, sayings: 4, signs: 3, feast: 5, plans: 5, work: 5, hire: 5 };
export const shut = (s: State, key: string) => act(s)?.shut?.(s, key) ?? (!!s.flags.staged && s.t < (OPENS[key] ?? 0));
export const openPosts = (s: State) => POSTS.filter((p) => !shut(s, p.id));
/** What the panel says is new, the season it opens. */
export function news(s: State): { title: string; text: string }[] {
  const more = act(s)?.news(s); if (more) return more;
  if (s.flags.staged && s.landed && s.t === s.landing) return [{ title: `${G.foe(s)} is at the walls`, text: "Each season he strikes the weakest of your three places, and one other. You can move soldiers from the field to the walls or the harbour, for that season only. You may not be able to hold everything. Three breaches and the city falls." }];
  if (!s.flags.staged || s.landed) return [];
  if (s.t === 1) return [
    { title: "The spies", text: "A man you don't hold well enough may plot to kill you. Whoever is on the spies brings you clues about who it is. He can also follow one man and tell you what that man feels." }];
  if (s.t === 2) return [
    { title: "The walls and the ships", text: `Carthage lands in ${s.landing - s.t} seasons. She'll attack your walls, your harbour or your army, and you won't know which, so all three have to be ready. You're short of men now: click the empty chair to raise a new one.` }];
  if (s.t === 3) return [{ title: "Marriage and the oath", text: "Two stronger ways to hold a man. Click any man to see them." }, { title: "Men who want something", text: "From now on a man may come and ask you for something. If he doesn't get it, he'll be back to demand it in front of the others. A man you refuse then, and don't hold, will turn on you." }];
  if (s.t === 4) return [{ title: "Getting rid of a man", text: "For a man you can't win back: a trial, his honours taken away, or the knife. You may also take his son as a hostage. Everybody else will be watching how you do it." }];
  if (s.t === 5) return [{ title: "Men with schemes of their own", text: "From now on, one of them may be working at something without telling you. You'll see signs of it here before you know who it is." }];
  return [];
}

// ---------- is he held? ----------
export interface Risk { k: "held" | "says" | "could" | "would" | "in"; lo: number; hi: number; chain: number; need: number; masked: boolean }
const RANGE: Record<string, [number, number]> = { "Hates you": [-5, -3], Bitter: [-2, -1], Unsure: [0, 1], Loyal: [2, 3], Devoted: [4, 5], "Too afraid to say": [-5, 1] };
/** Only from what you can see: how he seems, what ties him, and what you know he wants. Two or more holds him; a man who wants your chair takes more. */
export function risk(s: State, id: string, love = 0, chain = 0, might = 0): Risk {
  const m = s.men[id], r = G.reading(s, id), [a, b] = RANGE[r.label] ?? [-5, 5], c = G.chain(s, id) + chain, cl = (n: number) => Math.max(-5, Math.min(5, n + love));
  const big = Math.min(12, m.might + might), need = m.wantKnown && m.want === "power" && big >= 5 ? (big >= 8 ? 6 : 3) : 2, lo = cl(a), hi = cl(b);
  const k = s.plot?.known.includes(id) ? "in" : m.mood === "vengeful" || hi + c < need ? "would" : lo + c >= need ? "held" : r.label === "Says he's loyal" && 2 + love + c >= need ? "says" : "could";
  return { k, lo, hi, chain: c, need, masked: r.tone === "mask" };
}
export const RISK = { held: "Held", says: "Says he's loyal", could: "Could turn", would: "Ready to turn", in: "In the plot" } as const;
/** How he'd stand once an order was carried out, if it's one that ties him. */
export function after(s: State, d: Decree): Risk | null {
  const y = s.flags.sayings?.includes("goddesses"), hon = +(/\d+/.exec(G.decreeInfo(s, d).gives[0] ?? "")?.[0] ?? 2);
  const up = +(/Might \+(\d)/.exec(G.decreeInfo(s, d).gives.join(" "))?.[1] ?? 0), mod = (n: number) => (n > 1 && G.has(s, d.who, "modest") ? n - 1 : n);
  const by = { honour: [hon, s.men[d.who]?.owes >= 3 ? 0 : 1, mod(up)], bind: [3, 3, 1], oath: [y ? 0 : -1, y ? 3 : 2, 0], hostage: [-2, 2, 0] }[d.kind as string]; return by ? risk(s, d.who, by[0], by[1], by[2]) : null;
}
/** Those you hold least, worst first. */
export const loosest = (s: State) => { const o = { in: 0, would: 1, could: 2, says: 3, held: 4 }; return G.table(s).map((id) => ({ id, r: risk(s, id) })).sort((a, b) => o[a.r.k] - o[b.r.k] || a.r.lo + a.r.chain - b.r.lo - b.r.chain || s.men[b.id].might - s.men[a.id].might); };

// ---------- what a seat pays, and what it costs to move a man ----------
export function rule(post: string): string {
  return ({ door: "All his might is added to your guard.", spies: "One clue a season about a plot, or two if his Spying is 4 or 5.", treasury: "1 silver a season, and 1 more for every 2 points of Money he has. The people pay for it: −1.", bread: "The people rise by 1 a season, or by 2 if his Speech is 4 or 5.", army: "1 more army a season, or 2 if his War is 4 or 5.", ships: "1 more ships a season, or 2 if his Money is 4 or 5.", walls: "1 more walls a season, or 2 if his Speech is 4 or 5." } as Record<string, string>)[post];
}
/** What it does to him to be moved out of the seat he's in, as far as you know him. */
export const moveCost = (s: State, id: string, to: string | null) => { const m = s.men[id]; if (!m || !s.flags.start || !Object.values(s.flags.start).includes(id)) return 0; const n = m.tenure >= 3 ? 2 : to ? 0 : 1; return n && m.wantKnown && m.want === "respect" ? n + 1 : n; };

// ---------- what happens if you end the season now ----------
export const COUNTED = ["silver", "people", "dread", "walls", "ships", "army", "guard"] as const;
export type Counted = (typeof COUNTED)[number];
/** Adds up everything you've been told: the seats, the jobs, the dues, the pay. What men hide from you isn't in it. */
export function forecast(s: State, unpaid: { post: string; cost: number; have: number }[] = []): Record<Counted, { n: number; why: { label: string; n: number }[] }> {
  const out = Object.fromEntries(COUNTED.map((k) => [k, { n: 0, why: [] as { label: string; n: number }[] }])) as unknown as Record<Counted, { n: number; why: { label: string; n: number }[] }>;
  const add = (k: Counted, n: number, label: string) => { if (!n) return; out[k].n += n; const w = out[k].why.find((x) => x.label === label); if (w) w.n += n; else out[k].why.push({ label, n }); };
  const read = (xs: string[], label: string) => { for (const x of xs) { const m = /^(Silver|People|Dread|Walls|Ships|Army|Guard) ([+−])(\d+)$/.exec(x); if (m) add(m[1].toLowerCase() as Counted, (m[2] === "+" ? 1 : -1) * +m[3], label); } };
  let purse = s.silver - G.committed(s);
  for (const p of POSTS) {
    const id = s.posts[p.id]; if (!id || G.away(s, id) || shut(s, p.id)) continue;
    const gives = G.preview(s, id, `post:${p.id}`).gives.filter((x) => !/^Guard/.test(x)), silver = gives.map((x) => /^Silver ([+−])(\d+)$/.exec(x)).filter(Boolean).reduce((a, m) => a + (m![1] === "+" ? 1 : -1) * +m![2], 0);
    if (silver < 0 && purse < -silver) { unpaid.push({ post: p.id, cost: -silver, have: Math.max(0, purse) }); continue; } // no silver, no work
    purse += silver; read(gives, p.name);
  }
  for (const m of s.matters) {
    const sp = `matter:${m.uid}`, who = G.occupant(s, sp), label = G.jobTitle(s, m.uid);
    if (!who) { read(G.jobStakes(s, m.uid).lose, label); continue; }
    const pv = G.preview(s, who, sp); read(pv.gives, label); if (pv.result === "price") add("silver", -2, label);
  }
  for (const [id, sp] of Object.entries(s.plan)) { if (!/^(war|talk)/.test(sp)) continue; const pv = G.preview(s, id, sp); if (pv.result !== "close") read(pv.gives, sp.startsWith("war") ? "The march" : "The envoy"); }
  const up = (k: "ships" | "army") => Math.max(0, Math.min(20, s[k] + out[k].n)); // what you add this season eats this season
  for (const x of G.income({ ...s, ships: up("ships"), army: up("army") })) add("silver", x.n, x.label);
  const heard = new Set(G.table(s).map((id) => MEN[id].faction));
  if (!heard.has("citizens")) add("people", -1, "No citizen at your table"); if (!heard.has("rich")) add("silver", -1, "No rich man at your table"); if (!heard.has("guard")) add("army", -1, "No mercenary at your table");
  if (s.people + out.people.n >= 8) add("people", -1, "The loved are soon taken for granted");
  if (s.t % 4 === 3) add("dread", -1, "Winter, and fear fades");
  return out;
}

/** How they took the season, worst first: only what they'd say to your face, the way the panel remembers it. */
export function took(s: State, t: number): { id: string; n: number; why: string }[] {
  return G.table(s).map((id) => { const xs = s.men[id].log.filter((x) => x.t === t && x.love && x.why !== "gratitude fades"), n = xs.reduce((a, x) => a + x.love, 0), top = [...xs].sort((a, b) => (n < 0 ? a.love - b.love : b.love - a.love))[0]; return { id, n, why: top?.why ?? "" }; }).filter((x) => x.n).sort((a, b) => a.n - b.n);
}
