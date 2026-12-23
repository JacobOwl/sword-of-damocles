// What the second act adds to the first act's page: a man's face on his town, a panel for each town, and his letters on the season screen.
import * as G from "../../core/engine.ts";
import { MEN, TOWNS, YOU, WANTS } from "../../core/data.ts";
import type { State } from "../../core/types.ts";
import { UI, type Kit } from "../../ui/acts.ts";
import * as M from "../realm.ts";

M.load();
const STARTS = ((window as any).__STARTS ?? []) as State[];
const T = (id: string) => TOWNS[id].name, n = (id: string) => (id === YOU ? "you" : G.short(id));
const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1"), up = (x: string) => x.replace(/^./, (c) => c.toUpperCase());
const seasons = (x: number) => (x === 1 ? "one season" : `${["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"][x] ?? x} seasons`);
/** What ties him to you out there, in words. */
const bonds = (s: State, id: string) => M.ties(s, id).map((l) => ({ debt: l.n > 1 ? `owes you ${l.n} debts` : "owes you a debt", marriage: "is married into your family", oath: "swore to you", hostage: "has a son at your court" } as Record<string, string>)[l.kind] ?? l.name.toLowerCase());
const SOUND = { yes: ["held", "He should stay yours"], maybe: ["could", "He could turn"], no: ["would", "He won't stay yours"] } as const;
/** Why, from what a player can see: his heart fades out there, so what counts is what ties him. */
function soundWhy(s: State, id: string): string {
  const b = bonds(s, id), k = M.sound(s, id), m = s.men[id], great = m.wantKnown && m.want === "power";
  return `${b.length ? `He ${list(b)}.` : k === "yes" ? "Nothing ties him to you, but he's devoted to you. That fades unless somebody goes to see him." : "Nothing would hold him but how he feels about you, and that fades."}${great ? ` He wants power${m.might >= 8 ? ", and he's big enough to take it" : ""}, so he needs more to hold him.` : ""}${k === "maybe" && b.length && !great ? " It may not be enough." : ""}`;
}

/** The sum that decides him, as far as you can know it. */
function holding(s: State, id: string): string {
  const m = s.men[id], c = M.tieSum(s, id), need = m.wantKnown && m.want === "power" ? (m.might >= 8 ? 5 : 3) : 1;
  return `His ties to you are worth <b>${c}</b>, and he needs <b>${m.wantKnown ? need : `${need} or more`}</b>${m.wantKnown && m.want === "power" ? (m.might >= 8 ? ", since he wants power and his might is 8 or more" : ", since he wants power. At might 8 he'll need 5") : ""}. How he feels about you is added to that, and it can be less than nothing.`;
}

type Tab = "hold" | "look" | "recall" | "march"; let tab: Tab | null = null, tabFor = "";
const pinSpot = (s: State, t: string) => (!M.govOf(s, t) ? `hold:${t}` : M.realm(s).fronts.some((f) => f.town === t) ? `war-relief:${t}` : `look:${t}`);

function town(s: State, t: string, k: Kit): string | null {
  const R = M.realm(s), g = M.govOf(s, t), f = R.fronts.find((x) => x.town === t), fate = s.towns[t].fate, by = k.by, coming = Object.keys(s.plan).find((x) => s.plan[x] === `hold:${t}`), kept = R.courted === t;
  if (fate === "moved") return null;
  if (tabFor !== t) { tab = null; tabFor = t; }
  const tabs = ([f && ["march", "March"], g && ["look", "Look in"], g && ["recall", "Recall"], ["hold", g ? "Replace" : "Send a man"]] as ([Tab, string] | false | undefined | null)[]).filter((x): x is [Tab, string] => !!x), now = tabs.some((x) => x[0] === tab) ? tab! : tabs[0][0];
  const lede = g ? `${up(n(g.who))} has held it for ${seasons(s.t - g.since)}.` : kept ? `There's a friend of ${G.foe(s)} staying in the town, and nobody of yours. Send a man this season, or you lose it.` : fate === "settled" ? "Your old soldiers live in the good houses. They won't be talked into anything, but nobody commands them." : "Nobody of yours is in it. Sooner or later it will listen to somebody else.";
  const parts = M.strength(s, t), tot = M.total(s, t), sum = `<span class="sum">${parts.map((x) => `<span>${k.esc(x.label)} <b>${x.n}</b></span>`).join("")}</span>`;
  const war = f ? `<p class="need ${tot < f.force ? "short" : ""}"><b>${G.foe(s)} comes here ${f.by === "sea" ? "by sea " : ""}with ${f.force}${f.all ? ", nearly everything he has" : ""}.</b> The town can stand against ${tot}.${tot < f.force ? (g && f.force - tot <= 5 && !Object.values(s.plan).includes(`war-relief:${t}`) ? ` It's ${f.force - tot} short. If you don't march, it will hang on ${n(g.who)}.` : ` It's ${f.force - tot} short, and it will fall.`) : g ? ` It holds, if ${n(g.who)} is still yours.` : " It holds."}</p>` : `<p class="need">The town can stand against <b>${tot}</b>.${R.last ? "" : ` ${G.foe(s)} splits his army between two towns a season. Today he'd send <b>${M.landForce(s)}</b> here by land${["aetna", "leontini"].includes(t) ? "" : `, or ${M.seaForce(s)} by sea`}.`}</p>`;
  const him = g ? `<section class="gov">${k.face(g.who)}<div><b>${k.esc(n(g.who))}</b><p>Might ${s.men[g.who].might}. ${bonds(s, g.who).length ? `He ${list(bonds(s, g.who))}.` : "Nothing ties him to you."}${s.men[g.who].wantKnown ? ` He wants ${WANTS[s.men[g.who].want].name.toLowerCase()}.` : ""} ${holding(s, g.who)}</p><p class="${g.seen?.bad ? "bad" : ""}">${g.seen ? `<b>${g.seen.by === YOU ? "What you saw" : g.seen.by === "word" ? "What you know" : `What ${n(g.seen.by)} saw`}, ${k.when(g.seen.t).replace(/^./, (c) => c.toLowerCase())}:</b> ${k.say(g.seen.text)}` : "Nobody has seen him since he left."}</p></div></section>` : "";
  const ls = M.lettersOf(s, t).slice(-3).reverse(), one = (l: M.Letter) => `<p><small>${k.when(l.t)}</small> ${k.say(l.text)}${R.short[t] && l.t === s.t - 1 ? ` <em>No silver came.</em>` : ""}</p>`, letters = ls.length ? `<section class="letters"><h3>His last letter</h3>${one(ls[0])}${ls.length > 1 ? `<details><summary>Earlier letters</summary>${ls.slice(1).map(one).join("")}</details>` : ""}</section>` : "";
  const spot = { hold: `hold:${t}`, look: `look:${t}`, recall: `recall:${t}`, march: `war-relief:${t}` }[now], cur = G.occupant(s, spot);
  const ids = now === "recall" ? [g!.who] : [YOU, ...G.table(s)], rate = (id: string, p: G.Preview) => (id === by ? 99 : 0) + (now === "hold" ? { yes: 20, maybe: 8, no: 0 }[M.sound(s, id)] + (p.total ?? 0) / 2 : now === "look" ? (id === YOU ? 30 : G.skillIn(s, id, "secrets")) : p.total ?? 0);
  const rows = ids.filter((id) => now !== "hold" || id !== YOU).map((id) => ({ id, p: G.preview(s, id, spot) })).filter((x) => x.p.ok || x.p.why).sort((a, b) => +b.p.ok - +a.p.ok || rate(b.id, b.p) - rate(a.id, a.p));
  const cant = ({ id, p }: { id: string; p: G.Preview }) => `<div class="cand2 cant">${k.face(id)}<span class="n"><b>${id === YOU ? "You" : n(id)}</b></span><span class="t">${k.say(p.why!)}</span></div>`;
  const card = ({ id, p }: { id: string; p: G.Preview }) => {
    const me = id === YOU, j = G.jobOf(s, id), post = me ? null : G.postOf(s, id), last = now === "hold" ? M.lastOf(s, id) : null, so = me ? "yes" : M.sound(s, id);
    const text = now === "hold" ? `<b class="risk ${SOUND[so][0]}">${SOUND[so][1]}</b> ${soundWhy(s, id)}${k.chips([`The town can stand against ${p.total}`, `Silver +${M.bonus(s, id)} a season`, ...(last ? [last] : [])])}`
      : now === "look" ? `${me ? `You'll see for yourself, and you can bring him home with you. He's glad you came: heart +2. Your guard is 3 weaker while you're away.` : k.say(up(p.gives[0]) + ".")}`
      : now === "recall" ? `He comes home at the end of the season, if he'll come. If he won't, you'll know. Nobody is left in ${T(t)}.`
      : `${p.result === "sure" ? `The town holds${g ? `, if ${n(g.who)} is still yours` : ""}` : "It still falls"}. <small>${k.esc(p.parts ?? "")}</small>${k.chips(p.gives)}`;
    return `<button class="cand2${cur === id ? " cur" : ""}${by === id && cur !== id ? " by" : ""}" data-do="send|${id}|${spot}">${k.face(id)}<span class="n"><b>${by === id && !cur ? `Send ${me ? "yourself" : n(id)}` : me ? "You" : now === "recall" ? `Call ${n(id)} home` : n(id)}</b>${p.need !== undefined ? `<span class="odds ${p.result}">${p.total} of ${p.need}</span>` : ""}</span><span class="t">${text}${cur === id ? `<small> ${me ? "You're going" : now === "recall" ? "The messenger has gone" : "He's going"}. Click to call it off.</small>` : post && now === "hold" ? `<small> He'd leave his seat: ${k.esc(UI_post(post))}.</small>` : j && !post ? `<small> ${me ? "You're" : "He's"} busy with something else this season.</small>` : ""}</span></button>`; };
  const wb = M.wallBlocked(s, t), up_ = R.walls?.[t] ?? 0, masons = R.last || up_ >= M.WALL_MOST ? "" : `<div class="offer"><span><b>Send it masons</b><br>Its walls count ${M.WALL_ADDS} more, for good. One town a season.${wb && s.silver >= M.WALL ? ` ${wb}` : ""}</span><button class="go quiet" data-do="masons|${t}" ${wb ? "disabled" : ""}>${wb?.startsWith("Needs") ? "Needs " : ""}${M.WALL} silver</button></div>`;
  const rule = { hold: "He leaves your table and lives there until you call him home. You won't see him, and he won't be afraid of you. Only what ties him to you will reach that far.", look: "A man with enough Spying finds out whether he's still yours: he needs half the other man's might. A friend of his will cover for him.", recall: "", march: `Your army can go to one town a season. Half of it goes, with the War of whoever leads it.` }[now];
  return `${k.close}${k.head(t)}${k.coin(t, "you")}<header><h2>${T(t)}</h2><p class="lede">${k.say(lede)}</p></header>${war}${sum}<p class="hint">Pays you ${M.pays(s, t)} silver a season${g ? ", when it comes" : ""}.${coming && !g ? ` ${n(coming)} is going there.` : ""}</p>${masons}${him}${letters}
${tabs.length === 1 ? `<h3 class="onetab">${tabs[0][1]}</h3>` : `<div class="tabs four">${tabs.map(([id, l]) => `<button aria-selected="${now === id}" data-do="towntab|${id}">${l}</button>`).join("")}</div>`}${rule ? `<p class="hint">${rule}</p>` : ""}<div class="cands">${rows.some((x) => x.p.ok) && rows.map((x) => (x.p.ok ? card(x) : cant(x))).join("") || `<p class="note">${R.last ? "It's too late to send anybody. He's on the road to Syracuse." : now === "recall" ? k.esc(G.preview(s, g!.who, spot).why ?? "") : "Nobody can go this season."}</p>`}</div>`;
}
const UI_post = (p: string) => ({ door: "your door", spies: "the spies", treasury: "the treasury", bread: "the market", army: "the army", ships: "the ships", walls: "the walls" } as Record<string, string>)[p] ?? p;

/** The towns on the season's own page: whose they are, and what the men in them wrote. */
function season(s: State, k: Kit): string {
  const R = M.realm(s), c = M.counted(s), gov = Object.entries(R.govs), lost = gov.filter(([, g]) => g.seen?.bad).length, bare = M.bare(s), allies = c.filter((t) => s.towns[t].holder === "ally"), fresh = (t: string) => { const l = M.lettersOf(s, t).slice(-1)[0]; return l && l.t === s.t - 1 ? l : null; };
  const row = ([t, g]: [string, M.Gov]) => { const l = fresh(t), f = R.fronts.find((x) => x.town === t); return `<li><button class="post" data-do="spot|war:${t}">${k.face(g.who)}<span><b>${k.esc(n(g.who))}, ${T(t)}</b>${f ? ` <em class="bad">${G.foe(s)} is coming</em>` : g.seen?.bad ? ` <em class="bad">not yours</em>` : ""}${l ? `<q>${k.say(l.text.replace(/^"|"$/g, ""))}</q>` : ""}${R.short[t] ? `<em class="bad">No silver came.</em>` : ""}</span></button></li>`; };
  const small = (t: string, x: string) => `<li><button class="post plain" data-do="spot|war:${t}"><span><b>${T(t)}</b> ${x}</span></button></li>`;
  return `<section class="realm"><h3>Your towns: ${c.length}${lost ? `, but ${lost} of them ${lost > 1 ? "aren't" : "isn't"} yours in truth` : ""}. You need ${M.NEED_TOWNS} at the end</h3><ul>${gov.map(row).join("")}${bare.map((t) => { const w = G.occupant(s, `hold:${t}`); return small(t, w ? `${n(w)} is going.` : R.courted === t ? `<em class="bad">You lose it if nobody goes.</em>` : !R.war && s.towns[t].fate === "spared" && s.people < 5 ? `<em class="bad">Nobody of yours is there. It will go over when ${G.foe(s)} lands, unless the people are at 5.</em>` : "Nobody of yours is there."); }).join("")}${allies.map((t) => small(t, R.war ? "An ally." : s.people >= 6 ? `An ally, and will stay one while the people are at 6 or more.` : `<em class="bad">An ally. It will go over to ${G.foe(s)} when he lands, unless the people are at 6.</em>`)).join("")}</ul>${c.length ? "" : `<p class="hint">You hold nothing but Syracuse. Pick a man, click a town on the map, and march on it or send an envoy.</p>`}</section>`;
}

const BAD_END = /king|opened|rode away/;
const fate = (s: State, id: string): string | null => {
  if (!M.on(s)) return null; const t = M.townOf(s, id), p = [...M.realm(s).past].reverse().find((x) => x.who === id && (BAD_END.test(x.end) || /sold|holding|at the gate|own table/.test(x.end)));
  if (t) return M.loyal(s, id) ? `He held ${T(t)} to the end, and he was yours.` : `He held ${T(t)} to the end. He wasn't yours.`;
  if (!p || s.over?.killers?.includes(id)) return null; const w = T(p.town);
  return /king/.test(p.end) ? `He made himself king of ${w}.` : /opened/.test(p.end) ? `He opened the gate of ${w}.` : /rode/.test(p.end) ? `He left ${w} in the night.` : /sold/.test(p.end) ? `You sold him, with ${w}.` : /table/.test(p.end) ? `You had him killed at his own table in ${w}.` : `He died at ${w}, holding it for you.`;
};
function why(s: State): string[] | null {
  const o = s.over!; if (o.how === "sword" || o.how === "broke") return null; const R = M.realm(s), out: string[] = [];
  if (o.how === "breach") out.push(`${G.foe(s)} came with ${M.lastForce(s)}, and you had ${M.atHome(s) + M.summoned(s)}: walls ${s.walls}${s.posts.walls ? `, and the War of ${n(s.posts.walls)}` : ", and nobody in command of them"}.${M.summoned(s) ? ` The men who came home were worth ${M.summoned(s)} of it.` : ""}`);
  for (const p of R.past.filter((x) => BAD_END.test(x.end))) { const b = bonds(s, p.who), w = s.men[p.who].want === "power"; out.push(`<b>${G.name(p.who)}</b> ${/king/.test(p.end) ? "made himself king of" : /opened/.test(p.end) ? "opened the gate of" : "rode away from"} ${T(p.town)}. ${b.length ? `He ${list(b)}, and it wasn't enough${w ? " for a man who wanted power" : ""}.` : "Nothing tied him to you."}`); }
  const alone = s.story.filter((x) => /threw off your rule/.test(x.text)).length; if (alone) out.push(`${alone === 1 ? "One town" : `${up(seasons(alone).replace(/ seasons?/, ""))} towns`} left you because nobody of yours was in ${alone === 1 ? "it" : "them"}.`);
  if (!out.length) out.push(`You had ${M.counted(s).length} towns and needed ${M.NEED_TOWNS}. ${G.foe(s)} takes a town or two whatever you do, so you need more than you mean to keep.`); return out;
}

UI.it = {
  on: M.on, key: "adamant-empire-1", kind: "realm",
  spotName: (_s, sp) => { const [k, t] = sp.split(":"); return k === "hold" ? `Off to ${T(t)}` : k === "look" ? `A visit to ${T(t)}` : k === "recall" ? `Coming home` : k === "war-relief" ? `Relieve ${T(t)}` : null; },
  pin: (s, t) => { if (s.towns[t]?.holder !== "you" || s.towns[t].fate === "moved") return null; const g = M.govOf(s, t), f = M.realm(s).fronts.find((x) => x.town === t), going = G.occupant(s, `hold:${t}`), a = M.total(s, t); return { who: going ?? g?.who, spot: pinSpot(s, t), cls: `mine${f ? " under" : ""}${!g && !going ? " bare" : ""}${M.realm(s).courted === t && !going ? " slipping" : ""}`, mark: f ? `<span class="odds ${a >= f.force ? "sure" : "fail"}">${a}/${f.force}</span>` : "" }; },
  town, season, fate, why,
  lede: (s) => { const R = M.realm(s); return s.t === R.from ? `<p class="lede"><b>Keep ${M.NEED_TOWNS} towns.</b> Magon lands in two years and stays for one. Win if you're alive and ${M.NEED_TOWNS} towns still call you master or friend when he goes home. You can't hold them yourself. Send your men, and choose who. They have a past with you: <button class="link" data-do="log">read your reign so far</button>.</p>` : ""; },
  foe: (s) => { const R = M.realm(s), c = M.counted(s).length; return (R.war ? `<i class="wide">${G.foe(s)} </i>${R.last ? "comes here" : `leaves in ${R.end - s.t}`}` : `<i class="wide">${G.foe(s)} </i>lands in ${R.land - s.t}`) + `<i class="goal${c < M.NEED_TOWNS ? " few" : ""}">Towns ${c} of ${M.NEED_TOWNS}</i>`; },
  about: (s, id) => { const t = M.townOf(s, id); if (!t) return ""; const b = bonds(s, id); return `<small>holds ${T(t)}, might ${s.men[id].might}${b.length ? `<br>${list(b)}` : "<br>nothing ties him to you"}</small>`; },
  tip: (s, key) => { const [k, a] = key.split("|"), R = M.realm(s);
    if (k === "storm") return `<h4>${G.foe(s)} of Carthage</h4><p><b>${s.storm} strong.</b> ${R.war ? R.last ? `He's coming to Syracuse with ${M.lastForce(s)}.` : `Each season he goes to two of your towns: by land with ${M.landForce(s)}, by sea with ${M.seaForce(s)}. In his last season he comes to Syracuse with half his army, or most of it if he hasn't taken a town, 3 more for each town he holds, and the men who left you for him. That would be ${M.lastForce(s)} today.` : `He lands in ${seasons(R.land - s.t)} and stays for four. He goes to your towns first, and asks for the keys. Carthage counts your towns: for each one past ${M.NEED_TOWNS} when he lands, he brings 2 more${M.feared(s) ? `. That would be ${M.feared(s)} today` : ""}.`}</p><p>Real: Magon marched through the island in 393 and 392 BC and won most of the Sicel towns over by asking (Diodorus 14.90 and 14.95).</p>`;
    if (k === "town" && s.towns[a]?.holder === "you" && a !== "syracuse" && s.towns[a].fate !== "moved") { const g = M.govOf(s, a); return `<h4>${T(a)}</h4><p>${g ? `${g.seen?.bad ? "Yours in name only." : "Yours."} ${G.name(g.who)} holds it.` : "Yours, with nobody in it."} It can stand against <b>${M.total(s, a)}</b> and pays ${M.pays(s, a)} silver.</p><p>${g ? "Click to read his letters, look in on him, or call him home." : "Pick a man and click it to send him there."}</p>`; }
    if (k === "who" && M.townOf(s, a) && !key.split("|")[2]) return `<h4>${MEN[a].name}</h4><p>${MEN[a].who}. He holds ${T(M.townOf(s, a)!)}. You can't see from here how he feels.</p>`; return null; },
  pic: (s) => (s.over?.won ? "warship" : "carthage"),
  act: (s, verb, a) => { if (verb === "towntab") tab = a as Tab; if (verb === "masons") M.wall(s, a); },
  title: (old, k) => { const live = old && !old.over; return `<div class="screen title realmtitle"><div class="titleart"><i class="hairline"></i>${k.face(YOU, "free")}</div><div class="titletext"><h1>After the siege</h1><p class="epi">The second act of The Sword of Damocles. A test page.</p>
<p>Carthage has gone home and you're still alive. It's 395 BC. The towns of Sicily are lying open, and in two years a new general lands.</p><p>You hold a town by sending a man there. He leaves your table, and after that you only have his letters. When Magon comes to his gate, you find out whose man he is.</p>
<div class="starts">${live ? `<button class="go wide" data-do="resume"><b>Go back to your reign</b><span>${k.when(old.t)}</span></button>` : ""}${STARTS.map((s, i) => { const m = G.table(s), t = Object.values(s.towns).filter((x) => x.holder === "you" && x.id !== "syracuse"); return `<button class="${!live && i === 0 ? "go" : ""}" data-do="begin|${i}"><b>${["The careful ruler", "The feared ruler", "The people's friend", "The lucky one"][i]}</b><span class="row">${m.map((x) => k.face(x)).join("")}</span><span>${m.length} men, ${t.length ? list(t.map((x) => T(x.id))) : "no towns"}. ${["They owe you, and they've sworn to you.", "They do as they're told while you're looking.", "The city loves you. Your men are making up their minds.", "Hardly anything holds them. The hardest of the four."][i]}</span></button>`; }).join("")}<button class="wide" data-do="start|tyrant"><b>Win the siege first</b><span>Play the first act here, and go straight on when you win.</span></button></div><p class="small">About half an hour. Each of these four sieges was really played and won. Point at anything, or hold it on a phone, to see what it means.</p></div></div>`; },
  start: (a) => { const x = STARTS[+a]; if (!x) return null; const s = structuredClone(x); s.rng = Math.floor(Math.random() * 2 ** 31); M.begin(s); return s; },
  goOn: (s) => (M.canBegin(s) ? { label: "Take the island", text: "Send your men to hold the towns before Carthage comes back." } : null),
  begin: M.begin,
};
