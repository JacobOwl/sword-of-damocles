# Battles in the new game (thread 72)

A battle is one scene with at most three choices: the ground, then one man, then who gets the credit or the blame. It is won with bonds as much as with soldiers.

## How it works
- **When.** A march is fought out when your total is between 3 short and 1 over. Better than that is an easy win in one line; worse is a plain defeat. An attack on the camp is always fought. In the siege, the closest of the season's assaults is fought if it is within 4 below and 1 above. The landing is fought off Catana if you choose to go out.
- **The line** runs from -6 to +6. At the middle or past it, you win. It starts from the numbers (one worse against a town, which has walls).
- **The push.** After your first order the enemy pushes back by 4. War 4 or more in command: one less. War 1 or less: one more. His heart and what holds him (his real hold, not his face): against you, two more; unsure, one more; devoted, one less. If his heart showed, you now know it.
- **The man.** What happens next comes from the men who are there: a bitter man or a plotter stands still, a brave one runs ahead, a strong one is cut off, a greedy one finds the baggage, a devoted one holds the road alone. A debt, oath, marriage or son can bring him back. With nothing on him, that choice is shown and barred.
- **The end.** Whose victory, or whose fault. A credited general grows and grows fond; a robbed one doesn't forget. A defeat can be announced as a victory.
- **Odds** are always in sixths, and the roll is shown. If dread hides his heart, the odds are a range and the screen says nobody will tell you.

## Where it is
- Rules `reign/core/battle.ts`, words and situations `reign/data/battles.json`, passages `docs/research/battles.md`.
- Screen `reign/ui/battle.ts` (layout), `field.ts` (the two armies), `battle.css`. Backdrops `ui/look/art/battle/`.
- Tests `tests/reign-battles.test.ts`. Counts: `node scripts/battle-sim.ts 200 v` and `node scripts/battle-odds.ts 300`.

## Counts, 2026-12-21
The same battle, one short of enough men, good choices (won):

| Commander | hates you | unsure | loyal | devoted |
|---|---|---|---|---|
| War 1 | 0% | 35% | 43% | 75% |
| War 3 | 8% | 57% | 65% | 69% |
| War 5 | 68% | 79% | 79% | 98% |

The attentive player fights about 3 battles a reign and wins about three in four. Before the change he won 99% of town battles.

## Still weak
- The landing and the camp have four openings each, drawn at random, so two reigns in a row can still meet the same one about a quarter of the time.
- The bots march only when their numbers are even or better, so long odds are tested by `battle-odds.ts` alone.
