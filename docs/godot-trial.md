# Godot trial: what moving the game to Godot would cost

Thread for Duet job 10, 2026-12-19. A trial only: nothing in the game changed. The trial lives in `godot/` (a Godot 4 project) and this note. Godot is Jacob's long-term platform (`docs/architecture.md`, "The road to Godot"); whether and how to go there is his call.

## The short answer

- **The look ports easily.** The map, a season screen, a person card and the mosaic shader were rebuilt in Godot 4.8 in one session, reading the same `data/` files, the same portraits and the same art-library SVGs. The shader came across almost line for line.
- **The rules are the expensive part.** The engine is now **14,349 lines in 54 files** (the architecture note's "about 6,000" is out of date). Rewriting it in GDScript or C# is a project of its own, with real traps for exact replays.
- **Running the TypeScript engine inside Godot looks cheap and safe.** I bundled the engine into one file and ran it outside Node, in a bare JavaScript context and in QuickJS (one of the engines a Godot JavaScript add-on uses). Three 20-season games came out die for die the same as Node's. The one difference was a single line that formats numbers with commas.
- **My recommendation** (Jacob's call): keep TypeScript as the one rules engine and run it inside Godot through a JavaScript runtime. Next step: a one-session spike that does exactly that inside Godot and replays the conformance file.

## What was built

| Piece | Where | Notes |
|---|---|---|
| Sample states | `godot/tools/export-states.ts` → `godot/sample-states/` | Test 5 (preset `test5`), seeds 1, 2 and 3, after 1, 10 and 20 seasons played by the simple bot. Uses only `src/core/index.ts`. Safe to rerun: a rerun on this commit writes the same bytes. |
| Icons | `godot/tools/export-icons.ts` → `godot/assets/icons/` | 15 icons from `ui/components/icons.ts`, written as SVG files with their CSS rules inside. |
| Godot project | `godot/project.godot`, `godot/scripts/`, `godot/shaders/` | Godot 4.8, GL Compatibility renderer (the one that also exports to the web). About 1,100 lines of GDScript and shader code. |
| Screenshots | `godot/screenshots/` | Taken by Godot itself (`--shots`), in a virtual screen with software rendering. |

### What it shows

1. **The island** (`seed-2-season-10-island.jpg`): the relief map from PR #135 clipped to the coast, roads with their days, towns in their side's colours (walled, open, the fort at Aetna), Syracuse's ring, Rhegium across the Strait, both armies with their shields, the lane to Carthage, the cartouche and the elevation credit. Click a town for its sheet. `seed-3-season-10-island.jpg` shows Himilcon besieging Syracuse.
2. **The season** (`seed-2-season-10-season.jpg`): the ledger (silver, grain, Carthage's anger with its war marks, land, guard, defense with its parts, influence, government), the seven seats with who holds them and how dug in (red hostile, green friendly), the rising few, and the plots you have been warned of with their Whispers, Rumors, Named, Strike track. `seed-2-season-20-season.jpg` is a game that ended in death.
3. **A person** (`seed-2-season-10-person.jpg`): the cast who have portraits, and a card with the mosaic coin portrait from `ui/art/portraits/`, cut round by a small shader, with role, faction, opinion, traits, seats and where they are.
4. **The mosaic** (`seed-2-season-10-mosaic.jpg`): the warship tondo flat, then laid as stones, then the whole island map drawn off screen and laid as a floor, with a stones slider and a drifting lamp.

The relief map is still on its branch (PR #135), so `main` has no `ui/art/relief.json` yet. The Godot map falls back to the vector coast without it (`seed-2-season-10-island-without-relief.jpg`); the screenshots with relief were taken with that one file copied in from the branch, not committed.

## What ported easily

- **All of `data/`.** Godot reads the JSON directly. No conversion.
- **The art.** Godot draws SVG through ThorVG, which understands the `<style>` blocks the art library uses, so the library's tondos load unchanged. The portraits are WebP, which Godot reads natively. The relief map (a JPEG inside JSON) loads with two calls.
- **The map projection and drawing kit.** `ui/components/island-art.ts` translated function by function into `_draw()` calls: lines, dashed curves, circles, polygons, text with a parchment halo. Clipping the relief to the land is one call (a polygon with texture coordinates).
- **The mosaic shader.** GLSL to Godot's shading language is close to a rename (`texture2D` to `texture`, `gl_FragColor` to `COLOR`). I added three small options: stones stay round on a wide picture, the lamp drifts, and a round cut. A whole screen drawn off screen (a SubViewport) can be laid as a floor like any picture.
- **The parchment look.** The palette, the IM Fell fonts (OFL licence, in `godot/assets/fonts/` with the licence) and the bordered buttons went into a Godot Theme. No dark mode, as the art direction says.
- **Screens as functions of the state.** The browser's rule, "a screen is a function from the state to what it shows", carried over: each Godot page is built from the loaded file and rebuilt when it changes.

## What didn't port easily, or needed care

- **Anything the screens compute.** The browser screens call the engine for an army's name ("Himilcon's army"), a town's men ("about 35,000 men"), your defense and its parts, the government, which plots you know of, how dug in a seat holder is. Godot can't call the TypeScript engine yet, so the export tool asks those questions and writes the answers into each file's `view` part (about 20 kinds of answer for these three screens). The full game would need hundreds. This is the real coupling, and it is the strongest argument for keeping the engine callable from Godot rather than rewriting it.
- **Some rules sit in the UI.** Examples: who is "coming for you" (`ui/components/foe.ts`), the ledger's war marks, the opinion words, the plot titles ("A second plot, source unknown"). They are small, but a port has to find and move them, or copy them. The trial copied the few it needed and left the foe card out.
- **Numbers become decimals.** Godot's JSON reader makes every number a decimal, so "3" prints as "3.0" unless each one is turned back into a whole number. A rewrite of the rules in GDScript would have to watch this everywhere.
- **Godot's node life cycle.** A page built before it was on the screen reset its own data when it arrived (Rhegium vanished from the map until fixed). The browser, which redraws from scratch, never has this kind of bug.
- **Fonts and text layout** need small hand fixes: the display face is small capitals, so long titles crowd the masthead; Godot doesn't wrap labels inside a row unless told.
- **Icons styled by CSS.** The icons are SVG fragments coloured by the page's stylesheet. The export tool bakes the three rules they need into each file.
- **An exported build** (a Windows or web download) can't reach `data/` and `ui/art/` outside the Godot folder the way the trial does. A copy step would be needed. Not done in the trial.

## Three ways to run the rules in Godot

The test of any way is the conformance file (`npm run replays`, `docs/architecture.md`): every case replayed from seed and inputs must produce the same log, sentence by sentence and die by die.

### 1. Rewrite the engine in GDScript

- **Cost:** high. 14,349 lines of dense TypeScript, plus a way to keep two engines in step while the browser game keeps changing. About **16 to 24 sessions**, most of it chasing replay mismatches.
- **Risk:** high, because of traps that change the dice without any error:
  - **The random stream** (`src/core/rng.ts`, mulberry32) uses 32-bit integer arithmetic. GDScript integers are 64-bit, so every step needs masking to 32 bits.
  - **Sorting.** The engine sorts in 96 places and relies on JavaScript's sort keeping ties in order. Godot's documentation says its sort is not stable, so ties can come out in another order and change who gets picked.
  - **Rounding.** JavaScript's `Math.round(-2.5)` is -2; Godot's `round(-2.5)` is -3 (7 uses).
  - **Text order.** 7 sorts break ties with `localeCompare`, whose order depends on the language settings.
  - **Numbers from JSON** come in as decimals (above).
- **Seeded stream and exact replays:** survive only if all of the above is matched by hand, case by case. The replays would find the misses, but not explain them.
- **Upside:** native, no add-ons, exports everywhere Godot does, including the web.

### 2. Rewrite the engine in C#

- **Cost:** high, a little less than GDScript (C# has real 32-bit integers and typed records): about **14 to 20 sessions**. Godot 4.8 needs the .NET 10 SDK for C# projects.
- **Risk:** medium-high. The integer trap goes away (`int` and `uint` match JavaScript's), but `Math.Round` rounds halves to even by default, string comparison depends on culture settings unless told otherwise, and sorting with `List.Sort` is not stable either (LINQ's `OrderBy` is). **Web export:** I could not confirm that Godot 4.8 exports C# games to the web; the last official word I found (May 2025) gave no date. A browser version of a C# Godot game may not be possible yet.
- **Seeded stream and exact replays:** survive more easily than GDScript, with the same need to check every case.

### 3. Run the existing TypeScript engine inside Godot

- **Cost:** low. About **2 to 4 sessions** to bundle the engine, wire a runtime, pass inputs in and read state and view answers out, and run the conformance replays inside Godot.
- **What I tested:** the engine bundles to one file of 940 KB (287 KB compressed) with the bundler Vite already uses. In a bare JavaScript context (no Node, no browser), three 20-season Test 5 games matched Node's logs exactly, in about 0.4 seconds for all three. In **QuickJS** (an older build, through Python, not inside Godot), the games ran at about 0.3 to 0.4 seconds each and every die and decision matched. Two small things showed up, both cheap:
  - QuickJS's build lacked `Array.prototype.at`; one line of polyfill fixed it.
  - `menWords` (`src/core/island.ts`, line 62) formats men with `toLocaleString("en-US")`. Without the language data, "10,000" printed as "10000". The dice were untouched, but the log text differed. Writing the commas by hand in the engine would remove this. **Proposed small fix for a later thread** (not made here: `src/` was off limits).
- **Runtimes to choose from (checked 2026-12-19, not tried inside Godot):**
  - [GodotJS](https://github.com/godotjs/GodotJS): JavaScript and TypeScript for Godot 4, with V8, QuickJS or the browser's own engine. Its page says it is "essentially usable but still under testing". From its files it looks like an engine module (a custom Godot build) rather than a drop-in add-on; I did not confirm that.
  - [Jint](https://www.nuget.org/packages/jint) for a C# Godot project: a JavaScript interpreter written in .NET, version 4.18.2 (updated 30 November 2026), covering the language up to ES2025. Pure .NET, so no custom build, but it ties the game to C# and so to the open question about C# on the web.
- **Seeded stream and exact replays:** survive by construction. It is the same code with the same seeded stream, so the same seed and inputs give the same log. The conformance file confirms it, and it can be run on every change.
- **Risk:** low to medium. The add-on route depends on a community project. Speed is fine for a turn-based game (a season is a few milliseconds even in an interpreter). The browser and Godot versions keep sharing one engine, so a rule changes once.

## An honest estimate of the whole port

A session here means one thread like this one.

| Part | Sessions |
|---|---|
| This trial (read-only map, season, person, shader) | 1 (done) |
| Every screen in Godot, playable: 19 views, the frame, clicks and actions, matters, petitions, dialogs, the start screen, saving and loading, the chronicle book, tooltips, scenes and the battle plate, sound | 10 to 14 |
| The rules, way 3 (run the TypeScript engine) | 2 to 4 |
| The rules, way 1 (GDScript) or way 2 (C#) instead | 16 to 24, or 14 to 20 |
| Export builds (copy step, Windows, web), checks at desktop and phone size | 1 to 2 |
| **Total with way 3** | **about 14 to 20** |
| **Total with way 1 or 2** | **about 28 to 40** |

Unknowns that could move this: which runtime works best inside Godot (way 3), how much new look (PR #135 and after) lands in the browser first and has to be redone, and whether the screens are copied as they are or redesigned for Godot.

## My recommendation (Jacob's call)

**Way 3, and not yet a full port.** Keep TypeScript as the one rules engine for both versions. When Godot's turn comes, run one spike session: put the bundled engine inside Godot with one runtime (GodotJS with QuickJS first, Jint as the fallback), replay the conformance file inside Godot, and make the trial's map screen play one season. If that passes, the port becomes mostly screen work, which this trial suggests goes quickly. Until then, the browser version stays the game, and a rule changes in one place.

Two cheap things would help any route, whenever a thread is free: write `menWords`' commas by hand instead of with the language data, and move the few rules that live in the UI (the foe card's choice, the war marks) behind engine calls.

## Questions for the next design session

- Is way 3 (one TypeScript engine, run inside Godot) acceptable, or does Jacob want a native engine in Godot in the end?
- Must the Godot version also run in the browser? That rules C# in or out for now.
- Should the Godot screens copy the browser's layout, or is a Godot move the time to redesign them (for example the map as the main screen)?
- Should the `menWords` fix and moving the UI rules into the engine be queued now, since they help every route?

## Not done

- No rules run inside Godot (by design for this trial).
- No exported build (Windows or web).
- No phone-width check of the Godot pages.
- The foe card, matters, petitions, actions, the chronicle and the families view were not ported.
- The JavaScript runtimes were tested outside Godot only.

## Sources and tools

- Godot 4.8 stable, the official Linux build from the Godot GitHub releases, run headless to import and under a virtual screen (Xvfb, Mesa software rendering) for screenshots.
- GodotJS: https://github.com/godotjs/GodotJS (read 2026-12-19).
- Jint on NuGet: https://www.nuget.org/packages/jint (read 2026-12-19).
- C# and the web in Godot: the Godot team's GodotCon Boston post (May 2025), quoted in https://forum.godotengine.org/t/is-there-an-update-on-exporting-c-projects-to-web/128821; .NET 10 required by Godot 4.8: https://hwbusters.com/news/godot-4-8-brings-texture-streaming-to-rein-in-vram-and-makes-net-10-mandatory-for-c-projects/.
- QuickJS test: the `quickjs` Python package 1.19.4, on the bundled engine.
- Godot's sort is not stable, and `round` rounds halves away from zero: Godot's class reference, `doc/classes/Array.xml` ("The sorting algorithm used is not stable") and `doc/classes/@GlobalScope.xml` ("halfway cases rounded away from 0") in the Godot repository, read 2026-12-19.
- Elevation for the relief map: AWS Terrain Tiles (SRTM, public domain; Mapzen), as credited in PR #135.
