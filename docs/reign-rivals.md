# Men with plans (thread 76)

*Jacob, 2026-12-22: "you want like a Game of Thrones experience, but that requires other people playing the Game of Thrones".*

**In one line:** at most two men at a time want something, work at it over several seasons, and go another way when you block them.

**What one may want:** your chair; the ruin of another man at the table; or a gate left open for Carthage.

**What he can do.** Win a man by promising what that man wants. Ask you for the seat he needs. Pay a crowd. Feast the soldiers. Bring you a letter against his enemy, which may be forged. Sell the hours of the watch. Come to an understanding with the other schemer, and later sell him to you.

**How he thinks.** Each season he scores his moves by the state of the board and by his own character, and takes one of those close to the best. A road you've just blocked is closed to him for three seasons. He strikes when his men outweigh your guard, by the same sums you see. Other plots still start as before; the "calm for four seasons" one waits while somebody is after the chair.

**What keeps it fair.**
- He uses the seats, men and might he really has. Nothing is raised because you're doing well.
- He can do nothing while he's out of the city.
- Every move leaves a trace, and a trace clears whoever was away and whoever it was done to. The panel does the crossing out.
- He never strikes before he's been noticed twice.
- After he's finished, the table has a season or two to breathe.

**What you can do about him.** Send him away. Take his man back with an oath, a hostage or kindness. Refuse the seat. Have him followed. Say "I know what you're doing" (once a season; wrong costs you a heart). Then make him your second man, stop him, turn him into your ear, or take his seat.

**Afterwards** the last page has "What they were after": each man's plan, season by season, with the turns in bold.

```mermaid
flowchart LR
  want[His want and character] --> plan[His plan]
  board[Guard, seats, people, holds] --> plan
  plan -->|promises| men[Other men]
  men --> plot[The plot]
  plan -->|asks for a seat| you[Your choices]
  plan -->|letters| you
  you -->|jobs, binds, refusals| plan
  plan --> trace[Traces]
  trace --> you
  plan -->|the watch sold| siege[The siege]
```

## Where it comes from
| Idea | From (as reported by the research thread or from general knowledge) |
|---|---|
| Try the door, then the window, and let the player hear the change | F.E.A.R. |
| Take a good move, not always the best | AI War |
| Pace the trouble, never raise its strength | Left 4 Dead |
| Different men, different roads | the complaint about Civilization V's leaders |
| Crossing out suspects from who was where | Cluedo, Cryptid |

All the text is invention.

## Files and hooks
`reign/core/rivals.ts`, `reign/data/rivals.json`, `tests/reign-rivals.test.ts`, `scripts/rivals-sim.ts`. **To leave it out:** set `plans.on` to `false` in `rivals.ts`. Everything else then behaves as before.
Small hooks in `engine.ts` (`openSeason`, `rest`, `choose`, `confess`, `stepPlot`, `cause`), `ties.ts` (`drawnBy`), `main.ts` (panel block, one button, one tab).

## Not known yet
No person has played it. The bots can say that it isn't unfair or solved; they can't say that it's fun.
