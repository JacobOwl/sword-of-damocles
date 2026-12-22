// One great work a reign: three payments, a man in charge who grows by it, and at the end a question of whose name goes on it.
import * as G from "./engine.ts";
import { shut } from "./clear.ts";
import worksJ from "../data/works.json" with { type: "json" };
import type { State } from "./types.ts";

export const PRICE = 4, STAGES = 3;
export interface Work { id: string; who: string; paid: number; last: number; done?: "yours" | "his" | "theirs" }
type Def = (typeof worksJ.works)[number];
export const workDef = (id: string) => worksJ.works.find((w) => w.id === id) as Def;
export const work = (s: State): Work | null => s.flags.work ?? null;
export const built = (s: State, id: string) => { const w = work(s); return !!w && w.id === id && w.paid >= STAGES; };
const free = (s: State) => s.phase === "plan" && !s.trial;
export const canStart = (s: State) => !shut(s, "work") && free(s) && !work(s) && s.t >= 2 && !s.landed;
export const canPay = (s: State) => { const w = work(s); return !!w && free(s) && w.paid < STAGES && w.last < s.t; };
export const afford = (s: State) => s.silver - G.committed(s) >= PRICE;

const show = (s: State, sc: any) => { s.scenes = [sc]; s.flags.midplan = true; s.phase = "scene"; };
export function start(s: State) {
  if (!canStart(s) || !afford(s)) return; s.inputs.push({ k: "workStart" });
  show(s, { kind: "work", art: "walls-2", history: true, source: worksJ.works.map((w) => w.source).join("; "), title: "What will they remember you for?",
    text: "You can build one great thing in a reign. It costs 4 silver a season for three seasons, and one of your men will have charge of it.",
    options: [...worksJ.works.map((w) => ({ label: w.label, fx: [["workOf", w.id]], after: w.text, hint: w.does })), { label: "Not yet", fx: [], after: "The plans went back in the chest." }] });
}
function foreman(s: State): any {
  const w = work(s)!, d = workDef(w.id);
  return { kind: "work", art: d.art, title: "Who has charge of it?", text: `${d.name} will need a man over it. Hundreds of people will take their wages from his hand and call him sir. He gains 1 might each time you pay.${w.id === "island" ? " He'll also know every door." : ""}`,
    options: G.table(s).map((id) => ({ label: G.name(id), fx: [["workWho", id]], after: `${G.name(id)} was on the site before it was light.`, hint: `${G.short(id)}: heart +1` })) };
}
export function pay(s: State) {
  const w = work(s); if (!w || !canPay(s) || !afford(s)) return; s.inputs.push({ k: "workPay" });
  if (s.men[w.who]?.status !== "table") { w.who = ""; return show(s, foreman(s)); }
  stage(s);
}
function stage(s: State) {
  const w = work(s)!; s.silver -= PRICE; w.paid++; w.last = s.t; G.grow(s, w.who, 1);
  if (w.paid < STAGES) return;
  const d = workDef(w.id), n = G.short(w.who);
  show(s, { kind: "work", who: w.who, art: d.art, history: true, source: d.source, title: `${d.name}: finished`, text: `${d.done}\n\nThere's a stone over the door with nothing on it yet. The mason wants to know whose name to cut.`, options: [
    { label: "\"Mine\"", fx: [["workName", "yours"], ["dread", 1], ["love", w.who, -3]], after: `The mason cut DIONYSIUS, in letters a foot high. ${n} had spent three seasons on it. He stood and watched until the last letter was done.`, deed: "he built it for you and you cut your own name on it" },
    { label: `"${G.name(w.who)}'s"`, fx: [["workName", "his"], ["love", w.who, 3], ["might", w.who, 3], ["owe", w.who, 1]], after: `He brought his mother to see it. She couldn't read, so he took her hand and put it on the letters.` },
    { label: "\"The Syracusans'\"", fx: [["workName", "theirs"], ["people", 2], ["love", w.who, -1]], after: "People went and touched the stone. An old man asked who had paid for it, and was told that he had.", deed: "he gave a year to it and you put the city's name on the stone" },
  ] });
}
export function workFx(s: State, k: string, a: string): boolean {
  if (k === "workOf") { s.flags.work = { id: a, who: "", paid: 0, last: -1 } as Work; s.scenes.splice(1, 0, foreman(s)); return true; }
  if (k === "workWho") { const w = work(s)!; w.who = a; G.feel(s, a, 1, "you gave him the great work"); G.story(s, `You began ${workDef(w.id).name.toLowerCase()} and put ${G.name(a)} in charge.`); const keep = s.scenes; stage(s); if (s.scenes !== keep) { const add = s.scenes[0]; s.scenes = [keep[0], add]; } return true; }
  if (k === "workName") { const w = work(s)!, d = workDef(w.id); w.done = a as Work["done"]; if (w.id === "stoas") s.people = Math.min(10, s.people + 2); G.story(s, `${d.name} was finished. ${a === "yours" ? "Your name is" : a === "his" ? `${G.name(w.who)}'s name is` : "The people's name is"} on it.`, true); return true; }
  return false;
}
/** The builder of the island wall knows its doors, if he's one of them. */
export const knowsDoors = (s: State, names: string[]) => built(s, "island") && names.includes(work(s)!.who);
