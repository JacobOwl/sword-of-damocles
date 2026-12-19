# The early-access roadmap (council, 2026-12-19)

**Jacob's words:** "Get a council together to debate and decide on timeline. Approach like steam early access with various updates." Then: "I'll decide godot move time with council", and "For instance we'll eventually want other starts."

**What this is.** A plan of named updates, in order, each with one theme, the way a Steam early-access game ships. Docs only: nothing in the game, `docs/scope.md` or the phases changes. The phases (0 to 5) stay the gates; this roadmap says what goes in each update inside them. The order and every "decided" line below is the council's recommendation; Jacob can reorder anything. The one decision Jacob said he would make here, **when to move to Godot**, is put to him as a choice at the end.

Inputs read: `docs/scope.md`, `docs/full-game.md` (six tyrant campaigns), `docs/phase3-draft.md`, `docs/godot-study.md` (thread 60, with the Krita section), `docs/godot-trial.md` (Duet, PR #141), the war and battles council (thread 59, PR #143), the cost of tyranny (PR #136), city politics (PR #133), conquest (PR #134), the new look (PR #135), the story from Romm and the later beats (PR #132, `docs/research/later-beats-397-354.md`), `docs/later.md`, and project notes on every test so far.

---

## The short answer

| # | Update | Theme in one line | Biggest pieces | Phase |
|---|---|---|---|---|
| | **Now: finish the island** | Make ten seasons worth retelling | Jacob plays test 6 (the combined build); the war council's first picks; choose which switches become the game | 2 |
| | **The move** (if Jacob picks the recommended timing) | Same game, new home | Godot port, map at the centre, text cut; Krita trial and first painted scenes | between 2 and EA |
| 0.1 | **Early access launch: "The Sword"** | Rise and fear, 405 to 395 | The island game with the cost of tyranny and city politics on; a guided first year; save, load, settings; the short start "The landing, 397" | 2 (gate passed) |
| 0.2 | **"Siege and Sea"** | The great war as it was fought | Battles in rounds, sieges as the main stage, Carthage with two arms, generals who matter, fates of taken towns | 2 to 3 |
| 0.3 | **"The House"** | The family is the court | Two wives on one day, Leptines, heirs, the house pays, a court Jacob actually opens | 3 |
| 0.4 | **"The Follower"** | The prologue, 408 to 405 | The guided opening as Hermocrates' man; it becomes the tutorial | 3 |
| 0.5 | **"Beyond the Strait"** | Italy and the far years, 394 to 387 | The night in the snow, Rhegium, Olympia; the game runs past 395; two speeds | 3 |
| 0.6 | **"The Heir"** | Death, and the next life | The funeral, generations, campaign "The heir" (Dionysius II, 367), Plato and Dion | 3 |
| 0.7 | **"Sellswords"** | Armies for hire | The mercenary market; campaign "Between Rome and Carthage" (Hieron II, 275) | 3 |
| 0.8 | **"Burn the Ships"** | War carried to Africa | Campaign Agathocles (317), the Libya crossing grown from test 5's what-if | 3 |
| 0.9 | **"The Founders"** | The whole island, the first tyrants | About 25 places; campaigns Gelon (491) and Hieron I (478) | 3 |
| 1.0 | **"The Historian"** | Every game becomes a history | "Your own Syracuse" (any start); the legends browser; biased historians; the reckoning as the book's last page | 4 |
| after | **Chapters** | Paradox-style themed packs | Carthage's side, Syracuse the city, the board game (Phase 5) | 5+ |

**Godot:** recommended after the Phase 2 gate and before the early-access launch, so 0.1 is the first Godot build (Jacob decides; options at the end). **Art:** a Krita trial now (one evening, optional), painted scenes during the move, then one art pass inside every update.

---

## What real early-access games teach

Each line says what the game did, where that was read, and what we take from it.

| Game | What happened | Lesson for us |
|---|---|---|
| **Hades** (Supergiant) | "We designed Hades as an Early Access game from the ground up", to "create something great in partnership with our community" ([Supergiant](https://www.supergiantgames.com/blog/hades-coming-soon-to-steam-early-access/)). Early access opened in December 2018 ([Wccftech](https://wccftech.com/hades-the-blood-price-patch-notes-released-last-major-patch-before-exiting-early-access/)); the Long Winter update was the ninth major update (21 January 2020), Nighty Night the tenth (10 March), The Blood Price the eleventh and last (23 June) ([Supergiant blog](https://supergiantgames.com/blog/6)). Each update had a face: Long Winter's headline was "Demeter: the Goddess of Seasons brings winter to the Underworld!", with "more story" and a new weapon variant ([patch notes](https://www.supergiantgames.com/blog/hades-long-winter-update-patch-notes/)). The game kept a roadmap inside it, "Updated Development Roadmap to reflect our plans for our next Major Update" (same notes). | **Every update brings a person and a story,** not just a system. Our updates pair a system with a story arc from the later beats. Named updates about two months apart is a pace players liked; ours is set by Jacob's playtests instead. |
| **Slay the Spire** (Mega Crit) | About 14 months in early access, from November 2017 to January 2019, with weekly updates; it added "A third Character", "The final act", Ascensions, daily climbs and custom mode along the way ([PC Gamer](https://pcgamer.com/slay-the-spire-is-out-now-with-more-pc-specific-features-coming)). | **Small fixes often, big things rarely.** Mega Crit tuned with play data. Our version: the 100-seed runs and story metrics after every update, fixes between updates, and only one big theme at a time. |
| **Darkest Dungeon** (Red Hook) | Early access from February 2015, "almost universally beloved"; in July 2015 corpses and heart attacks (sudden death at high stress) came in, and the reaction grew "increasingly vitriolic". Red Hook let players turn both off. Its founders said "we should've hired a community manager" and "Sometimes when you give players the tools they want, it will actually reduce enjoyment" ([Kotaku](https://kotaku.com/darkest-dungeons-harrowing-journey-through-early-access-1766723866)). | **Harsh new rules ship as switches, with a default that shows the vision.** We already do this. The cost of tyranny is our "heart attack": it must arrive with warnings and a way to turn parts off, and Jacob plays it before it becomes the default. |
| **Manor Lords** (Slavic Magic) | A long gap between updates in 2025. The developer: "I am rethinking what went wrong to ensure it won't happen again"; "I focused on expanding the developer team and tackled way too many issues at once", with "some major refactors" and changes that "ended up being huge rabbit holes" ([PC Gamer, 5 October 2025](https://pcgamer.com/games/strategy/manor-lords-gets-its-first-update-since-january-and-its-creator-says-he-is-rethinking-what-went-wrong-to-ensure-it-wont-happen-again)). Its year-two list came with "This is not a full changelog or final list" ([PC Gamer](https://www.pcgamer.com/games/city-builder/theres-still-a-lot-to-do-one-year-later-slavic-magic-reveals-whats-next-for-manor-lords-including-ai-progress-a-new-way-to-view-records-and-a-team-expansion)). | **No big rebuild in the middle of early access,** and one focus per update. This is the strongest argument for moving to Godot *before* 0.1 rather than during. |
| **Kenshi** (Lo-Fi Games) | Begun around 2006 to 2008, mostly by one man; on Steam early access from March 2013; full release 6 December 2018 ([Wikipedia](https://en.wikipedia.org/wiki/Kenshi_(video_game))). | **A long early access is fine if the game is playable the whole time.** Ours can take as long as it takes; each update must leave a game Jacob can play. |
| **Against the Storm** (Eremite) | Steam early access from November 2022 ([Game Developer](https://www.gamedeveloper.com/press-release/survival-city-builder-against-the-storm-thunders-into-early-access-this-november)), "content updates every couple of weeks", 1.0 on 8 December 2023 ([TechRadar](https://www.techradar.com/gaming/pc-gaming/against-the-storm-leaving-early-access-and-launching-on-pc-game-pass-in-december)). Its big updates were themed and split into parts (for example "Rainpunk, part 1", [Gamespress](https://gamespress.com/Against-the-Storm-Rainpunk-part-1)). | **Split a big theme into parts** rather than hold it back. "Siege and Sea" and "The Heir" are big enough to ship in two parts if needed. |
| **Frostpunk 2** (11 bit) | Not early access, but its post-launch plan split "significant free updates inspired by player feedback" from new content packs under codenames, with dates only for the console launch ([Gematsu](https://www.gematsu.com/2024/11/frostpunk-2-post-launch-roadmap-announced)). | **Name the themes, not the dates.** Our roadmap gives order and size, never a calendar promise. |
| **Crusader Kings III** (Paradox) | Content comes in yearly "Chapters". Chapter III held two expansions (*Legends of the Dead*: dynastic legacy, chroniclers and propaganda, the Black Death; *Roads to Power*: Byzantine government), an event pack and a free cosmetic ([Paradox](https://www.paradoxinteractive.com/media/press-releases/press-release/paradox-announces-third-chapter-of-updates-for-crusader-kings-iii)). | **Jacob's chosen style** (2026-11-26: "Paradox-DLC-like"). Each of our updates is a small chapter: one big themed system, one story arc, one art pass, and the normal fixes. After 1.0 the same shape carries on as "Chapters". |
| **Valve's own rules** | Answer four questions on the store page: "Why Early Access?", "Approximately how long will this game be in Early Access?", "How is the full version planned to differ from the Early Access version?", "What is the current state of the Early Access version?". Also "Don't launch in Early Access without a playable game" and "Do not make specific promises about future events" ([Steamworks](https://partner.steamgames.com/doc/store/earlyaccess)). | We draft those four answers below. They are a good test of whether 0.1 is ready even if the game never goes on Steam. |

---

## The seats

1. **The producer**, who has read the early-access histories above and cares about steady, playable updates.
2. **The designer**, who argues from Jacob's tastes (Leder Games, Republic of Rome, CK3, Dwarf Fortress) and the playtest verdicts.
3. **The historian**, who wants the updates to follow the order the sources tell the story in.
4. **The engine lead**, who holds the Godot study and trial.
5. **The art director**, who holds the look proposal and the Krita plan.
6. **The new player**, who has never seen the game and asks what the first hour is like.

---

## The debate

### 1. What does "early access" mean for a private hobby game?

- **Producer:** Steam early access is a promise to strangers. Jacob may never sell this. But the discipline is useful anyway: a numbered build, a short list of what is in it, one theme per update, and a playtest at the end of each.
- **Designer:** It also fixes the drift problem. "One active build at a time" (CLAUDE.md) becomes "one update at a time".
- **Engine lead:** Whether it ever goes on Steam changes only the last mile (a Steam page, GodotSteam, a desktop build). Nothing below depends on it.
- **Decided:** treat "release" as "Jacob plays it and says it holds". A Steam page stays Jacob's call, open at the end.

### 2. When to move to Godot (Jacob decides)

- **Engine lead:** The study says move after the Phase 2 gate, once the screens have held still through a test or two. Moving earlier means building every screen twice while the design is still being found, and Godot doesn't fix "too easy", "too much text" or "nothing memorable". The port is about 14 to 20 sessions with the TypeScript engine kept (trial estimate).
- **Producer:** Then pin it: after the gate and *before* 0.1. Manor Lords shows what a big rebuild in the middle of early access does: "major refactors", "huge rabbit holes", months with no update. If 0.1 ships in the browser and we move later, the move becomes exactly that gap.
- **Designer:** And the move is the natural moment to cut text and put the map at the centre, which is what Jacob asked for ("offices as the board"). Better to launch 0.1 with that layout than to change the whole screen under players at 0.3.
- **Art director:** Godot is where lit, moving painted scenes get cheap. If 0.1 is the Godot build, Krita scenes can be in it.
- **New player:** One worry: the one-click test link. If a Godot build can't open from a link, every playtest gets slower.
- **Engine lead:** Unverified today. The first session of the move tests it. If it fails, tests become a download from GitHub or a private itch.io page.
- **Historian:** No view; the sources don't care which engine.
- **Recommendation, 5 to 0 with one abstention:** move after the gate, before 0.1. The browser stays the game until the gate. The four cheap preparations in the study go into free threads now. Options for Jacob are at the end.

### 3. What does the first early-access build (0.1) need?

The council argued over whether 0.1 should be small and sharp or hold everything already built. Everyone agreed it must pass Valve's rule ("Don't launch in Early Access without a playable game") and Jacob's own gate (ten seasons worth retelling).

- **Designer:** Small and sharp. Twenty-odd switches in the start screen is not a game. 0.1 picks one set of switches as *the* game and hides the rest on the Workshop page.
- **New player:** I need to know what to do in the first year. "The Follower" is the real tutorial, but it's parked for later. So 0.1 needs a light guide through the first year, a few prompts, not a prologue.
- **Producer:** And the basics a stranger expects: save and load, settings (text size, sound), no crash in 100 seeds, a short "what's in this build" page.
- **Historian:** Every history record still needs its card. The sources line under each person and event must be readable by a new player, not just by us.
- **Art director:** One look throughout. Placeholders are fine if they're consistent; no mixing old drawings with new mosaics on one screen.

**Decided: the 0.1 checklist.**

1. **The gate is passed:** Jacob has played ten seasons that make a story he'd retell, and said go. (Jacob skips test 5; his next playtest is test 6, the combined build of the current work, 2026-12-19.)
2. **One default game:** Jacob chooses which built switches are on in 0.1, after playing. Candidates: the cost of tyranny parts he likes (two bonds, strain, scars, the house, the tyrant's book, the reckoning), city politics (ties, patrons, houses, the visible nemesis, the circle), the war switches from test 5, and conquest's fates of towns. The rest stay switches.
3. **The fixes the tests named:** not too easy, less text, a memorable moment in most games (the war council's picks 0, 5, 1 and 2 address the war; the cost of tyranny addresses "my character doesn't change").
4. **A guided first year:** a few prompts in the first four seasons that point at the board, the ledger and the danger. Not the prologue.
5. **The short start "The landing, 397":** eight seasons from Carthage's landing, armies already in the field (the war council's "war sampler", from the Near-war test's 398 opening). A quick taste of war for a returning player, and a fast playtest tool for us.
6. **Basics:** save and load, settings, an in-game "what's in this build" page and a roadmap page (Hades kept one inside the game), 100 seeds with no crash.
7. **One look:** the relief map, the mosaic pictures, motion on changes (PR #135), and any painted scenes from the Krita trial.
8. **The store-page Q&A** below can be answered honestly.

### 4. What goes in every update?

- **Producer:** Hades gave every update a face; CK3 gives every chapter a theme. Do both.
- **Designer:** And keep the old rule: fixes between updates, and one big theme per update.
- **Decided: the recipe.** Each update has:
  1. **One big system** (the theme), built behind switches, on by default only once Jacob has played it (the Darkest Dungeon lesson).
  2. **One story arc** with real people, from `docs/research/later-beats-397-354.md` or a campaign card.
  3. **One art pass:** new scenes or portraits for that update's people and moments.
  4. **The normal fixes** from the last playtest.
  5. **A playtest by Jacob, a debrief, and the 100-seed and story-metrics runs** before the next update starts.

  If a theme is too big, it ships in parts (Against the Storm's "part 1").

### 5. In what order?

- **Historian:** Follow the reign. The great war is 397 to 396; the family settles in 398; Italy is 394 to 387; the death is 367. Updates that follow the story let each one extend the game's years.
- **Designer:** Mostly yes, but put what Jacob asked for first. His biggest complaints were war ("nowhere near good enough", test 4) and a character who doesn't change. So war is the first update after launch, and the cost of tyranny is in 0.1 itself.
- **New player:** The prologue as the fourth update is late for a tutorial.
- **Designer:** A tutorial written before the game settles has to be rewritten after every update. Jacob also said "for sure later" (2026-12-18). The guided first year covers the gap.
- **Producer:** And the court. Jacob never opens the Court or Families pages. That says the current court screen fails, not that he doesn't want a family; the city politics and cost-of-tyranny work already points at the house. Give it its own update, early.
- **Decided:** 0.2 war, 0.3 the house, 0.4 the prologue, then the Phase 3 updates in the draft's own order (two speeds, generations, the market, the whole island), each carrying a start.

### 6. Where do the other starts go?

Jacob: "we'll eventually want other starts."

- **Historian:** `docs/full-game.md` already has six campaigns, and `docs/phase3-draft.md` says each start needs its Phase 3 system first. Don't build a start before the system it tests.
- **Producer:** That gives each Phase 3 update a new start, the way each Hades update brought a new god.
- **Decided: starts, in order.**

| Start | Arrives in | Why there |
|---|---|---|
| Dionysius I, 405 (the game now) | 0.1 | The core game |
| "The landing, 397" (short, 8 seasons) | 0.1 | War sampler from the war council; cheap |
| "The Follower", 408 (prologue) | 0.4 | Becomes the tutorial once the game has settled |
| "The heir", Dionysius II, 367 | 0.6 | Needs generations and legitimacy; Plato and Dion's arc |
| "Between Rome and Carthage", Hieron II, about 275 | 0.7 | Tests the mercenary market (the draft names 289 for the same reason) |
| "Burn the ships", Agathocles, about 317 | 0.8 | Needs war at sea and the Libya crossing, already a test 5 what-if |
| "The cavalry captain" (Gelon, about 491) and "The founder" (Hieron I, about 478) | 0.9 | Need the whole island and founding cities |
| "Your own Syracuse" (any start) | 1.0 | Built by then, piece by piece, as `docs/full-game.md` Part 6 says |

`docs/full-game.md` Part 6 orders the campaigns 3, 4, 6, 5, then 1 and 2; this table keeps that order.

### 7. Where does the art go?

- **Art director:** Krita's AI plugin runs on Jacob's graphics card; the pictures are plain files, so nothing is lost by moving. Godot is where layered paintings become lit, moving scenes.
- **Decided:** an optional **Krita trial now** (one evening: one event scene, one portrait, a short style sheet), **painted big scenes during the move** (battle, siege, the sword), then **one art pass per update** for that update's people and moments. Rules stay: every AI picture is labelled `invention`; real coins and places only after checking a saved source; real coin photos preferred over drawn faces.

### 8. How fast?

- **Producer:** Slay the Spire patched weekly; Against the Storm every couple of weeks; Hades about every two months. Our pace is set by Jacob's playtests, not a calendar.
- **Decided:** no dates. Sizes only, as a rough guess: each update is about the size of test 5 (one heavy system plus content), and the move is 14 to 20 sessions. Fixes ship between updates whenever ready.

---

## The roadmap in detail

### Now: finish the island (Phase 2)

- Jacob plays test 6, the combined build of the current work (he said 2026-12-19: "I don't want to play test 5 tbh I'll playtest 6 which is our current work"); debrief.
- Review and merge the open design PRs he wants (city politics, conquest, the look, cost of tyranny are built behind switches).
- The war council's first picks if Jacob says go: winter and isolation numbers (cheap), then battles in rounds and sieges as projects.
- The study's four cheap Godot preparations in any free thread.
- Optional Krita trial.
- **Ends when:** the gate is passed and Jacob picks the 0.1 default switches.

### The move (if Jacob picks the recommended timing)

- First session: the bundled engine inside Godot (GodotJS with QuickJS), the conformance replays inside Godot, one season on the trial's map, and a test of whether a build can be opened from a link.
- Then the screens, with the map at the centre and text cut; sound through Godot's mixer; the first painted scenes lit and animated.
- **Ends when:** the Godot build plays the same games as the browser build die for die, and Jacob prefers it.

### 0.1 "The Sword" (early-access launch)

Everything in the 0.1 checklist above. The theme is the one the game is named for: you rise, and the fear grows with you.

### 0.2 "Siege and Sea"

- **System:** the war council's picks: battles in three rounds with a hand (Hannibal, Polis, Lost Battles), sieges as the war's main stage (Motya, Diodorus 14.49 to 53), Carthage that shows its aim and works on two arms (John Company, the COIN bots; 14.55.1, 14.61.4), generals who matter and the victorious general as a danger (Commands & Colors, Republic of Rome). Conquest's fates of taken towns and resettlement.
- **Arc:** Leptines, the brother at sea (arc 1 of the later beats).
- **Art:** the battle and siege scenes.
- **Open for Jacob:** lords in the middle of the island (Agyris, the Campanians at Aetna) need a scope change.

### 0.3 "The House"

- **System:** the family as the court: the double wedding of 398, the two families under one roof, the household that pays (built), heirs, and the visible nemesis from city politics. Built as a board of seats and tokens, not lists, because Jacob reads only structured screens.
- **Arc:** two families under one roof (arc 4).
- **Art:** mosaic portraits for the family.

### 0.4 "The Follower"

- **System:** the guided prologue, 408 to 405, as Hermocrates' man: the night at the gate, playing dead (13.75.9), the climb and the revolt. It joins the 405 game and replaces the guided first year as the tutorial. Design: `docs/council/2026-12-18-story-plato-and-the-tyrant.md`, Proposal A.
- **Art:** the prologue's scenes.

### 0.5 "Beyond the Strait" (Phase 3 begins)

- **System:** the game runs past 395; the far speed with standing orders (`docs/phase3-draft.md` slice 2); Italy as a theatre (Rhegium, the Italiote league).
- **Arcs:** the night in the snow at Tauromenium (14.88), and the poet at Olympia (14.109).

### 0.6 "The Heir"

- **System:** the funeral and the circle: death, heirs, legitimacy, choosing whom you play next (draft slice 1).
- **Start:** "The heir", Dionysius II, 367.
- **Arcs:** the oracle and the death (15.74, Plutarch *Dion* 6, both versions shown); the heir and Plato (arc 5); Dion and Callippus.
- **Size:** heavy; may ship in two parts (the funeral first, the campaign second).

### 0.7 "Sellswords"

- **System:** the mercenary market: companies, the spring auction, wages owed, pay in land and citizenship (draft slice 3).
- **Start:** "Between Rome and Carthage", Hieron II, about 275.

### 0.8 "Burn the Ships"

- **System:** war carried abroad, grown from test 5's Libya what-if; stations (the captain, the exile; draft slice 4).
- **Start:** "Burn the ships", Agathocles, about 317.

### 0.9 "The Founders"

- **System:** the island grows to about 25 places with eras; founding and moving cities (draft slice 5).
- **Starts:** Gelon, about 491; Hieron I, about 478.

### 1.0 "The Historian" (Phase 4)

- "Your own Syracuse" with any start; the legends browser; the biased historians (Philistus against Timaeus); the reckoning as the last page of the book; "what the sources say" at the end of each campaign.

### After 1.0: Chapters

Paradox-style themed packs, each with a system, an arc and art. Candidates from `docs/later.md` and `docs/full-game.md`: playing Carthage's side, Syracuse the city's districts, the board game (Phase 5). Not ordered; Jacob picks when we get there.

---

## A draft store-page Q&A (Valve's four questions)

Written for 0.1, so we can check it's honest.

- **Why early access?** "The Sword of Damocles is a political simulation that writes a new history every game. Whether those histories are worth retelling can only be found by playing them, so the game grows update by update with its players."
- **How long?** "No date. Each update adds one theme, in the order on the roadmap page."
- **How will the full version differ?** "More of Sicily and more of its tyrants: generations, mercenaries, the whole island, five more starts from Gelon to Hieron II, and a historian's view of every game you play."
- **Current state?** "Syracuse and the island from 405 to 395 BC as Dionysius: the board of offices, the people, plots and the sword, Carthage, armies, sieges and the cost of tyranny. About ten seasons make one story; the full decade takes a few hours."

---

## What not to do

- **Don't move to Godot in the middle of early access** (the Manor Lords lesson).
- **Don't build a start before the system it needs** (`docs/phase3-draft.md`).
- **Don't put a harsh new rule on by default before Jacob has played it** (the Darkest Dungeon lesson).
- **Don't promise dates.** Order and size only (Valve: "Do not make specific promises about future events").
- **Don't let two updates run at once.** One active build (CLAUDE.md).
- **Don't write the tutorial first.** It waits until the game has settled (0.4).

---

## Decisions for Jacob

1. **When to move to Godot** (asked separately): after the gate and before 0.1 (recommended), after 0.1 as its own update, now, or stay in the browser.
2. **The order of updates:** does war (0.2) before the house (0.3) match what you want most?
3. **The 0.1 default switches:** to be picked after you play test 6.
4. **Steam:** is a real Steam page ever a goal? It only changes the last mile.
5. **Krita trial:** do you want to try it before the move?

---

## Sources

Opened for this council on 2026-12-19 (some through stored copies dated in the fetch notes): Supergiant's [early access post](https://www.supergiantgames.com/blog/hades-coming-soon-to-steam-early-access/), [blog list of major updates](https://supergiantgames.com/blog/6), [Long Winter notes](https://www.supergiantgames.com/blog/hades-long-winter-update-patch-notes/); [Wccftech on The Blood Price](https://wccftech.com/hades-the-blood-price-patch-notes-released-last-major-patch-before-exiting-early-access/); [PC Gamer on Slay the Spire's release](https://pcgamer.com/slay-the-spire-is-out-now-with-more-pc-specific-features-coming); [Kotaku on Darkest Dungeon](https://kotaku.com/darkest-dungeons-harrowing-journey-through-early-access-1766723866); PC Gamer on Manor Lords ([October 2025](https://pcgamer.com/games/strategy/manor-lords-gets-its-first-update-since-january-and-its-creator-says-he-is-rethinking-what-went-wrong-to-ensure-it-wont-happen-again), [one year later](https://www.pcgamer.com/games/city-builder/theres-still-a-lot-to-do-one-year-later-slavic-magic-reveals-whats-next-for-manor-lords-including-ai-progress-a-new-way-to-view-records-and-a-team-expansion)); [Wikipedia on Kenshi](https://en.wikipedia.org/wiki/Kenshi_(video_game)); [TechRadar on Against the Storm 1.0](https://www.techradar.com/gaming/pc-gaming/against-the-storm-leaving-early-access-and-launching-on-pc-game-pass-in-december); [Gematsu on Frostpunk 2's roadmap](https://www.gematsu.com/2024/11/frostpunk-2-post-launch-roadmap-announced); [Paradox on CK3 Chapter III](https://www.paradoxinteractive.com/media/press-releases/press-release/paradox-announces-third-chapter-of-updates-for-crusader-kings-iii); [Steamworks early access rules](https://partner.steamgames.com/doc/store/earlyaccess).

Not opened, cited from headlines only: Against the Storm's November 2022 start ([Game Developer press release title](https://www.gamedeveloper.com/press-release/survival-city-builder-against-the-storm-thunders-into-early-access-this-november)) and its "Rainpunk, part 1" update name ([Gamespress](https://gamespress.com/Against-the-Storm-Rainpunk-part-1)).

Ancient passages are cited as the earlier cards give them (`docs/research/later-beats-397-354.md`, `docs/research/war-gaps-397-392.md`, `docs/research/rise-408-405.md`); no new quotes were added here.
