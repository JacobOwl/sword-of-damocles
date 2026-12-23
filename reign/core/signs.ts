// Signs from the gods. Something strange happens, three of your men each tell you what it means, and you announce one of the readings.
// A man's nature decides what he sees in it. A man in a plot may tell you to go out without your guard, and once in a while an honest man says the same.
// Also the woman with the broom, who is seen once a reign, when a plot is strong enough. The words are in ../data/signs.json.
import D from "../data/signs.json" with { type: "json" };
import { MEN, TRAITS } from "./data.ts";
import * as G from "./engine.ts";
import { shut } from "./clear.ts";
import { holds } from "./sayings.ts";
import type { Fx, Scene, State } from "./types.ts";

export type Voice = "pious" | "schemer" | "soldier" | "timid" | "plain";
type Said = Voice | "trap";
interface Book { last: number; seen: string[]; said?: { who: string; as: Said }[]; broom?: number }
const book = (s: State): Book => (s.flags.signs ??= { last: 0, seen: [] });
const own = (s: State, k: number) => ({ rng: s.seed * 31 + s.t * 1237 + k }); // a stream of its own, so that a sign doesn't change anybody else's luck
const fill = (x: string, who: string) => x.replace(/\{S\}/g, G.short(who));

/** What a man is when he looks at the sky. The first that fits. */
export function voice(s: State, id: string): Voice {
  const h = (...ts: string[]) => ts.some((t) => G.has(s, id, t));
  return h("pious") ? "pious" : h("schemer", "gossip") ? "schemer" : h("coward") ? "timid" : h("brave", "cruel") || MEN[id].faction === "guard" ? "soldier" : s.men[id].want === "safety" && s.men[id].wantKnown ? "timid" : "plain";
}
/** His name, and the part of his nature that's speaking, if it has a name. */
const signed = (s: State, id: string) => { const t = s.men[id].traits.find((x) => ({ pious: ["pious"], schemer: ["schemer", "gossip"], timid: ["coward"], soldier: ["brave", "cruel"], plain: [] as string[] })[voice(s, id)].includes(x)); return t ? `${G.short(id)}, ${TRAITS[t].name.toLowerCase()}` : G.short(id); };
/** Three who don't agree, if the table has them. */
function speakers(s: State, r: { rng: number }): { who: string; as: Said }[] {
  const all = G.table(s).filter((x) => !s.plot?.known.includes(x)).map((x) => [G.rnd(r), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]), out: { who: string; as: Said }[] = [];
  // while there's a plot, a man may tell you to leave your guard at home: most often one who's in it
  if (s.plot) {
    const bad = all.find((x) => s.plot!.members.includes(x)), good = all.find((x) => !s.plot!.members.includes(x)), k = G.rnd(r), w = bad && k < 0.6 ? bad : k > 0.7 ? good : undefined;
    if (w) out.push({ who: w, as: "trap" });
  }
  for (const x of all) if (out.length < 3 && !out.some((o) => o.who === x || o.as === voice(s, x))) out.push({ who: x, as: voice(s, x) });
  return out.map((o) => [G.rnd(r), o] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
const worst = (s: State, pious: string[], rival?: string): Fx[] => (pious.length ? pious.map((x) => ["loveId", x, -1] as Fx) : rival ? [["loveId", rival, -1]] : []);

/** About once a year. Only on a day when nothing else is waiting, and it takes the place of whoever would have come to see you. */
export function open(s: State): Scene | null {
  if (shut(s, "signs") || s.t < 2 || s.landed) return null;
  const b = book(s), r = own(s, 1), gap = s.t - b.last;
  if (gap < 3 || (gap < 5 && G.rnd(r) > 0.75)) return null;
  const left = D.signs.filter((x) => !b.seen.includes(x.id)); if (!left.length) return null;
  const said = speakers(s, r); if (said.length < 2) return null;
  const d = left[Math.floor(G.rnd(r) * left.length)]; b.last = s.t; b.seen.push(d.id); b.said = said;
  const devout = G.table(s).filter((x) => voice(s, x) === "pious"), mine = (Object.keys(D.yours) as (keyof typeof D.yours)[]).find((k) => holds(s, k) && (k !== "menOfSense" || said.length === 3));
  const options: Scene["options"] = said.map(({ who, as }) => {
    const [label, after] = d.say[as] as [string, string], cold = as === "schemer" || as === "plain" ? devout.filter((x) => x !== who) : [], rival = said.find((x) => x.who !== who && G.isRival(s, x.who, who))?.who;
    const fx: Fx[] = [...(D.fx[as] as Fx[]), ["loveId", who, 1], ["might", who, 1], ...worst(s, cold, rival)];
    return { label, fx, tag: signed(s, who), cost: as === "pious" ? 2 : undefined, after: fill(after, who), deed: cold.length ? D.deeds.pious : rival ? fill(D.deeds.rival, who) : undefined };
  });
  const o = mine ? D.yours[mine] : D.nothing;
  options.push({ label: o.label, fx: [...(o.fx as Fx[]), ...(mine === "goddesses" ? devout.map((x) => ["loveId", x, 1] as Fx) : [])], after: o.after });
  return { kind: "sign", id: `sign:${d.id}`, who: said[0].who, A: said[0].who, B: said[1].who, X: said[2]?.who, art: d.art, title: d.title, source: d.source, history: d.kind === "history", options, text: `${d.text}\n\n${said.length === 3 ? "Three" : "Two"} of your men say that they know what it means.` };
}
/** At most once a reign, when the plot against you is as strong as your guard. She doesn't always come. */
export function broom(s: State): Scene | null {
  const b = book(s), p = s.plot; if (b.broom !== undefined || !p || s.t - p.born < 1 || G.table(s).length < 2 || p.members.every((x) => p.known.includes(x)) || G.plotAll(s) < G.guardNow(s) || G.rnd(own(s, 2)) > 0.35) return null;
  b.broom = s.t; const d = D.broom;
  return { kind: "sign", id: "sign:broom", art: d.art, title: d.title, text: d.text, source: d.source, history: true, options: [
    { label: d.stay.label, fx: d.stay.fx as Fx[], after: d.stay.after }, { label: d.tell.label, fx: [], hint: d.tell.hint, after: d.tell.after }, { label: d.hush.label, fx: [], hint: d.hush.hint, after: d.hush.after },
  ] };
}
export function answer(s: State, sc: Scene, i: number) {
  const k = sc.id!.split(":")[1];
  if (k === "broom") {
    G.story(s, "You saw a tall woman sweeping your porch at dusk, and then she wasn't there.", true);
    if (i !== 1) return;
    const d = D.broom.ask; // straight on to the faces, with nothing to read in between
    s.scenes[0] = { kind: "sign", id: "sign:ask", art: "broom", title: d.title, text: d.text, options: G.table(s).filter((x) => !s.plot?.known.includes(x)).map((x) => ({ label: G.short(x), fx: [["reveal", x]] as Fx[], tag: x, after: fill(D.broom.answers[voice(s, x)], x) })) };
    return;
  }
  if (k === "ask") { sc.who = sc.options[i].tag; return; }
  const d = D.signs.find((x) => x.id === k)!, who = book(s).said?.[i]?.who;
  G.story(s, `${d.story} ${who ? `You announced what ${G.name(who)} said it meant.` : (sc.options[i].after ?? "").split(". ")[0].replace(/\.?$/, ".")}`);
}
