# After the siege: where it stands (2026-12-22)

Playable from four sieges that were really won, or straight on from a first act won on the same page. Its own page, **not in the live game**: Jacob's reaction to the first act decides that. Design: `docs/empire-design.md`. Sources: `docs/research/empire-act.md`.

## Files

- `realm.ts`: the whole act. `data/realm.json`: its scenes. `data/letters.json`: what the men write.
- `ui/realm-ui.ts`: the town panel, letters, start page. `ui/start.ts` loads the act and then the first act's own page.
- `bots.ts`, `scripts/empire-sim.ts`: scripted players. `tests/reign-empire.test.ts`.

## How it joins the first act

Two empty slots: `reign/core/acts.ts` (rules) and `reign/ui/acts.ts` (page). The first act asks them at a few points in `engine.ts`, `clear.ts`, `agenda.ts` and `main.ts`. The live page loads no act, so every question comes back empty; a test checks that a reign plays the same either way.

To switch it on in the live game: `import "../empire/ui/realm-ui.ts"` before `main.ts` in the live page, and change `key` and `title` in it so that the live page keeps its own save and title. Thread 66 owns those files and has to agree.

## Play, build, test

- `node scripts/build-empire.ts` writes `reign/empire/dist/index.html`.
- `node scripts/empire-sim.ts 100` plays it. `node --test tests/reign-empire.test.ts` tests it.

Third playtest (22 December 2026) read and its faults fixed the same night: see docs/handoff.md. Not yet played by a newcomer.
