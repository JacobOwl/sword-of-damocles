# Glossary for new players (draft)

**2026-12-29:** 47 of the history words are now in the reign game as "Words of the time": a tip on the word in a scene, and a page that lists them. They were rewritten for the reign game and checked against their saved texts again. Data: `reign/data/words.json`. The game's own words here describe the older game, so they weren't taken.

119 words a new player meets in The Sword of Damocles, in the order a player first meets them, each with what it was, what it does in the game, and one passage from a saved text where a text supports it. 94 are history (quoted), 25 are the game's own words (invention). Data: `docs/drafts/glossary.json`. Not wired into the game.

## How it was made

- **The words.** Collected from `npm run sim` (the default citadel game and `--preset test5`, 100 seeds each, no crashes or broken states), from the season logs of 40 bot games of each, from the text in `data/` and from the screens in `ui/` (start screen, the How to play page, the tooltips, the tabs).
- **The order.** By stage of play (below). Inside the first two stages, in the order the start screen and the first-season panels show the words; after that, by the median season the word first showed in the island game's log, then in the citadel game's. The counts come from the simple bot, so a player who does other things will meet some words sooner.
- **The sources.** Quotes are from the saved texts in JacobOwl/phoenician-punic-world (read-only), except Cicero's sword passage, which is from the saved texts on draft PR #138's branch (`docs/research/saved-texts/`). Every quote was checked word for word against its saved file with the same matching as `scripts/verify-cast-quotes.mjs`: all found. No link is given that was not opened.
- **Kinds.** `history` means the thing itself is in the sources and quoted. What it *does* in the game is always invention, and the game line says so. `invention` means the word is the game's own.
- **Length.** What it was and what it does come to 60 words or fewer for every entry.

## Where the game uses a word differently from the sources

| Word | In the sources | In the game |
|---|---|---|
| Tyrant | Dionysius was tyrant from his first year, before the citadel existed, ruling through the guard and the generalship. (Diodorus 13.96.2) | Tyranny is a state you reach by holding three offices at once (the citadel, the generalship and the treasury). |
| Talent | A talent was a big sum. Bribes and treaty payments run to hundreds or a thousand talents. (Diodorus 14.75.4) | Your whole purse is a handful of talents (you start with 6), so one game talent stands for much less. |
| The treasury | The treasury is the tyrant's own store, kept for him by men he trusts. (Polyaenus, Stratagems 5.2.4) | The treasury is a seat that another man can hold and use against you. |
| The mint | Coining is something the tyrant himself orders. (Pseudo-Aristotle, Oeconomica 2.2.20) | The mint is a seat held by another man, Hipparinus at the start. |
| The generalship | Several generals at once, chosen by the assembly. (Diodorus 13.92.1) | One seat, held by one man, fought over each spring. |
| The assembly | The assembly is the gathered citizens, not a post. (Diodorus 13.91.3) | Leading the assembly is a seat that one man holds and passes on. |
| The Elders | A council of state with a fixed part in Carthage's government. (Aristotle, Politics 2.11, 1272b) | A faction with a mood and wants, voting on war and peace. |
| The Hundred | A board of magistrates or judges, attested only later (Aristotle's time). (Aristotle, Politics 2.11, 1273a) | A political bloc in Carthage's council, eager to keep the tribute. |
| Squadron | Fleets are counted ship by ship, often in the hundreds. (Diodorus 14.63.4) | Fleets are counted in squadrons, a handful at a time. |
| Megalepolis and the Quarries | Agathocles' landing of 310 BC, about 85 years after the game's years. Syracuse had its own famous quarries too, a different place. (Diodorus 20.6.3) | Offered as a move in the 390s, with 'the Quarries' meaning the Libyan beach. |

Not differences, but worth knowing:

- **The Sword of Damocles.** Cicero puts the story at the court of Dionysius the elder. A modern guide page saved in the Phoenician-Punic World (Livius, Syracuse page 3) ties it to Dionysius II instead. The game follows Cicero.
- **Carthage's general (king by law).** The game follows Diodorus' Greek word for word. Aristotle, writing later, keeps Carthage's kings and its generals apart, and scholars disagree about who Diodorus' 'king' was (docs/research/carthage-government.md).
- **Suffetes.** The quote is from a modern source, Bret Devereaux's ACOUP. The Marseille Tariff page saved in the same repo shows a year named for its two suffetes.
- **Baal.** The quote is from a modern encyclopedia page (Wikipedia, Marseille Tariff) saved in the Phoenician-Punic World.
- **The Island.** The game says "the Island", as Diodorus does, and never "Ortygia", the name most maps use.
- **Words looked for and not found in the game:** obol, drachma, hoplite (only as a picture's name in the code), Hundred and Four (the game says "the Hundred"), boule and ekklesia (the game says council and assembly), navarch (the game says admiral), strategos (the game says general).

## 1. Title and start screen

### 1. The Sword of Damocles (also: the sword, sword check)

*history* · seen on: The title page and the start screen

**What it was.** A story told by Cicero: a tyrant of Syracuse let a flatterer, Damocles, enjoy his luxury, with a sword hung over him by one horsehair, to show what a tyrant's happiness is worth.

**In the game.** The game's title. The sword over the title hangs lower as a plot you know of ripens, and the sword check each season tests every plot (invention).

> "Dionysius ordered a bright sword to be let down from the ceiling, suspended by a single horse-hair" (Cicero, Tusculan Disputations 5.61; `docs/research/saved-texts/cicero-tusculan-disputations-5-57-63.yonge.txt`, PR #138 branch)

*Note.* Cicero puts the story at the court of Dionysius the elder. A modern guide page saved in the Phoenician-Punic World (Livius, Syracuse page 3) ties it to Dionysius II instead. The game follows Cicero.

### 2. Syracuse

*history* · seen on: The title page · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The great Greek city on Sicily's east coast. Diodorus calls it the largest city in the Greek world when Dionysius took it over.

**In the game.** Your city. You lose if a plot, a rival or Carthage takes it from you.

> "had become tyrant of the largest city in the Greek world" (Diodorus 13.96.4; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 3. Sicily

*history* · seen on: The start screen (the island game's name) · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 399 BC at the median

**What it was.** The big island south of Italy, shared in these years between Greek cities, native peoples and Carthage.

**In the game.** The island game's map: eight cities, the armies, and what Carthage wants.

> "To the Carthaginians shall belong, together with their original colonists, the Elymi and Sicani" (Diodorus 13.114.1; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 4. Tyrant

*history* · seen on: The start screen (a preset's aim: the three pillars of a tyranny) · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Summer 399 BC at the median

**What it was.** A Greek name for a man who ruled a city alone, outside its laws. Diodorus calls Dionysius tyrant from the start, while he was still living in the naval station.

**In the game.** Your ruler is called general at the start. The game calls you tyrant once you hold the citadel, the generalship and the treasury at once (invention).

> "he took up his quarters in the naval station, having openly proclaimed himself tyrant" (Diodorus 13.96.2; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

**Differs.** Sources: Dionysius was tyrant from his first year, before the citadel existed, ruling through the guard and the generalship. Game: Tyranny is a state you reach by holding three offices at once (the citadel, the generalship and the treasury).

### 5. General with supreme power

*history* · seen on: The start screen's opening line

**What it was.** The emergency office the Syracusan assembly gave Dionysius in 406/405 BC: one general above the rest, with full command in the war.

**In the game.** Who you are at the start: Dionysius, holding the generalship and the treasury.

> "Dionysius was appointed general with supreme power" (Diodorus 13.95.1; `sources/diodorus/english/book13-1-42-91-96.loeb.txt`, phoenician-punic-world)

### 6. Scribe

*history* · seen on: The start screen's opening line

**What it was.** A clerk. Diodorus stresses that Dionysius rose from scribe and private citizen to tyrant.

**In the game.** The opening line of the start screen and of How to play.

> "Dionysius, from a scribe and ordinary private citizen, had become tyrant" (Diodorus 13.96.4; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 7. Season

*invention* · seen on: The start screen and every season heading · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Three months of the year. Diodorus counts by years and campaigns, not by seasons.

**In the game.** The game's turn: three months, forty seasons from autumn 405 to summer 395 BC. Each season runs world, people, factions, you, power, the sword, the chronicle (invention).

### 8. The rich families

*history* · seen on: The start screen's opening line · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Syracuse's wealthy citizens, who opposed Dionysius. Aristotle says he won trust by attacking Daphnaeus and the rich.

**In the game.** One of the four factions. Their cavalry sacked your house and fled to Aetna before the game begins.

> "Dionysius established a claim to become tyrant when he accused Daphnaeus and the rich" (Aristotle, Politics 5.1305a; `sources/sicily-tyrants/aristotle-politics-5.rackham.txt`, phoenician-punic-world)

### 9. The cavalry

*history* · seen on: The start screen's opening line · citadel game: in 40 of 40 games, first in Winter 405/404 BC at the median; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**What it was.** Syracuse's horsemen, men rich enough to keep a horse. In 405 they rode home from Gela ahead of Dionysius and plundered his house.

**In the game.** The rich families' riders, now exiles at Aetna. Their agenda The cavalry come home is a step-by-step scheme (invention).

> "the Syracusan cavalry at first kept watch in the hope that they might be able to slay the tyrant along the road" (Diodorus 13.112.3; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 10. Aetna

*history* · seen on: The start screen's opening line · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** A strong fort near the volcano, north of Syracuse. The cavalry who fled Dionysius held it, and he later moved the Campanians there.

**In the game.** The fortress at Aetna, where the exiles hold out. Their leader is one of your first enemies; you can march on it or offer terms.

> "The main body of the cavalry which was left fled from the city and occupied Aetnê, as it is now called" (Diodorus 13.113.3; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 11. Carthage

*history* · seen on: The start screen's opening line · citadel game: in 40 of 40 games, first in Summer 404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The great Phoenician city in North Africa (modern Tunisia), Syracuse's rival for Sicily. Dionysius thought it the most powerful people of Europe.

**In the game.** The other great power on the map. It acts by its own council's goals, and it lands an army when its clock reaches 10 (invention).

> "he was entering a struggle with the most powerful people of Europe" (Diodorus 14.41.2; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 12. Plague

*history* · seen on: The start screen's opening line · citadel game: in 0 of 40 games; island game: in 13 of 40 games, first in Summer 397 BC at the median

**What it was.** A deadly epidemic. It struck Carthage's army in Sicily in 405 BC and spread to Libya, which is why Carthage made peace.

**In the game.** Carthage is plague-struck at the start. Plague can break out in a siege camp or in Carthage (invention timing).

> "having lost more than half their soldiers from the plague" (Diodorus 13.114.2; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 13. The peace with Carthage

*history* · seen on: The start screen's opening line · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The treaty of 405 BC. Carthage kept its west; five Greek towns paid it tribute; Leontini, Messana and the Sicels were left free; Syracuse was left to Dionysius.

**In the game.** The starting situation. Taking Leontini breaks the treaty and angers Carthage (invention rule).

> "the Syracusans shall be subject to Dionysius" (Diodorus 13.114.1; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 14. The naval dockyards

*history* · seen on: The start screen's opening line · citadel game: in 32 of 40 games, first in Winter 405/404 BC at the median; island game: in 14 of 40 games, first in Summer 397 BC at the median

**What it was.** The harbour yards where warships were kept. Dionysius first lived in the naval station; the rebel cavalry got in because the dockyard guards knew nothing.

**In the game.** Where you sleep at the start, before the citadel. Plots whisper about which nights you spend there.

> "finding the guards of the dockyards knew nothing of the events at Gela, they entered these without hindrance" (Diodorus 13.112.4; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 15. The citadel (also: acropolis, fortress)

*history* · seen on: The start screen's opening line · citadel game: in 12 of 40 games, first in Winter 403/402 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The fortified stronghold Dionysius built on the Island after the peace, walled off from the city, with the dockyards inside.

**In the game.** One of the six offices. You must build it; once built and held it adds 2 to your defense against plots (invention).

> "He also constructed on the Island at great expense a fortified acropolis as a place of refuge" (Diodorus 14.7.3; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 16. The Island (also: Ortygia)

*history* · seen on: The start screen's opening line · citadel game: in 37 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The island at the heart of Syracuse (modern Ortygia), the strongest part of the city. Diodorus simply calls it the Island; the game never uses the name Ortygia.

**In the game.** Where the citadel stands. Houses there go to your friends and the guard.

> "perceiving that the Island was the strongest section of the city and could be easily defended" (Diodorus 14.7.2; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

## 2. First season: the ledger, the offices and the factions

### 17. Silver

*history* · seen on: The ledger and its tooltip · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Money, weighed out or struck as coin. Rebels found Dionysius' house filled with silver and gold.

**In the game.** Your purse, counted in talents. Feasts, bribes, mercenaries, envoys and building cost it; the guard's pay comes out each season (invention numbers).

> "plundered the house of Dionysius which was filled with silver and gold" (Diodorus 13.112.4; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 18. Talent

*history* · seen on: The ledger's silver tooltip · citadel game: in 0 of 40 games; island game: in 21 of 40 games, first in Winter 397/396 BC at the median

**What it was.** A large weight of silver, the unit for big sums. When Carthage's general bought his escape in 396 he paid Dionysius three hundred talents.

**In the game.** The unit of your silver. You start with 6 (invention).

> "Himilcon during the night conveyed the three hundred talents to the acropolis" (Diodorus 14.75.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

**Differs.** Sources: A talent was a big sum. Bribes and treaty payments run to hundreds or a thousand talents. Game: Your whole purse is a handful of talents (you start with 6), so one game talent stands for much less.

### 19. Grain

*history* · seen on: The ledger and its tooltip · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The city's food. Dionysius stored harvests in forts and bought grain from Sardinia and Libya in the war.

**In the game.** Months of grain in the stores. It falls 2 each season; harvest adds 6. Under 3 the hungry may riot (invention).

> "He also dispatched merchant ships to Sardinia and Libya to secure grain and every kind of food" (Diodorus 14.63.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 20. Harvest

*history* · seen on: The ledger's grain tooltip · citadel game: in 0 of 40 games; island game: in 21 of 40 games, first in Spring 397 BC at the median

**What it was.** Bringing in the crops. Dionysius once sent the Syracusans out to harvest and took their weapons from their homes while they were gone.

**In the game.** The summer harvest adds 6 months of grain. Disarm the citizens is an action, and a measure takes their arms at harvest (invention).

> "sending the Syracusans out to harvest their crops, entered their homes and carried off the arms of them all" (Diodorus 14.10.4; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 21. Carthage's anger and the Carthage clock (also: the Carthage clock)

*invention* · seen on: The ledger and its tooltip · citadel game: in 19 of 40 games, first in Spring 403 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** Two counts from 0 to 10. In the citadel game the clock rises each summer and for riots or attacks on Carthage's towns; at 10 an army lands. In the island game Carthage's anger at Syracuse is what its council reads when it chooses war.

### 22. Land

*history* · seen on: The ledger and its tooltip · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Farmland. After the peace Dionysius gave the best of Syracuse's land to his friends and officers and shared the rest out in equal lots.

**In the game.** Portions of land you hand out to a faction or to the guard (invention numbers).

> "divided the rest of it in equal portions both to aliens and to citizens" (Diodorus 14.7.4; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 23. The guard (also: the mercenary guard)

*history* · seen on: The ledger and its tooltip · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The bodyguard of armed men Dionysius won at the start of his rule, the step that made his tyranny possible.

**In the game.** The mercenary guard: a faction and your shield. Paid and not too angry, its strength adds to your defense; unpaid, it can sell itself to a plot (invention).

> "he could ask for a guard for his person, for if this were granted him he would easily establish himself in the tyranny" (Diodorus 13.95.3; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 24. Mercenaries (also: hired men, companies of hired men)

*history* · seen on: The War actions · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Soldiers who fought for pay. Dionysius' first act as sole general was to double their pay.

**In the game.** Hire mercenaries is an action; hired men and companies join your guard or army. Carthage hires them too (invention costs).

> "he proposed a decree that the pay of the mercenaries be doubled" (Diodorus 13.95.1; `sources/diodorus/english/book13-1-42-91-96.loeb.txt`, phoenician-punic-world)

### 25. The offices (also: seats of power, power objects)

*invention* · seen on: The six offices panel (The seats of power) · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 39 of 40 games, first in Autumn 399 BC at the median

**In the game.** The six seats of power: the citadel, the treasury, the mint, the fleet, the generalship and the assembly, plus the captain of the guard with some rules. Each is held by one person, and who holds them decides the government.

### 26. The treasury

*history* · seen on: The six offices panel · citadel game: in 30 of 40 games, first in Autumn 404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The ruler's store of money. When Dionysius campaigned abroad he left a trusted man in charge of the fortress and the treasury.

**In the game.** An office one person holds. Whoever holds it decides who is paid; you start holding it (invention).

> "he left Andron in charge of the fortress and the treasury" (Polyaenus, Stratagems 5.2.4; `sources/sicily-tyrants/polyaenus-book5.shepherd.txt`, phoenician-punic-world)

**Differs.** Sources: The treasury is the tyrant's own store, kept for him by men he trusts. Game: The treasury is a seat that another man can hold and use against you.

### 27. The mint

*history* · seen on: The six offices panel · citadel game: in 38 of 40 games, first in Autumn 404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Where coins were struck. Dionysius once struck coins of tin when short of silver and made the assembly vote to count them as silver.

**In the game.** An office. Whoever holds it can Strike coin; at the start Hipparinus holds it (invention).

> "being in straits for silver he minted a coinage of tin" (Pseudo-Aristotle, Oeconomica 2.2.20; `sources/sicily-tyrants/pseudo-aristotle-oeconomica-2-2.armstrong.txt`, phoenician-punic-world)

**Differs.** Sources: Coining is something the tyrant himself orders. Game: The mint is a seat held by another man, Hipparinus at the start.

### 28. The fleet

*history* · seen on: The six offices panel · citadel game: in 26 of 40 games, first in Summer 404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Syracuse's warships. Before the war of 397 Dionysius built more than two hundred new ships and refitted the rest.

**In the game.** An office. Its holder brings grain each winter if friendly; needed for raids by sea. In the island game it is also a counted navy (invention).

> "he began at one and the same time to build more than two hundred ships and to refit the one hundred and ten he already had" (Diodorus 14.42.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 29. The generalship

*history* · seen on: The six offices panel · citadel game: in 40 of 40 games, first in Winter 405/404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Syracuse elected a board of generals. In 406 the assembly sacked some and chose others, Dionysius among them; later he was made sole general.

**In the game.** An office one person holds. It commands the army; you need it to march or raid by land (invention).

> "immediately dismissed some of them from office and chose other generals, among whom was also Dionysius" (Diodorus 13.92.1; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

**Differs.** Sources: Several generals at once, chosen by the assembly. Game: One seat, held by one man, fought over each spring.

### 30. The assembly

*history* · seen on: The six offices panel · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The meeting of the citizens, where speeches were made and votes taken. Dionysius started his rise by stirring up the assembly against the generals.

**In the game.** An office one person holds: the leadership of the assembly. It passes laws and levies and gives +1 on your votes; the assembly also votes on seats each spring (invention).

> "even though an assembly of the people was held in Syracuse and great fears hung over them, not a man would venture to offer any counsel respecting the war" (Diodorus 13.91.3; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

**Differs.** Sources: The assembly is the gathered citizens, not a post. Game: Leading the assembly is a seat that one man holds and passes on.

### 31. The captain of the guard (also: captaincy of the guard)

*history* · seen on: The six offices panel (contested-board rules) · citadel game: in 30 of 40 games, first in Summer 404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The officer over the mercenaries. Soon after the peace the soldiers killed their commander, Doricus, and called the citizens to rise.

**In the game.** A seat. With the contested-board rules you appoint the captain of the guard yourself (invention).

> "The soldiers, in anger at this, slew the commander, whose name was Doricus" (Diodorus 14.7.7; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 32. The common citizens

*history* · seen on: The factions panel · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Syracuse's ordinary free people. Dionysius gave them the city's houses, except those on the Island.

**In the game.** One of the four factions, with power, a mood and an agenda: The people's assembly (invention).

> "He also distributed the dwellings among the common people, except those on the island" (Diodorus 14.7.5; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 33. The ruler's family

*history* · seen on: The factions panel · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Dionysius tied himself to great houses by marriage: he married Hermocrates' daughter and gave his sister to Polyxenus.

**In the game.** One of the four factions. Its agenda is to name an heir (invention).

> "This he did out of a desire to draw a distinguished house into relation ship with him in order to make firm the tyranny" (Diodorus 13.96.3; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 34. Faction power (also: Marginal, Active, Dominant)

*invention* · seen on: The factions panel and its tooltip · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** A faction's strength, 0 to 10: Marginal (0 to 2), Active (3 to 7), Dominant (8 to 10). A Dominant faction behind a plot makes it far stronger.

### 35. Mood (also: Rebellious, Angry, Uneasy, Content, Loyal)

*invention* · seen on: The factions panel and its tooltip · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** How a faction feels about you, from Rebellious through Angry, Uneasy, Content to Loyal. At Angry or worse it may back a plot.

### 36. Agenda

*invention* · seen on: The factions panel (What they want, and how to slow them) · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** A faction's scheme over several seasons, such as The cavalry come home. It moves a step each season whether you act or not.

### 37. Defense

*invention* · seen on: The ledger tooltip and How to play · citadel game: in 23 of 40 games, first in Spring 403 BC at the median; island game: in 18 of 40 games, first in Autumn 397 BC at the median

**In the game.** What a striking plot must beat: a base of 4, plus the guard if it defends you, plus the citadel, plus watches on plotters.

### 38. Influence

*invention* · seen on: The ledger tooltip and How to play · citadel game: in 22 of 40 games, first in Winter 403/402 BC at the median; island game: in 30 of 40 games, first in Spring 397 BC at the median

**In the game.** Your political weight: one for each office you hold, plus half the power of your strongest backing faction. Anyone who comes within 3 may become a rival.

### 39. Actions

*invention* · seen on: Your actions, every season

**In the game.** You take three each season from a fixed menu in six groups: Court, City, War, Spies, Embassy and Scheming. Most roll one die plus modifiers; 4 or more succeeds.

## 3. First season: dangers, petitions and the season's log

### 40. Plot

*history* · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** A secret plan to kill or overthrow a ruler. Dionysius himself faked a plot against his life to get a bodyguard.

**In the game.** Plots form from grudges and anger, grow in strength, and warn you three times before they can strike (invention).

> "he pretended that he was the object of a plot and had his personal servants raise a tumult and uproar" (Diodorus 13.95.4; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 41. Whispers

*invention* · seen on: The Dangers column · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** A plot's first warning: something is off, but you do not know who. Whispers come only when a plot does something new.

### 42. Petition

*invention* · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** A request from a person, such as Theodorus asking for the generalship. Granting uses an action; refusing in public costs goodwill, and a second refusal makes an enemy.

### 43. Opinion

*invention* · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** What one person thinks of you, from -3 (hates you) to +3 (devoted). Gifts, offices and favours raise it; refusals and arrests lower it.

### 44. Political rival (also: Contender, Pretender)

*invention* · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** Someone who wants your place, not your life. Rivals rise from Contender to Pretender, and a Pretender can depose you without a blow.

### 45. Exile

*history* · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Driving a man out of the city. After crushing the revolt of 404 Dionysius asked the exiles at Aetna to come home on his word.

**In the game.** An action against a person, and your own fate if you lose Syracuse with the exile switch: you fight to come back (invention).

> "dispatched ambassadors to Aetnê, asking the exiles to accept terms and return to their native land" (Diodorus 14.9.6; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 46. The market-place (also: agora)

*history* · citadel game: in 14 of 40 games, first in Winter 405/404 BC at the median; island game: in 27 of 40 games, first in Autumn 400 BC at the median

**What it was.** The open square at the centre of a Greek city. The cavalry who fought Dionysius in 405 were cornered there and shot down.

**In the game.** Named in the exiles' grudge, and where crowds gather in events.

> "They were gathered in the market-place, and there they were surrounded by the mercenaries and shot down to a man" (Diodorus 13.113.2; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 47. Feasts and dinners (also: feast)

*history* · citadel game: in 37 of 40 games, first in Winter 405/404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Dionysius gave public dinners after his double wedding and turned to milder rule.

**In the game.** Host a feast is an action; with the dinners switch you seat guests and watch friendships and quarrels (invention).

> "he gave a series of public dinners for the soldiers and the larger part of the citizens" (Diodorus 14.45.1; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 48. Achradina

*history* · citadel game: in 36 of 40 games, first in Autumn 405 BC at the median; island game: in 37 of 40 games, first in Winter 400/399 BC at the median

**What it was.** The big district of Syracuse on the mainland next to the Island. In 405 Dionysius burned its gate and forced his way in.

**In the game.** Its burned gate is the exiles' oldest grudge; fires and whispers happen there.

> "arrived at the gates of Achradinê about the middle of the night" (Diodorus 13.113.1; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 49. Grudge

*invention* · citadel game: in 40 of 40 games, first in Winter 405/404 BC at the median; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**In the game.** A remembered wrong, with its date, such as the gate of Achradina burned in 405. Grudges feed plots and can be let go.

### 50. Enemy ranks (also: Malcontent, Schemer, Faction leader, Nemesis)

*invention* · citadel game: in 39 of 40 games, first in Spring 404 BC at the median; island game: in 40 of 40 games, first in Summer 399 BC at the median

**In the game.** An enemy is made by a wound and rises Malcontent, Schemer, Faction leader, Nemesis. A Nemesis adds 3 to a plot and works openly for your fall.

### 51. The chronicle

*invention* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Summer 399 BC at the median

**What it was.** A year-by-year history. Philistus, who paid Dionysius' fine in the assembly, later wrote one.

**In the game.** The game's history of your campaign, written from the season's log of what was seen (invention).

> "Philistus, who later composed his History" (Diodorus 13.91.4; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 52. Rumors

*invention* · seen on: The Dangers column · citadel game: in 40 of 40 games, first in Winter 405/404 BC at the median; island game: in 39 of 40 games, first in Autumn 399 BC at the median

**In the game.** A plot's second warning: you learn which faction is behind it.

### 53. Omens and seers (also: seers, liver)

*history* · citadel game: in 25 of 40 games, first in Winter 404/403 BC at the median; island game: in 30 of 40 games, first in Autumn 399 BC at the median

**What it was.** Signs read by seers, often from the liver of a sacrificed animal. Diodorus tells of soothsayers in Carthage's camp at Acragas warning before a plague.

**In the game.** An event: the liver of the victim is misshapen, and you choose how to read it (invention).

> "certain soothsayers, presaging what might happen, forbade it, and at once a plague broke out in the army" (Diodorus 13.86.2; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 54. Named

*invention* · seen on: The Dangers column · citadel game: in 36 of 40 games, first in Autumn 404 BC at the median; island game: in 35 of 40 games, first in Spring 397 BC at the median

**In the game.** A plot's third warning: you learn a name. A plot can strike only after a season at Named.

### 55. Matters (also: Matters before you)

*invention* · seen on: Matters before you, every season

**In the game.** Events that need your answer before you act, often with a choice. Some come from the sources and are marked so.

## 4. First years of play (both games)

### 56. Sparta (also: Spartans, Lacedaemonians)

*history* · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The leading Greek power after 404. It sent Aristus, who claimed he would free Syracuse but strengthened the tyranny.

**In the game.** A friend abroad. Sparta can send silver, ships and men while it likes you (invention odds).

> "they dispatched Aristus, one of their distinguished men, to Syracuse, ostensibly pretending that they would overthrow the government" (Diodorus 14.10.2; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 57. Watch

*invention* · citadel game: in 39 of 40 games, first in Spring 404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** Watch a person is an action: it shows whether he is in a plot, and a watch on a plotter adds to your defense.

### 58. Envoy (also: embassy, ambassador, herald)

*history* · citadel game: in 33 of 40 games, first in Summer 404 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** An ambassador sent to speak for a city. Dionysius sent envoys to Aetna, to Italy, to Sparta and to Corinth.

**In the game.** Envoy to Carthage and Send an envoy abroad are actions; some depend on the envoy's gifts (invention).

> "sent his brother-in-law Polyxenus as ambassador both to the Greeks in Italy and to the Lacedaemonians" (Diodorus 14.62.1; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 59. Laws and levies (also: levy)

*history* · citadel game: in 37 of 40 games, first in Winter 405/404 BC at the median; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**What it was.** Votes in the assembly on money. Dionysius once called an assembly to ask each citizen for two staters, then returned them to win trust.

**In the game.** Propose a law or levy: a tax on the people, harbour dues, a levy on the rich, public grain (invention).

> "In this way he won the confidence of the citizens" (Pseudo-Aristotle, Oeconomica 2.2.20; `sources/sicily-tyrants/pseudo-aristotle-oeconomica-2-2.armstrong.txt`, phoenician-punic-world)

### 60. Depose

*history* · citadel game: in 1 of 40 games, first in Summer 403 BC at the median; island game: in 24 of 40 games, first in Spring 399 BC at the median

**What it was.** To remove a ruler. In 396 Syracusans who had been given arms for the war talked of deposing Dionysius.

**In the game.** A Pretender can depose you and end the game without a blow (invention).

> "even though they had an opportunity to depose him" (Diodorus 14.64.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 61. Informer

*history* · citadel game: in 25 of 40 games, first in Winter 404/403 BC at the median; island game: in 37 of 40 games, first in Summer 398 BC at the median

**What it was.** A paid spy. Aristotle says tyrants kept spies, like the women informers of Syracuse, so men would guard their tongues.

**In the game.** Turn an informer is an action: you learn a plot's size (invention).

> "to have spies like the women called provocatrices at Syracuse" (Aristotle, Politics 5.1313b; `sources/sicily-tyrants/aristotle-politics-5.rackham.txt`, phoenician-punic-world)

### 62. Corinth

*history* · citadel game: in 24 of 40 games, first in Spring 404 BC at the median; island game: in 25 of 40 games, first in Spring 397 BC at the median

**What it was.** A Greek city on the Isthmus. Dionysius asked the Corinthians for help in 396; Corinthian ships were in the harbour when Himilcon fled.

**In the game.** A friend abroad that can send ships (invention odds).

> "as well as the Corinthians, begging them to come to his aid" (Diodorus 14.62.1; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 63. Imprison

*invention* · seen on: A Court action (the test bot never uses it) · citadel game: in 0 of 40 games; island game: in 0 of 40 games

**In the game.** A Court action: a named plotter who is held is removed from any plot, and his faction's mood drops. If it fails he flees and becomes a rival.

## 5. The island game: the map and its first season

### 64. The exiles at Aetna

*history* · citadel game: in 40 of 40 games, first in Autumn 405 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The Syracusans, chiefly the cavalry, who held Aetna against Dionysius and would not trust his terms.

**In the game.** Their leader plots against you; you can offer terms, and the cavalry agenda tries to bring them home.

> "These men accordingly, who would by no means put any trust in the tyrant, remained in Aetnê, watching for an opportunity against him" (Diodorus 14.9.8; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 65. Epipolae

*history* · citadel game: in 5 of 40 games, first in Winter 402/401 BC at the median; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The plateau above Syracuse. Dionysius walled its edge in twenty days, at the Wall with the Six Gates.

**In the game.** The Epipolae wall is a great work; the heights are a battle ground (invention).

> "he decided that he must fortify Epipolae at the point where there stands now the Wall with the Six Gates" (Diodorus 14.18.3; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 66. Leontini

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** A Greek city north-west of Syracuse, left free by the peace of 405. It had been a Syracusan outpost full of exiles; in 396 Dionysius gave it to his mercenaries.

**In the game.** One of the eight cities. Free under the treaty: taking it breaks the peace (invention rule).

> "This city was at that time an outpost of the Syracusans, being full of exiles and foreigners" (Diodorus 13.95.3; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 67. Catana

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** A Chalcidian Greek city north of Syracuse. Its general betrayed it to Dionysius; he sold its people and gave the city to the Campanians.

**In the game.** One of the eight cities; its houses lean to you, Carthage or themselves.

> "for Arcesilaüs, the general of the Catanians, had offered to betray the city to him" (Diodorus 14.15.1; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 68. Messana (also: Messene, Messenê)

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** The Greek city on the strait to Italy, with a fine harbour. Himilcon took it in 396 to block help from Italy and Greece.

**In the game.** One of the eight cities, free at the start; it can go over to you or to Carthage.

> "by getting possession of the straits he would be able to bar any aid from the Italian Greeks" (Diodorus 14.56.1; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 69. Acragas

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** A rich Greek city on the south coast (modern Agrigento), sacked by Carthage in 406 and a tribute town after 405.

**In the game.** One of the eight cities, a tribute town at the start.

> "the inhabitants of Selinus, Acragas, and Himera" (Diodorus 13.114.1; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 70. The Elders

*history* · seen on: The island tab (The council) · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Carthage's council of Elders. Aristotle compares it to Sparta's; with the kings it decided what went before the people.

**In the game.** A voting bloc in Carthage, the great merchant houses, with a mood toward you; they fear for trade (invention).

> "the kings and the council of Elders correspond to the kings and Elders at Sparta" (Aristotle, Politics 2.11, 1272b; `sources/governance/aristotle-politics-2.11.txt`, phoenician-punic-world)

**Differs.** Sources: A council of state with a fixed part in Carthage's government. Game: A faction with a mood and wants, voting on war and peace.

### 71. Warships (also: trireme)

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Oared fighting ships, mostly triremes in these years. Carthage's general fled in 396 on forty triremes with only the citizens of Carthage.

**In the game.** Carthage's yards build warships and transports; your fleet counts ships by squadrons (invention).

> "manned forty triremes during the night with the citizens of Carthage and began his flight" (Diodorus 14.75.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 72. Transports (also: merchantmen, convoys)

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** Cargo ships that carried an army's food and siege engines. Dionysius took hundreds of merchantmen to Motya.

**In the game.** Ships that carry grain to an army; convoys can be caught at sea with the convoys switch (invention).

> "he was accompanied by not less than five hundred merchantmen loaded with great numbers of engines of war" (Diodorus 14.47.7; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 73. Locri

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**What it was.** A Greek city in southern Italy. It agreed to the marriage of Doris, daughter of Xenetus, to Dionysius.

**In the game.** A friend abroad; an event offers a marriage there (invention odds).

> "Dionysius sued for the hand of Doris, the daughter of Xenetus, who at that time was their most esteemed citizen" (Diodorus 14.44.6; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 74. Naxos

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**What it was.** A Greek city beyond Catana. Its commander sold it to Dionysius, who razed it and gave its land to the Sicels.

**In the game.** A place you can raid or march on in the citadel game; in the island game the Sicels claim its old land.

> "Procles, the commander of the Naxians, on being won over by great promises, delivered over his native city to Dionysius" (Diodorus 14.15.2; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 75. Gela

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**What it was.** A Greek city on the south coast, unwalled and paying tribute to Carthage after 405. It sent its levy to Dionysius in 397.

**In the game.** One of the eight cities, a tribute town at the start.

> "He received first the levy from Camarina, then those of Gela and Acragas" (Diodorus 14.47.6; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 76. Panormus

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**What it was.** A Carthaginian city on the north coast (modern Palermo). Himilcon landed his army there in 396.

**In the game.** One of the eight cities, Carthage's at the start.

> "After Himilcon had put in at Panormus and disembarked his army" (Diodorus 14.55.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 77. Rhegium

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**What it was.** A Greek city on the Italian side of the strait. Its assembly refused Dionysius a bride.

**In the game.** A city abroad: hired men wait there for work, and it can turn friend or foe (invention odds).

> "the Rhegians voted not to accept the marriage connection" (Diodorus 14.44.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 78. Herbita and Halaesa (also: Halaesa, Archonides)

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Winter 400/399 BC at the median

**What it was.** Herbita was a town in the interior. Its leader Archonides made peace with Dionysius and founded a new city, Halaesa.

**In the game.** An event: Archonides founds Halaesa with mercenaries and refugees.

> "Archonides, the leader of Herbitê, after the citizen-body of the Herbitaeans had concluded peace with Dionysius, determined to found a city" (Diodorus 14.16.1; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 79. Motya

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Spring 399 BC at the median

**What it was.** A Carthaginian island town off Sicily's west coast, Carthage's chief base. Dionysius besieged and stormed it in 397.

**In the game.** One of the eight cities: Carthage's, and a Punic town whose fall drives Carthage to war (invention rule).

> "the city of Motyê , a Carthaginian colony, which they used as their chief base of operations against Sicily" (Diodorus 14.47.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 80. Carthage's tribute towns (also: tribute, Selinus, Himera, Camarina)

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Summer 399 BC at the median

**What it was.** Under the peace of 405, Selinus, Acragas, Himera, Gela and Camarina kept their people but had no walls and paid tribute to Carthage.

**In the game.** Towns you can raid; their tribute reaching Carthage is reported each season (invention).

> "may dwell in their cities, which shall be unfortified, but shall pay tribute to the Carthaginians" (Diodorus 13.114.1; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 81. Carthage's council (also: senate)

*history* · seen on: The island tab (The council) · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Summer 399 BC at the median

**What it was.** Carthage's governing council (Diodorus also says senate). Dionysius' declaration of war was read in the council and then before the people.

**In the game.** Carthage's blocs vote on its goal: Rebuild, Guard the tribute, War on the tyrant, Peace at a price, Quiet Libya (invention).

> "When it had been read in the council and subsequently before the people" (Diodorus 14.47.2; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 82. Carthage's goals

*invention* · seen on: The island tab (Its goal) · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Summer 399 BC at the median

**In the game.** What Carthage's council aims at now: Rebuild, Guard the tribute, War on the tyrant, Peace at a price, or Quiet Libya. Its acts follow the goal.

### 83. The people of Carthage

*history* · seen on: The island tab (The council) · citadel game: in 0 of 40 games; island game: in 38 of 40 games, first in Autumn 398 BC at the median

**What it was.** Carthage's citizen assembly. When the kings and Elders disagreed, the people decided, and anyone could speak against a proposal.

**In the game.** A voting bloc that wants to rebuild after the plague (invention).

> "the people have the sovereign decision, and anybody who wishes may speak against the proposals introduced" (Aristotle, Politics 2.11, 1273a; `sources/governance/aristotle-politics-2.11.txt`, phoenician-punic-world)

### 84. The Hundred

*history* · seen on: The island tab (The council) · citadel game: in 0 of 40 games; island game: in 27 of 40 games, first in Winter 398/397 BC at the median

**What it was.** A Carthaginian magistracy, the Hundred and Four, which Aristotle compares to Sparta's ephors; boards of five elected it. No text of the game's years names it.

**In the game.** A voting bloc that guards Carthage's hold on Sicily and its tribute (invention).

> "the election by these boards of the supreme magistracy of the Hundred" (Aristotle, Politics 2.11, 1273a; `sources/governance/aristotle-politics-2.11.txt`, phoenician-punic-world)

**Differs.** Sources: A board of magistrates or judges, attested only later (Aristotle's time). Game: A political bloc in Carthage's council, eager to keep the tribute.

## 6. The island game: its first years

### 85. The army (also: muster, levy)

*history* · citadel game: in 0 of 40 games; island game: in 39 of 40 games, first in Autumn 400 BC at the median

**What it was.** The citizen levy plus hired men. Before the war of 397 Dionysius enrolled fit Syracusans in companies and summoned men from his subject cities.

**In the game.** Muster the army, send it, storm a wall, disband it: actions in the island game (invention).

> "From the Syracusans he enrolled those who were fit for military service in companies" (Diodorus 14.44.2; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 86. A town's leading houses (also: Court a house)

*invention* · seen on: The island tab (Its leading houses) · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 400 BC at the median

**In the game.** Each town's three leading houses lean to you, to Carthage or to the town alone. Court a house is an action (invention).

### 87. Admiral

*history* · citadel game: in 1 of 40 games, first in Summer 402 BC at the median; island game: in 35 of 40 games, first in Winter 400/399 BC at the median

**What it was.** The commander of a fleet. Leptines served as Dionysius' admiral; Sparta sent Pharacidas as admiral of the allied ships.

**In the game.** The fleet's holder acts as admiral; Leptines wants to take the best ships ahead (invention event).

> "he left Leptines his admiral in command of the works" (Diodorus 14.48.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 88. The Great Harbour

*history* · citadel game: in 7 of 40 games, first in Spring 403 BC at the median; island game: in 37 of 40 games, first in Spring 399 BC at the median

**What it was.** Syracuse's big bay south of the Island, where the fleets fought and Carthage camped in 396.

**In the game.** A place in events; the marsh by the harbour is a battle ground.

> "he also constructed about the Great Harbour, as it is now called" (Diodorus 14.42.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 89. Ship-sheds

*history* · citadel game: in 0 of 40 games; island game: in 30 of 40 games, first in Summer 399 BC at the median

**What it was.** Covered slipways where warships were hauled up and kept dry. Dionysius built 160 new ones round the Great Harbour.

**In the game.** A new squadron is launched from the ship-sheds when you build one (invention).

> "he also constructed about the Great Harbour, as it is now called, one hundred and sixty costly ship-sheds" (Diodorus 14.42.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 90. Squadron (also: Pharacidas and his squadrons)

*history* · citadel game: in 0 of 40 games; island game: in 39 of 40 games, first in Summer 399 BC at the median

**What it was.** A group of warships under one commander. Pharacidas brought thirty warships from Sparta's allies in 396.

**In the game.** The unit your fleet is counted in (the fleet has 5 now). Build a squadron is an action (invention).

> "bringing thirty warships from his allies, with Pharacidas the Lacedaemonian as admiral" (Diodorus 14.63.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

**Differs.** Sources: Fleets are counted ship by ship, often in the hundreds. Game: Fleets are counted in squadrons, a handful at a time.

### 91. Libya

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 399 BC at the median

**What it was.** The Greek name for North Africa, home of Carthage and its farming subjects. Plague swept it after 405.

**In the game.** Carthage's home ground; with the Libya crossing rules you can carry the war there (see Megalepolis).

> "the pestilence continued to rage no less in Libya also" (Diodorus 13.114.2; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 92. The Libyans (also: the Libyan subjects, the Libyan levy)

*history* · citadel game: in 0 of 40 games; island game: in 40 of 40 games, first in Autumn 399 BC at the median

**What it was.** Carthage's African subjects, who filled its levies. The plague of 396 hit them first.

**In the game.** The Libyan subjects: a bloc with no vote. Each levy sours them; if they rebel, Carthage must turn home (invention).

> "they gathered armaments from all Libya as well as from Iberia" (Diodorus 14.54.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 93. Punic (also: Phoenician)

*history* · citadel game: in 0 of 40 games; island game: in 39 of 40 games, first in Autumn 399 BC at the median

**What it was.** Punic means Carthaginian (the Romans' word). Greek writers said Phoenicians; Theodorus called the war of 396 the Phoenician war.

**In the game.** Punic towns are Carthage's own towns in Sicily; Punic names are given to its people (invention picks).

> "to put an end not only to the Phoenician war but to the tyrant within our walls" (Diodorus 14.65.3; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 94. The Sicels (also: Siceli)

*history* · citadel game: in 0 of 40 games; island game: in 37 of 40 games, first in Summer 398 BC at the median

**What it was.** The native people of eastern and inland Sicily, older than the Greeks there. They hated Dionysius and went over to Carthage in 396.

**In the game.** A people with their own towns and wants; they claim the hill of Taurus (invention odds).

> "The Siceli, who had hated Dionysius from of old and now had an opportunity to revolt, went over in a body" (Diodorus 14.58.1; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 95. Carthage's general (king by law)

*history* · citadel game: in 0 of 40 games; island game: in 28 of 40 games, first in Autumn 398 BC at the median

**What it was.** In 396 Carthage made its general Himilcon king, according to law, for the war. That is Diodorus' Greek; the Loeb English says he was lawfully given sovereign power.

**In the game.** Name a general is one of Carthage's acts; its chronicle says the council made him king by law, with sole command (invention wording).

> "Ἰμίλκωνα βασιλέα κατὰ νόμον καταστήσαντες" (Diodorus 14.54.5 (Greek); `sources/diodorus/sicilian-wars.greek.txt`, phoenician-punic-world)

*Note.* The game follows Diodorus' Greek word for word. Aristotle, writing later, keeps Carthage's kings and its generals apart, and scholars disagree about who Diodorus' 'king' was (docs/research/carthage-government.md).

### 96. The arms workshops (also: catapult)

*history* · citadel game: in 0 of 40 games; island game: in 21 of 40 games, first in Autumn 398 BC at the median

**What it was.** The workshops Dionysius filled with skilled men before the war of 397. Diodorus says the catapult was invented there.

**In the game.** A great work you can begin; it readies the war (invention).

> "In fact the catapult was invented at this time in Syracuse" (Diodorus 14.42.1; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 97. Taurus (also: Tauromenium)

*history* · citadel game: in 0 of 40 games; island game: in 24 of 40 games, first in Winter 398/397 BC at the median

**What it was.** A steep hill near old Naxos. The Sicels held it, saying the Greeks had driven their ancestors from it.

**In the game.** An event: the Sicels wall the hill of Taurus, and you choose whether to leave them be.

> "these parts of the island had been the possession of the Siceli, when Greeks first landed there and founded Naxos" (Diodorus 14.88.1; `sources/diodorus/english/book14-78-96.txt`, phoenician-punic-world)

### 98. Quinquereme

*history* · citadel game: in 0 of 40 games; island game: in 17 of 40 games, first in Spring 397 BC at the median

**What it was.** A big warship, a 'five', first built at Syracuse for Dionysius. He sent his first one, decked in silver and gold, to fetch his Locrian bride.

**In the game.** An event at Locri: you could send your first quinquereme to bring the bride.

> "he sent to Locri a quinquereme, the first one he had built, embellished with silver and gold furnishings" (Diodorus 14.44.7; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 99. Suffetes

*history* · seen on: Carthage's chronicle page, island game · citadel game: in 0 of 40 games; island game: in 0 of 40 games

**What it was.** Carthage's two chief magistrates, elected each year (Punic shophetim). A temple inscription dates a year by its suffetes; that evidence is later than the game's years.

**In the game.** Carthage's chronicle names each year for its two suffetes. The custom is real; the names in your game are invention.

> "The chief magistrates in Carthage were the sufetes (Latin: sufetes for Punic shophetim (špṭm)) two of which were elected each year" (Devereaux, Raising Carthaginian Armies 3; `sources/acoup/raising-carthaginian-armies-3.devereaux.md`, phoenician-punic-world)

*Note.* The quote is from a modern source, Bret Devereaux's ACOUP. The Marseille Tariff page saved in the same repo shows a year named for its two suffetes.

## 7. The island game: war with Carthage

### 100. Siege

*history* · citadel game: in 0 of 40 games; island game: in 37 of 40 games, first in Summer 398 BC at the median

**What it was.** Surrounding a walled town to take it. At Motya Dionysius built moles across the water to bring his engines to the walls.

**In the game.** An army before a city lays siege; a city can be stormed or starved (invention odds).

> "began to construct moles leading to Motyê" (Diodorus 14.48.3; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 101. Contingent (also: Steady, Wavering, Ready to leave, Iberians, Libyan levy)

*history* · seen on: The island tab, during a war (The battle plate) · citadel game: in 0 of 40 games; island game: in 37 of 40 games, first in Summer 398 BC at the median

**What it was.** One city's or people's part of an army. In 397 Dionysius gathered the levies of Camarina, Gela, Acragas, Himera and Selinus on the march.

**In the game.** An army is a few named contingents, each Steady, Wavering or Ready to leave. Carthage's envoys work on the weakest (invention).

> "after adding the men of Selinus, as he passed by, he arrived at Motyê with all his army" (Diodorus 14.47.6; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 102. Storm the walls (also: assault)

*history* · citadel game: in 9 of 40 games, first in Winter 404/403 BC at the median; island game: in 30 of 40 games, first in Autumn 398 BC at the median

**What it was.** Taking a town by direct attack. The rebels of 404 launched daily assaults on the Island.

**In the game.** An action: assault a besieged city (invention odds).

> "launched daily assaults upon the Island" (Diodorus 14.8.3; `sources/diodorus/english/book14-1-18-97-117.loeb.txt`, phoenician-punic-world)

### 103. Battle and ground (also: Hold the line, Strike a wing, Open plain, Marsh by the harbour)

*history* · seen on: The island tab (The ground you seek, The battle plate) · citadel game: in 1 of 40 games, first in Summer 402 BC at the median; island game: in 37 of 40 games, first in Autumn 398 BC at the median

**What it was.** Where a battle was fought mattered. Diodorus blames the marshy ground by the Great Harbour for the plague that ruined Carthage's army.

**In the game.** With the battle rules you pick a plan (hold the line, strike a wing, combined attack) and seek open or broken ground (invention).

> "since the terrain was marshy and in a hollow" (Diodorus 14.70.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 104. The Italian Greeks (also: Italiotes)

*history* · citadel game: in 1 of 40 games, first in Autumn 400 BC at the median; island game: in 33 of 40 games, first in Autumn 398 BC at the median

**What it was.** The Greek cities of southern Italy. They fought beside Dionysius at Gela in 405, and later allied against him.

**In the game.** The Italian Greek league, a power abroad that wants no tyrant in Italy. It runs from Asleep to Watching to Leagued against you (invention odds).

> "summoning aid from the Greeks of Italy and his other allies, led forth his army" (Diodorus 13.109.1; `sources/diodorus/english/book13.loeb.txt`, phoenician-punic-world)

### 105. The Campanians

*history* · citadel game: in 0 of 40 games; island game: in 23 of 40 games, first in Spring 397 BC at the median

**What it was.** Hired horsemen from Campania in Italy. They served Dionysius, held Catana and Aetna, and kept faith in 396 only because of hostages.

**In the game.** A contingent; Carthage's general tries to win the Campanians who hold a city for you.

> "since the Campanians had given hostages to Dionysius and had sent their choicest troops to Syracuse" (Diodorus 14.61.6; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 106. Hostages

*history* · citadel game: in 0 of 40 games; island game: in 27 of 40 games, first in Spring 397 BC at the median

**What it was.** People handed over as a pledge of loyalty. Hostages kept the Campanians on Dionysius' side.

**In the game.** Bind a contingent with hostages and it will not turn in battle (invention).

> "they were compelled to maintain the alliance with Dionysius, although they would gladly have joined the Carthaginians" (Diodorus 14.61.6; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 107. Lacedaemonian mercenaries

*history* · seen on: Recruit in Laconia, an Embassy action (island game) · citadel game: in 0 of 40 games; island game: in 2 of 40 games, first in Summer 397 BC at the median

**What it was.** Spartan-trained soldiers for hire. Sparta let Dionysius recruit as many as he wished.

**In the game.** Recruit in Laconia: a band joins your guard while Sparta is your friend (invention).

> "gave him permission to enlist as many mercenaries from them as he might wish" (Diodorus 14.44.2; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 108. The lord of Agyrium (also: Agyrium, Agyris)

*history* · citadel game: in 0 of 40 games; island game: in 21 of 40 games, first in Summer 397 BC at the median

**What it was.** A local ruler. Agyris, lord of Agyrium, was the strongest tyrant in Sicily after Dionysius, with twenty thousand citizens.

**In the game.** An event: Carthage's army marches through the Sicel country, and the lord of Agyrium has not chosen a side.

> "it had no less than twenty thousand citizens" (Diodorus 14.95.4; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 109. Freed slaves (also: New Citizens)

*history* · seen on: Choose who rows the fleet (island game), and a measure · citadel game: in 6 of 40 games, first in Autumn 405 BC at the median; island game: in 0 of 40 games

**What it was.** In 396 Dionysius freed slaves to row sixty ships. Earlier he had made freed slaves citizens, called New Citizens.

**In the game.** Who rows the fleet: citizens, hired rowers or freed slaves (invention costs).

> "In Syracuse Dionysius set free the slaves and manned sixty ships from their numbers" (Diodorus 14.58.1; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 110. Supply

*history* · seen on: War actions with the supply rules, on in test 5 (the test bot never uses them) · citadel game: in 0 of 40 games; island game: in 0 of 40 games

**What it was.** Feeding an army in the field. In 397 Dionysius would not fight at Motya because his food came from too far away.

**In the game.** With the supply rules an army feeds from friendly towns nearby; a big army eats an area faster (invention numbers).

> "because the transport of his food supplies was reduced, to renew the war in other areas" (Diodorus 14.55.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

### 111. Ravage

*history* · seen on: A War action with the supply rules, on in test 5 (the test bot never uses it) · citadel game: in 0 of 40 games; island game: in 0 of 40 games

**What it was.** Burning crops and cutting down trees on an enemy's land. Dionysius plundered the land of Solus, Panormus and Halicyae.

**In the game.** Ravage the land is an action with the supply rules (invention).

> "Dionysius plundered the territory of Solûs and Panormus, and that also of Halicyae, and cut down the trees on it" (Diodorus 14.48.5; `sources/diodorus/english/book14.loeb.txt`, phoenician-punic-world)

## 8. Rare: some games only, or only with a rule switch

### 112. Asclepius

*history* · citadel game: in 14 of 40 games, first in Winter 404/403 BC at the median; island game: in 6 of 40 games, first in Spring 399 BC at the median

**What it was.** The Greek god of healing. Polyaenus tells how Dionysius stripped a temple of Asclepius, sold the offerings, then made the buyers give them back.

**In the game.** An event: the temple of Asclepius is full of silver and gold, and you choose whether to touch it.

> "whoever had sacrilegiously bought any of the offerings from the temple of Asclepius, should on pain of death immediately return them to the temple" (Polyaenus, Stratagems 5.2.19; `sources/sicily-tyrants/polyaenus-book5.shepherd.txt`, phoenician-punic-world)

### 113. Secrets

*invention* · citadel game: in 39 of 40 games, first in Spring 404 BC at the median; island game: in 40 of 40 games, first in Autumn 399 BC at the median

**In the game.** With the secrets rules you learn hidden things about people and they learn yours; a secret is a hold, and can be used or told to the city.

### 114. Baal (also: Baal Hammon, Tanit)

*history* · citadel game: in 0 of 40 games; island game: in 10 of 40 games, first in Spring 398 BC at the median

**What it was.** Baal Hammon was one of Carthage's chief gods; a temple inscription opens with his name.

**In the game.** Some Punic heads of houses are priests of Baal; Carthage's chronicle tells of offerings to Baal Hammon and Tanit.

> "The first two words of the inscription tell us that it originally was part of a temple of the important god Baal Hammon" (Marseille Tariff (Wikipedia page); `sources/gods-dead/plain/wiki-Marseille_Tariff.txt`, phoenician-punic-world)

*Note.* The quote is from a modern encyclopedia page (Wikipedia, Marseille Tariff) saved in the Phoenician-Punic World.

### 115. Quarrels

*invention* · citadel game: in 0 of 40 games; island game: in 20 of 40 games, first in Spring 398 BC at the median

**In the game.** With the quarrels rules two men swear a quarrel and fight it out in the assembly.

### 116. Megalepolis and the Quarries (also: the Quarries, White Tunis, Latomiae)

*history* · citadel game: in 0 of 40 games; island game: in 6 of 40 games, first in Autumn 398 BC at the median

**What it was.** Places in Libya from Agathocles' invasion of 310 BC: he landed at a place called Latomiae ('the Quarries') and marched on Megalepolis.

**In the game.** With the Libya crossing rules your army can land at the Quarries and march on Megalepolis, decades before it happened (what-if).

> "Agathocles, having disembarked his soldiers at the place called Latomiae" (Diodorus 20.6.3; `sources/diodorus/english/book20.loeb.txt`, phoenician-punic-world)

**Differs.** Sources: Agathocles' landing of 310 BC, about 85 years after the game's years. Syracuse had its own famous quarries too, a different place. Game: Offered as a move in the 390s, with 'the Quarries' meaning the Libyan beach.

### 117. Demeter and Kore (also: Kore, Corê)

*history* · citadel game: in 6 of 40 games, first in Winter 404/403 BC at the median; island game: in 15 of 40 games, first in Winter 398/397 BC at the median

**What it was.** The goddess Demeter and her daughter Kore. Dionysius claimed Demeter wanted the women's ornaments; Carthage's general later plundered their temples at Achradina.

**In the game.** An event: the ornaments of Demeter, a way to fill an empty treasury.

> "declared that Demeter had appeared to him, and bade him convey all the women’s ornaments into her temple" (Pseudo-Aristotle, Oeconomica 2.2.20; `sources/sicily-tyrants/pseudo-aristotle-oeconomica-2-2.armstrong.txt`, phoenician-punic-world)

### 118. Stater

*history* · citadel game: in 8 of 40 games, first in Autumn 402 BC at the median; island game: in 8 of 40 games, first in Winter 398/397 BC at the median

**What it was.** A standard silver coin. The Oeconomica says Dionysius once asked each citizen for two staters.

**In the game.** When you strike coin, the new staters ring thin on the moneychangers' tables.

> "The citizens therefore must contribute two staters apiece" (Pseudo-Aristotle, Oeconomica 2.2.20; `sources/sicily-tyrants/pseudo-aristotle-oeconomica-2-2.armstrong.txt`, phoenician-punic-world)

### 119. Satrap

*history* · citadel game: in 0 of 40 games; island game: in 16 of 40 games, first in Spring 396 BC at the median

**What it was.** A Persian governor. The satrap Pharnabazus gave the exiled Hermocrates a great sum of money.

**In the game.** An event: a Persian satrap's agent pays you a great sum and asks nothing yet (invention, modelled on this).

> "since he had struck up a friendship with Pharnabazus, the satrap of the Persians" (Diodorus 13.63.2; `sources/diodorus/english/book13-gaps.txt`, phoenician-punic-world)
