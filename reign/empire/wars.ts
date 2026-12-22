// The empire's wars, fought in the first act's battle system. The far towns are added to its tables where nothing in the first act will list them.
import * as G from "../core/engine.ts";
import { TOWNS, YOU } from "../core/data.ts";
import { fightScene, isFight } from "../core/battle.ts";
import battlesJ from "../data/battles.json" with { type: "json" };
import fatesJ from "../data/fates.json" with { type: "json" };
import warsJ from "./data/wars.json" with { type: "json" };
import { PLACES } from "./places.ts";
import { befriend, carthForce, clamp, emp, fill, fxText, apply, leader, preview, step, tell } from "./core.ts";
import type { EScene } from "./types.ts";
import type { State } from "../core/types.ts";

const D = battlesJ as any, WARS = warsJ as any;
const hide = (o: any, k: string, value: any) => { if (!(k in o)) Object.defineProperty(o, k, { value, enumerable: false, configurable: true }); };
for (const p of Object.values(PLACES)) { hide(TOWNS, p.id, { id: p.id, name: p.name, x: p.x, y: p.y, holder: "free" }); hide(fatesJ, p.id, { text: "", source: "", history: false, after: ["", "", "", ""] }); }
for (const o of WARS.open) if (o.in === "town" && !D.open.some((x: any) => x.id === o.id)) D.open.push(o);
const FIELD = WARS.open.filter((o: any) => o.in === "camp");

/** Every general from Carthage in this act is Magon or Hanno. */
export const setFoe = (s: State) => { s.cycle = leader(emp(s)).id === "hanno" ? 2 : 1; };
export const isClose = (t: string, margin: number) => (t === "carthage" ? margin >= -4 && margin <= 3 : isFight("town", margin));

export function march(s: State, id: string, t: string) {
  const e = emp(s), pv = preview(s, id, `war:${t}`), margin = pv.total! - pv.need!, big = t === "carthage", at = big ? `by ${G.foe(s)}` : `at ${PLACES[t].name}`;
  if (pv.result === "fail") {
    s.army = Math.max(0, s.army - 3); if (id !== YOU) { G.feel(s, id, -1, "you sent him to lose"); G.grow(s, id, -1); }
    step(s, { kind: "war", who: id, art: "arms", title: `Beaten ${at}`, text: `${id === YOU ? "You had" : `${G.short(id)} had`} too few men, and ${id === YOU ? "you" : "he"} could see it from the first hill.`, delta: ["Army −3"], good: false }); tell(s, `${G.short(id)} ${id === YOU ? "were" : "was"} beaten ${at}.`, true); return;
  }
  if (pv.result === "sure") { took(s, id, t, big ? 2 : 1, true); return; }
  if (big) { // an open field: only the empire's own ground, and his real strength
    const all = D.open, used: string[] = (s.flags.bopen ??= []), fresh = FIELD.filter((x: any) => !used.includes(x.id)); D.open = fresh.length ? fresh.slice(0, 1) : FIELD; s.storm = carthForce(s);
    try { s.scenes.push(fightScene(s, { kind: "camp", who: id, margin })); } finally { D.open = all; }
  } else { s.towns[t] = { id: t, holder: "free" }; if (e.places[t].holder === "rebel") (s.flags.bopen ??= []).push(`e_${t}`); s.scenes.push(fightScene(s, { kind: "town", who: id, margin, town: t })); }
  s.flags.eWar = { t, id }; s.phase = "scene";
}
/** A battle in the core's queue has just been answered. If it's over, the empire takes it from there. */
export function afterFight(s: State) {
  const sc = s.scenes[0]; if (sc?.kind !== "fight" || !s.flags.eWar) return;
  if (sc.fight.kind === "camp" && sc.fight.won !== null && !sc.fight.done) { const f = sc.fight, l = f.beats[f.beats.length - 1]; f.done = true; f.moment = null; sc.options = []; const own = (["campWon", "campLost"] as const).reduce((x, k) => D.after[k].reduce((y: string, said: string, i: number) => y.replace(said, WARS[k === "campWon" ? "fieldWon" : "fieldLost"][i]), x), l.text); // this field has no ships or tents in it
    sc.result = `${own} ${f.hitText}`.trim(); sc.resultFx = l.chips; }
  if (!sc.fight.done) return;
  const { t } = s.flags.eWar, b = sc.fight, lead = b.lead ?? YOU; delete s.flags.eWar; s.over = null; delete s.flags.master;
  s.scenes = s.scenes.filter((x) => x === sc || x.kind !== "fate"); const e = emp(s), mine = s.steps.splice(0); if (!b.won) e.steps.push(...mine);
  if (t !== "carthage" && !(t in { acragas: 1, messana: 1 })) delete s.towns[t];
  if (b.won) took(s, lead, t, 0, t === "carthage");
  else if (t === "carthage") tell(s, `${G.short(lead)} ${lead === YOU ? "were" : "was"} beaten by ${G.foe(s)}.`, true);
  if (!b.won && t === "carthage" && b.fled) e.carth.force = Math.min(6, e.carth.force + 1);
}
/** `plain`: no battle was shown, so the general's reward is given here instead of by the herald. */
export function took(s: State, id: string, t: string, loss: number, plain: boolean) {
  const e = emp(s), alive = id === YOU || s.men[id].status === "table", n = G.short(id), where = t === "carthage" ? "Carthage" : PLACES[t].name; s.army = Math.max(0, s.army - loss);
  if (plain) {
    if (id === YOU) s.guard = clamp(s.guard + 1, 1, 15); else { G.grow(s, id, 2); G.feel(s, id, s.men[id].want === "glory" ? 2 : 1, t === "carthage" ? "he beat Carthage" : `he took ${where}`); if (s.men[id].titles.length < 4) s.men[id].titles.push(t === "carthage" ? "Beat Carthage in the field" : `Taker of ${where}`); }
    G.table(s).filter((x) => x !== id && s.men[x].want === "glory").forEach((x) => G.feel(s, x, -1, `${id === YOU ? "you" : n} took ${where}, not him`));
  }
  if (t === "carthage") {
    const old = leader(e); e.carth.here = false; e.carth.wars++; e.carth.lost = 0; e.carth.force = 0; e.carth.weights[old.id] = Math.max(1, e.carth.weights[old.id] - 1); e.carth.next = e.turn + 4 + (leader(e).id === "suniatus" ? 1 : 0);
    tell(s, `${id === YOU ? "You" : n} beat Carthage in the west.`, true); step(s, { kind: "war", who: id, art: "arms", title: "Carthage is beaten", text: "What was left of them went back along the coast road, and the farmers threw stones at them.", delta: loss ? [`Army −${loss}`] : [], good: true });
    const can = e.places.lilybaeum.holder === "carthage";
    e.scenes.push({ kind: "fate", id: "carthage", art: "camp", title: WARS.peace[Math.min(2, e.carth.wars - 1)].title, source: "Diodorus 15.15.4 and 15.74.3: he broke off his wars with them, some said, because of the oracle", history: true, who: [], roles: { A: id }, text: `${WARS.peace[Math.min(2, e.carth.wars - 1)].text}${e.oracle && e.carth.wars === 1 ? "\n\nSomebody behind you has begun to talk about the oracle, and been told to be quiet." : ""}`, options: [
      { label: "\"Every town you have in Sicily\"", fx: [["dread", 1]], go: "finish", blocked: !can ? "You hold them already" : s.army < 9 ? "Needs an army of 9" : undefined, hint: "Lilybaeum is yours. Army −4. They'll be back in six years" },
      { label: "\"What the war cost me\"", fx: [["silver", 8]], go: "silver" },
      { label: "\"Nothing. Go home\"", fx: [["name", 2], ["next", 2]], go: "peace", hint: "They'll wait four years longer" }] }); return;
  }
  const p = e.places[t], king = p.holder === "rebel" ? p.king : undefined, ships = t === "rhegium" && !king && !e.used.rhegiumShips; p.holder = "you"; p.since = e.turn; p.drift = 0; p.bare = -1; p.weak = 0; p.king = undefined;
  if (ships) { s.ships = clamp(s.ships + 4, 0, 20); e.used.rhegiumShips = e.turn + 1; }
  step(s, { kind: "war", who: id, art: "gate", title: `${where} is yours`, text: plain ? (king ? undefined : WARS.gaveUpAt[t]) ?? WARS.gaveUp[(e.used.gaveUp = (e.used.gaveUp ?? -1) + 1) % WARS.gaveUp.length] : "The army went in at the gate before dark.", delta: [...(loss ? [`Army −${loss}`] : []), ...(ships ? ["Ships +4"] : [])], good: true }); if (plain) tell(s, `${id === YOU ? "You" : n} took ${where}.`, true);
  if (king) { const k = G.short(king); e.scenes.push({ kind: "prisoner", art: "dagger", title: `${k}, in your tent`, who: [king], roles: { A: king }, text: `They've brought you ${k}. He still had the crown on when they found him. He takes it off, and looks for somewhere to put it.`, options: [
    { label: "\"Kill him\"", fx: [["execute", king], ["name", -1]], after: "You kept the crown. It was too small for you." },
    { label: "\"Sit down. You look tired\"", fx: [], go: "pardon", blocked: G.table(s).length >= 7 ? "Your table's full" : undefined, after: "He sat down. You poured the wine for him yourself, and after a while he was able to drink it.", hint: `${k} is at your table again: heart 2, might 2, and he owes you 2 debts. Good name +1. Your other governors will hear what it cost him` }] }); }
  const f = WARS.fates[king ? "default" : t] ?? WARS.fates.default, d = PLACES[t], gov = alive && id !== YOU;
  const nth = (e.used.taken = (e.used.taken ?? -1) + 1), said = (k: "hold" | "empty" | "free"): string => ((!king && WARS.afterAt[t]?.[k]) || WARS.after[k][nth % WARS.after[k].length]).replaceAll("{A}", n).replaceAll("{T}", where);
  e.scenes.push({ kind: "fate", place: t, art: "gate", title: fill(f.title, { T: t }), text: f.text, source: f.source, history: !!f.source, who: [], roles: { A: id }, options: [
    { label: gov ? `Garrison it, under ${n}` : "Garrison it", fx: t === "tauromenium" ? [["army", 1]] : [], go: "hold", hint: `Pays ${d.silver} silver, while a man of yours sits there. ${d.gift}`, after: gov ? said("hold") : "The keys are on your table. You'll have to give them to somebody." },
    { label: "Move them all to Syracuse, and pull it down", fx: [["silver", 5], ["people", 1], ["dread", 1], ["name", -2]], go: "empty", hint: "The town is gone for good, and needs no governor. Its people stand or fall with Syracuse, and when you're dead they'll be the first in the street", after: said("empty") },
    { label: "Let them go free, with no garrison and no ransom", fx: [["name", 2], ["dread", -1]], go: "free", hint: `Pays nothing by itself: two free towns bring in 1 silver of trade. It will listen to ${gov ? `${n}, not to you: ${n}'s might +1, and if you lose him you lose the town` : "you, and nobody else: it may not outlive you"}`, after: said("free") }] });
}
export function fateChoice(s: State, sc: EScene, i: number) {
  const e = emp(s), o = sc.options[i]; apply(s, o.fx, sc.roles); sc.resultFx = fxText(s, o.fx);
  if (sc.id === "carthage") {
    if (o.go === "finish") { const p = e.places.lilybaeum; p.holder = "you"; p.since = e.turn; p.bare = -1; p.drift = 0; s.army = Math.max(0, s.army - 4); e.carth.next = e.turn + 3; sc.resultFx.unshift("Lilybaeum is yours", "Army −4"); sc.result = "It took until the autumn. You stood on the last rock in Sicily and looked at the sea. Somebody asked you what was next."; tell(s, "All Sicily was yours, from end to end.", true); }
    else { sc.result = o.go === "silver" ? WARS.peace[Math.min(2, Math.max(0, e.carth.wars - 1))].silver : "He bowed. In Carthage they argued for a year about what you'd meant by it."; tell(s, o.go === "silver" ? "You sold Carthage its peace." : "You let Carthage go home."); } return;
  }
  const p = e.places[sc.place!], id = sc.roles.A, n = PLACES[p.id].name; sc.result = o.after ?? "";
  if (o.go === "hold") { if (id !== YOU && s.men[id].status === "table" && !G.postOf(s, id)) { s.plan[id] = `gov:${p.id}`; s.flags[`left_${id}`] = G.reading(s, id).label; } else if (id !== YOU && s.men[id].status === "table") { s.posts[G.postOf(s, id)!] = null; s.plan[id] = `gov:${p.id}`; } tell(s, `You garrisoned ${n}.`); }
  if (o.go === "empty") { p.holder = "empty"; tell(s, `You pulled down ${n} and moved its people to Syracuse.`, true); }
  if (o.go === "free") { const told = e.used.freed !== undefined; e.used.freed = e.turn; befriend(s, p.id, id && (id === YOU || s.men[id]?.status === "table") ? id : YOU); tell(s, `You let ${n} go free. ${!told ? " Some people said it was the finest thing you ever did." : ""}`, true); }
}
