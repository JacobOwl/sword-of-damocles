// Every word on the screen that means something has a tip here. Ladders show where you stand.
import * as G from "../core/engine.ts";
import { MEN, POSTS, TRAITS, WANTS, YOURS, YOU, TOWNS, MOODS, dateOf } from "../core/data.ts";
import * as C from "../core/clear.ts";
import type { State, Skill, Link } from "../core/types.ts";

export const esc = (x: unknown) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const p = (x: string) => `<p>${x}</p>`;
const ladder = (rows: [string, string][], at: number) => `<ul class="ladder">${rows.map(([a, b], i) => `<li${i === at ? ' class="at"' : ""}><b>${a}</b><span>${b}</span></li>`).join("")}</ul>`;
const sum = (rows: { label: string; n: number }[], total?: string) => `<ul class="sum">${rows.map((r) => `<li><span>${esc(r.label)}</span><b>${G.sgn(r.n)}</b></li>`).join("")}${total ? `<li class="tot"><span>${total}</span><b>${rows.reduce((a, r) => a + r.n, 0)}</b></li>` : ""}</ul>`;
const SK: Record<Skill, string> = { war: "Leads armies, holds the walls when Carthage comes, puts down riots.", silver: "How good he is with money. Runs the treasury and the shipyard. Buys what can be bought.", tongue: "Talks to crowds, towns and gods. Feeds and drives the city.", secrets: "Finds plots, and hears what isn't meant to be heard." };
const LINK: Record<Link["kind"], string> = {
  debt: "He owes you. Each debt is one link, and you can call it in: for the truth, for a public step down, for a vote at a trial, or to make him walk out of a plot. Calling it in uses the link up.",
  marriage: "Two links. He married into your house, so his sons are your kin. If his heart ever goes completely, she comes home.",
  oath: "Two links. The great oath: down into the sanctuary of Demeter and Kore, in the goddess's purple, with a torch. A plotter may refuse. Or he may swear, and lie. Real: Callippus swore it to Dion's family, then killed Dion (Plutarch, Dion 56).",
  hostage: "Two links. His son lives at your court. Fast and sure, and he'll never forgive it. Real: Dionysius held towns this way (Diodorus 14.61.6).",
  seat: "One link. He has something to lose. After three seasons he's dug in: better at the work, bigger, and hurt if you move him.",
  father: "What your father held him by, one link for each point. It loosens by 1 a season until you tie him yourself.",
  fear: "One link for every 3 dread, on every man at once. The brave feel one less. When dread fades, it lets go of everyone at once.",
};
const at = (n: number, cuts: number[]) => cuts.filter((c) => n >= c).length;

/** Rule words that have no number of their own. */
const TERM: Record<string, [string, string]> = {
  links: ["Links", "What holds a man to you besides his heart: debts, a marriage, the oath, his son, his seat, and fear. Each counts from 1 to 3. When his heart and his links together come to nothing, he starts a plot or joins one."],
  heart: ["His heart", "How he feels about you, from −5 to 5. Everything you do to him moves it, and he remembers what it was. You see it as a word, and once dread is 4 or more he hides it."],
  clue: ["Clues", "Something somebody saw. Each fits some men and not others, and the plot page counts how many fit each man. They come from your spymaster, from gossips, and from jobs on the map. A clue bought from a man who hates you may be false."],
  order: ["Your order", "One a season, for the whole table: honour a man, bind him, try him, kill him, or fill an empty chair. Calling in a debt doesn't use it."],
  bind: ["Win him", "Ways to tie him to you: a favour, a marriage, an oath, his son. Each adds links, and warms him or doesn't. It takes your one order for the season."],
  pull: ["He owes you", "He owes you, so ask for something: the truth, or that he turn an honour down, or that he leave a plot tonight. Each uses up one debt. It doesn't take your order."],
  break: ["Get rid of him", "A trial, a quarrel, the loss of his honours, or the knife. The others watch what you do to him. It takes your one order for the season."],
  brides: ["Marriages", "There are two girls of your family old enough to marry, for the whole reign. Marriage is two links that nothing but his own hatred breaks."],
  seat: ["Taking his seat", "He goes back to having nothing to do. A man with nothing to do cools towards you each season, and he loses the link that his seat gave him."],
  sparta: ["Sparta", "Aristus speaks for Sparta. If he does you a favour he'll be back for his payment, and whether you paid it decides what his ships do when Carthage lands."],
  closer: ["Closer to you", "He starts with a warmer heart, so it takes less to hold him."],
  own: ["What you are", "You keep this for the whole reign. It changes one rule in your favour. Click your own face at any time to read it again."],
  kin: ["Kin", "The family of a man you had killed. Each family adds 1 to every plot against you, until you make peace with it."],
  vote: ["A vote", "At a trial every man at the table votes, and the people vote once if they like you. You need more than half. A man who owes you will vote as he's told, and some can be bought for 2 silver."],
};
/** What moved a number when the last season ended, from the season's own report. */
const moved = (s: State, label: string) => {
  const rows = s.steps.flatMap((x) => (x.delta ?? []).flatMap((d) => { const m = new RegExp(`^${label} ([+−])(\\d+)`).exec(d); return m ? [{ label: x.title, n: (m[1] === "+" ? 1 : -1) * +m[2] }] : []; }));
  return rows.length ? p("<b>Last season</b>") + sum(rows.slice(0, 7)) : "";
};

/** Where a number goes if you end the season now, and why. */
const going = (s: State, k: C.Counted) => { if (s.phase !== "plan") return ""; const f = C.forecast(s)[k]; return f.why.length ? p("<b>If you end the season now</b>") + sum(f.why, "In all") : ""; };
const date = (t: number) => dateOf(t).replace(/^./, (c) => c.toLowerCase());
export function tip(s: State | null, key: string): string {
  const [k, a, b] = key.split("|");
  const h = (x: string) => `<h4>${esc(x)}</h4>`;
  if (k === "skill") return h(G.SKILL_NAME[a as Skill]) + p(SK[a as Skill]) + p("From 0 to 5. A job needs skill plus any silver you put behind it.");
  if (k === "trait") return h(TRAITS[a].name) + p(esc(TRAITS[a].does));
  if (k === "mood") return h(MOODS[a].name) + p(esc(MOODS[a].does) + ".") + p("He broke, and he acts for himself now. Win his heart back above nothing and it passes.");
  if (k === "yours") return h(YOURS[a].name) + p(esc(YOURS[a].does)) + p("<i>You became this on the way up.</i>");
  if (k === "want") return h(`Wants: ${WANTS[a as "glory"].name.toLowerCase()}`) + p(`<b>Warms him:</b> ${WANTS[a as "glory"].good}`) + p(`<b>Turns him:</b> ${WANTS[a as "glory"].bad}`);
  if (k === "wantq") return h("Nobody knows what he wants") + p("Watch him, or call in a debt for the truth.");
  if (k === "link") return h(({ debt: "A debt", marriage: "Marriage", oath: "The great oath", hostage: "His son", seat: "His seat", fear: "Fear", father: "Your father's bond" } as any)[a]) + p(LINK[a as "debt"]);
  if (k === "source") return h(a === "history" ? "This one is real" : "Invented") + p(a === "history" ? `The story is in ${esc(b.replace(/\.$/, ""))}. Who plays the part here, and every number, is ours.` : "Made up for the game, in keeping with the time.");
  if (k === "text") return p(esc(a));
  if (k === "term" && TERM[a]) return h(TERM[a][0]) + p(TERM[a][1]);
  if (!s) return "";
  const guard = G.guardNow(s);
  switch (k) {
    case "silver": return h("Silver") + p("Pays for walls, ships, soldiers, favours and votes. If it runs out, soldiers go home.") + (going(s, "silver") || p("Each season:") + sum(G.income(s), "Comes in")) + moved(s, "Silver");
    case "people": return h("The people") + ladder([["0 to 2", "They hate you. Guard −2."], ["3 to 4", "Sullen."], ["5 to 7", "They'll vote your way at a trial."], ["8 to 10", "They love you. Guard +2, and it fades fast."]], at(s.people, [3, 5, 8])) + p("Bread and mercy raise it. Taxes and blood lower it.") + going(s, "people") + moved(s, "People");
    case "dread": return h("Dread") + ladder([["0 to 2", "Nobody's afraid. Men say what they think."], ["3 to 5", "One link of fear on every man. From 4 they choose their words, and you can't read them."], ["6 to 8", "Two links on every man. From 7, everyone says he's devoted."], ["9 to 10", "Three links. Nobody tells you anything true."]], at(s.dread, [3, 6, 9])) + p("Fear holds, and fear hides. It also fades by 1 every winter.") + going(s, "dread") + moved(s, "Dread");
    case "walls": return h("Walls") + p(`${s.walls} of 20. Himilcon will come at the walls, the harbour or the field each season. The man in the seat adds his War.`) + p("Real: 27 kilometres of wall, thrown up by 60,000 men (Diodorus 14.18).").replace("27 kilometres of wall, thrown up", "the great wall on Epipolae was thrown up") + going(s, "walls") + moved(s, "Walls");
    case "ships": return h("Ships") + p(`${s.ships} of 20. They hold the Great Harbour when Carthage lands. The admiral adds his War.`) + going(s, "ships") + moved(s, "Ships");
    case "army": return h("Army") + p(`${s.army} of 20. Takes towns, holds the field in the siege, and burns his camp if it's big enough. Each 4 cost a silver a season.`) + going(s, "army") + moved(s, "Army");
    case "guard": return h("Your guard") + p("What stands between you and a knife.") + sum(G.guardParts(s), "Tonight") + p("If the plot is stronger than this at season's end, they come.");
    case "plot": { if (!s.plot) return h("No plot that you know of") + p("A man starts one when his heart and his chain together run out."); const q = G.plotGuess(s); return h("The plot") + p(`${q.lo === q.hi ? `<b>${q.lo}</b> strong` : `Somewhere from <b>${q.lo}</b> to <b>${q.hi}</b> strong`}, against your guard of <b>${guard}</b>.`) + p(q.by ? `The count comes from ${q.by === "you" ? "you" : G.short(q.by)}, on the spies. The better his Spying, the closer the count, if he's telling you the truth.` : "Nobody is on the spies, so this is a wide guess. A good spymaster would narrow it.") + p("Its strength is the might of every man in it, plus their silver. It can grow by a man before winter does. Send a plotter out of the city and he can't strike this season."); }
    case "heart": { const id = a, r = G.reading(s, id); return h(`${G.short(id)}: ${r.label}`) + ladder([["Hates you", "−5 to −3. Even a heavy chain may not hold him."], ["Bitter", "−2 to −1. Needs a link or two."], ["Unsure", "0 to 1."], ["Loyal", "2 to 3."], ["Devoted", "4 to 5. He'd stand in front of the blade."]], r.tone === "mask" ? -1 : ["Hates you", "Bitter", "Unsure", "Loyal", "Devoted"].indexOf(r.label)) + p(r.sure ? "You know this for certain." : r.tone === "mask" ? "He's too afraid to say. This is only what he shows you." : "This is how he seems. One man at your table is a very good liar."); }
    case "risk": { const r = C.risk(s, a), ls = G.links(s, a); return h(`${G.short(a)}: ${C.RISK[r.k].toLowerCase()}`) + p(`Add what he feels to what ties him. At <b>${r.need} or more</b> he's held. Below that he'll join a plot.`) + `<ul class="sum"><li><span>What he feels${r.masked ? ", hidden by fear" : ""}</span><b>${G.sgn(r.lo)} to ${G.sgn(r.hi)}</b></li>${ls.map((l) => `<li><span>${esc(l.name)}</span><b>${G.sgn(l.n)}</b></li>`).join("")}<li class="tot"><span>In all</span><b>${r.lo + r.chain} to ${r.hi + r.chain}</b></li></ul>` + p(r.need > 2 ? "He wants your chair, so he needs more than other men." : "A man who secretly wants your chair needs more than this. So does a man whose friends are plotting."); }
    case "might": return h("Might") + p("How big he is in the city: his friends, his soldiers, the crowd at his door. It adds to your guard if he's at your door, and to the plot if he's in one.") + p("Winning things for you makes it grow.");
    case "chain": return h(`What holds ${G.short(a)}`) + sum(G.links(s, a).map((l) => ({ label: l.name, n: l.n })), "Links") + p("Add what he feels about you. At 2 or more he's held. Below that he'll join a plot. You can see what ties him, and you have to guess what he feels.");
    case "post": { const d = POSTS.find((x) => x.id === a)!; const y = s.attacks.find((x) => x.on === a), df = y ? G.defence(s, y.on) : null; return h(d.name) + p(`${d.seat}. ${C.rule(a)}`) + (G.occupant(s, `post:${a}`) ? "" : p("Nobody is in this seat, so nothing comes of it.")) + (y && df ? p(`<b>${G.foe(s)} comes here with ${y.force}. You have ${df.total}.</b>`) : ""); }
    case "town": { const t = TOWNS[a], st = s.towns[a]; return h(t.name) + p({ you: "Yours.", ally: s.landed ? "Your ally. Pays 1 silver." : `Your ally. Pays 1 silver. When Carthage lands it stays only if the people are at 6 or more. They're at ${s.people} now.`, free: "Free, and nervous.", tribute: "Pays tribute to Carthage.", carthage: "Carthaginian.", exiles: "Held by the horsemen who tried to kill you." }[st.holder]) + (t.need && st.holder !== "you" ? p(`Army and general together need <b>${G.townNeed(s, a)}</b>.${t.talk ? ` An envoy needs <b>${G.talkNeed(s, a)}</b>.` : ""}`) : "") + (t.blocks ? p(`If it's yours when Carthage lands, ${G.foe(s)} loses ${t.blocks} men's strength getting past it.`) : ""); }
    case "storm": return h(`${G.foe(s)}, general of Carthage`) + p(`<b>${s.storm} strong.</b> ${s.landed ? `He's here. Hold until ${date(G.endAt(s))}. Three breaches and the city falls.` : `He lands in ${date(s.landing)}, ${s.landing - s.t} seasons from now.`}`) + p(s.landed ? `Break his camp with army and general of ${G.campNeed(s)}, or outlast him.` : "Towns in his way slow him. Men you exile join him.") + p("Real: he came in 396 BC, and plague took his camp (Diodorus 14.54 to 14.75).");
    case "season": return h(dateOf(+a)) + p(+a === s.landing ? `${G.foe(s)} lands.` : +a === s.t ? "Now." : +a < s.t ? s.story.filter((x) => x.t === +a && x.big).map((x) => esc(x.text)).join("<br>") || "A quiet season." : +a > s.landing ? "The siege." : `${+a - s.t} season${+a - s.t > 1 ? "s" : ""} from now.`);
    case "breach": return h("Breaches") + p("Three, and Syracuse falls.");
    case "you": return h("You") + p(s.traits.map((t) => `<b>${YOURS[t].name}.</b> ${YOURS[t].does}`).join("<br>") || "A clerk.") + p("You can be sent anywhere too. Leave the city and your guard drops by 3.");
  }
  return "";
}
void MEN; void YOU;
