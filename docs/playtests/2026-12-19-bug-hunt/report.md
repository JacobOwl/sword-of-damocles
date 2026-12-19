# Bug hunt: every switch, odd mixes, strange players (2026-12-19)

**Commit tested:** `cf589eb` on `main` ("Duet round 3: 14 big jobs for spare credit, with paste order (#137)"). The five live builds (PRs #132 to #136) were not merged yet, so their code was not tested.

**Report only.** Nothing in `src/`, `ui/`, `data/`, `tests/` or any existing script was changed. The only new files are `scripts/bug-hunt.ts` and this folder.

## The checks at the start and at the end

Both runs gave the same results.

- `npm test`: 216 tests, 215 pass, 1 skipped, 0 fail (about 105 seconds).
- `npm run sim -- --seeds 100`: 100 seeds, 0 crashes, 0 broken states. Average length 11.9 seasons of 40. Endings: exiled 19, killed 27, deposed 54.

## What was played

20,260 games and 257,806 seasons, every one checked after every season. Every game replays from its setup, player and seed. The full run takes about 8 minutes on 4 cores.

- **Presets and plain games** (3,888 games): the citadel game, the island game, the four presets, "everything on", everything on with Begin fallen, and Begin fallen alone. Every player, 36 seeds.
- **Each switch alone** (3,384 games): all 47 switches, each on alone in the island game and in the citadel game. Every player, 3 seeds.
- **Pairs of switches that touch the same thing** (4,488 games): 374 pairs, taken from six groups: war, the board, plots, Carthage, the sea, and the purse. Six players, 2 seeds each. The groups are listed at the top of `scripts/bug-hunt.ts`.
- **Random mixes** (8,500 games): 1,700 random setups. Each has a random game, balance package and set of switches; one in five is a preset with extra switches added. One random player each, 5 seeds.

**The players.** All seven playtest bots: idle, random, careful, careful with random answers, patron, iron hand and hoarder. Five new ones:

- **chaos:** random play, plus every scene answered at random (battles, judgements, crises, debates), standing orders, and seasons ended early.
- **same:** picks one action at the start and does only that, every season.
- **last:** always takes the last choice of everything.
- **first:** always takes the first choice of everything.
- **masher:** sends nonsense first, then plays at random. That means unknown actions, wrong targets, answers to matters that don't exist, a petition refused twice, and every free order repeated six times.

**What is checked after every season.**

- The game's own `brokenState`.
- Silver, grain, men, food or any other amount below zero, and any number that is not a number.
- A dead, exiled or jailed man who holds an office, a board seat, the guard's captaincy, a town's command, a council seat or a campaign, or who leads a plot.
- A dead man who acts in the log, speaks in a scene or speaks at the council.
- Two records of one seat that disagree.
- An army with no commander, a dead commander, two armies with one id, or a siege of a town the army is not at.
- A town with no side.
- A scene or debate still open two seasons on.
- A scene that cannot be closed, or a choice the game offers and then refuses.
- A log line with no reason.
- Any text the player sees that holds "undefined", NaN, "[object", "null", an unfilled `{slot}`, a code id (camelCase, `c12`, `army8`, a name in lower case), a raw decimal, or a raw number where a word belongs ("mood -1", "lean 0"). The text checked is every log line and its reason, the menu, the matters, the scenes, the council, the chronicle, the story book and Carthage's chronicle.
- Nonsense input that changes the game.
- More than 20 paid actions in one season.
- A season 20 times slower than the game's usual season, timed twice so a slow start-up doesn't count.
- At the end of each game: the whole game replayed from its inputs, which must give the same log and the same saved state.

## The short version

The checks found **47 kinds of failure, which come from 20 distinct problems**. Fourteen of the twenty are bugs in the rules. Six are wording.

**What never broke:**

- No game crashed, stuck or ran past its last season.
- The game's own `brokenState` check found nothing in any of the 20,260 games.
- No amount went below zero and no number turned into NaN.
- No army was in two places, and no town lost its side.
- No log line lacked a reason, and no season was 20 times slower than usual.
- No action could be repeated for free.

**The worst two:**

1. **A scene opened just before you fall into exile stays open for the rest of the exile, and its buttons do nothing.** In the browser this probably means a dialog that cannot be closed (row 1).
2. **A man driven out of the city keeps his office:** the generalship, the mint, the assembly or the fleet. This happens in about 1 game in 12, in the plain citadel game too, and can last 36 seasons (row 2).

A close third: **looking at the army changes it**, so a saved game does not always replay the same (row 3).

## Every distinct failure

The **command** shows the failure: `node scripts/bug-hunt.ts --one <setup> --player <player> --seed <seed>` plays that one game and prints every problem with its season. Add `--log` to see every line the player saw.

**How often** counts games out of 20,260 that showed it at least once. **Smallest switch set** is the fewest switches that still showed it, found by dropping switches one at a time across 24 seeds. Some switches pull others in: the contested board brings escalation, feud, coalition and quarrels with it; Begin fallen brings exile; fewer, truer whispers brings clues. Where shrinking stopped at a preset, I give the switch I think matters.

Causes are my best guess from reading the code; nothing was changed to prove them.

| # | What breaks | How often | Smallest switch set | Command | Best guess at the cause | How bad for a player |
|---|---|---|---|---|---|---|
| 1 | **A scene opened as you fall into exile never closes.** It can be the council in the citadel, a sea battle, a debate, a land battle or the guilty after a plot. It stays waiting for an answer for the rest of the exile, and pressing its choices is refused. | Crisis 48, sea battle 36, debate 14, battle 2, plot 2; a choice refused in 76 games. It lasted up to 35 seasons. | exile + crisisScenes | `node scripts/bug-hunt.ts --one island:standard:exile+crisisScenes --player random --seed 5001` (season 6). For the refused choice: `--one island:standard:escalation+exile+crisisScenes --player last --seed 2` | In exile, `endSeason` takes its own path, which skips `settleChoices` and `settleScenes` (`src/core/season.ts:375`, compare 376 and 378). The scene actions are hidden in exile (`inScenario`, `src/core/actions.ts:917`), but `pendingChoice` (`src/core/crises.ts:30`) and `pendingScene` (`src/core/scenes.ts:56`) still return the scene. | **Bad.** `ui/app/shell.ts:102` opens the scene dialog whenever one is pending, and the dialog has no "Go on" button while choices wait (`ui/components/scene.ts:72-76`). Each button press is refused, so the dialog probably can't be closed until you come home. I did not try this in a browser. |
| 2 | **An exiled man keeps his office.** | Generalship 657, mint 498, assembly 445, fleet 406, treasury 12, citadel 1. It lasted up to 36 seasons. | none (the plain citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 31` (season 3, the mint) | `setStatus` takes offices from the dead and the held, not from those sent outside, though its own comment says "held, exiled or dead holders lose it" (`src/core/ops.ts:137-139`). The contested board half expects an absent holder: his hold loosens each season he is away (`src/core/board.ts:434-435`), and someone may petition for the fleet (`src/core/board.ts:343-346`). | **Bad without the board.** A man you exiled still holds the generalship or the mint, and in the plain game I found nothing that takes it from him. With the board his hold weakens over time, but he keeps the seat until a vote or a matter moves it. Whether that is wanted is a question for Jacob (see the notes). |
| 3 | **Looking at the army changes it, so a game does not replay the same.** The army's parts are only brought into line with its strength when something reads them. Replaying the inputs without the same reads gives other part sizes. | The saved state differed in 301 games; the log itself differed in 1. | contingents | `node scripts/bug-hunt.ts --one island:standard:contingents --player chaos --seed 201` (found by hand; smaller than the shrink's `preset:test5`). The game whose log differed: `--one island:slowFuse:clues+escalation+council+secrets+falseRumors+convoys+variedOpening+quarrels+libyaSpared+warFocus+groundChoice+contingents+plotsBreak+truerWhispers --player careful --seed 5021` | `armyParts` calls `fit`, which writes the parts back (`src/core/contingents.ts:19, 25-40`). Losses are shared out only when the parts are read, so the result depends on how often they were read. The menu reads them for its targets (`bindTargets`, `envoyTargets`, `src/core/contingents.ts:162-163`), so a game played in the browser reads them every time the menu is built; a replay doesn't. A test with the same inputs and a menu read after each one gave back the first result (parts 1, 4, 2, 2), while a plain replay gave 1, 2, 2, 2. | **Medium.** It breaks the rule that every game replays exactly. In one game in 20,260, a battle in the replay went differently: a part turned against you in one version and not in the other. |
| 4 | **The board is not kept up while you are in exile.** The guard's captain can be a man outside, jailed or dead, and a town's command can be held by a man who fled with you. | Captain outside 152, jailed 37, dead 12; town commands 53. It lasted up to 22 seasons. | exile + contestedBoard | `node scripts/bug-hunt.ts --one island:standard:escalation+coalition+feud+exile+quarrels+contestedBoard --player tyrant --seed 2` (season 5). Jailed captain: `--one island:reapWhatYouSow:escalation+coalition+feud+exile+quarrels+contestedBoard --player tyrant --seed 5019` | A season in exile runs only `exileBeginSeason` (`src/core/season.ts:350`). So `boardSeason` (`src/core/board.ts:461`), with `syncCaptain` (413) and the town commands (401), never runs until you come home. | **Medium-low.** It mostly shows when you come home, or on the board's page during exile. |
| 5 | **A dead Carthaginian general keeps his army.** His trait still counts in battle and his envoys still work the camp. | 7 games, up to 11 seasons. | battlePlate (with townBoards and aweNeedsMarch in the smallest found) | `node scripts/bug-hunt.ts --one island:standard:townBoards+aweNeedsMarch+battlePlate --player careful --seed 23` (season 14) | When the general falls (`src/core/plate.ts:72-85`), a new man is chosen only with carthageStays on, and only if a man is free. Otherwise `foe.commander` keeps the dead man, and `generalMods` reads his traits (`src/core/island.ts:243-246`). | **Medium.** "Himilcon falls in the battle", then the next battle reads "Himilcon's trait Bold +1". |
| 6 | **A dead man keeps leading your army.** The campaign is marked lost, but the army keeps him as commander. His trait counts and his face is in the battle scene. | 5 games (plus 1 seen in a battle scene), up to 7 seasons. | commission | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:commission+convoys+purseDry+warFocus --player tyrant --seed 31` (season 34) | `campaignCheck` sets `c.lost` and says "His officers bring it on under your orders", but never changes `army.commander` (`src/core/commission.ts:119-123`). | **Medium-low.** The words say his officers lead it; the numbers and faces say he does. |
| 7 | **An empty office claimed by a Dominant faction is not told to the board.** The board's own record says no one holds the seat; the offices say someone does. | 2 games, up to 4 seasons. | contestedBoard | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+escalation+coalition+feud+secrets+purseDry+exile+quarrels+contestedBoard+libyaSpared+mintHabit+petitionOffers+plotsBreak+truerWhispers --player tyrant --seed 7` (season 40) | The faction step writes `s.offices[o]` straight (`src/core/season.ts:144`) instead of going through `setOffice` (`src/core/ops.ts:122`). So the board's hook never runs, and no "X holds the fleet" line is written. | **Low.** It is rare, and the seat looks empty on the board's page. |
| 8 | **"Nicoteles's hold on undefined firms"**: one matter's choice reads "undefined", and the promised effect never happens. | 1,906 games (9%). | contestedBoard | `node scripts/bug-hunt.ts --one island:standard:clues+escalation+coalition+feud+quarrels+contestedBoard+truerWhispers --player random --seed 29` (season 3) | The matter `boardPetMotya` (`data/board.json:1891`) has no seat role. The words read `roles.seat` (`src/core/board.ts:497`), and the effect quietly does nothing without it (`src/core/board.ts:480`). | **Medium-low.** It is on screen often, and the choice promises something it doesn't do. |
| 9 | **A choice shows "Have the seers name {scapegoat} ..."** | 1,876 games (9%). | none | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 3` (season 1) | The omen's choice (`data/events.json:692`) needs a scapegoat. When nobody fits, the choice is blocked, but its label keeps the raw slot, because `fill` leaves unknown slots as they are (`src/core/events.ts:248`). | **Low.** A greyed-out button with a code slot in it. |
| 10 | **A name in lower case** in the story book's ending: "The thread that led here began in ...: leptines becomes a political rival". | 3,205 games (16%). | none | `node scripts/bug-hunt.ts --one citadel:standard:none --player random --seed 10` (end of the game) | The first letter of the borrowed line is always lower-cased, even when it is a name (`src/core/chronicle.ts:184`). | **Low.** It is the last thing the player reads, though. |
| 11 | **A name in lower case** in a petition's offer: "In return, between friends, he tells you what he hears: polyxenus reports to you on any plot". | 2,692 games (13%). | contestedBoard + petitionOffers | `node scripts/bug-hunt.ts --one citadel:standard:escalation+coalition+feud+quarrels+contestedBoard+petitionOffers --player idle --seed 1` (season 1) | The same lower-casing of a borrowed line (`src/core/events.ts:366`). | **Low.** |
| 12 | **"who held messana for you"**: a town's code id in a betrayal line, also copied into the chronicle. | 2 games in the log, 2 in the chronicle. | contestedBoard (seen in the near-war preset) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 12` (season 31) | The line looks the town up in `DATA.places` (`src/core/board.ts:407`), which lists only tributeTowns, Catana, Naxos, Leontini and Aetna. For any other town it falls back to the id. `nodeName` would give the name. | **Low.** It is rare, but it's the moment a town betrays you. |
| 13 | **The spies' report is missing what they learned:** "Your spies in Gela learn that Tellias son of Zoippus, of Gela . Your next embassy there can use it." | 187 games in the log, 51 in the chronicle. | secrets | `node scripts/bug-hunt.ts --one island:standard:secrets --player carefulDice --seed 6` (season 3) | `secretLine` gives the name and then the secret's text (`src/core/secrets.ts:62`), and some townsfolk's secrets have empty text (`src/core/actions.ts:909`). `brokenState` lets this through, because it skips secrets whose template is `none`. | **Medium-low.** You pay 2 silver, learn nothing, and the game counts it as a secret you hold. |
| 14 | **The council's last briefing stays frozen in exile,** dead men's lines included. | 71 games, up to 34 seasons. | council + exile (the smallest found also has several others) | `node scripts/bug-hunt.ts --one island:standard:escalation+coalition+feud+council+dinners+greatWorks+variedOpening+exile+quarrels --player random --seed 7` (season 6) | `councilBrief` runs only in a normal season (`src/core/season.ts:365`); the exile path returns before it (350). | **Low.** I don't know whether the exile screen shows the council at all. |
| 15 | **A debate choice that does nothing when pressed.** The same answer can be given twelve times and the debate still waits. | 2 games. | assemblyDebates (with the contested board) | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+escalation+coalition+feud+quarrels+contestedBoard+petitionOffers+assemblyDebates+truerWhispers --player first --seed 5020` (season 11) | Best guess: the list of moves is built when the debate opens and after each move (`src/core/crises.ts:212-218`). A move is checked again when pressed, and silently ignored if it no longer fits (221-224), for example after a matter changed a man's opinion. Replaying the season start alone did not show it, so this guess is less sure than the others. | **Low.** The player can pick another move or call the vote. |
| 16 | **Refusing a petition that is already gone records an input that does nothing.** | 932 games (only the masher does this). | none | `node scripts/bug-hunt.ts --one citadel:standard:none --player masher --seed 1` (season 1) | `refuseRequest` saves the input before checking that the petition exists (`src/core/season.ts:419`). | **Very low.** Replays still match; a double click only adds a line to the save. |
| 17 | **Dead men's opinions keep changing.** For example "Damon the smith's opinion of you falls to -3" after his death. The same check also caught council follow-ups that name a dead adviser ("Philistus was right about ..."); those are fine. | 11 games. | none (seen with council) | `node scripts/bug-hunt.ts --one citadel:standard:council --player carefulDice --seed 5012` | `opinion` does not skip the dead (`src/core/ops.ts:97-102`). | **Very low.** Lines about the dead in the log. |
| 18 | **Numbers where a word belongs in matters:** "The rich families: mood -1", "In Carthage, the Elders: mood -2", "Heloris: rival rank -1". | 16,818 games (83%); "rival rank" 52. | none | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1` (season 1) | The choice previews write the raw change (`src/core/events.ts:338, 344`, `src/core/board.ts:499`, `src/core/island-events.ts:293`). | **Cosmetic.** CLAUDE.md asks for words, not numbers. This may be on purpose, so it's Jacob's call. |
| 19 | **"Hipparinus rises to rank 2, Schemer."** The rank's number appears beside its name, and the chronicle and story book repeat it. | 11,781 games (58%). | none | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1` (season 3) | `src/core/ops.ts:220`. | **Cosmetic.** The name alone says it. |
| 20 | **"Catana cools toward you (lean 0)", "Leontini fears you a little less (fear 0)".** | lean 3,415 games, fear 1,209. | none (the island game) | `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 19` (season 3) | `src/core/island.ts:105` (lean), `src/core/island.ts:641` and `src/core/supply.ts:82` (fear). | **Cosmetic.** The number means nothing to a player. |

The table in `findings.md` has one row for each of the 47 kinds, with up to four examples each. It also shows how many seasons in a row each kind lasted.

## Checked and set aside (false alarms)

These were caught by early versions of the checks and are not bugs. The checks were changed before the final run.

- **A dead keeper of the citadel.** The game allows for it on purpose: "no one keeps the citadel" (`src/core/commission.ts:40`).
- **A campaign whose army is gone.** It always lasted one season: the homecoming comes at the season's end.
- **An exiled man speaking in a debate.** In every case he had come home before the vote.
- **Decimals in source citations** ("Diodorus 13.75.8"), "..." in quotes, and roll lines, where a label is followed by the next modifier.
- **Internal fields** such as Carthage's chronicle's rule names, which are never shown.
- **Actions that take no target and ignore a wrong one.**
- **Debates that chain into a second debate.**

## The longest games without breaking, and the switches that never break anything

The full tables are in `runs.md`.

- **Games with any failure:** 3,241 of the 3,888 presets and plain games (83%). Almost all of that is wording: row 18 alone is in 83% of games. Counting only failures of the rules (every failure but wording and nonsense input), it is 10% to 13% of games in every group: presets and plain games 12.8%, one switch alone 10.1%, pairs 10.8%, random mixes 10.3%.
- **The plain games fail too.** With no switch on, 7.6% of citadel games and 7.9% of island games hit a failure of the rules (432 games each, every player, seeds 1 to 36). Every one of those was row 2, an exiled man keeping his office. So every switch shows some failures, whatever it does.
- **The longest games with no failure at all:** 40 seasons, mostly Begin fallen games. A game that opens in exile never reaches most of the screens that show the wording bugs. For example `node scripts/bug-hunt.ts --one island:standard:exileStart --player hoarder --seed 102`.
- **The longest games with no failure of the rules:** many full 40-season games. Examples are the plain island game with the careful ruler (seeds 4, 11, 13, 14 and more) and the feud switch with the careful ruler and the patron. For example `node scripts/bug-hunt.ts --one island:standard:feud --player careful --seed 101`.
- **Switches that never cause a failure of their own:** these 31 switches are never needed for any of the 20 problems. Each is on in thousands of games, and its failure rate stays at the plain game's level (about 11% to 13% of its games, against 10% to 13% overall). They are clues, partialBlows, storyChronicle, armiesBreak, bargainDisgraces, falseRumors, dinners, greatWorks, convoys, purseDry, variedOpening, carthageChronicle, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, test5Fixes, evenBattles, groundChoice, carthageReturns, friendsAbroad, libyaCrossing, plotsBreak, truerWhispers, and quarrels on its own. Quarrels, escalation, feud and coalition only show up because the contested board brings them in.
- **Switches that cause a problem of their own:**
  - exile (rows 1, 4, 14), and Begin fallen, which brings it in
  - crisisScenes, assemblyDebates, battleScenes and fleets: the scenes that get stuck in row 1
  - contestedBoard (rows 4, 7, 8, 11, 12, 15)
  - contingents (row 3)
  - battlePlate (row 5)
  - commission (row 6)
  - council (row 14)
  - secrets (row 13)
  - petitionOffers (row 11)

## Notes, parked ideas and questions

I did not edit the shared notes. For whichever thread merges this:

- **Question for Jacob:** should a man sent outside the walls lose his office, as the comment in `ops.ts` says? The board code half expects him to keep it (row 2).
- **Question for Jacob:** are "mood -1", "rank 2" and "lean 0" fine as they are? Or should they be words, as CLAUDE.md asks (rows 18 to 20)?
- **Parked idea:** run the bug hunt after each big merge, with `node scripts/bug-hunt.ts --scale 0.2`. That takes under 2 minutes and covers about 4,000 games. The prompt file already suggests rerunning this job once PRs #132 to #136 merge.
- **Parked idea:** add `notPlain` (from `scripts/playtest.ts`) and a "scene still open from two seasons ago" check to `brokenState`, so the 100-seed run catches row 1.
- **For a fixing thread:** rows 1, 4 and 14 share one cause. The exile season skips the steps a normal season runs, so one fix in `season.ts` may cover all three.
- **Limits of this hunt:**
  - It drives the engine the way the browser does, but it never opened the browser. Row 1's frozen dialog is read from the code, not seen.
  - The random mixes are a sample of switch mixes, not all of them.
  - The pairs cover switches that share a subject, not every pair (47 switches make 1,081 pairs).

## How to rerun

- `node scripts/bug-hunt.ts` plays all 20,260 games (about 8 minutes on 4 cores). It writes `findings.json`, `findings.md` and `runs.md`.
- `node scripts/bug-hunt.ts --shrink` finds the smallest switch set for each failure (about 7 minutes). Add `--keep-shrunk` to a later full run to keep those results.
- A rerun writes the same files; times go to the console only.
