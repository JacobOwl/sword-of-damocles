# The second pack of jobs: 25 on the map, 6 in the siege

`reign/data/matters-2.json`, same shape as `matters.json`. Tests: `tests/reign-matters-2.test.ts`. No engine or page file is touched by this pack.

**The idea.** A good job makes you hesitate twice: do I want this at all, and do I want *him* to do it? So most wins here cost something, and most jobs treat one kind of man differently.

## To switch it on
In `reign/core/data.ts`, import the file and spread it into both lists:

```ts
import matters2J from "../data/matters-2.json" with { type: "json" };
export const MATTERS = [...mattersJ.matters, ...matters2J.matters] as unknown as MatterDef[];
export const SIEGE = [...mattersJ.siege, ...matters2J.siege] as unknown as MatterDef[];
```

That alone works. The two fields below are ignored until they are wired.

## Optional, and worth it: `sent`
Every job has a list called `sent`: what changes if a certain kind of man does it, and a line for the season's report. The first match counts, only when he succeeds. `M` is the man sent. Conditions: `faction`, `trait`, `id`, `minMight` or `you`. All of them are things the player can see.

Example: a pious man who steals Delphi's gold bowl loses 2 heart. "It had the god's name on it."

```ts
// data.ts, in MatterDef
sent?: { if: { faction?: string; trait?: string; id?: string; you?: boolean; minMight?: number }; fx: Fx[]; say: string }[]

// engine.ts, above preview()
export const sentFor = (s: State, id: string, def: { sent?: any[] }) => def.sent?.find(({ if: c }) => c.you ? id === YOU : id !== YOU && (!c.faction || MEN[id].faction === c.faction) && (!c.trait || has(s, id, c.trait)) && (!c.id || c.id === id) && (!c.minMight || s.men[id].might >= c.minMight));

// preview(), kind "matter": the player sees it before sending him
gives: result === "fail" ? fxText(s, def.lose) : [...fxText(s, def.win), ...fxText(s, sentFor(s, id, def)?.fx ?? [], { M: id })]

// endSeason(), matters, in place of the apply and the `const d` line
const sent = sentFor(s, id, def);
apply(s, def.win, {}, def.title); if (sent) apply(s, sent.fx, { M: id }, def.title);
const d = [...fxText(s, def.win), ...(sent ? fxText(s, sent.fx, { M: id }) : [])];
// and in its add(...): text: sent?.say ?? (the line that is there now)
```

## Optional: `siegeSeason`
"Grandfathers in ferry boats" and "The wind from his camp" only make sense once the plague has begun. `minSeason: 14` covers the first siege. For later sieges add this to `okM`:

```ts
(!w.siegeSeason || (s.landed && s.t - s.landing >= w.siegeSeason))
```

## History
`history` means the situation is in the named source. `invention` means the job is made up, on top of something real in the source. Every passage was opened: Diodorus, Plutarch and Athenaeus in the saved texts, Xenophon in Perseus' English (PerseusDL/canonical-greekLit). Events from outside 399 to 396 BC say "moved earlier" or "moved later".

Things to know:
- **The snow on Mount Taurus** went badly for the real Dionysius: he was thrown off the hill and lost more than six hundred men (Diodorus 14.88.3 to 14.88.4).
- **Hera's robe** comes from Athenaeus, quoting a book under Aristotle's name. The sale to Carthage has no date.
- **The Phoenician ships** were in fact aimed at the Greeks and Sparta, not at Sicily.
