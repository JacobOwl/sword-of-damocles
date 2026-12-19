// Writes docs/drafts/wordings-variants.md from the drafts (docs/drafts/wordings-variants.json) and the counts
// (counts.json, from count-repeats.ts and group-lines.ts). Safe to rerun: the same inputs give the same file.
//   node docs/drafts/wordings-variants/build-md.ts
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const V = JSON.parse(readFileSync(join(here, "..", "wordings-variants.json"), "utf8"));
const C = JSON.parse(readFileSync(join(here, "counts.json"), "utf8"));
const T: Record<string, any> = Object.fromEntries(C.templates.map((t: any) => [t.id, t]));

// The line as the game writes it now, with its slots. Keys split by direction share the parent's count when the
// counter could not tell the halves apart (the power line: its +1 and -1 both count as "N").
const NOW: Record<string, [string, string]> = {
  factionPower_up: ["{Faction} power +N (now N, {Band}).", "factionPower"],
  factionPower_down: ["{Faction} power -N (now N, {Band}).", "factionPower"],
  factionSours: ["{Faction} sour to {Mood}.", "factionSours"],
  factionWarms: ["{Faction} warm to {Mood}.", "factionWarms"],
  opinionFalls: ["{Name}'s opinion of you falls to N.", "opinionFalls"],
  opinionRises: ["{Name}'s opinion of you rises to N.", "opinionRises"],
  holdStrength: ["{Whose} hold on {seat}: {Dug}.", "holdStrength"],
  grudge: ["{Name} holds a grudge: {reason}.", "grudge"],
  petitionUnanswered: ["{Name}'s petition goes unanswered.", "petitionUnanswered"],
  agendaStep: ["{Faction} complete a step of {Agenda}: {Step}.", "agendaStep"],
  rumorSpreads: ["Stories about you spread among {faction}.", "rumorSpreads"],
  assemblyVote_keeps: ["The assembly votes on {seat}: {tally}. {Winner} keeps it.", "assemblyVote_keeps"],
  assemblyVote_wins: ["The assembly votes on {seat}: {tally}. {Winner} wins it.", "assemblyVote_wins"],
  carthageAnger_up: ["Carthage's anger rises to N of N.", "carthageAnger_up"],
  carthageAnger_down: ["Carthage's anger falls to N of N.", "carthageAnger_down"],
  carthageBlocMood_up: ["In Carthage, {bloc} warm to {Mood}.", "carthageBlocMood_up"],
  carthageBlocMood_down: ["In Carthage, {bloc} sour to {Mood}.", "carthageBlocMood_down"],
  gathersFollowing: ["{Name} gathers a following.", "gathersFollowing"],
  factionBand_dominant: ["{Faction} become Dominant (power N).", "factionBand_dominant"],
  factionBand_again: ["{Faction} are a force again (power N).", "factionBand_again"],
  factionBand_margins: ["{Faction} fall to the margins (power N).", "factionBand_margins"],
  householdDeath: ["{Name} died, aged {age}.", "householdDeath"],
  petitionsForOffice: ["{Name} petitions you for {seat}.", "petitionsForOffice"],
  carthageTrade: ["Carthage's ships trade along the coasts. (+{silver} silver to Carthage's treasury.)", "carthageTrade"],
  speaksForYou: ["{Name} speaks for you among {faction}.", "speaksForYou"],
  youHoldSeat: ["You hold {seat}.", "youHoldSeat"],
  warnMoney: ["Whispers: Money is moving to men who have no reason to love you. / Whispers: Someone is paying the debts of men who hate you.", "warnMoney"],
  lawProposed: ["You put {law} to the assembly. For: {for}. Against: {against}.", "lawProposed"],
  armyLoses: ["{Army} loses {men} (now {left}).", "armyLoses"],
  holdsSeat: ["{Name} holds {seat}.", "holdsSeat"],
  watchersFollow: ["Your watchers follow {name}.", "watchersFollow"],
  leavesWithoutWord: ["{Name} leaves without a word. {He} will be back for {seat}.", "leavesWithoutWord"],
  thinkNoWorse: ["{Faction} can think no worse of you. Rebellious, they put their weight behind any plot against you.", "thinkNoWorse"],
  heldUnderGuard: ["{Name} is held under guard.", "heldUnderGuard"],
  carthageYards: ["Carthage's yards build warships and transports. (Carthage's fleet is now {ships}.)", "carthageYards"],
  tributeReaches: ["The tribute of {count} Sicilian towns reaches Carthage.", "tributeReaches"],
  guardsTake: ["Your guards take {name}.", "guardsTake"],
  lawPasses: ["The assembly passes {law}.", "lawPasses"],
  carthageHires: ["Carthage sends men with silver to hire soldiers abroad. ({men} hired.)", "carthageHires"],
  grainShips: ["Grain ships come in from abroad.", "grainShips"],
  carthageHolds: ["Carthage sends men to hold {town}.", "carthageHolds"],
  guardCitizenship: ["{Name} demands citizenship for the guard.", "guardCitizenship"],
  carthageGoal: ["Carthage's council turns to a new goal: {Goal}. {GoalText}", "carthageGoal"],
  willNotAskAgain: ["{Name} will not ask you for {seat} again.", "willNotAskAgain"],
  loanAsk: ["{Asker} asks a loan from the treasury, at no interest, between friends.", "loanAsk"],
  waitsInWings: ["{Name} would be your rival, and waits in the wings.", "waitsInWings"],
  armyMarches: ["{Army} marches from {from} to {to} ({days} days).", "armyMarches"],
  becomesRival: ["{Name} becomes your rival ({Scar}).", "becomesRival"],
  holdBack: ["{Faction} hold back from {Agenda} while they are {Mood}.", "holdBack"],
  townLean_up: ["{Town} warms to you (lean +N).", "townLean_up"],
  townLean_down: ["{Town} cools toward you (lean -N).", "townLean_down"],
  isDead: ["{Name} is dead.", "isDead"],
  followingGrows: ["{Name} {did something}. His following grows. (the second sentence)", "followingGrows"],
  outOfPlot: ["{Name} is out of a plot.", "outOfPlot"],
  factionComesBefore: ["{Leader} comes before you for {faction}. They are done with complaining: they want silver for their own, now, or they will look for another master.", "factionComesBefore"],
  rumorSetsAgainst: ["A story goes round that sets {name} and {other} against each other.", "rumorSetsAgainst"],
  inNoPlot: ["{Name} is in no plot. No grudges.", "inNoPlot"],
  standingSuffers: ["{Name}'s standing suffers.", "standingSuffers"],
  execute: ["You have {name} put to death.", "execute"],
  pardon: ["You pardon {name}.", "pardon"],
  rankChange_up: ["{Name} rises to rank N, {Title}.", "rankChange_up"],
  rankChange_down: ["{Name} falls to rank N, {Title}.", "rankChange_down"],
  watchersNothing: ["Your watchers learn nothing about {name}.", "watchersNothing"],
  politicalRival: ["{Name} becomes a political rival ({type}). {He} wants your place, not your life.", "politicalRival"],
  warWeariness_up: ["{Who}'s war weariness rises to N of N.", "warWeariness_up"],
  warWeariness_down: ["{Who}'s war weariness falls to N of N.", "warWeariness_down"],
  newScar: ["{Name} carries a new scar: {Scar}.", "newScar"],
  outsideWalls: ["{Name} is outside the walls.", "outsideWalls"],
  carthageLibyans: ["Carthage calls up its Libyan subjects. ({men}.)", "carthageLibyans"],
  envoyAbroad: ["{Name} sails as your envoy to {power}. {He} will be away a season.", "envoySparta"],
};
const SHORT: Record<string, [string, string]> = {
  short_inNoPlotGrudges: ["{Name} is in no plot. Grudges: {every grudge, repeats and all, up to a dozen}.", "inNoPlotGrudges"],
  short_hadEnough: ["{Victim} has had enough of what you do to {him}. {He} goes to {ally} and asks {him} to hear {his} case before the assembly. Now two men are working together, because of you.", "hadEnough"],
  short_factionComesBefore: ["{Leader} comes before you for {faction}. They are done with complaining: they want silver for their own, now, or they will look for another master.", "factionComesBefore"],
  short_noLongerHides: ["{Riser} no longer hides it: {he} wants your place, and a faction stands behind {him}. Each year from now on {he} will make a move of {his} own.", "noLongerHides"],
  short_seatNoLongerAnswers: ["{Name} holds {seat} now, and it no longer answers to you. What he does with it from now on, he does for his own.", "seatNoLongerAnswersR"],
  short_lawProposed: ["You put {law} to the assembly. For: {for}. Against: {against}.", "lawProposed"],
  short_assemblyVote: ["The assembly votes on {seat}: {Name} N, You N. {Name} keeps it.", "assemblyVote"],
  short_thinkNoWorse: ["{Faction} can think no worse of you. Rebellious, they put their weight behind any plot against you.", "thinkNoWorse"],
  short_audit: ["{Speaker} asks the assembly to audit the city's accounts: where the silver went, and who had it. Everyone knows whose accounts {he} means.", "audit"],
  short_armyMarchesVia: ["{Army} marches from {from} to {to} (N days, on the way to {dest}).", "armyMarchesVia"],
  short_armyLoses: ["{Army} loses about N men (now about N men).", "armyLoses"],
  short_factionPower: ["{Faction} power +N (now N, {Band}).", "factionPower"],
  short_carthageAnger: ["Carthage's anger rises to N of N.", "carthageAnger_up"],
  short_letsGoGrudge: ["{Name} lets go of a grudge ({reason}, N/N).", "letsGoGrudge"],
  short_blocsCloseRanks: ["In Carthage, the blocs close ranks: the tyrant now holds N towns of Sicily. Each bloc will go to war a point sooner, and hire more men when it does.", "blocsCloseRanks"],
  short_pursesThinner: ["The rich families' purses are thinner: {what} brings in N silver, not N.", "pursesThinner"],
  short_carthageReadies: ["Carthage readies its fleet: about N men under {Name} will land in Sicily next season.", "carthageReadies"],
  short_agendaStep: ["{Faction} complete a step of {Agenda}: {Step}.", "agendaStep"],
  short_namedDoneWaiting: ["Named: {Leader} is done waiting. {His} plot has not grown in N seasons, and {he} means to strike at the end of next season with what {he} has. The names now spoken: {names}.", "namedDoneWaiting"],
  short_holdStrength: ["{Whose} hold on {seat}: {Dug}.", "holdStrength"],
};
// Keys where I suggest one fixed wording rather than rotating: lines a player scans for a number or a state.
const FIXED = new Set(["factionPower_up", "factionPower_down", "opinionFalls", "opinionRises", "holdStrength", "carthageAnger_up", "carthageAnger_down", "townLean_up", "townLean_down", "warWeariness_up", "warWeariness_down", "armyLoses"]);
// Wordings in a voice like Diodorus's (marked in the table).
const D = /^(Slanders|Men flock|The assembly confirms|The people vote|In Carthage, anger|In Carthage, tempers|Across the sea|The families mourn|.* begs |.* pleads your cause|You lay |.* loses .*, and .* are left|You set spies|.* departs in silence|.* wholly estranged|At Carthage they build|You have .* arrested|The people approve|Carthage sends recruiters|The Carthaginians|.* takes it ill|.* resolves to seek|.* begs a loan|.* is now your open enemy|Thus |By this |.*, for .*, declares|By a slander|Your watchers find .* innocent|You put .* to death|You show .* mercy|.* contends with you|.* longs for an end|.* takes heart again|Carthage enrolls|You send .* across the sea)/;

// ---- the hand-written parts (numbers from count-repeats.ts: seasons where both lines were said about the same
// person, or both appeared at all for factions and Carthage; per game, Second island test / Test 5) ----
const SAME: string[] = [
  "**An arrest, told twice:** \"Your guards take Leptines.\" then \"Leptines is held under guard.\" 5.6 / 2.2 a game. Then often \"Leptines is out of a plot.\" in the same season (3.9 / 1.3).",
  "**A death, told twice:** \"You have Leptines put to death.\" then \"Leptines is dead.\" 3.4 / 1.6 a game. When the arrest and the execution fall in one season, one man gets four lines: taken, held, put to death, dead (2.2 / 1.0).",
  "**A refusal, told up to five times:** \"Hipparinus petitions you for the generalship.\", \"Hipparinus's petition goes unanswered.\", \"Hipparinus's opinion of you falls to -1.\", \"Hipparinus leaves without a word. He will be back for the generalship.\" The unanswered petition and the fall in opinion come together 10.2 / 3.1 times a game. A second refusal adds \"holds a grudge: you refused him the generalship twice, the second time in public\", \"will not ask you for the generalship again\", \"becomes your rival (Humiliated)\" and \"carries a new scar: Humiliated\" (each pair 0.6 to 1.5 a game).",
  "**The guard's demand, told up to three times:** \"Aristotle the Spartan demands citizenship for the guard.\", \"Aristotle the Spartan's petition goes unanswered.\" (2.1 / 3.8 a game) and the guard's agenda step \"The guard complete a step of Citizens of Syracuse: Demand.\" in the same season (2.4 a game in Test 5).",
  "**One rumour, two lines:** \"A story goes round that sets Nicoteles and Theodorus against each other.\" then \"Nicoteles's standing suffers.\" 4.6 / 0.7 a game.",
  "**One watch, two lines:** \"Your watchers follow Damon the smith.\" then \"Damon the smith is in no plot. No grudges.\" 2.2 / 0.7 a game.",
  "**One seat, three lines:** \"The assembly votes on the generalship: You 2, Leptines 3. Leptines wins it.\", \"Leptines holds the generalship.\" and \"Leptines holds the generalship now, and it no longer answers to you. ...\" about 0.8 to 1.0 a game for each seat.",
  "**An escape, told twice:** \"Theodorus slips through your guards and flees the city.\" then \"Theodorus is outside the walls.\" 1.6 / 0.6 a game, often with \"carries a new scar: Hunted\" too (1.0 / 0.4).",
  "**A pardon, told two or three times:** \"You pardon Andron.\", \"Andron is no longer your rival.\" (1.0 / 0.7) and \"Andron lets go of a grudge ...\" (0.4 in Test 5).",
  "**A law, before and after:** \"You put a levy on the rich families to the assembly. For: ... Against: ...\" then \"The assembly passes a levy on the rich families.\" in the same season, 2.5 / 1.2 a game.",
  "**Rebellious, said twice in one line:** \"The rich families can think no worse of you. Rebellious, they put their weight behind any plot against you.\" 4.1 a game. It fires when something sours a faction that is already Rebellious, which the sim counts as a cost that changed nothing (35.8 a game in Test 5 with the simple bot, over its limit of 10).",
  "**Carthage's levy and its cost:** \"Carthage calls up its Libyan subjects.\" and \"In Carthage, the Libyan subjects sour to Angry.\" come together every time (2.5 / 1.1 a game).",
  "**A favour and its result:** \"Philistus speaks for you among the rich families.\" then \"The rich families warm to Uneasy.\" 2.3 a game in the Second island test.",
  "**Opinion up and down in one season:** \"Leptines's opinion of you falls to -1.\" and \"Leptines's opinion of you rises to 0.\" for the same man in one season, 4.2 / 1.4 a game. One line with the net change would do.",
  "**A hold up and down in one season:** \"Leptines's hold on the fleet: Dug in.\" and \"Leptines's hold on the fleet: Settled.\" in one season, 1.0 a game in Test 5. Only where it ends matters.",
  "**A feud, three lines:** \"You have Hipparinus put to death.\", \"Theste holds a grudge: you executed her kin Hipparinus.\" and \"Theste swears that Hipparinus's death will not be forgotten. The feud passes to her.\" 0.45 a game in Test 5.",
];
const WIRING: string[] = [
  "**A whole-line picker.** data/wordings.json adds one sentence after a fixed first sentence (src/core/vary.ts, flavored). These drafts replace the whole line, so they need a sibling function that picks a wording by the same hash (seed, season, key: no dice, replays stay exact) and keeps the plain line as the log entry's stock.",
  "**Readers that look at the words.** These read a line's text and would miss a reworded line unless they read its stock: src/core/chronicle.ts (NOISE, TURN, SKIP, the family-death pattern, \"He wants your place, not your life\"), data/story-shapes.json, data/carthage-chronicle.json (Carthage's trade, yards, hiring, Libyans, goals, army losses), ui/components/changed.ts (\"You hold \", \" holds the generalship.\", \" is dead.\"), ui/views/story.ts (up or down by \"rises\", \"warm\", \"falls\", \"sour\"), src/core/board.ts (the hold line), src/core/fork.ts (the status lines), the story-metrics scripts, and tests/council-fixes.test.ts, which checks that a line starts with its stock.",
  "**New slots.** {opinion}, {anger}, {weariness} (a word for the level), {dug} in small letters, {Band}, {Whose}, and pronoun slots where the code writes \"His\" whatever the person (\"His following grows.\" for a woman, the same fault as the Theste line in the November 27 report).",
  "**\"Sour to Content\".** When a Loyal faction drops to Content the line says it \"sours\", which reads as worse than it is. The new wordings (\"cool to\", \"turn\") avoid it.",
  "**The existing add-on sentences.** Several lines here already have an added sentence in data/wordings.json (petitions, followings, rumours, coin, laws, Carthage's trade). Running both makes the line longer; I suggest dropping the add-on wherever a line gets a whole-line wording.",
  "**The army march line** keeps its number of days in one wording of four; the other three drop it to stay short. Keep only the one with days if Jacob wants the number in every march line. Every other key keeps the same slots in all its wordings.",
  "**War weariness falling** never happened in these runs (30 seasons); its wordings are there for completeness.",
];
const FIRST: string[] = [
  "**Cut before rewording.** The pairs in part 3 come to roughly 30 lines a game in the Second island test and 14 in Test 5 that tell the player nothing new. Merging them (one line for an arrest, one for a death, one for a refusal) does more for \"glazed over\" than any wording.",
  "**Then the short forms** from part 2 for the lines players scan: power, opinion, anger, holds. One fixed wording each, not a rotation.",
  "**Then rotate the event lines** in part 1, starting with the top dozen: factions souring and warming, grudges, unanswered petitions, rumours, agenda steps.",
  "**Some repeats are the game, not the words.** The guard's citizenship demand comes up 3.9 times a game in Test 5, in every game, and \"can think no worse of you\" fires because actions keep souring a faction that is already Rebellious. New words would only hide those; they need a look at the rules. That is a design call for Jacob, so it is parked here and not in docs/later.md, which other threads are editing.",
];

const esc = (x: string) => x.replace(/\|/g, "\\|");
const pg = (id: string) => { const t = T[id]; return t ? `${t.perGame.second} / ${t.perGame.test5}` : "n/a"; };
const L: string[] = [];
const g = C.games;
L.push(`# Fresh wordings for the lines players see most`, ``);
L.push(`Draft for Jacob, job 11 of the round 3 Duet jobs, 2026-12-19. Nothing here is wired into the game: the wordings are in [wordings-variants.json](wordings-variants.json), in data/wordings.json's shape, and the scripts that counted the lines are in [wordings-variants/](wordings-variants/).`, ``);
L.push(`Jacob's two tests were "too much text, glazed over" and "same actions over and over". This draft answers both: four new wordings each for the 60 lines a player sees most (so they stop reading the same sentence), one shorter rewrite each for the 20 hardest lines (so there is less to read), and a list of places where the game says the same thing twice in one season (so a builder can cut lines, not only reword them).`, ``);
L.push(`## How the lines were counted`, ``);
L.push(`I played the playtest bot's three players (the careful ruler, the patron, the iron hand), 200 games each, 30 seasons a game, on two presets: the Second island test (the recommended game, the one the November 27 story metrics measured) and Test 5: the deeper war (which adds the battle, sea and friends-across-the-sea lines). That is ${g.second.games + g.test5.games} games. Every line the player can see was counted, with names, towns and numbers taken out so that "Leptines's opinion of you falls to -2" and "Nicoteles's opinion of you falls to -1" count as one line. The counts below are **per game**, Second island test first, then Test 5.`, ``);
L.push(`- Second island test: ${g.second.linesPerGame} lines a game, ${g.second.distinctSentences} different sentences across the run.`);
L.push(`- Test 5: ${g.test5.linesPerGame} lines a game, ${g.test5.distinctSentences} different sentences.`);
L.push(`- The dice lines ("Watch a person: rolled 4 + 1 ...") are not covered: the season view hides them unless designer mode is on, and shows "It worked" or "It failed" instead.`);
L.push(`- \`npm run sim -- --preset test5 --seeds 100\` (40 seasons, the simple bot) agrees: no crashes, no broken states, and its most repeated line averages 11.1 times a game, the worst being "Grain ships come in from abroad." 28 times in one game.`, ``);
L.push(`To rerun: \`node docs/drafts/wordings-variants/count-repeats.ts --setup second --games 200 --out /tmp/second.json\`, the same with \`--setup test5\`, then \`node docs/drafts/wordings-variants/group-lines.ts /tmp/second.json /tmp/test5.json > docs/drafts/wordings-variants/counts.json\` and \`node docs/drafts/wordings-variants/build-md.ts\`. Each step gives the same file twice in a row.`, ``);
L.push(`### What I left out of the 60, and why`, ``);
L.push(`The commonest lines of all are bookkeeping: "Silver +2 (now 14)." (134 a game in the Second island test, 60 in Test 5), "Grain +1 months (now 6)." (51 and 17), a town's grain (18 and 14), guard strength, your purse, land. A player scans these for the number, and four ways to say "silver +2" would make the number harder to find, so I left them as they are. The fix for them is fewer lines, not other words: one line per store per season ("Silver: 14, up 3 this season") instead of one line per payment. I counted opinion, power, anger and how firmly a seat is held among the 60, because their words carry meaning the number doesn't, but I mark them as **fixed**: I suggest picking one wording and keeping it, not rotating.`, ``);
L.push(`## Part 1: four new wordings for each of the 60 most repeated lines`, ``);
L.push(`Ranked by how often a player sees the line, averaged over the two presets. Lines that go up or down are split by direction, so some ranks have two rows. **(D)** marks a wording in a voice like Diodorus's. **Fixed** marks a line where I suggest one wording, not a rotation. Every new wording keeps the line's names and meaning; most are shorter.`, ``);
L.push(`| # | Line now | A game (Second / Test 5) | New wordings |`);
L.push(`| ---: | --- | ---: | --- |`);
const ranked = C.templates.filter((t: any) => !t.part).slice(0, 60);
const keysFor = (id: string) => Object.keys(NOW).filter((k) => k === id || k.startsWith(`${id}_`) || (id === "envoySparta" && k === "envoyAbroad"));
let rank = 0;
for (const t of ranked) {
  rank++;
  for (const k of keysFor(t.id)) {
    const [now, cid] = NOW[k];
    const vs = (V[k] as string[]).map((v) => `${esc(v)}${D.test(v) ? " (D)" : ""}`).join("<br>");
    L.push(`| ${rank} | ${esc(now)}${FIXED.has(k) ? " **Fixed**" : ""} | ${pg(cid)} | ${vs} |`);
  }
}
// The friends-across-the-sea line, from Test 5 only (PR #140 found it in nearly every game).
{
  const k = "envoyAbroad", [now, cid] = NOW[k];
  L.push(`| + | ${esc(now)} | ${pg(cid)} | ${(V[k] as string[]).map((v) => esc(v)).join("<br>")} |`);
}
L.push(``, `The last row is extra: the envoy line from Friends across the sea. It shows about once a game, but in ${T.envoySparta?.gamesWithIt?.test5 ?? "most"} of the 600 Test 5 games, which is the "same thing every game" problem PR #140 found (with the Locri marriage vote and Pharacidas the Spartan admiral, which are scripted and sourced, so I did not reword them).`, ``);
L.push(`## Part 2: one shorter rewrite for each of the 20 hardest lines`, ``);
L.push(`Picked for length, numbers and clauses inside clauses, among lines a player actually sees (dice lines hidden). The count is per game, Second island test / Test 5.`, ``);
L.push(`| # | Line now | A game | Shorter |`);
L.push(`| ---: | --- | ---: | --- |`);
let n = 0;
for (const [k, [now, cid]] of Object.entries(SHORT)) { n++; L.push(`| ${n} | ${esc(now)} | ${pg(cid)} | ${esc((V[k] as string[])[0])} |`); }
L.push(``, `Notes on part 2:`, ``);
L.push(`- **Grudges in the watch report:** the longest line in the game, up to 640 letters, because it lists every grudge, and the same grudge often twice ("you exposed his secret; ... you exposed his secret"). The rewrite needs a small code change as well as words: each grudge once, the three worst, then "and more".`);
L.push(`- **Lets go of a grudge:** the "2/3" at the end is a count leaking out of the code. The rewrite drops it.`);
L.push(`- **The assembly vote:** the tally ("Leptines 3, You 2") could move to the seat's card, where a player who wants the numbers can find them.`);
L.push(`- **Power, anger, war weariness, a town's lean, how firmly a seat is held:** the rewrites use a word in place of the number. That needs the words chosen once (for anger, say: calm, sore, angry, furious, at war). Until then, the number can stay inside the brackets.`, ``);
L.push(`## Part 3: lines that say the same thing twice in one season`, ``);
L.push(`Counted per game, as seasons where both lines were said **about the same person** (or the same faction or town). Second island test / Test 5. The names in the examples show the pattern; any man can stand in them.`, ``);
for (const x of SAME) L.push(`- ${x}`);
L.push(``, `One more, on a larger scale: each season's chronicle retells that season's lines, and about three in four of its sentences repeat a line already shown that season, word for word (about 520 of 710 chronicle sentences a game in the Second island test, 240 of 310 in Test 5, where the story chronicle is on). That is by design, since the chronicle is its own page, but a player who reads both reads most things twice.`, ``);
L.push(`## Wiring notes for whoever builds this`, ``);
for (const x of WIRING) L.push(`- ${x}`);
L.push(``, `## What I would do first`, ``);
for (const x of FIRST) L.push(`- ${x}`);
L.push(``);
writeFileSync(join(here, "..", "wordings-variants.md"), L.join("\n"));
export {};
