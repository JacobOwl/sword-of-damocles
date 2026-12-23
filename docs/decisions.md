# Decisions

Dated log: decision, why. Newest at the bottom. If a chat and this file disagree, this file wins.

## 2026-11-21 (design session)

- Build an original game rather than an Old World mod. Why: owning the engine avoids fighting someone else's code.
- Systemic factions that act on their own, not a Reigns-style card game.
- The power objects (citadel, treasury, mint, fleet, generalship, assembly) decide the government.
- TypeScript core separate from the UI. Priority-list faction bots with visible goals, moods and reasons.
- Phase 1 is "The Citadel" (Syracuse, 405 to 395 BC). Carthage appears as a pressure clock. Cut for now: city map, mercenary market, invented people, generations, coin art, board game.
- A fully simulated Carthage is the centerpiece of Phase 2.
- Art direction is the museum-catalogue look, matching The Phoenician-Punic World.

## 2026-11-22 (repo setup)

- The repo is the single source of truth. Design and build live together in one Claude Code Project, not two rooms, so there is no copy-paste handoff. Why: the website project showed things said only in chat get lost.
- Smallest Phase 1, tighter than first drafted: four factions, six power objects, about 15 people, plots and the sword check, plain-text chronicle. Why: if ten seasons of that are not fun, the rest is not worth building.
- Season steps are fixed; every change goes through one logged action list; content is data. Why: these are where simulations get fragile.
- Calibration against history is a sanity check, not a fit. Count tyrannies, seizures and invasions over 1,000 seeds and look for broken results.
- Added `docs/scope.md` (in and out of the phase) and `docs/later.md` (parking list) as the drift guard.
- Every merge needs the tests plus a 100-seed headless run; content files need a history or invention tag.
- No project-knowledge copies of the docs: sessions read the repo directly so nothing goes stale.
- Parked: Feeding an Army (supply ideas return in Phase 2), Old World mod (dropped), Bo'saal sim (may reuse the engine later). Carthage Expertise stays the home for book research.
- Overall risk named: bland history. The test is whether ten seasons produce a story worth retelling.

## 2026-11-22 (Phase 0 paper test)

- **The paper test was played in chat.** The first try ran 2 seasons and stopped because rules broke. The second try ran all 10 seasons, from autumn 405 to winter 403/402. The write-up, log and dice are in `docs/playtests/2026-11-22-paper-test.md`, and the history used is carded in `docs/research/dionysius-405-403.md`.
- **Rule fixes during the test.** These were made by Claude and accepted by Jacob in play:
  - Grain starts at 8 months, drops 2 a season, and the summer harvest adds 6.
  - Moods can rise.
  - Named people have two traits (+1 or -1 on rolls). This was Jacob's idea.
  - The Carthage clock gains +1 a year (each summer), plus 1 for a riot, street fighting or an attack on Carthage's towns.
  - Why: each old rule produced a broken result. There was a riot in season 2, moods only ever fell, and an invasion came by season 8 in every game.
- **Direction: video game, not a board game.** Why: this is Jacob's call after the test. The hidden plots and per-person bookkeeping need a computer.
- **Freeform orders are out.** The player chooses from a fixed menu of defined actions, in the style of CK3's character interactions, each with a cost, a target, odds and set results. Why: Jacob disliked that the test was "basically just RPing and making up actions".
- **Factions get a power rating that shifts over time.** Factions can become marginal or influential, driven partly by the player's actions and partly by their own. Why: in the test, faction strength never changed.
- **Factions and major characters pursue their own agendas.** These are multi-season schemes that advance whether or not the player acts. Why: in the test the factions only reacted.
- **Rivals grow out of play, in the spirit of a nemesis system.** Survivors of the player's actions become named rivals with new traits and rank, and they remember. Why: Jacob liked most that plots formed from his own actions. Note: Warner Bros. holds a US patent on parts of its Nemesis system. That doesn't matter for a private hobby game, but our rules should be our own design.
- **Next:** v2 rules (the action menu, faction power, agendas and rivals), a short re-test of 3 or 4 seasons, then `docs/rulebook.md`. Phase 0 is still in progress, even though CLAUDE.md and `scope.md` say Phase 1. Fix that wording when the rulebook lands.

## 2026-11-22 (prototype of rules v2)

- **Built a playable browser prototype** of rules v2 instead of another chat test. Why: Jacob asked for something beyond messaging, and the v2 rules are concrete enough to run as code. Play it at https://claude.ai/artifact/8KqQzj6x3QrXRjQKzVZNK4 or build it with `npm run build`.
- **Both kinds of rival are in the engine:** enemies (wounds) and political rivals (ambition), per Jacob's change to the v2 rivals section. Rival origins and types are data, so new kinds can be added without new code paths.
- **Defaults chosen where v2 was silent** are listed in `docs/handoff.md`. They are invention and Jacob's to overrule. The two with the most effect: faction power drifts 1 toward 5 when nothing moves it, and a failed law gives no one power.
- **Finding, not tuned:** with a simple bot player, no game lasts the decade (average 8.4 seasons). Plots grow to strength 10 to 17. Left for Jacob's playtest before any tuning, so the history isn't scripted.

## 2026-11-22 (the sourced cast)

- **The cast is data in the engine's format.** The engine thread owns field names and the engine; the cast thread owns the content. Why: two threads were writing the same files, and one format avoids an adapter.
- **History records carry their quotes.** Each fact has the quote, the citation and the saved file in the Phoenician-Punic World repo, and a script checks every quote. Why: confident errors are the worst failure, and a quote can be checked.
- **Game numbers are invention even on history records.** Traits, ambitions, opinions, wants, rival types and starting offices are listed under each record's `invented`. Why: the sources give character, not dice.
- **People who appear later have an `enters` season** (Doris about 398; Biton and Archylus about 397). The dead stay in the data as anchors for grudges.
- **Disagreements are shown, not settled:** the first wife's death (Diodorus or Plutarch), the sister's husband (Polyxenus or Hermocrates), and whether Aretes is Aristus.
- **Invented people are in Phase 1** (Jacob, 2026-11-22). Real people are preferred, but the game will need many invented ones, as in CK3. Each person keeps its `history` or `invention` tag, and later the UI shows a small note such as "real person". `scope.md` moved "invented people" from Out to In. Consequences: the invented guard captain and the brother of Demarchus stay, and the citizens get an invented spokesman, Damon the smith, since the sources name only Nicoteles.
- **The guard is led by Aristotle the Spartan**, attested as its commander in about 396; the invented captain serves under him.

## 2026-11-22 (research on political games)

- **Wrote `docs/game-research.md`**, a ranked, report-only list of what to borrow from other political and story games, what to avoid and what v2 is missing. Why: Jacob asked for substantial work while away, and the coordinator asked for this research. Nothing is decided; Jacob picks.
- **Every claim about another game is marked** as opened this session (with the link) or as general knowledge. Why: confident errors are the worst failure.
- **The nemesis patent note stands as before** (a private hobby game is unaffected). The note adds that "waiting in the wings" is the part of v2 closest to the patent's described behaviour, in case the game is ever published.

## 2026-11-22 (interface polish, thread 07)

- **Every name opens a character sheet, and the court is its own view.** Why: Jacob wants CK3-style characters whose opinions, rivalries and ties are visible, and the old list hid most of that.
- **The player now sees what shifted and why** (opinion, mood, power, offices, stores), from the same log. Before, these lines showed only in the designer view. Why: a death must never feel random, and the reasons were already logged.
- **The chronicle is rendered from the visible log in the UI**, not by changing the engine's chronicle. It drops dice and turns agenda steps into deeds. Why: other threads are changing the engine; UI and rules stay separate. Grouping by storyline (research note, proposal 2) is not done.
- **Real people carry a small "real person" marker; invented people "invented".** From the cast's `kind` field. Per the decision that real people get a marker.
- **Portraits go through one map, `ui/portraits.ts`.** Placeholders until the mosaic editor or coin photos supply art.
- No rules, data or balance changed. The 100-seed counts are the same as before.

## 2026-11-22 (balance packages and better headless players)

- **Balance numbers moved into data** (`data/tuning.json`) as named packages. Standard stays the default and plays exactly as before. Why: the rules choices are Jacob's, so the alternatives are options, not changes.
- **Three alternative packages: Slow fuse, Fair fight, Reap what you sow.** Each changes only numbers or switches existing rules on, except two small new switches: "quiet seasons after a plot breaks" (research ★8) and "a content faction holds back agendas against you". Both are off in Standard. Why: the coordinator asked for 2 or 3 packages with their survival and story shapes; Jacob hasn't picked any research proposal, so these stay options.
- **Four new headless players** (careful, patron, iron hand, careless) that see only what the player sees. Why: the simple bot made the rules look far harsher than they are (0% against 52% for a careful player under the same rules).
- **Recommendation, not a decision:** playtest Reap what you sow first. Jacob decides.
- **Not tuned to history.** Targets were about play: careless should lose, careful should usually but not always win, each style should have its own typical ending, and a blow should come after warnings.

## 2026-11-22 (events, thread 06)

- **Events are in Phase 1** (Jacob chose this on 2026-11-22). `scope.md` now lists them. Why: the Phase 1 test is whether a decade makes a story worth retelling, and events give the people and the city things to happen to them.
- **Events are data, never code.** Each event in `data/events.json` has a trigger built from game state, the people it needs (by id or by description), text, and two to five defined choices with set effects, costs and, for some, a roll with every modifier shown first. `src/core/events.ts` only reads them. Why: CLAUDE.md rule, and Jacob wants defined CK3-style choices, not improvisation.
- **Events fire at the end of the people step**, at most one a season plus a 35% chance of a second, and no more than three waiting at once. Answering costs no action unless the choice says so. Unanswered events take a choice marked as the default when the season ends. All of this is invention and Jacob's to change (`pacing` in the data file).
- **What Dionysius really did is one choice among several, never forced.** It is marked `history: true` in the data, and sometimes now decided by a roll. Why: tuning to history scripts the history (CLAUDE.md).
- **Follow-ups chain** (a flight leads to Theste's answer, the weddings to a son and then to the charge against the Locrian mother, Theodorus' speech to a promise that comes due).
- **52 events: 33 from the sources, 19 invented.** Every sourced event quotes the saved text it comes from (54 quotes, all found by `scripts/verify-cast-quotes.mjs`) and lists what is invented. Card: `docs/research/events-405-395.md`.
- **Damocles is not used yet**: the passage (Cicero, *Tusculan Disputations* 5.61 to 5.62) is not saved and modern pages disagree which Dionysius it belongs to. Request in `later.md`.

## 2026-11-22 (placeholder portraits)

- **Mosaic portraits are in Phase 1 as placeholders** (Jacob, on a decision card). `scope.md` now lists them as In; real coin photographs stay parked for Phase 4. Why: faces on the character sheets and court cards make plots and rivals easier to follow in playtests, and the change is UI only.
- **The art is made in Jacob's mosaic editor, expanded for the game** (`tools/mosaic-editor.html`, also at https://claude.ai/artifact/Pcu7iE69Dyhk1q2876QFPC). It draws a bust in profile from choices (sex, age, hair, beard, headwear, faction colours) and lays it in tiles. Every look is invention, and the looks file says so; no source describes these faces.
- **One 192 px WebP per person**, tile size 7, transparent outside the coin, in `ui/art/portraits/<person id>.webp`, about 20 KB each. The build inlines them, so the game stays one file. Why: the largest slot is 92 px, and 192 covers it at double density; tile size 7 is the smallest that still reads as tiles at 46 px.
- **Faction colours on the coins are invention:** the ruler and his family on blood red, the rich families on deep sea blue, the citizens on olive, the guard on teal. Jacob's to change.


## 2026-11-22 (Phase 2 becomes the first test target, thread 10)

- **Phase 2, "The Island", is the target of the first real test, not Phase 1** (Jacob: "phase 2 should be the goal as our initial testing stage instead of 1"). Read as: Phase 1 is the foundation, built and kept playable as its own scenario, and Phase 2's content (the island map, a simulated Carthage, armies with supply) is pulled in now. The "ten seasons make a story you would retell" test applies to the island game. Why: Jacob's call; the court game alone has no outside world to push against, and Carthage as a clock is the thinnest part of it.
- **`scope.md` now says Phase 2**, lists what is in and out, and moves the gate to Phase 3. CLAUDE.md's phase line changed to match.
- **The decade stays 405 to 395 BC** (a default, Jacob's to change): it holds the great war of 397 to 396 (Motya, Himilcon's march, the siege and plague at Syracuse), and the cast is built for it.
- **Eight cities and one fortress** (a default): Syracuse, Leontini, Catana, Messana, Gela, Acragas, Motya, Panormus, and Aetna. Selinus, Himera, Camarina, Naxos and the Sikel towns are parked.
- **Phase 1 is a scenario, not deleted.** A game has a scenario, `island` or `citadel`; the citadel game must replay exactly as before.
- **Milestones** are in `docs/phase2-plan.md`: the map and cities, Carthage simulated, armies with supply, cities that change sides, the test pass.

## 2026-11-22 (design council, thread 11)

- **Held a design council** at Jacob's request ("use different agents with different opinions, act as a council and debate"). Six seats (systems designer, story engineer, historian, player's advocate, scope and architecture skeptic, devil's advocate), three rounds. Record: `docs/council/2026-11-22-design-council.md`; every statement in `docs/council/2026-11-22/`.
- **Its design verdicts are recommendations, not decisions.** Where they differ from `scope.md` and `docs/phase2-plan.md` (5 places instead of 8, one food counter instead of routes, commissions instead of "only the general gives orders", Carthage's blocs), the scope and plan stand until Jacob picks. Why: rules and goals are Jacob's.
- **Engineering verdicts offered to the build threads as agreed practice** (V9): a refactor before any island rule that moves Syracuse into a city record, adds a `where` field to people (never reusing status "absent"), replaces the drift rule's text search for " power " with a structured field, and adds `thread` and `cause` fields to log entries, with the standard digest unchanged. Why: the engine stores one city at the top of the state, and the drift rule silently breaks if any new log line contains the word "power".
- **History flag, fact not opinion:** Carthage's "Elders" and "Hundred" come from Aristotle (*Politics* 2.11, written decades later) and Justin (19.2.5-6, undated). If used as blocs they are tagged invention from a later description. The saved texts show a senate and a people for 405-396 (Diodorus 14.47.2).

## 2026-11-22 (rule switches for plots and rivals, thread 09)

- **Five optional rule switches, all off by default** (`data/switches.json`, `src/core/switches.ts`): Warnings are clues, Blows can miss, People escalate, A Pretender needs a coalition, Chronicle as story. Ticked on the start screen, alone or together, with any balance package; a game stores its switches so it replays exactly. Why: these are rules choices and Jacob's to make; the coordinator asked for each as an option he can compare.
- **Switches are separate from balance packages.** A package sets numbers; a switch adds or changes a rule. Why: so any switch can be tried with any balance.
- **New games take an options object** (`GameOpts`: `switches` now, `scenario` from the Phase 2 thread), agreed with thread 10 so the two builds don't collide.
- **Every clue is true.** Warnings under the clues switch are built from a list of deeds each plot keeps (who began it, who joined, who said no, who paid in). Stock lines are used only when the switch is off.
- **Recommendation, not a decision:** try People escalate and Warnings are clues first; A Pretender needs a coalition if Nicoteles keeps ending reigns; Blows can miss with Standard balance. Report: `docs/playtests/2026-11-22-switches.md`.
- **Two text bugs fixed by default**: a man leading his own plot, and the Take his place ending listing every way to lose. The standard digest in `tests/balance.test.ts` was re-pinned for these two lines only, and the test says so (the design council asked that it never be re-pinned silently).
- **Parked:** the council's feud record (V6) as a further switch, plots with a method and a moment, and `thread`/`cause` log fields set at write time once thread 10 adds them (`docs/later.md`).

- **Jacob kept the current plan for the first island test** (decision card, 2026-11-22): 8 cities and Aetna, routes in days, foraging and the four Carthaginian blocs, as `scope.md` says. The council's smaller first slice (V1, V3) is declined. Its other verdicts are unchanged.
## 2026-11-22 (art direction and flavour, thread 12)

- **Jacob asked for a full art, interface and flavour pass** ("go hard on art and UI and flavor"). It is UI and words only: no rule, number or engine sentence changed, and the 100-seed check matches the run before it (tyrannies 13, crashes 0). The art is placeholder-grade invention, like the portraits; real coin photographs stay parked.
- **Art direction written first:** `docs/art-direction.md`. The game is a museum catalogue of one reign: parchment and ink for the interface, struck silver for people, red-figure cup paintings for events, black-figure silhouettes for icons, tesserae and the meander for borders. Jacob owns it; every rule in it can change.
- **Faction colours unified with the coins:** the fallback portrait circles and the new faction marks use the coin colours (ruler and family blood red, rich sea blue, citizens olive, guard teal). Before, the fallback circles used other colours.
- **Events name a picture** (`art` in `data/events.json`): 22 emblems in a cup tondo cover all 52 events. No human figures yet (parked). A test checks every event has a picture that exists.
- **Flavour lives in `data/flavor.json`**: season lines chosen from what is true in the city, the chronicle's opening and closing lines, the title epigraph. Picked by a hash of the seed and the season, never the game's dice, so replays are exact. Two records are history (Heloris' saying, Diodorus 14.8.5; the coin legend ΣΥΡΑΚΟΣΙΩΝ, ANS 2015.1.1), carded in `docs/research/art-motifs.md`.
- **The sword overhead** reads only plots you have been warned of, so it can't leak a hidden plot. Why: the sword check must give warnings, never information the player shouldn't have.

## 2026-11-22 (the island, slice 1, thread 10)

- **The island is the default game in the browser; the citadel is a choice on the start screen.** Why: Phase 2 is the test target. The citadel game replays exactly as before (the standard digest test still passes unchanged).
- **Carthage's clock became Carthage's anger in the island game**, the same number, so every Phase 1 action and event that moved the clock still works, and the council reads it to choose war. No invasion roll at 10; armies land instead.
- **Carthage chooses a goal by bloc power each season** (Rebuild, Guard the tribute, War on the tyrant, Peace at a price, Quiet Libya) and takes two acts from its menu in that goal's order. If the Elders want something else, the people decide (after Aristotle). All thresholds are invention in `data/carthage.json`.
- **The Elders, the Hundred and the people of Carthage are tagged invention from a later description** (Aristotle wrote two generations later; Diodorus names only a senate for 397). Recommended by the design council (thread 11).
- **Your guard can march with the army, and then does not defend you at home.** The first link between the map and the sword. The fuller link (you or a named man leading in person, a keeper left in the citadel) is the council's "commission" recommendation, parked for Jacob.
- **Carthage's ships feed its armies in ports; yours eat from friendly towns.** Why: an asymmetry from the sea, and the reason Motya and Panormus matter.
- **Two rule numbers changed after the first runs, both because a rule never fired or ran away:** blocs below Uneasy recover a step each summer if nothing soured them (Libya was in revolt a third of every game), and war weariness (the Elders want peace after 8 seasons of war, the people after 12; wars never ended). Plague in a siege camp now needs 6 strength points, not 10 (it never happened). Not tuned to history.

## 2026-11-22 (the island, slice 2: towns that change sides, thread 10)
- **Done:** towns go over to a large army nearby (one roll a season per town, every modifier shown); a town that fears you may give in when your army arrives; fear fades one step each summer; an optional switch "Beaten armies can break" (off by default); the bots stop walking into battles they would likely lose, and the iron hand sacks Carthage's towns and towns that lean against it. The city table shows the chance a town goes over next season.
- **Decided:** the old rule (in war, every town with lean -1 or less went over to Carthage at once when its army outnumbered yours) is replaced by the roll. Why: it was all at once and showed no odds.
- **Decided:** Carthage's own towns (Motya, Panormus) never go over, following 14.48.1. Going over to you makes a town your ally, not yours.
- **Decided:** armies breaking is a switch, not a rule, because the handoff named it as Jacob's choice. With it on, about one Carthaginian army in five games breaks (careful bot); Himilcon's end can now fire.
- **Open:** the fear rule fires only in unit tests; no bot sacks often enough in the sweeps to test it (see handoff).

## 2026-11-22 (art thread, second round: dating and sound)

- **The chronicle names each year as Diodorus does** (the archon at Athens, and the Olympiad when there was one), from `data/calendar.json`, every line quoted from the saved Loeb text. Card: `docs/research/calendar.md`. Years 401 to 399 show none until Diodorus 14.19 to 14.40 is saved. The game's years start in autumn and Diodorus' in midsummer, so the line says "In Diodorus, the year ...", not a date.
- **Sound, made in the browser** (`ui/sound.ts`, no recordings): a plucked lyre in a Dorian scale for each new season, wind and water underneath (more wind in winter, cicadas in summer), a low drone while a known plot is at Rumors or Named, a pebble click when you act, a falling or rising phrase at the end. **Off by default**; a lyre button in the masthead turns it on, and the choice is remembered on that device. Why off: browsers block sound until you click, and sound that starts by itself annoys.
- **The island map is drawn as an engraved chart** (`ui/island-art.ts`, a drawing kit with no game logic): sea hatching and water-lines along the coast, specked land, hill strokes and Mount Aetna placed by eye, Natural Earth rivers with their usual ancient names (Halycus, Himeras, Symaethus), a compass, a cartouche; towers for walled cities, roofs for open towns, a palisaded hill for the fort, a ring of stakes for a siege, shields with a helmet or a palm for armies. The map thread (10) keeps the logic in `ui/island.ts`. Art thread, 2026-11-22.

## 2026-11-22 (the feud record switch, thread 09)

- **The design council's feud record (V6) is built as a sixth rule switch, "One feud record", off by default.** Why: the council made it its strongest consensus but left the choice to Jacob, and today's rival system stays the default until he picks.
- **What it does:** one dated record per person, never wiped; settlements pause a rivalry and keep its rank; one grievance starts at most one feud; rank comes from surviving you, and a second survival makes a Nemesis (once per man); an execution passes the feud to the nearest kin, said plainly; political rivals stay until something decisive happens. Titles come from the decisive chapter.
- **Two choices of mine, Jacob's to change:** a man becomes a Nemesis by survival only once (without this, one exile climbing back and forth counted as a new Nemesis each time), and a resumed feud keeps the paused rank, at most 3.
- **Not built:** one returning exile per city (needs the island's cities). Parked in `later.md`.
- **A counted side effect, not fixed:** political rivals who never drop off hold the cap of two, so fewer new ones rise. Report: `docs/playtests/2026-11-22-feud.md`.
- New count for the sweeps: people who became your Nemesis, counted once per man. The old "Nemeses" count adds every climb back to rank 4.
- **Painted figures in eight event pictures** (`ui/figures.ts`, red-figure style, invention): feast, assembly, wedding, hearth, arms, whispering, sickness, letter. The other fourteen stay emblems. Art thread, 2026-11-22.

## 2026-11-22 (the generated cast, slice 1, thread 13)
- **Invented people are generated, not hand-written, for the island's cities, Carthage's council and the hired captains.** Why: Jacob wants CK3-style numbers of invented people, each tagged; the island and Carthage need named men; hand-writing 165 people would be samey. The sourced cast of Syracuse is unchanged.
- **Every generated name is attested in a saved text, with its passage** (`data/names.json`, card `docs/research/names.md`). The people are invention. Names of the starting cast are never given to the living; a reserved list keeps off names that would be mistaken for real people of the decade.
- **The census is its own system**, a pure function of a random stream (`src/core/census.ts`). In a game it will draw from the game's one seeded stream, in island games only, so the citadel scenario stays byte for byte. Other systems read it through lookups (`censusLeader`, `censusCouncil`, `censusCaptain`, `censusAt`), agreed with thread 10.
- **Some women stay unnamed, as in the sources**, more often Carthaginians (no Carthaginian woman's name is saved). Their husband's or father's name tells them apart.
- **Births, deaths, marriages and heirs within the decade are in; generations (playing an heir) stay out**, per `scope.md`.
- **Not tuned to ancient birth and death rates** (CLAUDE.md): rough chances, counted for broken results over 1,000 decades.
- **Open:** women's names, the two late Punic names, how much of this the log should show (handoff questions).

## 2026-11-22 (the generated cast, slice 2: in island games, thread 13)
- **Every island game has a census, drawn from the game's one random stream at the start and stepped in the world step.** Why: one stream keeps replays exact; island games only, so the citadel scenario is untouched. Thread 10 agreed (its island tests replay rather than pin a digest).
- **The feed shows what changes who leads** (a head of a house or a captain dies, an heir takes over, a house ends) and keeps births, marriages and comings of age in the designer view. Why: about 40 births a decade would bury the season feed. Jacob's to change.
- **The census joins the broken-state check** of the 100-seed run.

## 2026-11-22 (the generated cast, slice 3: faces and a page, thread 13)
- **Generated people get mosaic portraits drawn in the browser by the editor's own code**, copied by `scripts/build-mosaic-runtime.mjs` into `ui/mosaic-runtime.ts`. Why: the people differ every game, so the faces can't be pre-made files; copying the editor's code keeps one source for the art style (thread 12's), instead of a second drawing of faces.
- **A view "The families" lists the invented cast in island games.** Why: 165 people need a place to be seen before thread 10 shows them on the map and in Carthage's council. Jacob's to keep or fold away.

## 2026-11-22 (missing source texts, thread 15)
- **Sources found later can be saved in this repo**, under `sources/`, as short exact quotes with their link and licence. Why: the phoenician-punic-world repo is read-only for this game. `scripts/verify-cast-quotes.mjs` now reads a file from this repo first and from that repo otherwise, and it now also checks `data/calendar.json` (7 more quotes, all found).
- **Saved:** Diodorus 14.19 to 14.40 (the three archon years 401 to 399 and every Sicilian line, from LacusCurtius, public domain); Cicero's Damocles story, 5.61 (short quotes from a copyrighted translation, as citations only); nine women's names from inscriptions and Livy. Cards: `docs/research/diodorus-401-399.md`, `damocles.md`, `punic-womens-names.md`.
- **Only quotes, not whole texts.** The cloud's network is closed except GitHub, and the web reader returns short passages. Enough for the three gaps; whole chapters wait for Jacob if ever needed.
- **Which Dionysius Damocles served: Dionysius I**, settled the same day from Cicero's Latin (5.57: tyrant 38 years, from age 25; 5.59: wives Aristomache and Doris of Locri; 5.61: "hic quidem tyrannus"). Livius.org's "Dionysius II" is wrong for Cicero. The story has no date, so its year in the game is invention.
- **No game data changed.** The calendar (thread 12), events (thread 06) and names (thread 13) stay with their threads.

## 2026-11-22 (Punic women's names in the generated cast, thread 13)
- **Nine Carthaginian and Phoenician women's names join `data/names.json`**, from the source-search thread's card (`docs/research/punic-womens-names.md`). The game writes the scholars' forms plainly (Am-'ashtart as Amashtart, and so on); those spellings are invention and the records keep the scholars' form. Why: until now the saved texts gave no Carthaginian woman's name, so 60% of Carthaginian women were unnamed and the rest all Amoashtart.
- **Unnamed Carthaginian women drop from 60% to 35%** (`naming.unnamedWomen.punic`). Invention, Jacob's to change.

## 2026-11-22 (art thread 12: the last three Diodorus years)

- **Done:** `data/calendar.json` now names 401 (Exaenetus, 14.19.1), 400 (Laches, with the Ninety-fifth Olympiad, 14.35.1) and 399 (Aristocrates, 14.38.1), quoted from the excerpts the source-search thread saved (`sources/diodorus/book14-19-40.loeb.excerpts.txt`). Every year of the decade now has its Diodorus line. `docs/research/calendar.md` updated. Checks: 68 tests pass; 100 seeds in both scenarios, 0 crashes, 0 broken states; 257 quotes checked, 0 not found.

## 2026-11-22 (a proper web app, step 1: thread 17)
- **The browser game stays TypeScript with no UI framework; Vite replaces the hand-written esbuild script next.** Why: screens are already plain functions tested headless, every thread can add to them, and Godot is the long-term home (Jacob), so the browser UI should stay cheap. Plan in `docs/architecture.md`.
- **The engine's purity is now tested** (`tests/core-boundary.test.ts`) and **conformance replays can be exported** (`npm run replays`) for a later port. Why: Godot is the goal; a port is checked by replaying the same games.
- **Open:** which Godot route (translate or embed), for later.

## 2026-11-22 (council and secrets switches, thread 14)
- **Two new rule switches, both off by default: "Your council argues" and "Secrets and leverage".** Why: Jacob's wish for CK3-style interactions and Varys or Littlefinger rivals; the research proposals 4 and 6 (`docs/game-research.md`), parked in `docs/later.md` for Jacob to pick, are built only as switches, like the earlier ones, so nothing changes until he turns them on.
- **Which invented townsman hides what is decided from a hash of the seed and his name, not the game's dice**, so turning the switch on doesn't shift the island's census. Same seed, same answer, every time.
- **The council rolls no dice.** What a man says follows from state, so a player can learn whom to trust.
- **Open:** see the questions in `docs/handoff.md` (how hard secrets should push political rivals, the council on events, women's seats).

## 2026-11-22 (island and Carthage events, slice 1: thread 16)
- **The island gets its own event library, `data/island-events.json`, run by the same engine.** `src/core/island-events.ts` adds conditions on towns, armies and Carthage, parts played by towns, the generated cast and Carthage's named men, and effects on towns, armies and Carthage's council and stores. Why: the court's 52 events never touch the map; the island needed its own stories without a second event system.
- **Island events have their own draw each season (one, sometimes two; at most two open), only in island games.** Why: so the court's intrigue is not crowded out, and so citadel games draw exactly the same dice as before (the standard digest and the 100-seed counts are unchanged).
- **History arrives as conditions, never dates** (council V8), and a test fails if an island event has a date window. What Dionysius did is one choice, marked as his.
- **Slice 1: 18 events** (14 from Diodorus, 4 invented) on treachery at the gates, the mole to Motya, siege engines, the sack of a Punic town, Greeks who fought for Carthage, the first man on the wall, ships caught on the beach, supply, cutting Carthage's foragers, the grain convoy, fever in camp, plague in the Punic camp, Himilcon's bargain, mercenaries paid with Leontini, Carthage buying a captain, the Campanians courted, the allies' harvest and the goddesses' temple. Four new emblems.
- **Battles now leave a flag (`battleWon`, `battleLost`)** so events can follow a defeat. Logged only in the state, not the chronicle.
- **Open:** see the questions in `docs/handoff.md`.

## 2026-11-22 (the Damocles banquet event, thread 07)
- **The Damocles story is an event, not a fixed scene.** Hanging the sword is the sourced choice (`history: true`) among three; the game never forces it. Why: events offer what Dionysius did as one choice, per the events decision.
- **Which Dionysius stays open in the game.** Both modern readings are quoted; Cicero 5.57 would settle it and is not yet saved (`docs/later.md`). The event's dating (from Spring 404) is invention for this decade either way.
- **A refusal is not forever.** Under "Warnings are clues", a man who said no can join the same plot later after a new wrong; the deeds list records both, so every clue stays true.

## 2026-11-22 (a proper web app, step 2: thread 17)
- **The browser game builds with Vite 8 and `vite-plugin-singlefile`** into the same single page; `npm run dev` gives a live-reloading page. Why: a standard build with a dev server, while the Artifact link still gets one self-contained page.
- **UI restructures are checked by a scripted walk-through** (`npm run walk`) that must record identical pages before and after. Why: "behaviour identical" needs a check, not a promise.

## 2026-11-22 (island and Carthage events, slice 2: thread 16)
- **19 more island events**: Rhegium and Messana, Heloris and Croton, the Sicels (Agyris, Taurus, Archonides, the Sicel lords), embassies and defections, and four rumors from Carthage's council that you can meddle in with silver or words. Why: the coordinator's brief and the paper test's wish for factions that act on their own and rivals you can work against.
- **Rumors from Carthage use the generated councillors** (a judge of the Hundred, a merchant of the Elders, a dockyard speaker) as named parts, so Carthage's politics have faces. They are tagged invention: the blocs come from Aristotle, written decades later.
- **Italy and the Sicels stay names only**, as `scope.md` says. Their events act through your towns, armies and Carthage.

## 2026-11-22 (Damocles event updated, thread 07)
- **"A sword on a horse-hair" is now settled on Dionysius I.** It quotes Cicero's Latin 5.57, 5.59 and 5.61 (saved by PR #30) and keeps Livius.org's Dionysius II reading as a disagreement. Only the timing is invention. Five more court stories from the same passage are parked in `docs/later.md`.

## 2026-11-23 (five Cicero court stories as events, thread 07)
- **Five more events from Cicero, Tusculan Disputations 5.58 to 5.63** (six records; the Pythagoreans story has a follow-up). Built at the coordinator's request under Jacob's green light for the week. Each gives what Dionysius did as one choice among three.
- **The daughters become "the women of your house".** Dionysius' daughters could not be grown in 405 to 395, so the barber event changes who learns the trade; the change is listed on the event and the card.
- **Standard digest re-pinned** (verified: without the six records the old digest matches).
- **Restored work that PR #32 undid by accident.** Its squash merge came from an older base. It deleted the saved Cicero Latin (`sources/cicero/tusculan-5-57-63.latin.txt`, from PR #30) and put the Damocles event and card back to their "both readings" state (PR #31). Both are restored here from their own commits.

## 2026-11-23 (a proper web app, step 3: thread 17)
- **The UI is laid out as `ui/app/`, `ui/views/`, `ui/components/`, `ui/lib/` and `ui/styles/`**, and `ui/main.ts` only starts the app. Why: one 470-line file held every screen and every click; now a screen lives in its own file. Done in one step while no other thread had UI work open, so the moves happened once.

## 2026-11-23 (secrets softened, fight-back added, thread 14)
- **With Secrets on, a held secret counts half toward influence, and a political rival at rank 2 or more has a scheme to find (one per game at the current setting).** Why: Jacob ("You decide", passed on by the coordinator) wanted rivals stronger but not twice as deadly, aiming at about 40% patron depositions. Result: 40% citadel, 27% island (30% and 22% without the switch). Not tuned to history; this is game feel.
- **Fight back: Buy back a secret, and exposing a blackmailer makes his holds worthless.** You learn who holds your secrets when he demands, tells, or is overheard by your watchers. Behind the secrets switch, off by default.
- **Handoff questions, decided for story:** keep all start secrets; seat lists stay men-only (Seat a counsellor takes anyone); the council on events stays parked in `docs/later.md`.

## 2026-11-23 (island events follow-ups: thread 16, decided by the coordinator on Jacob's "you decide")
- **New switch "A bought retreat disgraces the general"** (`bargainDisgraces`, off by default): if you take Himilcon's bargain, he comes home in disgrace and Carthage counts the army as lost, so he may starve himself, as Diodorus says (14.76.4). Why: without it his end never fires.
- **New switch "Rumors can lie"** (`falseRumors`, off by default): about one in three rumors from Carthage is false (`rumors.falseShare` in `data/island-events.json`). A false rumor changes nothing in Carthage. Two seasons later, word comes whether it was true. Each rumor says so when it arrives.
- **Court events that repeat the island's own stories are hidden in island games:** "The mercenaries' demand" (the island has "Pay in land") and "Carthage's secret offer" (the island has "A bargain by night"). Events can now carry `"scenario": "citadel"`.
- **Four more siege events,** mostly for the defender: a sally from the walls, talk of surrender in a besieged town, walls fallen down (Messana, 14.56.4), and Carthage's fleet in the Great Harbour (14.62.2). A careful player now meets about 1.2 siege events in a war game, up from 0.8. The simple bot meets about 0.3, because it rarely fights.
- **Engine:** an effect can carry an `if` condition; conditions can check `switchOn` and `switchOff`.

## 2026-11-23 (the ball-game killings, thread 07)
- **Kept as harsh as Cicero tells, with a cost.** The coordinator decided on Jacob's "You decide". Killing both men lowers the mood of the family and of the rich families, makes plots harder through fear, and turns any living kin of the dead into Bereaved enemies. Tested in `tests/events.test.ts`.

## 2026-11-23 (a proper web app, step 4: thread 17)
- **Clicks go through one listener, set up once; each screen exports its handlers keyed by `data-` selectors.** Why: the old wiring re-attached every handler after every redraw from one function that knew every screen; now a screen's buttons and what they do sit in the same file. Behaviour is unchanged (walk-through identical).
- **Exposing a blackmailer has a cost** (later the same day; the coordinator decided on Jacob's "You decide"): he tells the city his worst secret about you as a parting shot, at about half the harm, and his kin and faction turn colder. Why: so buying silence stays a real choice. Behind the secrets switch.

## 2026-11-23 (assumptions council, thread 18)
- **Done:** a five-seat council judged the project's working assumptions (`docs/council/2026-11-23-assumptions-council.md`). Advice and defaults only; nothing in the game changed.
- **Decided by the council (taste and scheduling, reversible):** a "First island test" preset, listed first but not the engine default (Reap what you sow, Warnings are clues, Blows can miss, Chronicle as story, Beaten armies can break); a verdict prompt at season 10, then play on if you like; keep 405 to 395; no difficulty tuning before Jacob plays; fixes and the test pass before any new feature this week; every PR rebases on main before merging. The open thread questions in `handoff.md` default to what the game does now.
- **Open, Jacob's:** when he will play the first island test; whether he can lead the army himself (or send a named man) as a switch.
- **Jacob answered (2026-11-23):** he will play the first island test in one sitting before Wednesday morning (2026-11-25), on the First island test setup, judged at season 10.
- **Jacob answered (2026-11-23):** yes, you can lead the army yourself or send a named man, built as a switch to try (off by default). If you go, you name a keeper of the citadel, and plots at home get easier while you're away. This moves the "commission" from `later.md` into the build as a switch.

## 2026-11-23 (two-day plan, assumptions council round 3, thread 18)
- **Done:** the council's plan for the usage through Wednesday morning (`docs/council/2026-11-23-two-day-plan.md`): eight streams, one thread each, ranked; freeze and republish Tuesday about 18:00 UTC; the army switch has a Tuesday 12:00 UTC cut-off and goes beside the test preset as an unticked checkbox, not inside it (3-2).
- **Open, Jacob's:** whether to delete stale branches such as `claude/project-thread-jmqrof` (merging one by mistake would delete about 9,000 lines). Left alone.
- **Part two of the plan (Jacob: "be ambitious and creative"):** eight ambitious bets beside the test build, all published to a separate Workshop page and never to the test link: the story museum, change the past, grain and the sea, great works, dinners, the other shore, exile and return (needs Jacob's change to scope.md), the Long Game on paper. Others parked in later.md.
- **Jacob answered (2026-11-23):** yes, build "exile and return" as a scenario. Added to `scope.md` (Phase 2, separate scenario, off by default, Workshop page only). Bet B7 of the two-day plan can merge, after the Tuesday freeze.

## 2026-11-23 (test build, stream 1, thread 19)
- **Done:** the "First island test" preset (listed first, recommended; island, Reap what you sow, Warnings are clues, Blows can miss, Chronicle as story, Beaten armies can break), the season-10 verdict, "Copy my game" with `npm run replay-save`, the island first-season guide, the "what to watch" note.
- **Decided (small calls):** the verdict also appears if the reign ends before season 10; it can be skipped; answers are stored with the save, not in the game state, so they never change play. The preset's digest is pinned and changes only with a logged line.
- **Fixed:** the story chronicle's logged text was always "A quiet season." (off-by-one season). Changes logged text only with that switch on; the Standard digest is unchanged.

## 2026-11-23 (test build, streams 2 and 3, thread 19)
- **Done:** ten-season counts and the story sweep; report in `docs/playtests/2026-11-23-ten-seasons.md`; three peacetime island events from Diodorus 14.14 to 14.15, as conditions, not dates.
- **Decided (small calls):** fix the quiet early map with events, not by moving the start date or by tuning; the preset's digest re-pinned for the new events and the informer line (Standard digest unchanged).
- **Open:** the same opening every seed and arrests that end stories (report, items 1 and 2) are Jacob's to weigh after his test.

## 2026-11-23 (Phase 3 on paper, thread 25)
- **Done:** `docs/phase3-draft.md` (draft) and five start dossiers, `docs/research/start-480.md`, `start-466.md`, `start-357.md`, `start-317.md`, `start-289.md`. Bet B8 of the two-day plan. Paper only; no scope change, no game code.
- **Picked in the draft, all reversible and Jacob's to change:** two speeds of play you choose, with triggers that pull you back to the court; heirs inherit a claim, a name and a ledger, never offices; you may play anyone in your circle; real people born after a start are not forced in, the census may make an invented man in the same station; the world stops at 264.
- **Open, Jacob's:** the seven questions at the end of the draft (also in `handoff.md`).


## 2026-11-23 (the story museum, bet B1, thread 21)
- **Done:** `npm run museum` plays 400 island games each for the careful, patron and iron-hand bots on the First island test preset, finds story shapes in each log (`data/story-shapes.json`, 23 shapes, all invention), scores them, writes `docs/playtests/museum/report.md`, and binds the ten best and ten dullest reigns as chronicles in `dist/workshop/museum.html`, published on the Workshop page. Safe to rerun: the same seeds write the same files.
- **Decided (thread, small and reversible):** the score is a reading aid, never a target. Each shape adds its weight at most twice a game, each person with a thread of three or more beats adds half a point (up to four), dull shapes subtract. Weights are guesses in the data file, to be changed freely.
- **Decided:** one Workshop artifact for all eight bets (https://claude.ai/artifact/BVQogSjtUF5DRXKQ9u5VNr). Its hub (`tools/workshop/index.html`) lights each bet's entry once that bet's own page exists beside it, so no bet edits another's page.
- **Done, report only:** the Dionysius bot (`src/core/dionysius-bot.ts`, card `docs/research/dionysius-bot.md`), whose priorities follow Diodorus 14.7 to 14.47, each quoted. It is not in `BOTS` and nothing is tuned toward it.
- **Open, Jacob's:** see the museum questions in `handoff.md`.

## 2026-11-23 (change the past, thread 22, Workshop bet B2)
- **Done:** `src/core/fork.ts` loads any recorded game at the start of any season, lists the choices you made in words, and rewrites one (another answer to an event, an answer to one you left open, or an action left undone). After the change it can stop (you play on), keep everything else you did (matched by meaning: the same event if it fires again, the same man's request), or keep that and let the careful bot finish. `compare` lays two histories side by side: the season they part, the first thing that went differently, endings, the city's government, whose fates differ, and your dice after the split. `npm run debrief -- <save>` writes the hidden rolls and the three changed answers that changed the most; `--sweep 100` is the branch check.
- **Done:** a Workshop page, `ui/past.html` (built with `npm run build -- --page past`): the whole game plus a "Change the past" view, a button under the ending stele, and a box to bring in a game copied from the test page. Published as `past.html` on the shared Workshop artifact, never at the test link.
- **Decided (small, reversible):** Workshop pages add screens through `ui/app/extras.ts`, a list the shell reads. The test page registers nothing, so its 110-page walk-through is identical before and after.
- **Found:** one changed answer changes the ending in 50 of 100 games, but the dice also reshuffle after the change. Shown, not fixed; "fixed fortune" parked in `later.md`.

## 2026-11-23 (army thread 20, stream 5)

- Built "Lead the army yourself" as switch `commission`, off by default, offered beside the First island test preset and not inside it. Why: Jacob chose it as a switch to try; outside the preset his first verdict stays traceable.
- You lead by default in the choices; the general and named men are the alternatives. Why: Diodorus has Dionysius take the field in person (14.72.1, 14.95.3).
- Absence costs: plots +1 while away, the keeper's loyalty in your defense, armed citizens +1 to plots with a citizen in them. Being there pays: +1 in battle. Why: the sourced danger at home (14.64.3-4; Polyaenus 5.2.4) and the council's verdict V2. Sizes are invention and untuned.
- With the switch, the generalship is friction, not a gate: passing over the elected general costs 1 citizens' mood and 1 of his opinion (council V2, "unlawful, not forbidden").
- Parked (later.md): purposes for commands, a commander turning on you, petitions while away.

## 2026-11-23 (dinners as the stage, bet B5, thread 24)
- **Done:** the switch "Dinners as the stage" (off by default; Workshop page only): the Give a dinner action, the couch of honour, 15 moments, 4 table choices, friendships and quarrels that change recruiting, a research card, 100-seed counts in both scenarios, and three sample dinners.
- **Decided (small calls, all invention, all behind the switch):** no roll for a dinner; at most one moment for each of the three parts of the evening, and at most one choice put to you per dinner; strong wine costs 2 silver; the couch adds 1 influence; the table panel never shows hidden plots or grudges.
- **Open, Jacob's:** women as guests; whether the dinner replaces the feast; rival hosts (in `later.md`).

## 2026-11-23 (test build, stream 4, thread 19)
- **Done:** the story chronicle tells repeated business once, varies repeats ("Again", then a count), names who remembers a grudge, drops bracketed numbers and family noise. Test: no sentence more than twice in ten seasons over 20 seeds.
- **Decided (small call):** the generated families' births and heirs stay in the families view, not the story; their deaths are one line a season. Preset digest re-pinned (logged chronicle text only).

## 2026-11-23 (test build, stream 6, thread 19)
- **Done:** a "This season:" line on the season and island screens; the battle forecast (both sides' modifiers and chances) before you send the army.
- **Decided (small call):** no cuts to the season screen's words before the review; the word count is reported, not trimmed.


## 2026-11-23 (dinners follow-up, thread 24)
- **Decided (taste calls delegated by Jacob):** wives and sisters can be guests (the sources are silent; noted on the card). The feast stays beside the dinner. Rival hosts stay parked.
- **Done:** fetched the Greek of Diodorus 15.6 from the Perseus Digital Library's GitHub (Oldfather's Loeb Greek, CC BY-SA 4.0) and saved it. Added Philoxenus and the quarries as the dinner moment "Your verses". It comes only in peace, as Diodorus 15.6.1 sets it, and the pardon follows a season later. The English is the game's own, marked as such.
- **Open:** a published English translation of Diodorus 15 to check that rendering against. LacusCurtius and Perseus are blocked from the cloud.

## 2026-11-23 (great works, bet B4, thread 23)
- **Done:** switch "Great works" (off by default, Workshop page only): the Epipolae wall, the arms workshops and the great fleet as objects built over seasons, with labour, overseers, silver, food and Carthage's anger; research card `docs/research/great-works.md` with every quote opened in the saved Loeb text; 100 seeds on and off, 0 crashes.
- **Decided (small calls, Jacob's to change):** all costs and season counts; the bots build in Diodorus' order (wall, arms, fleet) and halt a work unpaid for two seasons; switches marked `workshop: true` show only on a Workshop build.
- **Done after the island stream merged:** the great fleet makes the interception roll need 4 instead of 5 and stops Carthage's blockade of your besieged ports.
- **Open:** the taste questions in `docs/handoff.md`.

## 2026-11-23 (determinism fix, thread 19)
- **Fixed:** dice drawn inside a sort comparator made replays depend on the JavaScript engine, so "Copy my game" could not reproduce a browser game in Node. Draws now happen before the sort. Standard and preset digests re-pinned for this reason only. A test guards it.
- **Changed in other threads' tests (said here because they are theirs):** `tests/dinner.test.ts` (couch test follows the current holder) and `tests/works.test.ts` (threshold 20 to 15 finished works).


## 2026-11-23 (three-lens review of the test build, stream 7, thread 19)
- **Done:** report-only review at 1280 and 390 (`docs/playtests/2026-11-23-review.md`), every item marked cheap or costly, top five starred. The five starred items were cheap breakages and are fixed: the grudge line names the man ("<name> has not forgotten: you…"), Carthage's council reason groups blocs that agree, Send the army preselects "spare it", the "This season" line says where your own army is, and a second unknown plot is titled "A second plot".
- **Re-pinned:** Standard digest 2a992b0770170009, preset digest fda5fb102c1a022a. Only log wording changed; the 100-seed summaries (Standard and preset) are identical before and after.
- **Open:** every unstarred item in the review waits for Jacob's pick after he plays.
## 2026-11-23 (grain and the sea, thread 26, Workshop bet B3)
- **Done:** switch `convoys`, "Grain and the sea", off by default, island only: convoys a season at sea (bought grain, the fleet's grain, allies' surplus, grain to the army, Carthage's grain and mercenary pay), winter storms, the existing interception roll for catches, contractors from the census who may skim or sell, and an audit action. Workshop page `grain.html`. Card `docs/research/grain-and-sea.md` (Diodorus 14.47.7, 14.55.2-5, 14.63.4, 14.64.1, 14.96.1, 14.103.2; Polyaenus 5.2.21 and Cicero, Verres 2.3.24 as labelled later parallels).
- **Decided (small, reversible):** with the switch on, "Buy grain abroad" sends a convoy instead of landing grain at once, and Carthage's port feeding becomes a convoy. Without the switch nothing changes (digests untouched). Not offered beside the First island test preset, so the frozen test link is unaffected.
- **Open (Jacob's):** whether a season at sea is too slow; whether the audit should cost goodwill when it catches a cheat. Counts in `docs/playtests/2026-11-23-grain-and-sea.md`.

## 2026-11-24 (Carthage's chronicle, bet B6, thread 27)
- **Done:** switch `carthageChronicle` (Workshop only, off by default): the decade told from Carthage's side, read from the log alone, every sentence footnoted to its log line; Workshop page `shore.html`. Paper only: the voices sample (friendly Philistus, hostile Timaeus, three seeds) and a card on both historians.
- **Decided (taste calls delegated by Jacob):** the year frame is the suffetes' dating formula (later evidence, marked as such); the chronicle never says "you"; it uses only log lines you saw, plus births, deaths and heirs in Carthage's own houses; the one sentence naming Baal Hammon and Tanit is marked invention on the card. Engine untouched: the switch only adds a view, and the log is identical on and off.
- **Small shared change:** `ExtraView.when(g)` in `ui/app/extras.ts` (test page unaffected).
- **Open:** the questions in `docs/handoff.md`; the English Loeb of Diodorus 14.77.1 to 14.77.3 is still not saved (the game renders the Greek itself).

## 2026-11-24 (Carthage's chronicle follow-up, thread 27)
- **Decided (taste calls delegated by Jacob):** the solemn plain voice stays; side by side stays a button; the voices idea, if built in Phase 4, shows two historians side by side; the suffetes frame stays, marked as later evidence. No rule changes, so no switches. Details in `docs/handoff.md`.

## 2026-11-24 (exile and return, bet B7, thread 28)
- **Done:** switches `exile` ("Fallen, not finished") and `exileStart` ("Begin fallen"), both Workshop only, off by default, island only. A fall becomes an exile: refuges, patrons, hired men, friends inside, a ruler who acts on a visible list, a hunt that warns three times before it strikes, and a strike for the city whose three outcomes show before you commit. Kills and a decade in exile still end the game. Workshop page `exile.html`. Card `docs/research/exile.md` (Diodorus 13.63, 13.75, 14.7 to 14.10, 14.58, 14.61, 16.6 to 16.10, every quote checked).
- **Decided (taste calls delegated by Jacob, all numbers in `data/exile.json`):** the strike bands, the refuges and their prices, the ruler's order of acts, the hunt's pace, Entella as the Campanians' town, and Carthage's council as an invented patron. Switches may now name the switches they `require`. The Workshop can offer a switch without ticking it (`__WORKSHOP_OFFER`).
- **Small shared changes:** actions can be marked `exile` (shown only while you are in exile, and the usual actions hidden then). Event roles can ask for `where`, `kinInCity`, `usurper` and `sworn`. The sim prints an exile line when the switch is on. With the switch off the digests are unchanged.
- **Open:** a gender field for people, and whether the hunt should be harsher (both in `docs/handoff.md`).

## 2026-11-24 (exile follow-up: pronouns and the hunt, thread 28)
- **Decided (taste calls delegated by Jacob):** people get a sex in the data (`"sex": "f"` on the cast's four women; census people already had one). Texts can use `{his:role}`, `{he:role}`, `{him:role}` and `{himself:role}`. No state change and no rule change. The fire grudge now says "her house" for Aristomache.
- **Changed (exile switch only):** lying low sets a hunt back three times at most, and moving after you are Named drops the hunt a step instead of ending it. The exile bot reacts only when a strike could kill. 100 games: 45 hunts struck, killing 15 times.
- **Re-pinned:** Standard digest 47fe46af89063851 and preset digest a13b4b4e66093c27, for the "her house" wording only (checked by a log diff of 30 games). The frozen test link was not rebuilt.

## 2026-11-24 (test-build freeze, stream 8, thread 19)
- **Done:** the first island test build is republished at the test link (artifact 8KqQzj6x3QrXRjQKzVZNK4, version 19), built from main after PR #61. Checks on that main: 167 tests pass; 100 seeds Standard and 100 on the preset, 0 crashes, 0 broken. The preset's 100-seed summary is the same as at the review (no bet leaked into it).
- **Decided (small call):** "Dinners as the stage" and "Grain and the sea" are now marked Workshop switches, so the test link shows only the test's rules, as the two-day plan says. Their Workshop pages offer them ticked as before (checked in Chromium).
- **Changed:** `docs/handoff.md` now keeps only what is open; what each thread built moved word for word to `docs/handoff-archive.md` (checked line by line: nothing lost). Three open questions that sat inside built notes are listed together.
- **Open:** publish nothing to the test link until Jacob reports on his game.

## 2026-11-25 (thread 30: the whole game, your own history, the tyrant campaigns)

- **Done:** `docs/full-game.md`, at Jacob's request ("I want the full, all the mechanics, all the vision"): every system of the whole game with where it stands (playable, switch, drafted, new, later), "Your own Syracuse" (the open playthrough), and six tyrant campaigns (Gelon, Hieron I, Dionysius I, Dionysius II, Agathocles, Hieron II), each with a start, map, cast, challenge, signature rule, three marks and an epilogue. New facts carded in `docs/research/tyrant-campaigns.md` (quotes checked word for word against the saved texts).
- **Proposed design rule (Jacob's to accept):** a campaign is a start, a charge, a signature rule and an epilogue, all data; no campaign has rules of its own. Every signature rule is a general rule behind a switch, off by default. Why: each campaign then builds the open game, and nothing is scripted.
- **Not decided:** nothing moves into scope. Campaigns and the open game are Phase 3 work after the Phase 2 gate. The eight questions at the end of `docs/full-game.md` are Jacob's.

## 2026-11-25 (a thousand reigns: AAR batch, thread 29)
- **Done:** `npm run aar-runs` (`scripts/aar-runs.ts`), a harness only: 1,008 island games (720 with all 17 switches on across the five scripted players, 144 beginning in exile, 144 on the First island test preset), a dossier for each game and numbers across all of them. 0 crashes, 0 broken states. Report with ten after action reports and findings: `docs/playtests/2026-11-25-aar/report.md`.
- **Decided:** no rule changes. The bugs found (a feud you inherit against yourself when you execute your own kin, a wound's wrong reason line, a duplicated plot member, a capital in mid-sentence, "him" for women) are reported, not fixed.
- **Open (Jacob's):** the five questions at the end of the report, also listed in `docs/handoff.md`.

## 2026-11-25 (council after the 1,000 games, thread 31)
- **Done:** a five-seat council on the AAR batch, the whole game and what Jacob hasn't asked for: `docs/council/2026-11-25-after-the-thousand.md`, statements and votes in `docs/council/2026-11-25/`. A recount script, `scripts/purge-recut.ts` (no rule changes; deterministic).
- **Decided (advice, small calls):** no change to the frozen test link before Jacob plays; plain bug fixes may merge to main once the frozen commit is tagged; text variety next; counts before any change to Carthage, exile returns or purges. The "purges pay" figure is mostly reign length (alive at season 20: 25% to 45% across execution bands, small samples).
- **Open (Jacob's):** the recommended switches ("The purse runs dry", a varied opening, "Carthage answers what you do"); sorting the switches and the eight bets after his game; deleting stale branches.

## 2026-11-25 (council fixes, part 1: bugs, thread 31)
- **Done (Jacob: "Do all the changes"):** you are left out of a dead man's kin when you execute him, so the feud and the grudge go to his real kin (and, with the feud switch off, an avenger can now appear at all); he or she in the feud, refusal, secret and homecoming lines; a wound's reason line says why a blow that could take an office only wounded; the plot leader is no longer listed again under "With him"; lower case after "Meanwhile," and "Again," for more opening words; "21st", "22nd", "23rd" instead of "21th"; "you chose not to" instead of "you chose to do not"; the family naming an heir who is already a political rival makes him rise, not "become" one again; a man who has fled or is held can't lend you silver; when a man you hold a deadly secret over takes your place, the ending says the secret bound his tongue, not the city; the "general home too popular" shape now matches the commission's line. Test file `tests/council-fixes.test.ts`.
- **Re-pinned:** Standard digest 153e5331210365ac and preset digest 489e7bfc4ee22b8a, for wording only (a log diff of 60 games shows the same lines in the same order).
- **The frozen test link is unchanged.** Pushing a tag was refused from the cloud; main's commit 26744da holds the same code as the frozen build (it differs from the build's own commit 9bc0671 only in docs), so replay Jacob's save on 26744da (`git worktree add ../frozen 26744da`).

## 2026-11-25 (council on Solium Infernum, thread 32)
- **Done:** a council on what to take from Solium Infernum (2009 and the 2024 remake), researched from the 2009 manual, reviews and guides: `docs/council/2026-11-25-solium-infernum.md`. Run in one session arguing the five seats, not five separate sessions (said in the doc).
- **Decided (advice only):** nothing built, nothing into scope, nothing on the test link. Top three, each a switch off by default for after Jacob's game: "Quarrels with terms", "A charge first", "Each faction names its enemy". No change for orders per season (already three). Against copying simultaneous hidden orders (fights warnings before the blow) and champion duels (not Greek).
- **Open (Jacob's):** the three questions at the end of the council doc. Parked ideas in `docs/later.md`.

## 2026-11-25 (council fixes, part 2: quieter exile, varied wording, thread 31)
- **Done:** with the exile switch, the hunt's warning is said in full when it reaches a new stage or a new refuge, and otherwise one of several shorter lines keeps it in view (`data/exile.json` `huntQuiet`). The worst repeat in 144 begin-fallen games fell from 14 to 6, with the same endings. A friend seized after the first varies its second sentence, and a patron who paid you in an earlier exile gets a shorter line, so its source is cited once. Lines refer to the refuge by its short name ("Entella", not "Entella, among the Campanians name…").
- **Done:** `src/core/vary.ts` chooses wording by a hash of the seed, season and line, never with the game's dice, so replays stay exact. `data/wordings.json` holds extra sentences added after lines that repeat: striking coin, the levy on the rich, a rival's rumors (from the third, "X is at it again"), the guard for sale, council accusations, the feud oath, Carthage's trade, petitions from the third ask, unanswered petitions, a following. The first sentence never changes, so the chronicle, story shapes and tests still find it. Log entries keep the plain line as `stock`, which the story chronicle reads and counts. Seven more stock "Whispers" lines in `data/warnings.json` (one draw either way).
- **Not done:** the leading sentences of these lines are still written in code; only the varied parts moved to `data/`.
- **Re-pinned:** Standard digest 8a235434c7a7309b and preset digest 8d9ccb179fc0ce4a, wording only (60-game log diff: same lines, same order).

## 2026-11-25 (council fixes, part 3: two switches and the floor line, thread 31)
- **Done:** switch `purseDry`, "The purse runs dry" (Workshop, off by default): once the rich families are Rebellious, each coin strike or levy yields 1 silver less than the last, and their purses refill by 1 every four seasons (knobs in `data/switches.json`). Across 100 iron-hand games with every other switch on, the highest silver held averages 8.4 with it and 16.3 without; 29 and 23 survive; 0 broken either way.
- **Done:** switch `variedOpening`, "A different first year" (Workshop, off by default): in the first four seasons every eligible event weighs the same, and a draw with only one event on offer may bring nothing. On the preset with the careful bot, "A general's offer" opens 60 of 100 games instead of all 100, because in the island's first season it is the only island event that can fire. The brother of Demarchus' grudge stays.
- **Done (no rule change):** when a faction at the bottom would sour further, the log says once a year what that costs: "can think no worse of you. Rebellious, they put their weight behind any plot against you" (true: `factionTurn` in `src/core/ai.ts` backs plots at Angry or below).
- **Re-pinned:** Standard digest 5c34f854e2f89991 and preset digest 515cdfe37a928f0b, for that added line only (60-game log diff: 226 added lines, nothing else changed).

## 2026-11-25 (council fixes, part 4: checks, debrief plan, branches, thread 31)
- **Done:** `npm run sim` prints two warn-only lines (never failing, nothing tuned to them): the visible line said most often in a game, and "costs that changed nothing" (counter `floorHits`: a faction already Rebellious asked to sour further). `scripts/verify-cast-quotes.mjs` now walks every data file (it had missed `data/census.json`) and runs as `npm run verify-quotes`: 415 quotes, 0 missing.
- **Done:** `docs/playtests/first-island-test-debrief-plan.md` (what a thread does with Jacob's save) and `docs/branch-list.md` (all 32 old branches checked on a full clone; every tip is a merged PR's head; the "deletes 9k lines" worry came from a shallow clone and is wrong). Nothing deleted.

## 2026-11-25 (customs from the sources, thread 33)
- **Done:** `docs/research/customs.md`, 25 attested customs, institutions and anecdotes (Syracuse, Sicily, Carthage, about 480 to 264 BC), ranked by fit, each cited, graded for how well attested, and given a game hook. Checked against `data/`, `design.md`, `full-game.md` and the switches; what the game already has is listed and skipped.
- **Decided:** nothing for the game. Research only, for Jacob to pick. The Ear of Dionysius is marked later legend.
- **Open:** Plutarch's *Timoleon* and Justin 19-21 were read online, not saved (`docs/later.md`).

## 2026-11-26 (AI testers' first impressions, thread 34)
- **Done:** after Jacob found the first island test overwhelming, five AI tester lenses walked the frozen build (commit 26744da) at desktop and phone width: `docs/playtests/2026-11-26-ai-first-impressions/findings.md`, with three screenshots. One session wrote all five seats (said in the doc).
- **Found:** the first season screen shows about 1,680 words, 88 buttons, 37 actions (11 greyed) and a bit over four screen heights; events are printed twice; "See Dangers" points to a column named "Plots against you" on desktop.
- **Decided:** nothing. Report only; the game and the test link are unchanged. Seventeen suggestions ranked, top five starred, for Jacob to pick.
- **Added the same day:** Jacob's own notes (mood levels, agendas, who is important, government types), each checked against the build. Found: in this build Democracy and Oligarchy are labels with no effect of their own; only Tyranny changes play. Whether to give them effects is Jacob's rules call.

## 2026-11-26 (debrief of Jacob's first island test, thread 19)
- **Done:** his game replayed exactly on the build he played (digest matches); his in-play notes and answers quoted word for word; debrief report with his moments lined up against the log, the bot numbers, a three-lens review and the decisions to make (`docs/playtests/2026-11-26-jacob/`).
- **The gate:** not passed, in his words ("tbh not much. No one or nothing stood out.").
- **Found, not fixed:** "The cavalry come home" completes after Aetna has fallen and the exiles' leader is held; levies on a Rebellious faction are free (known loophole, confirmed in play).
- **Open:** everything in the report's "For the decisions sitting", above all his direction of a smaller, rising cast with their own events. Nothing gets built until he picks.

## 2026-11-26 (lessons from the first tests, thread 35)
- **Done:** one overview of Jacob's game, the AI testers' first impressions, the 1,008-game batch and the council after it: `docs/playtests/2026-11-26-lessons.md`. What worked, what failed, open bugs, suggestions sorted into display fixes, rule changes and direction, top five starred, and five questions.
- **Found:** two small display bugs still open on main besides the cavalry agenda ("See Dangers" names a column called "Plots against you"; Gela's going-over roll needs 7 on one die). The levy loophole fix already exists as the switch "The purse runs dry", off.
- **Decided:** nothing. Report only. The thread 19 card on how to start the redesign stands; this doc does not repeat it.
- **Added the same day:** Jacob's note on events and petitions (more petitions; mostly driven by what is happening, some by people's own initiative; not CK3's meaningless repeats) is section D of the lessons doc, as a direction for the redesign. Nothing built.

## 2026-11-26 (second island test build, thread 35)
- **Decided by Jacob:** make core, for the next test, every rule recommended in the recap except "A different first year": People escalate, One feud record, A Pretender needs a coalition, Quarrels with terms, Secrets and leverage, The purse runs dry, Lead the army yourself, Fallen not finished, A bought retreat disgraces the general (with the four from the first test). Next test is 30 seasons with check-ins. Building the citadel is the scenario's first aim; every scenario should have one (passed to thread 36 with start years chosen CK3-style).
- **Done:** preset `secondIslandTest`; the display fixes from the lessons doc (section A); two bug fixes (the cavalry agenda after Aetna; an office passing to you in exile).
- **Not done here:** the redesign (offices as the board, the rising cast, events from game state) is thread 36. Dinners, great works and grain convoys stay optional.
## 2026-11-26 (redesign proposal: offices, rivals, events, thread 36)
- **Done:** `docs/council/2026-11-26-offices-rivals-events.md`, a proposal for Jacob's direction after his test: offices as a contested board, a small rising cast on one ladder of standing, and events and petitions made from the game's state and people's own moves. Three options for each, a recommendation (B, B, B), a build order and risks.
- **Found:** an office held by someone else mostly only greys out one of the player's actions; no holder uses an office on his own, and people petition only for offices the player holds.
- **Decided:** nothing. Rules and direction are Jacob's call. The storyteller idea (3C) is parked in `docs/later.md`.
- **Decided (Jacob):** building the citadel is the natural opening goal of the 405 game, and every scenario should have one. Start years picked CK3 style are his wish, but out of Phase 2 by `docs/scope.md`: parked in `docs/later.md` until he changes scope.

## 2026-11-26 (how each seat changes hands, thread 36)
- **Decided (council, Jacob delegated the pick):** Question 1 of the redesign is 1B, contested seats. Three tiers: the leader of the assembly changes easily by vote; the generalship, fleet, treasury and mint sit in the middle, voted or granted depending on the government; the captain of the guard (a new seat) and the citadel change only by force, betrayal or surrender. A "dug in" track (New, Settled, Dug in, Unshakeable) rises with time and placed men, falls with absence, defeat or a charge that sticks, and costs upkeep past Settled. City commands become small seats. Nothing built.
- **Done:** research card `docs/research/offices-history.md` (Diodorus 11, 13, 14; Plutarch *Dion*; Polyaenus via the cast card). Quotes checked against the saved texts.
- **Open:** cast (2A/2B/2C) and events (3A/3B/3C), Jacob's pick. Petalism parked.

## 2026-11-26 (redesign picked, thread 36)
- **Decided (Jacob):** "lets do capitan of the guard and have city leaders sure. 2b and 3b for now". The redesign is 1B, 2B, 3B, with the captain of the guard and city leaders as seats, built in the proposal's order behind the switch "The contested board". Nothing built yet.

## 2026-11-26 (the contested board built, thread 37)
- **Decided (Jacob):** "Go" on the redesign, then "Why wouldn't that be in 2nd test" and "Current playthrough is done idc about breaking it": the contested board is on in the Second island test preset, not held behind a switch that is off. It stays a switch (`contestedBoard`) so older games replay.
- **Decided (here, an engine call Jacob's draft left open):** petitions are event-style data in `data/board.json`, cast by `src/core/board.ts`, like the dinner asks; the old yes/no petition stays as it is.
- **Decided (scope, from Jacob's pick in thread 36):** a seventh seat, the captain of the guard, and city commands as small seats. Logged in `docs/scope.md`.
- **Done:** seats with powers, votes, digging in, the crisis on a loss, the captain, the ladder of standing, matters from moves, six of the twenty draft petitions, four actions, seat cards and the ladder on screen. 800 batch games, no crashes or broken states. Not tuned.
- **Open:** fourteen draft petitions and parts of the design (supreme power, the keeper's betrayal, placing men, election day on screen): `docs/later.md`.


## 2026-11-26 (second island test played, thread 38)
- **Done:** Jacob played the Second island test (killed season 24 of 30). Notes word for word, his save and a debrief in `docs/playtests/2026-11-26-jacob-test2/`. Nothing built during or after the test.
- **Parked (Jacob's idea):** drag an army on the map with its reach and travel times shown, area foraging, war ruining crops: `docs/later.md`.
- **Open:** eight bugs and the starred fixes in `debrief.md`; six design questions in `notes.md` for Jacob.

## 2026-11-26 (fixes from the second test, part 1: bugs, thread 39)
- **Decided (Jacob):** "Build all and have council decide on the rule changes" (the 30-item list in thread 38).
- **Done:** the eight bugs. Guard pay now falls with every guardsman lost and is never more than the men left. Open towns take their side's colour on the map. Marriage matches your relative with someone of the other sex in that house, and refuses if there is no one. The standing line uses her and she. Aetna is free again once the exiles come home. "Pay in land" needs Leontini to be your ally or yours. An effect on an optional person nobody filled is no longer shown ("FavouriteKin"). A blackmail told by its victim reads "that you blackmailed him".
- **Changed (display, decided here):** the step "A player" on the ladder of standing is now "A power" (Jacob's notes offered "A power" or "A man of weight"; "a power" also fits women). The hint is a short list: "Next: a power, with two of an office, leading a faction, a following. Has: none."
- **Re-pinned:** the first island test digest (guard pay changes every game with the guard in the field).

## 2026-11-27 (fixes from the second test, part 2: display and the council's rules, thread 39)
- **Decided (council, delegated by Jacob):** items 23 to 30. Built and on in the Second island test: the guard dies only in battle, love holds a rival back, Carthage holds what it takes, Carthage spares Libya, the mint as an order, petitions come with an offer. Not built (parked): a cap on seats, Pay in land as a promise, ravaging, dragging armies and area foraging. Record: `docs/council/2026-11-27-second-test-rules.md`.
- **Done:** display items 9 to 22, including orders from the map, the chronicle cut to its arcs, and the "Coming for you" card. 800 batch games, no crashes or broken states.
- **Open:** see `docs/handoff.md`.
## 2026-11-26 (Duet prompts, thread 40)
- **Done:** `docs/duet-prompts.md` holds two ready-to-paste prompts for Duet jobs Jacob picked: mosaic portraits for Carthage's council and the rising-cast people without a face, and a history brief for each of the six tyrant campaigns. Both deliver draft PRs and change no game code.
- **Open:** the rising-cast sheet is still only on branch `claude/rising-cast`; PR #89 (art library) is open for Jacob's review.

## 2026-11-27 (war and geopolitics focus: the council, thread 41)
- **Done:** a five-seat council (historian, strategy designer, board-game designer, UI and map, player and story) on Jacob's first focus project. Proposal with seven questions and four build stages: `docs/council/2026-11-27-war-and-geopolitics.md`; statements in `docs/council/2026-11-27-war/`; card `docs/research/war-and-towns.md` (every quote opened in the saved texts).
- **Decided (small, here):** treaties and battles from 392 and the 380s are used only as patterns for terms and battle, never as dated events in 405 to 395.
- **Open (Jacob's):** the seven picks; a later-start test preset; naming the focus in `scope.md`. Nothing built.

## 2026-11-26 (art library, thread art-library)
- **Done (Jacob: "Make a big collection of art that claude code can look at and use later"):** `assets/library/`, 399 items with a searchable `catalog.json`, a gallery page and contact sheets. 326 drawn in the game's styles: icons, event pictures, coins, cast medallions, maps, frames, patterns and textures. 73 real: 41 copied, 32 checked on Commons and waiting to download. Nothing wired into the game.
- **Decided (here):** real art only if public domain, CC0 or CC BY, with its credit line on the record. Share-alike, non-commercial and no-derivatives files are left out and listed with the reason. Why: those terms would bind the game.
- **Decided (here):** drawn art is generated by scripts that import the game's own icon and figure code, so the in-game exports match the game and anything new uses the same figure kit. Standalone files use plain colours, not CSS variables, so other tools can open them.
- **Open:** 32 real files are listed but not downloaded (this machine couldn't reach Wikimedia); `tools/fetch-real.mjs` does it on Jacob's PC. The medallions follow the cast list in PR 86, which is not merged.

## 2026-11-27 (the art library in the game, thread 40)
- **Done:** PR #89's art library merged with fixes; its 39 event scenes are game pictures, 32 records got their own picture, Carthage's council has faces and its coin on the island view, two new medallions (Hanno, Bomilcar).
- **Decided (by me, small calls):** library art enters the game only through `scripts/build-library-art.mjs` (one source, safe to rerun); Carthage's men get the flat medallions, not mosaics, so they look foreign beside the Syracusans; unverified city coin types stay out of the game. Why: keeps one source for each drawing and keeps guesses off the screen.
- **Open:** whether to keep the medallions for Carthage; fetching the 32 real pictures on Jacob's PC.

## 2026-11-27 (war focus, stage 1: the war card, thread 41)

- **Decided (Jacob, "Build it", with the council's recommended picks):** the war as one object (1B), built behind the switch `warFocus`, off by default. Data in `data/war.json` (every number invention), engine in `src/core/war.ts`.
- **Done:** each side's aim, a ledger of named events (battles, towns, sacks, plague, aims met), weariness on both sides with lines at 4, 7 and 10 for you and bloc lines in Carthage, peace with terms read from the ledger (Carthage's envoys, and your own Offer peace), Carthage's return owed after a Libyan revolt, its landing announced a season ahead, the pendulum (holding four towns unites Carthage's council), kind and harsh Carthaginian generals, two new Carthaginian acts (raid the grain, court a tribute town), five war matters, the war strip on the season and island pages, Carthage's waiting army on the sea lane, each finished war told as a short chapter in the Story.
- **Counted, not tuned (100 games, careful bot, Second island test preset):** on: 0 crashes, 1.9 wars a game, 1.1 ended by terms, wars 6.4 seasons long, 1.6 landings, 3.3 raids, the pendulum reached in 67 games. Off: 1.3 wars, none ended by terms. More wars with the switch on, mostly from the pendulum.
- **Open:** town boards, map and supply, the battle plate (stages 2 to 4), the near-war preset.

## 2026-11-27 (war focus: the Near-war test preset, thread 41)

- **Decided (coordinator's note on Jacob's "Build it"):** a test preset that opens in spring 398 BC near the war, so a test reaches Carthage in its first seasons. A preset may now carry an `opening` (`src/core/opening.ts`): a later start season and plain state set once before any dice (citadel, the Epipolae wall, Aetna, Catana and Leontini yours, Messana an ally, plague in Carthage, anger 5). The history is on `docs/research/opening-398.md`; the numbers are invention. Fourteen seasons; the check-ins and the verdict count from the start.
- **Changed (with the war card only):** plague in Carthage no longer makes the Elders and the people want peace outright; it counts as weariness (+2), like the council's design. Without it the near-war wars lasted 2.5 seasons on average; with it, 5.0 (100 games, careful bot). Counted, not tuned to history.
## 2026-11-27 (Duet review and twelve new jobs, thread 42)
- **Done:** reviewed Duet's PRs #84, #86, #95, #96, #97 (`docs/duet-review-2026-11-27.md`); wrote jobs 3 to 14 in `docs/duet-prompts.md`.
- **Decided (small, here):** Duet jobs stay out of `src/`, `ui/`, `data/`, `tests/` and `package.json` while threads 39 and 41 build there; drafts go to `docs/drafts/`, the Godot trial to its own `godot/` folder. Each prompt carries its own rules so it can be pasted alone.
- **Open (Jacob's):** which jobs to run, and whether to merge the drafts #86, #95, #96 and the bot #97.

## 2026-11-27 (playtest bot)
- **Done:** `npm run playtest` plays every setup on main hundreds of times with seven kinds of player and a one-action sweep, and writes `docs/playtests/2026-11-27-playtest-bot/` (report, tables, two charts). Report only, per the brief: no rule or data changed. Why: to find what breaks, what always wins and what never happens, with seeds to reproduce each.
- **Decided (small, here):** the bot drives the engine only through the browser's calls, each player has its own random stream, and every game is replayed from its inputs; the raw counts (about 1.7 MB) stay out of the repo, written only with `--json`.
- **Open (Jacob's):** which of the report's fix ideas to build (the council seat in exile, the dead plotter, land petitions, Motya).


## 2026-11-27 (war focus, stage 2: towns that choose, thread 41)

- **Decided (Jacob's "Build it", council pick 2B):** town boards behind the switch `townBoards`, off by default, on in the Near-war test. Data `data/towns.json` (all invention), engine `src/core/towns.ts`.
- **Done:** each town's three leading houses (from the census) lean to you, to Carthage or to the town alone, set up with no dice from the town's side and lean. Houses add or take away up to 2 on a town going over; a divided town (three ways) is easier for any army to win and sends no silver or men; an ally with no friend of yours sends nothing. A town that changes sides gets a friend of its new side; a town taken by arms gets the winner's friend at its head and drives out the loser's friends. News of your defeat lets outnumbered friends be driven out (14.88.5). A friend inside a town you besiege may offer a gate (the matter "A gate from inside", 14.15.1-2). New action Court a house; Carthage's courting also turns a house. The town sheet shows the houses, and its description now says when the town's side has changed since 405; an ally's sheet no longer tells you how to win it.
- **Counted, not tuned (100 games, Near-war test, careful bot):** 0 crashes; about 4 house shifts, 0.5 purges, 0.1 gates and 2 withheld tributes a game; 0.3 towns divided at the end.

## 2026-11-27 (war focus, stage 3: moving and feeding, thread 41)

- **Decided (Jacob's "Build it", council pick 4B; Jacob: put the next stages into test 4):** army supply behind the switch `armySupply`, off by default, on in the Near-war test. Data `data/supply.json` (all invention), engine `src/core/supply.ts`.
- **Done:** an army refills from the friendly towns within 4 days' march, one month of grain for every 20,000 men, so a big army empties its own country (it can now be fed during a siege from towns nearby); the army card says fed, short or starving and from where. Ravage the land (no harvest for a year, fear, and Carthage tires), Reinforce the army (fresh men from a town within 2 days, 1 silver), and allies drift home from an army kept 4 seasons without a battle (14.61.3). On the map: burnt fields, and dragging your army's shield to a town draws the road route with its days and a halo with "n in 6" on each town that might go over; letting go opens that town's sheet with the March orders. Tests: `tests/war-focus.test.ts`.
- **Counted, not tuned (100 games, Near-war test, careful bot):** 0 crashes; 0.23 hungry seasons and 0.04 drifts a game. The bots do not use Ravage or Reinforce.
- **Not built (parked in the council doc):** garrisons as a separate rule, a lord who feeds one side, the army cartouche drawn on the map.

## 2026-11-27 (Duet's PRs merged, the playtest bot's two bugs fixed, thread 42)
- **Done (Jacob, "Merge and fix everything"):** merged #86 (rising cast), #95 (portraits, drafts only), #96 (campaign briefs) and #97 (playtest bot), each with main merged in first.
- **Fixed:** the council's seats are refilled during exile (start of the player step and end of each exile season), so a man who dies while you are away leaves his seat; an event answer can no longer start a plot led by a dead man. Found by the playtest bot; three more seat cases turned up in a rerun and are covered by the same fix.
- **Counted:** `npm run playtest -- --setups everything,fallen --games 300 --no-sweep`: no problems in 4,200 games (before: seat bug in 7% of everything-on games). Saves from exile games with the council switch may replay differently.

## 2026-11-27 (war focus, stage 4: the battle plate, thread 41)

- **Decided (Jacob's "Build it", council pick 5B; all four stages go into test 4):** the battle plate behind the switch `battlePlate`, off by default, on in the Near-war test. Data `data/battle.json` (invention), engine `src/core/plate.ts`.
- **Done:** a free order, Set the battle plan: hold the line (a defeat by 2 or less is a draw; +1 against a bold general), strike a wing (+1, +1 more if you are larger), or a combined attack (+2, but each of two parts rolls to arrive and a late part costs 2, as at Gela). A reserve costs 1 and turns a defeat into a retreat to camp (a sixth lost, never scattered). With a plan set, one stratagem is earned from the state (a night march after a season at rest, the distrusted men sent first at the guard's cost, your ships at a port if you hold the fleet); Carthage's generals also get the night march. A beaten Carthaginian general may fall (1 in 6) and Carthage tires by 2. On the island page: the plate, two columns of stamped tokens and a blank die, and the enemy general's habit.
- **Changed after counting:** stratagems first applied to every battle and gave the bot a free +1 (196 won, 48 lost in 200 games, against 174 and 66 without the plate). Now they need a plan set, and Carthage gets the night march: 136 won, 89 lost for a bot that never plans. A player who uses the plate earns the edge back. Counted, not tuned to history.

## 2026-11-27 (portraits and more art, thread 40)
- **Done (Jacob: "Why not add portraits and art"):** Carthage's council gets Duet's mosaic faces (PR #95 looks, `ui/art/carthage-looks.json`), season cards a season picture, two war events their own picture.
- **Decided (small, here):** mosaics, not the flat medallions, for Carthage's men, because every face in the game is a mosaic coin; this settles part 1's open question. Carthage's looks live in their own file so the 24-person cast file and the census faces are untouched. Duet's suggested fixes to the existing 24 are listed for Jacob, not made (his taste).
- **Decided (delegated small taste call, thread 40):** four looks changed in `ui/art/portrait-looks.json`: Dionysius' cloak gold (purple is Carthage's colour), Thearides black-haired like his brothers, Daphnaeus in a general's helmet, Demarchus white-haired. Invention, as before.

## 2026-11-27 (season screen layout, thread 44)
- **Done:** built the AI testers' layout suggestions that still applied (1, 2, 5, 6, 8, 11, 13, 14 and the rest of 3), display only, before Jacob's test 4. First season on the Near-war test: about 2,390 words to about 1,530. Details in `docs/handoff.md`.
- **Decided (delegated, "as you see fit"):** the news folds closed under the turn instead of leading it, since Jacob reads the structured parts. Every line is still one click away.
- **Open:** 10, 12, 15, 16 parked in `docs/later.md`.

## 2026-11-27 (war council playtest, thread 43)
- **Done (Jacob: "Have a council test the war system before me"):** five bot testers, 300 games each on the Near-war test, plus browser games at desktop and phone width. Report and fix list (top five starred) in `docs/playtests/2026-11-27-war-council/report.md`. Report only: no rules changed.
- **Decided (small, here):** the council players live in their own script (`scripts/war-council.ts`) and reuse the playtest bot's checks; the playtest bot's setup list is not changed.
- **Open:** Jacob picks which fixes to build; rule changes would be switches, off by default.

## 2026-11-27 (council fixes for test 4, thread 43)
- **Decided (Jacob, card: "Bugs plus the two rule switches"):** fix the bugs the war council found; add `carthageStays` and `aweNeedsMarch`, off by default, on in the Near-war test.
- **Decided (small, here):** the numbers in `carthageStays` (3 seasons' grace, plague and a fallen general +1, peace a point later) were picked once and counted, not tuned to history; a fallen general's place goes to the next free man in Carthage's list, only with the switch. The night-march fix applies everywhere the plate is on, since it is a bug.
- **Open:** whether Carthage's war now lasts long enough is for Jacob after test 4.


## 2026-11-27 (thread 43, Jacob's test 4 debrief)

- Jacob's test-4 save read and written up as a report only (`docs/playtests/2026-11-27-jacob-test4/`). Why: he stopped after six seasons and left the check-in empty; the save shows the war ending two seasons after the landing even with `carthageStays`. No rule changed; the fix list waits for Jacob.

## 2026-11-27 (big scenes design, thread 46)
- **Done (Jacob: "Can we explore this idea. Look up other games"):** a design proposal for big pop-up scenes, `docs/council/2026-11-27-big-scenes.md`, with games opened and quoted (CK3 Struggles, Six Ages, Griftlands, Banner Saga commentary) and others marked unverified. Report only: no rules changed.
- **Decided (small, here):** a scene only shows what the simulation is already doing; it is never drawn by chance.
- **Decided (Jacob, "Have councils look into these issues", then "ok do it" to the test 5 plan):** the doc became a council spec with every mechanic tied to a game or a passage; build order frame, battle and sea scenes (`battleScenes`), plot and crisis scenes (`crisisScenes`); the debate after test 5.
- **Open:** whether a scene may kill you; which scenes pop up.

## 2026-11-27 (units, ground and navy design, thread 47)
- **Done:** a council of five seats (historian, video-game designer, board-game designer, player and story, navy) on Jacob's unit types, ground and town contingents, then the navy for test 5. Spec `docs/council/2026-11-27-units-ground-navy.md`, statements in `docs/council/2026-11-27-units/`, card `docs/research/units-and-ground.md`. Every rule names its game or passage; inventions are marked.
- **Decided (Jacob, "ok do it" to the test 5 plan, and "maybe some navy"):** the navy enters Phase 2 scope as a small navy (`docs/scope.md`). Three switches for test 5: `contingents`, `groundChoice`, `fleets`.
- **Decided (small, here, on the seats' split):** no flat −1 for wavering (it acts through the loyalty test, breaking first and leaving); contingents leave only by the envoy test or the drift-home rule; refusing battle is a roll; rivers punish only a side caught crossing; three arms, not five (light troops are not a sourced type here); the horsemen-as-rich-families rule is labelled an inference.
- **Open:** the loyalty test's harshness and Carthage's levers, after test 5.

## 2026-11-27 (thread 48: going abroad, council)

- Council of four seats on invading Carthage and diplomacy abroad, run as Jacob asked ("Have councils look into these issues... inspired by other games... real history and plausable stuff"). Record and build spec: `docs/council/2026-11-27-abroad.md`; seats in `docs/council/2026-11-27-abroad/`; card `docs/research/powers-398.md`. Nothing built.
- Test 5 takes two switches from it, both off by default and on in the test 5 preset: `carthageReturns` (a lost army starts a recovery, the council debates in a yearly scene, a second, bigger expedition; Diodorus 14.90, 14.95) and `friendsAbroad` (Sparta, Corinth, Locri and the Italian Greek league as cards; Rhegium on the map; envoy, marriage, help, gift, Spartan recruiting; Sparta's help as objects that leave when its favour drops; the league wakes when poked). Why: Jacob's test 5 plan ("ok do it", 2026-11-27), items 1 and 5.
- Scope: "Italy and Greece as more than names" moves to In as those few cards and Rhegium, because Jacob asked for "some geopolitics expasion with carthage and more diplo" for test 5. Invading Africa stays out until test 6 (Jacob's plan).
- No Athens, Persia or Xenophon in the game until a text is saved: nothing in the saved texts ties them to Syracuse in 398 to 395.
- Later the same day: the invasion of Libya moves into test 5 as Spec 3, switch `libyaCrossing`, built after Specs 1 and 2 and thread 47's navy, labelled on screen as a what-if after Agathocles. Why: Jacob, "no I want version with everything ... I will wait if needed".

## 2026-11-27 (thread 49, test 5 build, stage 1: battle scenes, contingents, ground)
- **Decided (Jacob, "ok do it", and "everything from all three councils"):** test 5 is built from the specs of threads 46 (`docs/council/2026-11-27-big-scenes.md`), 47 (`2026-11-27-units-ground-navy.md`) and 48 (`2026-11-27-abroad.md`), each part a switch, off by default, on in the new preset `test5` ("Test 5: the deeper war", 20 seasons from autumn 400 BC). Old presets replay as before.
- **Built in this stage:** the scene frame (every battle leaves an illustrated scene shown before the next season card, no rule change); switches `test5Fixes` (the state-changing fixes from the test 4 debrief), `evenBattles` (+3 cap on bonuses besides numbers; Carthage's generals fight to a plan), `battleScenes` (armies stop face to face; ground, plan, turning point, roll, aftermath), `groundChoice` (ground cards and the ground roll, refusing battle), `contingents` (named parts with hearts, envoys and bonds, breaking first, far from home).
- **Decided (small, here):** the test 5 opening moves from spring 398 to autumn 400 so the game runs 20 seasons inside the decade; Messana starts free and leaning your way (its people refused war in 399, Diodorus 14.40.4-5) instead of an ally; no plague at the opening. The wording fix "Your hold" applies everywhere (text only).
- **Coordinator calls on thread 46's questions (Jacob delegates taste):** a scene may kill you when the odds are on the button; only battles, plot strikes and lost seats pop up.

## 2026-11-27 (thread 49, test 5 build, stage 2: Carthage comes back)
- **Built:** switch `carthageReturns` (thread 48 spec 1), on in `test5`: a lost army or a peace starts a Recover goal (court, take in the exiles, hire for the return); lost armies fade from memory after 8 seasons; a treaty brings a 6-season truce and Carthage's anger keeps its level; a weary Carthage fights on while it has 6 silver or more and has not lost two armies lately; the council's vote is shown as a debate scene each spring and after each blow (three speakers, stance words, who decided); your levers Send a herald and Pay a man in Carthage; the second expedition brings Sardinians and Italians; an unanswered landing sours the citizens. A destroyed army tires Carthage by 1, not 3, with the switch.
- **Counted (war council testers, 60 games each on `test5`, not tuned):** survival 72% to 88% (test 4 was 85% to 95%); battles lost more often than won for every tester; Carthage stays 5 to 7 seasons after landing.
- `scripts/war-council.ts` takes `--preset`.

## 2026-11-27 (thread 49, test 5 build, stage 3: a small navy)
- **Built:** switch `fleets` (thread 47 Part 3), on in `test5`. Your fleet (4 squadrons at the start, up to 8; the great fleet adds 3) and Carthage's (its ships), each sound or damaged; one order a season (watch the crossing, escort the grain, blockade, stay in harbour), set by you if you hold the seat or its holder likes you, else by him with his reason; Carry the army by sea (one sound squadron per 10,000 men; an enemy fleet in the lane intercepts on 4 or more); the sea threat warned a season ahead, then a roll for Carthage's fleet off Syracuse; Strike at Carthage's fleet (+2 if its ships are on the beach after a landing, once a year); the sea battle as a scene (close order or strike ahead, the rash admiral who may disobey, chase or fight on); prizes towed home; a victory by an admiral who is not you raises him and, if citizens row, makes them bolder; a beaten admiral's hold on the seat slips; who rows (citizens, hired, freed slaves once). Build a squadron, 2 silver, as Carthage pays.
- **Decided (small, here):** a rout leaves at least one squadron (a few ships "flee to the open sea", 14.60.4); the strike is once a year (counted: every season made sea battles samey). Card `docs/research/navy-397-396.md` (passages opened and quoted).
- **Counted (simple bot, 30 games of `test5`, not tuned):** sea battles in 27 games, about 1.2 a game (11 won, 13 lost, the rest drawn); Carthage's fleet off Syracuse 6 times; the bot never sails its army (it has no rule for it).
- **Also built:** tests for test 5 (`tests/test5.test.ts`), the contingents' hearts on the army card, the ground-wish buttons on the battle plate, and the fleet card with order buttons on the island page.

## 2026-11-27 (thread 49, test 5 build, stage 4: friends across the sea)
- **Built:** switch `friendsAbroad` (thread 48 Spec 2), on in `test5`. Sparta, Corinth, Locri and the Italian Greek league as cards with a mood word and one wish (`data/abroad.json`); Rhegium as a town across the Strait, on the map's east edge, reached only by sea (not in the island's town rolls). Actions: send an envoy (away a season; help may be asked only within a year of his visit), offer a marriage to Locri or Rhegium (the town's assembly votes; Locri brings Doris sooner; Rhegium's refusal is quoted, 14.107.3), ask for help (Sparta's ships under Pharacidas or Corinth's, a season later), give a gift (Messana's gift of land, 14.44.4), recruit in Laconia (+2 guard). Sparta cools a step each spring without a gift in the year (warned a season ahead), and its help leaves when it is no longer Friendly. Pharacidas blocks one assembly vote that would take a seat from you; the citizens fall two steps (14.70). Herman's rule on sea battles with Spartan ships. The league wakes when you attack Rhegium or hold both sides of the Strait a year, swears a season later, then relieves Rhegium, retakes it, and works on Messana. The random event "No bride from Rhegium" is off with the switch (the action replaces it).
- **Decided (small, here):** the simplifications listed in `docs/later.md` (same date). Rhegium's place is from Pleiades 452416 via the saved places data.
- **Counted (simple bot, 30 games, not tuned):** 3.4 envoys a game, help asked 52 times and left 40 times (Sparta's favour lapses unless kept), Locri's marriage 18 yes and 12 no, Pharacidas' veto once, the league never woke (the bot never attacks Rhegium).

## 2026-11-27 (thread 49, test 5 build, stage 5: plot and crisis scenes, the assembly debate)
- **Built:** switch `crisisScenes` (thread 46, build 3), on in `test5`: each plot warning is a counted sign on the plot's card; a plot strike is a scene (the place, who stands with you, the roll against your defense and the odds); if you live, you judge the guilty: watch them (the old result, and the default), put them to death, spare them for a price (14.9.8), or blame a man you are not sure of. The city rises in phases when two factions are Rebellious and the guard is unpaid or sullen: unrest (silver), the blockade of the Island (grain), then once a game the council in the citadel with Heloris, Polyxenus and Philistus's own lines (14.8.5), where you stay and fight, flee, or feign terms and send for help (14.8.6); later it is the break, a roll of your guard and walls. It eases a phase each season the conditions ease. Card: `docs/research/big-scenes-history.md` (passages added).
- **Built:** switch `assemblyDebates`, on in `test5` (the council had parked it after test 5; Jacob asked for everything): a vote on a seat you hold or seek is a debate of up to three rounds with the levers the sources show (a rich friend pays your fines 13.91.4, an ally speaks 14.70.2, armed men at the door 14.70.2, the name of Gelon 13.94.5, gifts after 14.70.3), each with its price; the other side answers well on a 5 or 6; ties go to the holder. Left unanswered, the vote falls as before at the season's end. Pharacidas' veto still applies to a lost seat.
- **Decided (small, here):** quarrels sworn before the assembly are not debates yet (parked); only one debate a season.
- **Counted (simple bot, 30 games, not tuned):** 2 debates a game (the bot never answers, so these are the old votes); the city rose 4 phases in 30 games, one citadel council, one rising that broke in. 100-seed sim on `test5`: killed 60, in exile at the end 13, survived 27 (stage 4 was killed 56).

## 2026-11-27 (thread 49, test 5 build, stage 6: carry the war to Libya, a what-if)
- **Built:** switch `libyaCrossing` (thread 48 Spec 3), on in `test5`, labelled on screen as a what-if ("Dionysius never did this. Agathocles did, in 310 BC."). In time of war, with the fleet, two seasons of food and (if you lead) a keeper, the army sails from Syracuse to the Quarries (the lane battle can stop it). The landing is a scene: beach the ships (your way home; Carthage's ships may burn a squadron on the beach) or burn them as a vow (+1 in battle; the soldiers lose heart if they neither win nor plunder for a season; a port town you hold builds a squadron a season). Seven places as a list (the Quarries, Megalepolis, White Tunis, Neapolis, Hadrumetum, Utica, Carthage), each one march from the next; towns come over from fear or hatred (20.17.1) and fall away when the army marches off; plunder for food and silver (20.8.6); raze a town you hold (20.8.7); Carthage cannot be stormed (20.59.2). Carthage's council answers once, when the army comes near the city or two seasons after the landing: recall its army from Sicily, arm its citizens, or strike Syracuse; the answer goes to the bloc with the most power plus what the hour gives it, shown as a council scene. The citizens' army fights a battle report with a plate (its first generals feud, 20.10.1). Aelymas joins if the Libyans revolt and deserts after a defeat (20.18.3). Sail home from a port, or slip away alone and lose the army (20.69.3). While the fleet lies on Libya's beach it sails no other order and Syracuse's harbour is bare. Card: `docs/research/libya-what-if.md` (every passage opened in the saved Loeb text of book 20).
- **Also:** a scene waiting for a choice now opens on load as a battle does; scene headers can carry their own kicker; possessives of names ending in s read "Leptines'" in roll labels (text only).
- **Counted (bots, not tuned):** the simple bot crossed in 15 of 60 games (it crosses only when Carthage's army is absent or stronger); towns came over 5 times; Carthage recalled its army 9 times and armed its citizens once; citizens' battles 1 won, 3 lost. 100-seed sims, default and `test5`: no crashes, no broken states; `test5` endings survived 35, killed 55, in exile 10.

## 2026-11-27 (thread 49, test 5 council playtest)
- **Ran:** the five war-council testers, 200 games each, on `test5` (`docs/playtests/2026-11-27-test5-council/council-runs.md`), and a browser pass over the new scenes and panels at 1280 and 390 wide.
- **Fixed:** an assembly debate whose other man died, fled or was jailed before the vote gave the seat to him (2 broken states in 1,000 games); now the vote does not go ahead. Second run: no problems.
- **Not tuned:** survival 72% to 84% by tester; battles won about as often as lost.

## 2026-11-27 (thread 50, test 5 playtest)
- **Parked:** pop-up scenes for big non-battle events, to decide after Jacob's test 5 (`docs/later.md`). Nothing built.

## 2026-12-06 (polish pass)
- **Two new switches, on in `secondIslandTest` only:** `plotsBreak` (a plot that stalls for three seasons breaks: betrayal, desperation or fade) and `truerWhispers` (below Named, warn only on news). Why: the story metrics rerun found most plots sat at Whispers all game and their warnings never came true. Numbers: `docs/playtests/2026-12-06-polish/report.md`. Cost: the careful ruler dies about twice as often over 30 seasons; left for Jacob to decide.
- **First tries dropped:** a faded plot exiling its leader (raised deaths more), and a desperate strike by a leader who had fled or been taken (he struck from outside at strength 2 and made Survivor rivals).
- **Re-pinned `PRESET_DIGEST` and `STANDARD_DIGEST`, wording only:** the slave story ("The house has guests", "Send him back to Aristomache" in place of "his master"), he/his for women in envoy, blackmail, demand, rival and quarrel lines, no capital inside "You learn that the brother of Demarchus", "You let the matter lie" keeps names' capitals, Carthage's trade line shown the first time, on a change of take, and every fourth season. Checked: the same game state, seed by seed, for both pinned runs.
- **Not done:** CSS polish of the screens, because no browser was available to look at them.

## 2026-12-18 (thread 56, making the game look better)
- **Done:** proposal `docs/look/2026-12-18-look-better.md` with two mockups (relief map from elevation data, mosaic shader). No game code, data or rules changed.
- **Decided (small, here):** recommend art direction, light and motion over a 3D or photoreal route; scripts over driving Photoshop; anything from image models goes through our own mosaic or tondo filter and is labelled invention.
- **Open:** Jacob picks what, if anything, gets built; tiers 3 and 4 would need a scope change.
- **Built (Jacob: "Build it"):** step 1 of the look proposal, display only: the relief map from elevation data (`scripts/make-relief.py`, `ui/art/relief.json`) replaces the hand-drawn hills, and `ui/components/motion.ts` animates what changed between draws. Treated as polish on the existing map and screens, so no scope change. Next: the mosaic look on the big scenes.
- **Jacob (2026-12-18):** has "a decent graphics card" and will install any free art tool, "don't limit yourself to just" Blender.
- **Built, 2026-12-19 (step 2):** the mosaic look on the big pictures (scene tondos, title panel), `ui/components/mosaic-gl.ts`, display only; small tondos stay drawings.


## 2026-12-18 (thread 54, conquest council)

- Answered Jacob: the game has no population resettlement. Taking a town offers only spare or sack, chosen before the march; nothing moves people to Syracuse.
- Council (three seats: strategy video-game designer, board and tabletop-RPG designer, historian card) on conquest and its aftermath: `docs/council/2026-12-18-conquest.md`, seats in `docs/council/2026-12-18-conquest/`, card `docs/research/conquest-aftermath.md`. Proposed five switches, all off, none built: `townFates`, `newcomers`, `payInLand`, `cityBread`, `scarredMap` (with `theodorusMirror`). Why: Jacob's ask for resettlement and a visible cost of tyranny, with every rule from a game or a passage.
- Calls made by the council (Jacob can overturn): a town's fate is chosen after it falls unless terms were promised; newcomers are named groups with a walkout clock, not a population number; no morality meter.
- Open for Jacob: the three questions at the end of the council doc; whether to build, and in which order.

## 2026-12-19 (thread 54, conquest build)

- Built the conquest council's proposals after Jacob's "All of this sounds good. Begin": seven switches, off by default, all on in the new preset `conquestTest` (test 5's rules plus these). The council's calls stand: a town's fate is chosen after it falls (unanswered, it follows the march order: a sack means a sale); outrage by kind is in `scarredMap`; the seizure is its own switch `citySeized` so it can be turned off alone.
- Old games unchanged: the standard digest and the 100-seed summary match main exactly (one clash, an action id `offerTerms` already used by the citadel game, was caught by the digest and renamed `offerSiegeTerms`).

## 2026-12-18 (city politics council, thread 53)

- Design only, nothing built: `docs/council/2026-12-18-city-politics.md`, card `docs/research/city-politics.md`. Ten proposals, each a switch, off by default: the circle, ties as objects, marriage that swallows a faction, the spouse and sister as people, patrons, the nemesis made visible, heirs by two wives, Philoxenus now and Plato later, passions, suspicion. Top five starred; Jacob picks.
- Found: the nemesis exists (`feud`) but appears 0.28 times in a 40-season test-5 game (200 games, careful bot), because a man must survive you twice; it shows as one news line. "The brother of Demarchus" is the commonest killer and has no name.
- Scope: grown heirs, Plato's own visit (about 388) and a pre-405 prologue are outside Phase 2 and parked in `docs/later.md`. The rest fits scope's "about 25 people with ... relationships and grudges".

## 2026-12-18 (city politics built, thread 53)

- Jacob: "Build all 5" (the council's starred five). Built as switches, off by default: `ties`, `patrons`, `marriageHouses`, `nemesisShown`, `circle` (each turns on what it needs; `ties` needs `contestedBoard`). Code `src/core/politics.ts`, data `data/politics.json`, screen `ui/components/circle.ts` (top of the city column), tests `tests/politics.test.ts`. New ready-made setup `cityPolitics` ("Test 5 with city politics") = test 5 plus the five.
- Calls made in the build (small, Jacob can change): the circle starts with Leptines, Philistus, Heloris, Polyxenus and Theste (your first wife is shown as gone); Polyxenus leads Hermocrates' men; a granted petition is a favour owed to you; a house's men count up to +2 at a vote and +1 in a plot; a Marked man left alone for a year grows his following, three times at most; the brother of Demarchus is named Megacles and the Aetna exiles' leader Execestes (both invented, names from `data/names.json`). The circle's voice line is words only and uses no dice.
- Measured (200 games each, careful bot, test 5 switches, 40 seasons from 405): no crashes, no broken states. Killed 24 without the five, 37 with them (30 without houses, 39 without patrons, 40 without the circle). Hipparinus ends your rule 12 times (6 before): his house votes and plots with him. Per game: ties called 5.4, favours gained 3.3, patrons repaid 1.4 of 2, soured 0.5, houses you claimed 0.8, claimed by others 0.2, Marked men 1.4, their returns 0.4, climbs 2.2, Nemeses 0.35 (0.28 before), circle joins 3.3 and leaves 3.0, 5.3 in the circle at the end. Not tuned.


## 2026-12-18 (thread 52, the cost of tyranny, design council)
- **Done:** a two-seat council (games, history) on Jacob's ask that tyranny cost the ruler, his house and the city, with the philosopher-king axis, the chronicle as a verdict and fewer, heavier choices. Proposal `docs/council/2026-12-18-cost-of-tyranny.md`, games seat in its folder, history card `docs/research/cost-of-tyranny.md`. No code.
- **Decided (small, here):** proposals are eight optional switches, off by default; the wife's end is shown with both sources (Diodorus 14.44.5, Plutarch *Dion* 3) and never decided; Archytas is a yardstick, not a player, in Phase 2, because his years in charge fall after 395.
- **Open:** Jacob's pick of build order and the four questions in the doc. Nothing moves into `scope.md` until he says go.

## 2026-12-18 (thread 52, the cost of tyranny, part one built)
- **Decided by Jacob:** "This all sounds promising begin". Build order taken from the council's advice: the ruler first. `scope.md` gains the line for part one.
- **Built:** switches `twoBonds`, `strain`, `scars` (data in `data/tyranny.json`, rules in `src/core/tyranny.ts`, the Yourself card in `ui/components/ruler.ts`), actions "Choose where you carry the strain" (free) and "Renounce the harsh road" (once, in war), preset `costOfTyranny`. Tests in `tests/tyranny.test.ts`. Default game and pinned digests unchanged.
- **Decided (small, here):** the starting bonds are fear 2, goodwill 3; a harsh act after the vow adds no fear but costs goodwill 2 and strain 2; a virtue clears all strain; scars without the strain switch do nothing (scars requires strain).
- **Open:** Jacob's play of the preset; parts 3 to 6 next.

## 2026-12-19 (thread 52, the cost of tyranny, build 2: the house)
- **Built:** switch `householdPays`, added to preset `costOfTyranny`. Coordinator relayed Jacob's go for the whole design ("This all sounds promising begin"); order as the council proposed.
- **Decided (small, here):** the household is the ruler's family record (the wives of 398 join together when Doris enters); the house is unguarded when the guard does not defend, has strength under 2, or you lead the army; the blow falls first on a wife, then Theste, Thearides, Leptines, Heloris; a hurt wife dies on 1 or 2 of a die the next season.

## 2026-12-19 (thread 52, the cost of tyranny, builds 3 and 4: the city's slide and the reckoning)
- **Built:** switches `tyrantsBook`, `cityLife`, `rosyReports` (needs `cityLife`, `twoBonds`), `reckoning`; action "Sign a measure"; all added to preset `costOfTyranny`. Data `data/measures.json`, card `docs/research/cost-of-tyranny.md` (measure names and their passages).
- **Decided (small, here):** measures open by crisis and by count signed (0, 0, 1, 1, 2, 3, 4, 5), not strictly in a line, so a game without a citadel is not stuck; the State of the City uses unrest = 3 − the city's word; Theodorus needs the tyrant's title when the two bonds are on; the ledger stores charges in the third person, so his speech and the enemy historian read the same lines.
- **Open:** whether tyrant-most-of-the-game and Theodorus-in-most-games are too common after Jacob plays.

## 2026-12-18 (thread 55, story from *Plato and the Tyrant*)
- **Done:** a story proposal, nothing built: `docs/council/2026-12-18-story-plato-and-the-tyrant.md`, with a new card `docs/research/rise-408-405.md` (quotes opened in Diodorus 13 to 16, Plutarch *Dion*, Plato *Letter* 7, Aristotle *Politics* 5). Jacob: "this book honestly has a better story."
- **Found:** every beat Jacob named (Hermocrates, playing dead, the marriage, the revolt and the wife) happens before the game's start in autumn 405.
- **Proposed:** a new opening "The follower" (408 to 405, three acts, about 12 seasons, behind a switch, joins the 405 game); eleven story hooks that can happen to anyone; a life in chapters with passions (Wildermyth, Pendragon). Romm's book was not opened; only reviews, so the game cites the ancient passages.
- **Open:** Jacob's three questions at the end of the proposal.
- **Decided (Jacob, same day):** "The follower" is parked as a definite later item, a guided prologue and tutorial: "I don't want that right now. Save that as a for sure later thing" (`docs/later.md`).
- **Done:** later story beats, `docs/research/later-beats-397-354.md`: six arcs (Leptines; the snow night at Tauromenium, 14.88; Olympia, the oracle and the death, 14.109 and 15.74; the two families and the succession; the heir and Plato; Dion and Callippus), each with a hook. What is already in the game is listed so it is not redone.

## 2026-12-19 (thread 57, Duet round 3)
- **Planned:** 14 Duet jobs for Jacob's spare Duet credit, with a paste order, in `docs/duet-prompts.md` (copy in the project's `duet/` folder). New: 15 bug hunt over every switch, 16 story metrics on Test 5 switch by switch, 17 a library of game mechanics for councils, 18 fill the source gaps, 19 Syracuse the city, 20 coins with usable photos. Updated to Test 5: 6, 8 to 14.
- **Retired:** job 7 (court and dynasty), now covered by the city politics (PR #133) and cost of tyranny (PR #136) councils.
- **Rule for Duet jobs from now on:** new files only, and no edits to `docs/handoff.md`, `decisions.md`, `later.md` or `scope.md`, because the live threads edit them; each job's report carries its own notes, and the merging thread copies what matters. Handoff not rewritten by this thread for the same reason (docs only, no game change).

## 2026-12-19 (thread 60, Godot study)
- **Done:** a study, nothing built: `docs/godot-study.md` (what Godot would do better and worse, distribution, AI work, how to bring the rules across, timing). It builds on the Duet Godot trial (PR #141, `docs/godot-trial.md`) rather than redoing it.
- **Checked here:** Godot 4.8 (released 10 to 11 December 2026) runs headless in the cloud; a GDScript copy of `rng.ts` matches Node for 8,000 draws; GDScript is about 80 times slower than Node at raw arithmetic (still a few milliseconds a season); Godot 4.8's web engine file is 32 MB (9.6 MB compressed); C# still has no web export.
- **Recommended (Jacob's call):** prepare now, move after the Phase 2 gate. Four cheap preparations listed in the study.
- **Open:** the five questions at the end of the study. Handoff not rewritten (docs only, and thread 58 is merging PRs that edit it).
- **Added (same day, Jacob: "I would want krita at some point. Maybe during or after godot move"):** an art pipeline section in `docs/godot-study.md` (Krita with the local AI Diffusion plugin, layers into the art library, then animated in Godot) and a timeline that folds code and art together. Jacob's option: a one-evening Krita trial before the move.

## 2026-12-19 (thread 59, war and battles council)
- **Done:** council on making war, geopolitics and battles more fun, report only: `docs/council/2026-12-19-war-battles.md`; new history card `docs/research/war-gaps-397-392.md` (Diodorus 14, quotes opened in the saved Loeb text).
- **Found:** test 5 is still unplayed by Jacob. Biggest gaps: land battles are rare (0.37 a game in test 5 bot runs, PR #140; 47% to 67% of wars with no battle), a battle is one roll, sieges are thin, Carthage's plan is hidden and it has one arm, generals are not people at war, one big army is safe, the island's middle is empty, peace is small.
- **Recommended (Jacob picks; each a switch):** 0 play test 5 or an 8-season war sampler first; 1 battles in three rounds with a hand of cards (Hannibal, Polis, Six Ages, Lost Battles); 2 sieges as projects (Motya, 14.49-53); 3 Carthage shows its aim, raids by sea, sends envoys (John Company, COIN bots; 14.55.1, 14.61.4); 4 wing commanders and the victorious general (Commands & Colors, Republic of Rome); 5 winter, isolation and disaster numbers (Hannibal, Republic of Rome).
- **Open:** a scope change for lords in the middle (Agyris, the Campanians); bringing siege engines back from `docs/later.md`.

## 2026-12-19 (thread 59, scope: siege works and two lords)
- **Decided (Jacob, "Yes" to the coordinator's question):** siege works (a siege as a project over seasons: mole, towers, rams, catapult, relief) and two lords in the middle of the island (the Campanians at Aetna, Agyris of Agyrium) are back in scope, roadmap 0.2 "Siege and Sea". The full Sikel league stays out. `docs/scope.md` and `docs/later.md` updated.
- **Decided:** Jacob skips test 5 and will play test 6, the combined build.
- **Open:** battles in rounds with cards (council idea 1). Nothing built yet.

## 2026-12-19 (thread 58, merge the five builds, test 6)
- **Done:** PRs #132, #136, #133, #134 and #135 merged one by one, each with the latest main merged in first; every switch and preset survived. New preset "Test 6" (`test6`) = test 5 + every switch of the three builds, listed first and recommended. Published to the test link.
- **Decided (Jacob):** "Merge all"; he skips test 5 and plays test 6.
- **Open:** whether three builds at once is too much (his verdict after playing).

## 2026-12-19 (thread 63, Syracusan tables, freed slaves and philosophers)
- **Done:** council, docs only, no code: `docs/council/2026-12-19-tables-freedmen-philosophers.md`; history card `docs/research/tables-freedmen-philosophers.md`. Five texts fetched from Perseus on GitHub and saved in `docs/research/saved-texts/` (Plato *Republic* 3.404 and *Gorgias* 518, Xenophon *Hiero* selections, Diogenes Laertius 2.65-2.83 on Aristippus, Horace *Odes* 3.1.13-24).
- **Found:** "Syracusan table" is Plato's phrase (*Republic* 3.404d, *Letter* 7.326) and is about the city's way of life; Cicero calls the elder Dionysius "remarkably temperate" (5.57), the debauched one is the son (*Dion* 7). The freed slaves got land as New Citizens (Diodorus 14.7.4); the marriages to "the wives of the banished" are only in Theodorus' hostile speech (14.66.5), and no saved text says they married their own masters' wives.
- **Proposed (Jacob picks; all switches, off):** `yourTable` (Plain, Open-handed or Syracusan table; relief that wears off, contempt if on show, softening), `freedmen` (a group bound to your fate; the households of the banished as a labelled charge), `wiseGuests` (a visiting philosopher's seat: Philoxenus in period, an Aristippus-like and a Pythagorean guest, Plato as a what-if), `beliefs` (sayings in three slots, after Disco Elysium's Thought Cabinet), `wiseLines` (quoted lines under fitting scenes); plus a list of real events with rarities.
- **Open:** the four questions at the end of the council doc. Handoff gets a short section only (docs only; other threads are editing it).
- **Decided (Jacob, same day):** the council's order stands (`yourTable`, `freedmen`, `wiseGuests`). Plato appears only within a year or two of his real visit (about 388), so not in the 405-395 game and not as a what-if. Still open: the table's screen, and whether the households of the banished are in.
- **Decided (Jacob, same day):** beliefs "should be a core pillar of our character". The households of the banished stay in as a rare, labelled scene ("Keep it as a rare thing", read as the answer to that question). Still open: where the table lives on screen.

## 2026-12-19 (thread 63, tables, beliefs, guests, freedmen built)

- Built behind five switches, off by default: yourTable, beliefs, wiseGuests, freedmen, yourNature; preset tablesAndSages = test 6 + those. Why: Jacob said "Go" after the council (PR #161).
- Beliefs change the run (a rule for good once settled); traits only open extra choices or modifiers. Why: Jacob, "Beliefs are more important than traits. Traits give you extra modification or option. Belief should fundamentally change your run."
- CK3-style choices gated by your nature got their own switch (yourNature), because they change the default game's event answers. Why: rules changes stay behind switches; the default digest stays the same.
- Plato appears only from autumn 390 to summer 386. Why: Jacob, "Plato only when he really came or at least close like a year or 2 within".
- Belief icons are library pictures on a bronze coin flan (no unverified city coins). Why: art library first; triskeles dropped because its note says "general knowledge, unverified".
- Fixed a Test 6 crash: women of groups with no women's names (Campanian, Iberian, Celtic, Greek abroad, Libyan) take names from the Sicilian Greek pool (Libyans: Punic), `data/census.json` femaleFallback. Why: 5 of 100 careful-bot Test 6 games crashed; Diodorus 14.9.9 has Campanians marrying the Greek women of Entella.
- Thread 55's oracle prophecy plugs in through the beliefs API (registerSayings, forceBelief for suspicious or cautious rulers, offerBelief otherwise). Why: Jacob, "Not everyone would fear a prophecy".

## 2026-12-19 (thread 61, early-access roadmap council)
- **Done:** a roadmap council, nothing built: `docs/roadmap.md`. Studied Hades, Slay the Spire, Darkest Dungeon, Manor Lords, Kenshi, Against the Storm, Frostpunk 2, CK3's Chapters and Valve's early-access rules, each cited.
- **Recommended (Jacob's call):** named updates from 0.1 "The Sword" to 1.0 "The Historian", one theme each (system, story arc, art pass, fixes, playtest); starts arrive with the system they need (397 landing in 0.1, the follower in 0.4, the heir in 0.6, Hieron II in 0.7, Agathocles in 0.8, Gelon and Hieron I in 0.9, your own Syracuse in 1.0); the Godot move after the Phase 2 gate and before 0.1 (the Manor Lords lesson: no big rebuild mid-early-access); a Krita trial now, painted scenes during the move, an art pass per update. No dates, sizes only.
- **Open:** Jacob decides the Godot timing (asked in the thread), the order, the 0.1 default switches, Steam, the Krita trial. Scope and phases unchanged.
- **Changed (same day, Jacob):** "I don't want to play test 5 tbh I'll playtest 6 which is our current work". The roadmap's "Now" step is test 6, the combined build, instead of test 5.
- **Decided (Jacob, 2026-12-19):** move to Godot after the Phase 2 gate and before early-access 0.1, so 0.1 is the first Godot build. Until the gate the browser stays the game.

## 2026-12-19 (thread 62, Duet's round-2 PRs merged, questions answered)
- **Done:** Duet's fourteen PRs merged one by one (squash, each brought up to main first), in Duet's order: #138 source gaps, #139 games library, #151 bug hunt, #156 Test 5 rulebook, #147 fresh-eyes playtest, #140 story metrics 2, #142 thirty matters, #146 events 395 to 385, #153 glossary, #154 wordings, #155 Syracuse city, #149 coins, #152 portraits, #141 Godot trial. All add new files only (docs, drafts, two report scripts, `godot/`). The roadmap (#148) came in through this thread's PR, both sides of the two notes files kept.
- **Checked on all fifteen together:** 253 tests pass, typecheck clean; 100 seeds default and 100 on `test6`: 0 crashes, 0 broken states.
- **Decided (Jacob, 2026-12-19, "Allow it", via Duet's #149):** CC BY-SA photos of coins are allowed, keeping each picture's share-alike credit. `assets/library/README.md` says so; the library test is widened when the first photo is imported.
- **Decided (small calls, Jacob: "If possible answer its questions"):** 21 of Duet's 23 questions answered in `docs/answers/2026-12-19-duet-round-2.md`. The four that held up fixes: screens tell the truth, words follow the code except the Libya vow (a code bug); a man sent outside the walls loses his office; the guard's land demand says what answers it, and a switch may let a taken town answer it (check `payInLand` first); moods and ranks in words.
- **Done (small fix, Godot trial):** `menWords` puts commas in by hand instead of `toLocaleString`, so a runtime without language data prints "10,000" too. Same text in Node.
- **Decided (Jacob, 2026-12-19):** "After duet is done and merged lets call it 6": Test 6 is main after these merges. Republished to the test link.
- **Open (Jacob):** add "Stalled plots break" and "Fewer, truer whispers" to Test 6 (asked on a card); a Steam page ever (no hurry).
- **Decided (Jacob, 2026-12-19, "Add both"):** `plotsBreak` and `truerWhispers` join the `test6` preset (Test 5 had left them out by accident). Test 6, 100 seeds, simple bot: 0 crashes, 0 broken states; 6.95 plots a game, 1.78 strikes, 0.94 blows landed; ended killed 52, exiled for good 20, survived 28. Not tuned. Test link updated.
- **Decided (Jacob, 2026-12-19):** "Steam page in far far future MAYBE. Don't worry about it." No licence work until then.

## 2026-12-19 (thread 55, three story specs)
- **Done (Jacob: "Yes do that"):** specs, nothing built: `docs/council/2026-12-19-three-story-specs.md`. Switches proposed, all off: `prophecy` (a private oracle on the ruler card, Diodorus 15.74.3; Oath's Visions), `nightAssault` (a siege order you can lead yourself; failure makes fear-held towns throw out your partisans, 14.88.2 to 14.88.5), `ownMan` (a commander's standing grows into his own deals, marriages and cheers, 14.102.3, *Dion* 11, 15.17.2). Built on sieges, town fear, scenes, commission, strain and scars, and the war council's idea 4.
- **Decided (Jacob, 2026-12-19), standing rule:** real events are either in the game or the model for an event; they fire on conditions and a rarity (common, uncommon, rare, once in a game), never as a rule; tagged by core theme (tyranny, democracy, philosophy, ambition); Syracuse first, other Greek cities borrowed and labelled.
- **Decided (Jacob: "You decide"):** build order prophecy, night assault, brother; a fulfilled prophecy adds no danger; standing shown as words.

## 2026-12-19 (thread 55, the prophecy built)
- **Built (Jacob: "Do it"):** switch `prophecy`, off by default, offered as a "new" tickbox beside every preset (`besidePreset`), Spec 3 of `docs/council/2026-12-19-three-story-specs.md`. One saying of three on the Yourself card in a closed fold ("You will die when you have conquered your betters", Diodorus 15.74.3, and two invented). The saying is drawn from the seed with no die, so a game plays move for move as without it (tested). Reminders in the battle scene after beating Carthage, the town-fate scene for Rhegium and Motya, and the plot scene when the guilty include your kin; a friend you tell (new action "Tell a friend what the oracle said", once a game) adds his reading. The ending has a new part "The oracle" saying which reading came true, by how the rule ended. Data `data/prophecy.json`, code `src/core/prophecy.ts`, tests `tests/prophecy.test.ts`.
- **Decided (small, here):** readings are marked by deeds: beating Carthage without terms or silver, putting to death, imprisoning or exiling a kinsman (or killing kin in the plot scene), a plot with kin in it striking, taking Rhegium or Motya, the city rising (phase 1) or being seized while you are away. Kin means the family faction or the player's kin list. Not in Test 6 by default; Jacob ticks it.
- **Counted (not tuned):** 120 Test 6 games with the oracle (careful, iron hand, patron, 40 each): a reading came true in 62. Punishing kin is the commonest mark; beating Carthage is rare (bots seldom beat Carthage). 100 seeds default and 100 on Test 6 plus the oracle: 0 crashes, 0 broken states.
- **Not built:** telling a friend does not leak through the secrets switch yet.
- **Changed (Jacob, same day: "Lets do 1", "Certain traits react differently to different events. Not everyone would fear a prophecy", "Traits and beliefs and events should all tie together"):** the oracle now has effects. Traits decide belief: suspicious, cautious, grim or dutiful rulers believe it and cannot scorn it (Dionysius is suspicious); bold, proud, fiery or brave rulers never take it in; others may scorn it once (new action "Put the oracle out of your mind"). Believed: a deed it warns of adds 2 strain, holding back (terms or silver after beating Carthage, sparing plotters of your own blood) eases 1. Others react once a season by their traits (those who fear: -1 when you defy, +1 when you heed; those who scorn: the reverse); the first defiance of a scorned oracle costs the citizens' mood 1. The friend's advice follows the same traits. Coordinating with thread 63 so the oracle becomes one of its beliefs (switch `beliefs`, PR 161) rather than a second system.

## 2026-12-19 (thread 64, Duet's faces)

- Duet's town faces go into the game with the town casts behind a new switch, `townCasts`, on in Test 6 (Jacob picked "Yes, as a switch in Test 6"). Why: none of the 76 faces matched a person in the game; the town casts were written for the town boards' seats.
- Houses are seated by the years the draft gives them, in the game's start year. The draft's leans are used. Carthage's new cast, the off-map towns and the coin photos stay in drafts.

## 2026-12-19 (thread 55, the oracle as a belief)
- **Built (Jacob: "Can we work this into the new belief system? ... Not everyone would fear a prophecy"; "Traits and beliefs and events should all tie together"; "Belief should fundamentally change your run"):** with switches `prophecy` and `beliefs` both on, the oracle is a saying in one of thread 63's three belief slots ("The god's word: ..."), registered from `data/prophecy.json` through `registerSayings`. A suspicious, cautious, grim or dutiful ruler has it forced on him (`forceBelief`); anyone else is offered it and may take it, a bold man too. Letting it go (`dropSaying`) is scorning it; the old "Put the oracle out of your mind" action is closed while beliefs are on. Fearful traits settle it a season faster, scornful ones a season slower. While it settles: defying adds strain, heeding eases it (as before). Settled: the warned deeds are closed (a beaten Carthage only gets terms or the silver; no executing, imprisoning or exiling kin, and kin among plotters go free; Rhegium and Motya, if they fall, are left free as allies), and while no reading has come true, the first blow that should kill you wounds you instead (once a game).
- **Changed elsewhere (small):** `src/core/court.ts` gains a `private` flag so a guest never offers the oracle's saying at random; thread 63's card test skips private sayings. `scripts/build-library-art.mjs` gives the oracle's beliefs the tripod icon. `src/core/conquest.ts` lost a stray top-level `void nameOf` that broke module loading once prophecy imported court. My no-die strain ease is renamed `calmStrain` (main had its own `easeStrain`).
- **Count:** 120 Test 6 bot games with both switches: Dionysius is suspicious, so it was forced and settled in all 120; the fatal blow was turned aside in 30; a reading came true in 45; the ruler was still killed in 25. Not tuned; Jacob judges.

## 2026-12-19 (thread 63, more beliefs; Test 6 gets the court, beliefs and oracle)

- Fourteen more beliefs, each from a saved passage, pulling different ways (might is right, equality, the best few, the one best man, empire as tyranny, Sicilian unity, generosity, persuasion, the philosopher general, the Delphic maxims, the goddesses, Solon's refusal). Why: Jacob, "Could we do more", with beliefs a core pillar.
- Sayings come when the moment fits, not only from guests. Why: one guest a game made beliefs too rare to be a pillar.
- Test 6 now includes yourTable, beliefs, wiseGuests, freedmen, yourNature and prophecy. Why: Jacob said "Yes" to folding them in before he plays.
- The court's events are drawn once a season when one could fire. Why: they never fired before (thread 55 found it).
## 2026-12-19 (thread 55, night assault and the brother built)
- **Built (Jacob: "Build both"):** Spec 1, switch `nightAssault` (`data/night.json`, `src/core/night.ts`, `tests/night.test.ts`): a siege order once a walled town has been besieged a season; you or a captain climbs (you +1; a winter storm or a wall of 3 +1); three results by how far the roll falls (taken, then every town that fears you fears you more; within 2: inside and thrown out, a third lost, possible wound and the mark "Saved only his corslet" (+1 when you lead an assault, −1 defense for a year), and every town on your side with fear 2+ and lean 0 or less rolls, 1 to 3 it drives out your partisans and goes free (14.88.5); further: a sixth lost and the siege lines reset). A captain's failure asks you to share the blame or blame him. Shown as a scene (torchlight art). Bots try it only in a storm or against a strong wall.
- **Built:** Spec 2, switch `ownMan` (`data/own-man.json`, `src/core/own-man.ts`, `tests/own-man.test.ts`): standing of his own for men in command (generalship, fleet, citadel, your army), four words on his sheet; +1 for a battle won in command and for each year in command, −1 for a battle lost or a command taken away; from "his own man" +1 to battles he leads; three events (a peace of his own, 14.102.3; a wedding you were not told of, *Dion* 11; his men cheer him, not you, invention after Republic of Rome); a dismissal costs opinion −2 and his faction −1, and from "a power in the city" starts a plot. Leptines starts trusted.
- **Not built from Spec 2:** "his death breaks his wing" (needs the war council's wing commanders, not built) and standing from a town's command (the contested board has no town commands to hook).
- **Fixed (found here):** `drawEvents` never drew the events in `data/court.json` (thread 63), so none fired; they and the own-man events now draw on their own only when one is eligible (no extra die otherwise). 30 games with thread 63's switches: 0 fired before, 104 after. Thread 63 told.
- **Count (120 Test 6 bot games each, not tuned):** night assault: bots tried it 3 times (walled sieges are rare for bots); own men: 78 men reached "his own man", 70 rises to "a power in the city", peace 60, wedding 61, cheer 1, 33 plots from dismissals; Leptines ended the rule in 3 games.
- **Decided (Jacob, 2026-12-19: "Yee"):** `nightAssault` and `ownMan` join the `test6` preset. Thread 63's own fix for the court draw (PR 164) is kept; the own-man events join that same draw.
## 2026-12-21 (thread 67, the new game's look and sound)
- **Built:** the look for the overhaul in `ui/look/` (heads, map, sword, chains, emblems, scenes, battle backdrops, title, ending) from `scripts/look/`, and sound in `reign/sound/sound.ts`. Thread 66 wires it in.
- **Decided:** you are the only bronze head, your men are marble or clay, Carthage is limestone; red means danger only; the man who speaks is the biggest thing on screen. Why: Jacob asked for looks first, with Darkest Dungeon and Sovereign Tower as inspiration.
- **Sources of pictures:** The Met's Open Access (CC0) photos. Every one is credited in `ui/look/art/portraits.json` and `credits.json`; a missing date or accession number means it was not checked.
- **Built:** 13 struck silver coins for the end of a reign (`ui/look/art/coins/`, `scripts/look/make_coins.py`), our own designs. The three legs of Sicily are about 80 years early for Dionysius (Agathocles, 317 to 310 BC); kept because thread 66 asked for them, and noted in the credits.
- **Built:** a town-wall backdrop for assaults (`battle-town`), with its wall-top where the battle code puts ladders and defenders.
- **Open:** nobody has listened to the sound yet. The battle backdrops wait for the battle scenes. The game has no page showing the picture credits.

## 2026-12-21 (thread 77, making-games rules)

- **Written:** `docs/making-games.md`, 20 rules to carry from this game to the next ones, each with a source or marked as ours. Asked for by Jacob: "you'll have to discover and establish general rules and guidelines we can carry over to the next game." Also a Claude Doc: https://claude.ai/artifact/XKwZQxnqwKv1fLL9gzbD5p.
- **Added to `CLAUDE.md`:** a short pointer to them, and the no test (rule 19). Jacob, later the same day: "I haven't asked for new features. This is all you I'm just throwing out inspo." So the test is a check on Claude's own additions, and Claude decides what goes in.
- **Our starting numbers, not Jacob's decisions:** one week to a playable toy, three playtests, then stop or go on.

## 2026-12-21 (the overhaul: a new core game, thread 66)

- **Decided (Jacob):** "The game isn't fun. The UI sucks. The core pillars and gameplay loops aren't defined. We need a total refactoring or overhaul." Then: "When I come home I want a bold new version of our game", "Go crazy", "Cut stuff", "I want a lawful evil vibe. Feel like tywin", "Adamantine bonds". The design calls inside that were delegated to thread 66.
- **Decided (Jacob):** the Damocles story stays the core and the name. No whole new campaign: depth, not breadth. "Complex and deep and interwoven." Board-game scope, "the first" of many prototypes. The writing must not read like AI; take it from the ancient texts. "I would rather you be a copy cat of other games than make something unfun."
- **Built:** a new game in `reign/` (rules, content, page), separate from `src/` and `ui/`. One page of design: `docs/reign-design.md`. It has its own link; the Test 6 link and the old game are unchanged.
- **Checks:** `tests/reign.test.ts`; `node scripts/reign-sim.ts 200 [learn|tyrant|damocles]`. On normal, 200 games each: does nothing 0%, random 0%, same routine 1%, marches every season 1%, attentive 19%. On the first level the attentive player wins 41%. People read more than the bot does, so watch real games before making it easier.
- **Moved:** the old game's rule "all rules changes are switches" doesn't apply in `reign/`.
- **Fixed:** a spare face (`camarina-menes`) in `ui/art/town-faces` that failed a test of the old game. The new game uses its own picture of him.

## 2026-12-21 (evening, thread 66: coins, great works, and the third playtest)

- **Asked (Jacob):** "Can we work in coins somehow". **Built:** every reign strikes its own coin (`reign/core/coins.ts`): five fronts for how it ended, eight backs for what you did, kept on the title screen. The designs are ours. The three legs on Sicilian coins are later than this game (Agathocles, 317 to 310 BC), so nothing in the game calls them a sign of Dionysius' time. New scenes from pseudo-Aristotle, *Economics* 2.2.20: the women's gold, and a city for sale.
- **Built:** one great work a reign (`reign/core/works.ts`, from Diodorus 14.7 and 14.41 to 14.42); soldiers for hire; a warning in the last year before the landing; what was written of him, at the end.
- **Fixed after playtests 2 and 3:** a broken plot buys two quiet seasons. A man you've made great (might 8 or more, with no oath and no hostage) may start to want your chair, because being generous to everybody still won. "Enrich your friends" now makes men grow faster.
- **Checks (200 games each):** generous to everybody wins 40% on the first level and 18% on Tyrant, about the same as the attentive bot (41% and 16%). A fixed routine wins 1 to 3%.
- **Built:** the man who loves you. If the table has been quiet for four seasons, a loyal man with no oath and no hostage may decide that the city shouldn't have a tyrant (once a reign). His first clue says that he doesn't hate you. Modelled on Harmodius and Aristogeiton and on Dion; the scene is invented. **Measured** (150 games a player type): every reign now has a plot, usually from the third or fourth season, about two a reign. In 55 to 86% of reigns the plotters come within 2 points of the guard or beat it.

## 2026-12-21 (battles for the new game, thread 72)

- **Done:** battles are one full-screen scene with at most three choices, replacing the single "in the balance" choice. See `docs/reign-battles.md`.
- **Decided:** a battle can be lost even with the numbers slightly on your side, and the commander's skill and his real hold to you move the line. Why: the first count had the careful player winning 99% of town battles, and it didn't matter whom he sent.
- **Decided:** a man killed by the enemy brings no dread and no feud, so arriving late is a real temptation (Diodorus 14.72.3).
- **Done the same night:** three more openings each for the landing and the camp, so a second reign rarely repeats them.

## 2026-12-21 (night, thread 66: what men remember, and the general)

- **Built:** a man now remembers the deed, not the scene's title. `reign/data/deeds.json` has one plain phrase for each of the 186 choices that hurt somebody, used on his card, in his own mouth when he breaks, at the trial and at the end. A test fails if a hurtful choice has no phrase.
- **Built:** the loyal man says why ("The city used to vote"), with four answers. Clues no longer give away what you haven't learned.
- **Built, from Jacob's "Reigns as a inspo option maybe":** too much of a good thing. A big army adds up to 4 to a plot that its general has joined, and nothing if you command it yourself. We already had the others: the loved are taken for granted, a big guard goes slack, great men want the chair.
- **Merged:** thread 72's battles. Win rates over 200 games: attentive 46% on the first level and 23% on Tyrant, generous 47% and 25%, fixed routines 1 to 4%.
- **Open:** these are bots. Jacob hasn't played it yet.

## 2026-12-21 (new game, thread 67: the turning year)

- **Done:** the map has four seasons (`scripts/look/make_map.py`, same terrain source) and snow in winter; the season's report is a full page with a picture; towns, seats and jobs have a picture at the head of their panels; bigger heads on the men's panels; the reign so far is a line of years. Code in `ui/look/seasons.ts` and `ui/look/panels.css`.
- **Decided:** autumn stays dull brown and gold, not orange, so your red land still reads as yours.
- **Done, second pass:** the empty chair shows each man as a head on his own dark plaque with his skills as marks; the great works choice shows a wall going up instead of helmets; the season page shows each job by its medal.
- **Done, third pass:** the season column was up to 2,150 pixels tall and is now 1,140 to 1,320 on the same four saved games. Danger comes first on a dark band, then everything waiting on you in one list, then what you may buy. Older signs and long descriptions are in the tips.
- **Done, from Jacob's "when small the people look pretty similar":** each man is recoloured as a different ancient stone (marble, grey marble, clay, red, yellow, porphyry, basalt), small tiles crop to the face, and each man has his own muted dyed cloth behind him. You stay the only bronze. No drawn outlines: "Neon green outline or something would be awful".
- **Done:** Aristus of Sparta has a face: a long-haired, bearded marble herm head (Met 13.231.2, Roman, 1st–2nd century CE), colored as green serpentine. No portrait of him is known.
- **Board after you pick a man:** the chance sits on the coin's edge, the rings are centred, Aetna, Catana and Leontini have their names beside them, and his four skills fit in one row on a laptop screen (`ui/look/towncoins.css`).
- **Your reign so far** has a picture for each season, and beside a line the face or coin of the man or town it names first (`seasonBand` in `ui/look/seasons.ts`).
- **Wrong-century pictures removed:** the scene picture `trial` was Pilate with a man in plate armour and is now David's Death of Socrates; `sickness` was a sleeper in plate armour and is now an Athenian funeral plaque of about 520 to 510 BC; two church towers are painted out of `siege`.
- **Changed, from Jacob's "Why draw coins is that better than real coins pictures":** the coins are photographs of real ones now (`scripts/look/coin_photos.py`, credits and licenses in `ui/look/art/coin-credits.json`). Syracuse is Euainetos's ten-drachma piece at the Met. Leontini, Catana, Messana, Gela, Acragas and Panormus are their own coins. The Gorgon, Athena's helmet and the barley at the end of a reign are real too. Still drawn: the other nine end designs, which no real coin shows, and Aetna's blank.
- **Open:** Motya shows the Acragas eagle it copied, and says so, because we found no free photo of its own coin. Seven coins use CC BY-SA photos from museums that allow photography for non-commercial use only. Before the game is ever sold, ask those museums or run `coin_photos.py --free`, which swaps in versions free for any use.
- **Done, from Jacob's "personal bias towards maps and coins":** each town on the map is marked by its own coin (`scripts/look/coin_towns.py`, real types from `docs/research/coins-405-380.md`, our carving). The rim shows who holds it, a town you take is struck with your coin, and a sacked or emptied one goes dark. Aetna has a blank: we found no coin for the exiles there.


## 2026-12-22: the men play back (thread 76)
- Jacob wants other men who react to him and do their own things, not an opinion number. He also asked whether rivals are too ambitious. Size held to: two at a time, three possible goals, about eight moves, a trace for every move, one off switch.
- Our decisions: a man acts only with what he really has; his moves are paced, never made stronger because the player is winning; the page crosses out suspects for the player.
- Win rates in 200 scripted reigns each, plans off then on: Tyrant 21 to 27% then 20 to 24%; first level 49 to 50% then 43 to 46%.
- Open: whether it's fun. No person has played it yet.

## 2026-12-22 (overnight, thread 66: hard when you play it well)

- **Asked (Jacob):** a game that stays challenging "even when I'm optimizing and playing smart", other men who react to him, and Paradox-style tooltips on any term or number. Also: "Don't optimize the fun out of the game", and strong strategies are fine.
- **Rule we follow:** we don't tune to a win rate. When a trick always works, somebody in the game answers it.
- **Built:** `scripts/reign-optimizer.ts`, a player that sees only what you see and breeds the weights that win most. Against the build of 1 AM it won 74% on Tyrant, by trimming every man with favours, swearing everybody, and ignoring the people.
- **Answers:** one embassy a season, and Carthage courts your allies. The man who began a plot lies when a debt is called. A debt can't be called in the season it's made. Making a man decline his honours costs his heart 1 (2 if he's proud). A spared town goes over when Carthage lands if the people are below 5. If the people are at 1 or less when a season ends, they come up the hill, and all four answers cost something.
- **Built:** tips inside tips (`reign/ui/gloss.ts`), what moved each number last season, a fourth choice for a fallen town, a surrender for each town, men who do their work in their own way, big moments for breaches and lost towns, and stories that rest for two reigns after you've seen them.
- **Merged:** men with plans (thread 76), seasons and panels (thread 67).
- **Open:** whether the men with plans make it more fun. They come out if they don't (`plans.on` in `reign/core/rivals.ts`).
- **Asked (Jacob):** "Consider if raw numbers is the best way to measure every stat". **Decided:** what a ruler can count stays an exact number (silver, walls, ships, army, guard). The people's mood and dread keep their number but show the stage beside it ("People: sullen"), because the stage is what changes the rules. A plot's strength is now an estimate, from "6 to 9" with a fair spymaster to exact with the best one or once you know every man in it. A spymaster who is in the plot reports it low.
- **Oaths bind both ways:** harm a sworn man who isn't guilty and every other sworn man is free. The best learned player swore everybody, then broke whom it liked.
- **Round 7 playtest (thread 71): the men with plans stay.** "It didn't go dull, for the first time in Tyrant." No single routine won. Fixed from it: a man who shows himself is known, his change of mind shows in play, following a man clears him or points at him, a promise that a town will come over holds, no man is named as his own friend, repeats go round a list.
- **Battles:** what winning and losing are worth is said before you choose. When it's going badly you can bring the army home for one army instead of two or three. Winning by 3 or more pays.
- **Sparta (new):** one man, Aristus (Diodorus 14.10.2 to 14.10.3), who comes three times. Why: seasons 5 to 7 were the weakest, and a foreign power as one person was in our 0.1 scope. He replaces two map jobs (the liberator, the Spartan in the harbour).
- **Asked (Jacob):** "During events can you see your resources or tab out to them?" You couldn't. **Now:** the numbers stay on screen, with their tips, above every scene, battle, trial and report. "Look at the city" puts the scene down; you can look at the map and the men but not act, and then go back to it. Not in the opening scenes, where there is no table yet.
- **Eleven scenes from Thucydides, Herodotus, Xenophon, Sophocles and Justin** (`reign/data/audiences-3.json`, sources in `docs/research/audience-scenes-3.md`).
- **More people get in to see you.** The long stories took nearly every audience: 1.2 ordinary ones a reign, from 25 different scenes in 150 games. Now at least every third season somebody new comes as well: 3.4 a reign, 62 different, and the long stories still finish (2.9 a reign, 3.0 before).
- **First ten minutes:** the title page says the goal and the danger, and Himilcon's number has his name on it.

**2026-12-22, early morning: second round before Jacob plays**

- **A newcomer's reign** (`/mnt/project-files/playtests/2026-12-22-newcomer/`, won in season 12; the tester had seen some notes, so it says nothing about difficulty). Fixed from it: the season report opens with the biggest news; when a plot grows by 3 or more the panel says why, if somebody honest has your spies; plots and one man's private scheme each say what they are; "If Himilcon came today" shows the siege sums from the first year; under every man on stage you read how he stands with you, and in a battle a line of his story as well; colours of an enemy's strength were backwards; towns that open their gates at the landing are named; the end summary knows which towns you held and that you had your enemy killed.
- **Fewer repeats:** oaths, public apologies, a cruel doorkeeper and the pay-chest have more than one text.
- **Town coins are photographs of real coins** (credits in `ui/look/art/coin-credits.json`). Each season in "Your reign so far" has a picture.
- **Every scene fits a laptop.** Long ones are set smaller, and "More below" shows if anything is still hidden.
- **Browser checks:** 80 random games clicked to the end and 3,079 screens from 30 longer games drawn, with no page error and no broken text.
- **Left alone on purpose:** "generous to everybody" wins about half its games on the first level and about a quarter on Tyrant. That's a strong strategy, not a solved game. Look again after Jacob has played.

**2026-12-22, midday: after Jacob's first play**

- **Verdict:** "in general things are too obtuse. hard to know what to do and why to do it and why things are happening and what things mean". Clarity comes before anything new.
- **What to do:** `reign/ui/agenda.ts` lists what the season needs, worst first, each with its reason, and ticks itself off. A short copy stays on the map while you look at a man or a seat. The bottom bar names the next thing and takes you there.
- **Why:** every order says what it would change ("Could turn becomes Held"). A man who works badly on purpose gets his own line in the report. The report also says how each man took the season.
- **What will happen:** `forecast()` in `reign/core/clear.ts` adds up what you've been told. The change is shown beside each number, with its causes on hover. In about nine seasons in ten it's exact when nothing unforeseen happens. What men hide isn't in it.
- **Held, Could turn, Ready to turn** replace the mood words under each man. They use only what the player can see. When fear hides what a man feels, the panel says so.
- **A first reign starts small:** three cards instead of twelve screens before the map, then four seats and one kind of order. Spies, marriage and the oath come in season two, walls, ships and the empty chair in three, trials, hostages and the knife in four, private schemes, the year's goal and great works in five. The other two levels hold nothing back.
- **Taking a town** has its own screen and says if there was no battle, and why.
- **The season's report is no longer a page.** It settles row by row in the side panel, beside the map, while the numbers at the top climb. What you couldn't have expected sits in a dark box on top. On a phone it's still a page. (Thread 81's study.)
- **One season, one report.** After a march there used to be two or three, with different numbers. The report now waits until every battle and town is settled.
- **Silver adds up:** each seat shows what its work cost, and "Dues and pay" shows the rest.
- **"If it's him":** when there's a plot, one line for each man who fits, saying what happens tonight if he's in it.
- **The end of a reign says what would have saved you.** On the first level you can play that season again. The two harder levels don't offer it.
- **From a second tester who only skimmed** (`/mnt/project-files/playtests/2026-12-22-skimmer/`): the list says what a job pays, which jobs bring silver, which seats can't be paid and which arm is weakest against Carthage; "Held, but bitter"; a line when a plot is over; a warning on any choice that makes men hide what they feel; lasting costs as chips; the red button only for a man who can do the job.
- **Words:** the skills are now War, Money, Speech and Spying.

**2026-12-22, afternoon: a clearer screen (thread 81)**

- **Studied** how EU4, Civ V, Into the Breach, Slay the Spire, Against the Storm, Wildermyth, Suzerain and CK3 show what to do and why. Sources are in the study: https://claude.ai/artifact/7mUi9BQm2PccgMjzJHB3T7.
- **Our proposal, not yet Jacob's decision:** one list says what will happen if you end the season now, and afterwards the same list says what did. Surprises go in their own box. One new thing a season. Red, amber and green mean only "will hurt you", "could be better" and "fine".
- **Mock-up:** `mock/clear`, a demonstration only. `node mock/clear/check.ts` plays 600 games and compares every promise with the result.
- **Lesson:** a forecast has to be tested against the engine. Ours was wrong several times before it was right.

**2026-12-22, afternoon: other tyrants (thread 84)**

- **Our proposal, not yet Jacob's decision:** each tyrant is one reign with its own shape, not three stages. See the last line of `docs/later.md`. Nothing is being built, and `docs/scope.md` hasn't changed.
- **From Jacob today:** Jacob doesn't want Spore ("mini games with little connection"). The empire "sounds awesome because I love geopolitics and scale but also yeah I don't want to get swamped and lose focus of core pillar".

## 2026-12-22 (what makes games fun, thread 83)

- **Study written, nothing built.** https://claude.ai/artifact/6Yb7Dvg2SKrhwSoeArtSEr. Its proposals wait for Jacob.
- **Main finding (ours, not yet Jacob's):** rules should be certain and men uncertain. With scripted players on the first level, a plot able to kill exists in about one season in eight before Carthage lands, only about 6% of a careful ruler's killers had a personal grudge, and two games in three were already decided before the landing.
- **Stages (proposal):** acts of one game, with the same men, table and actions; nothing taken away at the join; one new pressure an act; each act has its own ending. The empire act would need to move onto the main screen.

**2026-12-22, afternoon: two changes from the fun study (thread 66)**

- **A living plot is the first thing on the season's list,** as a question: "Who wants you dead?" It used to count as done, and drop to the bottom, whenever your guard was stronger. It still says how strong the plot is, whether it can come this season and what to do next. Once you have spies looking, it no longer counts as a thing left to do.
- **A betrayal recalls what was between you:** something he once told you, what you gave him, his oath and his seat. It shows when he's found out, when he fails, and at the end of the reign. His real reason stays beside it. The lines he can be held to are in `reign/data/vows.json`; when a man says one, it goes to the top of "Overheard".
- **Measured:** in 120 scripted first reigns, 61 ended by the sword, and 44 of those quoted a killer back.
- **Not done, waits for Jacob:** clues that leave more suspects, and taking away "You live". A reign begun on the last version still loads.
- **Three small faults found by thread 74:** presents under "Enrich your friends" now show in "Dues and pay" and in the forecast; losses such as "Himilcon +1" are red; taking a Carthaginian town only says that he's coming a season sooner when he is, and with one season left it no longer gives you another. A town that doesn't stand in his way no longer says "Himilcon −undefined".

## 2026-12-22 (thread 74: the empire act)

- **Asked (coordinator, from Jacob's wish to use the week's usage well):** get the empire act working against the newest first act, on its own branch, ready to switch on, and not live. Jacob's reaction to the first act decides whether it goes in.
- **Decided:** it's a second sitting with the same men and not a new campaign. 14 turns of two years, 396 to 368 BC. You win if Syracuse and four other towns stand after you die.
- **Decided:** distance is the main rule. The further away a man is, the less holds him, and you only have his letters.
- **Decided:** one man at a time may mean to be a king, and every step he takes leaves a trace. The first trace never points at fewer than three men.
- **Decided:** battles, trials, plots and bonds are the first act's own, so there's nothing to learn twice.
- **Counted:** in 100 won first acts each, the scripted player who reads the letters won 49% and the six others 0% to 18% (first version).
- **A fresh tester won easily by letting every town go free, then waited 24 years.** So a free town now listens to one man at your table. Lose him and you lose the town, and he's the stronger for having it. Freed towns also ask for help, and the good name that they want from you goes up with their number.
- **Counted again:** reading the letters wins 38%, reading them and freeing every town 26%, oaths and brides 10%, fear 7%, freeing towns without reading 4%, grabbing 3%, staying home or doing nothing 0%.
- **Second playtest (same tester, two endings, both lost):** fair, and a story worth retelling. Fixed from it: the plot is counted again when a man leaves it; a murdered man is told what stood, what became of his son, and that he'd accused his killer; errands get harder from 384 and have second versions; the army warning comes four years early. Counted after that: 34% for the best scripted player, 22% if it also frees every town, 9% or less for the rest.
- **Decided:** being murdered is never a win, even with enough towns standing.
- **Open:** whether it's fun. No person has played it yet, only testers and scripts.

## 2026-12-22, evening (thread 74: the second act, rebuilt)

- **Asked:** Jacob: "Can you get started on another stage or character". The coordinator chose the empire, rebuilt to play on the first act's season screen, after Jacob's "You're right I don't want spore" and "yeah I don't want to get swamped and lose focus of core pillar".
- **Decided:** no new screen and no new turn. A town is a seat. Sending a man there takes him off the table and out of sight. That is the only new rule.
- **Decided:** it runs 395 to 392 BC, 12 seasons, against Magon, and ends when he goes home. The 28-year version with old age and an heir is dropped; it was a second game.
- **Decided:** the page shows what ties a man and what his town can stand against, and never whether he'll hold.
- **Decided:** a gate opened from inside costs more than one that falls: the man brings half his might to Magon.
- **Decided:** 5 towns to win. With 4, players who never looked at their men won a third of the time.
- **Decided:** the last season is a fight at home, because Magon arriving with 7 against 21 was no ending.
- **Counted:** 250 won first acts each: attention to the men 31%, the best fixed habit 21%.
- **Open:** whether it's fun. No person has played it.

## 2026-12-22, night (thread 74: the second act after its playtest)

- Carthage brings 2 more for each town you hold past five when it lands. Why: the tester's careful ruler had six towns after a season and was never pressed. Being big now has a price, and it's written on the screen.
- Magon's offer to buy a man is only made for one who is still loyal. Why: buying the traitor was no choice.
- Letters are a weaker clue: some loyal men flatter and some leaving men complain. Why: the tester stopped reading once the rule was known.
- **Six more faults, found by thread 74's playtest:** an ally is no longer offered as the year's goal; a town taken a second time has its own scene; nobody asks if a man who married into your house is single; an envoy isn't told that they'll open the gates; a story cut short doesn't start again; the last page names your allies.

**2026-12-23: every scene rewritten (thread 86)**

- **Why:** Jacob's "in general things are too obtuse". Clear about how things work; still uncertain about what a man feels.
- **Rules for scene text from now on:** the title is a statement that says who wants what, never a question, because the story log puts a full stop after it. The first paragraph of the line afterwards says what you did, so it makes sense in the log alone. Job titles start with a verb and stay under about 25 letters, because the map labels are narrow. No clever last lines.
- **Cut as repeats:** five audience scenes, listed in `docs/handoff.md`.
- **Measured:** the text of a scene went from 33 words to 29 on average, and the longest from 71 to 46. All the text together is only about 6% shorter, so most of the gain is in clarity.
- **Checked:** 402 tests pass; 100 seeds of the old game and 240 reigns of the new one ran without a crash or a hole in the text; every scene was opened at computer and phone size.

## 2026-12-22 (gods and religion, thread 88)

- **Jacob asked** for ways to add "some creative god/religion flavor or minor mechanic". Ideas only, nothing built: https://claude.ai/artifact/M6a7tm8Gty3u4Ks9UeGnsG.
- **Our proposal, not yet Jacob's decision:** the men disagree about the gods, by trait, and the game never says who's right. No favour meter for each god.

**2026-12-22, night: three more changes from the fun study (thread 66)**

- **Asked for by Jacob only as "KEEP GOING MORE WORK".** Which changes to build was our pick (3, 4 and 5 of the study). Jacob hasn't played them.
- **Early clues leave more than one man.** For a plot's first three seasons, a clue that would leave one man alone is held back, unless you earned it (a debt called in, a scene, a man watched). The plot box no longer says "You live": it says whether your guard is enough, and how to find out more.
- **A man asks, then demands, then acts** (`reign/core/asks.ts`, `reign/data/asks.json`). One man at a time, from the fourth season. He asks for what he wants. Put him off or refuse him and he comes back to demand it in front of the others. Refuse that, and if you don't hold him he starts or joins a plot, or leaves for Carthage. Each answer says how he'd stand afterwards. The season list keeps count, and a favour or the seat he wanted settles it. A man who wants your chair now mostly starts a plot only after this, or when nothing holds him.
- **The last season of the siege** (`reign/core/gate.ts`): fresh men come to Himilcon, he attacks walls, harbour and field at once, and somebody has offered to open the small gate. You trust the man in charge, watch it yourself, or pay to brick it up.
- **Measured, 60 scripted first reigns each:** one suspect at the first clue fell from about a third to about a tenth. About a third of killers now have an asking behind them that you can look back on. A careful ruler wins about as often as before (35% then, 32% now); a generous one 60% then, 57% now. **Not achieved:** reigns already decided at the landing fell for the generous ruler (75% to 52%) but not for the careful one (42% to 48%).
- **Cost we found and partly mended:** the askings crowded out the men's own stories. Both can now come in one season; there are still fewer stories than before (0.45 chapters a season against 0.63).
- **Eight faults from the empire's newcomer test,** all in shared files: the favour card counts the might it gives him; a wounded man says so; "How they took it" is higher in the report; "Turn your honours down" shows its effect and the right number; the same breaking scene doesn't come for two men in a row; no tooltip opens until the mouse moves; an apology costs guard when there's no dread to pay with; picking a man and then a job sends him.
- **The version before this** is commit e0f4179 on main (PR 183), and the built page is in the project files, `reign/before-suspects/`.

**2026-12-22, later that night: the siege is played, not only prepared (thread 66)**

- **What was wrong:** we took each scripted careful reign at the landing and let five kinds of player finish it. Once Carthage had landed, playing with care won 46% of the time, and doing the same thing every season won 50%. How you played the siege didn't matter.
- **He strikes your weakest place first,** and one other. The season list already said he would, but it was drawn by lot.
- **Soldiers can go from the field to the walls or the harbour,** for one season at a time ("Where your soldiers stand", `lend()` in the engine). They don't fight in both places, so you may have to choose what to lose.
- **He strikes harder on the first level** (0.8 of his strength at one place, not 0.66) and a little less hard on the others (0.6). Fresh men in the last season bring him to at least 65% of what he landed with.
- **Measured the same way, first level, 60 careful reigns:** careful play now wins about 53%, the same routine about 19%, clicking at random about 22%. In 39 of 44 landings the end depends on how it's played.
- **Still true:** on "Tyrant", about half of the careful reigns that reach the landing are lost whatever is done.

**2026-12-22, evening: signs and the woman with the broom (thread 88)**

- **Jacob's decision:** "Signs and the woman with the broom", from four ideas. The debt to Demeter and the festival plot stay parked.
- **How a sign works:** the man you listen to likes you more and grows by 1 might. A devout man minds it when you explain a sign away. While there's a plot, one man may tell you to go out without your guard. It's usually a plotter, but sometimes an honest man, so it's a clue and not proof. Three sayings give you an answer of your own.
- **The game never says if a sign is true.**

## 2026-12-22 (night): the signs go live
- Done: thread 88's signs and the woman with the broom checked in play and put on the live page. All four answers to a sign now fit on a short laptop screen (1366 by 768) without scrolling.
- Checked: saves from the page before this one load. Saves stopped on scenes that have since been removed (troublemakers, the false bribe, harvest arms, bees, oracle) can be answered and played to the end. The bees and oracle saves were made by hand from the old scene data, because no scripted reign reached them.
- Open: Jacob hasn't played it.

## 2026-12-22 (night): what the game says about a man has to be so
Found by thread 85's test of the younger Dionysius; these four were in this game too.
- **The plot's count:** when you got a man out of a plot, the count still included him until the next season. It drops at once now. If he was your spymaster, the plot box says that he'd been counting low.
- **"They won't come this season"** was stated as a fact, though a spymaster in the plot can lie. The list now says who counted, and "If that's right".
- **The table:** a man's mood (Frank, Sullen, Vengeful) took the place of "Ready to turn". The mood is now a tag over his head. "Taking" is called "Stealing".
- **A man's card:** a man you hold no longer reads as safe when everything you've heard about the plot fits him.
- **Scenes:** the witness against a man is questioned or sent home, not compared or burned. "The tallest man at your table" is the mightiest. A man who has sworn doesn't offer to swear again. A dead man doesn't fall down the stairs.
- **Last page:** it counts only the sons whose fathers are still at your table.
- Not in this game: the raw {F} on the sundial, and the forgery line. They belong to the younger Dionysius.
- Checked: `npm test`, 420 tests, all passing; 100-seed run without a crash; saves from the page before load.

## 2026-12-22 (night): men who came to kill you are guilty (from thread 85's second test)
- **The worst fault:** when a plot struck and failed, the plot was gone before you chose what to do with the men. Killing them counted as killing innocent men: people −1, every heart −1, other men's oaths broken, and "He was innocent". They count as guilty now, for that season and the next. The last page remembers anyone you caught plotting.
- **Trials:** a man you caught and let live can be tried for it for a year (evidence 2 of 4). "The just man is blessed" really takes one vote fewer. A man's house can be taken once; a second fine brings 1 silver. A fine costs heart 3, not 2.
- **What you know about a man:** a card says "Seems loyal" unless you know. If you found out within five seasons that he was against you, a loyal face reads "Says he's loyal", and the card tells you when you last knew for certain.
- **A man who's gone** no longer comes in with a demand he was waiting to make.
- **The plot's count** also drops when you kill or exile a plotter you hadn't known about, and it tells you that he was one of them.
- Checked: 424 tests pass, saves from the page before load, scripted reigns end as before (60 each).
- Not changed: "You moved him out of the treasury" as a reason. The game names his two biggest reasons, added up over the reign.

## 2026-12-22, late (thread 74: the second act after a newcomer played it)

- Magon loses less in each scene, and one who has taken nothing by his third season goes for one town with nearly everything. Why: in the newcomer's game the war was settled by its second season, so his offer and the signal fires had nothing at stake.

## 2026-12-23 (thread 87: the younger Dionysius)

- **Asked:** Jacob: "Can you get started on another stage or character", then "KEEP GOING MORE WORK". The coordinator picked the younger Dionysius. This lifts the stop on a second ruler (2026-12-21) for this one reign, on its own page.
- **Decided:** the same screen, orders, plots and siege as the first act, and one new rule: your father's bonds get 1 weaker each season until you tie a man yourself. Why: Jacob found the game obtuse and doesn't want separate mini games.
- **Decided:** no marching. Why: he inherits an empire, and the reign is about the men.
- **Decided:** you're at home when the exiles land, though he was really in Italy. The scene's source line says so.
- **Decided:** Dion can stay. If he does, somebody else leads the exiles, weaker by 6.
- **Counted:** 150 reigns each. Tying the right men wins 69% / 41% / 35% by setting; swearing a man every season 49% / 25% / 21%; doing nothing 0%.
- **Open:** whether starting at the top is fun. No person has played it.

## 2026-12-23, later (thread 87: the younger Dionysius takes the first act's new dangers)

- Merged main at PR 187. Men ask, then demand, then act in this reign too, and the last siege season has fresh men, three attacks and the small gate. Why: it's meant to be the same game.
- **Decided:** men only ask in seasons whose answer falls due in the same block of years.
- **Counted:** 150 reigns each, tying the right men now wins 55% / 27% / 17%, swearing a man every season 39% / 19% / 11%.
- One count in `tests/reign-empire.test.ts` failed once main and the empire branch were together. Thread 74 settled it (the price of selling a man).

## 2026-12-22, night (thread 74: the price of selling a man)

- Selling a man to Magon also loses you your allies. Why: scripted players who only swore everybody were winning mostly by taking the deal, as often as the ones who read their men. With the price they win 11% against 18%.

## 2026-12-22, late (thread 87: the siege and the signs, in the younger Dionysius)

- Merged main at PR 189 and the empire branch. Why: it's meant to be the same game.
- **Three of the signs are his own.** Plutarch (*Dion* 24) tells of the pigs without ears, the sweet sea and the eagle under this ruler, so here they're marked as history. The bees (his father's) and the moon (already in the Zacynthus scene) are left out.
- **A sign can take the place of an ordinary visitor** even though this reign has a story scene every season. Without that it would almost never have come.
- **Counted:** 150 reigns each, tying the right men wins 37% / 27% / 24%, swearing a man every season 18% / 15% / 12%. Not tuned.
- **Open:** is the first level too hard now? The best scripted player loses about six in ten, mostly to the knife.

## 2026-12-22, night (thread 87: the younger Dionysius after a newcomer played it)

- **Dion can't be married in** (he's already your sister's husband), and at might 9 he wants your chair. Why: the tester solved him with the first click, and keeping him was better in every way.
- **Driving Dion out costs 3 less than it did.** Why: the exiles had 40 against 28, so there was no choice to make.
- **When years go by, tied men gain might and the others lose heart.** Why: all the bonds were settled by season 8 and the rule had nothing left to do.
- **The bonds list says what each bond depends on,** not "yours for good". Why: one broke and the tester couldn't see why.
- **The people help whoever lands at 4 or less, not 5.** Why: at 5 the screen says that they're with you.
- **Counted:** 150 reigns each. Tying the right men wins 33% / 21% / 17%, swearing a man every season 17% / 11% / 9%.

## 2026-12-22, late night (thread 87: Dion in exile, after a second tester drove him out)

- **In exile Dion does five things you can see and can't cancel.** He writes to a man, pays a man's debts, has the market sounded out, wins over a town, and makes a man an offer. Why: he'd turned into a number that you could make smaller.
- **He always tries the man you hold least, and a man you hold brings you what Dion sent.** Why: it makes the rule of this reign (tie them yourself) the answer to Dion too.
- **The ways to weaken him cost more or do less.** Why: 37 strong had become 20 before the first fight.
- **Plato's scenes only come if you sent for him,** and scenes about Arete and Timocrates check whether they're still there. A new scene about your chairs fills the season when Plato isn't in the city.
- **There's no order to exile a man.** The panel said that there was. It now says that a trial can end in exile. Why: an order would make it too easy to be rid of him.
- **Counted:** 150 reigns each. Tying the right men wins 33% / 22% / 17%. The same player who drives Dion out wins 17% / 15% / 12%, and the citadel falls two to four times as often as it does if he stays.
- **Open:** is driving him out too costly now? Play it before changing it.
