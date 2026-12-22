# The men's own stories

Content `reign/data/arcs.json`, rules `reign/arcs/arcs.ts`, test `tests/reign-arcs.test.ts`. 18 stories, 93 endings.

**How it works.** Each season the module reads each man's log and notes what happened to him (took a town, son taken, scarred, lied to, friend killed). A story starts only from those memories and the state of the game. It keeps the same men through every chapter. It takes the audience's place that season, so a run isn't longer. Between stories, quiet changes happen on their own: earned traits, grudges with a reason, lines about what he remembers.

**In `engine.ts`:** `arcScene(s) ?? audience(s)` in openSeason; `arcChoose` in choose; `arcsEnd` after hearts; `arcFxText` and `arcApply` as the last case of fxText and apply; `arcBark` at the end of barks; `fall` and `leavePlot` exported; status `gone` (left Sicily, not with Himilcon); starting traits are rolled from `BORN`, so earned ones never appear at the start.

**For the page (not wired):** `storyOf(s, id)` gives up to three lines for the man's panel, `grudgesOf(s, id)` gives "Hates Leptines, since Gela.", `epilogue(s, id)` gives one sentence for the end screen or null. A story scene carries `arc`, the story's name. A man with status `gone` needs his own fate line if there's no epilogue.

**Overlaps to retire in the audience packs:** `friendforbail` (now "The two friends", with your own men), `writesyou` (Philistus), `theodorusspeech` (Theodorus).

**Where the ideas come from.** Wildermyth (scars, traits and history that pick the next event), Shadow of Mordor's Nemesis system (men who remember what happened between you), King of Dragon Pass (choices that come back later). These are from general knowledge of the games; the design interviews weren't opened. Ancient sources are on each story in the data.

**Next:** crossing stories where two men's arcs collide (the `blames` mark is recorded but nothing uses it yet), stories for the other named men, and checking in the page. Scripted runs have reached 64 of the 93 endings.
