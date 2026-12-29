# Bug hunt: what was played

A failure of the rules is any failure except the wording ones (words, numbers or ids in the text the player reads) and nonsense input changing the game.

| group | games | games with any failure | games with a failure of the rules |
|---|---|---|---|
| presets and plain games | 6048 | 5412 (89.5%) | 1146 (18.9%) |
| one switch alone | 5472 | 5440 (99.4%) | 574 (10.5%) |
| pairs that touch the same thing | 7380 | 7276 (98.6%) | 733 (9.9%) |
| random mixes | 8500 | 6066 (71.4%) | 1044 (12.3%) |

How games ended: killed 12748, exiled 6837, survived 3860, settled 1669, exileEnd 1433, deposed 536, fled 229, fallen 78, abdicated 10.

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
| clues | 11476 | 9102 (79.3%) | 1938 (16.9%) | 6 of 72 |
| partialBlows | 10115 | 8167 (80.7%) | 1811 (17.9%) | 9 of 72 |
| escalation | 11916 | 9412 (79.0%) | 1989 (16.7%) | 5 of 72 |
| coalition | 11866 | 9370 (79.0%) | 2019 (17.0%) | 8 of 72 |
| storyChronicle | 9813 | 7882 (80.3%) | 1771 (18.0%) | 8 of 72 |
| feud | 12497 | 9914 (79.3%) | 2052 (16.4%) | 6 of 72 |
| armiesBreak | 10081 | 8083 (80.2%) | 1807 (17.9%) | 8 of 72 |
| council | 4985 | 3253 (65.3%) | 742 (14.9%) | 7 of 72 |
| secrets | 9399 | 7466 (79.4%) | 1709 (18.2%) | 6 of 72 |
| bargainDisgraces | 9524 | 7578 (79.6%) | 1774 (18.6%) | 8 of 72 |
| falseRumors | 4987 | 3249 (65.1%) | 690 (13.8%) | 7 of 72 |
| commission | 9556 | 7688 (80.5%) | 1771 (18.5%) | 7 of 72 |
| dinners | 5075 | 3326 (65.5%) | 700 (13.8%) | 10 of 72 |
| greatWorks | 4825 | 3085 (63.9%) | 660 (13.7%) | 7 of 72 |
| convoys | 4765 | 3039 (63.8%) | 673 (14.1%) | 7 of 72 |
| purseDry | 9271 | 7408 (79.9%) | 1743 (18.8%) | 9 of 72 |
| variedOpening | 4825 | 3057 (63.4%) | 616 (12.8%) | 6 of 72 |
| exile | 11361 | 8159 (71.8%) | 1923 (16.9%) | 9 of 72 |
| exileStart | 4737 | 1535 (32.4%) | 389 (8.2%) | 6 of 72 |
| carthageChronicle | 4901 | 3178 (64.8%) | 681 (13.9%) | 8 of 72 |
| quarrels | 11843 | 9339 (78.9%) | 2008 (17.0%) | 7 of 72 |
| contestedBoard | 12451 | 9821 (78.9%) | 2063 (16.6%) | 6 of 72 |
| guardBattleOnly | 9640 | 7737 (80.3%) | 1765 (18.3%) | 8 of 72 |
| devotedHoldsBack | 9389 | 7522 (80.1%) | 1747 (18.6%) | 8 of 72 |
| carthageHolds | 9501 | 7605 (80.0%) | 1746 (18.4%) | 8 of 72 |
| libyaSpared | 9142 | 7336 (80.2%) | 1774 (19.4%) | 7 of 72 |
| mintHabit | 9336 | 7457 (79.9%) | 1738 (18.6%) | 7 of 72 |
| petitionOffers | 9558 | 7638 (79.9%) | 1796 (18.8%) | 8 of 72 |
| warFocus | 8964 | 7003 (78.1%) | 1656 (18.5%) | 7 of 72 |
| townBoards | 9134 | 7188 (78.7%) | 1701 (18.6%) | 7 of 72 |
| armySupply | 9144 | 7209 (78.8%) | 1709 (18.7%) | 8 of 72 |
| carthageStays | 8864 | 7017 (79.2%) | 1702 (19.2%) | 8 of 72 |
| aweNeedsMarch | 9154 | 7095 (77.5%) | 1671 (18.3%) | 8 of 72 |
| battlePlate | 8757 | 6894 (78.7%) | 1682 (19.2%) | 8 of 72 |
| test5Fixes | 8185 | 6340 (77.5%) | 1603 (19.6%) | 6 of 72 |
| evenBattles | 8260 | 6458 (78.2%) | 1593 (19.3%) | 8 of 72 |
| battleScenes | 8320 | 6388 (76.8%) | 1612 (19.4%) | 8 of 72 |
| groundChoice | 8215 | 6315 (76.9%) | 1596 (19.4%) | 7 of 72 |
| contingents | 8305 | 6429 (77.4%) | 1699 (20.5%) | 8 of 72 |
| carthageReturns | 8182 | 6344 (77.5%) | 1575 (19.2%) | 8 of 72 |
| fleets | 8062 | 6203 (76.9%) | 1548 (19.2%) | 8 of 72 |
| friendsAbroad | 8292 | 6395 (77.1%) | 1595 (19.2%) | 5 of 72 |
| crisisScenes | 8319 | 6502 (78.2%) | 1611 (19.4%) | 8 of 72 |
| assemblyDebates | 8262 | 6403 (77.5%) | 1616 (19.6%) | 8 of 72 |
| libyaCrossing | 8419 | 6564 (78.0%) | 1618 (19.2%) | 8 of 72 |
| townFates | 10321 | 7752 (75.1%) | 1584 (15.3%) | 8 of 72 |
| newcomers | 8255 | 6008 (72.8%) | 1358 (16.5%) | 8 of 72 |
| payInLand | 6771 | 4960 (73.3%) | 1181 (17.4%) | 8 of 72 |
| scarredMap | 6496 | 4678 (72.0%) | 1155 (17.8%) | 8 of 72 |
| theodorusMirror | 6665 | 4901 (73.5%) | 1168 (17.5%) | 8 of 72 |
| cityBread | 6646 | 4849 (73.0%) | 1179 (17.7%) | 8 of 72 |
| citySeized | 6730 | 4962 (73.7%) | 1170 (17.4%) | 8 of 72 |
| plotsBreak | 6728 | 4950 (73.6%) | 1067 (15.9%) | 4 of 72 |
| truerWhispers | 6573 | 4819 (73.3%) | 1066 (16.2%) | 5 of 72 |
| ties | 9944 | 7401 (74.4%) | 1514 (15.2%) | 3 of 72 |
| patrons | 6539 | 4820 (73.7%) | 1153 (17.6%) | 2 of 72 |
| marriageHouses | 6514 | 4747 (72.9%) | 1128 (17.3%) | 4 of 72 |
| nemesisShown | 6439 | 4715 (73.2%) | 1175 (18.2%) | 6 of 72 |
| circle | 6514 | 4797 (73.6%) | 1143 (17.5%) | 5 of 72 |
| twoBonds | 8378 | 6048 (72.2%) | 1370 (16.4%) | 21 of 72 |
| strain | 8563 | 6241 (72.9%) | 1313 (15.3%) | 8 of 72 |
| scars | 6535 | 4788 (73.3%) | 1097 (16.8%) | 8 of 72 |
| yourTable | 6023 | 4272 (70.9%) | 999 (16.6%) | 6 of 72 |
| beliefs | 6038 | 4290 (71.1%) | 989 (16.4%) | 8 of 72 |
| yourNature | 5928 | 4208 (71.0%) | 994 (16.8%) | 8 of 72 |
| wiseGuests | 6203 | 4386 (70.7%) | 1015 (16.4%) | 10 of 72 |
| freedmen | 5964 | 4203 (70.5%) | 1004 (16.8%) | 8 of 72 |
| householdPays | 6765 | 5020 (74.2%) | 1162 (17.2%) | 8 of 72 |
| tyrantsBook | 6525 | 4731 (72.5%) | 1126 (17.3%) | 8 of 72 |
| cityLife | 8348 | 6120 (73.3%) | 1362 (16.3%) | 6 of 72 |
| prophecy | 5211 | 3606 (69.2%) | 828 (15.9%) | 8 of 72 |
| nightAssault | 5367 | 3717 (69.3%) | 876 (16.3%) | 8 of 72 |
| ownMan | 5699 | 3906 (68.5%) | 897 (15.7%) | 7 of 72 |
| rosyReports | 6540 | 4746 (72.6%) | 1146 (17.5%) | 20 of 72 |
| reckoning | 6885 | 5103 (74.1%) | 1197 (17.4%) | 8 of 72 |
| townCasts | 5839 | 4127 (70.7%) | 962 (16.5%) | 5 of 72 |
