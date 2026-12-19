# Syracusan tables, freed slaves and philosophers at court

Thread 63, 2026-12-19. **A proposal, not a build. No code.** Jacob, reading Romm's *Plato and the Tyrant*: "I was just reading about the tables and general debauchery of Syracuse/tyranny. Wondering how to include or mention it as gameplay or flavor. Also apparently he would free slaves to make them loyal." Then: "I would love to include more philosophical flavor", "Plato esp", "But others too", "Tyranny and ambition are the core themes I want to explore". And from thread 55: real events should be in the game or inspire events, "they shouldn't always happen as a rule but rarity could vary"; "Syracuse most important but we can borrow from other places for inspo".

A council of two seats did the research, as Jacob's rule asks. Every mechanic names the game or passage behind it in brackets. Anything with neither is marked *invention* and kept small.

- **History seat:** `docs/research/tables-freedmen-philosophers.md`. Every quote is copied from a saved text. Five new texts were fetched and saved in `docs/research/saved-texts/` (Plato *Republic* 3.404 and *Gorgias* 518, Xenophon's *Hiero*, Diogenes Laertius on Aristippus, Horace *Odes* 3.1).
- **Games seat:** the games library (`docs/research/games-library/`) plus four pages opened this session (CK3 Royal Court amenities and Tours and Tournaments feasts, Disco Elysium's Thought Cabinet, Devereaux on Imperator's slaves and freemen). Links are at the end.

## What the sources actually say (three surprises)

1. **"Syracusan table" is Plato's phrase, and it is about the city, not only the tyrant.** *Republic* 3.404d ("a Syracusan table and Sicilian variety of made dishes", already a proverb) and *Letter* 7.326 ("gorging food twice a day and never sleeping alone at night"), which ties the feasting to a city that "never cease[s] changing into tyrannies, oligarchies, and democracies". Plato saw it about 388, after the game's decade.
2. **The elder Dionysius was the sober one.** Cicero: "remarkably temperate in his manner of living" (*Tusc.* 5.57). The debauched tyrant is his son, whose court of pleasures "softened, like iron in the fire" the tyranny until "those adamantine bonds ... were melted" (Plutarch, *Dion* 7; a ninety-day drinking bout). The elder used luxury as a tool: public dinners to win the city (Diodorus 14.45.1, 14.70.3), the Damocles banquet as a lesson (Cicero 5.61).
3. **The freed-slave story is two different things.** The narrator says freed slaves became "New Citizens" with equal lots of land (Diodorus 14.7.4, about 404). The marriages come only from an enemy's speech: "he gave the wives of the banished in marriage to slaves and to a motley throng" (Theodorus, 14.66.5, in 396). No saved text says they married *their own masters'* wives. Plato, Xenophon and Aristotle all describe the same move as the tyrant's fear at work: free the citizens' slaves and make them your guard (*Republic* 8.567e; *Hiero* 6.5; *Politics* 1313b: slaves "if they prosper under tyrannies, must feel well-disposed to them").

## What the game has now (checked in the code)

- **Dinners** (`dinners`, PR #49): a private table, couch of honour, wine strength, moments; Philoxenus and the quarries. No sense of the court's way of life.
- **Feasts** ease strain (`strain`); a dinner may leave you "drinks deep" (`scars`).
- **Freed slaves** (`newcomers`, PR #134): "free the slaves" gives a squadron or guard strength and angers the rich; they can be sent back. They are one line in a group list, with no loyalty of their own.
- **New Citizens** is one measure in the tyrant's book (`tyrantsBook`). **Theodorus' charge** is read from your record (`theodorusMirror`, `reckoning`).
- **Philosophy** exists as the Cicero events (Damocles, the two Pythagoreans), Philoxenus at dinner, and the Archytas name card. Plato is parked for later (`docs/later.md`, thread 53).

## The idea in one line

**The good life is a tool of power and a trap: the table wins the city and softens the tyrant, the freed slave is the most loyal man you have because he has no one else, and the philosophers tell you, to your face, what kind of ruler you are becoming.**

---

## Idea 1. Your table (switch `yourTable`) ★

One setting on the Yourself card, changed at most once a year, like a court amenity:

| Table | Cost | What it does | From |
|---|---|---|---|
| **Plain** (the Dorian way) | none | No strain relief from your own table. Plots get no "despised" bonus. A sober ruler is harder to catch: +1 to the guard's roll at a plot's strike. | Cicero 5.57 "remarkably temperate"; *Letter* 7.336 "the Dorian fashion"; Aristotle 1314b "not the sober man but the drunkard is easy to attack" |
| **Open-handed** (public dinners) | 1 silver a season | +1 goodwill a season (with `twoBonds`). No relief for you. | Diodorus 14.45.1, 14.70.3 |
| **Syracusan** | 2 silver a season | Feasts and dinners ease more strain, guests always accept, and flatterers gather (Idea 2). But **relief wears off**: each season in a row at the Syracusan table gives less relief, down to none. If it is on show (Aristotle's "wish to be seen doing so"), every plot gains +1 from contempt; hidden, it costs 1 silver more. | CK3 Royal Court food amenity (grandeur and feasts, a drain on the treasury); Xenophon *Hiero* 1.18-1.25 (the table "admits of no extras on feast days"; "he who has all sorts of food at all times has no stomach for any sort"); Darkest Dungeon tavern (relief with side effects); Aristotle 1314b |

**Why it fits tyranny and ambition:** the Syracusan table is the strongest short-term salve for strain, and every season you lean on it, it gives less and costs more: the trap Xenophon's Hiero describes. **Softening** (Plutarch, *Dion* 7): with `twoBonds`, each year at the Syracusan table turns one link of fear into contempt, which is exactly how the son lost "the adamantine bonds". The sober tyrant is the historical Dionysius; the softened one is his son. The player chooses which.

## Idea 2. Flatterers at the table (part of `yourTable`)

At a Syracusan table one or two invented **flatterers** join your court (cap 2): a cook in the line of Mithaecus (*Gorgias* 518b), a steward like Simus (Diogenes 2.75), a poet who praises your verses. They are friendly, never plot, and speak at dinners. While one sits at your table, `rosyReports` starts one step earlier, and a flatterer may set off the Damocles banquet ("one of his flatterers", Cicero 5.61), which becomes likelier at a lavish table. Dismissing one is free but he spreads a secret (with `secrets`). [Aristotle 1313b, "the flatterer is in honour with ... the tyrants"; *Republic* 9.576 "they associate with flatterers"; Dwarf Fortress nobles who make demands on their own; Plutarch, *Dion* 7-8: the courtiers who contrived the son's pleasures and slandered the sober Dion.]

## Idea 3. Men with no one but you: the freedmen (switch `freedmen`) ★

Deepens the freed slaves of `newcomers` into a group bound to you, as Plato, Xenophon and Aristotle all say they were.

- **Bound to your fate.** The freed are a group with one word (Grateful, Uneasy, Betrayed). While Grateful they never join a plot against you and add +1 to your defense if used as guard (*Republic* 8.567e "since these are those whom he can most trust"; Aristotle 1313b). If you fall, they fall with you: the chronicle says what became of them. [Sulla's ten thousand Cornelii, Appian *BC* 1.100 (not saved, unverified here), Jacob's "borrow from other places".]
- **Land, then names.** "Give them lots as New Citizens" (14.7.4) takes land from the rich families or the exiles; the faction that loses it gets a grudge with a reason. This is the existing `tyrantsBook` measure, made into a scene.
- **The wives of the banished.** A rare scene, only after you have exiled men of the rich families with their households left behind: "Give the households of the banished to your New Citizens". It binds the freedmen to you for good (they cannot go back to Uneasy), and each exile so treated is Marked (`nemesisShown`) with this deed. It is labelled as **the charge your enemies made** (Theodorus, 14.66.5), and if Theodorus speaks (`theodorusMirror` or `reckoning`) the line is read from your record. Choosing not to do it is always offered.
- **Sending them back** (14.96.3) is allowed and is a betrayal: the group turns Betrayed, the rich are pleased, and the freedmen may join the next plot. [Songs of Syx, slaves as cheap labour on a visible fuse; Frostpunk's promises that come due.]
- **The guard of slaves.** With them under arms, the citizens say so: "the acropolis, which is guarded by the weapons of slaves" (14.65.3) is one of Theodorus' charges, and the rich lose 1 mood a year.

**What we avoid** (Devereaux on Imperator): slavery is not made the engine of the economy. The freed are a political group with a story, not a production resource. [ACOUP, Teaching Paradox: Imperator IIa.]

## Idea 4. The philosophers speak (switch `wiseGuests`) ★

Philosophy as people at your table who will not leave your conscience alone, built on the dinners and circle systems.

- **One guest seat**, filled at most once a year by a visiting wise man for two to four seasons, chosen from who fits the date and what you have done. In 405-395: **Philoxenus** (in period). Date-free stand-ins with a label: **a pleasure philosopher in the manner of Aristippus** (Diogenes 2.66-2.82; which Dionysius is not said), **a Pythagorean from Italy** (Cicero 5.63; Archytas' circle, Diogenes 8.79). Only within a year or two of his real visit (about 388; *Letter* 7, *Dion* 5), so in the Long Game: **Plato** (Jacob, 2026-12-19).
- **Each speaks in his own voice, reacting to your state**, never generic: the Aristippus guest asks for money and gives relief ("Pay! Pay! and then let us discuss", 2.82), and makes the Syracusan table's relief last; the frank guest (Philoxenus, Plato) tells you the true state of the city for one season (cancels `rosyReports`) and costs you strain or temper; the Pythagorean asks whether you have a friend (the "third friend" virtue of `scars`). [King of Dragon Pass advisors speaking from personality; Hades' reactive dialogue: lines picked by conditions, the most important first, and once heard they leave the pool.]
- **The choice that matters is what you do with him.** Keep him, send him home with gifts, send him to the quarries (Diodorus 15.6), or sell him into slavery (Plutarch, *Dion* 5; Diogenes 3.19), each with the right consequences: Archytas' Tarentum cools to you if you harm the Pythagorean (8.79), and the chronicle remembers.

## Idea 5. What you come to believe (switch `beliefs`)

Philosophy as a real choice about what kind of ruler you become. [Disco Elysium's Thought Cabinet: you pick up a thought in conversation, put it in a slot, carry a "problem" while it settles, then gain its permanent "solution"; three slots to start.]

A wise guest, an event or a reading can offer a **saying**. You may take it into one of **three slots**. It settles over two to four seasons with a small cost, then changes a rule for good. You can drop one, at a cost. Each is a quoted passage:

| Saying | While it settles | Once settled |
|---|---|---|
| "Reserve to himself ... the prizes" (Xenophon *Hiero* 9.3) | your officers resent the dirty work | Harsh acts done through an office holder cost you no goodwill, but raise him: an ambitious man grows on your purges |
| "Mastery over them without ever being worsted" (Aristippus, Diogenes 2.75) | 1 silver a season | The Syracusan table's relief no longer wears off; "drinks deep" cannot scar you |
| "The life of the just was blessed" (Plato, *Dion* 5) | strain from each harsh act +1 | Pardons and grain ease strain; harsh acts cost more strain for good |
| "Rather be tyrants than subjects of a tyrant" (Plutarch, *Dion* 9) | your circle cools | +1 defense; men of sense never fill a circle seat |
| "Delivered it ... and made it the greatest of Hellenic states" (Isocrates, *Nicocles* 23) | none | Victories over Carthage add goodwill; defeats cost twice as much |
| "You would admit me as the third in your friendship" (Cicero 5.63) | you must keep a friend free of guards | The "third friend" virtue can come without a breaking point |

Both sides of the argument are in the list (Plato and Xenophon against the tyrant's life; Isocrates and Aristippus for it), so the game shows the debate and does not decide Jacob's opinion. **Tyranny and ambition:** most sayings trade your safety, your pleasure or your conscience against someone else's rise.

## Idea 6. Lines from the philosophers (switch `wiseLines`), cheap

A short quoted line under a scene when it fits, never more than one a season, each once a game: Letter 7.326 when the table turns Syracusan; *Hiero* 6.5 when you free slaves; *Republic* 8.567c ("just the opposite of that which physicians practise") when you purge the best men; Horace's "non Siculae dapes" when the Damocles banquet fires; *Republic* 9.578 when the city is Afraid. [Hades' reactive lines; the PPW site's quote bank placed under maps, `docs/quote-bank/placements.json` there.] Cheap: data and one hook.

## Real events, at varied rarity

Jacob: real events in the game or inspiring events, "rarity could vary". Each with when it can fire and how often:

| Event | Passage | When | Rarity |
|---|---|---|---|
| Public dinners after a wedding or a scare | Diodorus 14.45.1, 14.70.3 | after your marriage or a dissolved assembly | common |
| The tasters | *Hiero* 4.2 | Syracusan table and a Named plot | uncommon |
| The robe of Alcisthenes: a priceless Sybarite robe falls into your hands; keep it, dedicate it, or sell it to Carthage for 120 talents | Athenaeus 12.58 (12.541) | after a war in Italy or a rich town taken | rare |
| The steward's palace: your steward shows a guest the new floors, and the guest spits in his face | Diogenes 2.75 | Syracusan table and a wise guest | rare |
| The last place at the table: a guest who won't speak on command | Diogenes 2.73 | wise guest seated | uncommon |
| The ears in the feet: a guest kneels to beg for a friend | Diogenes 2.79 | a friend of the guest in prison | rare |
| The households of the banished | Diodorus 14.66.5 (a charge) | freedmen and exiles with households | rare |
| Sending the freed back for peace | 14.96.3 | peace talks with Carthage, freedmen exist | uncommon |
| The guest sold on the voyage | *Dion* 5; Diogenes 3.19 | you dismiss a frank guest in anger | rare |
| The ninety days | *Dion* 7 (the son) | Syracusan table four years running, as a what-if | very rare |
| Tents at Olympia | Diodorus 14.109 | later decade, parked | later |

## The switches (all off by default)

| Switch | Needs | Size |
|---|---|---|
| `yourTable` (Ideas 1-2) | none; better with `twoBonds`, `strain`, `rosyReports` | medium |
| `freedmen` (Idea 3) | `newcomers` | medium |
| `wiseGuests` (Idea 4) | `dinners` | medium to large |
| `beliefs` (Idea 5) | none; uses `strain`, `twoBonds` where on | medium |
| `wiseLines` (Idea 6) | none | small |
| the events above | per event | small each |

**Council's pick of the top three:** `yourTable` (it answers "how do we include the tables" with one decision that keeps costing), `freedmen` (it gives the freed slaves a will and a fate), and `wiseGuests` (philosophy as people, which Jacob reads, not text he skips). `wiseLines` is the cheapest flavour and could ride along with any of them.

## Where the council pushes back

- **Don't make the elder Dionysius a glutton.** The sources say he was sober; the luxury is the city's, the court's, and later the son's. The table is a choice, not a fixed trait.
- **Keep sexual material off the table.** Plato's "never sleeping alone at night" and Aristippus' courtesans can be said in one plain line. The Athenaeus story about the son at Locri (abuse) stays out.
- **The "wives of the banished" is an enemy's charge.** Label it so in the scene and the chronicle.
- **Plato in 405-395 is a what-if.** Keep him behind a label or wait for the Long Game, as `docs/later.md` says.
- **Too much text** was Jacob's complaint in test 1. Wise guests speak one or two lines, and sayings fit on a card.

## Decided (Jacob, 2026-12-19)

- **Order:** "Your order is fine": `yourTable`, then `freedmen`, then `wiseGuests`.
- **Plato:** "only when he really came or at least close like a year or 2 within". His first visit is about 388 (*Letter* 7.324), so he appears only about 390 to 386: not in the 405-395 game, and not as a what-if. In 405-395 the wise guests are Philoxenus, the Aristippus-like guest and the Pythagorean.
- **Beliefs:** "Beliefs sound amazing and should be a core pillar of our character." `beliefs` is to be treated as a core part of who the ruler is (with `strain` and `scars`), not a side switch. It stays a switch, off by default, until Jacob turns it on.
- **The households of the banished:** "Keep it as a rare thing" (read as the answer to question 4): in, as a rare scene, labelled as Theodorus' charge, always with a way to refuse.

## Built (thread 63, 2026-12-19, after Jacob's "Go")

- `yourTable`, `beliefs`, `wiseGuests`, `freedmen` as above, plus `yourNature` for Jacob's later ask that traits and beliefs open their own event choices, CK3 style ("Being paranoid should give me a different option on a event ck3 style"). Preset `tablesAndSages`.
- Beliefs were made stronger than first written, so each fundamentally changes a run (Jacob: "Belief should fundamentally change your run"): for example the prizes saying spares goodwill on harsh acts but your general rises into a rival after three; the just life adds strain to harsh acts and, once settled, makes mercy pay; purge removes strain from striking rivals but costs goodwill.
- Your nature speeds or slows settling: a saying settles faster for a ruler whose traits, scars or virtues fit it, slower for one whose nature fights it.
- Icons: each saying has a library picture on a bronze flan (trophy, grapes, scales, ear, city walls, sickle, handshake).
- `wiseLines` (Idea 6) was not built; it stays proposed.

## Questions for Jacob

1. (Decided above.)
2. (Decided above.)
3. The table on the Yourself card, or a court screen of its own?
4. (Decided above: in, rare.)

## Games pages opened this session

- [Crusader Kings III: Royal Court, court grandeur and amenities (Prima Games)](https://primagames.com/gaming/crusader-kings-3-royal-court-grandeur-guide): four amenities (fashion, lodgings, food, servants); higher tiers "a drain on your treasury"; food helps feasts. No numbers on the page.
- [CK3 Dev Diary 124, feasts (Paradox forum)](https://admin-forum.paradoxplaza.com/forum/developer-diary/dev-diary-124-celebrate-good-times-come-on.1578426): dish complexity and courses; "a cheaper feast can lead to some bad events"; honorary guest and toast; murder feasts.
- [How the Thought Cabinet works in Disco Elysium (Shacknews)](https://shacknews.com/article/114772/how-the-thought-cabinet-works-in-disco-elysium): three free slots, thoughts found in conversation, a "problem" while internalizing, a permanent "solution" after.
- [ACOUP, Teaching Paradox: Imperator Part IIa, pops and chains](https://acoup.blog/2024/07/26/collections-teaching-paradox-imperator-part-iia-pops-and-chains/): slaves and freemen as pops; enslavement on conquest; "the game systems make it so that a state without slavery would have almost no revenue".
- From the games library (already opened there): Darkest Dungeon hamlet relief (`darkest-dungeon.md` 8), Dwarf Fortress nobles (`dwarf-fortress.md` 7), Hades reactive dialogue (`hades.md` 4), King of Dragon Pass clan ring (`king-of-dragon-pass.md` 1), Songs of Syx slaves (`songs-of-syx.md` 9), Frostpunk promises (`frostpunk.md` 5).
