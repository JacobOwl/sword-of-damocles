// What this season wants from you, worst first, each with its reason. It ticks itself off as you deal with things.
import * as G from "../core/engine.ts";
import * as C from "../core/clear.ts";
import * as A from "../core/asks.ts";
import { POSTS, TOWNS, YOU, matterDef } from "../core/data.ts";
import type { State } from "../core/types.ts";
import { act } from "../core/acts.ts";

export interface Item { what: string; why: string; do: string; tone: "bad" | "now" | "may"; done?: boolean; /** stays at the top while it lasts */ pin?: boolean; /** nothing more to do about it this season */ calm?: boolean; face?: string; art?: string }
const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1"), low = (x: string) => x.replace(/^The /, "the ").replace(/^Your /, "your ");
const SAYS: Record<string, string> = { door: "your guard is thinner", spies: "you hear nothing about plots", treasury: "no extra silver comes in", bread: "nothing cheers the people", army: "the army doesn't grow", ships: "the ships don't grow", walls: "the walls don't grow" };
/** What a lost job costs, in words that can stand after "you'll lose". */
export const stakes = (s: State, uid: string) => list(G.jobStakes(s, uid).lose.map((q) => q.replace(/^(?:Himilcon|Carthage) \+(\d+)$/, "Carthage comes $1 stronger").replace(/^(.+): strength \+(\d+)$/, "$1 grows by $2").replace(/^He (?=[a-z])/, "he ")).map((q) => (/^(Silver|People|Dread|Walls|Ships|Army|Guard) /.test(q) ? q[0].toLowerCase() + q.slice(1) : q)));

export function agenda(s: State): Item[] {
  const out: Item[] = [], add = (x: Item) => out.push(x), n = G.short, foe = G.foe(s);
  for (const a of s.attacks) {
    const d = G.defence(s, a.on), have = d.total + G.readied(s, a.on), gap = a.force - have, where = { walls: "the walls", ships: "the harbour", army: "the field" }[a.on];
    add({ what: gap > 0 ? `Hold ${where}: ${gap} short` : `Hold ${where}`, why: `${a.force} are coming and you'll have ${have}${d.who ? `, with ${d.who === YOU ? "you" : n(d.who)} in command` : ", with nobody in command"}. ${gap > 4 ? "They'll break in. A man with War in that seat adds his War." : gap > 0 ? "It will be fought out, and you may lose. A man with War in that seat adds his War." : gap > -2 ? "It should hold, but it may have to be fought for." : "It holds."} ${gap > -1 && a.on !== "army" && G.field(s) > 0 ? "You can send soldiers from the field. " : ""}Three breaches and the city falls.`, do: `spot|post:${a.on}`, tone: gap > 0 ? "bad" : "now", done: gap < -1, art: a.on });
  }
  if (s.plot) {
    const g = G.guardNow(s), q = G.plotGuess(s), young = s.t - s.plot.born < 2, over = q.hi >= g;
    const who = s.plot.known.filter((x) => s.men[x]?.status === "table"), asks = !!s.watch || (!!s.posts.spies && !G.away(s, s.posts.spies)), size = q.lo === q.hi ? `${q.lo}` : `${q.lo} to ${q.hi}`;
    const next = who.length ? `Deal with ${n(who[0])}: click his face.` : asks ? "Your spies are looking for him." : C.shut(s, "watch") ? "Put a man on the spies." : "Put a man on the spies, or have a man watched.";
    add({ what: who.length ? `${list(who.map(n))} ${who.length > 1 ? "want" : "wants"} you dead. Who else?` : "Who wants you dead?", why: over ? `The plot is ${size} strong and you have ${g} on guard. If it's stronger when a season ends, they kill you.${young ? " They aren't ready yet, so you have this season." : ""} Put a mightier man on your door, or take a man out of the plot. ${asks && !who.length ? "" : next}`.trim() : `${q.by === YOU ? `You count the plot at ${size}` : q.by ? `${n(q.by)} says that the plot is ${size} strong` : `At a guess the plot is ${size} strong`}, and you have ${g} on guard. If that's right, they won't come this season. It will grow. ${next}`, do: "goto|.plot", tone: over ? "bad" : "now", pin: over || !s.landed, calm: !over && asks && !who.length, art: "door", face: who[0] });
  }
  out.push(...(act(s)?.agenda(s) ?? []));
  const unpaid: { post: string; cost: number; have: number }[] = [], fc = C.forecast(s, unpaid), end = s.silver - G.committed(s) + fc.silver.n;
  if (end < 0) {
    const jobs = s.matters.filter((m) => !G.occupant(s, `matter:${m.uid}`)).map((m) => ({ m, n: +(/^Silver \+(\d+)$/.exec(G.jobStakes(s, m.uid).win.find((x) => /^Silver \+/.test(x)) ?? "")?.[1] ?? 0) })).filter((x) => x.n).sort((a, b) => b.n - a.n), spends = fc.silver.why.filter((x) => x.n < 0).sort((a, b) => a.n - b.n).slice(0, 2);
    const ways = [...(s.posts.treasury ? [] : ["Put somebody on the treasury."]), ...(jobs.length ? [`${list(jobs.slice(0, 2).map((x) => `"${G.jobTitle(s, x.m.uid)}" pays ${x.n}`))}.`] : []), ...(spends.length ? [`${jobs.length || !s.posts.treasury ? "Or spend less" : "Spend less"}: ${list(spends.map((x) => `${low(x.label).replace(/^[A-Z](?=[a-z]+ and rowers)/, (c) => c.toLowerCase())} ${x.n === -1 ? "costs" : "cost"} ${-x.n}`))}.`] : [])];
    add({ what: `Find ${-end} silver`, why: `You'll be ${-end} short when the season ends, and soldiers who aren't paid go home. ${ways.join(" ")}`, do: !s.posts.treasury ? "spot|post:treasury" : jobs.length ? `spot|matter:${jobs[0].m.uid}` : "spot|post:treasury", tone: "bad", art: "treasury" });
  }
  for (const u of unpaid) { const p = POSTS.find((x) => x.id === u.post)!; add({ what: `No silver for ${low(p.name)}`, why: `The work costs ${u.cost} and you'll have ${u.have}. ${s.posts[p.id] === YOU ? "You" : n(s.posts[p.id]!)} will sit there and get nothing done.`, do: `spot|post:${p.id}`, tone: "bad", art: p.id }); }
  if (s.people <= 2) add({ what: "Calm the people", why: `They're at ${s.people}. At 1 or less they come up the hill for you. Put somebody on the market.`, do: "spot|post:bread", tone: s.people + fc.people.n > 1 ? "now" : "bad", done: s.people + fc.people.n > 2, art: "bread" });
  for (const m of s.matters) {
    const sp = `matter:${m.uid}`, who = G.occupant(s, sp), d = matterDef(m.id), pv = who ? G.preview(s, who, sp) : null, t = G.jobTitle(s, m.uid), cost = stakes(s, m.uid), gain = list(G.jobStakes(s, m.uid).win.filter((x) => /^(Silver|People|Walls|Ships|Army|Guard) \+/.test(x)).map((x) => x[0].toLowerCase() + x.slice(1)));
    add({ what: t, why: !who ? `Send somebody with ${G.SKILL_NAME[d.skill]} ${m.need}${gain ? ` and you get ${gain}` : ""}. If nobody goes: ${cost || "nothing changes"}.` : pv!.result === "fail" ? `${who === YOU ? "You" : n(who)} will fail: this needs ${G.SKILL_NAME[d.skill]} ${m.need}. If it goes wrong: ${cost || "nothing"}.` : `${who === YOU ? "You" : n(who)} will do it.`, do: `spot|${sp}`, tone: pv?.result === "fail" ? "bad" : "now", done: !!pv && pv.result !== "fail", face: who ?? undefined, art: d.skill });
  }
  const c = s.flags.courted?.town; if (c) { const who = G.occupant(s, `talk:${c}`); add({ what: `Keep ${TOWNS[c].name} on your side`, why: who ? `${who === YOU ? "You're" : `${n(who)} is`} going.` : "A Carthaginian is dining there. Send an envoy too, or you lose your ally and the silver it pays.", do: `spot|war:${c}`, tone: "now", done: !!who, face: who ?? undefined, art: "tongue" }); }
  const idle = G.table(s).filter((id) => !G.jobOf(s, id) && s.men[id].hurt <= s.t), empty = C.openPosts(s).filter((p) => !s.posts[p.id]);
  if (idle.length) add({ what: empty.length > 2 ? `${["Three", "Four", "Five", "Six", "Seven"][empty.length - 3]} seats are empty` : empty.length ? `Fill ${list(empty.map((p) => low(p.name)))}` : `Find work for ${list(idle.map(n))}`, why: empty.length ? `${list(empty.slice(0, 3).map((p) => SAYS[p.id])).replace(/^./, (c) => c.toUpperCase())}. ${list(idle.map(n))} ${idle.length > 1 ? "are" : "is"} free, and will like you less for having nothing to do.` : "A man with nothing to do likes you less every season.", do: empty.length ? `spot|post:${empty[0].id}` : `man|${idle[0]}`, tone: "now", face: idle[0] });
  else add({ what: "Everyone has work", why: empty.length ? `Still empty: ${list(empty.map((p) => low(p.name)))}.` : "Every seat is filled.", do: "back", tone: "now", done: true, art: "people" });
  for (const i of s.intents) {
    const w = i.who, m = s.men[w]; if (!m || m.status !== "table") continue;
    if (i.kind === "seat") { const p = POSTS.find((x) => x.id === i.post)!; if (C.shut(s, p.id)) continue; add({ what: `${n(w)} wants ${low(p.name)}`, why: "Give it to him and he likes you better for it (heart +2). Any other work will keep him quiet.", do: `man|${w}`, tone: "may", done: G.postOf(s, w) === p.id, face: w }); }
    if (i.kind === "feast") add({ what: `Stop ${n(w)}'s feast`, why: `He's feasting the soldiers, and his might will grow by 2. Send him out of the city${C.shut(s, "watch") ? "" : ", or have him watched,"} and it doesn't happen.`, do: `man|${w}`, tone: "may", done: G.away(s, w) || s.watch === w, face: w });
    if (i.kind === "quarrel") add({ what: `Keep ${n(w)} and ${n(i.other!)} apart`, why: "They're about to fall out for good, and both would blame you. Send one of them out of the city.", do: `man|${w}`, tone: "may", done: G.away(s, w) || G.away(s, i.other!), face: w });
  }
  const q = A.live(s); if (q && q.stage !== "asked" && s.men[q.who]?.status === "table" && !s.plot?.known.includes(q.who)) {
    const k = C.risk(s, q.who).k, way = q.want === "glory" ? "Give him the army, or do him a favour," : "Do him a favour,";
    if (q.stage === "refused") add({ what: `You refused ${n(q.who)}`, why: k === "held" ? "You hold him, so he has to live with it." : k === "says" ? "If he means what he says, he'll live with it. If he doesn't, he'll turn on you." : `He isn't held, so he'll turn on you soon. ${way} or bind him to you.`, do: `man|${q.who}`, tone: k === "held" || k === "says" ? "may" : "bad", done: k === "held", face: q.who });
    else add({ what: `${n(q.who)} is waiting for an answer`, why: `He asked for ${A.WANTS[q.want].replace(/^you to move your soldiers/, "your soldiers to be moved").replace(/^to be named/, "the place")}. ${way} and that settles it. If not, he'll come back and demand it in front of the others.`.replace("the place second to you", "second place, after you"), do: `man|${q.who}`, tone: q.due - s.t <= 1 ? "now" : "may", face: q.who });
  }
  if (!s.landed && s.t >= 2 && !C.shut(s, "walls") && !s.cycle) {
    const need = G.blow(s), weak = (["walls", "ships", "army"] as const).map((on) => ({ on, have: G.defence(s, on).total })).sort((a, b) => a.have - b.have)[0], left = s.landing - s.t;
    if (weak.have < need && !s.posts[weak.on]) add({ what: `Your ${weak.on} ${weak.on === "army" ? "is" : "are"} weak`, why: `${weak.have} against about ${need} that Himilcon would bring. He lands in ${left === 1 ? "one season" : `${left} seasons`}, he'll try the weakest place, and nobody is working on it.`, do: `spot|post:${weak.on}`, tone: left <= 6 ? "now" : "may", art: weak.on });
  }
  const l = C.loosest(s)[0];
  add({ what: s.decreeUsed ? "Your order is given" : "Give your one order", why: s.decreeUsed ? "One a season." : `${C.shut(s, "bind") ? "Do one man a favour" : C.shut(s, "try") ? "Do one man a favour, or bind him" : "Win one man, or get rid of him"}. ${l && !["held", "says"].includes(l.r.k) ? `${n(l.id)} is the man you hold least.` : "Nobody looks ready to turn, so it can wait."}`, do: l ? `man|${l.id}` : "back", tone: l && !["held", "says"].includes(l.r.k) ? "now" : "may", done: s.decreeUsed, face: l?.id });
  const g = s.goals[s.goals.length - 1]; if (g && g.done === undefined && !s.landed) { const sour = G.table(s).filter((id) => /bitter|hates|sullen|cold/i.test(G.reading(s, id).label)); const at = g.base !== undefined ? ` You have ${(s as any)[g.id]}.` : g.id === "loved" ? ` They're at ${s.people}.` : g.id === "rich" ? ` You have ${s.silver}.` : g.id === "hearts" ? (sour.length ? ` ${list(sour.map(n))} ${sour.length > 1 ? "look" : "looks"} bitter now.` : " Nobody looks bitter now.") : ""; add({ what: g.id === "town" ? `This year: win ${TOWNS[g.arg!].name}` : `This year: ${g.name.replace(/^(The|A|An) /, (x) => x.toLowerCase())}`, why: `You promised the assembly. ${g.text}${at} ${g.reward} if you do it.`, do: g.id === "town" ? `spot|war:${g.arg}` : ["walls", "ships", "army"].includes(g.id) && !C.shut(s, g.id) ? `spot|post:${g.id}` : "back", tone: "may", art: g.id === "town" ? "war" : ({ walls: "walls", ships: "ships", army: "army", rich: "silver", loved: "people" } as Record<string, string>)[g.id] ?? "people" }); }
  const rank = (x: Item) => (x.pin ? -1 : x.done ? 3 : x.tone === "bad" ? 0 : x.tone === "now" ? 1 : 2);
  return out.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map((q) => q.x).map((x) => ({ ...x, what: x.what.replace(/Himilcon/g, foe), why: x.why.replace(/Himilcon/g, foe) }));
}
