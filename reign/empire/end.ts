// What outlives you. When you die the fear goes, and the debts, and the hostages go home. What's left is what a man feels, what he swore, and whom he married.
import * as G from "../core/engine.ts";
import { MEN, YOU } from "../core/data.ts";
import type { Fx, State } from "../core/types.ts";
import { PLACES } from "./places.ts";
import { age, bc, emp, friendNeed, friends, govOf, held, placeOf as govAt, reading, tell, type Part } from "./core.ts";
import courtJ from "./data/court.json" with { type: "json" };
import type { EEnd, EScene, Row } from "./types.ts";

const COURT = courtJ as any;
/** Syracuse and this many other towns have to stand for a reign to have been worth it. */
export const NEED = 4;
export interface Heir { id: string; label: string; pull: number; why: string }
export function heirs(s: State): Heir[] {
  const a = emp(s).boy.able, out: Heir[] = [{ id: "boy", label: "Your son", pull: a >= 5 ? 2 : a >= 3 ? 1 : a >= 1 ? 0 : -1, why: a >= 5 ? "He's able, and they know it" : a >= 3 ? "He's been taught, and he'll do" : a >= 1 ? "He's willing" : "He makes very good furniture" }];
  for (const id of G.table(s).filter((x) => s.men[x].might >= 5).sort((x, y) => s.men[y].might - s.men[x].might).slice(0, 2)) out.push({ id, label: G.short(id), pull: s.men[id].might >= 9 ? 2 : 1, why: `Might ${s.men[id].might}. His rivals won't serve him, and neither will men who want your chair` });
  return out;
}
/** What would still tie a man to the city with you dead: his heart, his oath, his marriage, and what he thinks of the heir. */
function manParts(s: State, id: string, heir: string, truth: boolean): Part[] {
  const pull = heirs(s).find((x) => x.id === heir)?.pull ?? 0, heirMan = MEN[heir] ? heir : null, m = s.men[id], home = !govAt(s, id), was = ({ Devoted: 4, Loyal: 2, Unsure: 0, Bitter: -1, "Hates you": -4 } as Record<string, number>);
  const seen = truth || reading(s, id).sure, guess = was[(home ? reading(s, id).label : String(s.flags[`left_${id}`])).replace(/"/g, "")] ?? 0;
  const parts: Part[] = [{ label: seen ? `His heart: ${G.band(m.love).toLowerCase()}` : (home ? "His heart, as far as you can see it" : "His heart, if he's as he was when he left"), n: seen ? m.love : guess }];
    if (m.oath) parts.push({ label: "The great oath", n: truth && m.falseOath ? 0 : 2 }); if (m.bound) parts.push({ label: "He's family", n: 2 });
    if (heir === id) parts.push({ label: "He's the heir", n: 9 }); else if (pull) parts.push({ label: pull > 0 ? "The heir is worth following" : "The heir isn't worth following", n: pull });
    if (heirMan && heirMan !== id && (G.isRival(s, id, heirMan) || m.want === "power" && (truth || m.wantKnown))) parts.push({ label: `He won't serve ${G.short(heirMan)}`, n: -3 });
  return parts;
}
/** Who would still be there. It uses the truth once you're dead, and only what you can see while you're asking. */
export function reckon(s: State, heir: string, truth: boolean): Row[] {
  const e = emp(s), pull = heirs(s).find((x) => x.id === heir)?.pull ?? 0, rows: Row[] = [], heirMan = MEN[heir] ? heir : null;
  for (const p of Object.values(e.places)) {
    const d = PLACES[p.id], worth = d.ring + (d.silver >= 3 ? 1 : 0);
    if (p.holder === "ally") {
      const w = p.king ? undefined : p.patron, m = w && w !== YOU ? s.men[w] : undefined, mine = m?.status === "table", tie = mine ? manParts(s, w!, heir, truth).reduce((a, q) => a + q.n, 0) : 0;
      const parts: Part[] = [{ label: "Your good name", n: e.name }, { label: p.king ? "A king needs more reason" : "What this friend needs", n: -(p.king ? friends(s) + 4 : friendNeed(s, p.id)) }, ...(pull > 0 ? [{ label: "The heir is worth knowing", n: 1 }] : []),
        ...(w === YOU ? [{ label: "You were the friend they had", n: -3 }] : w && !mine ? [{ label: "They've no friend here", n: -9 }] : mine ? [tie >= 1 ? { label: `${G.short(w!)} would still speak for you`, n: 0 } : { label: `${G.short(w!)} wouldn't speak for you`, n: -9 }] : [])], sc = parts.reduce((a, q) => a + q.n, 0);
      rows.push({ id: p.id, name: d.name, holds: sc >= 0, score: sc, worth, friend: mine ? w : undefined, why: sc >= 0 ? (mine ? `${G.short(w!)} told them to stay, and they did` : "They stayed friends with the city") : mine && tie < 1 ? `They asked ${G.short(w!)} what to do, and he told them` : "They'd been friends with you, and you were dead", parts, year: 0 }); continue;
    }
    if (p.holder !== "you") continue; const id = govOf(s, p.id);
    if (!id) { rows.push({ id: p.id, name: d.name, holds: false, score: -3, worth, why: "There was nobody in it", parts: [], year: 0 }); continue; }
    const m = s.men[id], parts = manParts(s, id, heir, truth);
    parts.push({ label: "Distance", n: -d.ring });
    if (m.hostage) parts.push({ label: "His son is free to go home", n: -1 }); if (s.dread >= 4) parts.push({ label: "He isn't afraid any more", n: s.dread >= 7 ? -2 : -1 }); if (truth && e.places[p.id].drift) parts.push({ label: "He'd already begun to go", n: -e.places[p.id].drift });
    const sc = parts.reduce((a, q) => a + q.n, 0), ok = sc >= 1;
    rows.push({ id: p.id, name: d.name, holds: ok, score: sc, worth, who: id, why: ok ? (heir === id ? "It was his already" : m.oath && !m.falseOath ? "He'd sworn an oath, and he kept it" : m.bound ? "He was family" : "He'd been fond of you") : m.hostage ? "His son came home and told him what it had been like" : m.owes ? "The man he owed was dead" : s.dread >= 4 ? "He'd been afraid of you, and now he wasn't" : "It was a long way off, and he saw no reason to go on", parts, year: 0 });
  }
  const moved = Object.values(e.places).filter((p) => p.holder === "empty"), dm = s.posts.door, parts: Part[] = [{ label: "The people", n: s.people - 5 }, ...(s.dread >= 5 ? [{ label: "They're used to doing as they're told", n: 2 }] : []), ...(pull ? [{ label: "The heir", n: pull }] : []), ...(dm && dm !== YOU ? [{ label: `${G.short(dm)} holds the gate`, n: 1 }] : []), ...(s.kin ? [{ label: "Families of the dead", n: -Math.min(3, s.kin) }] : []), ...(moved.length ? [{ label: "People you moved here against their will", n: -moved.length }] : [])], hs = parts.reduce((a, q) => a + q.n, 0);
  rows.push({ id: "syracuse", name: "Syracuse", holds: hs >= 0, score: hs, worth: 4, why: hs >= 0 ? "The shops opened in the morning" : "They pulled down the citadel, and sang while they did it", parts, year: 0 });
  for (const p of moved) rows.push({ id: p.id, name: PLACES[p.id].name, holds: hs >= 0, score: hs, worth: 1, why: hs >= 0 ? "Its people are Syracusans now" : "Its people went home, and there was no home there", parts: [{ label: "It stands or falls with Syracuse", n: hs }], year: 0 });
  const y0 = bc(e); [...rows].filter((r) => !r.holds).sort((a, b) => a.score - b.score).forEach((r, i) => { r.year = y0 - 1 - i - Math.max(0, 3 + Math.min(0, r.score)); }); return rows;
}
export const legacy = (rows: Row[]) => ({ score: rows.filter((r) => r.holds).reduce((a, r) => a + r.worth, 0), of: rows.reduce((a, r) => a + r.worth, 0) });
export const stands = (rows: Row[]) => { const far = rows.filter((r) => r.holds && r.id !== "syracuse").length, city = !!rows.find((r) => r.id === "syracuse")?.holds; return { far, city, won: city && far >= NEED }; };
export const bestHeir = (s: State) => heirs(s).map((h) => ({ h, n: legacy(reckon(s, h.id, false)).score })).sort((a, b) => b.n - a.n)[0].h;
export function deathbed(s: State, wine: boolean): EScene {
  const e = emp(s), hs = heirs(s);
  return { kind: "deathbed", art: "hearth", title: wine ? "The night you won the prize" : "The doctors have gone", source: "Diodorus 15.73.5 to 15.74.4; Plutarch, Dion 6", history: true, roles: {}, text: `${wine ? "You drank to Athens, and to Hector, and to the god. By the morning you couldn't feel your hands. It had been the poets who were your betters, and not Carthage." : `You're ${age(e)}. The doctors have stopped talking when you open your eyes, and there's a lamp by the bed. You've slept in a locked room for thirty years, and tonight they've left the door open.`}\n\nThey're all in the passage. They want a name.`, options: [...hs.map((h) => ({ label: h.label, fx: [] as Fx[], go: h.id, hint: h.why })), { label: "\"Nobody. Give them back the city\"", fx: [] as Fx[], go: "nobody", hint: s.people >= 6 && s.dread <= 4 ? "They'd know what to do with it" : "They've forgotten how" }] };
}
/** The one door out. Damocles was allowed to leave. Cicero says that Dionysius never could (Tusculan Disputations 5.62). */
export function door(s: State): { label: string; ok: boolean }[] { return [{ label: "Dread 2 or less", ok: s.dread <= 2 }, { label: "People 6 or more", ok: s.people >= 6 }, { label: "No family that you owe blood to", ok: s.kin === 0 }, { label: "No plot", ok: !s.plot }, { label: "You're past fifty", ok: age(emp(s)) >= 50 }]; }
export function getUp(s: State) {
  const e = emp(s); if (e.scenes.length || s.scenes.length || !door(s).every((d) => d.ok)) return; const rows = reckon(s, "nobody", true), syr = rows.find((r) => r.id === "syracuse")!; syr.holds = true; syr.why = "They voted. It took all day"; tell(s, "You got up from under the sword, and walked home.", true);
  e.over = { won: stands(rows).far >= NEED - 1, how: "walked", title: "You get up", epithet: "who got up", rows, ...legacy(rows), text: "You took the ring off and put it on the table, and told the guard that they could go. They didn't know how to. Nobody had ever told them that before.\n\nThen you walked out and down the hill. In the market a woman selling onions told you that you were standing in the way.\n\nThe couch is still there, with the sword over it. Nobody has sat on it since.\n\n" + sonAfter(s, "nobody", true) };
}
/** What became of the boy. He's the one person in it whom you made from the start. */
export function sonAfter(s: State, heir: string, city: boolean): string {
  const b = emp(s).boy, S = COURT.son, k = heir === "nobody" ? "free" : !city ? "fallen" : MEN[heir] ? (b.able >= 3 ? "passed" : "spared") : b.able >= 5 ? (b.heart >= 1 ? "good" : "able") : b.able >= 3 ? "taught" : b.heart >= 2 ? "fond" : "cold";
  return (S[k] as string).replaceAll("{H}", MEN[heir] ? G.short(heir) : "");
}
export function reckonEnd(s: State, heir: string) {
  const e = emp(s), none = heir === "nobody", rows = reckon(s, heir, true), syr = rows.find((r) => r.id === "syracuse")!; if (none) { syr.holds = s.people >= 6 && s.dread <= 4; syr.why = syr.holds ? "They voted, and nobody was stabbed" : "They couldn't agree on who should speak first"; }
  const { far, city, won } = stands(rows), k = e.works.length;
  const [title, line] = city && far >= 7 ? ["Bonds of adamant", "You'd told people that the city was tied to you with bonds of adamant. When you were dead they went to see what the bonds were, and " + (rows.every((r) => r.holds) ? "they all held." : "most of them held.")] : won ? ["It held", "A good part of it stood. Your heir spent thirty years using it up."] : city && far >= 1 ? ["Your father's city", "Syracuse stood, and a little of the rest. In the harbours of Italy they turned your statues round and cut other names on the back."] : city ? ["A fine winding-sheet", "You died in your own bed. By the summer there was only the city left."] : far ? ["Men a long way off", "Syracuse went first. A few of your governors went on sending silver to it, and nobody could tell them who was keeping it."] : ["By one hair", "It lasted until the news got round."];
  tell(s, `You died at ${age(e)}. ${none ? "You named nobody." : `You named ${MEN[heir] ? G.short(heir) : "your son"}.`}`, true);
  e.over = { won, how: "legacy", title, epithet: epithet(s), rows, ...legacy(rows), heir, text: `${line}\n\n${sonAfter(s, heir, !!syr.holds)}${k ? `\n\nPeople still use the ${k > 1 ? "things" : "thing"} you built.` : ""}` };
}
export function epithet(s: State) { const e = emp(s), k = s.flags.kills ?? 0; return e.name >= 8 && s.dread <= 3 && !k ? "the Just" : k >= 5 ? "the Butcher" : s.dread >= 7 ? "the Feared" : e.poems >= 3 ? "the Poet" : held(s).length >= 5 ? "the Great" : e.works.length >= 3 ? "the Builder" : Object.values(e.places).filter((p) => p.holder === "empty").length >= 2 ? "who moved cities" : "the Elder"; }
/** Why a man came for you. Calling him a plotter to his face comes first, because it's the reason you gave him yourself. */
export function why(s: State, id: string): string { const said = s.men[id].log.some((x) => x.love < 0 && /^you accused him/.test(x.why)); return said ? `You'd called ${G.short(id)} a plotter to his face. After that he was one.` : G.cause(s, id); }
/** What the last page says about the aim. A murdered man doesn't win, however much is standing. */
export function verdict(s: State): { head: string; text: string } {
  const o = emp(s).over!, x = stands(o.rows), towns = `${x.far} of the other towns ${x.far === 1 ? "was" : "were"}`, bed = o.how === "legacy" || o.how === "walked";
  if (bed) return { head: o.won ? "It was worth it" : "It wasn't enough", text: `Syracuse ${x.city ? "stood" : "fell"}, and ${towns} still standing ten years later. You wanted ${NEED}.` };
  if (o.how === "sword" && x.won) return { head: "It would have been enough", text: `Syracuse and ${x.far} other towns were still standing ten years later, but the men who killed you had the use of them. You have to die in your own bed.` };
  return { head: "It wasn't enough", text: `${x.city ? "Syracuse stood, for the men who killed you" : "Syracuse was lost"}, and ${towns} still standing ten years later. You wanted ${NEED}, and to die in your own bed.` };
}
export function end(s: State, how: EEnd["how"], title: string, text: string, killers?: string[]) {
  const rows = reckon(s, "boy", true); if (how === "carthage") rows.forEach((r) => { if (r.id === "syracuse") { r.holds = false; r.why = "Carthage was in it"; } });
  const S = COURT.son, b = emp(s).boy, son = how === "carthage" ? S.fallen : b.heart < 0 && b.able >= 3 && emp(s).turn >= 7 ? S.murder_in : b.able >= 3 ? S.murder_able : S.murder;
  tell(s, how === "sword" ? `You were killed by ${killers!.map(G.name).join(" and ")}.` : "Carthage took Syracuse.", true); emp(s).over = { won: false, how, title, text: `${text}\n\n${son}`, epithet: epithet(s), rows, ...legacy(rows), killers, heir: "boy" };
}
