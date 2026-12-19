# Making the game look much better: a proposal

Thread 56, 2026-12-18. **This is a proposal only.** Nothing in the game changed. Jacob owns the look (`docs/art-direction.md`), so every pick here is his.

Jacob's ask: "if I wanted the game to look better graphically, like XQC... his games look like AAA... what can we do to make our game look better?" Then: "can I have you or ChatGPT or another AI, you know, work in Blender, work in Photoshop or whatever?"

Mockups are in `docs/look/2026-12-18-mockups/` (open the two `.jpg` files; the `.html` files are the working sources).

## The short answer

1. **xQc's games look "AAA" mostly because of the engine, not the AI.** He built in Unreal Engine 5 and Roblox, which come with lighting, materials and asset stores built in. The AI wrote code and placed things. That route does not fit a strategy game that is mostly reading and choosing.
2. **Games like ours look great through art direction, light and motion**, not polygons: Pentiment (a manuscript you read), Crusader Kings III (a painted map and portraits), Darkest Dungeon and Banner Saga (a few painted layers that move). We already chose a strong direction (parchment, red-figure cups, coins, mosaic). What is missing is depth, light and movement.
3. **Two cheap wins, shown in the mockups:** a map shaded from real elevation data (Mockup A), and a small WebGL program that turns any picture into set mosaic stones with grout and light (Mockup B). Both carry straight over to Godot.
4. **Yes, an AI can work in Blender and in Photoshop-like tools.** Blender is free and has a well-used bridge that lets Claude drive it live on your PC. Image models (ChatGPT, Gemini and others) can paint scenes. The catch is keeping one style and keeping the history right, so anything they make should go through our own mosaic and tondo filters before it reaches the game.

## 1. What xQc actually did (checked 2026-12-18)

- He used **Unreal Engine 5** for a snowboarding game and for "Pong Master", and **Roblox** for "Rot Run". He started with Claude Code and later put OpenAI's Codex (its Astra model) in charge, running up to 53 agents at once, and wore a motion-capture suit to animate a player. He topped up $1,000 of tokens and spoke of loading $100,000; a fan's figure of about $8,200 is unconfirmed. ([Teachsy summary](https://teachsy.io/insights/xqc-vibe-coding/))
- Gizmodo (14 December 2026) calls the Roblox result "fine": it "technically functions". The Unreal snowboarding game was deleted. For cars he told the agents to "scrape the internet for blueprints of different vehicles". ([Gizmodo](https://gizmodo.com/streamer-xqc-is-rage-prompting-a-video-game-with-openais-help-he-should-probably-relax-2000852426))

**What that means for us.** The AAA feel comes from Unreal's real-time lighting and ready-made 3D assets. An action game shows that off every second. Ours shows it almost never: the player reads a season, weighs people and picks three actions. Spending on 3D realism would buy little and would fight the museum-catalogue look. The money is better spent where the player's eyes already are: the map, the scenes, the portraits and the feel of a season turning.

## 2. Where the look stands today

Screenshots: `today-season.jpg`, `today-island.jpg`.

Strong already: the palette, the type, the meander borders, the red-figure tondos, the mosaic faces, the map's layout. Weak:

- **Everything is flat and equally loud.** No light, no depth, no shadow except a few drop shadows. The page reads as a well-set document, not as a world.
- **Nothing moves.** A season ends and the page swaps. Coins don't clink, the plot track doesn't creep, armies jump.
- **The map is a vector drawing** with hand-placed hill marks. It is clear but doesn't feel like Sicily.
- **The event tondos are flat orange on black.** Fine as icons, thin as the main picture of a big moment.
- **Text walls.** Jacob's own verdict from the tests ("too much text, glazed over") is a visual problem as much as a writing one.

## 3. What we could do, by cost

Cost marks: **cheap** = one thread, no new tools. **Medium** = a few threads, one new technique. **Costly** = a new art pipeline, ongoing work, and maybe small spending on outside services. ★ = my top picks.

### Cheap

- ★ **A: The map from real elevation data** (Mockup A, `mockup-a-relief-map.jpg`). Open elevation tiles (AWS Terrain Tiles, Terrarium format, from SRTM and other public data) shaded in our parchment and sea colours, with the towns, roads and armies drawn on top as now. Etna, the Nebrodi ridge and the Hyblaean hills appear by themselves. Limits: it is the **modern** coastline (river mouths and harbours have moved since 400 BC, so Motya's lagoon and Syracuse's harbours would still need a drawn layer), and the data needs a credit line. Godot: it is just an image.
- **Light on the page.** One soft light from the upper left: a paper texture with fibres instead of flat colour, a faint vignette, ink that looks pressed into the paper, wax seals and stamped coins with a real edge. CSS only.
- **Motion that tells you what changed.** The season turns like a page; numbers count up or down; a coin flips off the stack when you spend silver; the plot track creeps a notch; a seat you lose is struck through in red ink; armies slide along the road. Short (0.3 to 0.8 s) and skippable. Godot has the same thing (tweens).
- **Fewer boxes, clearer weight.** One thing on the screen is loudest (the matter before you); the rest steps back. A pass on sizes and spacing rather than new art.

### Medium

- ★ **B: The mosaic shader** (Mockup B, `mockup-b-mosaic-shader.jpg`). About 30 lines of GPU code turn any picture into irregular stones with grout, slight colour variation and a bevel that catches a lamp. It is our chosen style (mosaic) made into a tool: every event picture, portrait and map can be "laid" the same way, so art from different hands (ours, Duet's, an image model's, a Blender render) ends up looking like one floor. Next steps would be stones that follow the outlines (as real Hellenistic mosaics do, *opus vermiculatum*) and a lamp that moves slowly. The same code ports to Godot's shader language almost line by line.
- ★ **Big scenes as living tableaux.** Battles, plots and crises (thread 46's scenes) shown as three to five painted layers with a slow camera push, drifting dust or smoke, and lamp flicker: the Banner Saga and Darkest Dungeon trick. Far cheaper than animation, and it makes the big moments feel big.
- **A living map.** A slow shimmer on the sea, smoke from Etna and from burning towns, fog over what you don't know, ships that bob, the light changing with the season (grey winter, gold summer).
- **Finishing filters.** A light film grain, a warm glow on fire, a colour grade per season. Easy to overdo; use very lightly.

Tool: plain WebGL as in the mockup, or a small 2D library such as PixiJS if we want many moving pieces. Either way the game's rules don't change; this is a layer over the existing pages.

### Costly

- **Painted art from image models, run through our filters.** Generate scenes or portraits in a locked style with reference images, then pass them through the mosaic or tondo filter so they match. Labelled `invention`, like all drawn art. Risks below.
- **3D dioramas made in Blender.** A model of the Island with the citadel, the harbours and the walls of Epipolae, seen from above with a tilt-shift blur, or small battle dioramas. The Phoenician-Punic World site already ships a 3D harbour with three.js, so the browser side is proven. Blender exports glTF, which both three.js and Godot load directly.
- **Not recommended: the Unreal or photoreal route.** It is the most expensive, the least portable, and the furthest from the look we chose.

## 4. Can an AI work in Blender, Photoshop and image tools?

Yes, with limits. Plainly:

| Tool | What the AI can do | How | Cost | Honest limits |
|---|---|---|---|---|
| **Blender** (free) | Build buildings, walls, terrain, ships from simple shapes; set lights and cameras; render pictures; export 3D models | **Blender MCP** ([ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp)): Claude Desktop on your PC drives a running Blender, runs Python in it, looks at the viewport, pulls free CC0 assets from Poly Haven. Or, with no add-on, a Remote Control session runs `blender -b -P script.py` and renders unattended | Free. Its 3D generators (Hyper3D Rodin, Hunyuan3D, Tripo, Meshy) need paid keys | Good at architecture, landscape, lighting. Weak at people and faces; generated 3D models are rough |
| **Photoshop** | Layers, filters, text, exports | MCP servers exist ([photoshop-python-api-mcp-server](https://github.com/loonghao/photoshop-python-api-mcp-server), Windows only) | Photoshop subscription | Driving a paint program click by click is slow and hard to repeat |
| **Photopea / GIMP** | The same, free | A [Photopea MCP](https://raw.githubusercontent.com/attalla1/photopea-mcp-server/main/README.md) exists; GIMP runs Python scripts (I did not check a GIMP MCP) | Free | Same |
| **Image models** (ChatGPT's image model, Google's Gemini "Nano Banana", Flux, Midjourney) | Paint scenes, faces, textures | You in the browser, or a thread with an API key (most image services are blocked from the cloud sessions; Google's API host is on the allow list, not yet tested) | Cents per image (check the provider's price page) | Style drifts between pictures; history goes wrong (Roman legionaries, later helmets, marble-white temples); can't be used as a source |

**My recommendation on tools:** for the picture work we need, scripts beat driving Photoshop. A script (like the two behind the mockups) can be rerun and gives the same result every time, which the CLAUDE.md rule on builders asks for. Blender is the one desktop tool worth adding, and only if we go for dioramas or pre-rendered scenes. Image models are worth a small trial on one set (for example the four season cards), always passed through our filters and checked for period errors.

Your PC is linked to this thread, but it was offline when I checked, so I don't know whether it has a graphics card that could run image models locally (ComfyUI or similar). That only matters for the costly tier.

## 5. What I would do, in order

1. **Map from elevation data plus the cheap motion pass** (cheap, one thread). Biggest visible change for the least work.
2. **Mosaic shader on the event pictures and the big scenes**, with the living-tableau camera push (medium, two or three threads).
3. **A trial of image-model art through the filter**, on one small set, judged by you before going further (costly, small trial first).
4. Blender dioramas only if 1 to 3 leave you wanting more.

**Scope:** the look is not a line in `docs/scope.md` for Phase 2. Items 1 and 2 could be treated as polish on what exists; 3 and 4 would need an explicit scope change. The roadmap style (Paradox-DLC-like focuses) would also fit a "Look and feel" focus.

## Questions for Jacob

- Which of the starred picks (A map, B mosaic shader, living scenes) do you want built first, if any?
- Is the modern coastline acceptable on the map, with the ancient harbours drawn on top?
- Do you want to try image-model art at all, given it is invention and drifts in style?
- Do you have a graphics card on your PC, and Blender installed? (Only matters for the costly tier.)

## Sources opened for this proposal

- Teachsy, "xQc Vibe Coding: 53 AI Agents, Zero Code, Total Chaos": https://teachsy.io/insights/xqc-vibe-coding/
- Gizmodo, 14 December 2026: https://gizmodo.com/streamer-xqc-is-rage-prompting-a-video-game-with-openais-help-he-should-probably-relax-2000852426
- Blender MCP: https://github.com/ahujasid/blender-mcp
- Photoshop MCP: https://github.com/loonghao/photoshop-python-api-mcp-server
- Photopea MCP: https://raw.githubusercontent.com/attalla1/photopea-mcp-server/main/README.md
- Elevation data for Mockup A: AWS Terrain Tiles (Terrarium), `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/{x}/{y}.png`, fetched by `docs/look/2026-12-18-mockups/fetch.py`, shaded by `relief.py` beside it.

Town positions on Mockup A are from general knowledge, unverified, placed by hand for the mockup only; the game's own places data stays the reference.
