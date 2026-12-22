// What the empire act's words mean. Anything it doesn't know, it asks the first act.
import * as G from "../../core/engine.ts";
import { MEN, TRAITS } from "../../core/data.ts";
import type { State } from "../../core/types.ts";
import { esc, tip } from "../../ui/tips.ts";
import * as M from "../core.ts";
import * as D from "../end.ts";

const p = (x: string) => `<p>${x}</p>`, h = (x: string) => `<h4>${esc(x)}</h4>`;
const sum = (rows: { label: string; n: number }[], total = "") => `<ul class="sum">${rows.map((r) => `<li><span>${esc(r.label)}</span><b>${G.sgn(r.n)}</b></li>`).join("")}${total ? `<li class="tot"><span>${total}</span><b>${rows.reduce((a, r) => a + r.n, 0)}</b></li>` : ""}</ul>`;
const moved = (s: State, label: string) => { const rows = M.emp(s).steps.flatMap((x) => (x.delta ?? []).flatMap((d) => { const m = new RegExp(`^${label} ([+−])(\\d+)`).exec(d); return m ? [{ label: x.title, n: (m[1] === "+" ? 1 : -1) * +m[2] }] : []; })); return rows.length ? p("<b>The last two years</b>") + sum(rows.slice(0, 7)) : ""; };
export function empireTip(s: State, key: string, face: (id: string) => string): string {
  void face; const [k, a, b] = key.split("|"), e = M.emp(s);
  switch (k) {
    case "silver": { const gov = M.held(s).filter((x) => M.govOf(s, x.id)).map((x) => ({ label: `${M.PLACES[x.id].name}, if he sends it`, n: M.PLACES[x.id].silver })); return h("Silver") + p("Every two years:") + sum([...M.income(s), ...gov], "Comes in") + p("The man who runs the city brings more. If it runs out, soldiers go home."); }
    case "people": return h("The people") + p("At 5 or more they vote your way at a trial. At 6 or more they'd know what to do with the city if you gave it back. When you're dead, Syracuse stands or falls by them first.") + moved(s, "People");
    case "dread": return h("Dread") + p("One link on every man for each 3 dread, near or far. From 4 up you can't read a face, and from 6 up hearts get colder. It goes the day you die, so no man abroad who rests on it will stay. In Syracuse, at 5 or more, they'll go on doing as they're told for a while.") + moved(s, "Dread");
    case "name": return h("Your good name") + p(`What the Greeks say about you. Half of it goes with every envoy. At ${e.name} you can keep ${e.name < 3 ? "no free towns" : `${2 * (e.name - 3) + 1} of the free towns`} as friends, and the newest go first.`) + moved(s, "Good name");
    case "ships": return h("Ships") + p("You need 4 to reach Italy or found a city. They cost silver to keep.") + moved(s, "Ships");
    case "army": return h("Army") + p(`Added to a general's War, on every march. It costs ${Math.floor(s.army / 3)} silver every two years.`) + moved(s, "Army");
    case "carth": case "storm": return h(`${G.foe(s)} and Carthage`) + sum(M.carthParts(s), "Her army") + p(e.carth.here ? "He's in Sicily now. Fight him in the field, or he takes a town every two years." : `She lands by ${M.bc(e, e.carth.next)} BC. Click to see who leads her.`);
    case "need": return h(a === "carthage" ? "What he has" : `To take ${M.PLACES[a].name}`) + sum(M.needParts(s, a), "You need") + p("Your army, your general's War, and the silver you put behind it. Within 3 either way it's fought out.");
    case "seat": { const d = M.SEATS.find((x) => x.id === a)!; return h(d.name) + p(d.does); }
    case "place": { const d = M.PLACES[a], q = e.places[a], g = M.govOf(s, a); return h(d.name) + p({ you: g ? `${G.short(g)} rules it for you.` : "Yours, and there's nobody in it.", ally: q.king ? `${G.short(q.king)} is king here, and your friend.` : `Free, and a friend. ${q.patron === "you" ? "It listens to you." : q.patron === "none" ? "It has nobody here to listen to." : q.patron ? `It listens to ${G.short(q.patron)}.` : "They're your wife's people."}`, free: "Free.", carthage: "Carthage's harbour in Sicily.", rebel: `${q.king ? G.short(q.king) : "Somebody"} is king here.`, empty: "Nobody lives there. You moved them to Syracuse." }[q.holder]) + (g ? sum(M.farParts(s, g, a), "What holds him, besides his heart") : ["free", "rebel", "carthage"].includes(q.holder) && !d.found ? sum(M.needParts(s, a), "To take it") + (d.talk && !q.king ? p(`An envoy needs ${M.talkNeed(s, a)}.`) : "") : "") + p(esc(d.gift)); }
    case "row": { const over = b === "1" && e.over, r = (over ? e.over!.rows : D.reckon(s, D.bestHeir(s).id, false)).find((x) => x.id === a); return r ? h(r.name) + (r.parts.length ? sum(r.parts, "In all") : p("Nobody of yours is in it.")) + p(a === "syracuse" || !r.who ? "It stands at 0 or more." : "It stands at 1 or more.") : ""; }
    case "man": { const m = s.men[a], r = M.reading(s, a); return h(MEN[a].name) + p(`${esc(MEN[a].who)}. <b>${r.label}</b>, might ${m.might}. ${m.traits.map((t) => TRAITS[t].name).join(", ")}.`) + p(["war", "silver", "tongue", "secrets"].map((x) => `${G.SKILL_NAME[x as "war"]} ${G.skillIn(s, a, x as "war")}`).join(", ") + "."); }
    case "heart": if (M.placeOf(s, a) && s.men[a].seen < s.t) return h(`${G.short(a)} is out of sight`) + p(`You only know how he was when he left${s.flags[`left_${a}`] ? `: ${String(s.flags[`left_${a}`]).toLowerCase()}` : ""}. Put ears in his house, call in a debt for the truth, or call him home and look at him.`); break;
    case "chain": { const f = M.placeOf(s, a); if (f) return h(`What holds ${G.short(a)}`) + sum(M.farParts(s, a, f), "Besides his heart"); break; }
    case "guard": return h("Your guard") + sum(G.guardParts(s), "Tonight") + p("If a plot at home is stronger than this when they're ready, they come. It loses 1 every two years while it's above 5.");
    case "term": if (a === "order") return h("Your orders") + p("Two every two years. Bind a man, break one, fill a chair, accuse somebody, or meddle in Carthage."); break;
  }
  return tip(s, key).replace(/this season|a season/g, (x) => (x === "a season" ? "every two years" : "these two years"));
}
