# Bug hunt: what was played

A failure of the rules is any failure except the wording ones (words, numbers or ids in the text the player reads) and nonsense input changing the game.

| group | games | games with any failure | games with a failure of the rules |
|---|---|---|---|
| presets and plain games | 3888 | 3241 (83.4%) | 499 (12.8%) |
| one switch alone | 3384 | 3355 (99.1%) | 343 (10.1%) |
| pairs that touch the same thing | 4488 | 4384 (97.7%) | 484 (10.8%) |
| random mixes | 8500 | 5865 (69.0%) | 879 (10.3%) |

How games ended: killed 9501, exiled 4827, survived 2802, settled 1466, exileEnd 1006, deposed 385, fled 198, fallen 68, abdicated 7.

## The longest games with no failure at all

| setup | player | seed | seasons | command |
|---|---|---|---|---|
| island:standard:exileStart | hoarder | 102 | 40 | `node scripts/bug-hunt.ts --one island:standard:exileStart --player hoarder --seed 102` |
| island:standard:exileStart | idle | 101 | 40 | `node scripts/bug-hunt.ts --one island:standard:exileStart --player idle --seed 101` |
| island:standard:exileStart | idle | 102 | 40 | `node scripts/bug-hunt.ts --one island:standard:exileStart --player idle --seed 102` |
| island:standard:exileStart | idle | 103 | 40 | `node scripts/bug-hunt.ts --one island:standard:exileStart --player idle --seed 103` |
| island:standard:exile+exileStart | carefulDice | 26 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player carefulDice --seed 26` |
| island:standard:exile+exileStart | hoarder | 1 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 1` |
| island:standard:exile+exileStart | hoarder | 2 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 2` |
| island:standard:exile+exileStart | hoarder | 3 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 3` |
| island:standard:exile+exileStart | hoarder | 6 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 6` |
| island:standard:exile+exileStart | hoarder | 9 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 9` |
| island:standard:exile+exileStart | hoarder | 10 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 10` |
| island:standard:exile+exileStart | hoarder | 12 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 12` |
| island:standard:exile+exileStart | hoarder | 13 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 13` |
| island:standard:exile+exileStart | hoarder | 14 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 14` |
| island:standard:exile+exileStart | hoarder | 17 | 40 | `node scripts/bug-hunt.ts --one island:standard:exile+exileStart --player hoarder --seed 17` |

## The longest games with no failure of the rules, and the most switches

| setup | player | seed | seasons | command |
|---|---|---|---|---|
| island:standard:feud | careful | 101 | 40 | `node scripts/bug-hunt.ts --one island:standard:feud --player careful --seed 101` |
| island:standard:feud | patron | 101 | 40 | `node scripts/bug-hunt.ts --one island:standard:feud --player patron --seed 101` |
| island:standard:feud | patron | 102 | 40 | `node scripts/bug-hunt.ts --one island:standard:feud --player patron --seed 102` |
| island:standard:none | careful | 4 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 4` |
| island:standard:none | carefulDice | 4 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player carefulDice --seed 4` |
| island:standard:none | carefulDice | 6 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player carefulDice --seed 6` |
| island:standard:none | careful | 11 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 11` |
| island:standard:none | careful | 13 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 13` |
| island:standard:none | careful | 14 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 14` |
| island:standard:none | careful | 18 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 18` |
| island:standard:none | careful | 23 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 23` |
| island:standard:none | careful | 27 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 27` |
| island:standard:none | careful | 30 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 30` |
| island:standard:none | careful | 33 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 33` |
| island:standard:none | careful | 35 | 40 | `node scripts/bug-hunt.ts --one island:standard:none --player careful --seed 35` |

## Each switch: games played with it on, and how many had a failure

| switch | games with it on | with any failure | with a failure of the rules | in games with it on alone (island and citadel), failures of the rules |
|---|---|---|---|---|
| clues | 9336 | 6869 (73.6%) | 1131 (12.1%) | 6 of 72 |
| partialBlows | 7725 | 5711 (73.9%) | 993 (12.9%) | 9 of 72 |
| escalation | 8813 | 6352 (72.1%) | 1086 (12.3%) | 5 of 72 |
| coalition | 9003 | 6461 (71.8%) | 1138 (12.6%) | 8 of 72 |
| storyChronicle | 7793 | 5758 (73.9%) | 978 (12.5%) | 8 of 72 |
| feud | 8938 | 6392 (71.5%) | 1085 (12.1%) | 6 of 72 |
| armiesBreak | 7836 | 5778 (73.7%) | 997 (12.7%) | 8 of 72 |
| council | 4910 | 3088 (62.9%) | 553 (11.3%) | 7 of 72 |
| secrets | 7189 | 5139 (71.5%) | 933 (13.0%) | 6 of 72 |
| bargainDisgraces | 7244 | 5226 (72.1%) | 960 (13.3%) | 8 of 72 |
| falseRumors | 5102 | 3270 (64.1%) | 605 (11.9%) | 7 of 72 |
| commission | 7376 | 5372 (72.8%) | 938 (12.7%) | 7 of 72 |
| dinners | 5027 | 3218 (64.0%) | 594 (11.8%) | 10 of 72 |
| greatWorks | 4935 | 3053 (61.9%) | 562 (11.4%) | 7 of 72 |
| convoys | 4890 | 3085 (63.1%) | 567 (11.6%) | 7 of 72 |
| purseDry | 7071 | 5027 (71.1%) | 929 (13.1%) | 9 of 72 |
| variedOpening | 4885 | 3098 (63.4%) | 578 (11.8%) | 6 of 72 |
| exile | 9171 | 5757 (62.8%) | 1097 (12.0%) | 9 of 72 |
| exileStart | 5097 | 1683 (33.0%) | 341 (6.7%) | 6 of 72 |
| carthageChronicle | 4906 | 3091 (63.0%) | 584 (11.9%) | 8 of 72 |
| quarrels | 8745 | 6288 (71.9%) | 1092 (12.5%) | 7 of 72 |
| contestedBoard | 7206 | 5157 (71.6%) | 954 (13.2%) | 6 of 72 |
| guardBattleOnly | 7325 | 5318 (72.6%) | 974 (13.3%) | 8 of 72 |
| devotedHoldsBack | 7184 | 5170 (72.0%) | 946 (13.2%) | 8 of 72 |
| carthageHolds | 7321 | 5338 (72.9%) | 925 (12.6%) | 8 of 72 |
| libyaSpared | 7202 | 5165 (71.7%) | 982 (13.6%) | 7 of 72 |
| mintHabit | 7226 | 5175 (71.6%) | 935 (12.9%) | 7 of 72 |
| petitionOffers | 7203 | 5166 (71.7%) | 938 (13.0%) | 8 of 72 |
| warFocus | 6559 | 4658 (71.0%) | 858 (13.1%) | 7 of 72 |
| townBoards | 6594 | 4623 (70.1%) | 844 (12.8%) | 7 of 72 |
| armySupply | 6440 | 4556 (70.7%) | 843 (13.1%) | 8 of 72 |
| carthageStays | 6544 | 4561 (69.7%) | 840 (12.8%) | 8 of 72 |
| aweNeedsMarch | 6554 | 4605 (70.3%) | 865 (13.2%) | 8 of 72 |
| battlePlate | 6547 | 4521 (69.1%) | 840 (12.8%) | 8 of 72 |
| test5Fixes | 5770 | 3839 (66.5%) | 757 (13.1%) | 6 of 72 |
| evenBattles | 5650 | 3705 (65.6%) | 741 (13.1%) | 8 of 72 |
| battleScenes | 5695 | 3766 (66.1%) | 738 (13.0%) | 8 of 72 |
| groundChoice | 5740 | 3839 (66.9%) | 744 (13.0%) | 7 of 72 |
| contingents | 5775 | 3867 (67.0%) | 830 (14.4%) | 8 of 72 |
| carthageReturns | 5632 | 3747 (66.5%) | 732 (13.0%) | 8 of 72 |
| fleets | 5642 | 3775 (66.9%) | 737 (13.1%) | 8 of 72 |
| friendsAbroad | 5607 | 3661 (65.3%) | 718 (12.8%) | 5 of 72 |
| crisisScenes | 5499 | 3675 (66.8%) | 747 (13.6%) | 8 of 72 |
| assemblyDebates | 5682 | 3731 (65.7%) | 735 (12.9%) | 8 of 72 |
| libyaCrossing | 5774 | 3873 (67.1%) | 771 (13.4%) | 8 of 72 |
| plotsBreak | 5704 | 3839 (67.3%) | 684 (12.0%) | 4 of 72 |
| truerWhispers | 5619 | 3777 (67.2%) | 659 (11.7%) | 5 of 72 |
