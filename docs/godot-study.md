# Moving to Godot: what it would do better, what it costs, and when

Thread 60, 2026-12-19. Jacob asked: "Do a study on it. What will Godot allow us to do better? Graphics?" A study only: nothing in the game changes. Godot has been the long-term home since 2026-11-22 (`docs/architecture.md`, "The road to Godot"). Whether and when to move is Jacob's call.

This note is the wide view (what we gain and lose, distribution, working with AI, timing). The narrow, hands-on view is the **Godot trial** that Duet opened a few minutes before this thread (PR #141, `docs/godot-trial.md`): it rebuilt the map, a season screen, a person card and the mosaic shader in Godot 4.8, and estimated the port. I use its numbers rather than redo them, and say where my own checks add to it.

## The short answer

- **Graphics: better, but not by magic.** Godot gives us 2D lighting, particles, an animation editor, shaders that run everywhere, smooth map zoom and an editor where pictures are placed by hand. Each of these can be done in a browser too (PR #135 already added a WebGL mosaic and a relief map). What Godot changes is the price: the rich stuff becomes routine instead of hand-built. For our flat, museum-catalogue look, the gain is real but moderate. It is large only if the game grows moving painted scenes, lamp-lit mosaics or 3D dioramas.
- **The bigger wins are not graphics.** A proper desktop game for Steam, sound and music handled by the engine, one editor Jacob can open himself, and a place to grow the battle and scene work.
- **The biggest loss is text.** This game is mostly words: ledgers, petitions, plots, the chronicle. A web page is the best tool ever made for laying out text. Godot can do it, but every screen of text costs more to build and is harder to make look good at every window size.
- **The port is mostly screen work.** The trial's estimate: about 14 to 20 working sessions if the current TypeScript rules run inside Godot, 28 to 40 if the rules are rewritten.
- **Krita AI painting fits the plan** (Jacob wants it during or after the move). The pictures are plain files that work in either tool, and Godot is where layered paintings turn into moving, lit scenes. A one-evening Krita trial before the move is Jacob's option (see "The art pipeline").
- **Recommendation (Jacob's call): not now.** Move when Phase 2 has passed its gate (ten seasons that make a story worth retelling) and the screens have stopped changing every week. Until then, do four cheap things that make the move easier whenever it comes (listed at the end). Moving now would mean rebuilding every screen while the design is still being found, and Godot does not fix what the tests found wrong (too easy, too much text, nothing memorable).

## Where Godot stands today

- **Version:** Godot 4.8, released 10 to 11 December 2026 ([GamingOnLinux](https://www.gamingonlinux.com/2026/12/godot-4-8-is-out-with-built-in-3d-trails-and-texture-streaming-to-save-vram/); [Phoronix](https://phoronix.com/news/Godot-4.8-Released)). Free and open (MIT licence), no fees per sale.
- **Big games now ship on it.** *Slay the Spire 2* (Mega Crit) left Unity for Godot after Unity's install-fee plan in 2023 ([PC Gamer, April 2024](https://pcgamer.com/games/card-games/slay-the-spire-2-ditched-unity-for-open-source-engine-godot-after-2-years-of-development)); it is written in C# on Godot 4 ([a modder's notes on its files](https://blog-clooney-io.pages.dev/notes/godot-dotnet-internals-pck-files-dual-runtimes-and-decompiled-csharp/)) and was one of 2026's biggest hits ([PC Gamer](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-is-one-of-the-years-biggest-hits-which-is-a-good-time-to-remember-it-abandoned-unity-because-of-the-dev-fee-debacle-that-is-how-badly-you-f-d-up)). It is the nearest big example of what we would be: turn-based, card-like screens full of rules text and tooltips.

### Comparable games made with Godot

| Game | Why it is relevant | Source |
|---|---|---|
| *Rogue State Revolution* (Little Red Dog Games) | Political strategy: you are president, balancing voters, ministers who scheme, the economy. Closest in subject. The studio says desktop "shines", consoles went "very smoothly", it had "very little experience with mobile or HTML5", and "the themes system could use a bit of a restructuring" (Godot's UI styling). | [Godot showcase interview](https://godotengine.org/article/godot-showcase-little-red-dog-games/), [showcase page](https://godotengine.org/showcase/rogue-state-revolution) |
| *Slay the Spire 2* | Turn-based, text and tooltip heavy, huge audience, C#. | above |
| *The Case of the Golden Idol* | Text puzzle game: you rebuild events by choosing words. Proves word-heavy screens can look good in Godot. | [Game Design Skills list](https://gamedesignskills.com/game-design/famous-godot-games/) (a secondary list; I did not check each game's own page) |
| *Of Life and Land* | Town-building strategy with seasons. | same list |
| *Until Then* | Narrative game built around reading phone messages. | same list |
| *Luck Be a Landlord* | Small roguelike built on symbols and their rules text. | same list |

No Godot game I found is a Paradox-style grand strategy game or a CK3-style character simulator. That is a gap, not a blocker: those games are mostly screens of text and a map, which Godot can draw.

## What Godot would do better

Each line says what we get, how much it matters for this game, and whether the browser can already do it.

### Graphics and the look

| What | In Godot | Can the browser do it? | Worth for us |
|---|---|---|---|
| **Shaders** (the mosaic look) | Built in, one language for every platform. The trial ported PR #135's mosaic shader "almost line for line" and laid a whole screen as a mosaic floor. | Yes, already done in WebGL (PR #135). | Even. Godot makes it easier to put a shader on anything (a portrait, the map, a whole screen). |
| **2D light** | Light nodes and normal maps light flat pictures, with shadows ([docs](https://docs.godotengine.org/en/4.8/tutorials/2d/2d_lights_and_shadows.html)). An oil lamp moving over a mosaic floor or a coin portrait is a few nodes. | Only by hand in WebGL. | **High** if we want the "museum at night" feel; this is Godot's clearest graphics win for our style. |
| **Animation** | A timeline editor (AnimationPlayer), tweens for any value, cut-out animation of layered paintings. The "big scenes as moving painted layers" from PR #135 is exactly what this is for. | Yes with CSS and code, but each scene is built by hand. | **High** for battles, sieges, the sword falling. Low for menus. |
| **Particles** | Dust over a battle, smoke from a burning town, sparks, rain. Built in. | Possible, by hand. | Medium. Nice touches, not the core. |
| **Map** | Smooth zoom and pan, a camera, layers, armies that move along roads, the relief map lit by the sun. The trial drew the island in one session. | Yes, but zoom and animation get hard in plain HTML. | **High** if the map becomes the main screen (the trial asked whether it should). |
| **3D** | Full 3D: glTF dioramas from Blender (Syracuse's walls, the harbour) next to 2D screens. | Yes with three.js (the Phoenician-Punic site's harbour). | Low for now. Opens a door later. |

**Bottom line on graphics:** Godot does not make the game prettier by itself. The look PR #135 is building (relief, mosaic, motion) is the same in either. Godot makes the *next* steps cheaper: light, moving scenes, a living map. Those are what would make big moments memorable, which is the thing Jacob found missing in the tests.

### Sound and music

Godot has a full sound mixer (buses, reverb, muffling), positional sound, music that changes with the situation ([AudioStreamInteractive](https://docs.godotengine.org/en/4.3/classes/class_audiostreaminteractive.html), since 4.3: calm music in the city that shifts when war comes), and since 4.8 the UI theme can play sounds on clicks and tabs. The browser game has a small `ui/lib/sound.ts`. **Medium win**: sound is cheap atmosphere, and Godot makes it routine.

### A real desktop game, and Steam

- Exports to Windows, Mac and Linux are built in. Steam works through [GodotSteam](https://github.com/GodotSteam/GodotSteam), a widely used free add-on (achievements, cloud saves, the Steam Deck).
- Phones: Android and iPhone exports are built in, and 4.8 adds screen readers on phones ([GamingOnLinux](https://www.gamingonlinux.com/2026/12/godot-4-8-is-out-with-built-in-3d-trails-and-texture-streaming-to-save-vram/)). A text-heavy strategy game on a phone needs its screens redesigned anyway, in either tool.
- **Worth:** **high only if the game is ever sold or shared widely.** Today it is a private hobby project tested through a link. A browser game can also go on Steam (wrapped as a desktop app), but Godot is the cleaner road.

### Speed

Not a reason to move. The rules engine is fast already: 20 whole games ran in 0.7 seconds in Node (`npm run sim -- --seeds 20`, measured here). Godot's own language, GDScript, is much slower at raw arithmetic: my test drew one million random numbers in 0.9 seconds in GDScript against 0.011 seconds in Node, about 80 times slower. A season would still take a few milliseconds even then, so play would feel the same, but the 1,000-game batch runs would stay in Node.

### An editor Jacob can open

Godot is one free download with a visual editor. Jacob could open the project, look at a scene, nudge a picture or a colour and press play, with no command line. Its scene files are plain text, so Claude can edit them too and changes show in pull requests. **Medium win**, if Jacob wants to touch the look himself.

## What Godot would do worse

### Text-heavy screens (the main cost)

The game's screens are mostly words: the ledger, offices, factions, petitions, plots, the season feed, the chronicle book, the families. Jacob already finds there is too much text (playtests 1 to 3). In a web page, text wraps, reflows, scales, links, copies, and fits a phone or a wide screen by itself; tables and tooltips are free. In Godot:

- Rich text is a [RichTextLabel](https://docs.godotengine.org/en/stable/tutorials/gui/bbcode_in_richtextlabel.html) with its own markup (BBCode). It does bold, colours, pictures in text and clickable names, but not the full layout of a page.
- Layout is built from containers. Long rows don't wrap unless told; the trial hit this ("Godot doesn't wrap labels inside a row unless told", "long titles crowd the masthead").
- Little Red Dog Games, who make the closest game in subject, singled out the theme system as the part that needs work.
- Accessibility: Godot 4.5 added screen readers ([heise](https://heise.de/-10651078)), but a web page is still far ahead.

**What this means:** porting 19 views is where most of the 14 to 20 sessions go, and each text screen will take more care than in HTML to look as good. The upside: the move is a natural moment to *cut* text, put the map at the centre, and turn lists into pictures and objects (seats as tokens, plots as cards), which is what Jacob's own direction asks for ("offices as the board").

### The test link and quick sharing

Today every test is one self-contained web page, published to a claude.ai link Jacob opens anywhere.

- Godot can export to the web, but the engine alone is a 32 MB file (`godot.wasm` in Godot 4.8's web template; 9.6 MB compressed), measured here from the official export templates. Today's page is one HTML file.
- Godot's web builds work without special server settings since 4.3, but the Godot team noted Safari reloading a demo for "significant memory" ([web export report](https://godotengine.org/article/progress-report-web-export-in-4-3/)).
- **Unverified:** whether a Godot web build can be published as a claude.ai Artifact (a 32 MB file is right at the per-file limit, and the page host would have to serve the engine file correctly). One short session could test it. If not, tests would be a desktop download from GitHub or a private itch.io page.

### C# and the web don't mix (yet)

Godot has two languages: GDScript (its own) and C#. **C# games still cannot be exported to the web.** The last official word was a prototype shown at GodotCon in May 2025 with "no specific timeline" ([Godot forum](https://forum.godotengine.org/t/is-there-an-update-on-exporting-c-projects-to-web/128821), [Godot blog](https://godotengine.org/article/live-from-godotcon-boston-web-dotnet-prototype/)); I found nothing newer in the 4.7 or 4.8 notes. So: C# means no browser version.

### Two programs during the move

While the port runs, there are two front ends. A rule that changes still changes once (if the TypeScript engine is kept, see below), but every new screen or button would have to be built twice, or the browser version frozen.

## Working with AI on a Godot game

Claude writes the code here, so this matters as much as the engine itself.

- **Claude can run Godot in the cloud.** I downloaded the official Godot 4.8 Linux build from GitHub inside this thread and ran scripts headless (no screen). The trial went further and took screenshots under a virtual screen. So the current way of working (Claude builds, runs the checks, takes screenshots, opens a pull request) carries over.
- **On Jacob's computer**, an MCP server such as [godot-mcp](https://cdn.jsdelivr.net/gh/coding-solo/godot-mcp@main/README.md) lets Claude launch the editor, run the game and read its errors directly.
- **GDScript vs C# for AI.** AI writes both well, but models still slip into old Godot 3 habits in GDScript (`yield` for `await`, `export var` for `@export var`, the old tween node); a blog by an AI-engine company lists these ([Summer Engine](https://www.summerengine.com/blog/best-llm-for-godot); it sells a product, so read it with care). The fix is the same as now: run it and test it every time. C# has far more training data and stricter types, but costs the web version.
- **Tests carry over.** The rules keep their Node tests if the engine stays TypeScript; the conformance replays (`npm run replays`) check a Godot build game by game.

## How to bring the rules across

The trial (PR #141) covers this in depth. In short:

| Route | Cost (trial's estimate) | Exact replays | Web version |
|---|---|---|---|
| **Run the TypeScript engine inside Godot** through a JavaScript runtime ([GodotJS](https://github.com/godotjs/GodotJS): V8 or QuickJS; or [Jint](https://www.nuget.org/packages/jint) from C#) | 2 to 4 sessions for the rules | Same code, so yes by construction. The trial ran the bundled engine in QuickJS (outside Godot) and matched Node die for die. | Yes with GodotJS (it can use the browser's own JavaScript); no with Jint (C#). |
| Rewrite in GDScript | 16 to 24 sessions | Only if every trap is matched by hand: 32-bit numbers, unstable sorting, rounding, text order. | Yes |
| Rewrite in C# | 14 to 20 sessions | Easier than GDScript, same need to check every case. | No (see above) |

**What I added:** the random stream is the trap everyone names first, so I tested it. A GDScript copy of `src/core/rng.ts` (mulberry32, masked to 32 bits; in the appendix) produced the same 8,000 numbers as Node across four seeds, in Godot 4.7.2 and 4.8. So a rewrite is possible; it is just long, and the other traps (sorting, rounding, text order) remain.

The trial's key finding, which I agree with: the screens ask the engine hundreds of small questions ("Himilcon's army", "about 35,000 men", how dug in a seat holder is). Keeping the engine callable from Godot keeps those answers in one place. That argues for running the TypeScript engine inside Godot, not rewriting it. **GodotJS is the one risk**: its own page says it is "essentially usable but still under testing", and it may need a custom Godot build. The trial's suggested first step tests exactly that.

## The art pipeline: Krita and AI painting

Jacob (2026-12-19): "I would want krita at some point. Maybe during or after godot move."

**What it is.** [Krita](https://krita.org) is a free painting program. The [Krita AI Diffusion plugin](https://github.com/Acly/krita-ai-diffusion) adds image models inside it. You can fill a selection, paint live while the model follows your brush, guide a picture with a sketch, line art, depth or a pose, copy the style of a reference image, and upscale. It can "run everything local on your hardware" through ComfyUI. The plugin recommends an NVIDIA card with at least 6 GB of video memory; AMD and Intel cards work too (its README, read 2026-12-19). Jacob has "a decent graphics card" (thread 56), so it should run on his machine. The models are free and open, so there is no fee per picture.

**Why it fits the Godot plan.** The pictures are plain image files (PNG or WebP). They work the same in the browser and in Godot, so nothing made in Krita is lost by moving. Godot is where layered paintings pay off most: a battle painted as separate layers (sky, hills, the two lines, smoke) becomes a moving scene with the animation editor, and a lamp can light it (see "Graphics" above). Krita's own layers are the natural source for those.

**How it would work.**

1. Jacob sketches or blocks out a scene in Krita, and the plugin paints it in the museum style (red-figure tondo, mosaic, coin) from a few reference pictures we choose together. Jacob makes the taste calls; that suits "designs stay his".
2. Each layer is saved as its own picture into a folder in the repo. Claude takes them into the art library with `scripts/build-library-art.mjs` (CLAUDE.md: "Art library first"), and from there into the game, browser or Godot.
3. Claude can't use Jacob's graphics card from the cloud. If Jacob wants Claude to run batches (for example forty event pictures from one style), a Remote Control session on his computer could send jobs to ComfyUI's local API. That's optional: Jacob painting by hand in Krita is the main road.

**Rules that still apply.** Every AI picture is an `invention` and is labelled that way. Pictures of real coins and real places stay out until checked against a saved source (CLAUDE.md), and real coin photos are still preferred over drawn faces. To keep one look across hundreds of pictures, fix a short style sheet first: palette, reference images, prompt and model. A trained style model (a LoRA) on our mosaic look would be stronger but costs more; it can wait.

**When.** Jacob said "during or after" the move, and either works. One small step earlier would help: a **Krita trial** of one evening, for example one event scene and one portrait, before the move. It costs nothing in the code, shows whether the look holds up, and gives the move real art to animate instead of placeholders. The timeline below includes it as Jacob's option.

## Timing and risks

**Cost:** about 14 to 20 sessions with the TypeScript engine kept (trial), plus whatever redesign of the screens Jacob wants while moving. In this project's pace that is one or two focused weeks of threads, during which the browser game would freeze or be built twice.

**Risks, most serious first:**

1. **Moving before the design settles.** The screens changed after every test (season screen, contested board, big scenes, city politics, cost of tyranny, the new look). Every change after the move is made in Godot, so that is fine; every change *during* the move is made twice.
2. **Godot doesn't solve the current problems.** Jacob's verdicts were "nothing memorable", "too easy", "too much text". Those are design. Godot helps only with memorable moments (light, animation, sound), and only once the moments exist in the rules.
3. **The test link.** Losing the one-click test page would slow every playtest. Unverified whether an Artifact can host a Godot build.
4. **GodotJS maturity.** A community project. The fallback (Jint) ties us to C# and so loses the web.
5. **Text screens look worse at first.** Godot UI takes more polish to match a good web page.

## Recommendation (Jacob's call)

**Prepare now; move after the Phase 2 gate.**

Move when two things are true: the island game has passed its gate (ten seasons that make a story Jacob would retell), and the main screens have held still through a test or two. That is likely the start of Phase 3, "The Long Game". Move sooner only if a wanted feature truly needs Godot: lamp-lit animated battle scenes, or a Steam release.

**Cheap things to do now, in any thread that is free** (each helps any route, and the first two come from the trial):

1. Write the comma in `menWords` (`src/core/island.ts`) by hand instead of using the browser's language data, so the engine prints the same text in any JavaScript runtime.
2. Move the few rules that live in the UI (who is coming for you in `ui/components/foe.ts`, the ledger's war marks, opinion words, plot titles) behind engine calls.
3. Keep new art engine-neutral: SVG, WebP, glTF for any 3D, and shaders in plain GLSL. All of these load in Godot unchanged.
4. Grow the engine's answers for screens (what the trial wrote into its "view" files) as one engine call, so a Godot screen asks the same questions the browser does.

**Timeline, with the art pipeline folded in:**

| When | Code | Art |
|---|---|---|
| Now, to the end of Phase 2 | The four cheap preparations above, in free threads. The browser game stays the game. | Optional Krita trial (Jacob, one evening): install Krita and the AI plugin, paint one event scene and one portrait, and agree the style sheet. Good pictures go into the art library and can appear in the browser game at once. |
| Phase 2 gate passed | First Godot session (below). | Paint the first big scenes in layers (a battle, a siege, the sword), ready to animate. |
| The move (about 14 to 20 sessions) | Screens rebuilt in Godot, map at the centre, text cut. | Krita scenes animated and lit in Godot. Event pictures and portraits replaced as Jacob paints them. |
| After the move | Phase 3 in Godot. | Steady art passes: more scenes, the city, seasons. Maybe a trained style model if the look drifts. |

**When the time comes, the first session:** put the bundled engine inside Godot with GodotJS (QuickJS), replay the conformance file inside Godot, make the trial's map play one season, and test whether the build can be published to an Artifact link. If all pass, the rest is screen work, and the move is the natural time to make the map the main screen and cut text.

## Questions for the next design session

- When to move: after the Phase 2 gate (recommended), or sooner for a specific feature?
- Must the Godot version also run in a browser? If yes, GDScript or GodotJS, not C#.
- Is a Steam release ever a goal? It changes how much the desktop build matters.
- When moving, copy the browser screens or redesign around the map and objects?
- Does Jacob want to open the Godot editor himself, or leave it all to Claude?
- Krita: a one-evening trial before the move, or wait for the move itself? And should Claude ever run AI picture batches on Jacob's computer, or should all painting stay in Jacob's hands?

## Appendix: the random stream in GDScript

Tested headless in Godot 4.7.2 and 4.8: identical to `src/core/rng.ts` for 2,000 draws each from seeds 1, 42, 405 and 123456789.

```gdscript
const M := 0xFFFFFFFF
func to_i32(x: int) -> int:        # JavaScript's "| 0"
	x &= M
	return x - 0x100000000 if x >= 0x80000000 else x
func imul(a: int, b: int) -> int:  # JavaScript's Math.imul
	return to_i32((a & M) * (b & M))
func urs(x: int, n: int) -> int:   # JavaScript's ">>>"
	return (x & M) >> n
var rng := 0
func next_random() -> float:
	rng = to_i32(rng + 0x6d2b79f5)
	var t := rng
	t = imul(t ^ urs(t, 15), t | 1)
	t = to_i32(t ^ to_i32(t + imul(t ^ urs(t, 7), t | 61)))
	return float((t ^ urs(t, 14)) & M) / 4294967296.0
```

## Sources and checks

- Checks run in this thread: the official Godot 4.7.2 and 4.8 Linux builds from GitHub releases, run headless; the random-stream comparison and timing above; `data/events.json` loaded by Godot's JSON reader; the web template size read from the official `Godot_v4.8-stable_export_templates.tpz` (`templates/web_nothreads_release.zip`: `godot.wasm` 32.0 MB, 9.6 MB compressed); `npm run sim -- --seeds 20` timed at 0.7 s.
- Godot trial, PR #141, `docs/godot-trial.md` (Duet, 2026-12-19): port estimates, rules-route details, QuickJS test.
- All web pages read 2026-12-19; links inline above.
