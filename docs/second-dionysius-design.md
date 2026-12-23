# The younger Dionysius: a second ruler (one page)

Status: our build, on its own page, not in the live game. Jacob hasn't played it. Page: https://claude.ai/artifact/NonooYKwWwAQrgGk7gaSY8. Sources: `docs/research/second-dionysius.md`.

**The one question:** whose men are they?

## How it plays

The same screen, seasons, seats, orders, plots, siege and sword as the first act. One new rule: **every man starts out held by your father, and that hold gets 1 weaker each season.** A marriage, an oath or his son stops it for good. A favour stops it for one season. You have one order a season and six men, so you can't save them all.

- **You start at the top:** ships, silver, five towns and a full table. You don't conquer anything.
- **Dion** is the best man you have and gains might every second season. From might 9 your guards begin to look to him. Keep him, and somebody weaker leads the exiles. Drive him out, and he brings 6 more with him when he lands.
- **The people** decide the landing. At 5 or below they join whoever lands. At 8 or above they stay home.
- **17 seasons in three blocks:** 367 to 366, 361, and 357 to 356 BC. The exiles land in season 14 and you hold for four.
- **You win** if you hold the citadel in the summer of 356 BC.

## The weak spot we were watching

Starting at the top and losing things may not be fun. So the season screen puts the bonds first and says what each will be next season, and every tie you make stays made. Whether that's enough is for a person to say.

## What the scripted players say (150 reigns each, counted again late on 2026-12-22)

| Player | First reign | Tyrant | Under the sword |
|---|---|---|---|
| Ties the right men, and watches | 37% | 27% | 24% |
| Swears a man every season | 18% | 15% | 12% |
| Watches, but never ties men first | 6% | 3% | 3% |
| A favour every season | 1% | 1% | 2% |
| Same routine every season, or does nothing | 0% | 0% | 0% |

These are with the first act's newer dangers in, up to PR 189: men who ask, then demand, then act; a siege that strikes the weakest place first; soldiers you can move; and signs from the gods. The version of 2026-12-22 without them gave the first row 69%, 41% and 35%. The guided start hasn't been counted since. Nobody asks for anything when years would pass before he came back for his answer.

Counted to look for broken results, not tuned to history. The knife ends far more reigns than the siege does.

## How it's joined

It fills the two empty slots that thread 74 made (`reign/core/acts.ts`, `reign/ui/acts.ts`). With nothing in the slots the first act plays as before: 126 scripted reigns gave the same final state, byte for byte, before and after the change. Its own save (`adamant-second-1`). `install()` in `reign/second/heir.ts` swaps the cast and stories in and can't be undone in the same process, so it needs its own page.
