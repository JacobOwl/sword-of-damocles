# Bug hunt: every failure found

Made by `node scripts/bug-hunt.ts`. 20,260 games, 257,806 seasons checked. Report only: nothing was fixed. Each row is one kind of failure; "games" counts the games that showed it at least once.

| # | what breaks | games | share of games | first season seen | lasts (most seasons in a row) | most common switches in those games | players | smallest switch set found | the command that shows it |
|---|---|---|---|---|---|---|---|---|---|
| 1 | player-facing text shows a raw number where a word belongs "mood #" (in matter) | 16818 | 83.0% | 1 | 39 (one season only in 580 of its games) | partialBlows (74% of its games), storyChronicle (74% of its games), armiesBreak (73% of its games) | careful 2120, tyrant 1886, chaos 1796 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1` |
| 2 | player-facing text shows a raw number where a word belongs "rank #" (in log line) | 11781 | 58.1% | 3 | 6 (one season only in 6495 of its games) | armiesBreak (54% of its games), partialBlows (54% of its games), storyChronicle (54% of its games) | careful 1530, tyrant 1475, same 1288 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1` |
| 3 | player-facing text shows a raw number where a word belongs "rank #" (in the story book) | 11781 | 58.1% | 4 | 1 (one season only in 11781 of its games) | armiesBreak (54% of its games), partialBlows (54% of its games), storyChronicle (54% of its games) | careful 1530, tyrant 1475, same 1288 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 7` |
| 4 | player-facing text shows a raw number where a word belongs "rank #" (in the chronicle) | 10114 | 49.9% | 4 | 1 (one season only in 10114 of its games) | storyChronicle (54% of its games), armiesBreak (52% of its games), partialBlows (52% of its games) | tyrant 1415, careful 1360, idle 1129 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 7` |
| 5 | player-facing text shows a raw number where a word belongs "lean #" (in log line) | 3415 | 16.9% | 3 | 8 (one season only in 2513 of its games) | warFocus (25% of its games), armySupply (24% of its games), commission (24% of its games) | careful 924, last 649, carefulDice 412 | none | `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 19` |
| 6 | player-facing text shows a name in lower case, as its code id (in the story book) | 3205 | 15.8% | 6 | 1 (one season only in 3205 of its games) | clues (12% of its games), partialBlows (12% of its games), guardBattleOnly (12% of its games) | tyrant 736, same 671, chaos 480 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player random --seed 10` |
| 7 | player-facing text shows a name in lower case, as its code id (in matter) | 2692 | 13.3% | 1 | 8 (one season only in 2006 of its games) | petitionOffers (37% of its games), contestedBoard (37% of its games), bargainDisgraces (34% of its games) | careful 417, carefulDice 352, patron 337 | escalation, coalition, feud, quarrels, contestedBoard, petitionOffers (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:escalation+coalition+feud+quarrels+contestedBoard+petitionOffers --player idle --seed 1` |
| 8 | player-facing text shows the word undefined (in matter) | 1906 | 9.4% | 3 | 1 (one season only in 1906 of its games) | contestedBoard (26% of its games), mintHabit (22% of its games), devotedHoldsBack (22% of its games) | careful 468, patron 407, carefulDice 249 | clues, escalation, coalition, feud, quarrels, contestedBoard, truerWhispers | `node scripts/bug-hunt.ts --one island:standard:clues+escalation+coalition+feud+quarrels+contestedBoard+truerWhispers --player random --seed 29` |
| 9 | player-facing text shows an unfilled {slot} (in matter) | 1876 | 9.3% | 1 | 3 (one season only in 1787 of its games) | plotsBreak (12% of its games), truerWhispers (12% of its games), variedOpening (12% of its games) | careful 800, carefulDice 389, tyrant 382 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 3` |
| 10 | player-facing text shows a raw number where a word belongs "fear #" (in log line) | 1209 | 6.0% | 3 | 1 (one season only in 1209 of its games) | libyaSpared (9% of its games), partialBlows (9% of its games), storyChronicle (9% of its games) | careful 467, carefulDice 193, patron 175 | none | `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 19` |
| 11 | nonsense input changed the game | 932 | 4.6% | 1 | 30 (one season only in 14 of its games) | carthageHolds (5% of its games), clues (5% of its games), armiesBreak (5% of its games) | masher 932 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player masher --seed 1` |
| 12 | an exiled or jailed man holds a seat: office generalship (outside) | 657 | 3.2% | 5 | 36 (one season only in 164 of its games) | guardBattleOnly (2% of its games), libyaCrossing (2% of its games), coalition (2% of its games) | tyrant 390, careful 152, patron 52 | none | `node scripts/bug-hunt.ts --one island:standard:none --player tyrant --seed 11` |
| 13 | an exiled or jailed man holds a seat: office mint (outside) | 498 | 2.5% | 3 | 36 (one season only in 55 of its games) | truerWhispers (3% of its games), falseRumors (3% of its games), plotsBreak (3% of its games) | careful 282, carefulDice 126, patron 45 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 31` |
| 14 | an exiled or jailed man holds a seat: office assembly (outside) | 445 | 2.2% | 6 | 35 (one season only in 165 of its games) | petitionOffers (2% of its games), guardBattleOnly (2% of its games), plotsBreak (2% of its games) | careful 231, carefulDice 107, patron 59 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 28` |
| 15 | an exiled or jailed man holds a seat: office fleet (outside) | 406 | 2.0% | 4 | 36 (one season only in 90 of its games) | convoys (2% of its games), variedOpening (2% of its games), greatWorks (2% of its games) | careful 152, carefulDice 131, patron 56 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:none --player carefulDice --seed 33` |
| 16 | replaying the inputs gives a different state (same log) | 301 | 1.5% | 27 | 1 (one season only in 301 of its games) | contingents (5% of its games), assemblyDebates (4% of its games), crisisScenes (4% of its games) | chaos 47, careful 38, carefulDice 38 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate, test5Fixes, evenBattles, battleScenes, groundChoice, contingents, carthageReturns, fleets, friendsAbroad, crisisScenes, assemblyDebates, libyaCrossing (preset:test5) | `node scripts/bug-hunt.ts --one preset:test5 --player idle --seed 30` |
| 17 | player-facing text shows a space before a stop (in log line) | 187 | 0.92% | 3 | 1 (one season only in 187 of its games) | secrets (3% of its games), libyaSpared (2% of its games), petitionOffers (2% of its games) | careful 65, last 57, carefulDice 38 | secrets | `node scripts/bug-hunt.ts --one island:standard:secrets --player carefulDice --seed 6` |
| 18 | an exiled or jailed man holds a seat: board captain (outside) | 152 | 0.75% | 5 | 16 (one season only in 17 of its games) | contestedBoard (2% of its games), libyaSpared (2% of its games), purseDry (2% of its games) | tyrant 32, careful 24, chaos 21 | escalation, coalition, feud, exile, quarrels, contestedBoard | `node scripts/bug-hunt.ts --one island:standard:escalation+coalition+feud+exile+quarrels+contestedBoard --player tyrant --seed 2` |
| 19 | an action the menu offered was refused | 76 | 0.38% | 6 | 36 (one season only in 49 of its games) | fleets (1% of its games), crisisScenes (1% of its games), aweNeedsMarch (1% of its games) | last 27, chaos 22, masher 14 | escalation, exile, crisisScenes | `node scripts/bug-hunt.ts --one island:standard:escalation+exile+crisisScenes --player last --seed 2` |
| 20 | a dead man speaks at your council | 71 | 0.35% | 6 | 34 (one season only in 12 of its games) | council (1% of its games), plotsBreak (1% of its games), variedOpening (1% of its games) | tyrant 18, hoarder 15, careful 9 | escalation, coalition, feud, council, dinners, greatWorks, variedOpening, exile, quarrels | `node scripts/bug-hunt.ts --one island:standard:escalation+coalition+feud+council+dinners+greatWorks+variedOpening+exile+quarrels --player random --seed 7` |
| 21 | player-facing text shows a raw number where a word belongs "rank #" (in matter) | 52 | 0.26% | 3 | 2 (one season only in 46 of its games) | warFocus (1% of its games), armySupply (1% of its games), contestedBoard (1% of its games) | tyrant 21, chaos 12, masher 8 | escalation, coalition, feud, secrets, quarrels | `node scripts/bug-hunt.ts --one island:standard:escalation+coalition+feud+secrets+quarrels --player random --seed 5014` |
| 22 | player-facing text shows a space before a stop (in the chronicle) | 51 | 0.25% | 4 | 1 (one season only in 51 of its games) | secrets (1% of its games), truerWhispers (0% of its games), plotsBreak (0% of its games) | careful 21, last 19, carefulDice 7 | secrets | `node scripts/bug-hunt.ts --one island:standard:secrets --player last --seed 201` |
| 23 | a scene that never closes (crisis) | 48 | 0.24% | 6 | 35 (one season only in 14 of its games) | crisisScenes (1% of its games), libyaCrossing (1% of its games), fleets (1% of its games) | same 10, chaos 9, idle 9 | exile, crisisScenes | `node scripts/bug-hunt.ts --one island:standard:exile+crisisScenes --player random --seed 5001` |
| 24 | an exiled or jailed man holds a seat: board captain (held) | 37 | 0.18% | 16 | 22 (one season only in 5 of its games) | contestedBoard (1% of its games), plotsBreak (0% of its games), petitionOffers (0% of its games) | tyrant 11, careful 10, carefulDice 5 | escalation, coalition, feud, exile, quarrels, contestedBoard | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:escalation+coalition+feud+exile+quarrels+contestedBoard --player tyrant --seed 5019` |
| 25 | a scene that never closes (sea) | 36 | 0.18% | 27 | 32 (one season only in 5 of its games) | fleets (1% of its games), groundChoice (1% of its games), crisisScenes (1% of its games) | hoarder 14, idle 7, first 4 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate, test5Fixes, evenBattles, battleScenes, groundChoice, contingents, carthageReturns, fleets, friendsAbroad, crisisScenes, assemblyDebates, libyaCrossing (preset:test5) | `node scripts/bug-hunt.ts --one preset:test5 --player first --seed 10` |
| 26 | an exiled or jailed man holds a seat: command of aetna (outside) | 25 | 0.12% | 31 | 4 (one season only in 21 of its games) | armySupply (0% of its games), carthageStays (0% of its games), battlePlate (0% of its games) | last 17, chaos 7, masher 1 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate (preset:nearWarTest) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player last --seed 5` |
| 27 | a scene that never closes (debate) | 14 | 0.07% | 4 | 31 (one season only in 1 of its games) | fleets (0% of its games), assemblyDebates (0% of its games), contingents (0% of its games) | carefulDice 8, idle 2, random 2 | clues, escalation, coalition, feud, convoys, exile, quarrels, contestedBoard, assemblyDebates | `node scripts/bug-hunt.ts --one island:fairFight:clues+escalation+coalition+feud+convoys+exile+quarrels+contestedBoard+assemblyDebates --player carefulDice --seed 5008` |
| 28 | an exiled or jailed man holds a seat: command of leontini (outside) | 14 | 0.07% | 31 | 4 (one season only in 4 of its games) | armySupply (0% of its games), carthageStays (0% of its games), battlePlate (0% of its games) | random 6, chaos 5, masher 3 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate (preset:nearWarTest) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player random --seed 31` |
| 29 | a dead man holds a seat: board captain | 12 | 0.06% | 4 | 8 (one season only in 2 of its games) | plotsBreak (0% of its games), libyaSpared (0% of its games), petitionOffers (0% of its games) | carefulDice 3, first 2, masher 2 | clues, escalation, coalition, feud, secrets, exile, quarrels, contestedBoard, truerWhispers | `node scripts/bug-hunt.ts --one island:standard:clues+escalation+coalition+feud+secrets+exile+quarrels+contestedBoard+truerWhispers --player masher --seed 13` |
| 30 | an exiled or jailed man holds a seat: office treasury (outside) | 12 | 0.06% | 5 | 20 (one season only in 7 of its games) | fleets (0% of its games), variedOpening (0% of its games), council (0% of its games) | careful 3, chaos 3, carefulDice 2 | none (citadel game) | `node scripts/bug-hunt.ts --one citadel:reapWhatYouSow:none --player chaos --seed 32` |
| 31 | a dead man acts (a log line in his name) | 11 | 0.05% | 3 | 1 (one season only in 11 of its games) | variedOpening (0% of its games), test5Fixes (0% of its games), convoys (0% of its games) | careful 6, carefulDice 3, tyrant 2 | council (citadel game) | `node scripts/bug-hunt.ts --one citadel:standard:council --player carefulDice --seed 5012` |
| 32 | an army led by a dead or missing man (Carthage's) | 7 | 0.03% | 14 | 11 (one season only in 3 of its games) | battlePlate (0% of its games), libyaSpared (0% of its games), escalation (0% of its games) | careful 4, patron 3 | townBoards, aweNeedsMarch, battlePlate | `node scripts/bug-hunt.ts --one island:standard:townBoards+aweNeedsMarch+battlePlate --player careful --seed 23` |
| 33 | an exiled or jailed man holds a seat: command of catana (outside) | 6 | 0.03% | 32 | 3 (one season only in 2 of its games) | armySupply (0% of its games), carthageStays (0% of its games), battlePlate (0% of its games) | chaos 4, random 2 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate (preset:nearWarTest) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player random --seed 20` |
| 34 | an army led by a dead or missing man (yours) | 5 | 0.02% | 34 | 7 (one season only in 1 of its games) | battlePlate (0% of its games), commission (0% of its games), armySupply (0% of its games) | tyrant 2, chaos 1, masher 1 | commission, convoys, purseDry, warFocus | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:commission+convoys+purseDry+warFocus --player tyrant --seed 31` |
| 35 | an exiled or jailed man holds a seat: command of gela (outside) | 3 | 0.01% | 5 | 4 (one season only in 0 of its games) | purseDry (0% of its games), devotedHoldsBack (0% of its games), secrets (0% of its games) | chaos 1, masher 1, random 1 | escalation, coalition, feud, secrets, commission, purseDry, exile, quarrels, contestedBoard, mintHabit | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:escalation+coalition+feud+secrets+commission+purseDry+exile+quarrels+contestedBoard+mintHabit --player masher --seed 30` |
| 36 | an exiled or jailed man holds a seat: command of messana (outside) | 3 | 0.01% | 32 | 4 (one season only in 0 of its games) | armySupply (0% of its games), carthageStays (0% of its games), battlePlate (0% of its games) | chaos 1, masher 1, random 1 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate (preset:nearWarTest) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player masher --seed 31` |
| 37 | a scene cannot be closed | 2 | 0.01% | 11 | 1 (one season only in 2 of its games) | crisisScenes (0% of its games), friendsAbroad (0% of its games), truerWhispers (0% of its games) | first 2 | clues, escalation, coalition, feud, quarrels, contestedBoard, petitionOffers, assemblyDebates, truerWhispers | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+escalation+coalition+feud+quarrels+contestedBoard+petitionOffers+assemblyDebates+truerWhispers --player first --seed 5020` |
| 38 | a scene that never closes (battle) | 2 | 0.01% | 30 | 5 (one season only in 0 of its games) | variedOpening (0% of its games), council (0% of its games), falseRumors (0% of its games) | carefulDice 2 | escalation, coalition, feud, council, secrets, falseRumors, commission, greatWorks, exile, exileStart, quarrels, contestedBoard, libyaSpared, mintHabit, warFocus, carthageStays, test5Fixes, battleScenes, carthageReturns, fleets, friendsAbroad, assemblyDebates | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:escalation+coalition+feud+council+secrets+falseRumors+commission+greatWorks+exile+exileStart+quarrels+contestedBoard+libyaSpared+mintHabit+warFocus+carthageStays+test5Fixes+battleScenes+carthageReturns+fleets+friendsAbroad+assemblyDebates --player carefulDice --seed 11941` |
| 39 | a scene that never closes (plot) | 2 | 0.01% | 6 | 34 (one season only in 0 of its games) | carthageChronicle (0% of its games), council (0% of its games), dinners (0% of its games) | hoarder 1, patron 1 | clues, escalation, coalition, feud, purseDry, exile, quarrels, contestedBoard, mintHabit, crisisScenes, plotsBreak, truerWhispers | `node scripts/bug-hunt.ts --one island:standard:clues+escalation+coalition+feud+purseDry+exile+quarrels+contestedBoard+mintHabit+crisisScenes+plotsBreak+truerWhispers --player hoarder --seed 4574` |
| 40 | an exiled or jailed man holds a seat: command of acragas (outside) | 2 | 0.01% | 5 | 6 (one season only in 0 of its games) | convoys (0% of its games), carthageChronicle (0% of its games), council (0% of its games) | chaos 2 | clues, escalation, coalition, feud, council, secrets, falseRumors, dinners, greatWorks, convoys, exile, quarrels, contestedBoard, mintHabit, warFocus, townBoards, battlePlate, test5Fixes, contingents, friendsAbroad, assemblyDebates, plotsBreak, truerWhispers | `node scripts/bug-hunt.ts --one island:standard:clues+escalation+coalition+feud+council+secrets+falseRumors+dinners+greatWorks+convoys+exile+quarrels+contestedBoard+mintHabit+warFocus+townBoards+battlePlate+test5Fixes+contingents+friendsAbroad+assemblyDebates+plotsBreak+truerWhispers --player chaos --seed 9309` |
| 41 | player-facing text shows a name in lower case, as its code id (in log line) | 2 | 0.01% | 31 | 1 (one season only in 2 of its games) | armySupply (0% of its games), carthageStays (0% of its games), battlePlate (0% of its games) | chaos 2 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate (preset:nearWarTest) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 12` |
| 42 | player-facing text shows a name in lower case, as its code id (in the chronicle) | 2 | 0.01% | 34 | 1 (one season only in 2 of its games) | armySupply (0% of its games), carthageStays (0% of its games), battlePlate (0% of its games) | chaos 2 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate (preset:nearWarTest) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 20` |
| 43 | two holders for one seat: fleet | 2 | 0.01% | 40 | 4 (one season only in 1 of its games) | plotsBreak (0% of its games), libyaSpared (0% of its games), contestedBoard (0% of its games) | tyrant 2 | clues, escalation, coalition, feud, secrets, purseDry, exile, quarrels, contestedBoard, libyaSpared, mintHabit, petitionOffers, plotsBreak, truerWhispers | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+escalation+coalition+feud+secrets+purseDry+exile+quarrels+contestedBoard+libyaSpared+mintHabit+petitionOffers+plotsBreak+truerWhispers --player tyrant --seed 7` |
| 44 | two holders for one seat: mint | 2 | 0.01% | 40 | 4 (one season only in 1 of its games) | plotsBreak (0% of its games), libyaSpared (0% of its games), contestedBoard (0% of its games) | tyrant 2 | clues, escalation, coalition, feud, secrets, purseDry, exile, quarrels, contestedBoard, libyaSpared, mintHabit, petitionOffers, plotsBreak, truerWhispers | `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+escalation+coalition+feud+secrets+purseDry+exile+quarrels+contestedBoard+libyaSpared+mintHabit+petitionOffers+plotsBreak+truerWhispers --player tyrant --seed 7` |
| 45 | a dead man speaks in a scene (battle) | 1 | 0.00% | 30 | 2 (one season only in 0 of its games) | armySupply (0% of its games), carthageStays (0% of its games), battlePlate (0% of its games) | chaos 1 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate (preset:nearWarTest) | `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 17` |
| 46 | an exiled or jailed man holds a seat: office citadel (outside) | 1 | 0.00% | 22 | 4 (one season only in 0 of its games) | convoys (0% of its games), dinners (0% of its games), crisisScenes (0% of its games) | chaos 1 | clues, partialBlows, escalation, coalition, storyChronicle, feud, armiesBreak, secrets, bargainDisgraces, commission, purseDry, exile, quarrels, contestedBoard, guardBattleOnly, devotedHoldsBack, carthageHolds, libyaSpared, mintHabit, petitionOffers, warFocus, townBoards, armySupply, carthageStays, aweNeedsMarch, battlePlate, test5Fixes, evenBattles, battleScenes, groundChoice, contingents, carthageReturns, fleets, friendsAbroad, crisisScenes, assemblyDebates, libyaCrossing (preset:test5) | `node scripts/bug-hunt.ts --one preset:test5 --player chaos --seed 5000` |
| 47 | replaying the inputs gives a different game | 1 | 0.00% | 37 | 1 (one season only in 1 of its games) | variedOpening (0% of its games), convoys (0% of its games), carthageChronicle (0% of its games) | careful 1 | clues, escalation, council, secrets, falseRumors, convoys, variedOpening, quarrels, libyaSpared, warFocus, groundChoice, contingents, plotsBreak, truerWhispers | `node scripts/bug-hunt.ts --one island:slowFuse:clues+escalation+council+secrets+falseRumors+convoys+variedOpening+quarrels+libyaSpared+warFocus+groundChoice+contingents+plotsBreak+truerWhispers --player careful --seed 5021` |

## Examples

### 1. player-facing text shows a raw number where a word belongs "mood #" (in matter)

- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1`: matter omen, its choices[1].effects[2]: "The rich families: mood -1" [mood -1]
- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 2`: matter newCitizens, its choices[0].effects[2]: "The common citizens: mood -1" [mood -1]
- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 3`: matter omen, its choices[1].effects[1]: "The rich families: mood -1" [mood -1]
- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 4`: matter aristusOfSparta, its choices[0].effects[1]: "The common citizens: mood -1" [mood -1]

### 2. player-facing text shows a raw number where a word belongs "rank #" (in log line)

- Season 3, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1`: log line (event, factions): "Hipparinus rises to rank 2, Schemer." [rank 2]
- Season 3, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 4`: log line (event, factions): "Hipparinus rises to rank 2, Schemer." [rank 2]
- Season 4, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 5`: log line (event, factions): "Hipparinus rises to rank 2, Schemer." [rank 2]
- Season 3, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 6`: log line (event, factions): "Hipparinus rises to rank 2, Schemer." [rank 2]

### 3. player-facing text shows a raw number where a word belongs "rank #" (in the story book)

- Season 7, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1`: the story book.seasons[3].paragraphs[1]: "At court, Hipparinus reminds you, politely and then less politely, that you owe him. Hipparinus rises to rank 2, Schemer." [rank 2]
- Season 5, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 4`: the story book.seasons[3].paragraphs[3]: "Hipparinus rises to rank 2, Schemer." [rank 2]
- Season 6, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 5`: the story book.seasons[4].paragraphs[1]: "Meanwhile, stories about you spread among the rich families. Hipparinus has not forgotten: you refused him the generalship, Spring 404 BC. Hipparinus rises to rank 2, Schemer." [rank 2]
- Season 5, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 6`: the story book.seasons[3].paragraphs[2]: "Hipparinus rises to rank 2, Schemer." [rank 2]

### 4. player-facing text shows a raw number where a word belongs "rank #" (in the chronicle)

- Season 7, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1`: the chronicle[3].text: "Hipparinus reminds you, politely and then less politely, that you owe him. A fever has taken hold of the brother of Demarchus. The physicians shake their heads. The rich families complete a step of The cavalry come home:" [rank 2]
- Season 5, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 4`: the chronicle[3].text: "The guard goes unpaid. They are owed 2 silver. Stories about you spread among the rich families. You could bury the dead of both sides with honour, and send envoys to the exiles at Aetna pledging that you bear them no en" [rank 2]
- Season 5, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 6`: the chronicle[3].text: "At your dinner, deep in the wine, Thearides mocks the captain of the guard before the whole table. Everyone looks at you. The citizens complete a step of The people's assembly: Win a vote. The rich families complete a st" [rank 2]
- Season 4, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 7`: the chronicle[3].text: "Leptines has given one of his two daughters to Philistus in marriage, without so much as telling you. The citizens complete a step of The people's assembly: Elect their own. The citizens complete The people's assembly. T" [rank 2]

### 5. player-facing text shows a raw number where a word belongs "lean #" (in log line)

- Season 4, `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 18`: log line (change, player): "Messana cools toward you (lean -1)." [lean -1]
- Season 3, `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 19`: log line (change, player): "Messana cools toward you (lean 0)." [lean 0]
- Season 3, `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 24`: log line (change, player): "Gela cools toward you (lean -1)." [lean -1]
- Season 3, `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 30`: log line (change, player): "Catana cools toward you (lean -2)." [lean -2]

### 6. player-facing text shows a name in lower case, as its code id (in the story book)

- Season 7, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 1`: the story book.ending: "hipparinus" in "The plotters seize the Island. You escape with your life and go into exile. Hipparinus led them. The thread that led here began in Autumn 405 BC: hipparinus becomes a political rival (Climber). He wan"
- Season 7, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 24`: the story book.ending: "hipparinus" in "The sword falls. You are killed by men you trusted. Hipparinus led them. The thread that led here began in Autumn 405 BC: hipparinus becomes a political rival (Climber). He wants your place, not your "
- Season 7, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 26`: the story book.ending: "hipparinus" in "The sword falls. You are killed by men you trusted. Hipparinus led them. The thread that led here began in Autumn 405 BC: hipparinus becomes a political rival (Climber). He wants your place, not your "
- Season 7, `node scripts/bug-hunt.ts --one citadel:standard:none --player random --seed 5`: the story book.ending: "hipparinus" in "The sword falls. You are killed by men you trusted. Hipparinus led them. The thread that led here began in Autumn 405 BC: hipparinus becomes a political rival (Climber). He wants your place, not your "

### 7. player-facing text shows a name in lower case, as its code id (in matter)

- Season 1, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player idle --seed 1`: matter boardAskTreasury, its choices[0].effects[2]: "polyxenus" in "In return, between friends, he tells you what he hears: polyxenus reports to you on any plot"
- Season 7, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player idle --seed 2`: matter boardAskTreasury, its choices[0].effects[2]: "doricus" in "In return, between friends, he tells you what he hears: doricus reports to you on any plot"
- Season 3, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player idle --seed 3`: matter boardAskTreasury, its choices[0].effects[2]: "leptines" in "In return, between friends, he tells you what he hears: leptines reports to you on any plot"
- Season 1, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player idle --seed 6`: matter boardAskTreasury, its choices[0].effects[2]: "heloris" in "In return, between friends, he tells you what he hears: heloris reports to you on any plot"

### 8. player-facing text shows the word undefined (in matter)

- Season 11, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player idle --seed 2`: matter boardPetMotya, its choices[0].effects[2]: "Hipparinus's hold on undefined firms" [undefined]
- Season 3, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player random --seed 6`: matter boardPetMotya, its choices[0].effects[2]: "Hipparinus's hold on undefined firms" [undefined]
- Season 3, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player random --seed 7`: matter boardPetMotya, its choices[0].effects[2]: "Hipparinus's hold on undefined firms" [undefined]
- Season 7, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player random --seed 17`: matter boardPetMotya, its choices[0].effects[2]: "Theodorus's hold on undefined firms" [undefined]

### 9. player-facing text shows an unfilled {slot} (in matter)

- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player idle --seed 3`: matter omen, its choices[1].label: "Have the seers name {scapegoat} as hateful to the gods" [{scapegoat}]
- Season 39, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 1`: matter omen, its choices[1].label: "Have the seers name {scapegoat} as hateful to the gods" [{scapegoat}]
- Season 23, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 3`: matter omen, its choices[1].label: "Have the seers name {scapegoat} as hateful to the gods" [{scapegoat}]
- Season 15, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 4`: matter omen, its choices[1].label: "Have the seers name {scapegoat} as hateful to the gods" [{scapegoat}]

### 10. player-facing text shows a raw number where a word belongs "fear #" (in log line)

- Season 3, `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 19`: log line (change, world): "Messana fears you a little less (fear 0)." [fear 0]
- Season 3, `node scripts/bug-hunt.ts --one island:standard:none --player random --seed 24`: log line (change, world): "Gela fears you a little less (fear 0)." [fear 0]
- Season 11, `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 1`: log line (change, world): "Catana fears you a little less (fear 0)." [fear 0]
- Season 15, `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 11`: log line (change, world): "Catana fears you a little less (fear 0)." [fear 0]

### 11. nonsense input changed the game

- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player masher --seed 1`: refusing a petition that was already refused changed the saved game (an input is recorded that does nothing)
- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player masher --seed 2`: refusing a petition that was already refused changed the saved game (an input is recorded that does nothing)
- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player masher --seed 3`: refusing a petition that was already refused changed the saved game (an input is recorded that does nothing)
- Season 1, `node scripts/bug-hunt.ts --one citadel:standard:none --player masher --seed 4`: refusing a petition that was already refused changed the saved game (an input is recorded that does nothing)

### 12. an exiled or jailed man holds a seat: office generalship (outside)

- Season 20, `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 5`: office generalship held by hipparinus, whose status is outside
- Season 29, `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 26`: office generalship held by theodorus, whose status is outside
- Season 20, `node scripts/bug-hunt.ts --one island:standard:none --player patron --seed 25`: office generalship held by nicoteles, whose status is outside
- Season 5, `node scripts/bug-hunt.ts --one island:standard:none --player tyrant --seed 11`: office generalship held by nicoteles, whose status is outside

### 13. an exiled or jailed man holds a seat: office mint (outside)

- Season 7, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 4`: office mint held by hipparinus, whose status is outside
- Season 13, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 11`: office mint held by hipparinus, whose status is outside
- Season 30, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 18`: office mint held by damon, whose status is outside
- Season 8, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 21`: office mint held by hipparinus, whose status is outside

### 14. an exiled or jailed man holds a seat: office assembly (outside)

- Season 8, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 9`: office assembly held by nicoteles, whose status is outside
- Season 10, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 16`: office assembly held by nicoteles, whose status is outside
- Season 11, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 26`: office assembly held by nicoteles, whose status is outside
- Season 6, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 28`: office assembly held by nicoteles, whose status is outside

### 15. an exiled or jailed man holds a seat: office fleet (outside)

- Season 6, `node scripts/bug-hunt.ts --one citadel:standard:none --player random --seed 5`: office fleet held by leptines, whose status is outside
- Season 8, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 3`: office fleet held by leptines, whose status is outside
- Season 14, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 4`: office fleet held by thearides, whose status is outside
- Season 9, `node scripts/bug-hunt.ts --one citadel:standard:none --player careful --seed 6`: office fleet held by leptines, whose status is outside

### 16. replaying the inputs gives a different state (same log)

- Season 30, `node scripts/bug-hunt.ts --one preset:test5 --player idle --seed 9`: s.island.armies.0.parts.1.men: 4 against 2
- Season 27, `node scripts/bug-hunt.ts --one preset:test5 --player idle --seed 30`: s.island.armies.0.parts.1.men: 3 against 2
- Season 29, `node scripts/bug-hunt.ts --one preset:test5 --player random --seed 3`: s.island.armies.0.parts.1.men: 5 against 2
- Season 27, `node scripts/bug-hunt.ts --one preset:test5 --player random --seed 4`: s.island.armies.0.parts.1.men: 1 against 4

### 17. player-facing text shows a space before a stop (in log line)

- Season 17, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player careful --seed 1`: log line (event, player): "Your spies in Gela learn that Tellias son of Zoippus, of Gela . Your next embassy there can use it." [ . ]
- Season 24, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player careful --seed 13`: log line (event, player): "Your spies in Leontini learn that Thrasybulus son of Telesides, of Leontini . Your next embassy there can use it." [ . ]
- Season 23, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player careful --seed 14`: log line (event, player): "Your spies in Gela learn that Deinocrates son of Archagathus, of Gela . Your next embassy there can use it." [ . ]
- Season 13, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player carefulDice --seed 1`: log line (event, player): "Your spies in Leontini learn that Antisthenes son of Thrasybulus, of Leontini . Your next embassy there can use it." [ . ]

### 18. an exiled or jailed man holds a seat: board captain (outside)

- Season 10, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player random --seed 17`: board captain held by guardCaptain, whose status is outside, exile
- Season 21, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player carefulDice --seed 27`: board captain held by aristotle, whose status is outside, exile
- Season 12, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player carefulDice --seed 33`: board captain held by aristotle, whose status is outside, exile
- Season 30, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player patron --seed 2`: board captain held by aristotle, whose status is outside, exile

### 19. an action the menu offered was refused

- Season 29, `node scripts/bug-hunt.ts --one preset:test5 --player chaos --seed 19`: crisisChoice {"target":"stay","second":"scene27_7_8"} was offered and previewed as legal, then refused: "unknown action"
- Season 26, `node scripts/bug-hunt.ts --one preset:test5 --player last --seed 3`: crisisChoice {"target":"feign","second":"scene24_3_4"} was offered and previewed as legal, then refused: "unknown action"
- Season 26, `node scripts/bug-hunt.ts --one preset:test5 --player last --seed 7`: crisisChoice {"target":"feign","second":"scene24_3_4"} was offered and previewed as legal, then refused: "unknown action"
- Season 26, `node scripts/bug-hunt.ts --one preset:test5 --player last --seed 13`: crisisChoice {"target":"feign","second":"scene24_3_4"} was offered and previewed as legal, then refused: "unknown action"

### 20. a dead man speaks at your council

- Season 35, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player idle --seed 1`: c1: "The treasury has 0 silver. We cannot spend like this."
- Season 6, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player random --seed 9`: c1: "The treasury has 0 silver. We cannot spend like this."
- Season 9, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player carefulDice --seed 2`: doricus: "Someone is plotting. Look at the men with old grudges."
- Season 16, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player tyrant --seed 9`: doricus: "Someone is plotting. Look at the men with old grudges."

### 21. player-facing text shows a raw number where a word belongs "rank #" (in matter)

- Season 2, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player random --seed 34`: matter helorisBeforeMessana, its choices[0].roll.success[0]: "Heloris: rival rank -1" [rank -1]
- Season 15, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player tyrant --seed 6`: matter helorisBeforeMessana, its choices[0].roll.success[0]: "Heloris: rival rank -1" [rank -1]
- Season 16, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player tyrant --seed 11`: matter helorisBeforeMessana, its choices[0].roll.success[0]: "Heloris: rival rank -1" [rank -1]
- Season 28, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 16`: matter crotonChoosesHeloris, its choices[0].effects[0]: "Heloris: rival rank -1" [rank -1]

### 22. player-facing text shows a space before a stop (in the chronicle)

- Season 4, `node scripts/bug-hunt.ts --one island:standard:clues+secrets --player last --seed 201`: the chronicle[0].text: "Theodorus petitions you for the generalship. The land of Syracuse is yours to share out. Your friends and officers expect the best of it. The freed slaves could be enrolled as citizens. A slave comes to you by night from" [ . ]
- Season 40, `node scripts/bug-hunt.ts --one island:standard:clues+secrets --player careful --seed 202`: the chronicle[11].text: "The tribute of 2 Sicilian towns reaches Carthage. Hipparinus petitions you for the generalship. Your men stop a messenger on the road from the brother of Demarchus. He carries a sealed letter for Hipparinus. Unpaid merce" [ . ]
- Season 4, `node scripts/bug-hunt.ts --one island:standard:partialBlows+secrets --player last --seed 201`: the chronicle[0].text: "Theodorus petitions you for the generalship. The land of Syracuse is yours to share out. Your friends and officers expect the best of it. The freed slaves could be enrolled as citizens. A slave comes to you by night from" [ . ]
- Season 40, `node scripts/bug-hunt.ts --one island:standard:partialBlows+secrets --player careful --seed 202`: the chronicle[11].text: "The tribute of 2 Sicilian towns reaches Carthage. Hipparinus petitions you for the generalship. Your men stop a messenger on the road from the brother of Demarchus. He carries a sealed letter for Hipparinus. Unpaid merce" [ . ]

### 23. a scene that never closes (crisis)

- Season 27, `node scripts/bug-hunt.ts --one preset:test5 --player random --seed 1`: "The council in the citadel" from season 26 still waits for an answer
- Season 29, `node scripts/bug-hunt.ts --one preset:test5 --player chaos --seed 19`: "The council in the citadel" from season 28 still waits for an answer
- Season 30, `node scripts/bug-hunt.ts --one preset:test5 --player same --seed 12`: "The council in the citadel" from season 29 still waits for an answer
- Season 28, `node scripts/bug-hunt.ts --one preset:test5 --player same --seed 27`: "The council in the citadel" from season 27 still waits for an answer

### 24. an exiled or jailed man holds a seat: board captain (held)

- Season 31, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player carefulDice --seed 34`: board captain held by aristotle, whose status is held
- Season 12, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player tyrant --seed 20`: board captain held by aristotle, whose status is held
- Season 25, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player tyrant --seed 26`: board captain held by aristotle, whose status is held
- Season 17, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player masher --seed 15`: board captain held by guardCaptain, whose status is held

### 25. a scene that never closes (sea)

- Season 30, `node scripts/bug-hunt.ts --one preset:test5 --player idle --seed 14`: "The battle at the crossing" from season 29 is still at stage choose
- Season 30, `node scripts/bug-hunt.ts --one preset:test5 --player idle --seed 20`: "The battle at the crossing" from season 29 is still at stage choose
- Season 30, `node scripts/bug-hunt.ts --one preset:test5 --player idle --seed 24`: "The battle at the crossing" from season 29 is still at stage choose
- Season 30, `node scripts/bug-hunt.ts --one preset:test5 --player idle --seed 35`: "The battle at the crossing" from season 29 is still at stage choose

### 26. an exiled or jailed man holds a seat: command of aetna (outside)

- Season 35, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 36`: command of aetna held by biton, whose status is outside, exile
- Season 36, `node scripts/bug-hunt.ts --one preset:nearWarTest --player last --seed 1`: command of aetna held by archylus, whose status is outside, exile
- Season 31, `node scripts/bug-hunt.ts --one preset:nearWarTest --player last --seed 5`: command of aetna held by doricus, whose status is outside, exile
- Season 32, `node scripts/bug-hunt.ts --one preset:nearWarTest --player last --seed 6`: command of aetna held by doricus, whose status is outside, exile

### 27. a scene that never closes (debate)

- Season 36, `node scripts/bug-hunt.ts --one preset:test5 --player carefulDice --seed 14`: "The assembly votes on the leadership of the assembly" from season 35 still waits for an answer
- Season 28, `node scripts/bug-hunt.ts --one preset:test5 --player same --seed 28`: "The assembly votes on the leadership of the assembly" from season 27 still waits for an answer
- Season 9, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player idle --seed 34`: "The assembly votes on the fleet" from season 8 still waits for an answer
- Season 4, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player random --seed 8`: "The assembly votes on the generalship" from season 3 still waits for an answer

### 28. an exiled or jailed man holds a seat: command of leontini (outside)

- Season 33, `node scripts/bug-hunt.ts --one preset:nearWarTest --player random --seed 14`: command of leontini held by theste, whose status is outside, exile
- Season 31, `node scripts/bug-hunt.ts --one preset:nearWarTest --player random --seed 31`: command of leontini held by polyxenus, whose status is outside, exile
- Season 36, `node scripts/bug-hunt.ts --one preset:nearWarTest --player masher --seed 7`: command of leontini held by biton, whose status is outside, exile
- Season 32, `node scripts/bug-hunt.ts --one preset:nearWarTest --player masher --seed 12`: command of leontini held by heloris, whose status is outside, exile

### 29. a dead man holds a seat: board captain

- Season 13, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player first --seed 12`: board captain held by aristotle (dead)
- Season 5, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player masher --seed 16`: board captain held by guardCaptain (dead)
- Season 26, `node scripts/bug-hunt.ts --one preset:test5 --player same --seed 3`: board captain held by aristotle (dead)
- Season 7, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player masher --seed 32`: board captain held by aristotle (dead)

### 30. an exiled or jailed man holds a seat: office treasury (outside)

- Season 10, `node scripts/bug-hunt.ts --one preset:firstIslandTest --player chaos --seed 23`: office treasury held by polyxenus, whose status is outside
- Season 5, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+exileStart+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player carefulDice --seed 35`: office treasury held by nicoteles, whose status is outside
- Season 7, `node scripts/bug-hunt.ts --one preset:secondIslandTest+council+variedOpening+exileStart+carthageChronicle+groundChoice+carthageReturns --player careful --seed 2542`: office treasury held by nicoteles, whose status is outside
- Season 9, `node scripts/bug-hunt.ts --one island:standard:clues+escalation+coalition+feud+armiesBreak+council+falseRumors+commission+dinners+convoys+quarrels+contestedBoard+guardBattleOnly+libyaSpared+petitionOffers+aweNeedsMarch+battlePlate+test5Fixes+groundChoice+contingents+carthageReturns+fleets+assemblyDebates+libyaCrossing+truerWhispers --player chaos --seed 5161`: office treasury held by leptines, whose status is outside

### 31. a dead man acts (a log line in his name)

- Season 15, `node scripts/bug-hunt.ts --one island:standard:council --player carefulDice --seed 101`: heloris was dead before this season, then: "Heloris told your council that Thearides was plotting. Your watchers found nothing."
- Season 39, `node scripts/bug-hunt.ts --one island:standard:secrets+quarrels --player careful --seed 202`: damon was dead before this season, then: "Damon the smith's opinion of you falls to -3."
- Season 24, `node scripts/bug-hunt.ts --one island:slowFuse:partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+secrets+falseRumors+commission+variedOpening+exile+exileStart+quarrels+contestedBoard+devotedHoldsBack+mintHabit+petitionOffers+warFocus+test5Fixes+battleScenes+friendsAbroad+assemblyDebates+libyaCrossing --player careful --seed 1262`: theste was dead before this season, then: "Theste's opinion of you falls to 0."
- Season 37, `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+coalition+armiesBreak+secrets+bargainDisgraces+dinners+convoys+variedOpening+carthageChronicle+quarrels+guardBattleOnly+carthageHolds+petitionOffers+warFocus+carthageStays+test5Fixes+evenBattles+groundChoice+fleets+friendsAbroad+crisisScenes+truerWhispers --player careful --seed 1269`: leptines was dead before this season, then: "Leptines's opinion of you falls to 0."

### 32. an army led by a dead or missing man (Carthage's)

- Season 23, `node scripts/bug-hunt.ts --one preset:secondIslandTest+dinners+armySupply+carthageStays+battlePlate+groundChoice+contingents+fleets+assemblyDebates+libyaCrossing --player patron --seed 1014`: army carthage19 led by himilcon (dead)
- Season 35, `node scripts/bug-hunt.ts --one island:fairFight:partialBlows+escalation+storyChronicle+feud+bargainDisgraces+dinners+purseDry+exile+exileStart+carthageChronicle+quarrels+carthageHolds+libyaSpared+mintHabit+aweNeedsMarch+battlePlate+groundChoice+carthageReturns+crisisScenes+plotsBreak --player patron --seed 1231`: army carthage33 led by magon (dead)
- Season 13, `node scripts/bug-hunt.ts --one preset:secondIslandTest+exileStart+carthageChronicle+carthageStays+battlePlate+contingents+carthageReturns+libyaCrossing --player patron --seed 2249`: army carthage5 led by magon (dead)
- Season 25, `node scripts/bug-hunt.ts --one island:slowFuse:partialBlows+escalation+coalition+exile+guardBattleOnly+libyaSpared+mintHabit+townBoards+aweNeedsMarch+battlePlate+crisisScenes --player careful --seed 2974`: army carthage19 led by himilcon (dead)

### 33. an exiled or jailed man holds a seat: command of catana (outside)

- Season 32, `node scripts/bug-hunt.ts --one preset:nearWarTest --player random --seed 20`: command of catana held by thearides, whose status is outside, exile
- Season 26, `node scripts/bug-hunt.ts --one preset:test5 --player chaos --seed 1`: command of catana held by philistus, whose status is outside, exile
- Season 30, `node scripts/bug-hunt.ts --one preset:test5 --player chaos --seed 26`: command of catana held by thearides, whose status is outside, exile
- Season 25, `node scripts/bug-hunt.ts --one preset:test5+convoys --player chaos --seed 3563`: command of catana held by heloris, whose status is outside, exile

### 34. an army led by a dead or missing man (yours)

- Season 29, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 17`: army army4 led by hipparinus (dead)
- Season 37, `node scripts/bug-hunt.ts --one island:fairFight:clues+partialBlows+escalation+coalition+storyChronicle+feud+council+secrets+bargainDisgraces+commission+dinners+convoys+purseDry+variedOpening+exile+exileStart+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+mintHabit+armySupply+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player tyrant --seed 1337`: army army48 led by polyxenus (dead)
- Season 37, `node scripts/bug-hunt.ts --one preset:nearWarTest+dinners --player patron --seed 7315`: army army5 led by theodorus (dead)
- Season 2, `node scripts/bug-hunt.ts --one island:standard:escalation+coalition+feud+secrets+bargainDisgraces+commission+carthageChronicle+quarrels+contestedBoard+carthageHolds+armySupply+battlePlate+groundChoice+carthageReturns+assemblyDebates+libyaCrossing --player masher --seed 11097`: army army4 led by andron (dead)

### 35. an exiled or jailed man holds a seat: command of gela (outside)

- Season 5, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player masher --seed 30`: command of gela held by leptines, whose status is outside, exile
- Season 36, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 17`: command of gela held by biton, whose status is outside, exile
- Season 4, `node scripts/bug-hunt.ts --one island:fairFight:escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+falseRumors+dinners+greatWorks+purseDry+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+warFocus+townBoards+battlePlate+groundChoice+contingents+carthageReturns+friendsAbroad+crisisScenes --player random --seed 1828`: command of gela held by philistus, whose status is outside, exile

### 36. an exiled or jailed man holds a seat: command of messana (outside)

- Season 32, `node scripts/bug-hunt.ts --one preset:nearWarTest --player masher --seed 31`: command of messana held by thearides, whose status is outside, exile
- Season 33, `node scripts/bug-hunt.ts --one preset:nearWarTest+falseRumors+groundChoice+carthageReturns+truerWhispers --player chaos --seed 10464`: command of messana held by aristomache, whose status is outside, exile
- Season 32, `node scripts/bug-hunt.ts --one preset:nearWarTest+greatWorks+battleScenes+groundChoice+carthageReturns+libyaCrossing --player random --seed 10871`: command of messana held by heloris, whose status is outside, exile

### 37. a scene cannot be closed

- Season 3, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player first --seed 29`: after twelve answers the scene "The assembly votes on the fleet" (debate) still waits
- Season 23, `node scripts/bug-hunt.ts --one preset:test5+truerWhispers --player first --seed 8631`: after twelve answers the scene "The assembly votes on the leadership of the assembly" (debate) still waits

### 38. a scene that never closes (battle)

- Season 22, `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+escalation+coalition+storyChronicle+feud+armiesBreak+council+bargainDisgraces+falseRumors+commission+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+townBoards+armySupply+carthageStays+aweNeedsMarch+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player carefulDice --seed 8745`: "The battle at Gela" from season 21 is still at stage choose
- Season 30, `node scripts/bug-hunt.ts --one island:reapWhatYouSow:clues+escalation+coalition+feud+armiesBreak+council+secrets+falseRumors+commission+greatWorks+purseDry+variedOpening+exile+exileStart+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+carthageReturns+fleets+friendsAbroad+assemblyDebates+libyaCrossing --player carefulDice --seed 11941`: "The battle at Gela" from season 29 is still at stage choose

### 39. a scene that never closes (plot)

- Season 10, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+exileStart+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player patron --seed 21`: "The night of the knives" from season 10 still waits for an answer
- Season 6, `node scripts/bug-hunt.ts --one island:fairFight:clues+partialBlows+escalation+coalition+feud+armiesBreak+council+falseRumors+commission+dinners+purseDry+exile+carthageChronicle+quarrels+contestedBoard+carthageHolds+libyaSpared+mintHabit+warFocus+townBoards+armySupply+carthageStays+battlePlate+evenBattles+battleScenes+carthageReturns+crisisScenes+assemblyDebates+plotsBreak+truerWhispers --player hoarder --seed 4574`: "The night of the knives" from season 5 still waits for an answer

### 40. an exiled or jailed man holds a seat: command of acragas (outside)

- Season 4, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+bargainDisgraces+falseRumors+commission+dinners+greatWorks+convoys+purseDry+variedOpening+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+carthageReturns+fleets+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player chaos --seed 3`: command of acragas held by theste, whose status is outside, exile
- Season 5, `node scripts/bug-hunt.ts --one island:standard:clues+partialBlows+escalation+coalition+storyChronicle+feud+armiesBreak+council+secrets+falseRumors+dinners+greatWorks+convoys+purseDry+exile+carthageChronicle+quarrels+contestedBoard+guardBattleOnly+devotedHoldsBack+carthageHolds+libyaSpared+mintHabit+petitionOffers+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+battlePlate+test5Fixes+evenBattles+battleScenes+groundChoice+contingents+friendsAbroad+crisisScenes+assemblyDebates+libyaCrossing+plotsBreak+truerWhispers --player chaos --seed 9309`: command of acragas held by thearides, whose status is outside, exile

### 41. player-facing text shows a name in lower case, as its code id (in log line)

- Season 31, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 12`: log line (event, factions): "messana" in "Hipparinus, who held messana for you, opens its gates to Carthage."
- Season 32, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 20`: log line (event, factions): "messana" in "The brother of Demarchus, who held messana for you, opens its gates to Carthage."

### 42. player-facing text shows a name in lower case, as its code id (in the chronicle)

- Season 38, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 12`: the chronicle[5].text: "messana" in "Again, the tribute of 2 Sicilian towns reaches Carthage. Carthage's general sends envoys to the Campanian horsemen who hold Messana for you, urging them to change sides. He promises them land and a sh"
- Season 34, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 20`: the chronicle[6].text: "messana" in "Again, the guard goes unpaid. They are owed 2 silver. Dexippus, whose company holds Catana for you, has been seen talking with a Punic merchant. Carthage's army is close. The rich families complete a "

### 43. two holders for one seat: fleet

- Season 40, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player tyrant --seed 7`: the board says no one holds fleet, the offices say biton
- Season 17, `node scripts/bug-hunt.ts --one island:slowFuse:clues+escalation+coalition+storyChronicle+feud+armiesBreak+council+commission+dinners+greatWorks+variedOpening+exile+exileStart+quarrels+contestedBoard+carthageHolds+libyaSpared+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+test5Fixes+evenBattles+battleScenes+carthageReturns+fleets+crisisScenes+libyaCrossing+plotsBreak --player tyrant --seed 8547`: the board says no one holds fleet, the offices say nicoteles

### 44. two holders for one seat: mint

- Season 40, `node scripts/bug-hunt.ts --one preset:secondIslandTest --player tyrant --seed 7`: the board says no one holds mint, the offices say biton
- Season 17, `node scripts/bug-hunt.ts --one island:slowFuse:clues+escalation+coalition+storyChronicle+feud+armiesBreak+council+commission+dinners+greatWorks+variedOpening+exile+exileStart+quarrels+contestedBoard+carthageHolds+libyaSpared+warFocus+townBoards+armySupply+carthageStays+aweNeedsMarch+test5Fixes+evenBattles+battleScenes+carthageReturns+fleets+crisisScenes+libyaCrossing+plotsBreak --player tyrant --seed 8547`: the board says no one holds mint, the offices say nicoteles

### 45. a dead man speaks in a scene (battle)

- Season 30, `node scripts/bug-hunt.ts --one preset:nearWarTest --player chaos --seed 17`: hipparinus was dead before the season, and appears in "The battle at Panormus"

### 46. an exiled or jailed man holds a seat: office citadel (outside)

- Season 22, `node scripts/bug-hunt.ts --one preset:test5+dinners+convoys --player chaos --seed 10898`: office citadel held by nicoteles, whose status is outside

### 47. replaying the inputs gives a different game

- Season 32, `node scripts/bug-hunt.ts --one island:slowFuse:clues+escalation+storyChronicle+armiesBreak+council+secrets+bargainDisgraces+falseRumors+dinners+convoys+purseDry+variedOpening+carthageChronicle+quarrels+carthageHolds+libyaSpared+warFocus+townBoards+armySupply+aweNeedsMarch+battleScenes+groundChoice+contingents+crisisScenes+plotsBreak+truerWhispers --player careful --seed 1421`: from log line 1508: "Battle at Acragas. Your army rolled 5 +2 its strength +1 fighting on its own ground +1 horse on river and plain -1 the c" became "Battle at Acragas. Your army rolled 5 +2 its strength +1 fighting on its own ground -1 the citizens' levy turns against "

