# Story metrics: the numbers

Written by `node scripts/story-metrics.ts`. 600 games of the Second island test, 30 seasons each (or until the ruler falls): 200 each for the careful ruler, the patron, the iron hand, seeds 1 to 200. The players are the playtest bot's. The report that reads these numbers is [report.md](report.md); every game is listed in [games.md](games.md).

Every game ran without a crash, every game's state checked out at the end, and replaying each game's moves gave the same game.

## What counts as a beat

A beat is something a player would mention when telling someone about the game. Each is read from the lines the player can see in the log; the quotes are the game's own words.

- **A man climbs to rival or pretender.** "X no longer hides it: he wants your place", "X is a rival (or a pretender) in the city now", "Two factions now speak of X as the man who should rule Syracuse", "X becomes a political rival", "X is now a Pretender", "X becomes your rival", "X is your rival again", "X is now your Nemesis". One beat each time a man who is not a rival of any kind becomes one, and again when he first reaches pretender (a Pretender or a Nemesis). He can climb again after a line says he is no longer one. The first season's are left out: they come from the opening's cast (in nearly every game Leptines and Hipparinus are named political rivals at the end of season 1), not from play.
- **A seat lost and won back.** "X holds the fleet" (or "The fleet stands empty", "X commands the guard") for a seat you held, then "You hold the fleet" (or "You command the guard") in a later season. Seats won back in one season are one beat. Seats lost by falling into exile and given back by coming home are left out: that is the exile beat.
- **A friend or kinsman turns plotter.** The first line that shows you a man in a plot against you: "X is in a plot against you", "You learn that X leads a plot", "... is sworn into Y's plot", "The names now spoken: X", "Every plotter is named: X, Y", "X joins Y's plot", "You are killed by men you trusted. X led them". It counts when X is your kin (your family by blood or marriage, or the ruler's family) or a friend (his opinion of you was +2 or more at some point before). Once per man in a game: a friend turns once, and the same man found in a plot again later is not a new beat.
- **A reversal.** "Silver +3 (now 14)" and the like: silver climbs at least 5 to at least 10, then falls to half its peak or less. "Guard strength": climbs at least 2 to at least 4, then halves. "You muster the army ... about 9,000 men" and "Your army loses about 2,000 men (now about ...)": the army falls to half its size or less by losses ("Your army is destroyed" counts; disbanding does not). "The citizens warm to Content" and "sour to Angry": a faction's mood climbs two steps or more to Content or Loyal, then falls two steps or more (half the five-step scale). A see-saw between Rebellious and Uneasy is not counted: it is counted on its own, as churn. One beat each time; it starts again from the low.
- **A named death.** "X is dead." for anyone of the cast (the households' background deaths, "X son of Y died, aged 48", are left out); "Himilcon ... starves himself to death"; "X falls in the battle" (a Carthaginian general); and your own death ("The sword falls. You are killed ...", "Assassins ... find you"). Once per person.
- **A warning that came true.** A plot warning ("Whispers: ...", "Rumors: ...", "Named: ...") and then, in a later season, "The plot strikes." (or, in exile, "The hunters strike"); "X's army eats the last of its food" and then "X's army has run out of food" within two seasons; "Messana has 2 months of grain left under siege" and then "Messana has eaten its last grain and gives in" (or "Syracuse is starving") within three seasons. Once per blow, per hunger, per town starved.
- **A war begun and ended.** "Carthage declares war on Syracuse" (or "Syracuse is at war with Carthage", "You declare war on Carthage") and later "Peace is made between Syracuse and Carthage". A war still going at the end is not a beat.
- **An exile and a return.** "You are not finished. You flee to ..." and later "You come home. ... Syracuse is yours again." An exile with no return is not a beat.

The **longest quiet stretch** is the longest run of seasons with no beat in it. A season with the first half of a two-part beat that later closed (a seat lost, a war begun, a flight into exile) is not quiet.

**Churn** is not a beat: it counts each time a faction sours back to Rebellious. It is here because it is the commonest swing in the game and it never makes a beat on its own.

## Each player's games

|  | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| Games | 200 | 200 | 200 |
| Still ruling after 30 seasons | 154 | 162 | 72 |
| Killed before then | 29 | 20 | 83 |
| In exile after 30 seasons | 17 | 18 | 45 |
| Seasons played, on average | 28.4 | 29.1 | 25.3 |
| Beats per game: average | 12.9 | 14.7 | 24.9 |
| Beats per game: middle game | 13 | 15 | 27 |
| Beats per game: fewest to most | 4 to 23 | 5 to 25 | 4 to 42 |
| Kinds of beat per game (of 8), average | 5.4 | 5.3 | 5.4 |
| Beats in the first ten seasons, average | 3.6 | 4.7 | 10.7 |
| Longest quiet stretch: average | 5.5 | 5.0 | 4.7 |
| Longest quiet stretch: middle game | 5 | 5 | 4 |
| Longest quiet stretch: the longest | 17 | 18 | 15 |
| Games with a quiet stretch of 8 seasons or more | 14% | 12% | 16% |
| Churn per game (a faction back to Rebellious) | 12.1 | 8.6 | 9.9 |
| Lines seen per game | 1212 | 1181 | 1000 |

## Beats by kind

Average per game, and in brackets the share of games with at least one.

| Beat | the careful ruler | the patron | the iron hand | All games |
| --- | ---: | ---: | ---: | ---: |
| A man climbs to rival or pretender | 3.25 (99%) | 3.56 (100%) | 7.14 (100%) | 4.65 (99%) |
| A seat lost and won back | 2.21 (89%) | 2.29 (84%) | 0.71 (58%) | 1.73 (77%) |
| A friend or kinsman turns plotter | 1.58 (85%) | 1.45 (83%) | 2.81 (95%) | 1.95 (87%) |
| A reversal | 3.73 (96%) | 5.28 (100%) | 1.26 (64%) | 3.42 (87%) |
| A named death | 1.11 (78%) | 1.05 (73%) | 11.34 (100%) | 4.50 (84%) |
| A warning that came true | 0.59 (47%) | 0.57 (47%) | 1.23 (84%) | 0.80 (59%) |
| A war begun and ended | 0.34 (33%) | 0.30 (29%) | 0.17 (17%) | 0.27 (26%) |
| An exile and a return | 0.14 (12%) | 0.18 (16%) | 0.23 (21%) | 0.18 (16%) |

### What the beats mostly are

The five commonest beats of each kind across all games, names kept, with how many games had each.

- **A man climbs to rival or pretender:** "Nicoteles becomes a rival" (279); "Theodorus becomes a rival" (214); "Aristomache becomes a rival" (176); "Damon the smith becomes a rival" (171); "Leptines becomes a rival" (169).
- **A seat lost and won back:** "You win back the generalship" (364); "You win back the assembly" (160); "You win back the fleet" (84); "You win back the generalship and the assembly" (67); "You win back the mint and the generalship" (27).
- **A friend or kinsman turns plotter:** "Hipparinus, once your friend, is in a plot against you" (285); "Leptines, your kin, is in a plot against you" (199); "Theste, your kin, is in a plot against you" (129); "Andron, your kin, is in a plot against you" (93); "Thearides, your kin, is in a plot against you" (85).
- **A reversal:** "The citizens warm from Rebellious to Content, then sour to Angry" (310); "The rich families warm from Rebellious to Content, then sour to Angry" (256); "The citizens warm from Rebellious to Loyal, then sour to Uneasy" (233); "The citizens warm from Angry to Content, then sour to Angry" (97); "The rich families warm from Rebellious to Loyal, then sour to Uneasy" (93).
- **A named death:** "Himilcon starves himself to death in Carthage" (246); "Hipparinus dies (executed)" (184); "The brother of Demarchus dies (executed)" (180); "Leptines dies (executed)" (162); "Aristomache dies (executed)" (160).
- **A warning that came true:** "A blow warned of since [a season] falls" (253); "Syracuse, warned its grain was nearly gone, starves" (54); "Messana, warned its grain was nearly gone, starves" (46); "Your army, warned it was eating the last of its food, runs out" (39); "Motya, warned its grain was nearly gone, starves" (8).
- **A war begun and ended:** "A war with Carthage, [a season] to [a season]" (156).
- **An exile and a return:** "Exiled in [a season], home in [a season]" (96).

## The first ten seasons

What a player has to tell after ten seasons. **A man with a story**: someone (not you) in two kinds of beat by then, for instance he rises and then turns plotter, or turns plotter and is executed. **Something begun and closed**: a seat won back, a warning come true, a war ended or a return from exile. The generalship changes hands often (given to a man who asks for it, lost at the spring vote, handed back when its holder is arrested), so the line below that one leaves out the generalship won back on its own.

|  | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| Beats, middle game | 4 | 5 | 11 |
| Kinds of beat, middle game | 2 | 3 | 3 |
| Games with no beat at all | 5% | 1% | 0% |
| Games with three kinds of beat or more | 50% | 68% | 83% |
| Games with a man with a story | 18% | 23% | 90% |
| Games with something begun and closed | 51% | 54% | 50% |
| ... leaving out the generalship won back | 11% | 21% | 38% |
| Games with both a man with a story and something closed | 12% | 13% | 45% |

## When the big things happen

The first season in which each happens, among the games where it does.

|  | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| Carthage declares war: by season 10 | 10% | 4% | 3% |
| ... by season 30 | 97% | 98% | 85% |
| ... season it first happens, middle game | 16 | 16 | 18 |
| A plot strikes at you: by season 10 | 3% | 3% | 25% |
| ... by season 30 | 24% | 24% | 79% |
| ... season it first happens, middle game | 19 | 20 | 18 |
| You flee into exile: by season 10 | 1% | 3% | 11% |
| ... by season 30 | 20% | 27% | 47% |
| ... season it first happens, middle game | 20.5 | 22 | 20 |

## Quiet stretches

How long each game's longest stretch with no beat is, and where in the game it falls.

| Longest quiet stretch | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| 0 to 2 seasons | 5 | 8 | 41 |
| 3 to 4 seasons | 70 | 89 | 81 |
| 5 to 6 seasons | 70 | 67 | 32 |
| 7 to 9 seasons | 46 | 25 | 34 |
| 10 to 14 seasons | 8 | 10 | 11 |
| 15 to 30 seasons | 1 | 1 | 1 |

| It starts in | the careful ruler | the patron | the iron hand |
| --- | ---: | ---: | ---: |
| seasons 1 to 10 | 101 | 94 | 88 |
| seasons 11 to 20 | 60 | 64 | 49 |
| seasons 21 to 30 | 39 | 42 | 63 |

## Lively games against dull ones

For each player, the quarter of its games with the most beats (the lively quarter) and the quarter with the fewest (the dull quarter), 150 games each. Taking quarters inside each player keeps the iron hand's busy games from filling the lively quarter by themselves. These are the tables behind the two charts.

![Beats per game, by kind](beats-by-kind.svg)

| Per game | Lively quarter | Dull quarter |
| --- | ---: | ---: |
| Beats | 23.5 | 10.4 |
| A man climbs to rival or pretender | 6.39 | 2.70 |
| A seat lost and won back | 2.55 | 0.90 |
| A friend or kinsman turns plotter | 2.59 | 1.13 |
| A reversal | 4.75 | 2.21 |
| A named death | 5.89 | 2.51 |
| A warning that came true | 0.88 | 0.70 |
| A war begun and ended | 0.29 | 0.15 |
| An exile and a return | 0.13 | 0.15 |
| Kinds of beat (of 8) | 5.7 | 4.7 |
| People (not you) in a beat | 9.2 | 4.4 |
| Season of the first beat | 3.7 | 4.3 |
| Longest quiet stretch, seasons | 4.2 | 6.0 |
| Seasons played | 29.3 | 23.4 |
| Killed before season 30 | 22 of 150 | 61 of 150 |
| Carthaginian landings | 1.20 | 0.86 |
| Battles | 1.65 | 0.60 |
| A war still going at the end | 77% | 65% |
| Plots that struck | 0.51 | 0.53 |
| Matters put to the player ("You choose") | 72.9 | 53.7 |
| Actions taken | 85.6 | 68.9 |
| Different actions taken | 19.1 | 16.7 |
| Churn (a faction back to Rebellious) | 10.6 | 8.5 |

The same comparison inside each player:

| Per game | the careful ruler, lively | dull | the patron, lively | dull | the iron hand, lively | dull |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Beats | 17.2 | 8.8 | 19.5 | 9.9 | 33.7 | 12.6 |
| A man climbs to rival or pretender | 4.34 | 2.48 | 4.22 | 2.60 | 10.62 | 3.02 |
| A seat lost and won back | 3.04 | 1.38 | 3.62 | 1.04 | 0.98 | 0.28 |
| A friend or kinsman turns plotter | 2.20 | 1.00 | 2.02 | 0.88 | 3.54 | 1.50 |
| A reversal | 5.04 | 2.36 | 7.24 | 3.74 | 1.98 | 0.52 |
| A named death | 1.30 | 0.86 | 1.30 | 0.92 | 15.08 | 5.74 |
| A warning that came true | 0.80 | 0.38 | 0.72 | 0.38 | 1.12 | 1.34 |
| A war begun and ended | 0.36 | 0.26 | 0.34 | 0.18 | 0.18 | 0.02 |
| An exile and a return | 0.14 | 0.12 | 0.08 | 0.16 | 0.16 | 0.18 |
| People in a beat | 5.7 | 3.1 | 5.2 | 3.1 | 16.8 | 7.1 |
| Longest quiet stretch | 4.5 | 6.4 | 3.9 | 6.5 | 4.1 | 5.2 |
| Seasons played | 29.5 | 26.3 | 29.9 | 27.5 | 28.6 | 16.4 |
| Killed before season 30 | 5 | 12 | 3 | 9 | 14 | 40 |

![Beats per season](beats-by-season.svg)

| Season | Lively: beats | games going | Dull: beats | games going |
| --- | ---: | ---: | ---: | ---: |
| 1 | 0.03 | 150 | 0.02 | 150 |
| 2 | 0.13 | 150 | 0.07 | 150 |
| 3 | 0.95 | 150 | 0.61 | 150 |
| 4 | 0.73 | 150 | 0.61 | 150 |
| 5 | 0.97 | 150 | 0.74 | 148 |
| 6 | 0.86 | 150 | 0.78 | 145 |
| 7 | 1.03 | 150 | 0.82 | 141 |
| 8 | 0.93 | 150 | 0.81 | 136 |
| 9 | 0.91 | 150 | 0.62 | 133 |
| 10 | 0.72 | 150 | 0.50 | 130 |
| 11 | 0.97 | 150 | 0.50 | 128 |
| 12 | 0.84 | 150 | 0.37 | 124 |
| 13 | 0.88 | 150 | 0.47 | 123 |
| 14 | 0.76 | 150 | 0.39 | 119 |
| 15 | 0.95 | 150 | 0.38 | 116 |
| 16 | 0.84 | 150 | 0.46 | 114 |
| 17 | 0.74 | 150 | 0.36 | 110 |
| 18 | 0.81 | 149 | 0.36 | 108 |
| 19 | 1.04 | 149 | 0.39 | 105 |
| 20 | 0.83 | 149 | 0.38 | 102 |
| 21 | 0.99 | 147 | 0.33 | 99 |
| 22 | 0.90 | 147 | 0.32 | 98 |
| 23 | 0.97 | 145 | 0.42 | 97 |
| 24 | 0.93 | 144 | 0.32 | 94 |
| 25 | 0.79 | 143 | 0.37 | 92 |
| 26 | 0.72 | 142 | 0.33 | 90 |
| 27 | 0.88 | 139 | 0.28 | 90 |
| 28 | 0.73 | 135 | 0.34 | 90 |
| 29 | 0.56 | 132 | 0.32 | 90 |
| 30 | 0.57 | 129 | 0.25 | 89 |

## The sentences a player sees most

Every line the player can see, cut into sentences, with names put as [someone], towns as [a town] and numbers as N. Across the 600 games a player sees 1669 sentences a game, of 4875 different ones. The 40 commonest are 39% of everything seen. "News" marks a sentence from an event or a warning; the rest are results, rolls and changes to the numbers.

|  | Sentence | Per game | the careful ruler | the patron | the iron hand | Games with it | News |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | "Silver N (now N)." | 134.3 | 150.1 | 141.3 | 111.5 | 100% |  |
| 2 | "You choose:" | 66.3 | 74.0 | 75.5 | 49.4 | 100% | news |
| 3 | "Success." | 53.1 | 57.6 | 57.5 | 44.3 | 100% |  |
| 4 | "Grain N months (now N)." | 51.0 | 55.9 | 57.2 | 39.9 | 100% |  |
| 5 | "[someone]'s opinion of you falls to N." | 29.5 | 32.3 | 28.1 | 28.0 | 100% |  |
| 6 | "Failure." | 27.0 | 28.1 | 28.8 | 24.0 | 100% |  |
| 7 | "[someone]'s opinion of you rises to N." | 22.0 | 25.3 | 25.9 | 14.7 | 100% |  |
| 8 | "[a town]'s grain N months (now N)." | 18.2 | 20.6 | 18.3 | 15.8 | 100% |  |
| 9 | "[someone]'s petition goes unanswered." | 13.6 | 16.3 | 8.0 | 16.5 | 100% | news |
| 10 | "The common citizens power N (now N, Active)." | 13.4 | 12.7 | 12.4 | 15.2 | 100% |  |
| 11 | "Whispers:" | 12.3 | 12.1 | 12.0 | 12.8 | 100% | news |
| 12 | "The rich families power N (now N, Active)." | 12.3 | 11.0 | 11.7 | 14.2 | 100% |  |
| 13 | "The ruler's family power N (now N, Active)." | 11.3 | 11.1 | 9.4 | 13.5 | 100% |  |
| 14 | "Settled." | 10.9 | 9.9 | 8.9 | 14.0 | 99% |  |
| 15 | "[someone] gathers a following." | 10.2 | 13.1 | 14.7 | 2.7 | 97% | news |
| 16 | "Carthage's anger rises to N of N." | 9.6 | 10.9 | 10.1 | 7.9 | 100% |  |
| 17 | "Watch a person: rolled N N your trait Suspicious = N, needs N." | 9.5 | 11.1 | 11.2 | 6.2 | 99% |  |
| 18 | "The mercenary guard power N (now N, Active)." | 9.2 | 7.7 | 7.1 | 12.9 | 100% |  |
| 19 | "[someone] died, aged N." | 8.8 | 8.8 | 9.5 | 8.1 | 100% | news |
| 20 | "Dug in." | 7.9 | 7.2 | 7.4 | 9.2 | 100% |  |
| 21 | "Petition for support: rolled N N their opinion of you N your trait Silver-tongued = N, needs N." | 7.8 | 10.4 | 13.1 | 0.0 | 66% |  |
| 22 | "[someone] keeps it." | 7.6 | 10.8 | 10.9 | 1.2 | 91% | news |
| 23 | "The rich families:" | 7.5 | 7.8 | 7.2 | 7.4 | 100% |  |
| 24 | "(N silver to Carthage's treasury.)" | 7.4 | 7.6 | 7.8 | 6.8 | 100% | news |
| 25 | "Carthage's ships trade along the coasts." | 7.4 | 7.6 | 7.8 | 6.8 | 100% | news |
| 26 | "Plant a rumor: rolled N N your trait Silver-tongued = N, needs N." | 6.9 | 8.9 | 11.8 | 0.0 | 65% |  |
| 27 | "Your watchers follow [someone]." | 6.9 | 8.0 | 8.0 | 4.5 | 98% | news |
| 28 | "Stories about you spread among the citizens." | 6.8 | 5.8 | 6.7 | 8.1 | 99% | news |
| 29 | "The citizens:" | 6.5 | 6.4 | 6.3 | 6.7 | 100% |  |
| 30 | "[someone] leaves without a word." | 6.3 | 8.2 | 3.4 | 7.4 | 96% | news |
| 31 | "[someone]'s army loses about N men (now about N men)." | 6.1 | 6.5 | 6.5 | 5.3 | 91% |  |
| 32 | "[someone] is held under guard." | 6.0 | 4.3 | 3.2 | 10.5 | 98% |  |
| 33 | "The mercenary guard power N (now N, Dominant)." | 5.8 | 5.8 | 5.2 | 6.3 | 100% |  |
| 34 | "Rebellious, they put their weight behind any plot against you." | 5.8 | 4.8 | 3.3 | 9.2 | 100% |  |
| 35 | "You N, [someone] N." | 5.7 | 6.6 | 6.1 | 4.3 | 98% | news |
| 36 | "Your guards take [someone]." | 5.5 | 3.9 | 2.7 | 10.1 | 98% | news |
| 37 | "The tribute of N Sicilian towns reaches Carthage." | 5.5 | 5.2 | 6.0 | 5.4 | 100% | news |
| 38 | "Your hold on the treasury:" | 5.4 | 6.7 | 5.4 | 4.2 | 100% |  |
| 39 | "The citizens sour to Rebellious." | 5.2 | 5.8 | 4.7 | 5.1 | 99% |  |
| 40 | "The citizens sour to Angry." | 5.2 | 6.8 | 5.6 | 3.1 | 100% |  |

### The news a player sees most

The same count, news only (events and warnings), the 20 commonest.

|  | Sentence | Per game | Games with it |
| ---: | --- | ---: | ---: |
| 1 | "You choose:" | 66.3 | 100% |
| 2 | "[someone]'s petition goes unanswered." | 13.6 | 100% |
| 3 | "Whispers:" | 12.3 | 100% |
| 4 | "[someone] gathers a following." | 10.2 | 97% |
| 5 | "[someone] died, aged N." | 8.8 | 100% |
| 6 | "[someone] keeps it." | 7.6 | 91% |
| 7 | "(N silver to Carthage's treasury.)" | 7.4 | 100% |
| 8 | "Carthage's ships trade along the coasts." | 7.4 | 100% |
| 9 | "Your watchers follow [someone]." | 6.9 | 98% |
| 10 | "Stories about you spread among the citizens." | 6.8 | 99% |
| 11 | "[someone] leaves without a word." | 6.3 | 96% |
| 12 | "You N, [someone] N." | 5.7 | 98% |
| 13 | "Your guards take [someone]." | 5.5 | 98% |
| 14 | "The tribute of N Sicilian towns reaches Carthage." | 5.5 | 100% |
| 15 | "(about N men hired.)" | 5.1 | 100% |
| 16 | "Carthage sends men with silver to hire soldiers abroad." | 5.1 | 100% |
| 17 | "Grain ships come in from abroad." | 5.1 | 95% |
| 18 | "The assembly votes on the generalship:" | 5.1 | 98% |
| 19 | "The assembly votes on the leadership of the assembly:" | 5.1 | 100% |
| 20 | "A favour of the treasury." | 4.8 | 95% |

## The ten games retold

The five games with the most beats and the five with the fewest, of all 600. Ties: for the most, the player's order then the seed; for the fewest, the longer game first (the same beats over more seasons is duller), then the player's order and the seed. Each has a sheet with its beats and the game's own chronicle. Replay one with the command shown; `npm run playtest -- --one second:<player>:<seed>` plays the same game but goes on past season 30.

|  | Player | Seed | Beats | Kinds | Ended | Longest quiet | Sheet | Replay |
| --- | --- | ---: | ---: | ---: | --- | --- | --- | --- |
| Most 1 | the iron hand | 169 | 42 | 7 | still ruling | 2 seasons | [sheet](sheets/iron-hand-169.md) | `node scripts/story-metrics.ts --one tyrant:169` |
| Most 2 | the iron hand | 150 | 37 | 7 | in exile at the end | 4 seasons | [sheet](sheets/iron-hand-150.md) | `node scripts/story-metrics.ts --one tyrant:150` |
| Most 3 | the iron hand | 155 | 37 | 7 | killed in season 25 | 4 seasons | [sheet](sheets/iron-hand-155.md) | `node scripts/story-metrics.ts --one tyrant:155` |
| Most 4 | the iron hand | 17 | 36 | 5 | still ruling | 3 seasons | [sheet](sheets/iron-hand-17.md) | `node scripts/story-metrics.ts --one tyrant:17` |
| Most 5 | the iron hand | 70 | 36 | 6 | still ruling | 5 seasons | [sheet](sheets/iron-hand-70.md) | `node scripts/story-metrics.ts --one tyrant:70` |
| Fewest 1 | the careful ruler | 189 | 4 | 3 | killed in season 4 | 2 seasons | [sheet](sheets/careful-189.md) | `node scripts/story-metrics.ts --one careful:189` |
| Fewest 2 | the iron hand | 189 | 4 | 3 | killed in season 4 | 2 seasons | [sheet](sheets/iron-hand-189.md) | `node scripts/story-metrics.ts --one tyrant:189` |
| Fewest 3 | the careful ruler | 157 | 5 | 4 | still ruling | 11 seasons | [sheet](sheets/careful-157.md) | `node scripts/story-metrics.ts --one careful:157` |
| Fewest 4 | the patron | 97 | 5 | 4 | killed in season 24 | 13 seasons | [sheet](sheets/patron-97.md) | `node scripts/story-metrics.ts --one patron:97` |
| Fewest 5 | the iron hand | 168 | 5 | 3 | killed in season 7 | 3 seasons | [sheet](sheets/iron-hand-168.md) | `node scripts/story-metrics.ts --one tyrant:168` |

For comparison, the ten games with the fewest beats among those that ran all 30 seasons: the careful ruler seed 157 (5), the careful ruler seed 74 (6), the patron seed 59 (6), the patron seed 128 (6), the careful ruler seed 184 (7), the patron seed 3 (7), the patron seed 195 (7), the iron hand seed 59 (7), the careful ruler seed 12 (8), the careful ruler seed 81 (8).
