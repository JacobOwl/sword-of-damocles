# A clearer screen (mock-up)

One year of the game with a clearer main screen. It uses the real rules in `reign/core`, with a scripted year (`year.ts`). It is a demonstration, not part of the game.

- Play it: https://claude.ai/artifact/3Hbb5JzUt4DQHiZvw4Soed
- The study behind it: https://claude.ai/artifact/7mUi9BQm2PccgMjzJHB3T7
- Build: `node scripts/build-mock-clear.ts` writes `mock/clear/dist/index.html`.
- Check: `node mock/clear/check.ts` plays 600 games and fails if the list promised something that didn't happen.

What to lift into the game:

- **The report as the same list.** `list()`, `row()`, `settled()`, `counted()` and `tick()` in `main.ts`; `end()` in `year.ts` returns the rows, marks any that went differently (`off`) and lists surprises (`news`).
- **"If it's him".** `suspects()` and `ifHim()` in `year.ts`; `plotBox()` in `main.ts`.
- **Why you died.** `saved()` in `year.ts`.

Left out on purpose: the people, dread, spies, walls, ships, marriages, and the battle scene. The plot in winter always starts.
