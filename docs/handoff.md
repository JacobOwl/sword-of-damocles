# Handoff

## 2026-12-23: the younger Dionysius, a second ruler (thread 87)

**Built.** A whole reign on its own page: https://claude.ai/artifact/NonooYKwWwAQrgGk7gaSY8. Design: `docs/second-dionysius-design.md`. Sources: `docs/research/second-dionysius.md`. Code: `reign/second/`; `node scripts/build-second.ts` builds it, `node scripts/second-sim.ts 150 all tyrant` counts it.

**Changed.** Small hooks in the shared files, on branch `claude/project-thread-1omkox` only: `reign/core/{acts,clear,data,engine,types}.ts`, `reign/ui/{acts,battle,main,tips}.ts`, `ui/look/look.ts`, `scripts/build-reign.ts`. Thread 66 reads the diff before anything goes to main. The first act plays exactly as before.

**Broke.** Nothing known.

**Changed again, the same night.** A tester drove Dion out, and he faded to a number. Now he acts five times from Athens (`abroad` in `story.json`), on the man you hold least, and the ways to weaken him cost more. Scenes check what you did (`alt` in `story.json`).

**Not done.** No person has played it. A tester has, twice, on the first level: once keeping Dion and once driving him out, before these last changes. Nobody has tested a phone or the harder levels. It has no sound or pictures of its own; the heads and paintings are borrowed from the first act. Some visitors are borrowed too.

**Questions for the next design session.**
1. Is it fun to start at the top and hold on, or does it only feel like losing?
2. Did you keep Dion or drive him out, and was it a hard choice?
## 2026-12-22 (night): what the game says about a man has to be so (thread 66)

**Changed.** The plot count drops as soon as a man leaves the plot, and the season list says who counted. A man's mood is a tag over his head, so "Ready to turn" always shows. The second accusation is about a witness, with its own answers. Tests: `tests/reign-truth.test.ts`.

Later the same night: men who struck and failed count as guilty when you kill them, a card says "Seems loyal" unless you know, a house can be fined away only once, and an exile's waiting demand goes with him.

**Broke.** Nothing known.

**Questions.** Did you trust your spymaster's count?

## 2026-12-22: signs from the gods, and the woman with the broom (thread 88)

**Built.** Jacob picked both. Six signs, about once a year: three of your men each say what it means, by their nature, and you announce one (`reign/core/signs.ts`, `reign/data/signs.json`). The woman with the broom, at most once a reign, when a plot is as strong as your guard. Her picture: `scripts/look/make_broom.py`. Cards: `docs/research/signs.md`. Tests: `tests/reign-signs.test.ts`.

**Changed.** The audience scenes `bees` and `oracle` are gone. Signs use the audience slot, and only on a day with nothing else waiting. Guard can now change for one season only (`watchful`).

**Broke.** Nothing known.

**Questions for the next design session.**
1. Did you suspect the man who told you to leave your guard at home?
2. Did the woman frighten you, or did you click past her?

## 2026-12-23: every scene rewritten to be clearer (thread 86)

**Built.** New words for every audience, offer, job, personal story and battle in `reign/data/`. The title says who wants what, the options say what you do, and the line afterwards makes sense in the story log by itself. No rules, numbers or option orders changed.

**Changed.** Five audience scenes are gone because the game told the same story twice: `theste` (Polyxenus' own story), `fakebribe` (`cityforsale`), `troublemakers` (the job `s2_cyane`), `harvestarms` (the job `barleyharvest`) and the audience `olympia` (the job `olympia`).

**Broke.** Nothing. The scene "The crowd is cheering {A}" has five answers and runs about 34 pixels past a 768-pixel-high screen. The empire act's scenes (thread 74) weren't touched.

**Questions for the next design session.** Does a person who skims now know what each choice is for? Only Claude has read the new text.

## 2026-12-22: gods and religion, ideas only (thread 88)

**Built.** Four small ideas with sources, no code: https://claude.ai/artifact/M6a7tm8Gty3u4Ks9UeGnsG.

**Changed.** Nothing in the game. The ideas are parked in `docs/later.md`.

**Broke.** Nothing.

**Questions for the next design session.**
1. Build the signs and the woman with the broom, or wait until Jacob has played the clearer build?

## 2026-12-22: what makes games fun, and what ours is missing (thread 83)

**Built.** A study, no code: https://claude.ai/artifact/6Yb7Dvg2SKrhwSoeArtSEr. It has the reading, a played reign, measurements from scripted players, a verdict on stages, and eight ranked changes.

**Changed.** Nothing in the game.

**Broke.** Nothing. Found: in `reign/ui/agenda.ts`, "The plot is weaker than your guard" counts as done, so a live plot sorts to the bottom of the season list.

**Questions for the next design session.**
1. Which of the five starred changes should go first? The study says: put the plot first, and make betrayal remember.
2. Is it fine if early clues leave two or three suspects?

## 2026-12-22: a clearer screen, study and mock-up (thread 81)

**Built.** One playable year with a clearer main screen, in `mock/clear` (README there). It uses the real rules but isn't part of the game. Study: https://claude.ai/artifact/7mUi9BQm2PccgMjzJHB3T7.

**Changed.** Nothing in the game. Two pieces were handed to thread 66: the report as the same list, and a line for each suspect in a plot.

**Questions for the next design session.**
1. In the mock-up, was there a moment you didn't know what to do next?
2. Does a button that names the next thing help, or does it play the game for you?

## 2026-12-22, night: the main game's fixes in the second act (thread 74)

**Built.** Main (PRs 184 to 187) merged into the act's branch, so the eight shared faults the newcomer found are fixed here too, and men now ask, demand and act in this act during the two years of peace.

**Changed.** Selling a man to Magon also costs you every free town that's your ally, and the offer names them. Sending a man to a town settles whatever he was asking for. The scripted player who pays attention swears a man before sending him, and keeps four men at home.

**Broke.** Nothing known. All 427 tests pass. 250 won first acts: attention to the men 18%, swearing everybody 11%, sending nobody 7%. It's harder than before. Most of the losses are at home, to the sword.

## 2026-12-22, late: the second act after a newcomer played it (thread 74)

**Built.** What the newcomer found in the act itself (report in the project files, `playtests/2026-12-22-empire-newcomer/report.md`), on its own page only.

**Changed.** Magon loses less: 3 for a town that holds (was 4), and 3 or 4 from the two big scenes (was 5 to 7). If he has taken nothing by his third season he stops splitting his army and sends nearly all of it at the town he asked to buy. If he has still taken nothing, he brings most of what's left to Syracuse. The soldiers' pay scene has a choice you can afford. Killing a man at his own table says who won't forgive it. More versions of a town holding, falling and changing hands. The list says that towns past five bring more men, and that sacked towns count and emptied ones don't.

**Broke.** Nothing known. All 419 tests pass. 150 won first acts: attention to the men 25%, swearing everybody 17%, sending nobody 8%.

**Not done.** Eight faults in the shared code (the favour card that says "Held", a wounded man shown as free, and others) are with thread 66. Merge main when they're in, then rebuild.

## 2026-12-22, night: the second act after its playtest (thread 74)

**Built.** The faults from the third playtest of the act (report in the project files, `playtests/2026-12-22-empire-act-3/report.md`), on its own page only.

**Changed.** Men who can't go are shown greyed with the reason. Relief rows say "if he's still yours". A town's panel shows what a man's ties are worth, what he needs, and what Magon would send. About 60 new letters, and none is sent twice in a game. Several versions of a visit and of a herald. The letters lesson no longer gives the answer away, and the tone is a weaker clue. Magon only asks to buy a man who is still loyal. Carthage brings 2 more for each town past five. A schemer you send away takes his scheme along, and the report says so.
Shared with the first act (on this branch, not on main): no goal to win a town that's already an ally; a town taken twice gets another scene and battle; "isn't married, is he?" only for unmarried men; an envoy who is sure isn't told that the gates will open without a battle; a story you've met doesn't start again; the last page names your allies.

**Broke.** Nothing known. 417 tests: 416 passed in the full run, and the one that failed (a repeated letter) passes since we wrote more letters. 150 won first acts: attention to the men 28%, best fixed habit 24%.

**Not done.** Many big scenes still repeat from game to game. Sending a plotter to a town still ends the plot at once, at the price of a man out there who isn't yours.

## 2026-12-22, evening: the second act, rebuilt on the season screen (thread 74)

**Built.** After a won siege you go on with the same men on the same screen. Each town is a seat you send a man to; then you only have his letters, until Magon comes to his gate. On its own page, not in the live game. Where it stands: `reign/empire/STATUS.md`. Design: `docs/empire-design.md`.

**Changed.** The old empire act (own map, two-year turns) is gone. The first act got two empty slots for a second act (`reign/core/acts.ts`, `reign/ui/acts.ts`). Without one it plays the same, checked by a test. Two small repairs in it: taking a Carthaginian town back no longer says "Himilcon −undefined", and bad news like "You lose an ally" shows red.

**Broke.** Nothing known. Found in the first act, not touched: one saying costs 1 silver a season (`reign/core/sayings.ts`) without a line in the season's report.

**Questions for the next design session.**
1. When you sent a man away, did you know why you chose him?
2. Did any letter make you suspicious? Were you right?
3. When Magon came to a gate, were you afraid of him or of your own man?

## 2026-12-22: clarity, after Jacob's first play (thread 66)

**Built.** A list of what the season needs, a forecast beside every number, "Held / Could turn / Ready to turn", and a first reign that starts small. Files: `reign/core/clear.ts`, `reign/ui/agenda.ts`, tests in `tests/reign-clear.test.ts`.

**Changed.** Shorter season report with small news folded away. Seats say their rule in words and show how long a man has had them. Map numbers belong to the man who's going. Any face gives its name. Taking a town has its own screen.

Later the same day: the report in the side panel, one report a season, silver that adds up, "If it's him", what would have saved you, and the skimming tester's ten findings.

Then, from the fun study: a living plot is always first on the list, as a question, and a betrayal recalls what was between you (`between()` in `reign/core/engine.ts`, `reign/data/vows.json`).

**Broke.** Nothing known.
That night: early clues leave more than one suspect, men ask, demand and then act (`reign/core/asks.ts`), the last season of the siege has a gate to guard (`reign/core/gate.ts`), and eight faults from the empire's newcomer test are fixed. Numbers, and what they didn't achieve, are in `docs/decisions.md`.

Then the siege: he strikes the weakest place, and soldiers can be moved to it (`lend()`, `threaten()` in `reign/core/engine.ts`).

**Broke.** Nothing known. `reign/empire/switch-on.patch` (thread 74) no longer fits `reign/ui/main.ts` and has to be redone before the empire act goes in.

**Questions for the next design session.**
1. In the first season, did you know what to do without being told?
2. Is one new thing a season too slow, or right?
3. When did you first feel in danger? Which man do you remember?

## 2026-12-22: the overnight build (thread 66)

**Built.** Tips inside tips and "last season" on every number; Aristus of Sparta (`reign/core/sparta.ts`); the people come up the hill when they hate you enough; four answers for a fallen town; answers for a broken man; a way home from a losing battle; a computer player that learns (`scripts/reign-optimizer.ts`). Thread 67: seasons, side panel, town coins, stone faces. Thread 76: men with plans. Morning: numbers and the city visible during scenes, eleven scenes from ancient writers, real coin photographs, how each man stands with you under his name, the siege sums from year one, why a plot grew.

**Changed.** The people and dread show a stage beside the number. A plot's strength is an estimate from your spies. Harm an innocent sworn man and the other oaths go.

**Broke.** Nothing known.

**Still weak.** The computer player still wins about two games in three on Tyrant, by swearing men and watching the walls. We left that alone: it isn't one repeated move, and flattening it would cost fun. No person has played this version yet, only other Claude threads: they can find bugs and holes, not fun. Seasons 5 to 7 were the flattest in the playtests.

**Questions for the next design session.**
1. When did you first feel in danger, and did you see it coming?
2. Which man do you remember?
3. Did you owe Sparta, and did it matter?

## 2026-12-22: men with plans (thread 76)

**Built.** At most two men at a time work at a goal of their own over several seasons and change course when blocked. One page: `docs/reign-rivals.md`. Off switch: `plans.on` in `reign/core/rivals.ts`.

**Changed.** The plot that starts by itself after four calm seasons waits while a man is after your chair. The last page has a new tab, "What they were after".

**Broke.** Nothing known.

**Questions for the next design session.**
1. Did you work out who it was before he moved? Did you enjoy that, or was it homework?
2. Did a man surprise you by changing his plan, and did you see why?

## 2026-12-21: battles (thread 72)

**Built.** Battles as a full-screen scene in `reign/`: two armies, a moving line, up to three choices, sound. Read `docs/reign-battles.md`.

**Changed.** The old one-choice battle is gone. Marches that used to be sure wins by 0 or 1 are now fought and can be lost. The siege panel says when an assault may be fought out.

**Broke.** Nothing known.

**Questions for the next design session.**
1. Did you lose a battle, and did you know why?
2. Did you ever let a man die on purpose?

## 2026-12-21: the new game (thread 66)

**Built.** A new core game in `reign/`: read `docs/reign-design.md` first (one page). Hold a table of up to seven men by debts, marriages, oaths, hostages and fear; send them to too few jobs; read the clues; survive the plot and then Carthage. Art, sound and the stage view are in `ui/look` and `reign/sound`. Build with `node scripts/build-reign.ts` (writes `reign/dist/index.html`), and update the page at https://claude.ai/artifact/D5BYSuDQ5ukxU3DVfD5DnB.

**Changed.** The old game (`src/`, `ui/`, Test 6) is untouched and stays playable. New work goes into `reign/`.

**Broke.** Nothing known.

**Later the same night.** Men remember deeds in plain words, a loyal man may turn on you, a big army makes its general dangerous, and battles are scenes (above).

**Still weak.** Some answers are obvious picks. The oath and favour cards repeat within a reign. Written and tested by bots and Claude's own play only; Jacob hasn't played it.

**Parked, on branches:** an empire after the siege (`claude/project-thread-np3686`), a deeper web of secrets and purses (`claude/project-thread-i80alb`, `docs/web-design.md`).

**Questions for the next design session.**
1. Which moment did you tell someone about, if any?
2. Where did you stop caring what happened?
3. Is an hour right, or should a reign be shorter and harder?

---

*Older handoff, for the game before the overhaul:*

The thread that finishes a session writes this, not Jacob. Rewrite it at the end of every session.

## Rules for making games (thread 77, 2026-12-21)
- **Built:** `docs/making-games.md` (20 rules with sources). No code changed.
- **Changed:** `CLAUDE.md` points to it and names the no test.
- **Broke:** nothing.
- **Question for Jacob:** are the stopping numbers in rule 20 right (one week to a toy, three playtests)?

## The prophecy, built (thread 55, 2026-12-19)
**Built, switch `prophecy`, off by default; a "new" tickbox beside each preset.** Spec 3 of `docs/council/2026-12-19-three-story-specs.md` (the other two specs, the night assault and the brother, are designed and not built; Jacob's order: prophecy, night assault, brother).
- **Built:** a saying on the Yourself card (from the seed, no die), reminders in three scenes, a friend you can tell, and "The oracle" on the ending page. 7 tests.
- **Changed:** nothing in games without the switch; with it, the same dice and the same end (tested on three seeds).
- **Broke:** nothing found. 260 tests pass, typecheck clean, 100 seeds default and on Test 6 plus the oracle with no crash or broken state. Screens checked at 1280 and 390 wide; the ending's oracle part is unit-tested, not looked at in a browser.
- **Then, with teeth (Jacob: option 1):** traits decide whether the ruler believes it; believed, defying adds strain and heeding eases it; people react by their traits. A game with the oracle no longer plays move for move like one without (opinions move). 263 tests pass; 100 seeds default and Test 6 plus the oracle: 0 crashes, 0 broken states.
- **Then, as a belief (Jacob: tie traits, beliefs and events together):** with `beliefs` on too, the oracle sits in a belief slot (forced on a fearful ruler, offered to others; letting it go = scorning it). Settled, it closes the deeds it warns of and turns the first fatal blow aside while no reading has come true. 285 tests pass; 100 seeds default and Test 6 + prophecy + beliefs: 0 crashes, 0 broken states. In 120 Test 6 games the blow was turned aside in 30.
- **Then (Jacob: "Build both"):** night assault (`nightAssault`) and the brother (`ownMan`) built, both off, beside each preset; see decisions.md. Not built: the wing that breaks when he dies, standing from a town's command. Fixed: thread 63's court events never drew. 299 tests pass; 100 seeds default, Test 6 + both, Test 6 + every thread 55/63 switch: 0 crashes, 0 broken states. Both now in Test 6 (Jacob: "Yee").
- **Next:** Jacob plays them; tune only if he asks.
- **Questions for Jacob:** bots almost never try the night assault (3 in 120 games), so only play will show it. Is turning one fatal blow aside too strong (30 of 120 games)? Should the friend you tell be able to leak the oracle?

## More beliefs, and the court, beliefs and oracle in Test 6 (thread 63, 2026-12-19, later)
**Built.** Jacob: "Could we do more" (beliefs), then "Yes" to folding tables, beliefs, sages and the oracle into Test 6.
- **14 more sayings** (21 in all), each quoted from a saved text: Thrasymachus (Republic 1.338c), Callicles (Gorgias 483d), Otanes, Megabyzus and Darius (Herodotus 3.80-82), Pericles (Thucydides 2.63.2), Hermocrates (4.64.3), Simonides (Hiero 11.13), Gorgias (Gorgias 452e), Archytas (Diogenes Laertius 8.79), "Know thyself" and "Nothing in excess" (Pausanias 10.24.1), Demeter and Kore (Diodorus 14.63.1), Solon (Plutarch, Solon 14.5). Nine new saved texts. Each has an icon, a cost while it settles and a rule for good (offices, defense, strain, goodwill, faction moods, silver, grain).
- **Sayings now come when the moment fits** (`comes`: harsh record, many offices, an angry faction, a plot, war, a full treasury, strain, hunger), 1 in 5 a season when none is waiting. In 40 Test 6 bot games: 4.4 offered, 3 taken a game.
- **Bug fixed:** the court's own events (data/court.json) were never drawn; now they draw once a season when one could fire. Default game unchanged.
- **Test 6** now also has `yourTable`, `beliefs`, `wiseGuests`, `freedmen`, `yourNature` and `prophecy` (thread 55's oracle, PR 159, merged into this branch).
- **Checked:** 287 tests pass, typecheck clean; 100 seeds default and Test 6, no crash, no broken state.
- **Open:** Heraclitus and Theognis not done (no saved text). The bots take nearly every saying offered; Jacob will see how often he wants to.

## Syracusan tables, beliefs, wise guests and freedmen (thread 63, 2026-12-19)
**Built.** Jacob: "Go" (after deciding the order, Plato only near 388, beliefs as a core pillar, the households of the banished rare). Council doc `docs/council/2026-12-19-tables-freedmen-philosophers.md` (section "Built"), card `docs/research/tables-freedmen-philosophers.md`.
- **Five switches, all off by default:** `yourTable` (plain, open-handed, Syracusan or hidden table; lavish eases strain, then fades and softens your hard rule; flatterers make rosy reports come sooner), `beliefs` (seven sayings, three slots, settle with a cost, then change a rule for good), `wiseGuests` (Philoxenus, a Cyrenaic, a Pythagorean; Plato only autumn 390 to summer 386), `freedmen` (needs `newcomers`; grateful, uneasy or betrayed; the rare households of the banished, labelled as Theodorus' charge), `yourNature` (CK3-style event choices that only a ruler with a given trait, scar, virtue or settled belief sees, shown first with the name in brackets).
- **Preset** `tablesAndSages` = test 6 + these five. Not recommended, not on the test link; test 6 itself is unchanged.
- **Code:** `src/core/court.ts`, `data/court.json` (rules, sayings, guests, eight court events), hooks into tyranny, events, conquest, slide, state; four actions in the Court area; the Yourself card shows the table, beliefs (with bronze coin icons from the art library), guest and freedmen. API for other modules (thread 55's oracle uses it): `registerSayings`, `offerBelief`, `forceBelief`, `onBelief`, `holdsBelief`, `settledBelief`, `settleFor`.
- **Checked:** 264 tests pass, typecheck clean, default game digest unchanged; 100 seeds default and `tablesAndSages`: no crash, no broken state.
- **Fixed on the way (Test 6 bug):** with Test 6 on main, the careful bot crashed in 5 of 100 games ("No women's names for the group campanian"): a Campanian settler's daughter or wife had no name pool. Campanian, Iberian, Celtic, Greek-abroad and Libyan women now fall back to Sicilian Greek (Punic for Libyans) names, as at Entella, where the Campanians "married the wives of the men with whom they had broken faith" (Diodorus 14.9.9). 0 crashes in 100 after; the default game is unchanged.
- **Broke / known limits:** bots never free slaves, so freedmen are covered only by unit tests. The courtSaying event rarely fires, so sayings come mostly from guests (about one guest a game). Pre-existing: the simple bot does not replay exactly with the test 6 switches (test 6 shows the same), so the court replay test uses the careful bot. Screens not yet looked at in a browser.
- **Questions for Jacob:** where the table should live on screen (Yourself card now)? Too much text on the Yourself card with all of it on? Which sayings feel run-changing, which too weak? `yourNature` into test 6 or the next test?
## Duet's town faces in the game: switch "townCasts", on in Test 6 (thread 64, 2026-12-19)
**Built.** Jacob asked whether Duet's new art was in, then picked "Yes, as a switch in Test 6".
- **Found first:** none of Duet's 76 new faces (`docs/drafts/portraits-2/`) matched anyone in the game. Town leading men were random census houses, and Carthage's council has only its four men, who already had faces.
- **Built:** switch `townCasts` (in Test 6). The eight map towns start with Duet's fixed town casts (`docs/drafts/town-casts.json`) in place of generated houses: only houses on stage in the start year (400 for Test 6, so Catana has Magius' Campanians, not Arcesilaus), with the draft's own leans, and its 405 board in a 405 start. A town with fewer than three cast houses keeps generated ones to make three. 44 faces in `ui/art/town-faces/`, shown on the map's town sheet ("Its leading houses") and on the Families page, where real people are marked. Built by `node scripts/build-town-casts.mjs` (safe to rerun) into `data/town-casts.json`; the research card is `docs/research/town-casts.md` (a copy of Duet's draft). No dice drawn, so games with the switch off are unchanged.
- **Fixed on the way:** a son of a real man with no known father could get an empty name.
- **Left in drafts:** Carthage's 15 new people (the game has no place for them; see later.md), the town people of Naxos, Camarina, Selinus and Himera (not on the map), houses that arrive after the start year, and the coin photos (coin art is out of this phase).
- **Checked:** 258 tests pass, typecheck clean; 100 seeds default and `test6`, 0 crashes, 0 broken states (test6: tyrannies 2, plots 7.2 a game, 61 killed). Test link republished.
- **Questions for Jacob:** do the named town people make the towns more memorable? Should Carthage's new cast get a place (more council men, the Libyan leader)?

## Duet's round-2 PRs merged; Test 6 is this build (thread 62, 2026-12-19)
**Merged, no rule change.** Jacob: "Duet finished", "If possible answer its questions", "After duet is done and merged lets call it 6".
- **Merged:** #138, #139, #151, #156, #147, #140, #142, #146, #153, #154, #155, #149, #152, #141 (Duet), and the roadmap #148 through this thread's PR. New files only, except this thread's notes, the library README (CC BY-SA coin photos) and the `menWords` commas fix.
- **Answers:** `docs/answers/2026-12-19-duet-round-2.md`, 21 of 23 answered as small calls.
- **Checked:** 253 tests pass, typecheck clean; 100 seeds default and `test6`, 0 crashes, 0 broken states. Test link republished from this main.
- **Next fix threads (Duet's groups, now with answers):** (1) numbers on screen that don't match the code (`docs/drafts/rulebook-mismatches.md`, fresh-eyes findings); (2) broken text and moods in words (bug hunt, wordings); (3) exile: scenes that never close, exiled men keep office (`src/core/season.ts`, `src/core/ops.ts`); (4) the guard's demand; (5) Libya vow. Then a quick bug hunt (`node scripts/bug-hunt.ts --scale 0.2`) since the hunt ran before the five builds.
- **Answered:** stalled plots and truer whispers are now in Test 6 (Jacob, "Add both"); Steam "far far future MAYBE".
- **Questions for Jacob:** after playing Test 6, were the plots too deadly?

## Test 6: the five builds merged and on the test link (thread 58, 2026-12-19)
**Built.** Jacob: "Merge all", then "I'll playtest 6 which is our current work".
- **Merged** (squash, each after merging the latest main into it): story proposal (#132, docs), cost of tyranny (#136), city politics (#133), conquest (#134), the new look (#135). Conflicts were in the logs (both sides kept), in `data/presets.json` and `data/switches.json` (every preset and switch kept), and in the hook lines of `actions.ts`, `state.ts`, `season.ts`, `types.ts`, `index.ts` and `ui/views/city.ts` (both kept; the city column shows Yourself first, then your circle).
- **New preset "Test 6"** (`test6`): test 5 plus all 20 new switches (8 cost of tyranny, 5 city politics, 7 conquest). It is listed first and recommended; the second island test is no longer the recommended one (its test now checks only that it is still offered). The three single-build presets stay.
- **Checked:** 253 tests pass, typecheck clean; 100-seed runs with no crash or broken state for the default and for each new preset. Test 6, simple bot: 0.02 tyrannies a game, 5.6 plots, 1.2 strikes, 0.69 blows landed. Not tuned.
- **Published:** the test link (https://claude.ai/artifact/8KqQzj6x3QrXRjQKzVZNK4) now opens on Test 6.
- **Broke / known limits:** nobody has looked at the screens with all three builds on together; the city column is now long (Yourself, circle, seats).
- **Questions for Jacob:** after playing, were the three builds too much at once?

## The new look, step 2: the mosaic look on big pictures (thread 56, 2026-12-19)
**Built.** Jacob: "Build it". Display only.
- `ui/components/mosaic-gl.ts` lays the scene tondo (battles, plots, crises, debates) and the title panel as set stones: irregular tesserae, dark grout, slight differences between stones, a bevel that catches a slowly drifting lamp, and a slow push-in on scene tondos (a living tableau). Thin lines (the hair, meanders) survive because a stone splits where the picture changes under it.
- One shared WebGL context for the page; each picture is copied into its own canvas over the SVG, which stays for screen readers and as the fallback (no WebGL: the old drawing). Reduced motion: one still frame, no push.
- Also wired into the Workshop pages' entry files.
- **Checked:** 1280 and 390 wide, title and a scene tondo, no page errors. Small tondos (matters, season cards) are left as drawings: at 76 to 120 px the stones would be mush.
- **Questions for Jacob:** stones the right size? Want the mosaic on portraits or the season cards next?

## The new look, step 1: relief map and movement (thread 56, 2026-12-18)
**Built.** Jacob: "Build it" (to the look proposal below). Display only: no rule, data or log change; replays unchanged.
- **Relief map:** the island map's hills, ridges and Etna now come from real elevation data (AWS Terrain Tiles, SRTM), shaded in the parchment palette by `scripts/make-relief.py` into `ui/art/relief.json` (a 1604x988 JPEG, 86 KB). Clipped to the Natural Earth coast already drawn; the hand-drawn hill strokes and Etna's cone are gone, its smoke and name stay. Rerun-safe (same bytes twice); tiles cached in `.cache/terrain/` (git-ignored).
- **Movement:** `ui/components/motion.ts` remembers keyed values between draws (`data-m`) and animates what changed: ledger numbers count and flash (green up, red down), action coins flip, Carthage's anger track shudders, a plot that moves up a step shudders and its newest step pulses, a seat that changes hands gets an ink wash and one you lost is struck through in red, faction power and mood flash, armies slide to their new place on the map (also when you open the map after the season). All off for reduced motion; the first draw of a game only remembers.
- **Checked:** browser at 1280 and 390 wide, no page errors; counts, flips and flashes seen firing. Army slides not seen live (no army in the field in the first seasons of the quick runs).
- **Broke / known limits:** the relief is today's land (Motya's lagoon and Syracuse's harbours are not ancient). The army slide uses the shield's position including its stacking offset, so two armies swapping order nudge a little.
- **Questions for Jacob:** relief strong enough, or too strong behind the labels? Any movement too much?

## Making the game look better, a proposal (thread 56, 2026-12-18)
**Proposal only, no game change.** Jacob: "what can we do to make our game look better?" (like xQc's vibe-coded games), then "can I have you or ChatGPT or another AI... work in Blender, work in Photoshop". Doc: `docs/look/2026-12-18-look-better.md`; mockups in `docs/look/2026-12-18-mockups/`.
- **Built:** two mockups. A: the island map shaded from real elevation tiles (AWS Terrain Tiles) in the parchment palette, towns and roads on top. B: a WebGL mosaic shader that lays any picture as stones with grout and light.
- **Found:** xQc's look comes from Unreal Engine 5 and Roblox, not from the AI; for a reading-and-choosing game the gains are light, depth and motion. Tiers cheap / medium / costly; Blender (via Blender MCP or headless scripts), Photoshop or Photopea MCPs and image models covered with limits.
- **Broke:** nothing. Mockup A uses the modern coastline; town positions there are hand-placed and unverified.
- **Questions for Jacob:** which starred pick first (relief map, mosaic shader, living scenes)? Modern coastline OK with ancient harbours drawn on top? Try image-model art at all? Graphics card and Blender on his PC?

## Conquest built: fates of towns, newcomers, sieges, the seizure (thread 54, 2026-12-19)
**Built, one PR (#134, spec and build), not merged.** Jacob: "All of this sounds good. Begin." Preset **Conquest test** (`conquestTest`) = test 5 plus seven switches: `townFates`, `newcomers`, `payInLand`, `scarredMap`, `theodorusMirror`, `cityBread`, `citySeized`. Code `src/core/conquest.ts`, data `data/conquest.json`, tests `tests/conquest.test.ts` (9), counts `npm run conquest-runs`.
- **Changed:** the island map draws emptied towns faded with "(empty)" and razed towns struck through "(ruins)"; the city sheet lists what you did and Syracuse's newcomers. The muster counts up to 2 men from the newcomers.
- **Measured (100 games each, conquest preset):** 0 crashes, 0 broken states for careful, iron hand, patron, careless. The city was seized in 13 careful and 11 iron-hand games; the rest of the new paths are rare in bot runs because bots never answer a fate (it follows the march order), so the unit tests drive each fate directly.
- **Broke:** nothing found. Standard digest and 100-seed sim unchanged.
- **Questions for Jacob:** is a seizure in about one game in eight (when you march far while the rich hate you) too often? Should the 398 opening start with Catana given away and the Leontines already in Syracuse? Want it on the test link?

## Conquest council: resettlement, fates of towns, sieges (thread 54, 2026-12-18)
**Spec only, no code.** Jacob, after reading Romm's *Plato and the Tyrant*: "do we have the population resettlement mechanics ... you take over a city and then you move all the people back to Syracuse?" Answer: no (spare or sack before the march only). Council: `docs/council/2026-12-18-conquest.md`; seats in `docs/council/2026-12-18-conquest/`; card `docs/research/conquest-aftermath.md`.
- **Proposed switches:** `townFates` (a verdict card when a town falls: spare, bring to Syracuse, sell, ransom, give the land away, raze), `newcomers` (named groups in Syracuse that wait outside the walls with a walkout clock until settled), `payInLand` (mercenary colonies, unparked from later.md), `cityBread` (bread counts both sides; who goes hungry when Syracuse is besieged; the city seized while you are away, 405), `scarredMap` + `theodorusMirror` (marks that stay, the island flips, Theodorus' speech with your own list).
- **Hooks handed to sibling threads:** the household mark when the city is seized (Plutarch, *Dion* 3), grudges carried by moved families, one chronicle line per fate.
- **Broke:** nothing (docs only).
- **Questions for Jacob:** choose a fate after the fall or before the march? Outrage by kind (Arcs) in or out? Can the 405 seizure happen in test games? Build, and in which order?
## Early-access roadmap council (thread 61, 2026-12-19)
**Docs only, no game change.** Jacob: "Get a council together to debate and decide on timeline. Approach like steam early access with various updates." Record: `docs/roadmap.md`.
- **Built:** nothing in the game. **Changed:** nothing he owns; scope and phases unchanged.
- **Proposed:** finish the island (gate), then the Godot move, then 0.1 "The Sword" (launch), 0.2 "Siege and Sea", 0.3 "The House", 0.4 "The Follower", 0.5 "Beyond the Strait", 0.6 "The Heir", 0.7 "Sellswords", 0.8 "Burn the Ships", 0.9 "The Founders", 1.0 "The Historian", then Chapters. Each update: one system, one story arc, one art pass, fixes, a playtest. Starts arrive with the system they need.
- **Decided:** Godot move after the gate, before 0.1 (Jacob). Next playtest is test 6, not test 5 (Jacob).
- **Questions for Jacob:** the update order; the 0.1 default switches after he plays; Steam ever; Krita trial.

## War and battles council (thread 59, 2026-12-19)
**Report only, no game change.** Jacob: "How can we improve the war and geo politics and battles", then "Look for games to use as inspiration". Record: `docs/council/2026-12-19-war-battles.md`; card `docs/research/war-gaps-397-392.md`.
- **Built:** nothing in the game. **Changed:** nothing he owns.
- **Ranked:** 0 play test 5 (unplayed) or a war sampler; 1 battles in rounds with a hand of cards; 2 sieges as projects; 3 Carthage shows its aim and works on two arms; 4 wing commanders and the victorious general; 5 winter, isolation and disaster; then lords in the middle (scope), let hunger fight, a peace worth winning, land and sea together.
- **Questions for Jacob:** test 5 or a sampler first; cards in rounds, appealing or too board-gamey; siege engines back in; two lord cards in scope; should a winning general become a danger?

## City politics built (thread 53, 2026-12-18)
**Built, in PR #133 with the council doc.** Jacob: "Build all 5". Switches `ties`, `patrons`, `marriageHouses`, `nemesisShown`, `circle`, all off by default; setup `cityPolitics` turns them on over test 5.
- **Built:** your circle as a ring of seven seats at the top of the city column (one word each, lines for kin, quarrels and friends, one voice a season, who has gone); "Call on a tie"; patrons' debts with a yearly reckoning; houses that follow a man, pass to his kin, go leaderless and are claimed by marriage ("Marry into a fallen man's house"); Marked men with the deed they remember, shown under the circle, who speak when they return or strike and grow while left alone.
- **Changed:** nothing in games without the switches (all 228 tests pass; the 100-seed run is clean).
- **Broke / known limits:** you die more often with the five on (killed 24 to 37 in 200 games), mostly from houses: Hipparinus' house votes and plots with him. Renamed men (Megacles, Execestes) are not turned into links inside old log sentences, which match names from the data file. The circle's ring was checked in a browser at 1280 and 390 wide; the Marked list was checked only by tests.
- **Questions for Jacob:** too deadly with houses, or right? Should a Marked man become a Nemesis faster if he was your friend (the parked `nemesisFaster`)? Next from the council: wives and sisters as people, heirs, Philoxenus at court.

## City politics council (thread 53, 2026-12-18)
**Design only, doc PR.** Jacob (reading Romm's *Plato and the Tyrant*): deeper internal politics and relationships without "20 different characters whose names you don't remember"; then "all 5 are good" to succession and rival heirs, a nemesis who remembers, and Plato at court. Doc: `docs/council/2026-12-18-city-politics.md`; card `docs/research/city-politics.md`.
- **Built:** nothing. Ten proposals as switches, top five: nemesis made visible, marriage that swallows a faction (the Hermocrates arc), patrons and the debt that sours, the circle (seven portraits on the season screen instead of the Court page), ties as objects.
- **Changed:** `docs/later.md` (grown heirs, Plato, a pre-405 prologue parked).
- **Broke:** nothing. Measured on main: 200 test-5 games, careful bot, 0 crashes, 0 broken states, nemeses 0.28 a game.
- **Questions for Jacob:** which starred proposals first, and into the next test? Seven circle seats or five? Plato as a what-if now or Phase 3? Wives' lines every season or only in scenes?

## The cost of tyranny, builds 3 and 4: the city's slide and the reckoning (thread 52, 2026-12-19)
- **Built:** `tyrantsBook` (eight measures in `data/measures.json`, each opened by a crisis and by how many stand before it; one a season; permanent; seize and disarm need theirs; every three measures +1 to every plot), `cityLife` (Thriving to Broken from visible parts; a State of the City roll each season, 3d6 + goodwill − unrest: riot, a family's flight, quiet, festival; no festivals once gatherings are banned), `rosyReports` (with hard rule or four measures the word is shown a step better "as your officials report it" until you feast, dine, give grain or hear a petition; a Silent city brings no requests from the citizens; warnings short of Named come vaguer), `reckoning` (once, Silent or Broken, at war, called a tyrant, four harsh acts on record: Theodorus speaks with your own charges, Diodorus 14.65-14.70; at the end a friend and an enemy write up your reign, then the fates of house and city and the Archytas line). Rules in `src/core/slide.ts`; "The city under you" block under Yourself; the end screen shows the reckoning. All in preset `costOfTyranny`, now named "The cost of tyranny". Bots sign open measures when in danger (simple and tyrant bots).
- **Counted (100 seeds, not tuned):** second island test + all eight, simple bot: 3.2 measures a game, State of the City riots 1.8, flights 4.9, festivals 1.0 a game; Theodorus spoke in 78 of 100 games. Preset, careful bot: survived 84, called a tyrant 17 of 20 seasons, Theodorus in 51 games. Preset, tyrant bot: killed 71, 3.0 measures.
- **Worth Jacob's look:** even the careful bot is called a tyrant most seasons, because imprisoning and hiring add fear and goodwill fades; Theodorus speaks in half or more of games. Both are the design doing what it says, but may be too common; not tuned.
- **Known limits:** Part 6 is only inside the book (no cap on other big decisions yet). The two historians are built from counters and the ledger, so their lines are plain.

## The cost of tyranny, build 2: the house pays (thread 52, 2026-12-19)
- **Built:** switch `householdPays` (Part 3 of the council doc): your kin on the Yourself card with one word each; the tie with Hermocrates' house (every plot 1 weaker while Polyxenus stands with you; it breaks if you strike at him or Theste or your house is hurt, and he flees, with Theste's answer from Dion 21); a plot that strikes while your house is unguarded (guard unpaid, sullen, away, or you in the field) hurts a kinsman, and a wife so hurt may die the next season, told with both sources; a "This season" warning whenever the house is unguarded and a plot is named; guarding scars or an iron rule make kin afraid, then estranged, once a year; after the second execution each one sours the guard. Data `data/household.json`, rules `src/core/house.ts`. Added to the preset, now "The cost of tyranny: the ruler and his house".
- **Counted (100 seeds, not tuned):** second island test + the four switches, simple bot: kin hurt 0.26 a game, the tie broke 0.21, no wife died (the wives join only in 398); killed 51 (65 without the house). Careful bot on the preset: kin hurt 0.04, survived 87.
- **Known limits:** the wives' death path is covered by a test, not by bot games.

## The cost of tyranny, part one: the ruler, built (thread 52, 2026-12-18)
**Built, one PR (with the council doc).** Jacob: "This all sounds promising begin". The council recommended the ruler first, so this is Parts 1 and 2 of `docs/council/2026-12-18-cost-of-tyranny.md`.
- **Built:** switch `twoBonds` (fear and goodwill; harsh acts add fear that never falls, kindly acts add goodwill that fades in a year without kindness; fear adds up to 3 to defense, hatred +1/+2 to plots at fear 5/8, goodwill −1/−2 at 6/9, contempt +1 when fear 1 or less and goodwill 4 or more; the city calls you king, tyrant or between; "Renounce the harsh road" once, in war, after which harsh acts break the vow). Switch `strain` (strain from blood on your hands, more on a friend or kin; a plot named; a blow survived or a wound; betrayal; an office lost; you choose the column, a free standing choice; a d10 check each season, minor/moderate/severe as Spire; the first season at strain 8 or more is a warning and cannot be severe; feasts and dinners ease it). Switch `scars` (seven scars and three virtues in `data/tyranny.json`, named after passages in `docs/research/cost-of-tyranny.md`; scars with roll effects read as traits; His own prisoner blocks marching, raids and dinners). A Yourself card heads the city column; a line in "This season" when strain is high. Preset `costOfTyranny` = test 5 plus the three switches.
- **Changed (all games):** nothing; both pinned digests unchanged. `brokenState` now checks the ruler's numbers.
- **Counted (100 seeds, not tuned):** second island test + all three, simple bot: 14.6 strain a game, breaks 2.0 minor, 2.2 moderate, 0.1 severe, 0.9 scars, 0.6 virtues; called a tyrant 18 of ~30 seasons. Test 5 + all three, careful bot: survived 86, killed 12; scars 0.9, virtues 0.6, called a king 0.4 times a game. No crashes, no broken states.
- **Broke / known limits:** the bots never renounce the harsh road or move their strain, so those paths are covered by tests only. A column whose scars are used up only gives passing lines. The starting fear (2) ignores a citadel already built in late openings.
- **Questions for Jacob:** after playing the preset: did your ruler feel changed by the end? Are four columns one too many? Should virtues be rarer than one break in four?

## The cost of tyranny, a design council (thread 52, 2026-12-18)
**Proposal only, no code.** Jacob, reading Romm's *Plato and the Tyrant*: "I want the cost of tyranny to be evident", "our character is boring", Darkest Dungeon, Spire and Frostpunk as models, then the philosopher king against the despot, then yes to "the chronicle as a verdict" and "fewer, heavier choices". Doc: `docs/council/2026-12-18-cost-of-tyranny.md`; games seat `docs/council/2026-12-18-cost-of-tyranny/games.md`; history card `docs/research/cost-of-tyranny.md`.
- **Built:** nothing in the game. Eight proposed switches, all off: `twoBonds` (Adamant and Goodwill, Plutarch *Dion* 10 and Aristotle's two roads), `strain`, `scars` (Spire's fallout check, CK3 coping, Darkest Dungeon's virtue), `householdPays` (Papers, Please; the first wife in 405), `tyrantsBook` (Frostpunk's laws from Aristotle's list), `cityLife` (Republic of Rome's roll), `rosyReports` (petitions dry up, advisers flatter), `reckoning` (Theodorus' speech built from your ledger, two historians at the end).
- **Changed:** `docs/later.md` (the proposal, Archytas, *Hiero*, four sources to save).
- **Corrected from the book as Jacob remembered it:** the marriage to Hermocrates' daughter came right after Dionysius took power (406/405), and was his first; the sources split on her end (Diodorus "slain", Plutarch suicide).
- **Questions for Jacob:** which build first (the council says the ruler); four strain columns or three; can the first wife's fate happen in the 405 start; Archytas only as a yardstick in the ending, or a card abroad?

## Story from *Plato and the Tyrant* (thread 55, 2026-12-18)
**Docs only, nothing built.** Proposal: `docs/council/2026-12-18-story-plato-and-the-tyrant.md`; facts: `docs/research/rise-408-405.md`.
- **Built:** nothing in code. **Changed:** nothing in play. **Broke:** nothing.
- **Jacob, same day:** park "The follower" as a definite later prologue and tutorial (`docs/later.md`); find later beats instead. Done: `docs/research/later-beats-397-354.md`, six arcs from 397 to 354 with hooks.
- **Questions for Jacob:** which of the six arcs to design first? Paste Diodorus 15.6 to 15.7 if wanted (not saved).

## Polish pass: plots that break, truer whispers (2026-12-06)
**Built, one draft PR, not merged (Jacob merges).** Jacob: "I was hoping for more polish or aoe2 or my game", then "1 and 2 if viable useful", "Ok do it". Report: `docs/playtests/2026-12-06-polish/report.md`.
- **Built:** switch `plotsBreak` (a plot stalled three seasons breaks: a waverer betrays it, a bold leader strikes in desperation, or it fades) and switch `truerWhispers` (below Named, a whisper only when the plot did something new). Both on in `secondIslandTest`. Five new tests in `tests/switches.test.ts`.
- **Changed (all games, wording only):** "his master" for a mistress, he/his for women in several lines, a stray capital, "You let the matter lie", Carthage's trade line shown less often. Both pinned digests re-pinned; same game states move for move.
- **Measured:** no broken states on main (12,600 + 12,200 games). After: warnings come true in 47% of the careful ruler's games (was 33%), quiet stretches of 8+ seasons 14% (was 25%).
- **Broke / known limits:** rulers die more often (careful ruler 6% to 14% over 30 seasons, 1,000 games). Three gentler settings did not help. No browser, so no screen was looked at and no CSS was changed; a private build preview was published instead.
- **Questions for Jacob:** keep both rules, only the truer whispers, or both with a cooling-off after a fade? Is one dead careful ruler in seven too many?

## Test 5, the deeper war, built (thread 49, 2026-11-27)
**Built and merged (PRs #122 to #128).** Jacob: "ok do it", then "everything from all three councils", "I will wait if needed", "make sure council plays before me". Preset `test5` ("Test 5: the deeper war", 20 seasons from autumn 400 BC) turns on every switch below. Old presets replay as before.
- **Built:** `test5Fixes`, `evenBattles`, `battleScenes`, `groundChoice`, `contingents` (stage 1); `carthageReturns` (stage 2); `fleets` (stage 3); `friendsAbroad` (stage 4); `crisisScenes`, `assemblyDebates` (stage 5); `libyaCrossing`, a what-if after Agathocles (stage 6). Details in `docs/decisions.md` (six entries dated 2026-11-27, thread 49).
- **Council playtest:** five war-council testers, 200 games each on `test5`: `docs/playtests/2026-11-27-test5-council/council-runs.md`. The first run found two broken states (a debate won by a man who died before the vote); fixed in #128; second run clean. Survival 72% to 84%; battles won about as often as lost; the diplomat never fights. Browser: the scenes, the Libya panel and the landing checked at 1280 and 390 wide, no page errors.
- **Changed:** a scene that waits for a choice opens on load like a battle; "Leptines'" in roll labels (with `test5Fixes`).
- **Broke / known limits:** bot games played through `runBotGame` do not replay from their inputs (bot answers are not all recorded; player games replay). Bots never sail to Rhegium, so the Italian league never woke in counts. Libya simplifications in `docs/later.md`.
- **Questions for Jacob:** is Libya worth keeping as a what-if, or should it wait for the Agathocles campaign? Debate levers: too many, or right? Should a burnt fleet be rebuilt only in Libyan ports (now) or also at home?

## Going abroad, the spec for test 5 (thread 48, 2026-11-27)
**Spec only, no code.** Jacob: "I want to be able to invade carthage and I want to have dilpo with greece city states and other powers if theres history behind it"; then "Have councils look into these issues"; then "ok do it" to the test 5 plan (this thread has items 1 and 5). Spec: `docs/council/2026-11-27-abroad.md`; seats in `docs/council/2026-11-27-abroad/`; card `docs/research/powers-398.md`.
- **Spec 1, `carthageReturns`:** a lost army starts a recovery (Recover goal, Take in the exiles, Magon's courting; 14.90), `armiesLost` fades, a truce after a treaty, a yearly council debate scene with three named speakers and your levers (herald, paying a man, sparing them), a second, bigger expedition from Libya, Sardinia and Italy, announced a season ahead (14.95.1), unrest while a landing goes unanswered (Republic of Rome).
- **Spec 2, `friendsAbroad`:** Sparta, Corinth, Locri and the Italian Greek league as cards on the map's edge with a mood word; Rhegium as a town; actions envoy, marriage, ask for help, gift, recruit in Laconia; Sparta's help (Pharacidas, a squadron, a band) as objects that leave if its favour drops (Pax Pamir), Pharacidas' veto of a liberty vote (14.70); the league wakes only when poked (Here I Stand, 14.91.1).
- **Spec 3, `libyaCrossing`** (Jacob then asked for everything in test 5): carry the war to Libya after Agathocles, built last: a small Libya map, the crossing with 47's fleet, burn the ships, living off the farmland, towns that come over and fall away, Carthage's forced debate (recall, arm the citizens, strike Syracuse), Carthage besieged but never stormed, Xanthippus if you ask too much, the keeper at home and slipping away alone.
- **Scope changed** (Jacob's ask): those few cards, Rhegium and the Libya what-if are In.
- **Compatible with** thread 46 (debate and veto are big scenes) and thread 47 (allied squadrons, the crossing, Carthage's contingents).
- **Questions for Jacob:** can Pharacidas' veto be refused? Debate scene yearly or only after big blows? Should Rhegium's second front open in year one or only when poked?

## Jacob's test 4, read from the save (thread 43, 2026-11-27)
**Report only.** Jacob played the Near-war test (v26) for six seasons and stopped: "basically done with this save". Debrief: `docs/playtests/2026-11-27-jacob-test4/debrief.md`, save beside it (replays exactly).
- **Verdict:** the war had a full arc but was over in four seasons (two after the landing): two wins, Himilcon's army destroyed, peace for 2 silver. Easy again; danger only at home (both factions Rebellious, two plots). Jacob did not see the battle at Acragas: a battle Carthage starts is one line in the summary.
- **Bugs found, not fixed:** "the army wants battle" fires before the season's battle; the landing warning counts men before that season's hiring (30,000 said, 55,000 landed); "You's hold on the generalship" and a New/Settled flip in one season; a rival for less than a season.
- **Starred fixes (Jacob picks):** a battle scene for every battle (thread 46), Carthage stays after one lost army (switch), battles closer to even (switch), the two war bugs, the drag-preview hint.
- **New threads from his ideas:** 46 big event scenes; unit types and terrain.
- **Questions for Jacob:** was the war too short? Why stop at six seasons?

## Contingents, ground and a small navy, the spec for test 5 (thread 47, 2026-11-27)
**Spec only, no code.** Jacob: unit types ("cavalary and war elephants"), ground a better and luckier general sets up, town contingents that "backstab us or fight worst or break first", "maybe some navy"; then "Have councils look into these issues" and "ok do it" to the test 5 plan. Record: `docs/council/2026-11-27-units-ground-navy.md`; five seats in `docs/council/2026-11-27-units/`; card `docs/research/units-and-ground.md`.
- **Contingents** (switch `contingents`): up to five named parts per army, hearts read from town, faction or pay; Carthage's envoy and the Sekigahara-style loyalty test answered by a bond (hostages, pay, friendly house); breaking first; +1 before their own walls; far from home they go home unless paid; towns remember. Carthage's army the same.
- **Ground** (switch `groundChoice`): one ground roll (general's skill, local knowledge, horse), ground cards per place, two wishes, caught crossing a river on a win by 3, refusing battle as a roll, pursuit data for thread 46. Three arms (heavy, horse, chariots); horsemen read the rich families (an inference, labelled).
- **Navy** (switch `fleets`): scope changed by Jacob's ask (`docs/scope.md`); one named fleet each side in squadrons, orders, the crossing, blockade, the sea-threat warning, one sea battle, the admiral as rival, who rows.
- **No elephants** in 405 to 395 (Pyrrhus about 278; Carthage's 262, after the span). Parked items in `docs/later.md`.
- **Sent to** thread 49 (the test 5 build) and thread 48 (it uses "the fleet" and "the crossing").
- **Questions for Jacob:** is the loyalty test too harsh (a whole contingent changes sides)? Do Carthage's contingents make it easier for you?

## Big scenes, the spec for test 5 (thread 46, 2026-11-27)
**Spec only, no code.** Jacob: battles, serious plots and crises should get their own pop-up with art, some multi-part; "Have councils look into these issues... I prefer us being inspired by other games than you making up stuff"; then "ok do it" to the test 5 plan. Spec: `docs/council/2026-11-27-big-scenes.md`; games report `docs/council/2026-11-27-big-scenes/games.md`; history card `docs/research/big-scenes-history.md`.
- **Every mechanic names its game or passage** (Six Ages, King of Dragon Pass, CK3 Struggles and schemes, Disco Elysium, Banner Saga, Griftlands, Republic of Rome, Pentiment, Stellaris; Diodorus 11, 13, 14, 15, Thucydides, Plutarch).
- **Build order for test 5:** (1) scene frame and report scenes, no rule change; (2) battle and sea-battle scenes, switch `battleScenes` (ground, plan, a turning point picked from the state, after the battle; Carthage-started battles move to the player step); (3) plot and crisis scenes, switch `crisisScenes`. The debate waits for after test 5.
- **Fits with thread 47** (ground, contingents) and the navy; can be built first with stand-ins. Sent to thread 49 (the test 5 build).
- **Checks:** docs only; `npm test` 203 of 203, 100 seeds 0 crashes, 0 broken, 17 tyrannies.
- **Questions for Jacob:** may a scene kill you, with odds on the button; pop-up only for battles, plot strikes and lost seats; debate after test 5?

## The season screen, simplified (thread 44, 2026-11-27)
**Built.** Jacob: "incorporate layout suggestions as you see fit before my test" (the 17 from `docs/playtests/2026-11-26-ai-first-impressions/findings.md`). Display only: no rule, data or log change.
- **Order:** what changed, the war strip, then Matters, Petitions, your council, Your actions. The season's full news ("Everything that happened", with "What shifted") folds at the foot of the column, closed. "How last season ended" moved below the actions.
- **Rules one look away:** the paragraphs over matters, petitions, actions and the council are "How this works" tooltips; each matter's source line is a "From the sources" fold; die and modifiers in a matter's choice show on hover (the chance stays).
- **City column:** each faction shows power, mood track, leader and the agenda as dots ("step 2 of 4"); wants, step names, when done and what slows it fold under "What they want, and how to slow them". A faction one step from done shows a warning line. Seats lose the "Granted by whoever rules" line (it is in the seat's tooltip); voted seats keep their race line.
- **Dangers:** two or more Whispers plots you know nothing about read as one card ("Two plots, source unknown"); "What you can do", how quarrels work, and enemies and rivals are folds.
- **First-season box:** at the top, says matters come first and the news is folded. Title screen: "Rules on" moved inside each setup's "What to watch for" fold.
- **Phone:** a long action cost ("Swear a quarrel") pushed the page 58 pixels wider than a phone screen; it now wraps.
- **Counts,** Near-war test, seed 4242, desktop: first season 2,393 words to 1,528 (season column 1,263 to 843; city 533 to 268; dangers 347 to 167), page 5,154 to 4,156 pixels tall. Third season 2,691 to 1,770. Buttons unchanged (119).
- **Already done before this thread:** unavailable actions folded (4), dice lines hidden (3), harvest lines merged (3), Who matters (9), mood track and agenda slowing (17), "See Dangers" label (7).
- **Not built, parked in `docs/later.md`:** short personal names for titled rivals (10: needs invented names, a content call), systems introduced over the first year (16: changes the opening, Jacob's call), a smaller ledger (12: Jacob reads the ledger), numbers out of story sentences (15).
- **Checks:** `npm test` 201 of 201; typecheck clean; 100 seeds 0 crashes, 0 broken states, 17 tyrannies (same as before); UI walk 115 snapshots, 0 page errors.
- **Questions for Jacob:** after test 4, is the folded news missed? Is the actions list (about 30 buttons) the next thing to shrink?

## Council fixes for test 4 (thread 43, 2026-11-27)
**Built.** Jacob picked "Bugs plus the two rule switches". Both switches on in the Near-war test; the test link is updated.
- **Fixed:** a general who fell in battle no longer comes back "in disgrace" to die twice (`src/core/island.ts`), and his leaderless army is "Carthage's army"; peace terms name only the silver the payer has (`termsFor`); the night march looks at the march before this season's (`movedBefore` on the army), and the battle odds count holding the line's draws and a combined attack's late parts; the header says the guard is "marching with the army"; the keeper line says "no change to your defense" instead of "your defense 0"; the city table says "In 405: ... Now yours" for towns that changed sides; the muster form no longer shows your own face; "6 in 6" reads "certain"; the opening line no longer repeats its date.
- **New switches:** `carthageStays` (knobs `data/war.json` `stays`) and `aweNeedsMarch` (`src/core/island.ts` goOverMods and goingOver). Details and counts in `docs/playtests/2026-11-27-war-council/report.md`. Landing to Carthage wanting out: 3.3 to 4.1 seasons (was 1.9 to 2.8). Survival 78% to 92%, about as before. Not tuned.
- **Not fixed:** two people share the title "captain of the guard" (Aristotle holds the seat; "the captain of the guard" is a separate invented man); the plan logs twice when you set plan and reserve; Aristotle's repeated petition.
- **Checks:** `npm test` 203 of 203; typecheck clean; 100 seeds 0 crashes, 0 broken, 17 tyrannies; `npm run war-runs -- --seeds 200 --preset nearWarTest` 0 crashes; 1,500 council games 0 crashes, 0 broken, 0 replay differences.
- **Changed for Jacob:** Near-war games replay differently from before (new switches, night-march fix).
- **Questions for the next design session:** after test 4, does Carthage's war last long enough? It is still easy (deaths come from home).

## War council: AI testers play the Near-war test (thread 43, 2026-11-27)
**Report only.** Jacob: "Have a council test the war system before me." Report: `docs/playtests/2026-11-27-war-council/report.md`; numbers: `council-runs.md` beside it; script `node scripts/war-council.ts --games 300` (five testers: warlord, defender, diplomat, one-big-army exploit hunter, turtle; `--one warlord:7` prints one game's log).
- **Built:** the script only. No rule, data or game code changed.
- **Verdict:** the war has a face (war card, houses, gates, plate) but ends too fast and is too easy. Every tester survives 85% to 95% of 300 games; Carthage lands in nearly every game and turns to peace within about 3 seasons of landing. A muster at Syracuse still wins open towns by awe ("6 in 6").
- **Broke (found, not fixed):** a general who fell in battle is set back to "disgraced" when his army is destroyed and starves himself a second time (`src/core/island.ts` line 364); treaty text promises more silver than Carthage's treasury pays (`applyTerms`); the plate's odds leave out the night march and use the army's current place; the header says the guard is "at your door" while it marches; the keeper's +1 disagrees with "your defense 0"; the 398 opening keeps 405 city notes; a stale "walls weak" war matter; an extra "captain of the guard" in the muster list.
- **Checks:** 1,500 games, 0 crashes, 0 broken states, 0 replay differences. Browser games were on the build before PR #110 (season screen layout).
- **Questions for Jacob:** which of the starred five to build before test 4 (rules as switches); should Carthage's first expedition last about a year; should towns come over by awe at all.

## Portraits and more art (thread 40, part 2, 2026-11-27)
**Built.** Jacob: "Why not add portraits and art".
- **Carthage's council has mosaic faces**: Duet's draft looks (PR #95) for Himilcon, Magon, Hanno the elder and Bomilcar, now `ui/art/carthage-looks.json` and `ui/art/portraits/<id>.webp`. Drawn in a real browser with the mosaic editor's own code; a check re-drew Dionysius byte for byte the same as his file. They replace the flat medallions shown in part 1 (those stay in the library). The test now wants a portrait for every Syracusan and every man of Carthage's council.
- **Season cards** carry a season picture (vintage, winter, spring, summer).
- **The war's events:** peace envoys get the treaty, a victor's welcome the trophy.
- **Waiting:** Dion, Aristides and Magon's son have looks but are not in the game yet (`docs/later.md`).
- **Checks:** `npm test` 200 of 200; typecheck clean; 100 seeds: 0 crashes, 0 broken states, 17 tyrannies.
- **Looks fixed (Duet's notes, Jacob delegated the call):** Dionysius' cloak is gold, not Carthage's purple; Thearides has black hair like his brothers; Daphnaeus wears a general's helmet and Demarchus has white hair, so the two are told apart. Only those four pictures changed (the other 20 re-draw byte for byte). Still lilac, not changed: Theste's veil and Doris' hair bag.

## Playtest bot (2026-11-27)
**Built, not merged.** Jacob: "Run the playtest bot". A headless bot, `npm run playtest` (`scripts/playtest.ts`, tables and charts in `scripts/playtest-report.ts`), plays every setup on main with seven kinds of player and a one-action sweep: 23,520 games in about 10 minutes on 4 cores, fixed seeds, every game replayed to check it comes out the same. Report: `docs/playtests/2026-11-27-playtest-bot/report.md`; tables: `results.md` beside it.
- **Broke:** a dead man keeps his council seat while you are in exile (everything-on setup, 7% of games; `npm run playtest -- --one everything:idle:4`); a dead man started a plot once (`fallen:carefulDice:97`, an answer to a matter about a man who died earlier that season). No crashes, stuck seasons or replay differences.
- **Never happens:** "Men for the walls"; "A seat lost: Arrest"; any petition for land (nothing makes one); Motya changing sides (0 to 2%).
- **Nothing wins almost always:** the careful bot in the first island test is the only one over 90% (92%); careful and patron 86% in the second test. No single action or greedy plan is an exploit.
- **Not changed:** no game code or data. Fix ideas are in the report. The six tyrant campaigns are not playable yet (PR #96), so they are not covered.

## War and geopolitics focus, all four stages and the Near-war test (thread 41, 2026-11-27)
**Built.** Jacob: "Build it" (council's recommended picks), then "For test 4 why not add the stuff you say come next". PRs #99, #102 to #106.
- **Switches, all off by default and all on in the Near-war test preset:** `warFocus` (the war card: aims, ledger, weariness, peace terms, announced landings, the pendulum, raids and courting, war matters, the war strip, war chapters), `townBoards` (three houses a town, divided towns, gates from inside, purges on defeat, Court a house), `armySupply` (supply by area, Ravage, Reinforce, allies drift home, burnt fields, drag the army on the map), `battlePlate` (plan, reserve, earned stratagem, the plate on the island page, a beaten general may fall).
- **Near-war test:** opens spring 398 BC (`src/core/opening.ts`, `docs/research/opening-398.md`), 14 seasons, check-ins at 5 and 10. This is test 4, on the test link.
- **Checks:** `npm test` 201 of 201; 100 seeds 0 crashes, 0 broken; `npm run war-runs -- --seeds 200 --preset nearWarTest` 0 crashes (`--without <switches>` compares).
- **Not built:** garrisons as their own rule, a Sicel lord who feeds one side, the army cartouche on the map, side patterns on the map, the season replayed on the map, wing commanders by name. Bots never set a battle plan, Ravage or Reinforce.
- **Third test overlap:** "Carthage that can pay" (`docs/playtests/2026-11-27-jacob/notes.md`) is not built; Jacob picks.
- **Questions for Jacob:** after test 4, does a war read as a story? Is the plate worth its screen space? Should plague end Carthage's war (old rule) or only tire it (now)?

## Duet's PRs merged and two bugs fixed (thread 42, 2026-11-27)
**Built.** Merged #86, #95, #96, #97. Fixed the two bugs the playtest bot found: a dead man kept his council seat while you were in exile (`src/core/exile.ts` now refills seats each exile season), and a dead man could start a plot from an event answer (`src/core/events.ts`). Rerun of the two exile setups: no problems in 4,200 games.
- **Changed for Jacob:** exile games with the council switch can replay differently from before.
- **Questions for the next design session:** the portraits in #95 are drafts in `docs/drafts/portraits/`; which go into `ui/art/`?

## Duet review and new jobs (thread 42, 2026-11-27)
**Report and prompts only.** Duet's work checked (`docs/duet-review-2026-11-27.md`): research good, quotes verified, portraits usable, playtest bot found two bugs (a dead man keeps his seat while you're in exile; a dead man starts a plot), not fixed yet. Twelve new self-contained jobs in `docs/duet-prompts.md` (3 to 14).
- **Questions for the next design session:** which Duet drafts to merge; who fixes the two bugs from #97.

## The art library, fixed and in the game (thread 40, 2026-11-27)
**Built.** Jacob, on PR #89 (Duet's art library): "Fix, expand upon, and add the art where you can and in the future." Merged with #89's own commit, so #89 counts as merged.
- **In the game:** the library's 39 event scenes are game pictures now (`scripts/build-library-art.mjs` writes `ui/components/library-scenes.ts`); 32 events, matters, exile and dinner asks that shared a generic picture got their own (Damocles' banquet, trials, treaties, bribes, the Punic fleet, mourning, the siege tower and more; list in `docs/art-direction.md`). Carthage's council has faces on the island view, and Carthage's horse-and-palm coin heads its panel (`ui/components/library-pictures.ts`).
- **Expanded:** medallions for Hanno the elder and Bomilcar, so all four council men have one. The Carthage coin type is now sourced (`docs/research/art-motifs.md`, from the saved Wikipedia coinage page; meaning of horse and palm disputed, shown).
- **Fixed:** the stray Python cache file is gone and ignored; the library README says what is in the game. My earlier "Doris looks bearded" was wrong: it was the small contact sheet.
- **For the future:** `CLAUDE.md` now says to look in the library before drawing anything new, and to bring art in only through the build script.
- **Not done:** the 32 real pictures still need downloading on Jacob's PC (Wikimedia is blocked from the cloud); seven scenes and the city coins wait (`docs/later.md`). The 24 Syracusans keep their mosaic portraits.
- **Checks:** `npm test` 195 of 195; typecheck clean; 100 seeds: 0 crashes, 0 broken states, 17 tyrannies, output identical to before the change.
- **Questions for Jacob:** do the flat medallions suit Carthage's men, or should they get mosaic faces like everyone else (the Duet portrait prompt covers that)? Any picture swap that feels wrong?


## Fixes from the second test (thread 39, 2026-11-27)
**Built.** Jacob: "Build all and have council decide on the rule changes" (the 30-item list from thread 38). All on in the Second island test preset; the test link is updated.
- **Bugs (PR #90):** guard pay follows the men; open towns in their side's colour; marriage by sex (the form names the spouse and says the dowry is yours); she/her in the standing line; Aetna freed when the exiles come home; "Pay in land" needs Leontini as ally or yours; no raw role names ("FavouriteKin"); "that you blackmailed him".
- **Display:** the ladder step "A player" is now "A power", with "Next: ... Has: ..." as a list; mood track labelled Rebellious ... Loyal, with "Angry or worse backs plots"; each agenda says what slows it; seat cards follow the holder's attitude at once (mint: "each Autumn"); the town sheet's "Toward you" reworded; dotted rings on the map round towns within 6 days of your army; **orders from the map** (a town's sheet has March buttons, one action, battle odds shown, result in the sheet); a rival who likes you says what his love does; Carthage's anger track marks 6, 7, 8 and a line warns a point before any bloc wants war; Strike coin greys out and the levy on the rich leaves the list when they would bring in nothing; the army card says how it eats; Muster says why men can't join an army in the field; **the chronicle cut to its arcs** (how it ended, the four main threads, each year's turning points; the whole year folded; Jacob's game shows about 600 words of about 6,800); **"Coming for you"**, one card at the top of Dangers for the person most likely to end your rule (why, his plot, the factions behind it, what he did lately, what you can do), with a line in "This season".
- **Rules (council, `docs/council/2026-11-27-second-test-rules.md`):** six switches, on in the preset: `guardBattleOnly`, `devotedHoldsBack`, `carthageHolds`, `libyaSpared` (the cause of the quiet war: Carthage levied Angry Libyans into revolt), `mintHabit`, `petitionOffers`. Not built, parked in `docs/later.md`: the seat cap, the pay-in-land promise, ravaging, dragging armies and area foraging, Carthage's diplomacy while recalled. Court and Families: no change; ideas parked.
- **Batch** (`node scripts/second-test-batch.ts 100`, 30 seasons, preset with and without the six). No crashes or broken states. Libyan revolts fall from about 1.7 to 0.2 a game and the longest war lull from about 6 to 3 to 5 seasons; landings fall too (fewer recalls, fewer re-landings). The guard ends larger. The iron hand dies more (28 to 41 in 100), the careless ruler a little more, the careful ruler the same. Not tuned.

| bot | rules | crashes | broken | ruling at 30 | killed | deposed | tyrannies | landings | Libyan revolts | war seasons | longest war lull | guard at end | strikes of coin |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| careful | without | 0 | 0 | 91% | 9 | 0 | 0.03 | 1.73 | 1.73 | 13.67 | 6.44 | 2.49 | 0.66 |
| careful | with the six | 0 | 0 | 91% | 9 | 0 | 0.07 | 1.24 | 0.19 | 12.88 | 5.61 | 4.39 | 1.04 |
| patron | without | 0 | 0 | 98% | 2 | 0 | 0.00 | 1.74 | 1.66 | 12.75 | 6.06 | 2.62 | 0.34 |
| patron | with the six | 0 | 0 | 94% | 6 | 0 | 0.00 | 1.22 | 0.06 | 13.01 | 4.56 | 4.12 | 0.14 |
| tyrant | without | 0 | 0 | 72% | 28 | 0 | 1.10 | 1.45 | 1.40 | 10.65 | 5.07 | 3.45 | 5.88 |
| tyrant | with the six | 0 | 0 | 59% | 41 | 0 | 1.27 | 0.88 | 0.09 | 9.39 | 3.15 | 6.07 | 5.22 |
| careless | without | 0 | 0 | 24% | 76 | 0 | 0.01 | 1.09 | 0.95 | 11.45 | 6.45 | 3.14 | 0.12 |
| careless | with the six | 0 | 0 | 18% | 82 | 0 | 0.00 | 0.74 | 0.06 | 9.23 | 3.54 | 4.26 | 0.09 |

- **Broke or odd:** the map's March buttons appear on free towns under the peace (the town sheet already warns that taking it breaks the treaty; same as the Send the army menu). The logged chronicle text (in the log and in replay-save) is unchanged; only the chronicle page is cut. A grudge from the start data reads its year raw ("..., 405").
- **Changed for Jacob:** his second-test save no longer replays on main (rules changed); it replays on 8915213. The first test digest was re-pinned once (guard pay).
- **Questions for the next design session:** is the "Coming for you" card the right man, and does it warn early enough? Do the six rules make the middle game harder or just different? Should the map's March buttons hide for towns under the peace? Court and Families: fold, cut or give a reason (ideas in `docs/later.md`).

## Focus 1, war and geopolitics: the council (thread 41, 2026-11-27)
**Design only.** Jacob asked for a Paradox-DLC-style focus on war and geopolitics ("Make towns have some independent politics. More events. The better map and army controls. Battle system rules. War system... Better ui too"). Proposal: `docs/council/2026-11-27-war-and-geopolitics.md`; five seat statements and the brief in `docs/council/2026-11-27-war/`; new history card `docs/research/war-and-towns.md`.
- **Built:** nothing in the game. **Changed:** nothing he owns; parked items added to `docs/later.md`.
- **Recommended (all switches, off by default):** 1B the war card (why, aims, a ledger of named events, weariness both sides, peace terms); 2B town boards from the census houses (gates from inside, divided towns, purges on news, Carthage seats its friend); 3B Carthage's pendulum (returns after a revolt, a great expedition when you hold much, generals with standing at home); 4B supply by area with Ravage, reinforce, garrisons and "the levy wants battle"; 5B a one-plate battle, built last; Q6 map orders by dragging along roads plus the war strip; Q7 twelve war matters from state. Four build stages, stage 1 "a war with a face and an end".
- **Baseline:** thread 39's click-to-send, 6-day rings, feeding and muster explanations, anger marks, and its council's switches `carthageHolds` (towns Carthage took are harder to turn for 8 seasons) and `libyaSpared` (no levy on Angry Libyans; not a revolt cap). Read its record before building.
- **Questions for Jacob:** the seven picks; a test preset starting about 398 (scope lists choosing the start date as out); whether `scope.md` should name the current focus.

## The art library (thread art-library, 2026-11-26)
**Built, not wired in.** Jacob asked for "a big collection of art that claude code can look at and use later". It is `assets/library/`; start at its README.
- **What's there:** 399 items. 108 icons (the game's 29 plus 79 new), 68 event tondos (29 plus 39 new scenes), 34 coins, tokens and seals, 21 cast medallions, 10 maps (Sicily, Syracuse, the Mediterranean and blanks), 31 frames and dividers, 45 pattern tiles, 8 textures, and 73 pieces of real art (41 copied, 32 listed to download).
- **How to find things:** `catalog.json` (jq examples in the README), `INDEX.md`, `index.html` (a gallery with a search box that opens from disk) and `preview/*.png` contact sheets.
- **Licences:** real art only public domain, CC0 or CC BY. CC BY items carry their credit line. 74 files were left out, listed in `real/sources.json` with the reason. The maps carry their Pleiades and OpenStreetMap credit lines.
- **To do on Jacob's PC:** `node assets/library/tools/fetch-real.mjs`, then `node assets/library/tools/build-catalog.mjs`. It downloads the 32 checked Commons files (the dekadrachms of Kimon and Euainetos, the Met's Sword of Damocles drawing, Westall's Damocles and more), rechecking each licence first.
- **Tests:** `tests/library.test.ts` checks that every catalog file exists, that real art carries only the allowed licences, that CC BY items have credit lines, and that drawn SVGs stand alone.
- **Questions for Jacob:** which pieces to bring into the game first. For example, the new event scenes for events that share a picture today, or the cast medallions once PR 86 settles the cast.

## Jacob's second island test (thread 38, 2026-11-26)
**Played.** Jacob played the Second island test and was killed in Autumn 399 BC, season 24 of 30, by the exiles' leader's plot. His words: `docs/playtests/2026-11-26-jacob-test2/notes.md`; replay and findings: `debrief.md` there; save `save.json` replays exactly on main (6bd1ae0).
- **Built:** nothing. Report only.
- **Broke (found by the test, not fixed):** guard pay never falls when guard men are lost (he paid 4 a season for a guard of 0); open towns on the map ignore their side's colour (CSS `fill: currentColor`); marriage has no check on sex; standing hints say "He" for women; Aetna stays the exiles' after they come home; "Pay in land" offers a free Leontini; raw role names "FavouriteKin/JokerKin" in an event; the blackmail-reveal line names the teller as the secret's subject.
- **His verdict:** season 10 "right", season 20 "easy" ("I had a good rival for a bit but now I seem to be fully in control of everything"), then dead at 24 without seeing it coming. Chronicle "WAY too long". Same actions over and over (about 20 empty Strike coin and levy actions). Petitions for his seats felt like giving things up for nothing.
- **Questions for the next design session:** the six design questions at the end of `notes.md` (love and rivals, Carthage's garrisons and war pacing, the mint held by a friend vs yourself, deals or a cap on seats, "Pay in land" on a free town); which of the starred fixes in `debrief.md` to build first.

## The contested board (thread 37, 2026-11-26)
**Built.** Jacob said "Go" to the redesign (1B, 2B, 3B) and then "Why wouldn't that be in 2nd test": it is the switch `contestedBoard` (`src/core/board.ts`, `data/board.json`), **on in the Second island test preset**. It turns on escalation, feud, coalition and quarrels with it.
- **Seats:** the six offices plus a seventh, the captain of the guard (Aristotle at the start). Each season a holder who is not you uses his seat for you, for his own, or against you (one plain line on the seat card): a hostile treasurer pays his own people first (silver −1 a season), the mint strikes for you or for his own or debases, the fleet carries his friends' trade or keeps the grain ships in, a general's following grows, the assembly's leader puts a measure to the assembly each spring, a hostile keeper shuts the Island's gates (an action lost once a year), and a captain who turns against you (opinion −1 or worse, a rival, or in a plot) takes the guard out of your defense. The captain and the citadel's keeper in a plot add the guard's strength and 2.
- **How seats change hands:** the assembly votes each spring on its leader, and on the generalship and the fleet while the city is not your tyranny, and on the generalship after any lost battle. Score: seats held (at most 2), following (at most 3), half the power of the faction behind him (the guard has no vote), you back him +2, the holder adds how dug in he is. Mercenaries cannot stand. The race shows on the seat card before the day. Treasury and mint are granted; captain and citadel move only by force or arrest. The captain's post passes to whoever pays the guard if he is arrested or dies, and an unpaid guard (two seasons) picks its own captain.
- **Dug in:** New, Settled, Dug in, Unshakeable (assembly at most Settled, middle seats Dug in, hard seats Unshakeable). Up a step each autumn after a year held; down a step each season the holder is away, and the general's on a lost battle; past Settled it costs 1 silver a year (you) or a faction of power 5 (them), or it slips. Taking back a seat from a man dug in costs his faction a mood step.
- **Losing a seat** outside your own turn opens a crisis matter: bargain (silver, he uses it for you for a year), contest it (assembly or a charge of theft), take it back by force (needs a paid guard), or let him have it.
- **Ladder of standing:** Nobody, Notable, a player, a rival, a pretender, from seats, leading a faction, a following, rival and political ranks. The real cast start Notable. Rising to player, rival or pretender is a scene with choices; other steps are one line. Shown on cards, sheets and "The rising few" under the seats.
- **Matters from moves** (at most 2 a season with the crisis, the old deck loses its second draw): a new holder's terms; a faction's demand when it turns Rebellious (once in 8 seasons); one move a year by each man at Rival or above (a measure in the assembly by faction); a man you hit three times answers, with an ally if he has one; petitions for the use of your seats (half the seasons; refused twice, a grudge and a rival); six petitions from Jacob's draft (PR #84; numbers 1, 3, 6, 7, 9, 15). The draft is in `docs/drafts/petitions-draft.md`; the other fourteen are parked in `docs/later.md`.
- **Actions:** Ask a holder for a favour, Back a man at the vote, Appoint the captain of the guard, Give a city's command (a hostile commander opens the gates when Carthage's army comes).
- **Batch** (100 games each, 30 seasons, second test rules, board off then on): careful 94→92 alive at 30, patron 96→96, iron hand 69→64, careless 36→33. No crashes or broken states. Per careful game: 22 votes, 4 seats lost by vote, 3 to 4 crises, 6 rises, 30 board matters (about one a season), 12 petitions; all events 56→80 a game. Not tuned.
- **Engine call made here** (the draft's open question): petitions are event-style data like the dinner asks, not choices on the old yes/no petition.
- **Changed for Jacob:** `docs/scope.md` names the seventh seat and city commands. His first second-test save no longer replays on main (he said he doesn't mind).
- **Broke or odd:** the seat card's race and the vote line use small numbers in the why text; the votes happen in spring in a block of three lines. Fourteen draft petitions and parts of the design are not built (`docs/later.md`).
- **Questions for the next design session:** does the board make the 30 seasons a story he'd retell? Too many matters a season, or too few? Should the yearly vote for the generalship stop once the citadel is built (today only your tyranny stops it)?

## The second island test build (thread 35, 2026-11-26)
**Built.** Jacob said "start work on everything" and picked the core rules ("make those all core besides a different first year").
- New preset **Second island test** (`secondIslandTest`, listed first, recommended): Reap what you sow; the four rules of the first test plus People escalate, One feud record, A Pretender needs a coalition, Quarrels with terms, Secrets and leverage, The purse runs dry, Lead the army yourself, Fallen not finished, A bought retreat disgraces the general. Thirty seasons: check-ins at 10 and 20 (two short questions), the verdict at 30. A first aim from the preset's data: build the citadel. The first test preset stays so his first save replays.
- Display fixes from his notes and the AI testers: what your action did, shown where you took it; a "What changed" block at the top of each season (losing an office is the loudest line, and the "This season" line warns too); "Who matters" (people marked by why they matter, everyone else folded); dice lines only in Designer view; events waiting for an answer not repeated in the news; harvest lines collapsed; unavailable actions folded with what they need; silver and grain hover breakdowns (`src/core/forecast.ts`, mirrors season.ts and island.ts, keep in step); a warning when the guard's pay is more than your silver; a city sheet on click and a real map key; mood as a five-step track; agenda step and next step; office rules on hover; a government card that says two governments do nothing yet; a rival's influence explained.
- Bugs fixed: "The cavalry come home" is given up once the exiles' leader is held or dead and Aetna has fallen (standard digest re-pinned); an office whose holder died passed to you while you were in exile (found by the 30-season batch).
- **Batch on the new rules** (100 games, 30 seasons each, no crashes or broken states after the fix): the careful ruler still rules at 30 in 94%, the patron about the same, the iron hand 70%, the careless ruler 36%. Carthage goes to war about once a game and battles come about once a game for the careful ruler. **Watch:** the careful and patron bots almost never become tyrant with these rules (careful 2 in 100); the same crowding the 1,008-game batch saw. Jacob plays himself, so it is a bot effect until his game says otherwise. The Dionysius bot is not run by `npm run sim` (only `aar-runs`).
- **Open, not mine:** `npm run verify-quotes` finds one quote in `data/quarrels.json` (Diodorus 13.91.4) not in the saved text. From PR #73.
- **Questions for Jacob:** after the second test, which display fixes helped; whether the rules feel right together; the redesign proposal is thread 36.

## Redesign proposal: offices, rivals, events (thread 36, 2026-11-26)
- Design only, nothing built: `docs/council/2026-11-26-offices-rivals-events.md`. Offices as a contested board, one ladder of standing for the rising few, and matters made from what just happened, with petitions to use your powers. Building the citadel stays the 405 game's opening goal (Jacob), and each scenario gets one.
- **Settled (council, delegated by Jacob):** seats in three tiers (assembly leader easy; generalship, fleet, treasury, mint middle; captain of the guard and citadel hard), the way each changes set by the government, and a four-word "dug in" track with upkeep. New seat: captain of the guard; city commands as small seats. History card: `docs/research/offices-history.md`.
- **Picked by Jacob:** captain of the guard and city leaders as seats; 2B (ladder of standing) and 3B (matters from moves). Next: build step 1 (office powers for holders and the crisis scene on a loss) once he says go.

## Jacob's first island test: the debrief (thread 19, 2026-11-26)
- The gate is **not passed** ("tbh not much. No one or nothing stood out."). Full report: `docs/playtests/2026-11-26-jacob/debrief-report.md`; his words: `notes.md` there.
- **Questions for Jacob (the decisions sitting):** (1) his direction: a smaller cast that grows in importance and gets its own events (Nicoteles challenging him in court and assembly), and the offices as a contested board (bribe or ally holders, downsides when rivals hold one, NPCs seeking offices and asking favours of yours), which he wants to talk through; (2) the cheap display batch from his eleven questions (action results in place, tooltips, hover breakdowns, map key, city sheet, influence explained, less text): go or not; (3) rules as switches: the levy loophole, repeat limits per person, contesting the citadel, a later start nearer the war; (4) the cavalry-agenda bug; (5) which "other things" he never opened besides the Families tab.
- The test link stays as it is until he picks.

## AI testers' first impressions (thread 34, 2026-11-26)
- Jacob's first reaction to the test: overwhelming. Findings and 17 ranked layout suggestions (no rule changes): `docs/playtests/2026-11-26-ai-first-impressions/findings.md`. **Question for Jacob:** which of the starred five to build, on main after his test, never on the test link.

## The test link is frozen (thread 19, 2026-11-24)
- The first island test build is live at the test link (https://claude.ai/artifact/8KqQzj6x3QrXRjQKzVZNK4, version 19, built from main after PR #61). **Publish nothing to that link until Jacob reports on his game.** Bets go to the Workshop page.
- What to watch for while he plays, and how to read his "Copy my game" text: `docs/playtests/first-island-test.md` and `npm run replay-save -- <file>`.
- At the freeze, "Dinners as the stage" and "Grain and the sea" became Workshop switches like the other bets, so the test link's own setup list shows only the test's rules. Their Workshop pages still offer them ticked.
- What each thread built is in `docs/handoff-archive.md` (moved, word for word). This file keeps only what is open.

## Customs from the sources (thread 33, 2026-11-25)
Record: `docs/research/customs.md`. Research only; nothing built. Petalism is left to thread 32.
- **Questions for Jacob:** which of the 25 to build, if any? Top five: the tyrant's purse tricks (one-off money schemes the city remembers), the listeners ("Sharp-ears": hear plots sooner, hear fewer complaints), the great oath (make a suspect swear by the goddess), laying down the sword (Gelon unarmed before the assembly), and the oracle of "his betters". Each would be a switch, off by default.
- The Ear of Dionysius is a name from 1608 (Caravaggio), not ancient; the card says so.

## Council on Solium Infernum (thread 32, 2026-11-25)
Record: `docs/council/2026-11-25-solium-infernum.md`. Advice only; nothing built. All of it waits for Jacob's game and the switch sort.
- **Questions for Jacob:** quarrels with terms (public demand or slight, then a quarrel with an aim and a deadline)? force against a citizen costs more without a charge? factions quarrel with each other, each with a named chief enemy? Each recommended as a switch, off by default.

## Built after the council (thread 31, 2026-11-25, Jacob: "Do all the changes")
- PRs #67 (bug fixes), #69 (quieter exile warnings, varied wording through `src/core/vary.ts` and `data/wordings.json`, no dice) and #70 (switches `purseDry` and `variedOpening`, Workshop, off by default, plus a line when a Rebellious faction can sour no further). Digests re-pinned for wording or that line only, each time checked by a 60-game log diff.
- **Your save from tomorrow replays on commit 26744da** (same code as the frozen build), not on main. See `docs/playtests/first-island-test-debrief-plan.md`.
- `npm run sim` now prints two warn-only lines: the most repeated line, and "costs that changed nothing" (a Rebellious faction asked to sour further). On the default run the second already warns (11 a game). That's the loophole family the council named, and it's reported, not tuned. `npm run verify-quotes` checks every data file's quotes against the saved texts (415, 0 missing).
- Old branches: `docs/branch-list.md`. All 32 are merged work, and none would delete anything. Nothing was deleted.
- Not done: the leading sentences of varied lines are still in code; the Workshop artifact was not republished with the two new switches.

## Council after the 1,000 games (thread 31, 2026-11-25)
Record: `docs/council/2026-11-25-after-the-thousand.md`. Advice only; nothing built. Jacob plays the frozen test link on Thu 2026-11-26.
- **Before he plays:** change nothing on the test link; tell him the two wording bugs he may meet (the wound reason line at a margin of 3-4, "Meanwhile, After"); don't show him the preset's danger numbers until his debrief.
- **Next builds, in order:** tag the frozen commit, then the bug bundle (self-feud, "him" for women, wound reason, leader named twice, stray capital, repeating rival line, fugitive lending, the general-home pattern); then exile lines only on a change; then the text-variety pass. Anything his game raises comes before the text pass.
- **Counts before rules:** why Carthage goes to war (the yearly tick), why its armies end, what held at each return from exile. Purges were recounted (`scripts/purge-recut.ts`): mostly an artefact of reign length, so no switch for now.
- **Switches recommended, off by default, Jacob's call:** "The purse runs dry" (coin and levy at Rebellious), a varied opening by seed (after his first game), and "Carthage answers what you do" (if the count says the tick drives most wars). "Favours wear thin" is ready if his play shows petition spam.
- **After his game:** sort every switch and the eight bets once (part of the game, Workshop or later); list the stale branches for him to delete or keep; mark the blocked threads as waiting on his game.

## From the AAR batch (thread 29, 2026-11-25)
1,008 headless games with every switch on, ten written up as after action reports: `docs/playtests/2026-11-25-aar/report.md`. No rules changed.
- **Bugs found, not fixed:** executing your own kin with the feud switch makes *you* the heir to the feud ("Dionysius swears that Leptines's death will not be forgotten"; the kin list in `src/core/actions.ts` execute includes the player); "The feud passes to him" for women; a wound's reason line says "it takes 3 or more" when a 3 or 4 only wounded because you held no office or the leader struck from outside; "led by X. With him: X"; "Meanwhile, After…" in the story chronicle; "the general home too popular" shape still never matches.
- **Questions for Jacob:** fix the self-feud bug? Should striking coin and the levy still cost something once the rich families are Rebellious (now free silver)? Purges pay for the iron hand (8+ executions: 43% survive; under 4: 2%). Is that wanted? Vary the first season (the same three openers in 81 to 94% of games)? Should exile lines speak only when the hunt changes, not every season?
- **Read before trusting all-switch tyranny counts:** with every switch on, the careful ruler and the patron almost never become tyrant (4 of 288 games, against 52 of 144 on the preset). No single switch causes it; it looks like the bots' priority lists being crowded.

## Questions for Jacob, ranked (assumptions council, thread 18, 2026-11-23)
Only these two need Jacob. Every other question below defaults to what the game does now (`docs/council/2026-11-23-assumptions-council.md`).
1. **When will you play the first island test?** Recommended: one sitting before Wednesday morning, the "First island test" preset, judged at season 10.
2. **Should you be able to lead the army yourself, or send a named man?** Recommended: yes, as a switch you can try, off by default.

## Broke or odd, found by the exile thread
- **Fixed (follow-up, same day): the hunt never struck.** Lying low knocked Named back to Rumors, and the next season it climbed back to Named with a fresh season's grace, so one action a season kept you safe forever (and the bot lay low whenever it had nothing better to do). Now, with the exile switch only: lying low sets one hunt back **three times at most** (then "they have learned your habits"), and once you are Named, seeking another refuge drops them a step instead of losing them. The dangers column counts the hides you have left. The bot now reacts only when a strike could kill, and stops lying low out of habit. 100 games: 118 hunts begun, 45 struck, 18 wounded you, 15 killed you, and in the rest your guard held. With two hides it was 27 deaths, and with four it was 9. Three is the call.
- **Fixed (follow-up): the broken-state check** flagged a game that ended in exile while Carthage held Syracuse. It now allows a game that ended in exile.
- **The city's own revolt against the ruler** fires almost never (0 in 100 games).
- **The default "simple" bot can't replay from its inputs** because it draws from the game's own dice. This is old and known (see `tests/commission.test.ts`). The exile test replays careful-bot games instead, and 30 of 30 replay exactly.

## Questions from the exile thread
- **Done (follow-up, Jacob delegated it): he or she.** `data/people.json` now marks the cast's four women with `"sex": "f"` (Theste, Doris, Aristomache, the daughter of Hermocrates). A missing field means a man, and census people already had a sex. `src/core/pronouns.ts` reads these; game saves are unchanged. Event texts can now write `{his:rich}`, `{he:ruler}` and so on, and get "her" or "she" when the person is a woman. The fire grudge now says "her house" for Aristomache, which fixes the line above. Standard and preset digests were re-pinned for that wording only (a log diff of 30 games shows no other change). Other texts that say "his" for a role a woman could fill have not been audited yet. The exile texts still avoid pronouns, which reads fine.

## Broke or odd, found by the Carthage's-chronicle thread
- Fixed by thread 28: `Aristomache holds a grudge: you blamed his house for the fire.` now says "her house" (pronoun field; the frozen test link keeps the old wording).
- In seed 26 (careful, island) the Achradina temple event fires in Autumn 397, a season after Magon's army lifted the siege (its army was still at Syracuse). Probably fine; noted in case it reads oddly in play.

## Questions from the grain-and-sea thread
- Is a season at sea for bought grain too slow? It makes the careful bot buy almost every season, and skims pile up (4.7 a game). Report only.
- Should the audit cost the rich families' goodwill even when it catches a cheat? Now it does, both ways.
- Parked in `later.md`: a source on Syracuse's grain trade under the tyrants (the contractors are invention); depots and wagons stay in Phase 3.

## Questions from the great-works thread
- Taste, Jacob's: should overseeing a work yourself cost an action every season (as now), or only once? Should the peasants resent the wall (as now) even though Diodorus says "all were zealous" (14.18.6)? Is two works at once right?
- Should the citadel on the Island (14.7.2-3) also become a great work, instead of the two-action Build? Left as it is.

## Questions from the army thread
- The bots almost always lead in person and rarely send a man; more of your falls now happen while you are away. Is absence too cheap, too dear, or about right? (Report only: not tuned.)
- Unlawful commands are common for the bots, because the assembly often takes the generalship from you. Should passing over the general cost more, or less?
- Not built, parked in `docs/later.md`: a purpose for each command (take, garrison, negotiate), a disloyal commander turning his army on you, and petitions going unanswered while you are away.

## Next for the build (from the same council)
Build the "First island test" preset (listed first on the start screen), the season-10 verdict prompt, and a short "what to watch" note; measure map events in seasons 1 to 10 over 100 seeds. Fixes and the test pass before new features.

## Questions from the whole-game thread (30, 2026-11-25; none urgent)
The eight questions at the end of `docs/full-game.md`: whole reigns or one decade per campaign; three marks or held-or-fell; are these the right six tyrants; Gelon from 491 or 485; Rome playable at the end or only a name; a Libyan map for Agathocles; which world settings for the open game; what the campaigns are for (teaching the systems, or stories for later). Nothing was built and scope is unchanged.

## Questions from the Long Game thread (Jacob's, none urgent)
The seven open questions at the end of `docs/phase3-draft.md`: two speeds or fixed eras; play anyone in your circle or only the heir; invented men in the station of real people born after the start; stop at 264 or run on; whether a person in a Punic city of Sicily is ever playable; which start to build after 405; auction or plain prices for hired companies.

## Questions from the story-museum thread
- **What the museum found (read it as signs, not targets):** see the report's tables. The patron's first ten seasons often hold no story shape at all, and the dullest ten reigns are all quiet survivals by the patron or careful ruler: years with no turn, and the same man becoming a political rival three times or more (the "flicker" already noted). Worth reading two of them before judging the gate.
- **No game ended by a blow without warnings** in the four seasons before (the rule holds in 1,200 games).
- **Never seen:** "the general home too popular" needs the army switch (thread 20); its words are guessed in the shapes file and must be matched to that switch's log line once it lands. "The city that turned twice" and "Syracuse besieged and holding" are rare (a few in a hundred).
- **The Dionysius bot** survives the decade in about six games in ten, fortifies and disarms every time, but marries in under half (the cast offers few matches) and so rarely reaches his war on Carthage. Is that a fair reading of the rules, or should the marriage of 14.44 be an event?
- **Weights and shapes are guesses.** Change them freely in `data/story-shapes.json`; tell the next thread which shapes you would retell.

## Questions from the change-the-past thread
- After a change, the dice come in a new order, so part of every difference is luck (shown on the page). Do you want "fixed fortune" dice as a switch to try later? Parked in `later.md`; the game does what it does now until you say.

## Questions from the court-intrigue thread
- Women at the council with their own lines, if you want them later.

## Questions from the island events thread
- **Sieges are rare for the bots** (under one a game), so you will mostly meet the siege events (the mole, the towers, the gate at midnight) in your own play. Is that rare enough, or too rare?
- **Himilcon's bargain** sends Carthage's army home without counting it as a lost army, so Himilcon's end (disgrace, starving himself) still never fires from it. Should taking the bargain disgrace him?
- **Duplicates:** the court's "The mercenaries' demand" tells the same story as the island's "Pay in land", and both can fire in an island game. Keep both, or hide the court one in island games? The court events "Leptines attacks", "Himilcon's offer" and "War on Carthage" overlap the island's own war in the same way.
- **Italy and the Sicels** stay as names (scope): their events move your towns, armies and Carthage, never an Italian or Sicel map piece. Heloris' two events need him in exile first, so they are rare.
- **Rumors from Carthage are always true.** Should some be false (for example, unless you have sent an embassy lately)?
- **Pre-existing, found while testing:** when Carthage storms Syracuse in the factions step, that season's court events stay open at the end of the game. It is harmless, but the court test only checks the simple bot in the citadel.

## Questions from the web-app thread
- **Which Godot route?** Translating the engine to GDScript or C#, or running the TypeScript engine inside Godot. Not needed now; the architecture doc lists both, unverified.

## Questions from the source-search thread
- **Damocles is settled: Dionysius I** (Cicero's Latin, 5.57 to 5.63, now saved). Cicero gives no year, so when it happens in a game is a design choice. The same passage has five more court stories (the daughters as barbers, the trench round the bed, the ball-game killing, the tower, the two Pythagoreans); use any as events?
- **Rhegium's war of 399 (Diodorus 14.40)** fell apart because Messana's generals marched without a vote. Worth an event for the island?

## Questions from the cast-generator thread
- **Women's names.** Nine Punic women's names were added (from thread 15's card), written plainly for players (Amashtart, Ahatmilkat, Batshalom). The game leaves a quarter of Greek women and about a third of Carthaginian women unnamed ("the daughter of Tellias", "the wife of Bostar"), as the sources do. Keep these shares?
- **Annobal and Bodashtart**, a Punic name from Roman Leptis Magna and a Phoenician king of Sidon, pad the thin Carthaginian list. Keep or cut?
- **Births and deaths:** about 55 births and 47 deaths in a decade among 165 people. Too busy for the log, or the right texture? (The island slice can show only deaths and heirs of people who matter.)
- **The families page:** useful as its own view, or should these people only appear where they matter (a city's first man on the island map, the captain on an army, the elders on Carthage's council)? Thread 10 has the lookups for that.
- **Scope check:** the generated people fill the island's cities, Carthage's council and the captains. Nobody plays an heir, so "generations" stays out. Say if you'd rather this waited.

## Questions from the rule-switches thread
- One feud record: political rivals now stay until something decisive happens, and they hold the cap of two. Is that a slow squeeze you like, or should the cap rise when the switch is on?
- Which switches should be on for your next playtest? The report suggests People escalate and Warnings are clues; then A Pretender needs a coalition; Blows can miss with Standard balance.
- Blows can miss: is a wound (one lost action) enough of a cost? Should the wounded ruler also lose defense for a season?
- Coalition: is "Angry or worse" the right bar for a second faction, or should Uneasy count? (With Uneasy, the rich families qualify from the first season and the switch did almost nothing.)
- The feud record from the design council (V6): build it as a sixth switch?

## Questions from the art thread
- Does the look land? Title page, season cards, event pictures: keep, tone down or change?
- Season cards appear at every season change. Too much? (A switch to turn them off is cheap.)
- The sword overhead: readable as a danger gauge, or too subtle?
- Faction emblems: horse for the rich families (their cavalry), grain for the citizens, helmet for the guard, hearth for the family, palm for Carthage. Any you'd change?

## Questions from the design council (Jacob's to decide)
- ~~Size of the first island test~~: decided by Jacob, 2026-11-22: keep the current plan (8 cities and Aetna, routes, foraging).
- **The hinge:** a commission (one of your three actions sends a named man, or you, with men and a purpose; the general commands by default, anyone else costs standing). The plan says only the general gives orders. (V2)
- **Replace "drift toward 5"** with power that people carry, as a switch first? (V4)
- **A named "First island test" preset** (island, Reap what you sow, clue warnings and partial success on), and a pause after year 4? (V1, V5)
- **One dice stream per system** from the seed: decide before the engine refactor or not at all; it changes CLAUDE.md's "one seeded RNG". (V11)
- **Ideas ranked by the council:** "mark this moment" button and a story sweep (tied first), an ambition chosen at the start, dice streams, playing on as an exile, disputed numbers. Parked in `later.md`.
- **Carthage's blocs:** keep the Elders and the Hundred as tagged invention from later sources, or use the council's general, council mood and two rival houses? (V7)

## Broke or odd after slice 2 (found, not tuned)
- **The fear rule never fires in the sweeps.** Only the iron hand sacks, and it rarely lives past season 9. It works in its unit test. Your playtest is the real test.
- **Battles fell from about 1 a game to 0.33** now the bot avoids bad fights; when Carthage attacks it still wins most (it is usually larger). Most of the careful bot's gains now come from towns going over (0.72 a game), not fighting.
- **Carthage still never loses an army with the switch off.**

## Broke or odd in the island (found, not tuned)
- **Carthage never loses an army** in 100 careful games: a beaten army always has a friendly town to fall back to, so Himilcon's end (disgrace, starving himself) never fires. Possible fixes, all Jacob's: a beaten army that is also hungry breaks; a second defeat in a year breaks it; plague halves it more often.
- **Plague in a siege camp** is rare (0.04 a game) even after lowering the size it needs from 10 to 6 points, because armies rarely sit through a summer before a city.
- **You lose most battles** (0.68 lost to 0.20 won): the bot attacks when its army is merely equal, and Carthage gets "its own ground" near its towns.
- **The Libyans revolt about once a game** and Quiet Libya is Carthage's goal for about 5 seasons of 40: every war levy sours them.
- The bot never sacks a city, so the fear-and-hatred rule is untested by the sweep.

## Questions from the Phase 2 thread
- Keep the decade 405 to 395, or start nearer the war so the island test reaches it sooner?
- Should you see all of Carthage's council (as now), or only what spies and envoys learn?
- Should you (Dionysius) be able to lead the army in person, away from the court? The design council recommends this "commission" as the hinge between the map and the plots (`docs/council/2026-11-22-design-council.md`); it is parked in `docs/later.md`.
- Army sizes: one strength point is about 5,000 men, so armies show as "about 40,000 men". Diodorus' numbers are larger and disputed (card). Fine, or show only words (small, large, vast)?

## Questions from the portrait thread
- Are the faction colours on the coins right (ruler and family blood red, rich blue, citizens olive, guard teal)? Should the ruler stand apart from his family?
- At the small 26 px size the faces are only shapes. Fine as is, or should small slots use a flat, drawn version?
- Do any looks jar with what you picture (for example Aristotle the Spartan in a pilos with long hair, Damon the smith in a felt cap)?

## Broke
- Rule-switches thread: nothing new broke (0 crashes or broken states in 28,000 switch-sweep games). Two text bugs fixed (a man leading his own plot; the Take his place ending). The "exiled men arrested again" bug below did not reproduce in 1,000 games.
- Nothing new broke: no crash or broken state in 20,000 balance games (1,000 seeds x 5 players x 4 packages).
- **The balance finding, corrected:** the old "1 survivor in 100" was mostly the simple bot. Under standard rules a careful bot survives the decade in 52% of games, a patron 34%, an iron hand 7%, a careless one 0%. Standard's problem is shape: blows land about 90% of the time and deaths bunch in years 2 and 3. Full tables in the sweep report.
- Found by the sweep, not fixed (rules questions): Nicoteles and the citizens' assembly end most reigns once plots are slower; long reigns repeat (the same man becomes your enemy 5 or 6 times in a decade); political rivals flicker on and off (9 to 15 a game for careful players); Carthage takes the city in 5 to 8% of patron games; Nemeses almost never appear.
- Seen while reading seed 7 for the research note (not fixed, not checked further): Theodorus is exiled in autumn 403, then "Your guards take Theodorus" and he is exiled again in autumn and winter 402. Exiled people may be getting taken again from outside the walls. The Watch result reads "Theodorus is in a plot against you, led by Theodorus" when he leads it himself.
- Nothing crashes, and no broken state in 100 seeds. **But the headless results are lopsided.** Latest 100-seed run with the simple bot player:
  - Average game: 8.4 seasons of 40. Endings: killed 26, exiled 36, deposed by a political rival 38. No bot game survived the decade.
  - Plots: 3.4 a game; 65 strikes, 62 landed, 3 failed.
  - Tyrannies set up: 1 in 100 (the bot rarely saves for the citadel).
  - Enemies 2.2 a game, political rivals 2.7, Pretenders 0.7, Nemeses 0.1.
  - Factions turning Dominant: 2.3 a game; Marginal: 0.02.
  - The bot is a weak player (it refuses most petitions and is careless with silver), so a human may do much better. This needs Jacob's playtest before any tuning.
- Where the strength comes from, in traced games: office holders weigh 3 each in a plot, two backing factions at power 7 to 10 add 2 to 3 each, and an unpaid guard sells itself (+3 to the plot, and its 3 leaves your defense). Plots reach 10 to 17 against a defense of 6 to 10.

## Defaults I chose where v2 was silent (all invention, all Jacob's to change)
- Faction power is a base plus 1 for each office its members hold (so "+1 per office, counted every season" doesn't snowball). Stripping an office costs that +1; there's no second -1.
- **Power drift:** at the power step, a faction whose power did not change that season moves 1 toward 5. Without it every faction ran to 10 within a few seasons.
- A failed law changes no power (v2 only gives power to the winners of a passed vote) and can't be proposed again that season.
- The treasury holder pays the guard: you, or a holder whose opinion of you is +1 or better. Anyone else withholds it.
- Petitions left unanswered at the end of the season count as refused. Refusing the guard's citizenship demand doesn't lower their mood; their agenda handles it (Kingmakers).
- Plots target only you. Only the plot leader recruits. A plot strikes when its strength plus 4 beats your defense, or after two seasons at Named (three for a Patient leader).
- Carthage at 10: a landing roll (die plus guard, +2 walls, +1 if you command the army) against 9. Win and the clock drops to 5. Lose and the city is besieged; a second loss ends the game.
- Political rivals: your influence uses the faction with the best mood (Uneasy or better) as "the faction that backs you most". Rank 2 needs 2 offices or leverage over you; rank 3 needs influence equal to yours. Expose costs a rival 2 influence and a rank but doesn't make him an enemy.
- Marriage needs a free relative (you or Thearides) and a house with an unmarried daughter, so it is rare (only Hipparinus' house has one at the start).
- The 4 scheming actions are for the computer's people only.

## Questions for the next design session
- **Events (thread 06).** Play a few seasons and judge: too many events, too few, too samey? Knobs in `data/events.json` `pacing` (one draw a season, 35% for a second, three waiting at most, eight seasons before an event repeats). Should answering some events cost an action? Should what Dionysius really did be marked in the game ("this is what happened"), or stay hidden so it doesn't steer you? Most sourced events date from 398 to 396; the careful bot reaches them, the simple bot rarely does. The fever can kill real people early (it did 25 times in 100 games, counting every event death): keep, or spare the cast's main figures?
- **Interface questions (thread 07).** The data has no gender field, so the UI finds women from how relatives describe them ("sister", "wife"); the engine's own sentences still say "him" for everyone. Add a field to `people.json`? Is "real person" the right marker wording? Should the guide also appear in later games? The help text restates rules from `src/core`; if a rule changes, `ui/help.ts` needs the same change.
- **Friction seen in play (thread 07, not fixed, engine or balance):** feasting until silver hits 0 leaves the guard unpaid and the defense at 4, and a plot struck in the fourth season (seed 7). The Pretender ending lists all four ways to lose instead of the one that happened (from `docs/game-research.md`; not seen in my runs). Several plots show the same Whispers lines, because warnings are drawn from a flavour pool rather than from what the plotters did (see `docs/game-research.md`, proposal 1).

- **Pick a balance package** (or keep Standard): play one game each of Standard and Reap what you sow. The sweep report recommends Reap what you sow to test first; Slow fuse if that feels too easy. Fair fight makes most strikes coin flips. Once you pick, the default is one line in `data/tuning.json`.
- **Nicoteles' road to power** dominates the endings in the softer packages: the citizens' agenda gives him the generalship, and two offices make him a Pretender. Change it (rival influence 2 per office against your 1; the generalship going to the assembly rather than its leader; Pretenders needing a second faction), or keep it as the city's main political threat?
- **Repetition in long reigns** (research ★5): should a refused man escalate (ask, demand, act) instead of cycling enemy, pardon, enemy?
- Read `docs/game-research.md` and pick which proposals, if any, to try. The top five: warnings built from what the real plotters did; a chronicle grouped by storyline; plots with a method and a moment so they are less all-or-nothing; a council of your people who argue each decision; people who escalate instead of repeating the same petition.
- Play the prototype for 10 seasons. Does it produce a story you would retell? Where did it feel unfair or dull?
- Are plots too strong? Knobs to consider, each a rules choice for you: office holders weigh 2 instead of 3; faction backing adds power divided by 4; Named plots strike only two seasons after Named; a Watch on a member always reveals the whole plot.
- Is influence "within 3 of yours" too loose? At the start your influence is 4, so anyone with 1 influence qualifies.
- Is the drift toward 5 the right fix for runaway faction power, or should agenda steps stop adding power?
- The open questions in rules v2 still stand (three actions, steady income, conquest, the absent-holder rule, rival caps, dinners).
- **Cast questions.** Who married Dionysius' sister: Diodorus and Plutarch say Polyxenus, Polyaenus a Hermocrates (the data follows the first two and shows the disagreement). Theodorus is attested only in about 396 but is in from the start, so the rich families have a voice for liberty: keep? Damon the smith is invented to speak for the citizens after Nicoteles: rename or cut?

## Open items lifted from the built notes (moved to `docs/handoff-archive.md`)
- From the ten-season read (thread 19, streams 2 and 3): the same opening every seed, and arrests ending stories, are design questions for Jacob, not bugs; nothing was tuned.
- From the art thread, second round: do the figures read well at their size, and which other events should get people? Is the sound worth keeping, too loud or too quiet? Should the drone start at Rumors or only at Named?
- From the three-lens review (thread 19, stream 7): which unstarred items in `docs/playtests/2026-11-23-review.md` to do. Jacob picks after playing.

