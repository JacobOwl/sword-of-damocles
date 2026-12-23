// What a historian would write of the reign: only what the player did, plainly, the worst and the best of it.
import * as G from "./engine.ts";
import * as W from "./works.ts";
import * as N from "./enemy.ts";
import { TOWNS } from "./data.ts";
import type { State } from "./types.ts";

const num = (n: number) => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? `${n}`;
const cap = (x: string) => x.replace(/^./, (c) => c.toUpperCase());
const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1");
const DIRTY: Record<string, string> = {
  stairs: "He knew who had loosened the stone on the stairs, and he told nobody.", corn: "In a hungry year he had corn, and he kept the doors shut until the price rose.",
  letter: "He put four men to death on a letter that he knew was forged.", spring: "He had the spring at Dascon poisoned. Eleven children drank from it.", boy: "He took his enemy's son off the road from school, and kept him in his house.",
};
export function obituary(s: State): string[] {
  const out: string[] = [], men = Object.values(s.men), ids = Object.keys(s.men);
  const years = Math.max(1, Math.round(s.t / 4)), mine = Object.values(s.towns).filter((t) => t.holder === "you" && t.id !== "syracuse"), allies = Object.values(s.towns).filter((t) => t.holder === "ally"), sacked = mine.filter((t) => t.fate === "sacked").map((t) => TOWNS[t.id].name);
  out.push(`He had been a clerk. He ruled Syracuse for ${num(years)} year${years > 1 ? "s" : ""}${mine.length ? `, and he held ${num(mine.length)} other town${mine.length > 1 ? "s" : ""}` : (s.flags.held?.length ? `, and he took ${list(s.flags.held.map((t: string) => TOWNS[t].name))} and lost ${s.flags.held.length > 1 ? "them" : "it"} again` : ", and never held another town")}${allies.length ? `. ${list(allies.map((t) => TOWNS[t.id].name)).replace(/^./, (c) => c.toUpperCase())} called him a friend` : ""}.`);
  const killed = ids.filter((id) => s.men[id].trueDeath), inn = killed.filter((id) => s.men[id].trueDeath === "innocent");
  if (killed.length) out.push(`He put ${list(killed.map(G.name))} to death. ${!inn.length ? (killed.length > 2 ? "They had all been plotting." : killed.length > 1 ? "Both of them had been plotting." : "The man had been plotting.") : inn.length === killed.length ? (inn.length > 2 ? "None of them had done anything." : inn.length > 1 ? "Neither of them had done anything." : "The man had done nothing.") : `${list(inn.map(G.short))} had done nothing.`}`);
  if (s.flags.example) out.push(`The house of ${G.short(s.flags.example)} was pulled down with everyone in it, and he had salt sown where it stood.`);
  if (!killed.length && s.t >= 6) out.push("He never put to death any man who sat at his table.");
  const dirty = Object.keys(DIRTY).find((k) => s.flags[`s_${k}`] !== undefined); if (dirty) out.push(DIRTY[dirty]);
  if (sacked.length) out.push(`The people of ${list(sacked)} were sold.`);
  const w = W.work(s); if (w && w.paid >= W.STAGES) out.push(`He built ${W.workDef(w.id).name.toLowerCase()}, and ${w.done === "yours" ? "had his own name cut on it" : w.done === "his" ? `let ${G.short(w.who)} put his name on it` : "put the people's name on it"}.`);
  else if (w) out.push(`He began ${W.workDef(w.id).name.toLowerCase()} and didn't live to finish it.`.replace("didn't live to finish", s.over?.won ? "never finished" : "didn't live to finish").replace(/ it\.$/, /ships|porches/i.test(W.workDef(w.id).name) ? " them." : " it."));
  const sons = men.filter((m) => m.hostage && m.status === "table").length; if (sons) out.push(`${cap(num(sons))} of his friends had ${sons > 1 ? "sons" : "a son"} living under guard in his house.`);
  const e = N.enemy(s); if (e && ["dead", "seated", "peace"].includes(e.status)) out.push(e.status === "dead" ? (s.flags.enemyKilled ? `He had ${e.name} put to death in the market.` : `He outlived ${e.name}.`) : e.status === "peace" ? `He made peace with ${e.name}, who had sworn to kill him.` : `He gave ${e.name}, who had sworn to kill him, a chair at his table.`);
  if (s.people >= 8) out.push("The people wept for him, and were surprised at themselves."); else if (s.people <= 2) out.push("The people had stopped saying his name.");
  return out;
}
