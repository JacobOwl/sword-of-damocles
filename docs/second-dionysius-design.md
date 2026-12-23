# The younger Dionysius: a second ruler (one page)

Status: our build, on its own page, not in the live game. Jacob hasn't played it. Page: https://claude.ai/artifact/NonooYKwWwAQrgGk7gaSY8. Sources: `docs/research/second-dionysius.md`.

**The one question:** whose men are they?

## How it plays

The same screen, seasons, seats, orders, plots, siege and sword as the first act. One new rule: **every man starts out held by your father, and that hold gets 1 weaker each season.** A marriage, an oath or his son stops it for good. A favour stops it for one season. You have one order a season and six men, so you can't save them all.

- **You start at the top:** ships, silver, five towns and a full table. You don't conquer anything.
- **Dion** is the best man you have. A wedding can't hold him, because he's your sister's husband already. He gains might every second season, and at 9 he wants your chair: then he takes 6 to hold and his heart falls every season. The screen says how close he is. Seat him under the sword and he stops until 12. Drive him out, and he brings 3 more with him, besides half his might, when he lands.
- **Years go by twice.** The men you've tied do well in them (might +1). The others forget you (heart −1). You're told the season before.
- **The people** decide the landing. At 4 or below they join whoever lands. At 8 or above they stay home.
- **17 seasons in three blocks:** 367 to 366, 361, and 357 to 356 BC. The exiles land in season 14 and you hold for four.
- **You win** if you hold the citadel in the summer of 356 BC.

## The weak spot we were watching

Starting at the top and losing things may not be fun. So the season screen puts the bonds first and says what each will be next season, and every tie you make stays made. Whether that's enough is for a person to say.

## What the scripted players say (150 reigns each, counted again late on 2026-12-22)

| Player | First reign | Tyrant | Under the sword |
|---|---|---|---|
| Ties the right men, and watches | 33% (29% on the guided start) | 21% | 17% |
| The same, and seats Dion under the sword | 31% (28%) | 24% | 21% |
| The same, and drives Dion out | 25% (25%) | 17% | 14% |
| Swears a man every season | 17% (14%) | 11% | 9% |
| Watches, but never ties men first | 3% (4%) | 2% | 2% |
| A favour or the same routine every season, or does nothing | 0 to 1% | 0 to 1% | 0 to 1% |

Counted to look for broken results, not tuned to history. The knife ends far more reigns than the siege does.

## How it's joined

It fills the two empty slots that thread 74 made (`reign/core/acts.ts`, `reign/ui/acts.ts`). With nothing in the slots the first act plays as before: 126 scripted reigns gave the same final state, byte for byte, before and after the change. Its own save (`adamant-second-1`). `install()` in `reign/second/heir.ts` swaps the cast and stories in and can't be undone in the same process, so it needs its own page.

## What a newcomer found (2026-12-22, one game on the first level, won)

Report: project files, `playtests/2026-12-22-dionysius-ii/report.md`. The bonds were clear at once and starting at the top was fun. Dion was solved by the first click, the special rule faded after season 8, and the end was too easy. Dion's turn, the two jumps and the harder siege answer those three. The wrong texts in shared scenes are being fixed on main (thread 66). Not tested since: any of the changes, Dion driven out, the harder levels, a phone, losing.
