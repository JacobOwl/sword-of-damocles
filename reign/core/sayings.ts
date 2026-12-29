// Sayings you live by. Each year somebody at your table says something, and you may keep it: a rule changes for the rest of the reign, for good and ill.
// After Disco Elysium's thoughts, and the beliefs of the older version of this game.
import sayJ from "../data/sayings.json" with { type: "json" };
import type { Scene, State, Step } from "./types.ts";
import * as G from "./engine.ts";
export interface Saying { id: string; name: string; quote: string; source: string; who: string; gain: string; cost: string; likes: string }
export const SAYINGS = sayJ.sayings as Saying[];
export const holds = (s: State, id: string) => !!s.flags.sayings?.includes(id);
export const held = (s: State) => ((s.flags.sayings ?? []) as string[]).map((id) => SAYINGS.find((x) => x.id === id)!);

/** What the dinner scene says, by how many sayings you hold already and how many were heard tonight. */
const said = (kept: number, n: number) => {
  const things = n === 2 ? "Two things" : "Three things";
  return [
    `${things} were said tonight that you haven't been able to put out of your mind. You could live by one of them. Whichever you keep, you keep for good.`,
    `There were learned men at dinner again, and they argued until the lamps were refilled. ${things} that were said have stayed with you. You could live by one of them, and if you do, it's for good.`,
    `The guests have gone home, and the slaves are clearing the couches. ${things} that were said are still with you. You could take one of them for your own, for the rest of your life.`,
  ][Math.min(2, kept)];
};
export function offer(s: State) {
  if (s.t % 4 !== 2 || s.landed || held(s).length >= 3) return;
  const fit: Record<string, boolean> = { harsh: s.dread >= 4 || !!s.flags.harsh, people: s.people >= 6, rich: s.silver >= 10, plot: !!s.plot || s.t > 5, war: s.army >= 7, loved: G.table(s).filter((x) => s.men[x].love >= 3).length >= 2, any: true };
  const seen: string[] = (s.flags.said ??= []), left = SAYINGS.filter((x) => !seen.includes(x.id) && !holds(s, x.id)).map((x) => [G.rnd(s) + (x.likes !== "any" && fit[x.likes] ? 0.6 : 0), x] as [number, Saying]).sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 3);
  if (left.length < 2) return; seen.push(...left.map((x) => x.id)); s.flags.sayOffer = left.map((x) => x.id);
  s.scenes.push({ kind: "saying", art: "feast", history: true, source: left.map((x) => x.source).join("; "), title: ["What was said at dinner", "Another year, another philosopher", "Late, after the guests have gone"][Math.min(2, held(s).length)], text: said(held(s).length, left.length), options: [...left.map((x) => ({ label: `“${x.quote}”`, tag: x.name, fx: [], after: `${x.who}. You had it cut over the door of your own room, where nobody else would read it.`, hint: x.gain, cost2: x.cost } as any)), { label: "Send for more wine, and forget all three", fx: [], after: "In the morning you couldn't have said who sat where." }] });
}
export function keep(s: State, sc: Scene, i: number) {
  const id = s.flags.sayOffer?.[i]; if (!id) return; (s.flags.sayings ??= []).push(id); const x = SAYINGS.find((y) => y.id === id)!;
  G.story(s, `You took a saying to live by: “${x.name}”.`, true); void sc;
}
/** What the sayings do at the end of a season. */
export function season(s: State, add: (x: Step) => void) {
  const note = (title: string, text: string, delta: string[], good = false) => add({ kind: "saying", title, text, delta, good }), ppl = (n: number) => { s.people = Math.max(0, Math.min(10, s.people + n)); }, t = G.table(s), winter = s.t % 4 === 3;
  if (holds(s, "equality") && s.dread >= 3) { ppl(-1); note("Equality", G.inTurn(s, "eqtalk", ["They've heard you praise it, and they've seen your prisons.", "Somebody asked your herald what the word meant. He was asking politely.", "In the market they call the public scales Dionysius, because they're equal too."]), ["People −1"]); }
  if (holds(s, "menOfSense")) { const w = [...t].sort((a, b) => s.men[b].might - s.men[a].might || a.localeCompare(b))[0]; if (w) G.see(s, w); }
  if (holds(s, "oneBest") && winter) t.filter((x) => s.men[x].might >= 6).forEach((x) => G.feel(s, x, -1, "you say one man should rule"));
  if (holds(s, "greatestState") && !s.landed && !s.flags.marching) s.guard = Math.max(1, s.guard - 1);
  if (holds(s, "archytas") && G.jobOf(s, "you") === null) s.flags.idleArmy = (s.flags.idleArmy ?? 0) + 1;
  if (holds(s, "archytas") && winter && (s.flags.idleArmy ?? 0) >= 3) { s.army = Math.max(0, s.army - 1); s.flags.idleArmy = 0; note("The philosopher general stayed at home", "The soldiers have noticed that you read more than you ride.", ["Army −1"]); } else if (winter) s.flags.idleArmy = 0;
  if (holds(s, "purge")) t.forEach((x) => { if (s.men[x].love > 3) s.men[x].love = 3; });
  if (holds(s, "knowThyself") && winter && s.flags.harsh) { ppl(-1); note("Know thyself", "You went through the year's names. The clerk read them out, and you made him read them again.", ["People −1"]); }
}
