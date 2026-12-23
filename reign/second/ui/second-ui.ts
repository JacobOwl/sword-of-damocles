// What the younger Dionysius's reign adds to the first act's page: your father's bonds on the season screen, and this reign's words for things.
import "./faces.ts";
import swordArt from "../../../ui/look/art/sword.webp";
import * as G from "../../core/engine.ts";
import { MEN, TOWNS, dateOf } from "../../core/data.ts";
import type { Mode, State } from "../../core/types.ts";
import { UI, type Kit } from "../../ui/acts.ts";
import * as H from "../heir.ts";

H.install();
const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1");
const count = (n: number) => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen"][n] ?? `${n}`;
const plural = (s: State) => H.leader(s) === "exiles";

/** The other half of the reign: how close Dion is to wanting your chair, and what can be done about it. */
function dion(s: State, k: Kit): string {
  const m = s.men.dion;
  if (m?.status === "exile" && !s.landed) {
    const next = H.ABROAD.find((x) => x.t === s.t), id = H.target(s); if (!id) return "";
    return `<p class="hint dion">${k.face("dion")}<span><b>Dion hasn't finished with you.</b> ${next?.aim === "man" || next?.aim === "debt" ? `This season he'll try the man you hold least. At present that's ${k.esc(G.short(id))}. If you hold a man, he'll bring you whatever Dion sends him.` : "He has friends here, and money. When he tries one of your men, it'll be the one you hold least."}</span></p>`;
  }
  if (m?.status !== "table") return "";
  const text = m.want !== "power" ? `Dion has might ${m.might}, and it grows by 1 every second season. <b>At ${H.turnsAt(s)} he'll want your chair${s.flags.dionWants === undefined ? "" : " again"}.</b>`
    : m.might >= 5 ? `<b>Dion wants your chair.</b> It takes ${m.might >= 8 ? 6 : 3} to hold him now, and his heart falls by 1 every season. You can seat him under the sword once in a reign, or put him on trial. If you win the trial you can exile him.${s.t < 6 ? " There may be another way to be rid of him later on." : ""}` : "Dion still wants your chair, but he isn't big enough to take it.";
  return text ? `<p class="hint dion">${k.face("dion")}<span>${text}</span></p>` : "";
}
/** At the start it comes first, with the rule in full. After that it's further down, with the rest of the season. */
const season = (s: State, k: Kit) => (s.t === 0 ? "" : bonds(s, k));
/** Every man your father held, how hard, and what happens to it when this season ends. */
function bonds(s: State, k: Kit): string {
  const men = H.heirlooms(s); if (!men.length) return "";
  const loose = men.filter((id) => H.bondOf(s, id) === "loose").length, row = (id: string) => {
    const n = H.father(s, id), b = H.bondOf(s, id), mine = b === "gone" && G.links(s, id).some((l) => REASON[l.kind]), word = { loose: `goes to ${n - 1}`, paused: "holds this season", kept: s.men[id].oath ? "holds while his oath does" : s.men[id].bound ? "holds while he's your kin" : "holds while you have his son", gone: mine ? "held by yours now" : "gone" }[b];
    return `<li class="fb-${mine ? "kept" : b}"><button data-do="man|${id}" ${k.T(`link|father|${id}`)}>${k.face(id)}<b>${k.esc(G.short(id))}</b><span class="hold" aria-label="${n}">${"<i></i>".repeat(n)}</span><em>${word}</em></button></li>`; };
  return `<section class="heir"><h3 ${k.T("link|father")}>Your father's bonds</h3><p class="hint">${s.t === 0 ? "This is what he held each man by. It gets 1 weaker every season. Marry a man into your house, make him swear, or take his son, and it stops where it is. A favour stops it for one season. You have one order a season, so who comes first?" : loose ? "Each is 1 weaker when the season ends. Marry a man in, swear him or take his son, and his stays where it is." : "None of them loosens this season."}</p><ul>${men.map(row).join("")}</ul>${dion(s, k)}</section>`;
}
function town(s: State, t: string, k: Kit): string {
  const h = s.towns[t].holder, d = TOWNS[t], text = h === "you" ? `It's yours. It was your father's. It pays you ${d.silver ?? 0} silver a season.${["acragas", "gela"].includes(t) && !s.landed ? " It lies on the road from the west. Whoever lands there will come through it first." : ""}` : h === "carthage" && ["motya", "panormus"].includes(t) ? "This belongs to Carthage. Your father fought over that end of the island all his life, and you've no wish to." : h === "carthage" ? `It has gone over to ${G.foe(s)}.` : "It keeps to itself, and pays nobody.";
  return `${k.close}${k.head(t)}${k.coin(t, h)}<header><h2>${d.name}</h2><p class="lede">${text}</p></header><p class="note">You aren't going to conquer anything. You have an empire already. What you can lose is the men.</p>`;
}
const REASON: Record<string, string> = { marriage: "you married him into your house", oath: "he swore to you", hostage: "you had his son" };
function fate(s: State, id: string): string | null {
  const m = s.men[id]; if (s.over?.killers?.includes(id)) return null;
  if (m.status === "exile") return id === s.flags.leader ? "He came back for you." : "He went to join the exiles.";
  const f = H.castOf(id)?.father; if (m.status !== "table" || !f) return null;
  const own = G.links(s, id).find((l) => REASON[l.kind]); return own ? `Your father's man, and then yours: ${REASON[own.kind]}.` : H.father(s, id) ? null : "Your father's man. You never made him yours.";
}
function why(s: State): string[] | null {
  const o = s.over!; if (o.how === "sword") return null; if (o.how === "peace") return ["You chose to go. You were alive, and you had the treasure."];
  const F = G.foe(s), def = (["walls", "ships", "army"] as const).map((x) => [x, s[x]] as const).sort((a, b) => a[1] - b[1])[0], out = [`${F} landed in ${dateOf(s.landing).toLowerCase().replace("bc", "BC")}, and still had ${s.storm} at the end.`, `Your weakest arm was the ${def[0]}, at ${def[1]}.`];
  const lost = H.CAST.filter((m) => m.father && s.men[m.id] && s.men[m.id].status !== "table").map((m) => m.name); if (lost.length) out.push(`Of your father's men, you'd lost ${list(lost)}.`);
  if (s.people <= 4) out.push(`The people were at ${s.people}. They fought for ${F}.`); return out;
}
/** The first act speaks of Himilcon, Carthage and a clerk. None of them belongs here. Safe to run twice over the same text. */
const years = (t: number) => (t < 8 ? Math.max(1, Math.round(t / 4)) : t < 12 ? 6 + Math.round((t - 8) / 4) : 10 + Math.round((t - 12) / 4));
function words(s: State, html: string): string {
  const F = G.foe(s), them = plural(s), f = them ? "the exiles" : F; let x = html;
  const r = (a: RegExp, b: string) => { x = x.replace(a, b); };
  r(/Himilcon|\{F\}/g, F);
  r(new RegExp(`\\b${F} joins ${F}`, "g"), `${F} will come back for you`); r(/ joins The exiles/g, " joins the exiles");
  r(/taken ship for Carthage/g, "taken ship for Corinth"); r(/(went|gone|goes) over to Carthage/g, "$1 over to the exiles");
  r(/He went to Carthage\./g, "He went over the sea."); r(/it turned west, for Carthage/g, "it turned east, for Greece"); r(/He sailed to Carthage\./g, "He went into exile.");
  r(/general of Carthage/g, them ? "and whoever they find to lead them" : "who is coming for your city"); r(/When Carthage attacks/g, `When ${f} attack${them ? "" : "s"}`); r(/holds the walls when Carthage comes/g, "holds the walls in a siege");
  r(/Carthage comes (\d+) stronger/g, `${F} +$1`); r(/before Carthage lands/g, "before somebody comes to take the city from you"); r(/when Carthage lands/gi, "when the exiles land"); r(/threatens nobody but Carthage/g, "threatens nobody at your table"); r(/talks to Carthage|talking to Carthage/g, "writing to the exiles");
  r(/and Carthage(?=<|$)/g, "and the exiles"); r(/taken Carthage((?:&amp;|&)#39;|')s gold/g, "taken the exiles$1 gold"); r(/took Carthage((?:&amp;|&)#39;|')s gold/g, "took the exiles$1 gold"); r(/let Carthage in/g, "let the exiles in"); r(/Carthage had gone home without him/g, "The exiles had gone home without him"); r(/a (house|friend) (in|at) Carthage/g, "a $1 in Corinth"); r(/Carthage took the city/g, "The exiles took the citadel");
  r(/They(&#39;|')re shouting for/g, "They$1re shouting for");
  r(/you(&#39;|')d been a clerk once and had made mistakes/g, "you$1d been let out of your rooms late, and had made mistakes"); r(/that you(&#39;|')d been a clerk, and that/g, "that you$1d been brought up in a cupboard, and that");
  r(/He had been a clerk\. He ruled Syracuse for \w+ years?/g, `His father left him Syracuse. He ruled it for ${count(years(s.t))} year${years(s.t) > 1 ? "s" : ""}`); r(/<p>A clerk\.<\/p>/g, "<p>Your father's son.</p>"); r(/The clerk(&#39;|')s tablet/g, "The writing tablet");
  r(/<small>Carthage<\/small>/g, "<small>in the city</small>"); r(/The rise\. /g, ""); r(/You became this on the way up/g, "You became this in your father's house");
  r(/Year two: what is it for\?/g, "The second year: what is it for?"); r(/Year three: what is it for\?/g, "The seventh year: what is it for?");
  r(/(?:Real|Inspired by): Borrowed for this reign/g, "Borrowed for this reign");
  if (H.heirlooms(s).some((id) => H.bondOf(s, id) === "loose")) r(/Nobody looks ready to turn, so it can wait\./g, "Nobody looks ready to turn yet, but your father&#39;s bonds are loosening.");
  if (them) { r(/([a-z,;] )The exiles/g, "$1the exiles"); r(/The exiles( |<\/i>|<\/b>)lands\b/g, "The exiles$1land"); r(/The exiles( <\/i>)lands\b/g, "The exiles$1land"); r(/The exiles would bring\. He lands/g, "The exiles would bring. They land"); r(/the exiles would bring\. He lands/g, "the exiles would bring. They land"); r(/, he(&#39;|')ll try the weakest place/g, ", they$1ll try the weakest place"); r(/If the exiles came today/g, "If the exiles came today"); r(/Each season he(&#39;|')d bring/g, "Each season they$1d bring"); r(/against his <b>/g, "against their <b>"); r(/<p>(<b>\d+ strong\.<\/b>) He lands/g, "<p>$1 They land"); }
  r(/The clerk(&#39;|')s tablet/g, "The writing tablet"); r(/you began as a clerk/g, "you came late to your letters"); r(/you held out until the ships went home/g, "you held out for a year in the citadel"); r(/three breaches and the city falls/gi, "Three breaches and the citadel falls"); r(/Three, and Syracuse falls/g, "Three, and the citadel falls");
  return x;
}
UI.it = {
  on: H.on, key: "adamant-second-1", kind: "realm",
  spotName: () => null, pin: () => null, town, season, fate, why, words,
  lede: (s, k) => (s.t === 0 ? `<p class="lede"><b>Keep what your father left you.</b> You have his ships, his money, his citadel and his men. You win if you still hold the citadel eleven years from now, in the summer of 356 BC. Your father's men do as they're told, for the present.</p>${bonds(s, k)}` : ""),
  foe: (s) => (s.landed ? `<i class="wide">${G.foe(s)}. </i>Breaches ${s.breaches} of 3` : `<i class="wide">${G.foe(s)} </i>land${plural(s) ? "" : "s"} in ${s.landing - s.t}`),
  foeFace: (s) => (plural(s) ? "callippus" : H.leader(s)),
  you: (s) => ({ name: "Dionysius", what: s.t < 8 ? "Tyrant of Syracuse, and so was your father." : "Tyrant of Syracuse.", line: s.flags.did?.king ? "There's a law now that says what you may do. You signed it." : "You make very good chairs." }),
  about: () => "",
  tip: (s, key) => {
    const [k, a, b] = key.split("|");
    if (k === "link" && a === "father") { const id = b, l = id && s.men[id] ? G.links(s, id).find((x) => x.kind === "father") : null; return `<h4>Your father's bond${id && MEN[id] ? `: ${G.short(id)}` : ""}</h4><p>${l ? l.why : "Each man your father left you is held by something your father did. It counts the way a debt or an oath does, and it loosens by 1 a season. A marriage, an oath or his son stops it for as long as that holds. A favour stops it for one season."}</p>`; }
    if (k === "storm" && !s.landed) return `<h4>${G.foe(s)}</h4><p><b>${s.storm} strong.</b> ${plural(s) ? "Every man your father drove out has friends, and so will every man that you do. They'll" : "He'll"} land in ${dateOf(s.landing).toLowerCase().replace("bc", "BC")}, ${count(s.landing - s.t)} season${s.landing - s.t === 1 ? "" : "s"} from now.</p><p>Men you exile make them stronger. If the people are at 4 or less when they land, the city helps them. At 8 or more it stays at home.</p>`;
    if (k === "storm") return `<h4>${G.foe(s)}</h4><p><b>${s.storm} strong.</b> He has the city, and you have the citadel. Hold until ${dateOf(G.endAt(s)).toLowerCase().replace("bc", "BC")}. Three breaches and it falls.</p><p>Attack his camp with army and general of ${G.campNeed(s)}, or outlast him.</p>`;
    if (k === "town" && a !== "syracuse") return `<h4>${TOWNS[a].name}</h4><p>${{ you: `Yours, from your father. ${TOWNS[a].silver ?? 0} silver a season.`, carthage: ["motya", "panormus"].includes(a) ? "Carthaginian." : `Gone over to ${G.foe(s)}.` }[s.towns[a].holder as "you"] ?? "Free."}</p>`;
    return null;
  },
  pic: () => "warship",
  act: () => {},
  title: (old, k) => `<div class="screen title heirtitle"><div class="titleart"><i class="hairline"></i><img class="bigsword" src="${swordArt}" alt="">${k.face("you", "free")}</div><div class="titletext"><h1>The Sword of Damocles</h1><p class="kick">The younger Dionysius</p><p class="epi">His father used to say that he'd left him an empire fastened with adamantine bonds. In ninety days of drinking they had gone soft, like iron in a fire.<small>After Plutarch, Dion 7</small></p>
<p>Your father kept you in a locked room, where you made furniture. Now he's dead, and you have Syracuse. The men at your table were his men. They'll obey you for a while. Make them yours before that wears off, and decide what to do about Dion, who's better at this than you are.</p>
<div class="starts">${old && !old.over ? `<button class="go" data-do="resume"><b>Go back to your reign</b><span>${dateOf(old.t)}</span></button>` : ""}<button class="${old && !old.over ? "" : "go"}" data-do="begin|learn"><b>A first reign</b><span>Starts small, and adds one thing at a time. A little easier.</span></button><button data-do="begin|tyrant"><b>Tyrant</b><span>Everything from the first day.</span></button><button data-do="begin|damocles"><b>Under the sword</b><span>For people who've won.</span></button></div><p class="small">A test of a second ruler, about an hour long. It plays by the same rules as the main game, with one new one. Hover over anything, or hold it on a phone, to see what it means.</p></div></div>`,
  start: (a) => H.newGame(Math.floor(Math.random() * 1e9), a as Mode, a === "learn"),
  goOn: () => null, begin: () => {},
};
