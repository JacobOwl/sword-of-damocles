# Making war, geopolitics and battles more fun (council, 2026-12-19)

**Jacob's words:** "How can we improve the war and geo politics and battles", then "Look for games to use as inspiration".

**Report only.** Nothing in the game changed. Every idea names the game or the passage it comes from (Jacob's rule, 2026-11-27). Games: the rules were opened on the pages linked under each idea, or on the games-library cards (PR #139, `docs/research/games-library/`, not yet merged; links point at that branch's files). Passages: `docs/research/war-gaps-397-392.md` (new) and the earlier cards it names. Every number below is invention unless it says otherwise. Rules would be switches, off by default.

**Test 5 has not been played by Jacob yet** (no save or debrief; thread 50 closed with only the overview). So everything here leans on his test 4 verdict ("better but nowhere near good enough"), the bot counts for test 5 and reading the code. His own play of test 5 should come before most of the building: see item 0.

## The seats

Four seats, written in one pass (no separate agents):
- **The wargame designer**: board wargames about ancient war (Hannibal: Rome vs. Carthage, Commands & Colors: Ancients, Lost Battles, Polis, the COIN series).
- **The video game designer**: CK3, Six Ages, Battle Brothers, Imperator, Old World, Europa Universalis IV.
- **The historian**: Diodorus book 14, Devereaux.
- **Jacob's eyes**: what he said in four tests.

## What is there now

- A battle is **one die each plus modifiers** (`battleRoll` in `src/core/island.ts`). With test 5's switches it is wrapped in a scene: pick the ground, a plan, **one** turning point, the roll, then pursue or not. Everything except numbers is capped at +3 (`evenBattles`).
- Carthage fields **one army at a time** and its general follows a **fixed six-step list**: find food, relieve a siege, storm or starve, take back lost towns, the straits, Syracuse (`generalOrders` in `src/core/carthage.ts`). The fleet is a separate card.
- Towns change sides by embassy, fear of a nearby army, siege, or a house opening the gate. Winter only shortens marches.
- Test 5 added Carthage returning, contingents, the ground, a small navy, friends abroad and Libya. PR #134 (being merged) adds town fates, sieges as two bread counts, and the city seized.

## The biggest gaps

1. **Battles hardly happen.** In test 5's bot runs there are **0.37 land battles a game** (1.21 with the eleven switches off); the navy alone halves them, because the bots spend their silver on ships (story metrics round two, PR #140). In the war council's runs, **47% to 67% of wars had no battle at all** (`docs/playtests/2026-11-27-test5-council/council-runs.md`). So four battle switches almost never get a chance to matter.
2. **When a battle does happen, it is one roll.** You make two choices around it, but nothing you hold is at stake round by round, and you can't see the line bend. Test 4: "two wins out of two", over in a year.
3. **The war is mostly waiting.** Historically this war was sieges (Motya, Syracuse, later Rhegium) and hunger more than field battles. In the game a siege is a few lines a season, so a war with no battle has nothing to play.
4. **Carthage doesn't feel like a mind.** Its plan is hidden until the army moves, it has one arm, and it never works through envoys on the island (Himilcon courted the Campanians at Aetna, 14.61.4; Magon allied with the Siceli, 14.90.3).
5. **Generals are not people at war.** Your army has one commander; nobody else on your council has a war role in the battle; a winning general is never a danger to you.
6. **One big army is still safe.** Nothing bleeds an army parked deep in enemy land, and towns won by fear stay won (third test: "one huge army won the island by walking").
7. **The middle of the island is empty.** Devereaux's "fracture zone" (`war-and-towns.md`) has no one in it: no Siceli, no Campanians at Aetna, no Agyris. `docs/scope.md` cuts "the Sikel league as a full faction", so this needs Jacob's say.
8. **Peace is small.** Test 4's peace after destroying Carthage's army paid 2 silver.

## The ideas

### 0. Before building: play the war (cheap)
- **Answered (2026-12-19):** Jacob skips test 5 and will play test 6, the combined build. Siege works (idea 2) and the two lords (idea 6) are now in `docs/scope.md`. Battles with cards (idea 1) is still open.
- **What:** Jacob plays test 5. If he'd rather get to the fighting fast, a short **war sampler** preset: 8 seasons from the landing of summer 397, armies already in the field (the Near-war test opening did the same for 398).
- **Why:** four of test 5's battle switches showed no effect in 6,300 bot games because bots take every scene's default. Only a person can say if the scenes are fun.
- **Also:** teach the bots to raise armies before ships and to choose in scenes, so the counts mean something. Tooling only.

### 1. ★ A battle in three rounds, played with a hand (medium to heavy)
- **What:** replace the single roll (switch `battleRounds`) with three rounds: **skirmish, the clash, the pursuit**. Each side holds a small hand of **battle cards** drawn by its general's skill and its contingents: Frontal push, Strike a wing, Hold, Feint, Reserve. The attacker plays one; the defender must answer it with the same kind or lose ground. A **line marker** moves along a track; at either end an army breaks. You choose each round whether to commit your reserve, your guard, or yourself. Wavering contingents can refuse a card or leave at the clash.
- **From:** *Hannibal: Rome vs. Carthage* battle cards: hand size from the general's rating plus one per unit, the defender "must play the same type or lose", Reserve is wild ([card](https://github.com/JacobOwl/sword-of-damocles/blob/claude/games-library/docs/research/games-library/hannibal.md), rule 14). *Polis* does the same in two cards a fight ([review](https://boardgamequest.com/polis-review)). *Six Ages*: battles move through phases (skirmish, then melee), each side picks a tactic each turn, the winner of a turn "shifts the balance of power" and a side loses when pushed to the edge ([wiki](https://sixages.fandom.com/wiki/Battle)). *Lost Battles* (Philip Sabin, a war-studies historian): an army breaks when enough of its units are spent, and a good general nearby steadies men ([summary](https://balagan.info/philip-sabins-analysis-of-ancient-warfare-in-lost-battles)). *CK3*: terrain, commander and traits feed one "Advantage" number ([PC Gamer](https://www.pcgamer.com/crusader-kings-3-developer-diary-reveals-how-war-is-waged)).
- **History:** the battle at Gela failed because a three-part plan arrived late (13.109.4 to 13.110.4, `war-and-towns.md`); the men Dionysius distrusted were sent in first (14.72.2); the reserve covered the retreat until night (15.17.4).
- **Fixes gaps 2 and 6:** a bigger army draws more cards but can still lose when it lacks the answer. Today's ground, turning points and contingents become the cards and the hand, so nothing built is wasted.
- **Watch for:** more clicks. One scene, three choices, no more.

### 2. ★ The siege as the war's main stage (medium)
- **What:** a siege of a walled town becomes a **project over seasons** on PR #134's two bread counts (switch `siegeWorks`). Each season you pick one work: build the mole, raise the towers, bring up the catapult (Syracuse's new weapon), mine, or offer terms. Each work shows how many seasons to the storm. The enemy answers with its own moves: a relief fleet, a sortie, a winter. The storm is a scene with a fight in the streets, then PR #134's fate at the gate.
- **From:** *Polis*: walls set the number of hoplites and the die you need, and each failed try makes the next easier in the same round ([review](https://boardgamequest.com/polis-review)). *CK3*: fortifications lengthen sieges, siege weapons and events shorten them ([PC Gamer](https://www.pcgamer.com/crusader-kings-3-developer-diary-reveals-how-war-is-waged)). *Songs of Syx* as the warning: its sieges were auto-resolved and a player wrote "I can't even tell why my army is supposed to lose" (games library index).
- **History:** Motya: take the key town and the rest follow (14.49.3), the mole, the engines and six-storey towers (14.51.1), Himilcon's surprise raid on the beached ships (14.50.1), ships hauled over land and the catapult's "great dismay" (14.50.4), defenders fighting for their families (14.52.1), the massacre (14.53.1). Syracuse besieged: the suburb and the temples (14.63.1), the citizens taking a grain ship on their own (14.64.1), the plague's causes (14.70.4).
- **Fixes gap 3:** a war with no field battle still has a decision every season. Siege engines were parked in `docs/later.md` (thread 47); this takes them back out, Jacob's call.

### 3. ★ Carthage that shows its plan and works on two arms (medium)
- **What:** (a) **Carthage's aim on the map** a season ahead: "Himilcon gathers at Motya; his eye is on Gela", with what you know and what you only guess (sealed orders can hide the landing place). (b) The general's list becomes a **readable flowchart** with a little chance between equal choices. (c) While its army marches, **the fleet raids** (a beach, a convoy, the harbour) and **envoys work the island** (the Campanians at Aetna, a divided town).
- **From:** *John Company*'s Elephant token shows which region is gathering to strike which, turns ahead (library card). *Into the Breach*: every attack is shown before it lands, "every death felt like your own fault" (library). *COIN series* bots: numbered priorities done in order, lettered tie-breakers, and space choices "sometimes left open on purpose" so the bot is not predictable ([Inside GMT](https://insidegmt.com/?p=16740)). *Root*'s clockwork bots aim at the leader (library).
- **History:** Himilcon's sealed orders so "no spy should be able to report to Dionysius where they would put in" (14.55.1); the raid on the beached fleet (14.50.1); envoys to the Campanians at Aetna (14.61.4); Magon's kindness to subject towns and alliances (14.90.3).
- **Fixes gap 4** and the test 4 surprise (the battle at Acragas he never saw coming). Fits the sword-check rule: warnings before the blow.

### 4. ★ Generals who matter, on both sides (medium)
- **What:** (a) **Wing commanders**: before a battle you place up to two named men on the wings (Leptines, Heloris, Pharacidas, a town's general). Each adds cards or a steadier line, can fall, and comes home with a reputation. (b) **The victorious general**: a man who wins a battle for you comes home popular, and his men are loyal to him; you can honour him, recall him or send him away, and each choice has a price. (c) **Carthage's beaten general** faces his own council (Himilcon starved himself, 14.76.4).
- **From:** *Commands & Colors: Ancients*: you can only order units in the section (left, centre, right) a card names, and a leader lets you order the units round him ([section cards](https://ultraboardgames.com/commands-and-colors-ancients/command-cards.php), [leadership cards](https://www.commandsandcolors.net/ancients/the-game/main/command-cards/leadership-cards-6-cards.html)). *Republic of Rome*: a commander who wins must lay down his command or revolt, and his legions follow on a die that gets easier as the Republic ages (library, rule 1.11.3). *Imperator*: a big army under one man becomes his (library). *CK3*: knights, characters with high prowess fighting in the battle (PC Gamer).
- **History:** Dionysius rose from general to tyrant; Leptines lost the fleet at Catana and "the defeat suffered by the admiral raised the spirits of the Phoenicians" (14.60.4); about 390 Dionysius "relieved Leptines of his command" after a peace Leptines made "to his own advantage, but without any profit to Dionysius" (14.102.3, `cast-405-395.md`).
- **Fixes gap 5,** and ties the war to the court Jacob does watch (offices, rivals).

### 5. Winter, isolation and disaster (cheap)
- **What:** (a) An army that winters in enemy land loses men by its size. (b) Each spring, a town won by fear that can't trace a road or a sea lane to Syracuse, a friendly army or a walled ally slips back. (c) Two **disaster** numbers on the plain dice cost a quarter or half of any army, however big.
- **From:** *Hannibal*'s winter attrition and political isolation (library, rules 19.4 and 21); *Republic of Rome*'s Disaster and Standoff numbers (library, 1.10.2).
- **History:** the plague camp (14.70.4); Magon "ever more and more in want of supplies" in hostile land (14.96.1); the towns that turned after news of a defeat (14.88.5, `war-and-towns.md`).
- **Fixes gap 6.** Three small rules; easy to batch-count.

### 6. Lords in the middle of the island (medium; needs a scope change)
- **What:** one or two **lords between the powers**, as cards like Sparta's: the Campanians at Aetna and Agyris of Agyrium, each with men, a mood and a price. They join whoever looks like winning or pays, fight by ambush and hunger, and can be courted by Carthage's envoys too.
- **From:** *Falling Sky* and the COIN series: several sides with their own aims share one map, and non-player sides act on their own flowchart (Inside GMT, above). *Pax Pamir*: help that leaves when favour drops (already used for Sparta).
- **History:** Agyris, "the strongest armament of any of the tyrants of Sicily at that time after Dionysius" (14.95.4), starved Magon by ambush (14.96.1); the Campanians courted by Himilcon (14.61.4); the Siceli going over (14.58.1, in `data/island.json`).
- **Scope:** "the Sikel league as a full faction" is cut. Two lord cards are much smaller than that; still, Jacob decides.

### 7. Refuse battle, and pay for it at home (cheap)
- **What:** a war order, **"Let hunger fight"**: your army shadows the enemy and cuts its food instead of offering battle. The invader starves faster, but each season the citizens' levy grows angrier, and it may march home.
- **From:** *Six Ages*' Retreat and Evade options trade the field for fewer losses (wiki). The war-council's "levy wants battle" matter is the start of it.
- **History:** "Dionysius opposed them, saying that time and want would ruin the barbarians without fighting. Provoked to anger at this the Syracusans deserted him" (14.96.2).

### 8. A peace worth winning (medium)
- **What:** a **war score** from battles, sieges, towns and the ledger, and a menu of terms bought with it: towns, tribute towns, hostages, the cost of the war, or a **secret deal** (let Carthage's citizens go for silver, as in 14.75, with a price if the city finds out).
- **From:** *Europa Universalis IV*'s war score: battles count for at most 40% and grinding a won war is penalised (library). *Republic of Rome* wars that land at home (library).
- **History:** the 392 terms (14.96.4) and the 380s terms (15.15.4, 15.17.5) on `war-and-towns.md`; the secret deal (14.75.2 to 14.75.4).
- **Fixes gap 8** and the test 4 question (peace for 2 silver).

### 9. Land and sea together (cheap to medium, on top of the navy)
- **What:** a combined order: the fleet and the army strike the same place in one season. A sea battle near a shore your army holds gives your ships a refuge and the enemy a fear. If your admiral falls, the rest of the fleet wavers.
- **History:** the dawn attack by ships and the night march round the camp (14.72.1); the Catana fleet fearing "battle at the same time both to the fleet and to the infantry" (14.60.1); the admiral's defeat breaking the rest (14.60.4).
- **Fixes:** the navy currently takes land battles away (story metrics round two); this makes ships help battles happen.

## Ranked list

| rank | idea | fixes | cost |
|---|---|---|---|
| 0 | Play test 5 (or an 8-season war sampler) and teach bots to choose | can't judge without it | cheap |
| 1 ★ | A battle in three rounds with a hand of cards | "a battle is one roll", too easy | medium to heavy |
| 2 ★ | Sieges as projects (mole, towers, catapult, relief) | the war is mostly waiting | medium |
| 3 ★ | Carthage shows its aim, raids by sea, sends envoys | Carthage isn't a mind, surprise battles | medium |
| 4 ★ | Wing commanders and the victorious general | generals aren't people at war | medium |
| 5 ★ | Winter, isolation and disaster numbers | one big army is safe | cheap |
| 6 | Lords in the middle (Agyris, the Campanians) | the empty middle | medium, scope |
| 7 | Let hunger fight | another way to win | cheap |
| 8 | A peace worth winning | peace is small | medium |
| 9 | Land and sea together | the navy takes battles away | cheap to medium |

**Suggested order if Jacob says go:** 0 first, then 5 (cheap, quick to count), then 1 and 2 together (the two biggest), then 3 and 4. A cost note: 1 is the heaviest piece, about the size of test 5's battle scenes; the rest are each about one switch.

## What NOT to do

- Don't tune battles to historical win rates (CLAUDE.md). Count, look for broken results.
- No hex map or free movement. Orders stay on roads and sea lanes (the council of 2026-11-27).
- No elephants in 405 to 395 (thread 47).
- Don't add a second big pop-up for every small fight; skirmishes stay lines.

## Questions for Jacob

1. Will you play test 5 first, or would a short war sampler from the landing suit you better?
2. Battles as cards played in rounds (Hannibal, Polis): appealing, or too board-gamey?
3. May sieges come back in (siege engines were parked by thread 47)?
4. Lords in the middle (Agyris, the Campanians at Aetna): change `scope.md` for two lord cards?
5. Should a general who wins for you become a danger to you?
