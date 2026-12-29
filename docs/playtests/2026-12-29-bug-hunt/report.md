# Bug hunt: the new game (Bonds of Adamant) and a rerun of the old one (2026-12-29)

**Commit tested:** `db1f21b` on `main` ("Fix what the second phone reign found (#195)").

**Report only.** Nothing in `reign/`, `src/`, `ui/`, `data/`, `tests/` or `package.json` was changed, and none of the shared notes in `docs/`. The changes are:

- a new script, `scripts/reign-bug-hunt.ts`;
- three new groups of switches in `scripts/bug-hunt.ts` (more on that in Part 2);
- this folder.

Everything asked for was done. Nothing is left over.

## The checks at the start and at the end

Both runs gave the same results.

- `npm test`: 432 tests, 431 pass, 1 skipped, 0 fail (about 190 seconds).
- `npm run sim -- --seeds 100`: 100 seeds, 0 crashes, 0 broken states. Average length 11.9 seasons of 40. Endings: exiled 19, killed 27, deposed 54.

## The short version

**The new game:** 20,160 reigns played, every one checked after every step. They hit 54 kinds of failure, which come from **13 distinct problems** (table below). Four of them are real faults in the rules:

- one answer that never closes its scene;
- one man who can be in two places at once;
- one crash;
- one scene that can't be answered.

The rest are wording, or the engine trusting whoever calls it.

**The old game:** 27,400 games played. They hit 54 kinds of failure. Every problem from the 19 December report is still there. **Six problems are new**, all from switches added since then.

**The top five** (starred in the tables):

1. ★ **"Shoot him from the wall" doesn't close the scene.** The scene where the man who got away rides up to your gate during the siege stays open after this answer. Each press takes 2 from the people, adds 1 to dread and takes 3 from Carthage's army. So it can be pressed again and again (new game, row 1).
2. ★ **The leader of the horsemen at Aetna can also be raised to a chair at your table.** Kill the man at your table and he is still at the gate in the siege (new game, row 2).
3. ★ **The game crashes if you hold the feast with nobody left at your table and seat Damocles** (new game, row 3).
4. ★ **The great work can't go on if everyone at your table is gone.** "Who has charge of it?" has no answers, and the game can't go on (new game, row 4).
5. ★ **The old game no longer replays exactly with the cost-of-tyranny switches on.** Its record of your offices is made the first time something looks at it, so looking at the game changes it (old game, row N3).

## Part 1: the new game

### What was played

20,160 reigns, 182,124 seasons and 1,298,253 steps. A step is one answer to a scene, or one season's plan.

- **Setups:** every mode (a first reign, tyrant, Damocles), with and without the rise, staged and not. That makes 12 setups.
- **Players:** 12 for each setup, 140 seeds each.
  - The seven scripted players in `reign/core/bots.ts`, played the way `play()` plays them. There is one change: after a win they rule on, twice at most.
  - Five new ones:
    - **chaos** does any legal thing at random. That covers answers, seats, jobs and every kind of order (binding, the oath, a hostage, setting two men against each other). It also calls in debts, holds trials with random votes and then judges or drops them, holds feasts, accuses men, builds a great work, lends and hires soldiers, sets the watch and backs jobs with silver.
    - **same** picks one action and does only that, every season.
    - **last** always takes the last choice.
    - **first** always takes the first choice.
    - **masher** sends nonsense every season and in every scene, then plays like chaos.
- **Ruling on:** reigns were ruled on after a win 2,062 times. Endings: the sword 15,927, the city taken 4,148, the siege held 18 (after ruling on twice). 54 reigns got stuck, 12 crashed and 1 was cut off at 900 steps. All 67 of those are rows 1, 3 and 4.

**Every reign is played four times.** That gives three checks:

- **Reading the game:** the first time, every step is checked. The second time nothing is checked. The two must end the same, or looking at the game changed it.
- **The same seed:** the third time is played unchecked again, and must end the same as the second.
- **Saving:** the fourth time starts from a save made partway through, the way the page keeps the game in the browser (as JSON). It must end the same as the reign that was never saved.

At the end, each worker also plays its first reigns again, to make sure a reign doesn't depend on what was played before it.

**What is checked after every step:**

- **Numbers:** every count (silver, people, dread, walls, ships, army, guard, Carthage's army, kin, breaches) and every man's might, debts, time in his seat and heart. Each must be a real number, not below its floor and not above its cap. Any number that isn't a real number anywhere in the save is flagged too.
- **Fallen men** (dead, exiled or gone) must not appear where only men at the table belong:
  - in a seat, in a job or under watch;
  - in the plot, or on trial;
  - in the season's plans, or in a live ask;
  - as the subject of an open scene, or offered a seat under the sword;
  - as the target of another man's plan;
  - still speaking when a season opens;
  - in the season report as if he worked.
- **One man, one place:** one man in two seats, or two men sent to one spot. A man listed twice. A man at the table also offered as a new man to raise.
- **The flow of the game:**
  - a scene with no answers, or with every answer blocked;
  - an answer that is taken but leaves the scene open;
  - the same scene open three seasons;
  - nothing changing for 50 steps;
  - a reign that hasn't ended after 900 steps.
- **Words:** everything the player reads that the core can produce. That covers scenes, answers and what they do, the battles, the story log and the season report. It also covers the season's news, the men with plans, the forecast, income, the guard, Sparta, what each man says, jobs and their stakes, and every preview of a job, an order, a debt and an accusation. At the end it covers the ending, the epithet, the verdicts on the men's plans, the obituary, the coin and why each man felt as he did. Each line is searched for:
  - "undefined", NaN, "[object", "null";
  - an unfilled {slot};
  - a code id (post:, matter:, a man or a town in lower case, camelCase, snake_case);
  - a double space, a space before a stop, "+0", or an empty line.
- **Speed:** a season that takes 20 times longer than the reign's usual season, seen twice.

### What never broke

- No number ever went below its floor, above its cap, or turned into NaN.
- No fallen man held a seat, had a job, was watched, stayed in a plot or stood trial.
- No man held two seats, and no spot had two men.
- **Reading the game never changed it.** All 20,160 checked reigns ended exactly like the same reigns unchecked.
- **The same seed always gave the same reign**, also when played later in the same process.
- **A save and reload never changed a reign.** The one difference is a copy of the year's goal that nothing reads (row 12).
- No season was 20 times slower than usual.
- No word "undefined", NaN, "null" or unfilled {slot} appeared anywhere a player reads.
- All three modes show the same problems at about the same rates. So do the rise on and off, and staged and not.
- No player went through clean. Every player hits rows 2, 5 and 6 in some reigns: rows 5 and 6 come from the riot at the end of a season, row 2 from the horsemen's leader. The cleanest were the idle, first and autopilot players, which hit only those three. The lowest share of reigns with a fault of the rules was 7.9%, for the last-choice player in staged reigns without the rise.

### Every distinct failure in the new game

The **command** replays the failure: `node scripts/reign-bug-hunt.ts --one <mode:rise:staged:player> --seed <n>` prints every problem with its season. Add `--log` to print the story too.

**How often** counts reigns out of 20,160.

**Smallest setup** is the simplest player and setup that still showed it within seeds 1 to 16. Where the hunt found no smaller one, the command is the first reign that showed it.

The causes are my best guess from reading the code. Nothing was changed to prove them, except where the row says it was confirmed.

| # | What breaks | How often | Smallest setup | Command | Likely cause | How bad |
|---|---|---|---|---|---|---|
| 1 ★ | **"Shoot him from the wall" doesn't close the scene.** This is the scene where the man who got away rides up to your gate in the third season of the siege. The answer is taken, but no result is shown and the scene stays open. Each press is taken again: people −2, dread +1, Carthage's army −3, and the story line "was shot down under a herald's staff" again. A script that pressed it 3 times took the people from 5 to 0. The last-choice player pressed it until the 900-step cap. | 107 reigns (0.5%), in all modes. It needs the man who got away to still be out when Carthage lands. | the random player, tyrant, no rise | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:random --seed 1` (season 14). Stuck until the cap: `--one learn:norise:full:last --seed 17` | `gateChoice` (`reign/core/enemy.ts:132`) returns for the last answer without setting `sc.result`. `choose` (`reign/core/engine.ts:1066`) returns straight after `gateChoice`, before its own `sc.result = o.after` (`engine.ts:1069`). The answer's effects were already applied at `engine.ts:1061`, so each press applies them again. **Confirmed** with a short script. | **Bad: wrong rules.** In the browser the button seems to do nothing, and each press costs the people and shrinks Carthage's army. That is an exploit, and a confusing screen. The other two answers work. |
| 2 ★ | **The leader of the horsemen at Aetna is offered as a new man to raise, and can take a chair.** One seed played: "Arcesilaus raised the exiles at Aetna against you", then "Arcesilaus of Catana took a chair at your table". Later "You killed Arcesilaus of Catana", and in the siege "Arcesilaus the Burned beat you before the gate". | Offered in 2,555 reigns (12.7%), in season 2. Actually raised in 45. | the idle player, tyrant, no rise | Offered: `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 7`. Raised: `--one tyrant:norise:full:last --seed 1`. The killed one: `--one tyrant:rise:full:same --seed 128` | `openSeason` picks the three men you could raise (`s.flags.cands`, `engine.ts:874`) before `N.meet` (`engine.ts:888`) takes the horsemen's leader out of the pool (`reign/core/enemy.ts:23-24`). The list isn't drawn again. | **Medium: wrong rules and a broken story.** One man in two places. Killing the one at your table doesn't touch the one at the gate. It only happens in the season he first appears, and only if you raise that man. |
| 3 ★ | **Crash: the feast with an empty table.** Holding the feast when nobody is left at your table and seating Damocles throws an error ("Cannot read properties of undefined"). | 12 reigns, all chaos or masher reigns that had killed everyone. | (did not shrink: it needs an empty table) | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:chaos --seed 43` (season 10) | `underTheSword` (`engine.ts:692`) picks the coldest man at the table to learn about, and there is none. `see(s, w)` and `short(w)` fail. **Confirmed** from the error's trace. | **Crash, but rare.** A person has to kill or drive off every man first. The feast is still offered then (`feastReady`, `engine.ts:680`, doesn't look at the table). |
| 4 ★ | **The great work can't go on with an empty table.** If the man in charge is gone, paying the next stage asks "Who has charge of it?". With nobody at the table it offers no answers, and the game can't go on. | 54 reigns (same, chaos and masher). | the same-action player, tyrant, with the rise | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:same --seed 12` (season 13) | `foreman` (`reign/core/works.ts:28`) makes one answer per man at the table. `pay` (`works.ts:32`) opens it whenever the old foreman is gone. | **Stuck game, but rare.** The same empty table as row 3. |
| 5 | **A man's demand lives on for a season after he dies, if he dies in a scene at the end of a season.** That means the people coming up the hill and demanding a man, a verdict, and the like. While his demand is "live", nobody else comes to ask for anything that season. | 726 reigns (dead, put off), 153 (dead, refused), 27 (exiled). | the idle player, tyrant, no rise | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 9` (Damon is put to death in the riot in season 9; his demand is still live in season 10) | `rest` tidies the asks (`A.close`, `engine.ts:1232`) and then holds the riot (`square`, `engine.ts:1235`), which can put a man to death. His ask is tidied only at the end of the next season. Until then `asks.ts:24` returns nothing for anyone else. | **Low: wrong rules.** A season with no asks, after a riot. |
| 6 | **A man's plan against someone who has died stays open for a season.** The cause and the seasons are the same as row 5. The panel can go on saying "he wants Heloris gone" for that season. | 1,130 reigns (ruin, dead), 28 (your chair, dead), 16 (ruin, exiled). | the idle player, tyrant, no rise | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 12` (Heloris is put to death in the riot in season 4) | Plans are tidied in `R.season` (`engine.ts:1218`, through `rivals.ts:147`) before the riot (`engine.ts:1235`). | **Low: wrong words for a season.** |
| 7 | **Scenes about a man who has fallen still open,** when he falls in a way that skips the clean-up. The ones seen:<br>• "You've sent for Philistus", about his plan against Damon, who was dead;<br>• Exaenetus' demand with a dead witness;<br>• an old story with Leptines in it, after he died in battle;<br>• "The hair holds", offering to kill or exile a plotter you had already exiled. | rival scene 13, ask 1, story 2, "The hair holds" 3 reigns. | (did not shrink: rare) | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:generous --seed 19` (an old story with a man killed in the battle before it). "The hair holds": `--one damocles:rise:full:attentive --seed 77` | Three ways in:<br>• A death in battle (`reign/core/battle.ts:227`) and the man who dies on your stairs (`engine.ts:567`) don't call `silence()`, which takes a fallen man's waiting scenes away.<br>• `silence()` (`engine.ts:374`) doesn't cover "The hair holds" (kind `loyal`).<br>• The scene about Philistus was made from a plan that row 6 hadn't tidied yet. | **Low: wrong words, and answers that act on a dead or exiled man.** |
| 8 | **A man who joined the table in the middle of a season is still offered as a new man to raise,** while an order can still be given. For example, one who asked for a place at your table and got it. Raising him again cuts his might to 2, resets his heart and debts, and costs 1 silver. | 71 reigns. | the idle player, a first reign, with the rise, staged | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:idle --seed 15` (season 11) | The list of men to raise (`s.flags.cands`, `engine.ts:874`) is made at the start of the season. `recruit` (`engine.ts:436`) takes the man out of the pool but not out of that list. `decreeInfo` for raising (`engine.ts:629`) doesn't check the list. | **Low: wrong rules,** and only if you choose to raise that man. |
| 9 | **A place name in lower case in the story log:** "You kept your word: the road to catana." | 5,217 reigns (25.9%). | the same-action player, tyrant, no rise | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:same --seed 10` (season 2) | `story(s, \`You kept your word: ${g.name.toLowerCase()}.\`)` (`engine.ts:993`) makes the whole goal name lower case. | **Cosmetic,** but in the story, which a player rereads. |
| 10 | **A double space in a battle note:** "This one will be fought out, and can be lost.  He may hang back." | 19,213 reigns (95%). It is almost every reign. | the idle player, tyrant, no rise | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 1` (season 1) | `closeNote` (`engine.ts:199`) leaves an empty middle sentence when the man's War is 2 or 3. `.trim()` only trims the ends. | **Cosmetic.** In HTML two spaces show as one, so it may not be visible at all. |
| 11 | **"+0" where nothing changes.** "Silver +0" in a job's preview and in the season report, from a greedy treasurer with no head for money. "People +0" from the market when the man there is holding back. "Heart +0" for an honour. | report 3,014 reigns, job preview 1,712, order 276. | the idle player, tyrant | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 3` (preview, season 1) and `--one tyrant:rise:full:idle --seed 5` (report) | `engine.ts:212` (preview), `engine.ts:1096` and `1104` (report), `engine.ts:646` (honour). The other seats already say "Nothing gained". | **Cosmetic.** |
| 12 | **After a reload, the year's goal and its copy in the year's choices come apart.** Nothing in the game reads the copy, so play is the same. | 2,271 reigns. | (did not shrink) | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 6` | `choose` puts the very same object into `s.goals` and leaves it in `s.flags.goalOpts` (`engine.ts:1055`). A JSON save makes two copies. | **None that I could find.** It is noted only because it is the one thing a save and reload changed. |
| 13 | **The engine trusts whoever calls it.** The masher's nonsense is mostly refused, but these calls are taken (each in every masher reign, 1,680 reigns, unless noted):<br>• an order of an unknown kind recruits the man again;<br>• raising a man already at the table resets him, and raising a dead man (905) brings him back;<br>• setting two men against each other with nobody named as the second man crashes;<br>• a dead man can be put in a seat (925) or sent to a job (918);<br>• a debt can be called in from a dead man (925);<br>• an unknown kind of debt is treated as "walk away" (586);<br>• the camp before Carthage has landed is accepted, which would end the reign as won at the end of the season;<br>• backing a job with NaN silver;<br>• lending NaN soldiers, or soldiers to the army itself (182);<br>• an order in the middle of a scene;<br>• watching a man who doesn't exist.<br>A man, seat, job, town or embassy that doesn't exist throws an error. | see the list | the masher, tyrant, no rise | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` (and `--seed 2` for the fallen men) | `decree` and `decreeInfo` (`engine.ts:626-676`): there is no phase check, no check that the man raised is a candidate, and an unknown kind falls through to `recruit`. `preview` and `place` (`engine.ts:201-264`) don't check that the man is at the table or that the spot exists, and the camp is only refused for war and embassies. `callInfo` (`engine.ts:781`) doesn't check the man's status. `setBacking` and `lend` (`engine.ts:266, 936`) let NaN through. | **Low today.** I read `reign/ui/main.ts`, and the page never sends any of these. They would matter if a later screen, a saved game edited by hand, or a script sent them. |

The full list of 54 kinds, with up to four examples each, is in `findings.md`. The raw numbers are in `findings.json`.

### Checked and set aside (false alarms)

Early versions of the checks caught these. The checks were changed before the final run.

- **The man who got away appearing in scenes and on jobs while "exiled".** He is the enemy at large by design (`enemy.ts:38`).
- **"You swore it too"** names the man you harmed. That is what the scene is about.
- **Sparta's later visits name two men they never use.** Only the "names" visit reads them.
- **A fallen man's seat line in the season report.** He worked before he fell, later in the same season.
- **What each man says, a live ask or a plan, all still there until the season ends.** They are tidied at the end of the season. Only those still there when the next season opens are counted (rows 5 and 6).
- **The ending showing with the last scene still open.** The page shows the ending whenever there is one (`main.ts:415`).
- **Empty battle words** (`hitText`) when you fled. The page leaves them out.
- **The "nothing changes for 50 steps" check missed the gate answer at first.** Each press adds an input, so the game looks like it moves. A separate check for "an answer is taken but the scene stays open" catches it now.

### The longest reigns

- **The longest by steps:** the gate loop in row 1, 900 steps in season 14 (`--one learn:norise:full:last --seed 17`).
- **The longest that played out normally:**
  - the careful players ruling on twice, 33 to 37 seasons;
  - for example `--one tyrant:norise:full:watchful --seed 19` (37 seasons) and `--one learn:rise:staged:attentive --seed 38` (36 seasons, ruled on twice).
- **No reign of 30 or more seasons went without a failure.** Every one showed at least the double space (row 10).

## Part 2: the old game (`scripts/bug-hunt.ts`), rerun

### What changed in the script

29 switches were added since the last hunt. There were no new presets to add by hand: the script reads presets from `data/presets.json`, which now has 9. Each new switch was put into a group by what its summary says it touches, and three groups were added:

- **conquest:** the fate of towns, newcomers, pay in land, the scarred map, Theodorus' mirror, the city's bread, the city seized, the night assault, the freed slaves, the town casts, the reckoning, plus army supply and his own man;
- **court:** ties, patrons, marriage houses, the nemesis, the circle, his own man, the house pays, with the contested board, the feud, the dinners, the wise guests and plots that break;
- **ruler:** the two bonds, strain, scars, your table, beliefs, your nature, the wise guests, the tyrant's book, city life, the prophecy, rosy reports, the reckoning, the house pays, Theodorus' mirror and the city seized.

Nothing else in the script was changed. One switch can sit in more than one group, and the pairs logic works as before.

That makes 615 pairs and 27,400 games, against 20,260 last time. The full run took 16 minutes on 4 cores, without `--scale`, and the shrink took another 16 minutes.

### What was played

27,400 games and 339,642 seasons:

- presets and plain games: 6,048;
- each switch alone: 5,472;
- pairs: 7,380;
- random mixes: 8,500.

The old game's own `brokenState` found nothing, and no game crashed. The files are in `old-game/`: `findings.md` (all 54 kinds with commands), `runs.md` (what was played, the longest games, each switch) and `findings.json`.

### Still there from 19 December

All 20 problems in the last report are still there, with much the same counts. The row numbers below are that report's.

- **Row 1, scenes opened as you fall into exile never close.** Crisis 181 games, sea 70, plot 32, debate 31, battle 4; 6 can't be closed at all. Smallest: `--one island:standard:exile+crisisScenes --player idle --seed 5004`. The exile season still returns early (`src/core/season.ts:368` and `395`).
- **Row 2, an exiled man keeps his office.** Generalship 873, assembly 602, mint 588, fleet 467, treasury 22, citadel 2. The house pays (`householdPays`) adds a new way in: Polyxenus flees and keeps the treasury (`--one citadel:standard:householdPays --player masher --seed 103`). Cause: `src/core/ops.ts:141`.
- **Row 3, looking at the army changes it.** See also N3.
- **Row 4, the board in exile.** Board captain about 340, town commands about 190.
- **Rows 5 and 6, a dead general.** Carthage's 4 games, yours 6.
- **Row 7, two holders for one seat.** 11 games.
- **Row 8, "Hipparinus's hold on undefined firms".** 3,666 games.
- **Row 9, "{scapegoat}".** 2,272 games.
- **Rows 10 to 12, names in lower case.** 9,700 games.
- **Row 13, the empty spy report.** 217 games.
- **Row 14, the council frozen in exile.** Dead men speak there in 109 games, with council and exile.
- **Row 15, the debate that won't close.** 6 games.
- **Row 16, the petition refused twice.** 1,383 games, all masher games.
- **Row 17, dead men's opinions.**
- **Rows 18 to 20, numbers where words belong.** "Mood −1" in 88% of games, "rank 2" in 64%.

### New in the old game

| # | What breaks | How often | Smallest switch set | Command | Likely cause | How bad |
|---|---|---|---|---|---|---|
| N1 | **A sea battle that can't be fought.** With the fleets on and the battle scenes off, a sea battle opens and waits for your plan, but the plan can't be given: the answer is refused as "unknown action". | 136 games in all. Some of them are row 1's exile case. | fleets alone | `node scripts/bug-hunt.ts --one island:standard:fleets --player chaos --seed 15` (season 4) | `openSea` (`src/core/fleets.ts:268-277`) adds a sea scene at the "choose" stage. Its answer, `sceneFight`, needs the `battleScenes` switch (`data/actions.json`, checked by `inScenario`, `src/core/actions.ts:926`). The scene is settled at the season's end, but by then the player has been shown a choice that does nothing. | **Medium, in a custom mix only.** Every preset with the fleets also has the battle scenes. In the browser it is probably the same stuck dialog as row 1. I did not try this in a browser. |
| N2 | **A citation number in a wise guest's line:** "The Cyrenaic says he came to Socrates for wisdom and to you for recreation. (2.80)" | 1,073 games in the log, 341 in the chronicle. | wiseGuests (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:wiseGuests --player idle --seed 5006` | The text itself (`data/court.json:625`). It is probably the book and section of Diogenes Laertius, with the author's name dropped. | **Cosmetic.** |
| N3 ★ | **The game no longer replays exactly with the cost of tyranny.** With strain on, a replay of the same inputs gives a different story ("Strain falls on your mind" where the replay has a death notice). With the two bonds on, the record of your offices differs. | Different story 49 games, different save 777. The army's parts (row 3) add to the second count. | strain (story); twoBonds, citadel game (save) | `node scripts/bug-hunt.ts --one island:standard:strain --player random --seed 5008` (season 1) and `--one citadel:standard:twoBonds --player random --seed 5011` (season 5) | `ruler()` (`src/core/tyranny.ts:47-55`) makes `s.ruler` the first time anything asks for it, and fills `held` (the offices you hold) from that moment. A game that is looked at early (the page, or the checks) gets a different `held` from a replay that looks later. Losing an office adds strain, so the story changes too. This is a best guess from the code and the diff (`s.ruler.held`). | **Medium.** It breaks the rule in CLAUDE.md that any run replays exactly. A saved replay, or a fork, can tell a different story from the one that was played. |
| N4 | **A dead man flees the city:** "Polyxenus breaks with you and flees the city", after he has died. | 66 games for "a dead man acts". Both examples are this line. | the contested board with ties, marriage houses, the circle and strain | `node scripts/bug-hunt.ts --one island:standard:escalation+coalition+feud+quarrels+contestedBoard+mintHabit+ties+marriageHouses+circle+strain --player tyrant --seed 5011` | `breakTie` (`src/core/house.ts:82`) writes the line before it checks that he is alive. Only the change to "outside" is guarded (line 84). | **Low: wrong words.** |
| N5 | **A city name in lower case on a town's fate:** "Messana: bring them to syracuse, and level the town." | 2 games. | (tablesAndSages preset) | `node scripts/bug-hunt.ts --one preset:tablesAndSages --player chaos --seed 7` (season 24) | `src/core/conquest.ts:218` makes the whole label lower case. It is the same habit as new-game row 9. | **Cosmetic.** |
| N6 | **The two bonds alone fail the rules three times as often as other switches:** 21 of its 72 one-switch games, against about 8 of 72 for most others. Rosy reports, which needs the two bonds, shows 20 of 72. | | twoBonds | as N3 | Almost all of it is N3. | (see N3) |

## Notes and questions

I did not edit the shared notes. For whichever thread picks this up:

- **Rows 3 and 4 share one cause, an empty table.** Is an empty table meant to be possible at all? If it is, the feast and the great work both need a case for it. If not, the game could stop you killing the last man.
- **Rows 5 to 8 share one cause.** Things that happen at the very end of a season (the riot, verdicts), or a death in battle, skip the clean-up that other deaths get. One clean-up call after the riot, and `silence()` in `battle.ts` and on the stairs, might cover most of it.
- **N1 may want a rule rather than a fix:** should the fleets switch need the battle scenes switch?
- **The new script.** It takes about 7 minutes on 4 cores for 20,160 reigns, and `--shrink` takes about 4 more. `--scale 0.1` gives a quick look in under a minute.

**Limits of this hunt:**

- It drives the engine the way the page does, but it never opened the page. Nothing here was seen in a browser.
- The words checked are the ones the core makes. The page's own words (`reign/ui/agenda.ts`, `main.ts`) were not checked.
- The players rarely reach some scenes. No reign in the final run ended by burning Carthage's camp, and only 18 ended with the siege held for good. The scenes near the end of a siege are less tested than the rest.
- Shrinking tried 16 seeds per setup. Rare failures (rows 3 and 7, and some old-game rows) didn't shrink, and their commands are simply the first reign that showed them.

## How to rerun

- `node scripts/reign-bug-hunt.ts` plays all 20,160 reigns and writes `findings.json` and `findings.md` to this folder. Then `node scripts/reign-bug-hunt.ts --shrink`.
- `node scripts/bug-hunt.ts --out docs/playtests/2026-12-29-bug-hunt/old-game`, then the same with `--shrink`.
- A rerun writes the same files. Times go to the console only.
