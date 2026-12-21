# Bonds of Adamant: the new core game (one page)

*Working title. "The adamantine bonds of sovereignty", the elder Dionysius used to say, were "fear and force and a multitude of ships and numberless barbarian body-guards". Dion answered that they were goodwill (Plutarch, Dion 10; also Dion 7). The game is that argument, played.*

**The fantasy (Jacob, 2026-12-21):** lawful evil; Tywin. Climb from nobody, hold power while everyone near you wants it, build Syracuse into an empire. Cold, patient, always inside the letter of the law. When you use force it's once, and they make a song of it.

**A run:** about an hour. One ruler. You lose the first one and learn why.

## Four pillars
1. **Every man is held by a chain, and you can see the chain but not the heart.** Links: debt, marriage, the great oath, his son at your court, his seat, fear. A man plots when heart + links runs out. Bonds can be pulled (used up) and they snap.
2. **You can't rule alone, and every job makes a man bigger.** Each season you send your few men to too many jobs. Whoever wins the war for you comes home as your next problem.
3. **You see the blow coming.** The plot's strength and your guard are always on the table. Clues point at who. Death is never a surprise, only a mistake.
4. **Carthage is coming on a known date.** Twelve seasons to get ready, four to survive.

**The trap inside it:** fear holds everyone at once and makes them all lie to you, so at high dread every face says "Devoted". When it fails, it fails everywhere at once.

## The loop
- **A season (2 to 3 minutes):** one scene (a man wants something) → send each man to a seat, a job on the map, a town or a war → one order (bind, or break) and any debts you call in → it plays out → the hair holds or it doesn't.
- **A year:** you say what this year is for, and the city holds you to it.
- **A run:** the rise (five choices that make your character) → three years at the table → the landing → the siege → stop there, or rule on against the next general.
- **The end:** what each man really felt, season by season, next to what you were shown.

## The verbs
- **Bind:** a favour (he owes you), a marriage, the great oath, his son at court.
- **Pull:** call in a debt: the truth, a public refusal of honours, or "walk away from it, tonight". Votes at a trial can be called in too.
- **Break:** cut him down, set him against a friend, put him on trial (his peers vote; convict him and choose death, exile, a fine, or a very loud pardon), the knife, or, once in a reign, the example.

## Where each idea comes from
| Idea | From |
|---|---|
| Men who win wars become rivals; trials with votes for sale | Republic of Rome |
| Debts as things you hold and spend | Crusader Kings 3 (hooks) |
| Send few workers to many places | Agricola, Dune: Imperium |
| The blow is shown before it lands | Into the Breach |
| Working out who, from clues | Cryptid, Shadows of Forbidden Gods |
| A dated storm; harsh laws that work now and cost later | Frostpunk |
| Traits that talk, scars, titles | Wildermyth |
| The great oath in the goddess's purple | Plutarch, Dion 56 |
| Sons held at court | Diodorus 14.61.6 |
| Rule through votes and legal forms | Diodorus 13.92 to 13.96 (the assembly votes him general, then a guard; Daphnaeus and Demarchus condemned) |
| Plague in the Carthaginian camp | Diodorus 14.70 to 14.71 |
| Fear makes flatterers, and the ruler is the last to hear | Xenophon, Hiero; Cicero, Tusculan Disputations 5.61 |

## What's cut
The 68 switches, the ledgers, the separate pages (court, families, laws, chronicle), the 48 open actions a season, supply and grain systems, dinners as a system. The old game stays playable at its own link. Its people, sources, map and events are reused.

## Code
`reign/data` (all content, each piece tagged history or invention), `reign/core` (headless rules, one seeded stream, no page code), `reign/ui` (the page), `scripts/reign-sim.ts` (scripted players). Targets on normal: a fixed routine wins under 10%, an attentive player about half, clicking at random never.
