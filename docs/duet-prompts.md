# Prompts for Duet jobs

Ready-to-paste prompts for jobs run in Duet (Jacob's other Claude tool) on this repo. Each job ends in a draft PR that a project thread reviews and merges.

- Round 1 (jobs 1 and 2, thread 40, 2026-11-26) and round 2 (jobs 3 to 5, thread 42, 2026-11-27) are done: see "Done" at the bottom.
- **Round 3 (thread 57, 2026-12-19)**: Jacob has spare Duet credit that runs out in about four days. Six new jobs (15 to 20), and eight unrun jobs from round 2 brought up to date. Job 7 (court and dynasty) is retired, because the city politics and cost of tyranny threads now cover it. Paths checked against `main` at commit 3e6c216.

## How these are built

- **Self-contained.** Each prompt carries its own rules, so it can be pasted alone, in a fresh Duet chat, in any order.
- **Out of the way of live builds.** Five threads are building right now: cost of tyranny (PR #136), city politics (PR #133), conquest and resettlement (PR #134), the new look (PR #135) and the story beats (PR #132). They work in `src/`, `ui/`, `data/`, `tests/`, `package.json`, existing scripts, and the shared notes (`docs/handoff.md`, `docs/decisions.md`, `docs/later.md`, `docs/scope.md`). Duet jobs read all of that but write only new files in their own folders: `docs/drafts/`, `docs/research/`, `docs/playtests/`, new scripts, and `godot/`. No job's topic overlaps those five threads.
- **No shared notes.** CLAUDE.md asks every session to rewrite the handoff and add to decisions. Duet jobs skip that, because five threads edit those files and the PRs would clash. Each job's report holds its notes, parked ideas and questions instead; the thread that merges it copies what matters.
- **Big.** Each says "do all of it, not a sample", and how to stop well if it runs out of room.
- **Honest about the web.** Jobs that need the internet say: give a link for every claim, mark anything from memory as unverified, and say so at the top if the web can't be reached.

## Paste order (round 3)

If Duet can run several chats at once, paste the first five together, then the next five, then the rest. If one at a time, go down the list. Nothing depends on anything else except where noted.

| Order | # | Job | Kind | Size |
|---|---|---|---|---|
| 1 | 15 | Break the game: a bug hunt over every switch | script and report | very large |
| 2 | 9 | Fresh eyes on Test 5, in the browser | playtest report | large |
| 3 | 16 | Would you retell it? Round two, on Test 5 | script and report | large |
| 4 | 17 | A library of game mechanics for councils | research | very large |
| 5 | 18 | Fill the source gaps | research and saved texts | large |
| 6 | 10 | Godot trial | code in its own folder | very large |
| 7 | 6 | Thirty matters from what's happening | design and draft data | large |
| 8 | 12 | The next decade, 395 to 385 BC | research | large |
| 9 | 20 | Coins of the island, with photos we may use | research and pictures | large |
| 10 | 19 | Syracuse the city, 405 to 385 BC | research and a drawn plan | large |
| 11 | 14 | Faces for the new casts | art | medium |
| 12 | 11 | Less sameness: variants for the most repeated lines | writing and draft data | medium |
| 13 | 13 | A glossary for new players | research and draft data | medium |
| 14 | 8 | The rulebook, checked against the code | writing | large |

If credit is still left after all fourteen: rerun job 15 once the five live PRs have merged (new code, new bugs), or run job 9 again with a different kind of player.

## 15. Break the game: a bug hunt over every switch

```
Repo: JacobOwl/sword-of-damocles. Job: try hard to break the game, and report every way it breaks. Report only: fix nothing.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes, parked ideas and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script: five other builds are working there right now. Read them freely. New files only, in the folders named below. Plain words in anything Jacob reads. This is a big job: do all of it, not a sample. If you run out of room, push what you have and list what's left in the PR.

The game has 47 rule switches (data/switches.json) and four presets (data/presets.json). The 100-seed check only plays the default game and the presets one way. Nobody has tested switches in odd mixes, long games, or players who do strange things.

Read first: src/core/index.ts (the public calls), scripts/sim-check.ts (brokenState, the checks we have), scripts/playtest.ts (the bot players), scripts/story-metrics.ts (how a game is played to the end), docs/playtests/2026-11-27-test5-council/council-runs.md (the last bugs found).

New files only: scripts/bug-hunt.ts and docs/playtests/2026-12-19-bug-hunt/.

1. Write scripts/bug-hunt.ts. Import from src/core and the scripts above; change nothing in them. Seeded, so every game replays.
2. Play at least 20,000 games of up to 40 seasons: every preset; every switch on alone; every pair of switches that touch the same thing (war, the board, plots, Carthage, the sea); and random mixes. Players: the bot players, plus a random player that picks any legal action, plus a "weird" player that does the same thing every season, never acts, or always picks the last choice.
3. Check after every season: brokenState, plus your own list. At least: silver, grain or men below zero; a dead or exiled man who acts, holds a seat, plots, votes or speaks in a scene; two holders for one seat; an army in two places or with no commander; a town with no side; a scene or debate that never closes; a log entry with no reason; any player-facing line containing undefined, NaN, [object, a code id or a raw number where a word belongs; replaying the log gives a different state; a season that takes 20 times longer than usual.
4. For each distinct failure: shrink it to the fewest switches and the earliest season that still fail, and give the one command that shows it.
5. Report in docs/playtests/2026-12-19-bug-hunt/report.md: a table (what breaks, how often, smallest switch set, the command, your best guess at the cause with file and line, read only, and how bad it is for a player). Then the games that ran longest without breaking, and which switches never break anything.

Run npm test and npm run sim -- --seeds 100 at the start and at the end and give both results. Name the commit you tested at the top of the report.
```

## 9. Fresh eyes on Test 5, in the browser

```
Repo: JacobOwl/sword-of-damocles. Job: play Test 5 three times in the browser as a new player and report what it is like. Report only: fix nothing.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes, parked ideas and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script: five other builds are working there right now. New files only, in the folder named below. Plain words. This is a big job: play all three games to the end. If you run out of room, push what you have and list what's left in the PR.

Test 5 ("the deeper war", preset test5) has battle scenes, town contingents, Carthage coming back, a small navy, friends across the sea and a Libya what-if. A bot council played it, but nobody has played it by reading the screen. Jacob plays it soon, so this is the last look before he does.

Read first: docs/playtests/2026-11-26-ai-first-impressions/findings.md (the last fresh-eyes test), docs/playtests/2026-11-26-jacob-test2/notes.md and docs/playtests/2026-11-27-jacob-test4/ (Jacob's own words: too much text, too easy, missed a battle that showed only as a summary line), docs/handoff.md (what Test 5 changed).

Run the game (npm run dev, or build and serve) and drive it with Playwright in headless Chromium. Play Test 5 three times to its end (20 seasons, or until you fall), choosing by reading the screen like a person would, not by reading the code:
1. a careful ruler who keeps the peace;
2. a war-lover who fights every battle, sails every fleet and crosses to Libya if he can;
3. someone who clicks whatever looks interesting.

Each game: a screenshot every 4 seasons and at every battle or sea-battle scene, at 1440 px and at 390 px wide; a short diary entry per season (what you noticed, what you did, why, what confused you); the moment you first felt in danger; how it ended and whether you saw it coming.

Report in docs/playtests/2026-12-19-fresh-eyes-test5/:
- Each game retold in under 200 words. Would you retell it?
- The war in particular: did every battle reach you as a scene? Did the ground, the reserve call and the contingents matter? Was the navy clear? Did Carthage feel like an enemy with a will?
- Three lenses: UI designer and artist, game designer, new player. Every suggestion marked cheap or costly, top five starred.
- Which findings from the first fresh-eyes test are fixed and which remain.
- Words on screen and buttons per season, season 1 against season 20.
Name the commit you played at the top.
```

## 16. Would you retell it? Round two, on Test 5

```
Repo: JacobOwl/sword-of-damocles. Job: measure whether Test 5's new war features made games more worth retelling, switch by switch. Report only: fix nothing.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes, parked ideas and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script: five other builds are working there right now. New files only, in the folders named below. Plain words, no code ids in the report. This is a big job: do all of it, not a sample. If you run out of room, push what you have and list what's left in the PR.

CLAUDE.md's test for this phase: "do ten seasons produce a story you would retell?" Round one (scripts/story-metrics.ts, docs/playtests/2026-11-27-story-metrics/) measured the Second island test. Test 5 (preset test5) added eleven switches since. Did they add story, or only words?

New files only: scripts/story-metrics-2.ts (import from scripts/story-metrics.ts and scripts/playtest.ts; copy what you must, change nothing in them) and docs/playtests/2026-12-19-story-metrics-2/.

1. Keep round one's beats. Add war beats in plain words with the log line each reads: a battle turned by a reserve call or the ground; a contingent that broke or went home; a fleet lost or a blockade that bit; Carthage coming back after a defeat; a friend abroad who helped or let you down; a crossing to Libya.
2. Arms: the Second island test; Test 5; and Test 5 with each of its eleven switches turned off one at a time. 150 games per arm for each of the three players (careful, patron, iron hand), 20 seasons.
3. For each arm: beats per game, beats in the first ten seasons, longest quiet stretch, words a player reads per season, choices per season, how often the player dies and when, how often Carthage wins.
4. A table of the eleven switches: what each adds in beats and what it costs in words. Which earn their place and which only add reading.
5. Pick the 3 best and 3 dullest Test 5 games. Retell each in under 150 words, as a friend would over a drink, with its replay command.
6. Three SVG charts. Compare with round one plainly.

Ideas at the end, each marked cheap or costly, top five starred. Run npm test and npm run sim -- --seeds 100 and give the results. Every file must come out the same on a rerun.
```

## 17. A library of game mechanics for councils

```
Repo: JacobOwl/sword-of-damocles. Job: build a sourced library of mechanics from the games Jacob admires, so future design councils can cite them instead of inventing.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script. New files only, in the folder named below. Plain words. This is a big job: do every game. If you run out of room, push what you have and list what's left in the PR.

Web: if you can reach the web, use it and give a link for every claim (official rulebooks and reference guides first, then designer diaries and interviews, then wikis and forum threads). Say for each claim whether you opened the source or are going from memory, and mark the memory ones "unverified". Never invent a link: a reading list from another tool once had fake ones. If you can't reach the web, say so at the top and mark everything unverified.

Jacob's standing rule: design ideas come from other games and from real history, cited, not invented mechanics. Today each council researches games from scratch. Make the shelf they all draw from.

Read first: docs/game-research.md (don't repeat it; extend it), the council docs in docs/council/ (which games they already cite), docs/playtests/2026-11-26-lessons.md and Jacob's notes in docs/playtests/ (the problems the game has), CLAUDE.md's design tastes.

Games, at least these 20: Root, Oath, Arcs, Republic of Rome, John Company (second edition), Pax Pamir (second edition), Crusader Kings III, Crusader Kings II, Dwarf Fortress, Songs of Syx, Solium Infernum, King of Dragon Pass, Frostpunk, Darkest Dungeon, Slay the Spire, Imperator: Rome, Europa Universalis IV, Twilight Struggle, Suzerain, Spirit Island. Add others that solve one of our problems well.

Deliver docs/research/games-library/:
1. One card per game: what it is in two lines; 6 to 12 mechanics, each with exactly how it works (rules level, with numbers where the rulebook gives them), what problem it solves, how it feels in play, what players complain about, and the link.
2. index.md: a table from problem to mechanic to game. Problems at least: too easy once mastered; too much text; choices with an obvious answer; enemies you don't remember; power that's handed to you with no downside; long quiet stretches; AI rivals with no will; war that resolves off-screen; repetition; losing that feels random.
3. For each problem, the three mechanics you'd show Jacob first, and why. Suggestions only; the call is his.
```

## 18. Fill the source gaps

```
Repo: JacobOwl/sword-of-damocles. Job: find every passage our research says is missing, and fetch the ones that can be fetched.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json, any existing script, or any existing research card. New files only, in the folders named below. JacobOwl/phoenician-punic-world is read-only: search it, never edit it. Quote what you opened with the passage number; never invent a link. This is a big job: do every gap. If you run out of room, push what you have and list what's left in the PR.

Web: if you can reach the web, use it. Public-domain translations are often online: LacusCurtius (Bill Thayer's site, many older Loebs), Perseus, Wikisource, the Internet Archive, ToposText. If you can't reach the web, say so at the top and do steps 1, 2 and 5 only.

1. Collect the gaps. Search docs/, data/ and assets/library/catalog.json in this repo for lines like "not in the saved texts", "paste wanted", "To fetch", "not opened", "unverified", "general knowledge". About 40 lines in docs alone. Also check the open PRs' branches (claude/project-thread-ccfdg7, -us1npq, -5j2u2p, -m6psk6, -91py7q) for new ones.
2. For each gap, check whether JacobOwl/phoenician-punic-world's sources/ already has it (it often does; it has Diodorus, Plutarch, Polyaenus, Plato's letters and more). If so, give the file and the quote.
3. If not, find a copy online. Give the edition, translator, year and licence. Only save public-domain or openly licensed text.
4. Save each passage you can (the chapter plus a little either side, never a whole book) to docs/research/saved-texts/<author>-<work>-<passage>.<translator>.txt, with a header: link, edition, translator, year, licence, date fetched.
5. docs/research/source-gaps.md: one row per gap: which card or file asked, what it needed, where it is now (already saved in the other repo, saved here, online but not free, not found), the quote that settles it, and the exact line a later thread should add to that card. Do not edit the cards yourself.
6. A short list for Jacob of what still needs pasting by hand, each with its link and why it matters to the game.
```

## 10. Godot trial

```
Repo: JacobOwl/sword-of-damocles. Job: a trial port to Godot 4, to learn what moving the game there would cost. Jacob's long-term platform is Godot; the rules engine was kept free of UI for this.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Work only in a new godot/ folder and a new docs/godot-trial.md: don't edit src/, ui/, data/, tests/, package.json or any existing script, because five other builds are working there right now. Plain words in the report. This is a big job. If you run out of room, push what works and list what's left in the PR.

Read first: docs/architecture.md (the Godot port path), src/core/index.ts (the engine's public calls), ui/views/island.ts and ui/views/season.ts, data/places.json, ui/art/ (portraits), docs/art-direction.md. Also the new look being built on branch claude/project-thread-m6psk6 (PR #135): docs/look/2026-12-18-look-better.md, the relief map ui/art/relief.json, and the mosaic shader mockup docs/look/2026-12-18-mockups/mosaic.html.

1. godot/tools/export-states.ts: runs the engine through its public calls only (import from src/core, change nothing there) and writes the game state after seasons 1, 10 and 20 of three seeds of Test 5 (preset test5) to godot/sample-states/.
2. A Godot 4 project in godot/ that loads those files and shows: the island map with towns, roads, armies, fleets and sides, on the relief map; one season screen (ledger, seats, dangers); a person card with a portrait from ui/art/. Same parchment museum look.
3. Port the mosaic shader mockup to a Godot shader and show it on one picture.
4. If you can download Godot 4 headless, import the project, run it and save screenshots. If not, say so plainly.
5. docs/godot-trial.md: what ported easily and what didn't; three ways to run the rules in Godot (rewrite in GDScript, rewrite in C#, run the TypeScript in a JS runtime inside Godot), each with cost, risk, and how one seeded random stream and exact replays survive; an honest estimate of the whole port in work sessions; your recommendation, which is Jacob's call.
```

## 6. Thirty matters from what's happening

```
Repo: JacobOwl/sword-of-damocles. Job: write 30 matters (events) that grow out of the game's state.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script: five other builds are working there right now. New files only, in docs/drafts/. History: search the saved texts in JacobOwl/phoenician-punic-world (read-only, never edit it); never read whole books; quote what you opened with the passage number; label everything kind: history or kind: invention; never invent a link. Plain words, no code ids in player text. This is a big job: do all 30. If you run out of room, push what you have and list what's left in the PR.

Jacob hates CK3-style pop-ups with an obvious answer. He wants matters that come from what is really happening (a rival rising in the assembly, a seat changing hands) and people taking their own initiative, like a game master.

Stay off these topics, which other threads are designing now: marriage, heirs, wives and the ruler's household; the ruler's health, strain and scars; patrons and debts; suspicion and the inner circle (city politics, PR #133, and cost of tyranny, PR #136); war, battles, sieges and taken towns (conquest, PR #134). Skim those PRs' council docs on their branches (claude/project-thread-us1npq, -91py7q, -5j2u2p) so you don't repeat them.

Spread the 30 over: seats and the board, money and the mint, grain and prices, gods, oracles and festivals, the mercenary guard, exiles and returners, the rich families, the assembly, old grudges, the sea and trade, foreigners in the city, building works. At least 10 from sourced stories.

Read first: docs/playtests/2026-11-26-jacob-test2/notes.md, docs/council/2026-11-26-offices-rivals-events.md, docs/drafts/petitions-draft.md, data/events.json, data/board.json and data/island-events.json (the formats), src/core/types.ts (what state exists; read only), docs/research/events-405-395.md, docs/research/customs.md.

For each: what triggers it (plain words, plus the state it reads); who brings it and why; 2 to 4 choices, each costing something real; what each choice changes; which later matter it can lead to (chains of 2 or 3); why the answer isn't obvious; history or invention with the passage.

Then test yourself: list any matter where one choice is plainly best, and rewrite it. Deliver docs/drafts/matters-from-state.md and docs/drafts/matters-from-state.json in events.json's shape, with a closing table: trigger, how often you expect it, chains.
```

## 12. The next decade, 395 to 385 BC

```
Repo: JacobOwl/sword-of-damocles. Job: a sourced year-by-year events card for the decade after the current game, for the Long Game phase.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script. New files only. History: search the saved texts in JacobOwl/phoenician-punic-world (read-only, never edit it); never read whole books; quote what you opened with the passage number; ranges for dates and numbers; label everything kind: history or kind: invention; never state a guess as fact or invent a link; list texts you couldn't open under "To fetch" with the link. This is a big job: do the whole decade. If you run out of room, push what you have and list what's left in the PR.

Read first: docs/research/later-beats-397-354.md on branch claude/project-thread-ccfdg7 (PR #132, open). It picks out story arcs (Leptines, the night in the snow, the poet at Olympia, two families). Don't redo those arcs; this job is the full grid underneath them, year by year. Also docs/research/events-405-395.md (the layout to copy), docs/research/island-405-395.md, docs/research/carthage-chronicle.md, docs/research/carthage-government.md, docs/drafts/rising-cast.md, docs/drafts/campaign-briefs.md, docs/full-game.md.

Try Diodorus 14.78 to 14.117 and 15.1 to 15.17, Plutarch's Dion, Polyaenus 5.2, Justin 20, Aristotle Politics 5.

Deliver docs/research/events-395-385.md:
1. A year-by-year timeline: Sicily, Italy, Carthage, and Greece where it touches Syracuse.
2. 25 to 40 events in events-405-395.md's layout: the situation, what Dionysius (or Carthage, or a rival) did, the passage, and a possible game shape (invention).
3. The cast in these years: who dies, who rises, who falls out, who marries whom.
4. Carthage in these years: Magon's war, the peace, the Libyan revolt, as far as the texts go.
5. Disagreements side by side. Gaps said plainly.
```

## 20. Coins of the island, with photos we may use

```
Repo: JacobOwl/sword-of-damocles. Job: find out which coins the island's cities struck about 410 to 380 BC, and gather real coin photographs we are allowed to use. Research and pictures only: nothing goes into the game.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json, assets/ or any existing script. New files only, in the folders named below. JacobOwl/phoenician-punic-world is read-only: search it, never edit it. Quote what you opened; give ranges for dates; never state a guess as fact or invent a link. This is a big job: do every city. If you run out of room, push what you have and list what's left in the PR.

Web: if you can reach the web, use it and give a link for every claim and picture. If you can't, say so at the top and do steps 1 and 4 only.

CLAUDE.md: "real coin photos preferred over drawn faces", and pictures of city coins marked "general knowledge, unverified" stay out of the game until checked against a saved source. Coin art is cut from this phase, so this prepares it for later.

Read first: docs/art-direction.md, assets/library/README.md and catalog.json (search "coin" and "general knowledge"), and in the other repo sources/coinage/, scripts/lib/plates.json and how its coin plates credit their photos.

1. For Syracuse, Leontini, Catana, Naxos, Messana, Gela, Acragas, Himera, Selinus, Motya, Panormus, Rhegium and Carthage's Sicilian issues: what was struck in these years (metal, types, legends, the signed decadrachms, the Punic issues), with dates as ranges and disagreements side by side.
2. For each, up to three photographs under a licence we may use (public domain, CC0, CC BY, CC BY-SA), from Wikimedia Commons, museum open-access collections or similar. Give the link, the licence, the photographer or museum, and the catalogue number. Skip non-commercial licences, but list them as "seen, not usable".
3. Save the usable ones to docs/drafts/coins/ at a modest size, with credits.json (file, coin, city, date range, licence, credit, link).
4. Check each "general knowledge, unverified" coin in the art library against what you found: which can now be cleared, and with which source.
5. docs/research/coins-405-380.md, plus a contact sheet image of every saved coin.
```

## 19. Syracuse the city, 405 to 385 BC

```
Repo: JacobOwl/sword-of-damocles. Job: a sourced card on the city of Syracuse itself, and a drawn plan of it. Research and a picture for later: nothing goes into the game.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes and questions in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json, assets/ or any existing script. New files only, in the folders named below. History: search the saved texts in JacobOwl/phoenician-punic-world (read-only, never edit it); never read whole books; quote what you opened with the passage number; ranges for dates and numbers; label everything kind: history or kind: invention; never state a guess as fact or invent a link; list texts you couldn't open under "To fetch". This is a big job: do all of it. If you run out of room, push what you have and list what's left in the PR.

The city map of Syracuse's districts is cut from this phase, but many matters already happen in named places (the citadel on Ortygia, the quarries, the harbours, the assembly). Later phases need the real city.

Read first: docs/research/great-works.md, docs/research/dionysius-405-403.md, docs/research/navy-397-396.md, data/places.json and data/works.json (read only), docs/art-direction.md. In the other repo: sources/sicily-places/, sources/sicily-tyrants/, sources/diodorus/, sources/plutarch/dion.perrin.txt, sources/archaeology/, sources/osm/ and sources/natural-earth/ (coastline and height data).

1. docs/research/syracuse-city.md: the parts of the city (Ortygia, Achradina, Tyche, Neapolis, Epipolae), the walls and when each was built (the Epipolae wall, Diodorus 14.18; Euryalus and its disputed date), the citadel and its gate to the island, the two harbours and the shipsheds (14.42), the quarries, the temples and the agora, water and grain stores, where the guard lived, where the rich lived. Archaeology beside the texts, disagreements side by side.
2. A plan drawn by a new script, scripts/draw-syracuse-plan.mjs, from real coastline and height data: docs/drafts/syracuse-plan/plan.svg, in the parchment museum look, every label marked history or invention, with a second version showing the city in 405 against 385.
3. A list of every matter, place or event already in data/ that happens somewhere in the city, and where on the plan it would sit.
4. Ideas for how a later phase could use the city, each marked cheap or costly. Ideas only.
```

## 14. Faces for the new casts

```
Repo: JacobOwl/sword-of-damocles. Job: draft mosaic portraits for the people in the new cast sheets. Art only.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json, assets/, tools/ or any existing script: five other builds are working there right now, one of them on the game's look. New files only, in docs/drafts/portraits-2/. Looks are invention; cite any source you used for dress or coins from JacobOwl/phoenician-punic-world (read-only). Do all of it. If you run out of room, push what you have and list what's left in the PR.

The Carthage cast (docs/drafts/carthage-cast.md and .json) and the town casts (docs/drafts/town-casts.md and .json) are merged but have no faces.

Read first: docs/art-direction.md, ui/art/portrait-looks.json, tools/mosaic-editor.html, and the last portrait job in docs/drafts/portraits/ (notes.md, looks-new.json), including how it drew the pictures without a browser.

1. A look for every named person in both sheets who has none yet: same tile settings and coin form, faction colours from the editor.
2. Lessons from the last job: Carthage's faces came out alike and the darkest skin was hard to read at small size. Make each face tell apart at 64 px (hair, beard, headwear, age, colour), and check them side by side at that size.
3. If the editor lacks something the sources show (earrings, Punic headwear, an unbelted robe), propose the editor change in notes; don't make it.

Deliver docs/drafts/portraits-2/looks-new.json (opens in the editor), a 192 px WebP per face, one contact sheet at full size and one at 64 px, and notes.md: one line per person (name, real or invented, faction, why this look, source if any).
```

## 11. Less sameness: variants for the most repeated lines

```
Repo: JacobOwl/sword-of-damocles. Job: draft fresh wordings for the lines players see too often.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script: five other builds are working there right now. New files only, in docs/drafts/. No code ids or bare numbers in any line a player reads. This is a big job: do all of it. If you run out of room, push what you have and list what's left in the PR.

Jacob's tests: "too much text, glazed over" and "same actions over and over".

Read first: data/wordings.json, data/flavor.json, src/core/vary.ts (how lines vary now; read only), src/core/chronicle.ts, docs/playtests/2026-11-27-story-metrics/results.md (the 40 most repeated sentences, counted over 600 games), docs/playtests/2026-11-25-aar/. Run npm run sim with the test5 preset and count repeats there too, names stripped, since Test 5 added battle and sea lines.

1. For the 60 most repeated lines: 4 variants each, same meaning, same slots for names. Mostly plain, a few in a Diodorus-like voice. Shorter than the original where you can.
2. The 20 hardest lines to read (long, numbers, nested clauses): one shorter rewrite each.
3. Lines that say the same thing twice in one season: list them.

Deliver docs/drafts/wordings-variants.json in wordings.json's shape, and docs/drafts/wordings-variants.md with a before-and-after table and how often each line shows per game.
```

## 13. A glossary for new players

```
Repo: JacobOwl/sword-of-damocles. Job: a sourced glossary of the words a new player meets.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script. New files only, in docs/drafts/. History: search the saved texts in JacobOwl/phoenician-punic-world (read-only, never edit it); quote what you opened with the passage number; label everything kind: history or kind: invention; never invent a link. Plain words. Do all of it. If you run out of room, push what you have and list what's left in the PR.

1. Collect every term a player meets: run npm run sim (default and test5 presets) and read data/ and ui/ text for places, offices, groups, things and Greek or Punic words (for example Ortygia, Epipolae, the assembly, hoplite, trireme, squadron, contingent, suffete, the Elders, the Hundred, obol, talent, tyrant).
2. For each, 60 words or fewer: what it was, in plain words; what it does in the game, if different (marked invention); one quote with its passage where a text supports it.
3. Sort by where the player first meets it.
4. Flag terms the game uses differently from the sources, side by side.

Deliver docs/drafts/glossary.json (term, short text, game text, kind, source, quote) and docs/drafts/glossary.md. Aim for 80 to 120 terms.
```

## 8. The rulebook, checked against the code

```
Repo: JacobOwl/sword-of-damocles. Job: write the player's rulebook for Test 5, every rule checked against the code, and list where the game's words and its code disagree.

Rules: read CLAUDE.md first and follow it, except its end-of-session steps: don't edit docs/handoff.md, docs/decisions.md, docs/later.md or docs/scope.md, because other threads are editing them; put your notes in your own report instead. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/, package.json or any existing script: five other builds are working there right now. New files only, in docs/drafts/. Plain words, no code ids in the rulebook itself. This is a big job: do all of it. If you run out of room, push what you have and list what's left in the PR.

Write docs/drafts/rulebook.md from main as it stands; name the commit at the top, because the code is changing fast. Reader: a new player who skims. Jacob reads tables, lists and short sections, not walls of prose.

Cover: the season and its steps; actions; silver and grain; factions and moods; the seats and the ladder of standing; matters and petitions; plots, warnings and the sword; the guard; war, armies, battle scenes, the ground and contingents; the fleets and the sea; Carthage and its return; friends across the sea; the Libya crossing; exile and return; how a game ends. Each section: one short paragraph on the idea, then a table or list of the exact rules (costs, limits, what each choice does).

Check every rule in src/core/, data/ and data/presets.json (which switches Test 5 turns on). File references in an appendix only.

Also:
1. A one-page quick start and a "your first three seasons" guide.
2. Every place where the game's own words (ui/, data/wordings.json, data/actions.json) say something different from what the code does, with both versions quoted. This list matters most: put it first in the PR description.
3. Rules a player can't discover from the screen at all.

Under 12,000 words. Run npm test and npm run sim -- --seeds 100 to confirm nothing changed.
```

## Retired

### 7. Court and dynasty (retired 2026-12-19)

Retired in round 3: the city politics council (thread 53, PR #133: the circle, marriage houses, heirs by two wives) and the cost of tyranny council (thread 52, PR #136: the house pays) now cover what this job asked. Kept here as written.

```
Repo: JacobOwl/sword-of-damocles. Job: find out why Jacob never opens the Court and Families pages, research the real court, and design three ways forward.

Rules: read CLAUDE.md first and follow it. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/ or package.json: other builds are working there. History: search the saved texts in JacobOwl/phoenician-punic-world (read-only, never edit it); quote what you opened with the passage number; ranges for uncertain dates; label everything kind: history or kind: invention; never invent a link. Plain words. This is a big job: do all of it. If you run out of room, push what you have and list what's left.

Read first: ui/views/people.ts and ui/views/families.ts and what feeds them, docs/later.md (Court and Families items), docs/council/2026-11-27-second-test-rules.md, docs/research/cast-405-395.md, dinners.md, damocles.md, both of Jacob's test notes in docs/playtests/.

1. Review. Run the game in headless Chromium (Playwright), play 5 seasons of the Second island test, and screenshot Court and Families at 1440 and 390 px wide. Three lenses (UI designer and artist, game designer, new player), report only. Every suggestion marked cheap or costly, top five starred.
2. docs/research/court-and-household.md: Dionysius I's household from the sources. The two weddings on one day, Doris and Aristomache, the children and the heir, daughters married to brothers and friends, Dion's rise, the guards and the searches, the fear stories (Cicero Tusculan Disputations 5.57 to 5.63, Plutarch Dion 3 to 9, Diodorus 14.44).
3. docs/drafts/court-and-dynasty.md, three designs, a page each: (a) fold the court into the board, kin as seat holders and heirs; (b) a small succession and household track, CK3's idea with few people; (c) cut both pages and move what matters elsewhere. Each says what the player sees, which sourced stories it uses, and the build cost. Recommend one; the call is Jacob's.
```

## Done

Kept as written. Round 1 (paths checked against 8915213): portraits in PR #95, campaign briefs in PR #96. Round 2: story metrics in PR #118, Carthage cast in PR #116, town casts in PR #117.

### 3. Would you retell it? (done: PR #118)

```
Repo: JacobOwl/sword-of-damocles. Job: measure whether games make stories worth retelling.

Rules: read CLAUDE.md first and follow it. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/ or package.json: other builds are working there. Plain words in anything a player or Jacob reads, no code ids. This is a big job: do all of it, not a sample. If you run out of room, push what you have and list what's left in the PR.

CLAUDE.md's test for this phase: "do ten seasons produce a story you would retell?" Nobody has measured it.

Build on the playtest bot (scripts/playtest.ts; if PR #97 isn't merged, branch from claude/playtest-bot). New files only: scripts/story-metrics.ts and docs/playtests/2026-11-27-story-metrics/.

1. Play 600 games of the Second island test preset, 30 seasons each, 200 each with the careful, patron and iron-hand players.
2. From each game's log, count story beats. Define each in plain words with the log line it reads: a man climbs to rival or pretender; a seat lost and won back; a friend or kinsman turns plotter; a reversal (silver, army or a faction's mood up, then down by half); a named death; a warning that came true; a war begun and ended; an exile and a return.
3. Find the longest quiet stretch in each game (seasons with no beat).
4. Count repetition: the 40 sentences, names stripped, a player sees most, and how often per game.
5. Pick the 5 games with the most beats and the 5 with the fewest. Retell each in under 150 words, as a friend would over a drink, with its replay command.
6. Say what separates the good games from the dull ones, with two SVG charts.

Report only: no fixes. Ideas at the end, each marked cheap or costly, top five starred. Run npm test and npm run sim -- --seeds 100 and give the results.
```

### 4. Carthage's government and council cast (done: PR #116)

```
Repo: JacobOwl/sword-of-damocles. Job: Carthage's home politics, sourced, and a cast to play them.

Rules: read CLAUDE.md first and follow it. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/ or package.json: other builds are working there. History: search the saved texts in JacobOwl/phoenician-punic-world (read-only, never edit it); never read whole books; quote what you opened with the passage number; ranges for uncertain dates and numbers; label everything kind: history or kind: invention; never state a guess as fact or invent a link; list unsaved texts under "To fetch". Plain words, no code ids. This is a big job: do all of it, not a sample. If you run out of room, push what you have and list what's left.

Read first: data/carthage.json, data/census.json (Carthage's council), docs/research/carthage-chronicle.md, docs/research/names.md and punic-womens-names.md, docs/council/2026-11-27-war-and-geopolitics.md (3B, Carthage's pendulum, not built), docs/drafts/rising-cast.md on branch claude/rising-cast (the layout to copy).

1. docs/research/carthage-government.md: how Carthage was governed about 410 to 380 BC, as far as the texts go. Suffetes, the council, the Hundred and Four, the assembly, kings, generals judged on return. Try Aristotle Politics 2.11, Justin 19, Diodorus 13 and 14, Polybius 6.51. Modern readings side by side, not decided. Say plainly where the texts are later than our years.
2. docs/drafts/carthage-cast.md: 15 to 20 people, 410 to 380 BC, real first, invented to fill seats. Per person: faction at home, what they want, what they did (passage), how they could rise, one move of their own, how it ended.
3. Three options, cheap to costly, for how home politics could steer Carthage's war choices in the game (who wants war, who wants trade, what brings a general down). Input for the war focus, not a build.
4. docs/drafts/carthage-cast.json in data/people.json's shape.
```

### 5. Town casts for the war (done: PR #117)

```
Repo: JacobOwl/sword-of-damocles. Job: give every town on the island map a cast and its own politics.

Rules: read CLAUDE.md first and follow it. New branch from main; finish with one draft PR, not merged. Don't edit src/, ui/, data/, tests/ or package.json: other builds are working there. History: search the saved texts in JacobOwl/phoenician-punic-world (read-only, never edit it); never read whole books; quote what you opened with the passage number; ranges for uncertain dates and numbers; label everything kind: history or kind: invention; never state a guess as fact or invent a link; list unsaved texts under "To fetch". Plain words, no code ids. This is a big job: do all of it, not a sample. If you run out of room, push what you have and list what's left.

Read first: data/places.json and data/island.json (the towns), data/census.json (the generated houses and their shape), docs/research/war-and-towns.md, docs/research/island-405-395.md, docs/council/2026-11-27-war-and-geopolitics.md (2B, town boards, not built).

For every town on the map:
1. Who held power about 410 to 390 BC, and who wanted it, from the texts. For example the men who opened Naxos and Catana to Dionysius (Diodorus 14.15). Real people first.
2. 4 to 8 people or houses (invent to fill, names from docs/research/names.md): stance to Syracuse, to Carthage and to their own common people; what they would open a gate for; one move of their own.
3. The town's politics in three lines: who is in, who is out, what splits them.
4. Which towns the texts leave blank, said plainly.

Deliver docs/drafts/town-casts.md, and docs/drafts/town-casts.json in census.json's house shape so a later build can load it. End with a table: town, real people found, invented, best passage.
```

### 1. Portraits (done: PR #95)

```
Repo: JacobOwl/sword-of-damocles. Job: draft mosaic portraits for the people who need faces next. Art only: change no game code or data.

Read first: CLAUDE.md, docs/art-direction.md, docs/decisions.md (search "portrait"), ui/art/portrait-looks.json (the 24 existing looks), tools/mosaic-editor.html (the editor; it opens and saves a looks.json cast file), and docs/drafts/rising-cast.md on branch claude/rising-cast.

Who:
1. Carthage's council in data/carthage.json: Himilcon, Magon, Hanno the elder, Bomilcar. Use the editor's "Outsiders and Carthage" colours.
2. Rising-cast people with no look yet: Dion, Aristides of Locri, Magon's son.
3. Check the 24 existing looks against the rising-cast sheet (age, role, faction). List any that jar; don't change them.

PR #89 (branch claude/art-library) has flat drawn medallions for some of these people. Those are a different style: make mosaic coins, not medallions.

Style: same tile settings and coin form as portrait-looks.json. The looks are invention: no source describes these faces. Where coins or dress help (Siculo-Punic coins, Carthaginian clothing), search the saved files in JacobOwl/phoenician-punic-world (read-only, never edit it; try sources/coinage/ and sources/modern/) and cite what you opened. Never invent a link.

Deliver on a new branch, as one draft PR, not merged:
- docs/drafts/portraits/looks-new.json: the new looks in the same format as portrait-looks.json, so Jacob can open it in the editor.
- If you can run a headless browser: each face as a 192 px WebP (tile size 7, transparent outside the coin) in docs/drafts/portraits/, plus one contact-sheet PNG of all new faces. Not in ui/art/ yet.
- docs/drafts/portraits/notes.md: one line per person (name, REAL or INVENTED, faction, why this look, source if any), then the list of existing looks that jar.

Keep the notes short and plain. Say plainly anything you could not do.
```

### 2. Campaign research (done: PR #96)

```
Repo: JacobOwl/sword-of-damocles. Job: a history brief for each of the six tyrant campaigns. Research and writing only: change no game code or data.

Read first: CLAUDE.md, docs/full-game.md Part 4 (the six campaigns), docs/research/tyrant-campaigns.md, the start cards docs/research/start-480.md, start-466.md, start-357.md, start-317.md and start-289.md, and docs/drafts/rising-cast.md on branch claude/rising-cast (the model for the people tables). Don't repeat what those cards hold: point to them, and fill their "Not found in the saved texts" gaps where you can.

Sources: the saved texts in JacobOwl/phoenician-punic-world, read-only, never edit it (sources/herodotus, diodorus, plutarch, polybius, justin, sicily-tyrants, modern). Search them; never read whole books. Quote what you opened, with the passage number. Give ranges for dates and numbers. Never state a guess as a fact or invent a link. If a needed text isn't saved, list it under "To fetch" with its reference.

For each campaign (Gelon, Hieron I, Dionysius I, Dionysius II, Agathocles, Hieron II):
1. Player brief: under 120 words, plain, second person: the situation at the start and the opening goal.
2. Key people: a table of 8 to 15 (name, REAL or INVENTED, faction, seat they want, how it ended). Invent people only where the sources leave a gap.
3. Big events: 5 to 10, each with a date range, one line on what happened, and the passage.
4. Disagreements: where sources or modern readings differ, shown side by side, not decided.
5. Gaps: what the saved texts don't say.

Deliver on a new branch as one draft PR, not merged: docs/drafts/campaign-briefs.md, with a short at-a-glance table on top. Label every section kind: history or kind: invention. Don't frame it around a thesis.
```
