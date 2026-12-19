# Three story specs: the night assault, the brother, the prophecy

Thread 55, 2026-12-19. Jacob asked how the later story beats (`docs/research/later-beats-397-354.md`) would go into the game, then said "Yes do that" to writing the first three as specs. **A spec, nothing built.** Each part is its own switch, off by default, so it can be built and tested alone.

How these fit the game: they are not dated history. Each is a situation that can arise in any game from 405 on when its conditions hold, built on systems the game already has. The historical moment is the model, shown on screen as "as at Tauromenium" or "as Diodorus tells of Dionysius".

Each mechanic names the game or passage it comes from, in brackets. Numbers are *invention* unless quoted. Two sibling designs overlap and are used, not repeated: the war council (`2026-12-19-war-battles.md`, idea 4 "Generals who matter" and idea 5 "Winter, isolation and disaster") and the cost of tyranny (`2026-12-18-cost-of-tyranny.md`, strain and scars, built on PR #136).

## Jacob's rule for real events (2026-12-19)

Jacob, while this was being written: "I want real events to either be in the game or inspire events in the game. They shouldn't always happen as a rule but rarity could vary. Philosophy tyranny democracy ambition etc core themes." And: "Syracuse most important but we can burrow from other places for inspo."

What that means for every event, these three included:

1. **In the game, or the model for one.** A real event is either an event card close to what happened (Theste's answer, the double wedding) or the model for a situation that can happen to anyone (the night assault, the man who grows too strong). Never neither: no event without a real moment behind it.
2. **Possible, not certain.** A real event fires only when its conditions hold, and even then not always. Each card has a **rarity**: *common* (fires most times its conditions hold: a town refusing terms), *uncommon* (a brother's own marriage), *rare* (an oracle, a night assault in snow), *once in a game* (the double wedding). Rarity is the existing event `weight`, written as a word for Jacob. The history shows on the card ("as at Tauromenium, 394") so the player knows it is real.
3. **Tagged by theme.** Each event carries one or two of the core themes: **tyranny, democracy, philosophy, ambition** (plus the ones the game already has: family, war, the gods). The tags let the game keep the mix balanced over a reign and let the chronicle say what kind of reign it was. Philosophy is the thinnest now; Plato, Archytas and the court's "dinner" philosophers fill it (`later-beats-397-354.md`, arcs 3 and 5).
4. **Syracuse first, then borrowed.** Syracusan events come first. Where Syracuse is silent, borrow from other Greek cities, labelled as borrowed: for example Periander's advice to Thrasybulus, "his docking of the prominent cornstalks, meaning that the prominent citizens must always be made away with" (Aristotle, *Politics* 5, 1311a, saved), as a counsellor's advice card; or, at Ambracia, "the people joined with the adversaries of the tyrant Periander in expelling him and then brought the government round to themselves" (1304a, saved), as a model for a democratic rising.

In the three specs below: the night assault is *rare* (tyranny, war), the brother's events are *uncommon* (ambition, family), the prophecy is *once in a game* (philosophy, the gods).

---

## Spec 1. The night assault (switch `nightAssault`)

### The history
At Tauromenium in winter, "on a moonless and stormy night", Dionysius led the climb himself through deep snow, "his face was frosted and his vision impaired by the cold" (Diodorus 14.88.2 to 14.88.3). He got in and was thrown out: "more than six hundred of Dionysius' troops were slain ... while Dionysius himself saved only his corslet" (14.88.4). Then the price: "After this disaster the Acragantini and Messenians banished the partisans of Dionysius, asserted their freedom, and renounced their alliance with the tyrant" (14.88.5).

The lesson for play: **a gamble you lead in person can end a siege in one night, and one failure shows every town held by fear that you can be beaten.**

### What the player sees
When your army has besieged a walled town for at least one season, a new order appears on the siege: **"A night assault"**. If it is winter, or the town sits on a height (Tauromenium, Aetna, Eryx when the map has them), the order reads "A night assault in the storm" and the odds are better, because the guard is careless where the wall is strong [14.88.2: the Siceli "were careless in their guard of the acropolis because of its strength"].

You choose **who leads**:
- **You.** Better odds (your men climb because you climb), and you can be wounded or nearly taken.
- **A named captain.** Lower odds; if it fails, he takes the blame (his opinion of you drops if you blame him publicly, which is a choice afterwards).

Then a short scene in the existing scene frame (art: the siege tower or torchlight from the library), three beats:
1. The climb: "The snow is deep and the crags are steep. Your face freezes; you cannot see the man ahead."
2. The roll, with odds shown first [big scenes rule 5, from Disco Elysium].
3. The result.

### Results (three bands, like the existing fate rolls)
- **Taken.** The town falls this season as a storm (the existing `takeCity`, so the town's fate scene follows). Every town that fears you gains 1 fear.
- **In and thrown out.** You lose a large share of the army (*invention:* a third), and **the shame spreads**: every town on your side whose loyalty is held mainly by fear (fear 2 or more and lean 0 or less) rolls; on a failure it **throws out your partisans**, goes free and drops its lean by 1 [14.88.5]. If you led, a wound roll [the existing "wounded in the front rank" in `scenes.ts`].
- **Beaten at the foot of the wall.** A smaller loss, no shame roll, but the siege's progress resets.

If you led and were wounded, strain lands in Body (switch `strain`), and on a severe result the scar **"Saved only his corslet"**: +1 to your men's daring in sieges you lead (they have seen you climb), −1 to your defense for a year (the city has seen you bleed) [scars from CK3 coping traits and Darkest Dungeon quirks, as in the cost-of-tyranny spec].

### Why it's a real choice
The safe road is the slow siege (hunger, terms). The night assault is fast and cheap in time, but its failure is a political defeat, not just a military one. Towns you hold by goodwill don't care; towns you hold by fear do. So the more of a tyrant you are, the riskier the gamble [Hannibal: Rome vs. Carthage, where battle results move political control, per the war council's library; history 14.88.5].

### Built on
Sieges and `takeCity`/fates (`conquest.ts`), town `fear` and `lean` (`towns.ts`), the scene frame, the front-rank wound, strain and scars. Works with the war council's idea 5b (towns won by fear slip back if cut off): this is the sudden version of the same weakness.

### Counting (not tuning)
Over 200 bot games: how often bots try it, success bands, how many towns flip per failure (broken if a failure ever flips more than half the island), how often the ruler dies on the wall (broken if it's the main cause of death).

---

## Spec 2. Leptines, the indispensable brother (switch `ownMan`)

### The history
Leptines is the best second-in-command story in the sources:
- Brave and rash: at Catana he attacked "in no cowardly fashion, but without prudence" (14.60.2), and his defeat "raised the spirits of the Phoenicians" (14.60.4).
- His own diplomacy: about 390 he made a peace "to his own advantage, but without any profit to Dionysius", who "relieved Leptines of his command and appointed Thearides, his other brother" (14.102.3).
- His own marriages: he gave a daughter to Philistus "without so much as telling Dionysius", who put Leptines' wife in prison and banished Philistus (Plutarch, *Dion* 11).
- His death broke the army: at Cronium he "ended his life in a blaze of glory, fighting heroically" (15.17.1); "when the death of Leptines became known and the other wing was crushed, his men were dismayed and took to flight" (15.17.2).
- Not saved yet: Diodorus 15.7 (exiled and later recalled, given Dionysius' daughter). Paste wanted (`docs/later.md`).

### The idea
Any kinsman or friend you give a command (admiral, general, keeper of the citadel, a town's command on the contested board) builds up **standing of his own**: men who owe him, towns that know him, a name. Standing makes him better at his job and less yours. You can't have a strong second who stays small. [Republic of Rome: a victorious commander's legions follow him, more easily as the Republic ages; Imperator: a big army under one man becomes his; both per the war council's library. CK3: a powerful vassal or ambitious kin who wants more.]

### What the player sees
On the man's card, one new line under his name: **"His own man"**, with a word, not a number: *your creature*, *trusted*, *his own man*, *a power in the city* (four steps, *invention*).

It rises when he:
- wins a battle or sea fight in command (+1) [war council idea 4b, the victorious general];
- holds a command for a full year (+1);
- is given a town's command or marries into a great house (+1).

It falls when you take a command from him, shame him, or he loses badly.

### What it does
- **Better at the job.** At *his own man* and up, he adds 1 to battles he leads (men follow a known captain).
- **His own deals.** At *his own man*, an event can fire (one of these, by situation; each a defined choice for you):
  - **"A peace of his own."** In command abroad, he makes a truce that suits him: a town's goodwill to him, nothing to you [14.102.3]. *Accept* (his standing +1, your treasury nothing) or *disown it* (the truce breaks, his opinion −2).
  - **"A wedding you were not told of."** He marries his daughter to a man of the rich families or to one of your rivals [*Dion* 11]. *Bless it* (the house gains a tie you didn't choose) or *punish it* (as Dionysius did: his wife to prison, the groom exiled; his opinion −3 and a grudge with the reason).
  - **"His men cheer him, not you."** After a victory, the homecoming scene (`commission.ts` homecoming) gives his name before yours. *Honour him* (goodwill +1, his standing +1), *recall him* (he comes home; his standing −1, opinion −1), or *send him far away* (another command abroad; risky if he is at *a power in the city*).
- **Dismissal is a real step.** Taking the command away is always open and always costs: his opinion −2, his followers' faction mood −1, and if he was *a power in the city*, a plot may start with him or around him [14.102.3; the existing plots].
- **His death breaks his wing.** If he leads a wing (war council idea 4a, wing commanders) and falls, the turning point "a general falls" is forced and his wing takes −2 that battle [15.17.2; the existing `front` turning point in `scenes.ts`].

### Why it's a real choice
The bot and the player both want strong commanders. This makes strength cost loyalty, so the player has to choose between winning the war with Leptines and keeping Leptines small. It also gives Jacob the "smaller pool of notable people that grow in importance" he asked for after the first test: the man you trust most is the one who grows.

### Who it applies to
Anyone in a command, real or invented. Leptines is the model and starts at *trusted* (he is admiral by 397). Thearides is the natural replacement when you dismiss him (14.102.3), which is history's answer.

### Built on
People, opinions, grudges, factions, the offices board, `commission.ts` (who leads, homecoming), the battle turning points, events with roles and conditions (`data/events.json`). Three new events and one new person field.

### Counting
How often men reach *a power in the city*; how often their deals fire; how often a dismissed man plots; broken if every game ends with the brother as tyrant, or if no one ever passes *trusted*.

---

## Spec 3. The prophecy (switch `prophecy`), built 2026-12-19

### The history
Diodorus: Dionysius "had an oracle the gods had given him that he should die when he had conquered 'his betters', but he interpreted the oracle as referring to the Carthaginians". So "in the wars that he had many times waged against them he was accustomed to withdraw in the hour of victory and accept defeat willingly, in order that he might not appear to have proved himself 'better'" (15.74.3). In the end his tragedy won at Athens, where he beat "better" poets, and he died after the feast (15.74.1 to 15.74.4). Diodorus tells it after the fact; Plutarch gives a darker death (doctors and a sleeping potion, *Dion* 6). The game shows the oracle as a story people told, not as the gods' real voice.

It also matches the real puzzle of the war: in 396 Dionysius let Himilcon's citizens escape for three hundred talents (14.75.1 to 14.75.4), which Diodorus explains differently (to keep Syracuse afraid, 14.75.3). The prophecy gives the player a private reason to do the same, and lets the player decide which reason was true.

### What the player sees
At the start of the game, on the ruler's card, a closed fold: **"What the oracle told you."** Opened, it gives one of a few sayings (drawn at the start, kept for the game). Each saying is short and can be read at least two ways. The player sees the saying, never the meaning. [Oath: an Exile can "pick up a Vision card to enable a secret victory goal" (Wikipedia, Oath), a private aim that changes how one player plays.]

The sayings (*invention*, except the first, which is Diodorus'):
1. **"You will die when you have conquered your betters."** [15.74.3] Readings: Carthage; a rival in the assembly; a contest (poetry, chariots, if those come in later).
2. **"You will fall when your own blood stands against you."** Readings: a kinsman's plot; a son; a battle where your brother's wing breaks.
3. **"The city that refused you will be your grave."** Readings: Rhegium (the marriage insult, 14.107.3); Syracuse itself; Motya.

### What it does in play
- **A reminder at the moment it matters.** When a choice could fulfil one reading (a battle that would destroy Carthage's army, a plan to crush the brother, an attack on the town that refused you), the scene shows one quiet line: "You remember what the oracle said." Nothing else changes. The roll is the same. [Big scenes rule 3: no right answer, only priorities.]
- **No fate is forced.** The saying does not kill you. The game's normal dangers do. But when you die, the chronicle checks every reading against what happened, and if one fits, says so: "He had conquered his betters at last: the Carthaginians at Motya, as he had always feared, or, as some said, the poets of Athens." If none fits: "The oracle, men said afterwards, had lied, or been misheard."
- **The council can know.** Tell the saying to one friend (a choice on the card): he can give his reading before battles, which can be wise or self-serving (he wants you to hold back, or to press on, for his own reasons) [King of Dragon Pass advisers, big scenes rule 4]. A secret told can also leak (switch `secrets`).
- **Holding back has a cost and a gain.** Letting a beaten Carthaginian army go is already a choice (the 300 talents, `scenes.json`). With the prophecy, the player has a private reason the others can't see; the citizens and the Corinthians still see a ruler who let the enemy escape [14.75.5: the Corinthians "did not wait for him"].

### Why it's good story
It costs almost nothing to build (one card, one line in some scenes, one end-of-game check), it gives the ruler an inner life the player shares and no one else does, and it turns a few battle choices into questions about belief. It is the clearest case of a character with a private weakness, which Jacob said our ruler lacks.

### Built on
The ruler card (switch `strain` or the existing Yourself card), scenes, the chronicle's ending, `secrets`. One new data file of sayings with their readings and the conditions that test each.

### Counting
How often a reading fits at the end (broken if always or never; aim is "sometimes", but don't tune to a number); how often players with the prophecy hold back from a crushing pursuit, compared with games without it.

---

## Build order and cost

| Spec | Switch | Cost | Needs |
|---|---|---|---|
| 3. The prophecy | `prophecy` | cheap (one card, one scene line, one chronicle check) | the Yourself card |
| 1. The night assault | `nightAssault` | medium (one siege order, one scene, the shame roll) | sieges, town fear |
| 2. The brother | `ownMan` | medium (one person field, three events, two hooks) | commission, homecoming; better with the war council's wing commanders |

Recommended order: 3, then 1, then 2. The prophecy is cheapest and gives the ruler an inner life at once; the night assault is self-contained; the brother is best built together with the war council's "generals who matter" (idea 4), so it should wait for Jacob's call on that.

## Decided (Jacob: "You decide", 2026-12-19)

1. **Order:** prophecy, then the night assault, then the brother.
2. **A fulfilled prophecy adds no danger.** It shows only in the reminders and the chronicle's telling, so a death never feels random.
3. **Standing shows as words** (*your creature*, *trusted*, *his own man*, *a power in the city*), not a bar, matching the game's other word scales.

## Questions for Jacob (answered above)

1. Build in the order above (prophecy, night assault, brother)?
2. Should the prophecy ever come true by itself (a small extra danger when a reading is fulfilled), or only in the chronicle's telling? Recommended: only in the telling, so death never feels random (CLAUDE.md: "A death must never feel random").
3. Leptines' standing as four words (*your creature* to *a power in the city*), or shown with a small bar?

## What is invention

All numbers, the four standing words, the two invented prophecies, the shame roll's thresholds, the scar "Saved only his corslet", and the "careless where the wall is strong" bonus as a rule. The situations and quotes are history.

## Sources

Ancient passages: `docs/research/later-beats-397-354.md` and `docs/research/cast-405-395.md` (all opened in the saved texts). Games: [Oath, Wikipedia](https://en.wikipedia.org/wiki/Oath:_Chronicles_of_Empire_and_Exile); Hannibal, Republic of Rome and Imperator as quoted by the war council (`2026-12-19-war-battles.md`); CK3, Darkest Dungeon and Disco Elysium as cited in earlier councils (`2026-11-27-big-scenes.md`, `2026-12-18-cost-of-tyranny.md`).
