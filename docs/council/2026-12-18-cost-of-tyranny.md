# The cost of tyranny: a ruler who changes, a city that slides

Thread 52, 2026-12-18. **A proposal, not a build.** Jacob, reading James Romm's *Plato and the Tyrant*: "I want the cost of tyranny to be evident", "our character is boring, he doesn't change or evolve", "like Darkest Dungeon or Spire, as your characters advance they suffer", "like Frostpunk, the game tricks you into becoming an evil tyrant and you don't realize it till the end". Then: Plato's philosopher king against the despot, "another interesting gameplay axis". Then (to the coordinator's list) yes to all five, of which this thread has two: the chronicle as a verdict on your reign, and fewer, heavier choices with lasting scars. Heirs, a nemesis and Plato's visits are thread 53's; city politics, war and resettlement, and story have their own threads.

A council of two seats did the research. Every mechanic below names the game or passage behind it in brackets. Anything with neither is marked *invention* and kept small.

- Games seat: `docs/council/2026-12-18-cost-of-tyranny/games.md` (Darkest Dungeon, Spire, Frostpunk, CK3, Papers Please, This War of Mine, Root, Republic of Rome, Suzerain, RimWorld, Dwarf Fortress; every claim marked opened, with its link, or unverified).
- History card: `docs/research/cost-of-tyranny.md` (every quote copied from a saved text and checked; what is not saved is listed with links in its Part 9).

## What the game has now (checked in the code)

- **The tyrant's tools work and cost almost nothing that lasts.** Seize, disarm, imprison, execute, informers, mercenaries, the citadel and the laws change silver and faction moods, and moods recover. Only `purseDry` (the rich wear out) and Bereaved kin leave a lasting mark. This is why Jacob "got the citadel, taxes and pillars instantly with no downside" and spammed seize in test 1.
- **The ruler never changes.** Two traits (Silver-tongued, Suspicious), fixed all game. A near miss costs one action (`partialBlows`).
- **Paranoia exists only as one-off events.** The Cicero stories (the barber, the trench round the bed, the tower, the joke at the ball game, Damocles, the two Pythagoreans) each trade safety for a mood. Nothing builds up.
- **The family is data.** Hermocrates' daughter is listed as "first wife (dead)"; nothing plays it out. "The ruler's family" is a faction mood, not people.
- **The city has no measure of how people live.** Towns have walls, men, grain, lean, fear. Sacked people vanish; nobody is ever moved (resettlement is the war thread's).
- **The ending has no verdict.** The chronicle closes with the game-over line and where the thread began.

## The idea in one line

**Every tool of tyranny works, and every tool leaves a mark that never comes off: on you, on your house, on the city. You only see the marks added up when someone reads them back to you.**

Dionysius named the idea himself. Plutarch: "the adamantine bonds of sovereignty were not, as his father used to say, fear and force and a multitude of ships and numberless barbarian body-guards, but goodwill and ardour and favour engendered by virtue and justice" (*Dion* 10). The game's spine is that sentence: two kinds of bond, one quick and sure, one slow and lasting.

---

## Part 1. King or tyrant: the two bonds (switch `twoBonds`)

Jacob's axis, the philosopher king against the despot, is in the sources as two roads, and the sources even say what each one costs.

**Two tracks on the ruler's card, in words, not numbers:** *Adamant* (fear, force, ships, guards) and *Goodwill*. [Plutarch *Dion* 10, above]

- **Every harsh tool adds a link of Adamant and costs Goodwill.** The list of harsh tools is Aristotle's: keep the subjects humble, keep them distrusting one another, keep them powerless; watch gatherings, spies, set friends at odds, taxes and great works to keep them poor and busy, war to keep them needing a leader, foreigners at your table. [Aristotle *Politics* 5.1313b to 1314a]
- **Every kingly act adds Goodwill and gives up a quick tool.** Render accounts of the treasury, so you seem "a steward of the state and not a tyrant"; tax only for public needs; let no one about you outrage any subject; be sober, or hide it; "adorn the city as if he were a trustee and not a tyrant". [Aristotle *Politics* 5.1314a to b]
- **Each road has its own way to fall.** "There are two causes that chiefly lead men to attack tyranny, hatred and contempt" (1312b). High Adamant breeds *hatred*: plots grow faster and aim at you and your house. High Goodwill with low Adamant invites *contempt*: rivals think you soft, and the rich test you in the assembly. Neither road is safe; that is the point. [Aristotle 1312b; the split between the two is *invention*]
- **You can change road, once, and it is historical.** After the weddings of 398, Dionysius "renounced the oppressive aspect of his tyranny ... no more putting them to death or banishing them" (Diodorus 14.45.1), and the citizens hoped he would stay gentle "because of his fear of the enemy" (14.45.5). War with Carthage is what bought the change. In the game, a war with Carthage opens a one-time choice to turn toward the kingly road; Adamant links stay, but stop growing.
- **The label you earn.** The game calls you *tyrant*, *king* or something between, by the two tracks, on the title line and in the chronicle. Plato's *Letter 8* says the Syracusans gave Dionysius and Hipparinus that office "with the title, as men say, of tyrants" (8.353): the word was a description before it was an insult.

**The foil: Archytas of Tarentum.** Plato's ideal held in real life: a philosopher re-elected general by his own city, who saved Plato from Dionysius II's mercenaries by sending a ship (Plato *Letter* 7.350, saved). Two honest limits: the "general seven times" detail is in Diogenes Laertius 8.79 to 8.83, **not saved yet** (link in `docs/later.md`); and his years in charge fall decades after our decade (a range, roughly 360s BC; unverified). So in Phase 2 Archytas is a *yardstick*, not a player: the reckoning (Part 5) compares your reign with his, and the Long Game can make Tarentum a card. Plato's own line can head the kingly road: mankind "will have no cessation from evils until ... the class of those who hold power in the States becomes ... really philosophic" (*Letter* 7.326b, saved).

## Part 2. The ruler who changes (switches `strain` and `scars`)

### Strain, and where it lands

The ruler gains **strain** from four things, each shown with its reason ("You put Archonides to death against your nature"):
1. Acting against his nature: a Generous man seizing, a Pious man stripping a temple. [CK3: a Compassionate ruler executing a prisoner gains stress, dev diary 31]
2. Blows that land on him: a plot strike survived, a wound, a lost seat on the board (Jacob: losing an office should be a big crisis).
3. Betrayal by someone he trusted (Polyxenus' flight, *Dion* 21).
4. Harm to his house (Part 3).

**He chooses where the strain lands**, from four columns, and each column breaks differently: [Spire's five resistances, Blood, Mind, Silver, Shadow and Reputation, cut to four]
- **Body**: drink, sleeplessness, a temper. (His death by drink after the Lenaea is one of three versions, Diodorus 15.74.)
- **Mind**: suspicion. (He feared "his friends who were men of sense, because ... they would rather be tyrants than subjects of a tyrant", *Dion* 9.)
- **House**: the family carries it. (Brother and son stripped before they could see him, *Dion* 9.)
- **Name**: standing. (The Olympia crowd "laughed Dionysius to scorn" at his poems, 14.109.2.)

This is a real choice each time, not a chore: putting it on House is cheap now and costly later.

### The fallout check

Once a season, roll a ten-sided die against total strain. Lower than the strain means **fallout**: minor, moderate or severe by how high the strain stands, and it is written as story, not as a number. [Spire, the publisher's Resistance toolbox: roll d10 against stress; 2 to 4 minor, 5 to 8 moderate, 9 or more severe; fallout should push the story on] Minor fallout clears some strain and leaves a passing state ("sleeps badly"). Moderate and severe leave a **scar**.

The sword-check rule holds: the card warns a season before the check can land severe ("You have not slept in a month. Something will give.").

### Scars: traits that change who you are

A scar is a permanent trait named after a real story, with a real gain and a real cost, so the player takes some of them gladly. [CK3 coping traits, forced at each stress level; Darkest Dungeon quirks] Draft list, each from a passage:

| Scar | Gain | Cost | Source |
|---|---|---|---|
| The trench round the bed | +1 defense against plots in your house | Your wives' trust falls; no wife bears a child that year | Cicero *Tusc.* 5.59 |
| Strips his own brother | +1 defense | Kin cannot be given an office without a grudge | *Dion* 9 |
| Trusts no man of sense | Plots by able men are seen a step earlier | Able men refuse your offices | *Dion* 9 |
| The heir among toys | The heir never plots | The heir grows up unfit to rule (thread 53) | *Dion* 9 |
| Anger kept alive | +1 on every roll against those who hurt your house | Cannot spare or forgive them | Diodorus 13.112.4 |
| Cannot bear laughter | Flatterers cost nothing | Bad news reaches you late (Part 4, rosy reports) | Diodorus 14.109 |
| Drinks deep | Strain falls each feast | Body column fills faster; a death by drink is possible | Diodorus 15.74 |
| His own prisoner | Cannot be struck outside the citadel | Cannot leave the citadel: no marching, no dinners in town | Cicero *Tusc.* 5.58 ("he had in a way shut himself up in a prison") |

Scars stack: a ruler with three is visibly a different man, and the portrait card says so in words.

### The rare virtue

When strain first reaches the top, the ruler has a **reckoning with himself**: about one time in four, a virtue instead of a scar. [Darkest Dungeon: at 100 stress a hero is afflicted or, at a base 25%, virtuous] The virtues are the few kind things the sources give him: *The third friend* (he asks the two Pythagoreans to take him as a third friend, Cicero 5.63: you may spare a condemned man once and gain Goodwill), *The turn of 398* (the road change of Diodorus 14.45.1, early), *Shares the labour* (he "laid aside the dignity of his office and reduced himself to the ranks" at the Epipolae wall, 14.18.7: great works cost no Goodwill).

### Relief has a price

Strain falls by feasting, poetry, sacrifice or drink, through actions you already have (the `dinners` switch). Each has a small chance of a side effect: a scar, a scandal, a guest who talks. [Darkest Dungeon's Tavern: the bar relieves stress, but a hero may vanish for a week or pick up the Tippler quirk]

**The guard against chores:** strain shows as one line on the ruler's card; at most one fallout scene a season, only when the check fails; relief is one of your normal actions, never a weekly ritual. [The games seat's warning: CK3 and Darkest Dungeon both drift into routine relief and obvious pop-ups, the thing Jacob hates]

## Part 3. The house pays (switch `householdPays`)

**A household of four or five named people on one small card**, each with one word for their state: safe, afraid, estranged, hurt, gone. [Papers, Please: the family's needs each night, and the endings that follow from them] Draft: your wife, your brother Leptines, your sister Theste and her husband Polyxenus, and later the heirs (thread 53).

- **The marriage that binds a faction.** Dionysius "straightway married the daughter of Hermocrates ... in order to make firm the tyranny" (13.96.3), and gave his sister to Hermocrates' brother-in-law. In the game the marriage is a power object: it holds Hermocrates' old partisans to you. It can break: the wife dies, the in-law defects. (The book's story Jacob liked, the failed return at the gate and Dionysius reported dead, is checked in the card, Part 1; one correction: the marriage came right after he took power, in 406/405, and was his first.)
- **When the house is unguarded, the house takes the blow.** If a rising breaks in or a plot strikes while your guard is away or weak, the blow falls on your family, not you. This is the first wife's fate in 405. The riders' reason is in Diodorus: the outrage was meant to bind them to each other, so no one could turn back (13.112.4). The sources disagree on her end: Diodorus says she "had been slain" (14.44.5); Plutarch says she was abused and "put an end to her own life", because "the tyranny was not yet securely established" (*Dion* 3). The game shows both, in that order, and decides neither. It is a report scene with no choice: the player made the choice seasons ago, when he left the house bare. It leaves the scar *Anger kept alive*, and Hermocrates' partisans must decide whether they blame the riders or you.
- **Security costs the house.** Every guard measure that protects you (the searches, the trench, stripping kin) moves someone's word from safe toward estranged. "Neither his brother nor his son could visit him ... after the guards had seen him stripped" (*Dion* 9).
- **The men who do the work wear down too.** A captain ordered to kill on suspicion loses loyalty after the second time. [This War of Mine: a character's remorse after a killing stopped him working] (*invention* in the numbers)

## Part 4. The city slides (switches `tyrantsBook`, `cityLife`, `rosyReports`)

### The tyrant's book: one measure at a time

The harsh tools stop being free actions. They become **measures you sign**, one at a time, in a short tree, each one opened only by a real crisis, and each "a little bit more than the previous one". [Frostpunk's Book of Laws; designer Marta Fijak called it "boiling frog syndrome", and Kuba Stokalski said "that's basically how Totalitarian states are born" (PC Gamer, in the games file)]

Draft tree, each step from a passage:
1. **Houses for the guard on the Island** (after a plot): the citadel with its stoas and market, carrot inside the stick (14.7.2 to 14.7.5).
2. **New Citizens** (after the guard runs short): free slaves and make them citizens; loyal because they owe you everything, hated by the old citizens (14.7.4; 14.58.1).
3. **Take the arms** (needs a pretext, the harvest): revolts weaker for ever, and the militia is gone when Carthage comes, so more mercenaries for ever after (14.10.4; Theodorus, 14.67.3).
4. **Ears in every street** (after a plot is missed): informers, and "dominance of women in the homes, in order that they may carry abroad reports" (Aristotle 1313b).
5. **No gatherings**: no clubs, no common meals, people "as much as possible unknown to one another" (1313b).
6. **The five-year tax**: the tax shown as "years until a household has paid all it owns"; at the historical setting it reads five (Aristotle 1313b, "in five years men had contributed the whole of their substance").
7. **The Island for the guard alone**: the old citizens outside the cross-wall, the city split in two (14.7.3 to 14.7.5; Theodorus: the acropolis "is a hostile redoubt in our city", 14.65.3).

Each signed measure stays signed. Each one hands the hidden opposition a supporter, even as it makes resisting harder. [Root: removing sympathy causes outrage; martial law raises the price but never removes resistance] The last step removes the assembly's vote from the board for good, and the State of the City roll (below) changes its shape. [Frostpunk: the final law removes the hope bar; Republic of Rome: the State of the Republic speech is a roll that changes with the state]

### How the city lives

One word for Syracuse, shown under the city's name: **Thriving, Getting by, Afraid, Silent, Broken.** [Frostpunk's hope meter; Republic of Rome's unrest] It falls with measures signed, the tax clock, war and sacks; it rises slowly with grain, feasts, victories and kingly acts. Each season a State of the City roll (three dice, plus your Goodwill, minus unrest) can give a festival, a quiet season, a riot or a flight of families. [Republic of Rome: 3d6 minus Unrest plus Popularity]

### The trick: the reports get rosier as the city gets worse

This is the Frostpunk effect Jacob asked for, done through what the player reads, not a hidden number. As Adamant rises and the city falls silent:
- **Petitions dry up.** People stop asking. "Even in speech we no longer dare to raise our voices" (Theodorus, 14.65.4). A full inbox means a living city; an empty one is the warning.
- **Your advisers flatter.** "Tyranny is a friend of the base; for tyrants enjoy being flattered" (Aristotle 1314a). The season card's tone brightens; the city's word is shown as your officials report it, and the true word appears only on a visit, a dinner in town, or from an honest guest (thread 53's Plato).
- **Warnings get vaguer.** Informers sell what you want to hear, so plot warnings lose detail (works with the `clues` switch).

The player is never lied to about the rules: the screen says "as your officials report it". He simply stops looking. [*invention* in the build; the idea is Aristotle's and Theodorus']

## Part 5. The reckoning: the chronicle as a verdict (switch `reckoning`)

The chronicle holds back judgment during play, then delivers it. [Frostpunk's end review, "was it worth it"; Suzerain's results screens; the games seat could not confirm Frostpunk's exact closing words, so we don't quote them]

- **The ledger of harsh acts.** The action log already records every act with its reason. A short hidden list keeps the harsh ones in plain words: a temple stripped, an estate seized with its owner's life, arms taken, an exile's family given away, a town sold.
- **Theodorus stands up (once, mid-game).** When the city is Silent and Carthage is at the gates, a citizen speaks in the assembly, and his speech is *built from your ledger*. Diodorus gives the model: "this man has plundered our temples, has taken the property of private citizens together with the lives of their owners ... Such horrors as attend the storming of cities are perpetrated by him in time of peace" (14.65.2); "we have been enclosed in one city" (14.66.4). It is a hostile speech written by a historian, and the scene says so. What follows is a crisis scene: in 396 the Spartan Pharacidas backed the tyrant and "the Syracusans in dismay made no move" (14.70.2). You hear your reign read back to you by a citizen, while there is still time to change road.
- **The ending: two historians.** At the end, two short accounts of your reign side by side: the friend's (Philistus, who served the tyrant and wrote his history in exile, *Dion* 11) and the enemy's (Timaeus, who hated tyrants). Both are built from the same log; they choose different lines from it. The sources really do split this way (three versions of Philistus' death, *Dion* 35; three versions of Dionysius' own death, Diodorus 15.74, Plutarch *Dion* 6, Justin 20.5.14), so the game shows disagreement instead of deciding. [history; the two-voice ending is *invention*]
- **Then the slides.** What became of each person in your house, each city you took (sold, moved, spared), what the city's word was, which measures stood, and how many seasons you slept behind the trench. Last line: how your reign compares with Archytas', a man re-elected by his own city.

## Part 6. Fewer, heavier choices

Jacob's tests said "too easy", "too much text", "spammed seize". The parts above only work if choices are fewer and weigh more. Rules for this design:

1. **Nothing in Parts 2 to 4 can be undone.** A signed measure, a scar, a household loss stays. [Frostpunk laws; Darkest Dungeon quirks]
2. **The cost is shown before you sign, in one plain line,** "The citizens will never again bear arms." [Frostpunk's law preview]
3. **One great decision a season at most** (a measure, a town's fate, a marriage). Small actions stay, but cannot do what a great decision does.
4. **Seize stops being spammable.** Under `tyrantsBook` seizing from the rich is a measure ("The property of the condemned goes to the treasury") that, once signed, makes each seizure add strain and a ledger line. [Diodorus 14.65.2; `purseDry` already shows the wear]
5. **Scenes only from what is happening,** as the big-scenes council set (`docs/council/2026-11-27-big-scenes.md`).

## The switches (all off by default)

| Switch | What it does | Needs |
|---|---|---|
| `twoBonds` | Adamant and Goodwill, hatred and contempt, the road change of 398, the title you earn | none |
| `strain` | Strain from four causes, four columns, the fallout check and its warning | none |
| `scars` | Scars as lasting traits, the rare virtue, relief with side effects | `strain` |
| `householdPays` | The household card, the marriage that binds a faction, the unguarded house | none |
| `tyrantsBook` | Harsh tools become a tree of measures opened by crises; seize becomes a measure | `twoBonds` |
| `cityLife` | The city's word and the State of the City roll | none |
| `rosyReports` | Petitions dry up, advisers flatter, warnings blur | `cityLife`, `twoBonds` |
| `reckoning` | The ledger, Theodorus' speech, the two historians, the end slides | none (richer with all) |

And one preset, "The cost of tyranny", that turns them all on with the current test settings.

**Cost note:** roughly three builds the size of a test-5 stage each. (1) `twoBonds`, `strain`, `scars`: the ruler. (2) `householdPays`, `tyrantsBook`, `cityLife`: the house and the city. (3) `rosyReports`, `reckoning`: the trick and the verdict. Each build is playable alone. All of it needs new data files (scars, measures, ledger lines) and no new art beyond the library.

## Where the council pushes back

- **Four strain columns may be one too many.** Spire has five, but Spire is a table game with a person to narrate. If the ruler card feels busy, cut to three (Body, Mind, House) and fold Name into Goodwill.
- **Don't let the dark road be the only interesting road.** Frostpunk's trap works because the kind choice is harder, not duller. The kingly road needs its own crises (contempt, rich men testing you, a general too popular, Leptines in 14.102) or nobody will take it.
- **Not tuned to history.** We will count how often rulers break, how many measures get signed, how often the house is hit, and look for broken results (every ruler mad by year two, or none ever), not match Dionysius.
- **The wife's fate needs care in the writing.** Short, in the sources' words, no detail beyond them, and never a choice the player makes in the moment.

## Questions for Jacob

1. Which build first: the ruler (strain, scars), or the city (the tyrant's book and the rosy reports)? The council would start with the ruler, because it answers "my character is boring" directly.
2. Four strain columns, or three?
3. Should the first wife's fate be able to happen in the default 405 start (the cavalry revolt is that year), or only in later games where the house is left bare?
4. Archytas: a yardstick in the ending only, for now, or worth a card abroad early (it would break the dates a little, and break `scope.md`)?

## Sources still to save (also in `docs/later.md`)

Plato *Republic* 8.565 to 569 and 9.571 to 580 (the tyrant as the most enslaved man); Aristotle *Politics* 5.1313a to b complete (the saved file is cut); Diogenes Laertius 8.79 to 8.83 (Archytas) and 3.18 to 3.21 (Plato sold); Diodorus 15.7; Xenophon *Hiero*. Links in the history card, Part 9.
