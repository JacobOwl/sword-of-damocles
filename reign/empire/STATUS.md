# Empire act: where it stands (2026-12-22)

**Playable, tested, and not in the live game.** Jacob plays the first act first; his reaction decides whether this goes in.

- **Play it:** https://claude.ai/artifact/MYC4XuGVmB7SyUQFKnEa9X, or `node scripts/build-empire.ts` and open `reign/empire/dist/index.html`. Four reigns that really won the siege to start from, or paste a save.
- **Test it:** `node --test tests/reign-empire.test.ts` (14 tests), `node scripts/empire-sim.ts 100` (eight scripted players on 100 won first acts).
- **Switch it on:** `git apply reign/empire/switch-on.patch`. It changes only `reign/ui/main.ts`: a "Build the empire" button on the siege's last page, and the first act goes quiet while the empire is up. Tried against thread 66's builds 7358059 and 70ba50a: button, play, reload, resume, end, title page. If the patch no longer applies, the same eight small edits can be made by hand. The page grows from about 8.5 to 9.5 MB. Turning it off again is `git apply -R`.
- **Design:** `docs/empire-design.md`. **Sources:** `docs/research/empire-act.md`.

| File | What it does |
|---|---|
| `core.ts` | A turn: letters, court, sending men, orders, two years |
| `crowns.ts` | The man who means to be a king: how he starts, his traces, accusing him |
| `wars.ts` | Wars and battles (the first act's battles), what becomes of a town |
| `end.ts` | Who would stand if you died tonight, the deathbed, getting up from under the sword |
| `bots.ts` | Scripted players |
| `ui/` | The screen. `mountEmpire(state, { save, leave })` returns a function that puts it away |
