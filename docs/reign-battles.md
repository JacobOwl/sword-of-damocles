# Battles for the new game (thread 72): where it stands, 2026-12-21

A battle is won with bonds: the ground, then one man, then who gets the credit. Three choices at most.

- `reign/core/battle.ts` rules, `reign/data/battles.json` content (18 openings, 14 moments about a man, 7 ends), `scripts/battle-sim.ts` counts battles.
- Hooks are in `reign/core/engine.ts`, `types.ts` and `bots.ts` (commit 5d134b8, on top of 512862f). Merging the newer `claude/project-thread-1kss4y` conflicts in `engine.ts` only; not resolved yet.
- **There is no screen yet.** Don't merge the hooks into the live page until there is, or battles will show as a bare scene of kind "fight".

First counts, 400 games each: attentive player wins 46% (38% before), fixed routine 6% (5% before). Battles are too easy (attentive: towns 268 won, 2 lost; camp 125 won, 0 lost).

Next, in order:
1. Merge the latest branch and resolve `engine.ts`.
2. Harder: a crisis should push the line 3, not 2 (4 at the camp); start the camp at 0 or below; "Stand there" and "Send him your own shield" one step less likely.
3. Fix lines that break when the second man is you ("Leave them you"; "Where is he?" with nobody else there). Say that you rode out to watch when another man leads.
4. Let a margin of 1 be a battle too, and say so in the preview.
5. Build `reign/ui/battle.ts` and `battle.css`: two armies as moving silhouettes whose front is the line, commanders' heads, odds as pips. Thread 67 was asked for five backdrops in `ui/look/art/battle/`.
6. Write `docs/research/battles.md` with the quotes (sources are named in the data file already), then test at desktop and phone size.
7. Thread 76 will say what battles should read from and change in the other systems.
