# Story metrics, round two: the numbers

Written by `node scripts/story-metrics-2.ts`. 6,300 games: 14 arms, each played 150 times by each of the careful ruler, the patron, the iron hand (seeds 1 to 150), 20 seasons each or until the ruler falls. The players are the playtest bot's, as in round one. The report that reads these numbers is [report.md](report.md); every Test 5 game is listed in [games.md](games.md).

Every game ran without a crash, every game's state checked out at the end, and replaying each game's moves gave the same game.

## The arms

- **Second island test**: the preset round one measured, as it is on main now (it has since gained "Stalled plots break" and "Fewer, truer whispers"). It opens in 405 BC; these games play its first 20 seasons.
- **Test 5**: the preset "Test 5: the deeper war". It opens in autumn 400 BC, two years before Carthage's great war, and runs 20 seasons to the end of the decade. Besides the eleven new switches it has the Near-war test's six war switches, and it does not have the two plot switches the Second island test gained.
- **Test 5 without one switch**: Test 5 with one of its eleven new switches turned off, everything else the same. Eleven arms.
- **Test 5 with all eleven off**: Test 5's opening and rules with none of the eleven. Not asked for; added because it is the fair baseline for "what did the eleven add together". The Second island test differs from Test 5 in its opening year and in eight other switches as well.

The eleven switches, in the game's order: **Test 4 fixes**, **Battles closer to even**, **Battle scenes**, **The ground and the general**, **Town contingents**, **Carthage comes back**, **A small navy**, **Friends across the sea**, **Plot and crisis scenes**, **Assembly debates**, **Carry the war to Libya**.

## What counts

A beat is something a player would mention when telling someone about the game, read from the lines the player can see in the log; the quotes are the game's own words. Round one's eight kinds are read exactly as round one reads them. The six war beats are new.

- **A man climbs to rival or pretender.** "X no longer hides it: he wants your place", "X is a rival (or a pretender) in the city now", "Two factions now speak of X as the man who should rule Syracuse", "X becomes a political rival", "X is now a Pretender", "X becomes your rival", "X is your rival again", "X is now your Nemesis". One beat each time a man who is not a rival of any kind becomes one, and again when he first reaches pretender (a Pretender or a Nemesis). He can climb again after a line says he is no longer one. The first season's are left out: they come from the opening's cast (in nearly every game Leptines and Hipparinus are named political rivals at the end of season 1), not from play.
- **A seat lost and won back.** "X holds the fleet" (or "The fleet stands empty", "X commands the guard") for a seat you held, then "You hold the fleet" (or "You command the guard") in a later season. Seats won back in one season are one beat. Seats lost by falling into exile and given back by coming home are left out: that is the exile beat.
- **A friend or kinsman turns plotter.** The first line that shows you a man in a plot against you: "X is in a plot against you", "You learn that X leads a plot", "... is sworn into Y's plot", "The names now spoken: X", "Every plotter is named: X, Y", "X joins Y's plot", "You are killed by men you trusted. X led them". It counts when X is your kin (your family by blood or marriage, or the ruler's family) or a friend (his opinion of you was +2 or more at some point before). Once per man in a game: a friend turns once, and the same man found in a plot again later is not a new beat.
- **A reversal.** "Silver +3 (now 14)" and the like: silver climbs at least 5 to at least 10, then falls to half its peak or less. "Guard strength": climbs at least 2 to at least 4, then halves. "You muster the army ... about 9,000 men" and "Your army loses about 2,000 men (now about ...)": the army falls to half its size or less by losses ("Your army is destroyed" counts; disbanding does not). "The citizens warm to Content" and "sour to Angry": a faction's mood climbs two steps or more to Content or Loyal, then falls two steps or more (half the five-step scale). A see-saw between Rebellious and Uneasy is not counted: it is counted on its own, as churn. One beat each time; it starts again from the low.
- **A named death.** "X is dead." for anyone of the cast (the households' background deaths, "X son of Y died, aged 48", are left out); "Himilcon ... starves himself to death"; "X falls in the battle" (a Carthaginian general); and your own death ("The sword falls. You are killed ...", "Assassins ... find you"). Once per person.
- **A warning that came true.** A plot warning ("Whispers: ...", "Rumors: ...", "Named: ...") and then, in a later season, "The plot strikes." (or, in exile, "The hunters strike"); "X's army eats the last of its food" and then "X's army has run out of food" within two seasons; "Messana has 2 months of grain left under siege" and then "Messana has eaten its last grain and gives in" (or "Syracuse is starving") within three seasons. Once per blow, per hunger, per town starved.
- **A war begun and ended.** "Carthage declares war on Syracuse" (or "Syracuse is at war with Carthage", "You declare war on Carthage") and later "Peace is made between Syracuse and Carthage". A war still going at the end is not a beat.
- **An exile and a return.** "You are not finished. You flee to ..." and later "You come home. ... Syracuse is yours again." An exile with no return is not a beat.
- **A battle turned by the ground or a call (war beat).** A "Battle at X." line whose result the ground or the battle's turning point decided: take away the ground's bonuses ("horse on the open plain", "knows the broken hills", "caught half across the river", "you took the higher ground first") and the turning point's ("a wing gives way", "the charge reined in", "a headlong charge", "you fight in the front rank", "a reserve held back", "caught while trying to slip away"), and the winner would have lost or drawn. Once per battle.
- **A contingent that broke or went home (war beat).** "Catana's levy go home to Catana." (unpaid and far from home), "The horsemen leave your army and go home." or "... leave Carthage's army." (they turned in a battle), and "the citizens' levy turns against you" (or "... joins them") on a battle line. Once per contingent per season.
- **A fleet lost or a blockade that bit (war beat).** A sea battle lost by either side ("A defeat at sea", "A rout at sea", "A victory at sea", "A great victory at sea"), "Magon's fleet sails into the Great Harbour of Syracuse, burns ships ...", "Carthage's ships fall on your fleet on the beach of Libya ...", "... falls on the transports at sea", and a port town that "has eaten its last grain and gives in" while the last order your fleet was given was to blockade. Once per line.
- **Carthage coming back after a defeat (war beat).** Carthage loses ("Your army wins the battle at X", "Himilcon's army is destroyed", "... sails home", "the Carthaginians slip away", "... is recalled from Sicily", or a peace is made) and then, in a later season, lands again: "Himilcon lands at Panormus with about 50,000 men." Once per landing.
- **A friend abroad who helped or let you down (war beat).** Help that came ("Pharacidas the Spartan sails into the Great Harbour", "Corinth's ships arrive", "A band of Lacedaemonian mercenaries lands", "... bringing thirty warships from your allies", the Spartan who "rises and speaks for you. The vote fails", "Locri's assembly agrees") or let you down ("... sail home: Sparta is no longer your friend", "Locri's assembly refuses your offer", "Rhegium's assembly votes not to accept"). Once per line.
- **A crossing to Libya (war beat).** "... carries your army from Syracuse to the Quarries" or "Telling no one where, you put the army on the ships and sail south." Once per crossing.

The **longest quiet stretch** is the longest run of seasons with no beat, as in round one. **Words a player reads per season**: every line of the log the player can see (not the chronicle, as in round one), the text of every scene card (title, lines, speakers, the turning point and the answers on offer, the result), and the answers offered on each matter, divided by the seasons played. **Choices per season**: each matter put to the player, and each choice a scene asks for (a battle's turning point and aftermath, a sea battle's plan and aftermath, judging plotters, the citadel council, the landing in Libya, an assembly debate). The bots take a scene's default answer, so a scene's choices are counted whether or not a bot made them. The three actions a season are the same in every arm and are not counted. **Carthage wins** when Syracuse falls to Carthage, or a peace is made on Carthage's terms (you pay it, or towns go back to it). **Killed** is a game that ends with your death before the 20 seasons are up.

**Within chance:** each number in the arm tables is shown with ± twice its standard error. The switch table compares games in pairs (the same player and seed with the switch on and off) and marks which differences are beyond chance.

## Every arm

All three players together, 450 games an arm.

| Arm | Beats per game | War beats | Beats in the first ten seasons | Longest quiet stretch | Words read per season | Choices per season | Killed | Season of death, middle game | Carthage wins | A story by season 10 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Second island test | 12.6 ± 0.6 | 0.02 ± 0.01 | 6.3 ± 0.4 | 4.2 ± 0.2 | 469 ± 4 | 2.4 ± 0.0 | 12% | 15 | 6% | 23% |
| **Test 5** | 17.5 ± 0.7 | 3.79 ± 0.26 | 8.4 ± 0.3 | 3.0 ± 0.1 | 618 ± 5 | 3.2 ± 0.0 | 13% | 11 | 24% | 21% |
| Test 5 without "Test 4 fixes" | 17.6 ± 0.6 | 3.80 ± 0.27 | 8.4 ± 0.3 | 3.0 ± 0.2 | 622 ± 6 | 3.2 ± 0.0 | 16% | 12.5 | 23% | 20% |
| Test 5 without "Battles closer to even" | 17.5 ± 0.7 | 3.80 ± 0.26 | 8.4 ± 0.3 | 3.0 ± 0.1 | 619 ± 5 | 3.2 ± 0.0 | 12% | 11 | 26% | 21% |
| Test 5 without "Battle scenes" | 17.6 ± 0.7 | 3.77 ± 0.26 | 8.4 ± 0.3 | 2.9 ± 0.1 | 618 ± 5 | 3.2 ± 0.0 | 13% | 11 | 25% | 21% |
| Test 5 without "The ground and the general" | 17.5 ± 0.7 | 3.78 ± 0.26 | 8.4 ± 0.3 | 3.0 ± 0.1 | 617 ± 5 | 3.2 ± 0.0 | 12% | 11 | 25% | 21% |
| Test 5 without "Town contingents" | 17.2 ± 0.7 | 3.45 ± 0.22 | 8.3 ± 0.3 | 2.9 ± 0.1 | 618 ± 5 | 3.2 ± 0.0 | 13% | 11 | 25% | 21% |
| Test 5 without "Carthage comes back" | 17.8 ± 0.7 | 4.04 ± 0.27 | 8.3 ± 0.3 | 2.9 ± 0.1 | 603 ± 6 | 3.2 ± 0.0 | 12% | 11 | 24% | 20% |
| Test 5 without "A small navy" | 17.7 ± 0.6 | 3.55 ± 0.23 | 8.7 ± 0.3 | 2.8 ± 0.1 | 633 ± 6 | 3.2 ± 0.0 | 14% | 11 | 23% | 21% |
| Test 5 without "Friends across the sea" | 15.7 ± 0.6 | 1.71 ± 0.19 | 7.8 ± 0.3 | 3.4 ± 0.2 | 624 ± 6 | 3.2 ± 0.0 | 13% | 10 | 22% | 21% |
| Test 5 without "Plot and crisis scenes" | 17.5 ± 0.7 | 3.81 ± 0.26 | 8.4 ± 0.3 | 3.0 ± 0.1 | 615 ± 5 | 3.2 ± 0.0 | 13% | 12 | 25% | 21% |
| Test 5 without "Assembly debates" | 17.5 ± 0.6 | 3.91 ± 0.27 | 8.4 ± 0.3 | 3.0 ± 0.1 | 598 ± 5 | 3.1 ± 0.0 | 13% | 12 | 25% | 16% |
| Test 5 without "Carry the war to Libya" | 17.3 ± 0.7 | 3.54 ± 0.23 | 8.3 ± 0.3 | 3.0 ± 0.1 | 617 ± 5 | 3.2 ± 0.0 | 12% | 11 | 25% | 21% |
| Test 5 with all eleven off | 15.0 ± 0.6 | 0.14 ± 0.03 | 7.0 ± 0.3 | 3.4 ± 0.2 | 586 ± 6 | 3.0 ± 0.0 | 13% | 13 | 16% | 18% |

"A story by season 10" is round one's test: by the tenth season someone (not you) is in two kinds of beat, and something begun has closed (a seat won back, a warning come true, a war ended, a return from exile, or now Carthage come back).

![Beats per game in each arm](beats-by-arm.svg)

## The three main arms, player by player

### Second island test

|  | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| Beats per game | 8.5 | 9.6 | 19.7 |
| War beats per game | 0.03 | 0.01 | 0.01 |
| Beats in the first ten seasons | 3.5 | 4.7 | 10.6 |
| Longest quiet stretch | 5.0 | 4.3 | 3.4 |
| Games with a quiet stretch of 8 seasons or more | 11% | 7% | 6% |
| Words read per season | 484 | 463 | 459 |
| Choices per season: matters | 2.6 | 2.5 | 2.0 |
| Choices per season: scenes | 0.00 | 0.00 | 0.00 |
| Killed | 9% | 5% | 23% |
| Season of death, middle game | 16.5 | 17 | 13 |
| Syracuse falls to Carthage | 7% | 5% | 5% |
| Carthage wins (falls, or a peace on its terms) | 7% | 5% | 5% |
| A peace on your terms | 0% | 0% | 0% |
| A story by season 10 | 12% | 13% | 45% |

### Test 5

|  | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| Beats per game | 14.4 | 15.0 | 23.0 |
| War beats per game | 4.86 | 4.07 | 2.45 |
| Beats in the first ten seasons | 6.6 | 7.0 | 11.6 |
| Longest quiet stretch | 3.3 | 2.9 | 2.7 |
| Games with a quiet stretch of 8 seasons or more | 3% | 0% | 2% |
| Words read per season | 627 | 618 | 607 |
| Choices per season: matters | 3.0 | 3.1 | 2.6 |
| Choices per season: scenes | 0.33 | 0.32 | 0.26 |
| Killed | 10% | 7% | 21% |
| Season of death, middle game | 12 | 14 | 11 |
| Syracuse falls to Carthage | 3% | 3% | 2% |
| Carthage wins (falls, or a peace on its terms) | 23% | 25% | 25% |
| A peace on your terms | 5% | 2% | 2% |
| A story by season 10 | 8% | 16% | 39% |

### Test 5 with all eleven off

|  | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| Beats per game | 12.0 | 12.7 | 20.3 |
| War beats per game | 0.20 | 0.15 | 0.06 |
| Beats in the first ten seasons | 5.5 | 5.6 | 9.9 |
| Longest quiet stretch | 3.8 | 3.5 | 2.9 |
| Games with a quiet stretch of 8 seasons or more | 2% | 4% | 2% |
| Words read per season | 608 | 588 | 563 |
| Choices per season: matters | 3.2 | 3.2 | 2.6 |
| Choices per season: scenes | 0.00 | 0.00 | 0.00 |
| Killed | 10% | 5% | 24% |
| Season of death, middle game | 11 | 19 | 12 |
| Syracuse falls to Carthage | 1% | 2% | 1% |
| Carthage wins (falls, or a peace on its terms) | 19% | 15% | 13% |
| A peace on your terms | 22% | 25% | 12% |
| A story by season 10 | 13% | 14% | 26% |

## When the ruler dies

The season of death (counted from the game's start) among the games where the player is killed, in bands.

| Arm | Seasons 1 to 5 | 6 to 10 | 11 to 15 | 16 to 20 | Killed in all |
| --- | ---: | ---: | ---: | ---: | ---: |
| Second island test | 3 | 12 | 13 | 27 | 55 of 450 |
| Test 5 | 2 | 19 | 23 | 13 | 57 of 450 |
| Test 5 without "Test 4 fixes" | 2 | 24 | 30 | 18 | 74 of 450 |
| Test 5 without "Battles closer to even" | 2 | 19 | 23 | 11 | 55 of 450 |
| Test 5 without "Battle scenes" | 2 | 20 | 26 | 11 | 59 of 450 |
| Test 5 without "The ground and the general" | 2 | 19 | 22 | 11 | 54 of 450 |
| Test 5 without "Town contingents" | 2 | 20 | 23 | 14 | 59 of 450 |
| Test 5 without "Carthage comes back" | 2 | 19 | 22 | 11 | 54 of 450 |
| Test 5 without "A small navy" | 3 | 22 | 23 | 15 | 63 of 450 |
| Test 5 without "Friends across the sea" | 1 | 28 | 15 | 13 | 57 of 450 |
| Test 5 without "Plot and crisis scenes" | 2 | 18 | 23 | 14 | 57 of 450 |
| Test 5 without "Assembly debates" | 2 | 22 | 18 | 15 | 57 of 450 |
| Test 5 without "Carry the war to Libya" | 2 | 19 | 20 | 14 | 55 of 450 |
| Test 5 with all eleven off | 2 | 20 | 20 | 16 | 58 of 450 |

## Beats by kind

Average per game, and in brackets the share of games with at least one.

| Beat | Second island test | Test 5 | Test 5 with all eleven off |
| --- | ---: | ---: | ---: |
| A man climbs to rival or pretender | 3.81 (99%) | 3.87 (99%) | 3.80 (99%) |
| A seat lost and won back | 1.27 (70%) | 1.40 (81%) | 1.28 (76%) |
| A friend or kinsman turns plotter | 1.42 (78%) | 1.09 (68%) | 1.03 (64%) |
| A reversal | 2.08 (79%) | 3.07 (92%) | 4.08 (96%) |
| A named death | 3.54 (62%) | 3.27 (67%) | 3.50 (81%) |
| A warning that came true | 0.38 (32%) | 0.49 (42%) | 0.52 (41%) |
| A war begun and ended | 0.03 (3%) | 0.45 (45%) | 0.60 (60%) |
| An exile and a return | 0.05 (5%) | 0.06 (6%) | 0.06 (6%) |
| A battle turned by the ground or a call | 0.00 (0%) | 0.04 (4%) | 0.00 (0%) |
| A contingent that broke or went home | 0.00 (0%) | 0.37 (21%) | 0.00 (0%) |
| A fleet lost or a blockade that bit | 0.00 (0%) | 0.87 (55%) | 0.00 (0%) |
| Carthage coming back after a defeat | 0.02 (2%) | 0.11 (11%) | 0.14 (14%) |
| A friend abroad who helped or let you down | 0.00 (0%) | 2.30 (94%) | 0.00 (0%) |
| A crossing to Libya | 0.00 (0%) | 0.09 (9%) | 0.00 (0%) |

### What the war beats mostly are in Test 5

The five commonest war beats of each kind across Test 5's games, with how many games had each. Names of men and numbers are kept.

- **A battle turned by the ground or a call:** "The battle at Messana turns on a call in the battle (a wing gives way)" (6); "The battle at Gela turns on the ground (caught half across the river and a wing gives way)" (3); "The battle at Syracuse turns on a call in the battle (a wing gives way)" (3); "The battle at Acragas turns on the ground (caught half across the river)" (2); "The battle at Gela turns on a call in the battle (a wing gives way)" (2).
- **A contingent that broke or went home:** "Catana's levy go home to Catana, unpaid and far from home" (58); "Messana's levy go home to Messana, unpaid and far from home" (48); "Leontini's levy go home to Leontini, unpaid and far from home" (39); "The horsemen change sides in the battle at Acragas" (6); "The citizens' levy turn against you in the battle at Messana" (5).
- **A fleet lost or a blockade that bit:** "The battle at the crossing: a defeat at sea, and your fleet loses ships" (68); "The strike at the beach: a victory at sea, and Carthage loses ships" (53); "Magon's fleet raids the Great Harbour of Syracuse" (42); "The strike at the beach: a defeat at sea, and your fleet loses ships" (41); "The strike at the beach: a great victory at sea, and Carthage loses ships" (28).
- **Carthage coming back after a defeat:** "Carthage, its army gone home in [a season], comes back: Magon lands at Motya" (29); "Carthage, its army gone home in [a season], comes back: Himilcon lands at Motya" (8); "Carthage, beaten at Messana in [a season], comes back: Magon lands at Motya" (5); "Carthage, a peace in [a season], comes back: Magon lands at Motya" (3); "Carthage, beaten at Messana in [a season], comes back: Bomilcar lands at Motya" (2).
- **A friend abroad who helped or let you down:** "Help from abroad: Locri's assembly agrees. A bride of Locri will sail to Syracuse" (283); "Help from abroad: Pharacidas the Spartan sails into the Great Harbour with N squadrons. Your fleet has N now" (232); "Let down from abroad: Pharacidas and his squadrons sail home: Sparta is no longer your friend" (198); "Let down from abroad: Locri's assembly refuses your offer" (139); "Help from abroad: The assembly is about to take the leadership of the assembly from you when Pharacidas the Spartan rises and speaks" (20).
- **A crossing to Libya:** "Your army crosses to Libya" (40).

### What else happened

Averages per game: how often the war happened at all, behind the beats.

| Per game | Second island test | Test 5 | Test 5 with all eleven off |
| --- | ---: | ---: | ---: |
| Land battles | 0.48 | 0.37 | 1.21 |
| Sea battles | 0.00 | 0.91 | 0.00 |
| Carthaginian landings | 0.78 | 1.09 | 1.09 |
| Wars declared | 0.80 | 1.06 | 1.38 |
| Peaces made | 0.03 | 0.45 | 0.60 |
| Plots that struck | 0.28 | 0.28 | 0.28 |
| Flights into exile | 0.17 | 0.17 | 0.14 |
| Assembly debates | 0.00 | 3.17 | 0.00 |
| Actions taken | 57.4 | 57.8 | 57.6 |
| Lines seen | 818 | 951 | 989 |
| A war still going at the end | 78% | 62% | 78% |

## The eleven switches

Each switch read as Test 5 against Test 5 with that switch off, game by game: the same player and seed with the switch on and off, which share every roll until the switch first matters. A positive number is what the switch adds. A number in bold is beyond chance (more than twice the standard error of the per-game differences, shown after ±). "Other beats" leaves out the war beat the switch was built to make (battles turned for the battle switches, contingents, Carthage's comebacks, the fleet, friends abroad, Libya), so a switch is not credited only for writing its own new lines. "Same game" is the share of pairs where turning the switch off changed nothing the counts can see. "Words per extra beat" is the reading each beat the switch adds costs; Test 5 as a whole costs 706 words a beat.

| Switch | Beats per game | War beats | Other beats | First ten seasons | Longest quiet | Words per season | Words per extra beat | Choices per season | Killed (points) | Carthage wins (points) | Same game | Verdict |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Test 4 fixes | −0.10 ± 0.48 | 0.00 ± 0.26 | the same | +0.02 ± 0.17 | −0.05 ± 0.17 | −5 ± 6 | no beats added | 0.00 ± 0.05 | −4 ± 4 | +1 ± 5 | 3% | no clear effect either way |
| Battles closer to even | −0.02 ± 0.16 | −0.01 ± 0.09 | 0.00 ± 0.16 | −0.01 ± 0.03 | 0.00 ± 0.05 | −1 ± 1 | no beats added | **−0.01** ± 0.01 | 0 ± 1 | −2 ± 2 | 70% | no clear effect either way |
| Battle scenes | −0.07 ± 0.19 | +0.02 ± 0.12 | −0.09 ± 0.19 | +0.04 ± 0.05 | +0.07 ± 0.08 | −1 ± 2 | no beats added | **+0.03** ± 0.02 | 0 ± 2 | 0 ± 3 | 74% | no clear effect either way |
| The ground and the general | +0.01 ± 0.17 | +0.01 ± 0.10 | +0.03 ± 0.17 | +0.01 ± 0.04 | +0.03 ± 0.07 | 0 ± 2 | 523 | 0.00 ± 0.02 | +1 ± 1 | 0 ± 2 | 74% | no clear effect either way |
| Town contingents | **+0.32** ± 0.22 | **+0.34** ± 0.13 | −0.06 ± 0.21 | **+0.07** ± 0.05 | +0.07 ± 0.09 | −1 ± 3 | none: less reading | −0.02 ± 0.02 | 0 ± 2 | 0 ± 3 | 47% | earns its place |
| Carthage comes back | **−0.30** ± 0.28 | **−0.24** ± 0.14 | **−0.28** ± 0.27 | **+0.08** ± 0.05 | **+0.12** ± 0.10 | **+14** ± 3 | no beats added | **−0.03** ± 0.02 | +1 ± 2 | +1 ± 3 | 0% | costs story |
| A small navy | −0.26 ± 0.50 | **+0.24** ± 0.24 | **−1.13** ± 0.48 | **−0.31** ± 0.18 | +0.15 ± 0.15 | **−15** ± 6 | no beats added | 0.00 ± 0.04 | −1 ± 4 | +1 ± 6 | 3% | swaps other story for its own lines |
| Friends across the sea | **+1.75** ± 0.68 | **+2.08** ± 0.29 | −0.55 ± 0.66 | **+0.64** ± 0.32 | **−0.44** ± 0.21 | −7 ± 8 | none: less reading | −0.04 ± 0.05 | 0 ± 4 | +2 ± 6 | 0% | earns its place |
| Plot and crisis scenes | −0.03 ± 0.07 | −0.02 ± 0.03 | the same | 0.00 ± 0.01 | +0.01 ± 0.02 | **+3** ± 1 | no beats added | **0.00** ± 0.00 | 0 ± 1 | 0 ± 0 | 67% | only adds reading |
| Assembly debates | 0.00 ± 0.43 | −0.12 ± 0.18 | the same | −0.02 ± 0.14 | +0.02 ± 0.13 | **+19** ± 4 | no beats added | **+0.15** ± 0.03 | 0 ± 3 | 0 ± 4 | 2% | only adds reading |
| Carry the war to Libya | **+0.22** ± 0.13 | **+0.26** ± 0.10 | **+0.13** ± 0.12 | **+0.07** ± 0.05 | +0.02 ± 0.04 | 0 ± 2 | 17 | 0.00 ± 0.01 | 0 ± 1 | 0 ± 1 | 91% | earns its place |

The verdict, read from the beats per game in all: **earns its place** when the switch adds beats beyond chance and the words it adds, per beat, are no more than twice Test 5's own cost per beat; **adds story, at a high price in reading** when it adds beats but costs more than that; **costs story** when Test 5 has fewer beats with it on, beyond chance; **swaps other story for its own lines** when the beats in all do not move beyond chance, but its own war beat rises and the other beats fall, both beyond chance; **only adds reading** when the beats do not move and the words rise beyond chance; **no clear effect either way** when neither moves beyond chance.

![What each switch adds](switches.svg)

The same switches, player by player (beats per game it adds, then words per season):

| Switch | the careful ruler: beats | words | the patron: beats | words | the iron hand: beats | words |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Test 4 fixes | −0.6 | +2 | 0.0 | −5 | +0.3 | −11 |
| Battles closer to even | −0.1 | −2 | −0.1 | −1 | +0.1 | −1 |
| Battle scenes | +0.1 | −1 | −0.2 | 0 | −0.1 | 0 |
| The ground and the general | 0.0 | −1 | 0.0 | +3 | 0.0 | −1 |
| Town contingents | +0.6 | −2 | +0.2 | +1 | +0.1 | −1 |
| Carthage comes back | −0.5 | +9 | −0.5 | +18 | +0.1 | +16 |
| A small navy | −1.0 | −15 | −0.2 | −26 | +0.4 | −4 |
| Friends across the sea | +1.7 | −8 | +1.6 | −10 | +2.0 | −1 |
| Plot and crisis scenes | −0.1 | +3 | 0.0 | +1 | 0.0 | +4 |
| Assembly debates | −0.1 | +20 | −0.2 | +17 | +0.2 | +21 |
| Carry the war to Libya | +0.3 | 0 | +0.3 | +2 | 0.0 | −1 |

![Beats per season](beats-by-season.svg)

| Season | Second island test: beats | games going | Test 5: beats | games going | Test 5 with all eleven off: beats | games going |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0.03 | 450 | 0.04 | 450 | 0.04 | 450 |
| 2 | 0.15 | 450 | 0.75 | 450 | 0.18 | 450 |
| 3 | 0.81 | 450 | 1.23 | 450 | 0.94 | 450 |
| 4 | 0.68 | 450 | 0.68 | 450 | 0.66 | 450 |
| 5 | 0.84 | 450 | 1.14 | 449 | 1.02 | 449 |
| 6 | 0.79 | 447 | 0.92 | 448 | 0.73 | 448 |
| 7 | 0.87 | 443 | 0.91 | 443 | 0.97 | 441 |
| 8 | 0.81 | 440 | 0.85 | 437 | 0.87 | 435 |
| 9 | 0.76 | 438 | 1.21 | 432 | 0.98 | 433 |
| 10 | 0.65 | 437 | 0.82 | 431 | 0.75 | 430 |
| 11 | 0.72 | 435 | 1.25 | 429 | 1.09 | 428 |
| 12 | 0.64 | 433 | 1.06 | 421 | 0.91 | 422 |
| 13 | 0.62 | 431 | 1.19 | 419 | 1.10 | 422 |
| 14 | 0.67 | 427 | 1.01 | 417 | 0.85 | 415 |
| 15 | 0.72 | 424 | 1.26 | 410 | 0.84 | 410 |
| 16 | 0.63 | 422 | 0.90 | 406 | 0.87 | 408 |
| 17 | 0.65 | 417 | 0.94 | 404 | 0.74 | 405 |
| 18 | 0.66 | 414 | 0.70 | 400 | 0.79 | 405 |
| 19 | 0.76 | 408 | 0.92 | 400 | 0.84 | 401 |
| 20 | 0.66 | 403 | 0.70 | 397 | 0.69 | 397 |

## The six games retold

From Test 5's games: for each player, the game with the best story score and, among the games that ran all 20 seasons, the game with the fewest beats (a game cut short by the ruler's death has few beats only because it is short). The story score counts each kind of beat at most twice (a purge of nine deaths is one story told nine times) and adds one for each person (not you) in two kinds of beat or more, up to three. Ties for the best go to more war beats, then fewer words; for the dullest, to the longer quiet stretch. Each has a sheet with its beats and the game's own chronicle.

|  | Player | Seed | Beats | Story score | War beats | Ended | Sheet | Replay |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| Best | the careful ruler | 63 | 22 | 17 | 11 | still ruling | [sheet](sheets/careful-63.md) | `node scripts/story-metrics-2.ts --one test5:careful:63` |
| Best | the patron | 1 | 25 | 18 | 11 | still ruling | [sheet](sheets/patron-1.md) | `node scripts/story-metrics-2.ts --one test5:patron:1` |
| Best | the iron hand | 57 | 30 | 21 | 8 | in exile at the end | [sheet](sheets/iron-hand-57.md) | `node scripts/story-metrics-2.ts --one test5:tyrant:57` |
| Dullest | the careful ruler | 17 | 5 | 5 | 1 | still ruling | [sheet](sheets/careful-17.md) | `node scripts/story-metrics-2.ts --one test5:careful:17` |
| Dullest | the patron | 103 | 5 | 5 | 1 | in exile at the end | [sheet](sheets/patron-103.md) | `node scripts/story-metrics-2.ts --one test5:patron:103` |
| Dullest | the iron hand | 65 | 8 | 7 | 0 | in exile at the end | [sheet](sheets/iron-hand-65.md) | `node scripts/story-metrics-2.ts --one test5:tyrant:65` |
