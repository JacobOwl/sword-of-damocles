# Polish pass: plots that break, whispers that mean something

6 December 2026. Jacob asked for a polish pass on the Second island test (Dionysius, autumn 405 BC): rerun the bots, fix anything broken, find why most games tell no story, change only what the numbers point to, and show before and after.

## The answer

**Nothing was broken.** The playtest bot played 12,600 games and the sweep another 12,200 on main: no crash, no broken state, every game replays.

**Why most games tell no story: plots never finish.** In the first ten seasons, half of all games never had a plot rise past Whispers. A plot sat about five points below your defence for the whole game, sent a warning every season, and never struck. So the warnings were noise and almost never came true, and the long middle of a game was quiet.

**Two new rules, both on in the Second island test.** A plot that stops growing now breaks, one way or another, and a whisper now comes only when a plot did something new. Warnings that come true went from 1 game in 3 to about 1 in 2 for the careful ruler and the patron, and long quiet stretches nearly halved for the careful ruler.

**The price: rulers die more often.** Over 30 seasons the careful ruler is killed in about 14% of games, up from about 6% (1,000 games each). I tried three gentler settings and none of them brought that down. This is the one thing to decide before merging (see "The choice for Jacob" below).

**Season 10 is still too early for most stories.** The share of games with both a man with a story and something that closed by season 10 barely moved for the careful ruler (10% to 12%) and the patron (13%). It rose for the iron hand (32% to 45%). The bigger fixes for that (Carthage before season 10, new people later in the game) are in `docs/later.md` and were left alone here.

## Before and after

The same 600 games as the story metrics of 27 November: seeds 1 to 200 for each of the playtest bot's three players, 30 seasons each. Before is [2026-11-27-story-metrics/results.md](../2026-11-27-story-metrics/results.md) (main gives the same numbers today); after is [results.md](results.md), with every game in [games.md](games.md).

| | Careful ruler | Patron | Iron hand |
| --- | --- | --- | --- |
| Games with a warning that came true | 33% → 47% | 36% → 47% | 74% → 84% |
| Games with a quiet stretch of 8 seasons or more | 25% → 14% | 16% → 12% | 14% → 16% |
| By season 10, games with something begun and closed | 51% → 51% | 41% → 54% | 37% → 50% |
| By season 10, games with three kinds of beat or more | 45% → 50% | 62% → 68% | 75% → 83% |
| By season 10, a man with a story and something closed | 10% → 12% | 13% → 13% | 32% → 45% |
| A friend or kinsman turns plotter (games) | 78% → 85% | 81% → 83% | 91% → 95% |
| Lines you read per game | 1,272 → 1,212 | 1,263 → 1,181 | 1,079 → 1,000 |
| **Killed before season 30** | **10% → 15%** | **4% → 10%** | **36% → 42%** |

A larger run of 1,000 games per player tells the same story: killed 6% → 14% (careful), 6% → 9% (patron), 39% → 45% (iron hand); warnings come true in 36% → 47% of the careful ruler's games.

How the new rule plays out, from 100 games each (30 seasons):

| Per 100 games | Careful ruler | Patron |
| --- | --- | --- |
| Plots that give up and fade | 264 | 286 |
| Leaders who are done waiting and are Named at once | 106 | 196 |
| A plotter who comes to you in secret and names them all | 5 | 29 |
| Plots that strike (before → after) | 24 → 28 | 15 → 31 |

The patron, who is liked, gets betrayals about six times as often as the careful ruler. Most leaders who go desperate never get to strike. I think the bots arrest them once they are Named, but I did not count it.

![Beats by kind, after](beats-by-kind.svg)

![Beats by season, after](beats-by-season.svg)

## What changed

### Stalled plots break (switch `plotsBreak`)

A plot that has not risen a stage for three seasons (five under a patient leader) stops waiting. Each season after that it breaks on a hidden die of 4 or more. When it breaks, one of three things happens:

1. **Betrayal.** A plotter with a reason to waver (he likes you, he is your kin, he is bound to you, or he is loyal, dutiful or cautious) comes to you in secret and names everyone, on a die of 3 or more. The plot is gone and the men behind it are exposed.
2. **Desperation.** A bold leader (or one with three plotters, a rival of rank 2 or more, or a Survivor) is Named at once and strikes at the end of the next season with whatever strength he has. If that blow fails or only wounds you, the guard takes him alive. Only a leader who is free in the city can do this: one who has fled or been taken waits like any other plot.
3. **Fade.** Anyone else gives the plot up, for now, and keeps his grudge. You read "The whispers have stopped".

The Dangers screen says when a plot has stalled and what may come of it. Knobs in `data/switches.json`: stall 3, patient 2, breaks 4, betray 3. Code: `src/core/stalled.ts`, with hooks in `src/core/season.ts`.

### Fewer, truer whispers (switch `truerWhispers`, needs Warnings are clues)

A plot below Named sends a warning only in a season when it did something new (a man joined, a man said no, a faction paid in) or rose a stage. Named plots warn every season, as before. The plot's card under Dangers still shows it every season.

### Wording fixed (all games, no rule changes)

- "His master" for a slave whose owner is a woman: the slave story now says "The house has guests" and "Send him back to Aristomache".
- "He" and "his" for women: envoys, blackmail and buying back a secret, demands, a new rival, and quarrels in the assembly.
- A capital letter in the middle of a sentence ("You learn that The brother of Demarchus").
- "You let the matter lie:" no longer lowers the names inside the choice.
- Carthage's trade, the commonest line in the game, is shown the first time, when the take changes, and every fourth season after, not every season. Every trade stays in the full log.

These only change words. The First island test and the standard package play the same games as before, move for move (checked state by state for every pinned seed). Their pinned digests were re-pinned with a note.

## The choice for Jacob

Plots that matter kill more rulers. The extra deaths come from ordinary plots that reach full strength, not from the desperate strikes. My best guess, not proven, is churn: when a plot fades its men are free to join a new one, and some new plots grow stronger than the old. I tried a longer stall (5 seasons), a rarer break (5 or more), and desperation for bold leaders only. At 400 games each, deaths stayed within noise of each other (careful ruler 12% to 13%, against 7% with neither rule), and none kept the story gains with fewer deaths.

Three ways to go:

1. **Keep both rules on (as in this PR).** More plots strike and warnings mean something; the careful ruler dies about one game in seven.
2. **Keep only the truer whispers.** Fewer lines that say nothing; deaths as before; warnings come true no more often.
3. **Keep both and tame deaths later.** A cooling-off after a plot fades, so its men cannot join a new plot at once, is the likeliest fix. It is parked in `docs/later.md` and untested.

## What I chose not to change, and why

- **The look of the screens.** This session had no browser, so I could not see a screen I changed. CSS changes I cannot look at would be guesses. I published a private build preview instead, for you to click through.
- **Carthage before season 10, and new people later in the game.** These are the bigger story fixes from the 27 November report. Both change the shape of the scenario, not a rule, and need your say first.
- **The death rate.** Taming it means a new rule (the cooling-off above). That is a design choice, not a fix, so it waits for you.
- **The playtest bot's players.** They arrest Named leaders and that shapes these numbers. Changing them would change every earlier report's numbers.
- **The First island test and the other presets.** The new rules are on only in the Second island test. Old saves and presets play as before.
