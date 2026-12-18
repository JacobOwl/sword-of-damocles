# Seat: board-game and tabletop-RPG designer

**Design only. Every rule is a switch, off by default. All numbers are invention.**

## My one idea, in three lines

Make people into pieces. Every town holds one to three **people tokens** (its households, named by town: "the Geloans"). Conquest does not change a number. It **picks the tokens up and puts them somewhere else**: in Syracuse, in the sold pile, in the hills, or replaced by a mercenary token. The town tile flips to a **ruin side** that never flips back. By 395 the map is a record of what the player did, readable at a glance.

Board games do this better than meters because a piece in the wrong place is a fact you can see. Spirit Island's blight, Oath's ruins and Arcs' outrage slots all work this way. I checked each one (sources at the end).

## 1. What to do with a taken town

Today the player picks spare or sack *before* the march. I would keep that order (it is a good, honest commitment) and widen the menu to six defined choices. Each one moves tokens.

| Choice | Now | Later | Source |
|---|---|---|---|
| **Spare, with tribute** | Silver each season, small | Tokens stay; the town's three houses (town boards) remember you were mild | Existing spare |
| **Garrison** | Town stays yours with your friend seated | Ties up men; a garrison token on the map | `carthageHolds` pattern |
| **Bring them to Syracuse** | Tokens slide to the Syracuse board; men for the levy | Grain, crowding, a faction (see 2) | Diodorus 13.111.3, 14.15.4, 14.106.3 |
| **Sell them** | Silver now, large | Tokens go to the **Sold pile**, which is not empty forever (below) | 14.15.2-3 |
| **Give the land away** | Town tile gets a new owner's token: mercenaries, Sicels, Campanians or Locrians | Their loyalty is to the gift, not to you | 14.15.3, 14.78.1-3, 14.96.4, 14.107.2 |
| **Raze** | Town tile flips to its ruin side | Permanent scar; outrage (see 4) | 14.15.2, 14.106.3 |

Choices combine as the sources do: Caulonia was moved, levelled and given to the Locrians (14.106.3). So "raze" is a checkbox that adds to the others, not a seventh path.

**The Sold pile comes back.** Diodorus 14.78.4: "the survivors from the cities of Sicily that had been enslaved gathered together, gained back their native lands". So sold tokens are not deleted. They wait off-board. When Carthage or a rival offers them a home, they return as an **exile token** hostile to you. This is Oath's Citizens and Exiles in miniature: in Oath, banished players stay in the game and can win as Usurpers. Here, what you discard stays in play against you. The rate is a count to report, not a tuning target.

**Mercenary colonies as a trade of pieces.** Giving Leontini to the mercenaries (14.78.1-3, "in lieu of their pay") should *remove the pay cost* and *remove the mercenaries from your army* at once, then place a mercenary token on the town. Diodorus' next sentence is "Dionysius then recruited other mercenaries", so the loop is: hire, settle, hire again, and the map fills with towns that owe you a debt, not love. Parked already as "pay in land" (`docs/later.md`); this council should decide whether to unpark it.

## 2. Resettlement into Syracuse

Option A: a population number goes up. Cheap, invisible. No.
Option B: a flat grain cost per resettled town. Better, but still a number.
**Option C (my pick): the Syracuse board has quarters, and tokens sit in them.**

When tokens arrive, they go to **outside the walls** first. Diodorus 13.111.5: "the countryside teemed with women and children". While there they are *Uprooted*. Each Uprooted token:

- eats grain each season (the cost the player feels);
- gives men to the levy (the reason to do it);
- carries a **walkout clock**, a Blades in the Dark style progress clock (Blades uses 4, 6 or 8 segments for an obstacle or a danger). Bad seasons fill it. When full, the token leaves the board and goes to a rival town. That is 13.113.4: the Geloans and Camarinaeans "left him and departed to Leontini".

The player can **settle** a token, one per season, by one of three defined actions, each from a passage:

1. **Citizens, five years free of tax** (14.106.3). Costs silver over time. The token joins the people's faction.
2. **New Citizens on the confiscated lots** (14.7.4-5). Free, but takes land from a faction that had it. That faction gets a grudge hook.
3. **Leave them as they are.** The clock keeps running.

Settled tokens keep their town colour forever. "The Leontines in Achradina" is one name the player will remember, because it is a piece they moved. The cap on names comes free: at most about eight tokens ever reach the city, and each carries a town name already on the map.

**Crowding.** If the Syracuse board has more tokens than slots, the newest token stays Uprooted, so the clock bites hardest after a run of conquests. This is the Frostpunk loop in a board-game skin: each move is sensible, the city fills, and the player made the crowd.

## 3. Sieges, both ways

**Sieges of other towns: a clock and a betrayal deck.** Option A: one roll (today). Option B: a siege clock (Blades, 8 segments for a walled town), filled each season by the army's supply and engines, emptied by sallies and relief. **Option C (pick): B plus the town board.** Each season of siege, one of the town's three houses tests its lean. A house that leans to you can open the gate, as Procles did at Naxos (14.15.2). This uses the town boards that already exist. Rhegium, eleven months (14.108 to 14.112), is the long-clock case: an 8-segment clock that the town's grain empties first.

**Syracuse besieged by Carthage: the city pays, and the player picks which piece.** This is Spire's stress and fallout. In Spire, stress lands in one of five resistances (Blood, Mind, Silver, Shadow, Reputation), and a d10 roll after stress can trigger fallout, minor to severe, which then clears some stress. I could verify the shape but not the exact roll rule, so the d10 detail is unverified. Translated: each siege season, the player assigns the hardship to one Syracuse quarter or token (hunger to the Uprooted, a levy to the citizens, silver from the rich). Each quarter has a fallout track. When it breaks, a defined result plays: a walkout, a gate opened, a riot. The point is the choice of *who suffers*, made every season, in plain sight.

**Syracuse seized by rebels: Root's Revolt.** In Root, the Woodland Alliance revolts in a clearing full of sympathy: "Remove all enemy pieces from the chosen clearing. Then, place the matching base there." Translated: if the army is away and enough grudge tokens sit in Syracuse (resettled Uprooted tokens, families with grudges, the cavalry), the city flips. All your pieces inside are removed except the Island if it is walled. The player must march home and retake it, as at Achradina's gate at midnight (13.113.1). Root also gives the counter: when an Alliance base is removed, its matching supporters are discarded. So retaking the city clears the grudge tokens of that quarter, by killing or banishing (13.113.3), which feeds the next cost.

**Her fate is the cost of being seized.** Plutarch, *Dion* 3 (checked in `sources/plutarch/dion.perrin.txt`): the daughter of Hermocrates "was terribly and outrageously abused in her person by the seditious Syracusans, and in consequence put an end to her own life." Diodorus 13.112.4 says the cavalry plundered his house. The hook: a seizure while the ruler's household is in the city puts a **mark on the household**, warned in advance (the sword-check rule: never random). The personal-cost thread decides what the mark does. I only name it.

## 4. The map remembers: conquest and the cost of tyranny

No morality meter. Three board-game rules carry the feeling instead.

**a. Ruins never flip back (Oath).** At the end of an Oath game, edifices at sites the winner does not rule flip to ruins, and ruined sites are pushed toward the Hinterland in the next game (paraphrased from the Chronicle aid, whose text I could only read in scrambled form). In our game a razed town stays a ruin tile for the whole campaign, and in the chronicle's closing map. Survivors may resettle it (14.78.4), but as a new, smaller town with a new name of its tokens.

**b. Blight cascades, then the island flips (Spirit Island).** In Spirit Island, adding blight to a land that already has blight "cascades": one blight goes to each neighbouring land. When the blight card empties, it flips to its Blighted Island side and more blight is added. Translated, as an **Emptied** marker: each town emptied by resettlement, sale or razing gets one. A second Emptied marker in the same district spreads fear to the neighbours (today's sack already does +1 fear everywhere; this makes it local and visible). When the total reaches a threshold, the **island card flips** to "The island is empty". New rules then apply: less countryside grain, more exile tokens, and Theodorus' speech becomes playable: "we have been enclosed in one city and all the other Greek cities throughout Sicily have been destroyed" (14.66.4). That flip is the Frostpunk moment. It is earned by pieces the player moved, so it cannot feel like a lecture.

**c. Outrage by kind (Arcs).** In Arcs, destroying a city provokes outrage: you discard all resources and Guild cards of that planet type, place an agent on your Outrage slot for it, and ransack the Court. Raiding or taking captives does not. Translated: razing or selling a town puts a permanent marker on your **Outrage row** for its kind: Greek, Sicel or Punic. Each marked kind gives fewer contingents and colder embassies. Arcs draws the line at destroying, not raiding. So should we: ravaging fields is war; emptying a city is outrage.

**Hooks for the sibling threads (names only):** a token's home town becomes a family's grudge; each Outrage marker and each seizure is a candidate scar for the ruler; every token move writes one chronicle line with the town's name and the passage it echoes.

## 5. What should NOT be done

- No morality meter or "tyranny score". The map is the meter.
- No popup per resettled family. One choice per town, one line in the chronicle.
- No scar on a timer that heals quietly. Ruins and Outrage markers stay.
- No new cast of names. Tokens carry the town's name, nothing else.
- No scripted death for the wife. A seizure gives a warned mark; what follows is the personal thread's rule.
- No tuning to make Dionysius' history happen. Count how many towns get emptied across 100 seeds; report it.
- Do not let selling be free silver. If the Sold pile never comes back, it is the "spammed seize" bug again.

## Sources checked (web, 2026-12-18)

- Root, Woodland Alliance Outrage, Revolt, base removal: [Law of Root 8](https://www.therootdatabase.com/law/woodland-alliance/en/)
- Spirit Island cascade: [blight track](https://bfowle.github.io/spirit-island/fundamentals/blight-track.html); Blighted Island flip: [FAQ](https://querki.net/raw/darker/spirit-island-faq/Blighted+Island)
- Oath ruins between games: [Chronicle aid](https://cdn.shopify.com/s/files/1/0106/0162/7706/files/Oath_Chronicle_Aid_web_Nov_23_2021.pdf) (scrambled text, paraphrased); Citizens and Exiles: [Wikipedia](https://en.wikipedia.org/wiki/Oath:_Chronicles_of_Empire_and_Exile)
- Arcs outrage: [Rulespal FAQ](https://rulespal.com/arcs/faq/outrage-when), [campaign rulebook](https://cmckenz87.github.io/ArcsFates/images/rules/Arcs%20Campaign%20Rulebook.pdf)
- Blades in the Dark clocks and heat: [SRD](https://raw.githubusercontent.com/amazingrando/blades-in-the-dark-srd-content/master/Blades-in-the-Dark-SRD.md), [Heat](https://roll20.net/compendium/BITD/Rules:Heat)
- Spire stress and fallout: [review](https://theoneiromancer.bearblog.dev/review-spire-the-city-must-fall/) (exact roll rule unverified)
- Ancient passages: Diodorus as quoted in the brief; Plutarch *Dion* 3 opened in the saved text.
