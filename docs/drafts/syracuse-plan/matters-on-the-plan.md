# What already happens in the city, and where it sits on the plan

Duet job 19, 2026-12-19. A list of every matter, place and event in `data/` (read only) that happens somewhere in Syracuse itself, and the spot on `plan.svg` where it would sit. Numbers in **bold** are the plan's key numbers (`plan-key.json`). "kind" is the record's own label in `data/`; "spot" says whether the spot is known on the ground, guessed, or not known at all. Research only: nothing here changes the game.

Found by searching every file in `data/` for the city's place words (the Island, citadel, acropolis, harbour, ship-sheds, dockyards, agora, market, assembly, Achradina, Tyche, Epipolae, quarries, temples, gates, granaries, the Anapus and the marsh), then reading each hit. Records that only use the words for other towns (a town's gate in `island-events.json`, Carthage's assembly or harbour) are left out.

## The Island and the citadel (plan 1 to 5, 9, 11)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| offices.json | citadel | the citadel | invention | **3** acropolis and its docks | guessed |
| board.json | citadel | the citadel (the seat) | invention | **3** | guessed |
| actions.json | build | Build (citadel, granary or wall) | invention | citadel **3**; a granary has no known place before 214 (**10** is Livy's for 214); a wall, the Island wall **2** or the outer walls **34** | guessed |
| actions.json | crisisChoice | Decide in the citadel | invention | **3** | guessed |
| crises.json | blockade | The blockade of the Island | history | the Island **1**; the rebels' camp on Epipolae **35** (Diodorus 14.8.1) | guessed |
| crises.json | council | The council in the citadel | history | **3** | guessed |
| events.json | councilOfFriends | Counsel in the Island | history | **3** | guessed |
| events.json | andronTempted | The keeper's confession | history | **3** (the fortress and the treasure on the Island) | guessed |
| commission.json | keeperAndron | Andron keeps the fortress while the ruler is away | history | **3** | guessed |
| events.json | himilconOffer | Carthage's secret offer | history | the silver goes "to the acropolis" **3** (Diodorus 14.75.4); Himilcon's camp **50** | guessed |
| measures.json | islandAlone | The Island for the guard alone | history | **3** and **5** | guessed |
| measures.json | guardHouses | Houses for the guard on the Island | history | **5** | guessed |
| board.json | boardAskCitadel | A favour of the citadel (a house on the Island) | invention | **5** | guessed |
| board.json | boardPetHouses | Houses on the Island (for the guard) | invention | **5** | guessed |
| factions.json | guard | The mercenary guard ("houses on the Island") | invention | **5** | guessed |
| events.json | borrowedSpear | The borrowed spear | history | inside the tyrant's house in the citadel **3** (Plutarch, *Dion* 9) | guessed |
| events.json | barbersBlade | No blade at your throat (the barber in the courtyard) | history | the tyrant's house **3** | guessed |
| events.json | trenchBed | A bed behind a trench | history | the tyrant's house **3** | guessed |
| tyranny.json | trench | The trench round the bed | history | **3** | guessed |
| tyranny.json | strippedKin | Stripped at the door | history | **3** | guessed |
| tyranny.json | ownPrisoner | His own prisoner ("you will not leave the Island") | history | the Island **1** | known |
| events.json | damoclesBanquet | A sword on a horse-hair | history | the tyrant's house **3** (Cicero gives no place; a guess) | guessed |
| events.json | symposiumInsult | Wine at your table | invention | **3** | guessed |
| dinners.json | (switch "dinners") | the dinners | invention | **3** (dinners "in town" are elsewhere, place not known) | guessed |
| exile.json | tighten | Tighten the grip on the city ("the Island and the dockyards") | invention | **3** and the Small Harbour docks **12**, **13** | guessed |
| exile.json | field | Take the field ("leaves the Island to the captains") | invention | **1** | known |
| flavor.json | opening | "as it was seen from the Island" | invention | **1** | known |
| flavor.json | winter1 | "Rain on the Island" | invention | **1** | known |
| flavor.json | tyranny1 | "Citadel, treasury, command" | invention | **3** | guessed |
| presets.json | citadel (first aim) | "build the citadel on the Island" | invention | **2**, **3** | guessed |

Note: a crisis scene's "where" (switch `crisisScenes`) and the citadel seat have no map today; **3** and the sun-dial square below the Five Gates (**11**, Plutarch, *Dion* 29) are the natural stage for them.

## Dionysius' first house: the naval station, 405 (plan 14)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| people.json | dionysius | Dionysius ("Lived in the naval station before the citadel was built") | history | **14** | guessed |
| household.json | unguardedHouse | The unguarded house | history | **14** (Diodorus 13.112.4: the cavalry entered the dockyards and plundered his house) | guessed |
| commission.json | houseSacked | Syracuse's cavalry sacked the absent Dionysius' house | history | **14** | guessed |

## The harbours (plan 12, 13, 15 to 19, 49, 51)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| works.json | fleet | The great fleet (ship-sheds round the Great Harbour) | history | **16**, **17** | guessed |
| actions.json | buildSquadron | Build a squadron ("from the ship-sheds of the Great Harbour") | invention | **16**, **17** | guessed |
| fleets.json | home | Stay in harbour | invention | the Great Harbour **15** | known |
| island-events.json | fleetInTheHarbour | Ships in the Great Harbour | history | **15**; Carthage's forts **51** | known (harbour), guessed (forts) |
| island-events.json | fleetInTheHarbour → fireShips | ships burned in the harbour | history | Dascon **49** (Diodorus 14.73.2) | guessed |
| events.json | grainShip | A grain ship from Egypt | invention | **15** | known |
| events.json | warOnCarthage → plunder | the Phoenician merchants' houses and ships in the harbour | history | **15**; the houses, place not known | known / not known |
| events.json | polyxenusReturns | Thirty ships from the allies | history | **15** | known |
| events.json | storm | A storm off Plemmyrium | invention | **19** | known |
| laws.json | harbourDues | Harbour dues on merchants | invention | **15** (and the Small Harbour **12**) | known |
| secrets.json | thearidesDebts | "debts with the bankers of the harbour" | invention | by the Great Harbour **15**; no source places the bankers | guessed |
| flavor.json | autumn2 | "The last merchantmen of the year crowd the Great Harbour" | invention | **15** | known |
| flavor.json | summer1 | "Dust and chaff blow down to the harbour" | invention | **15** | known |

## The agora and the assembly (plan 21, 27)

Where the assembly met between 405 and 385 is not said in the sources opened (`docs/research/syracuse-city.md`); in the 330s it met in the theatre (**27**, Plutarch, *Timoleon* 34, 38). Every assembly record below sits at "the assembly, place not known: the agora **21** or the theatre **27**".

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| crises.json | unrest | Unrest ("Men gather in the agora and the shops are shut") | history | **21** | guessed |
| events.json | bloodInAgora | Blood in the agora | invention | **21** | guessed |
| events.json | asclepiusOfferings → sell | "Sell the god's offerings in the market" | history (event) | **21**; the temple of Asclepius, place not known | guessed / not known |
| secrets.json | captainGrain | "sells the guard's grain in the market" | invention | **21** | guessed |
| board.json | notable | "talked of in the agora" | invention | **21** | guessed |
| island-events.json | victorsWelcome | A victor's welcome ("in the agora men say...") | history | **21** | guessed |
| flavor.json | spring2 | "Young men drill in the agora" (and the barley of the Anapus plain) | invention | **21**; the plain by **43** | guessed |
| people.json | cavalryLeader | the leader of the exiles at Aetna (grudge: the gate of Achradina and the market-place, 405) | history | the gate **22**, the agora **21** | guessed |
| offices.json, board.json | assembly | the assembly; the leadership of the assembly | invention | assembly, place not known | not known |
| actions.json | proposeLaw, accuseAssembly, swearQuarrel, debateMove | the assembly actions | invention | assembly | not known |
| agendas.json | peoplesAssembly, takePlace | the people's assembly takes the generalship | invention | assembly | not known |
| quarrels.json | office, shame | before the assembly | invention | assembly | not known |
| switches.json | assemblyDebates, quarrels, reckoning | assembly debates | invention | assembly | not known |
| board.json | boardMeasureGrain, boardMeasureAudit, boardMeasurePay, boardMeasureHonour, boardPetTrial, boardRisePlayer, boardAnswerAlly | measures and petitions in the assembly | invention | assembly | not known |
| events.json | theodorusSpeaks | Theodorus speaks for liberty (Dionysius "sailed into the harbour and, calling an assembly", 14.64.5) | history | assembly; the harbour **15** | not known |
| measures.json | theodorus | Theodorus stands up in the assembly | history | assembly | not known |
| events.json | towerSpeech | A voice from a tower | history | assembly (Cicero: he spoke from a tower) | not known |
| events.json | warOnCarthage, promiseComesDue, tinCoinage, demeterOrnaments | votes in the assembly | history / invention | assembly | not known |
| people.json | philistus, theodorus, nicoteles, damon | men of the assembly | history / invention | assembly | not known |

## Achradina, Tyche and Temenites (plan 20, 22, 25, 26, 32)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| events.json | fireAchradina | Fire in Achradina | invention | **20** | guessed |
| measures.json | life (riot) | "Hungry and angry men riot in the Achradina" | invention | **20** | guessed |
| census.json | syracuse-citizens | "a potter of Achradina" | invention | **20** | guessed |
| flavor.json | autumn3, grain2 | taverns and bakers of Achradina | invention | **20** | guessed |
| events.json | harvestArms | The empty houses (Diodorus 14.10.4) | history | the citizens' houses: **20**, **25**, **26** (not the Island) | guessed |
| measures.json | takeArms | Take the citizens' arms at harvest | history | **20**, **25**, **26** | guessed |
| events.json, measures.json | newCitizens | Sharing out the land; New Citizens | history | houses everywhere but the Island (Diodorus 14.7.5) | guessed |
| measures.json | ears, noGatherings | Ears in every street; no clubs or gatherings | history | the whole mainland city | not known |
| events.json | whatTheyHeard | What the musicians hear | history | the city's houses | not known |
| census.json | syracuse-rich | the rich families ("a priest of Demeter's house") | invention | the best houses? **32** (an invention); the priest at **23** or **24** | guessed |
| events.json | carthaginianSilver | silver carried "to {taker}'s house by night" | invention | a rich house **32** | guessed |

## Temples and festivals (plan 6 to 8, 23, 24, 46 to 48)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| island-events.json | goddessesTemple | The goddesses' temple ("the suburb of Achradina", Diodorus 14.63.1) | history | **23** or **24**: the place is disputed (card, "Achradina") | disputed |
| events.json | demeterOrnaments | Demeter's ornaments (her temple) | history | **23** or **24**, or another temple of Demeter | not known |
| events.json | asclepiusOfferings | The offerings of Asclepius | history | not known | not known |
| events.json | omen | A bad omen (at the sacrifice) | invention | not known | not known |
| events.json | festival, poetsVerses | The spring festival; a poet's verses at the festival | invention | the theatre **27**? an invention | guessed |
| flavor.json | spring3 | "Swallows over the spring of Arethusa" | invention | **8** | known |
| island-events.json | plagueInTheirCamp | Plague in the Punic camp (Diodorus 14.70.4 gives the temple as a cause) | history | at Syracuse: the camp **50** by the marsh **45** | guessed |

## The quarries, the prison (plan 28)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| dinners.json | yourVerses | Your verses (Philoxenus and the quarries) | history | **28** | known (which quarry, not known) |
| events.json | pythagoreansPledge, pythagoreansReturn | A friend as pledge; The hour of death ("your prison") | history | the quarries **28** (Cicero, *Verr.* 2.5.143: Dionysius' prison "is called the stone-quarries"); the gate the condemned man returns through is not known | known / not known |

## Epipolae and the great works (plan 33, 35 to 38, 40)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| works.json | epipolae | The Epipolae wall | history | **36** (and the later south side **38**) | guessed line |
| events.json | epipolaeWall | Sixty thousand hands | history | **36** | guessed line |
| tyranny.json | sharesLabour | Shares the labour (Diodorus 14.18.7) | history | **36** | guessed line |
| island.json | syracuse | Syracuse ("its walls grow if you build the Epipolae wall") | history | **36**, **38** | guessed line |
| ground.json | heights | The Epipolae heights | invention | **35** | known |
| flavor.json | winter3 | "North wind across Epipolae. The watch on the walls..." | invention | **35**, **36** | known |
| presets.json | test5, costOfTyranny, nearWarTest | "the new wall runs along Epipolae" | invention | **36** | guessed line |
| works.json | arsenal | The arms workshops (porticoes, temples, gymnasia) | history | **33** (the agora's colonnades **21** and the temples) | guessed |
| events.json | armsWorkshops | The arms workshops | history | **33** | guessed |
| switches.json | greatWorks | Great works | invention | **36**, **33**, **16**, **17** | guessed |

## Outside the walls (plan 43 to 50)

| File | id | Name | kind | Where on the plan | Spot |
|---|---|---|---|---|---|
| ground.json | marsh | Marsh by the harbour (Diodorus 14.70.5) | history | **45** | guessed (today's saltmarsh drawn) |
| events.json | fever | A fever ("the marshes by the Great Harbour") | invention | **45** | guessed |
| ground.json | river | River and plain | history | the Anapus **43** (when the battle is at Syracuse) | known |
| switches.json | groundChoice | The ground and the general | invention | **43**, **45**, **35** when fought at Syracuse | known / guessed |

## What the list shows

- About seventy records already happen in named places in the city. Most cluster in three spots: the citadel (**3**), the agora (**21**) and the assembly, whose place for 405 to 385 is not known.
- Only a handful sit at places known on the ground (the Island, the Great Harbour, Arethusa, Plemmyrium, the quarries as a group). Almost every other spot is a guess, which is fine for a research plan but worth saying if a later phase draws the city.
- One place word in the data runs ahead of the sources: `flavor.json` winter3's "watch on the walls" across Epipolae can show before the Epipolae wall exists. It is invention and harmless, but a later city map would make it visible. Noted here, not changed.
