# Empire act: where it stands

Paused 2026-12-21, 6:42 PM Chicago. The rules (`core.ts`) and all content (`data/`) are written, but **nothing has been run or type-checked yet**.

Next, in order:
1. Loose ends in `core.ts`: `afterPrisoner` is never called (call it from `choose()` for kind `prisoner`), the "pardon" effect is not handled in `apply` or `fxText`, and "execute" there acts on a man already marked "exile".
2. Type-check, then bots and a sim that start from won act-one games. Then tests.
3. The screen in `reign/empire/ui/`, its own build script, and browser playthroughs.
4. Research card, with the sources quoted from memory marked as such. Add great works, Carthage's leaders and neighbours reporting to `docs/empire-design.md`.
5. Hand thread 66 the button for the won ending and the one line in `draw()`.
