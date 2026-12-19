# Syracuse, the city itself, about 405 to 385 BC

kind: history (the places and what the sources say of them) and invention (every position marked "guessed", every wall line, and every idea in the last section's companion file). Research for later phases (Duet job 19, 2026-12-19). **Nothing here goes into the game.** The plan that goes with this card is drawn by `scripts/draw-syracuse-plan.mjs` into `docs/drafts/syracuse-plan/`:

- `plan.svg` (preview `plan.png`): the whole city with 53 numbered places, a close-up of the Island and Achradina, and the key. Every label is set upright (history) or in italic (invention); every mark is filled (place known on the ground) or hollow (place guessed).
- `plan-405-385.svg` (preview `plan-405-385.png`): the same ground twice, in 405 and about 385.
- `plan-key.json`: the key as data, with each place's sources and coordinates, and every drawn line.
- `matters-on-the-plan.md`: every matter, place and event already in `data/` that happens in the city, and where it sits on the plan.
- `ideas.md`: ideas for how a later phase could use the city, each marked cheap or costly.

## How this was read

Searched, never read whole, in the Phoenician-Punic World repo (read-only). Quotes were opened and copied from these files; passage numbers are the files' own:

- Diodorus, Loeb (Oldfather and others) via LacusCurtius: `sources/diodorus/english/book11.loeb.txt`, `book13.loeb.txt`, `book14.loeb.txt`, `book16-5-20.loeb.txt`; `sources/sicily-tyrants/diodorus-15-13-17.loeb.txt` (15.13.5); the Greek of 15.6 in this repo's `sources/diodorus/book15-6.greek.txt`.
- Thucydides 6.7 to 7.87 (Crawley): `sources/sicilian-wars/thucydides-6-7-7-87.crawley.txt`; 6.3 in `sources/settling-sea/thucydides.crawley.txt`.
- Plutarch (Perrin): `sources/plutarch/dion.perrin.txt`, `lives-carthage.perrin.txt` (Timoleon), `nicias.perrin.txt`.
- Livy 23 to 29 (Foster): `sources/livy/books23-29.foster.txt`.
- Cicero, *Verrines* (Yonge): `sources/sicilian-wars/cicero-verres-2-4-117-119.yonge.txt`, `sources/sicily-tyrants/cicero-verres-2-5-143-148-2-4-115-119.yonge.txt`, `cicero-verres-2-5-90-100.yonge.txt`.
- Strabo 6.2 (Jones): `sources/strabo/strabo-6-2.jones-loeb.txt`. Plato, *Letter* 7 (Bury): `sources/sicily-tyrants/plato-letters-7-8.bury.txt`.
- Archaeology and modern work: Kyle Govan, *Fortifications of Syracuse: Dionysius I, 405 to 396 BCE* (BA thesis, Oregon 2016), `sources/sicily-places/govan-2016-fortifications-syracuse-dionysius-i.txt`, an undergraduate summary of the debate, so the scholars it reports (Winter, Karlsson, Lawrence, Caven, Kern, Holloway, Frederiksen) are cited "via Govan". Valentina Mignosa, *Mobilità, paesaggi urbani e società a Siracusa* (PhD thesis, Ca' Foscari, about 2020), `sources/sicily-places/mignosa-siracusa-paesaggi-urbani-thesis.it.txt`, Italian, searched by word; page numbers are the thesis' printed ones, and the English renderings of it here are mine. Livius.org and Wikipedia pages in `sources/sicily-places/` are marked second-hand wherever used.
- Map data: OpenStreetMap (ODbL) and elevation tiles in `sources/osm/`; Pleiades points in `sources/sicily-places/`.
- Also checked first, as the brief asked: draft PR #138's saved texts (`docs/research/saved-texts/` on its branch). None of them covers the city's places; its notes on Diodorus 15.6 led to the Greek of 15.6 already in this repo.

**Dates.** Diodorus counts by Athenian archon years, which start about midsummer (`docs/research/calendar.md`), so every date below is a range or an "about". **Numbers** are the sources' own; where a source's number is doubted, the doubt is put beside it.

**A stade.** The Loeb note reported by Govan (pp. 11 to 12) makes Diodorus' thirty stades "about three and a half miles", which is about 187 m a stade. Other reckonings run from about 177 to 192 m (general knowledge, unverified here). The plan's scale bar uses about 180 m and says so.

## The city in one paragraph

In 405 Syracuse was an island town, Ortygia, joined to a mainland town, Achradina, with quarters called Tyche and Temenites spreading up toward the plateau of Epipolae, which was open ground. The citadel did not exist: Dionysius lived "in the naval station" (Diodorus 13.96.2). By about 385 he had walled the Island off as his own fortress with its docks, given its houses to his friends and his guard, put about 300 ship-sheds round the Great Harbour, and run a wall round the whole of Epipolae, the longest circuit of any Greek city (Diodorus 15.13.5). The plan shows both states.

## The parts of the city

The sources speak of four or five "cities" in one. Cicero, writing in 70 BC, says Syracuse "may be said to consist of four cities of the largest size" (*Verr.* 2.4.118); Strabo says that "in olden times it was a city of five towns, with a wall of one hundred and eighty stadia" (6.2.4); Plutarch calls it "an assemblage and union of several cities" (*Timoleon* 18). All three are much later than Dionysius. Which parts existed, and under which names, in 405 to 385 is the question below.

### The Island (Ortygia, Nasos) — plan 1

- **The first city.** Thucydides: the founder "began by driving out the Sicels from the island upon which the inner city now stands, though it is no longer surrounded by water: in process of time the outer town also was taken within the walls and became populous" (6.3.2). Livy: "the Island, which they themselves call Nasos" (25.24.8).
- **An island or not?** Thucydides (about 400) says it is "no longer surrounded by water"; Cicero (70 BC) says the Island is "separated from the rest by a narrow arm of the sea" and "again joined to and connected with the other by a bridge" (*Verr.* 2.4.117). Mignosa (p. 52) reads the archaeology so: until the end of the 5th century an embankment joined the island to the shore and parted the two harbours; a little later, perhaps already early in the 4th century, a channel was cut through it and a bridge built. Where that crossing lay is not settled: Polacco, Mirisola and Basile put it under the modern bridge (Mignosa p. 40), "until we have surer archaeological data".
- **The shore has moved.** Mignosa (p. 41), from the geological studies: the sea stands about 5 m higher against this coast than at the founding (about 2 m of rising sea, the rest sinking land), Ortygia was about a third larger, with a north-east part now eroded or drowned, and remains of moles, fortifications and ship-sheds lie under water in both harbours. **The plan draws today's coast** and says so.
- **Temples.** Cicero names two, "one a temple of Diana, and the other ... sacred to Minerva" (*Verr.* 2.4.118). The temple of Apollo stands at the island's north end (plan 6), built about 575 BC by Epicles after the inscription on its step (Livius.org, second-hand); Athena's temple is inside the cathedral (plan 7; Livius.org, second-hand, "may have been erected to celebrate the victory at Himera in 480"). An archaic Ionic temple under the town hall was taken down about 480 (Livius.org, second-hand), so it was gone by 405.
- **Water.** "At the end of this island is a fountain of sweet water, the name of which is Arethusa, of incredible size, very full of fish" (Cicero, *Verr.* 2.4.118; plan 8). Strabo tells the story of the Alpheius under the sea and does not believe it (6.2.4).
- **Who lived there.** Under Dionysius, the tyrant's friends and the guard: he "distributed the dwellings among the common people, except those on the island, which he gave to his friends and the mercenaries" (Diodorus 14.7.5; plan 5). After the first tyrants (466) Mignosa (p. 310) thinks the island emptied of mercenaries and filled again with old citizens.

### Achradina — plan 20

- **The mainland town.** It was fortified by 466: Thrasybulus seized "Achradinê, as it is called, and the Island, which was fortified" (Diodorus 11.67.8); in 461 rebels "seized in the city both Achradinê and the Island, both these places having their own well-built fortifications" (11.73.1).
- **Its gate and its market.** Hermocrates in 408/407 "came to the gate on Achradinê" and was killed in the market-place (13.75.7 to 13.75.8). Dionysius in 405 "arrived at the gates of Achradinê about the middle of the night ... and finding the gate closed, he piled upon it reeds brought from the marshes"; the cavalry "were gathered in the market-place, and there they were surrounded by the mercenaries and shot down to a man" (13.113.1 to 13.113.2). The gate's place is not known (plan 22, guessed on the west side, toward the road from Gela).
- **In Cicero's day** it had "a very large forum, most beautiful porticoes, a highly decorated town-hall, a most spacious senate-house, and a superb temple of Jupiter Olympius", with "one broad unbroken street" and many cross streets (*Verr.* 2.4.119). Livy has a senate house and "the altar of Concord" in Achradina in 214 BC (24.22.1). These are later buildings: Mignosa (p. 146, note) dates the temple of Olympian Zeus in the agora to Hiero II.
- **Its bounds.** Not known. Mignosa (p. 49) argues that floods from the marsh called Syrako kept Achradina further north and west than the modern district of the name.
- **Disagreement: the "suburb of Achradina" and the goddesses' temples.** Diodorus: "Himilcon seized the suburb of Achradinê; and he also plundered the temples of both Demeter and Corê" (14.63.1). Three readings sit side by side:
  1. In or next to Achradina: an excavated sanctuary of Demeter and Kore at Piazza della Vittoria (plan 23) went out of use early in the 4th century, but its offerings were found "neatly stacked, which is not usually a symptom of a ravaged temple", so Govan (p. 15, after Frederiksen) doubts it is Himilcon's temple.
  2. Outside the walls: Polacco, as reported by Mignosa (p. 56), puts Gelon's temples (Diodorus 11.26.7) and the "suburb" out on the Anapus plain toward the Cyane, "about an hour's walk" from the city (plan 24, guessed).
  3. Govan (pp. 13 to 14) raises the possibility that Diodorus made up the assault to give the plague a divine cause. Diodorus himself adds natural causes: crowds, the season, the heat, and a camp that "was marshy and in a hollow" (14.70.4 to 14.70.5).

### Tyche — plan 25

- **By 466 it was a part of the city:** "The Syracusans at the outset seized a part of the city which is called Tychê, and operating from there ..." (Diodorus 11.68.1).
- **Cicero:** "a third city, which because in that district there is an ancient temple of Fortune, is called Tyche, in which there is a spacious gymnasium, and many sacred buildings, and that district is the most frequented and the most populous" (*Verr.* 2.4.119). Livy has the conspirators of 214 ride "across the quarter of Tycha" from the Hexapylon (24.21.7), and Marcellus camp "between Neapolis and Tycha ... virtually cities in themselves" (25.25.5).
- **Its place** is guessed on the terrace north of Achradina, below Epipolae. Whether it lay inside the walls in 405 is not known; in 461 the Syracusans walled off "that part of it which faced Epipolae" (Diodorus 11.73.2), which may or may not be the same line.

### Temenites, later Neapolis — plan 26

- **In 415** the Syracusans "built a wall on to the city, so as to take in the statue of Apollo Temenites, all along the side looking towards Epipolae" (Thucydides 6.75.1). Gylippus in 414 "led off his army to the citadel of the quarter of Apollo Temenites" (7.3.3). Dion entered in 357 "by the Temenitid gate" (Plutarch, *Dion* 29).
- **Neapolis, "New City".** Cicero: "a fourth city, which, because it is the last built, is called Neapolis, in the highest part of which there is a very large theatre", with temples of Ceres and Libera and "a statue of Apollo, which is called Temenites" (*Verr.* 2.4.119); Livy names it for 212 (25.25.5). **When the name and the quarter began is not settled in what was opened.** Livius.org (second-hand) says that under Dionysius "Syracuse now had 60,000 inhabitants and expanded to the Neapolis"; Mignosa (p. 291) thinks the whole citizen bodies moved to Syracuse in the 380s (Caulonia, and perhaps others) can only have been settled "to the north of the city, to enlarge the areas of Tyche and Neapolis". The plan calls it "Temenites (later Neapolis)".
- **The theatre** (plan 27): remains; "dates back to the reign of Hiero I", architect Democopus, enlarged by Timoleon and Hiero II (Livius.org, second-hand). Mignosa (p. 194, after Gentili and Zirone) notes a proposed earlier theatre of the late 6th or early 5th century, without decisive evidence. In the 330s the assembly met in it: Mamercus, tried "before the people", "ran right across the theatre"; Timoleon was carried "to the theatre ... through the market place on a mule-car" for the important debates (Plutarch, *Timoleon* 34, 38).

### Epipolae — plan 35

- **The name and the ground.** "A precipitous spot situated exactly over the town ... the remainder is lofty ground, and falls right down to the city, and can all be seen from inside; and as it lies above the rest the place is called by the Syracusans Epipolae or Overtown" (Thucydides 6.96.1 to 6.96.2). The one easy way up was at the west end: the Athenians in 414 got "up by Euryelus" (6.97.2).
- **Never lived in.** Mignosa (p. 294): "The area of Epipolae was never inhabited during the life of the city", but it joined the city to the country, and after 402, with about ten gates and the Euryalus, it took on new uses: a refuge for the country people in danger, a space the enemy could not use for siege lines, and room for the defenders' own operations, perhaps for cavalry too (pp. 294 to 295, after Beste and Mertens, Nenci and Masturzo).
- **A prison there in 357.** Dion "captured Epipolae and set free the citizens who were imprisoned there" (Plutarch, *Dion* 29); "the Leontines and Campanians who were guarding Epipolae with Timocrates" had left (27).

## The walls, and when each was built

| When (range) | What | Source | Sure? |
|---|---|---|---|
| before 466 | The Island fortified | Diodorus 11.67.8 | history |
| before 461 | Achradina and the Island each with "their own well-built fortifications" | 11.73.1 | history |
| 461 | A wall across "that part ... which faced Epipolae" | 11.73.2 | history; line unknown |
| 415 | A wall taking in Apollo Temenites, "all along the side looking towards Epipolae" | Thucydides 6.75.1 | history; line unknown |
| 414 | The Syracusan single counter-wall up Epipolae; the Athenians' double wall to the Great Harbour | Thucydides 6.103.1, 7.2.4, 7.4.1 | history; not drawn |
| 413 | A Syracusan fort on the hill of Euryelus, taken by Demosthenes | 7.43.3 | history; place on the hill unknown |
| about 404 to 403 | The wall across the Island with high towers; shops and stoas before it; the acropolis and its dockyards on the Small Harbour | Diodorus 14.7.2 to 14.7.3 | history; lines guessed |
| about 403 | "a second wall about the acropolis" | 14.10.4 | history; line unknown |
| about 402 to 401 | The Epipolae wall, north side: "thirty stades in length", "in twenty days" | 14.18.3 to 14.18.8 | history; numbers doubted |
| about 399 to 398 | 160 new ship-sheds round the Great Harbour, 150 repaired | 14.42.5 | history; places guessed |
| about 385 | Dockyards for 200 triremes; "a wall of such size that its circuit was the greatest possessed by any Greek city"; gymnasia by the Anapus; temples | 15.13.5 | history; see the disagreement |
| disputed | Euryalus fort | see below | disputed |

### The Epipolae wall (Diodorus 14.18)

Why: Dionysius, "realizing that in the war with Athens the city had been blocked off by a wall that ran from the sea to the sea, he took care that he should never ... be cut off from contact with the countryside; for he saw that the site of Epipolae, as it is called, naturally commanded the city" (14.18.2). Where: "at the point where there stands now the Wall with the Six Gates. For this place, which faces north, is precipitous in its entirety" (14.18.3 to 14.18.4). How: sixty thousand men from the countryside, a master-builder for each stade and a mason for each plethron, two hundred labourers to a plethron, six thousand yoke of oxen, prizes, and the tyrant hauling stone (14.18.4 to 14.18.7). Result: "the wall was brought to completion in twenty days. It was thirty stades in length ... for there were lofty towers at frequent intervals and it was constructed of stones four feet long and carefully joined" (14.18.8). The full table of quotes is in `great-works.md`.

**The texts and the stones, side by side.**

| Diodorus says | Archaeology and modern work say |
|---|---|
| "twenty days" | Not in twenty days, but quickly; the wall was divided into equal building lots, with quarries all along its line, so it was a perfectly planned work, and Diodorus' account of the organisation fits it (Mignosa pp. 294 to 296, after Beste and Mertens 2015, pp. 255 to 259). |
| "sixty thousand" men | An exaggeration, but "a number not below half, or a little less" (Mignosa p. 295, after Mertens 2004). |
| thirty stades | The north side from the Hexapylon to Euryalus is about that long (Govan pp. 11 to 12). **The plan's line, traced along the plateau's steepest edge in the height data, comes to 5.5 km**, inside the 5.3 to 5.8 km that thirty stades make: a check on the drawing, not evidence. |
| no cost given | Tréziny estimates about 1,700 talents for the Epipolae walls (Mignosa p. 296 n. 710; not opened). |
| one building | Several phases: the first and main one under Dionysius, later ones (perhaps more than one) in Hellenistic times (Mignosa p. 294). The masonry, headers and stretchers in the "chain" technique with bevelled edges, matches Hermocrates' walls at Selinus, about 409 (Govan pp. 15 to 17, after Karlsson). |

### Disagreement: when was the rest of the circuit built?

- **Diodorus:** the north side about 402/401 (14.18), and about 385 "a wall of such size that its circuit was the greatest possessed by any Greek city" (15.13.5). Govan (p. 12) reads 15.13 as the southern side finished in 385.
- **Govan (2016):** building only the north side would have left the plateau open to a besieger in 396; Carthage camped south of the Anapus and invested the city rather than storming it, so the whole circuit, with Euryalus, was probably done by 396 (pp. 11 to 15, 27 to 29). Caven and Kern also put the circuit "by 396" (Govan p. 2).
- **Strabo's length:** "a wall of one hundred and eighty stadia" (6.2.4), about 32 to 34 km. Mignosa (p. 292 n. 698): the walls are "about half" that. The plan's drawn circuit, which is a guess, comes to about 23 km.
- **The game need not choose.** The plan dates the southern side "about 385? or by 396".

### Disagreement: the Euryalus fort (plan 40)

- **What everyone agrees:** the west end of the plateau is its one gentle slope, "the best location to access the plateau" (Govan p. 4), so it needed a fort. Thucydides already has a Syracusan fort there in 413 (7.43.3). Livy calls Euryalus "a hill in the most distant part of the city, facing away from the sea, and commanding the road which leads to the country" (25.25.2).
- **Who built what stands:** a first phase under Dionysius "from 402 to 397", changes by Agathocles in 317 and by Archimedes before 212 (Livius.org, second-hand). Winter's study gives most of it to Agathocles, Karlsson extends that to nearly all the Epipolae works, and Lawrence gave most to Archimedes (all via Govan pp. 2 to 3). Govan argues that the main walls, ditch D, bastion E, gallery 8 and passages 10 and 11 were Dionysius' by 396: a hoard of Mamertine coins was found under wall 24 in a later part of ditch D, so the inner ditch is older than Agathocles; and the fort looks like a bigger copy of Hermocrates' fort at Selinus (pp. 22 to 26). An inscription naming a king (*basileus*) near the outermost outwork points to Agathocles for that part (pp. 19 to 20).
- **Plan:** the site is drawn from OpenStreetMap and labelled "date disputed".

### The Hexapylon and the gates (plan 37, 42)

Diodorus' "Wall with the Six Gates" stood "now", in his own day (14.18.3). In 214 the conspirators rode in "By the Hexapylon after sunset" (Livy 24.21.7); in 212 "Near the Hexapylon there is a postern", and at daybreak "Marcellus burst open the Hexapylon" (25.24.3, 25.24.7). Its place is guessed on the north side above the road down to the coast; the Pleiades point in our saved files is marked "check". Mignosa (p. 293) counts "about ten gates, more or less evenly spaced" on the whole circuit. A gate in the north wall survives under the modern name "Porta Scea" (OpenStreetMap only; plan 42).

## The citadel, and its gate to the Island

- **Built about 404 to 403:** "perceiving that the Island was the strongest section of the city and could be easily defended, he divided it from the rest of the city by an expensive wall, and in this he set high towers at close intervals, while before it he built places of business and stoas capable of accommodating a multitude of the populace. He also constructed on the Island at great expense a fortified acropolis as a place of refuge in case of immediate need, and within its wall he enclosed the dockyards which are connected with the small harbour that is known as Laccium. The dockyards could accommodate sixty triremes and had an entrance that was closed off, through which only one ship could enter at a time" (Diodorus 14.7.2 to 14.7.3).
- **Made stronger after the revolt of 404:** "he built a second wall about the acropolis, constructed war vessels, and also collected a great number of mercenaries" (14.10.4).
- **The gate and the square below it.** "There stood below the acropolis and the Pentapyla a tall and conspicuous sun-dial, which Dionysius had set up" (Plutarch, *Dion* 29; plan 11). So the citadel had a gate-house of Five Gates (the Pentapyla) facing the city, with an open place below it big enough for Dion to harangue a crowd from the sun-dial. In 357 Dionysius II "suddenly opened the gates of the citadel on the Island, and issued forth" (Diodorus 16.11.5).
- **Where exactly:** no remains of the palace or the citadel wall are known. Mignosa (pp. 284 to 285) argues, after Polacco, Mirisola and Basile, that the tyrant's house stood on the isthmus by the Small Harbour's docks, barring the way onto the Island and seen from all Achradina; she notes that "after Timoleon the 'traces' of the tyranny in the urban landscape were wiped out", which may explain why nothing is found. A wall of large blocks in via Iceta may be part of the Dionysian walls that closed the docks (p. 283, after Guzzardi). Dionysian towers have been found in northern Ortygia (Mignosa fig. 35, after Beste and Mertens); Govan (p. 17, after Karlsson) describes towers 1a and 1b on Ortygia with three-step bases about 8.4 m square, flanking an old gate. Whether these are the remains OpenStreetMap calls "Porta Urbica" (plan 9) is not checked. **The plan's citadel outline is a guess** drawn round the isthmus and the excavated ship-sheds.
- **Inside: a house and a garden.** Plato, in about 361 to 360: "I was lodging in the garden adjoining his residence, and out of this not even the doorkeeper would have allowed me to pass without a permit"; later Dionysius II "sent me out of the citadel, inventing the excuse that the women had to perform a sacrifice of ten days' duration in the garden" (*Letter* 7.347, 7.349).
- **Its end.** In 214 "that part of the wall which shut off the Island from the rest of the city by a needlessly strong fortification was thrown down by common consent" (Livy 24.23.4). Timoleon, about 343, had all Syracusans "help in the demolition of the tyrants' bulwarks ... they overthrew and demolished, not only the citadel, but also the palaces and the tombs of the tyrants. Then, as soon as he had levelled off the place, Timoleon built the courts of justice there" (Plutarch, *Timoleon* 22).

## The two harbours and the ship-sheds

- **Two harbours inside the city.** "It has harbours almost enclosed within the walls, and in the sight of the whole city, harbours which have different entrances, but which meet together, and are connected at the other end" (Cicero, *Verr.* 2.4.117). "That town is not closed in by the harbour, but the harbour itself is surrounded" by the city (5.96). Strabo: "On either side of the island of Ortygia is a large harbour; the larger of the two is eighty stadia in circuit" (6.2.4). Thucydides: the Great Harbour's mouth "is nearly a mile wide" (7.59.3; plan 18).
- **The Small Harbour (Laccius, plan 12)** held the navy's arsenal in 413: "forty-five remaining came round from the lesser harbor, where they had their arsenal" (Thucydides 7.22.1). Dionysius enclosed its docks in his acropolis (Diodorus 14.7.3). Mignosa (p. 284, after Mirisola and Polacco) reconstructs it reaching much further west than today, into the marsh. Excavated ship-sheds of the end of the 5th to the start of the 4th century lie in viale Armando Diaz (Mignosa fig. 37, after Basile 2012; plan 13), with older ones of the late 6th to early 5th century in via Vittorio Veneto.
- **The Great Harbour (plan 15)** had "old docks" in 413, with stakes driven in front of them (Thucydides 7.25.5). Dionysius "constructed about the Great Harbour, as it is now called, one hundred and sixty costly ship-sheds, and repaired the one hundred and fifty which were already there" (Diodorus 14.42.5; plan 16, 17). About 385 "he built dockyards with a capacity for two hundred triremes" (15.13.5), place not said. Where the sheds stood round the Great Harbour is not known; the plan guesses the north shore (old) and the west shore (new).
- **The naval station was a place to live.** Dionysius in 405 "took up his quarters in the naval station" (13.96.2); the cavalry found the dockyard guards unaware, "plundered the house of Dionysius which was filled with silver and gold" and abused his wife (13.112.4). Plan 14, guessed by the Small Harbour.
- **Carthage in the Great Harbour, 396.** Himilcon's fleet "put in at the great harbour of the Syracusans ... The result was that the harbour of the Syracusans, despite its great size, was blocked up by the vessels" (14.62.2). He built "three forts along the sea, one at Plemmyrium, one at the middle of the harbour, and one by the temple of Zeus" (14.63.3; plan 51). At Dascon Dionysius' men found "forty ships of fifty oars, which had been drawn up on the beach" and burned them (14.73.2; plan 49).

## The quarries — plan 28, 29

- **A prison since 413.** The Athenian prisoners "were deposited in the quarries" (Thucydides 7.86.2): "Crowded in a narrow hole, without any roof to cover them, the heat of the sun and the stifling closeness of the air tormented them during the day ... each man during eight months having only half a pint of water and a pint of corn given him daily" (7.87.1 to 7.87.2). Diodorus has the assembly vote it (13.19.4, 13.33.1); Plutarch, "Most of the Athenians perished in the stone quarries of disease and evil fare" (*Nicias* 29).
- **Dionysius' prison.** He had the poet Philoxenus led off "εἰς τὰς λατομίας", "to the quarries", for mocking his verses (Diodorus 15.6.2, Greek; English not saved). Cicero: "That prison which was built at Syracuse, by that most cruel tyrant Dionysius, which is called the stone-quarries" (*Verr.* 2.5.143). The game's dinner "Your verses" already uses Philoxenus.
- **In 356** Philistus' body was dragged "through Achradina" and thrown "into the stone quarries" (Plutarch, *Dion* 35, citing Timonides).
- **Which quarry** is not said anywhere opened. The plan draws the quarries OpenStreetMap names (del Paradiso, dell'Intagliatella, Santa Venera, del Casale, Broggi, dei Cappuccini) on the edge between Temenites, Achradina and Tyche. The "Ear of Dionysius" in the Paradiso quarry is a cave "most likely formed out of an old limestone quarry"; the name is Caravaggio's of 1608, and the eavesdropping tyrant is a legend (Wikipedia, second-hand; plan 29). The quarries also gave the stone: the Epipolae wall had quarries all along its line (Mignosa p. 294, after Beste and Mertens).

## Temples and the agora

- **The agora (plan 21)** is where the city's violence happens: Hermocrates killed (13.75.8), the cavalry shot down (13.113.2), Dion encamped (16.10.4), the mercenaries of 356 "after plundering the houses by the market-place set them on fire" (16.20.3). In 399 the "colonnades of the market place" were full of armourers (14.41.6). After 343 it was so empty "that horses were pastured in it" (Plutarch, *Timoleon* 22), and Timoleon was buried there, the place made a gymnasium, the Timoleonteum (39). Its place is not known for certain; Mignosa (p. 194) thinks it "plausible" that the archaic and classical agora lay where the Hellenistic agora and the Roman forum were, and the plan puts it there.
- **Where the assembly met** under Dionysius is not said in what was opened. Dionysius "calling an assembly" in 396 (14.64.5) gives no place; in the 330s it met in the theatre (Plutarch, *Timoleon* 34, 38).
- **Temples outside the walls.** The temple of Olympian Zeus (plan 46) was Himilcon's headquarters in 396 (14.62.3) and a fort (14.63.3), as it had been for the Syracusans in 415 (Thucydides 6.75.1); Thucydides calls the place "the little town of Olympieum" (7.4.6), and Diodorus names a fort "known as Polichna", "little town" (14.72.3; plan 47, guessed). Dionysius' night march of 396 went "passing by the temple of Cyanê" (14.72.1; plan 48).
- **Other temples named in the game's sources** but with no place: the temple of Asclepius whose offerings Dionysius took (Polyaenus 5.2.19, in `events.json`), and the temple of Demeter where he had the women's ornaments brought (Pseudo-Aristotle, *Oeconomica* 2.2.20). Both would sit "in the city, place unknown".

## Water and grain stores

- **Water.** The spring of Arethusa on the Island (Cicero, *Verr.* 2.4.118; Strabo 6.2.4). Underground pipes from the plateau: in 414 the Athenians "destroyed their pipes of drinking-water carried underground into the city" (Thucydides 6.100.1). The Galermi aqueduct still comes out at the Nymphaeum above the theatre and is said to be Gelon's (Wikipedia, second-hand, not checked; plan 30). Mignosa (p. 292) thinks the aqueduct of the first tyrants was enlarged under Dionysius, and that each part of the swollen city had its own water points and grain stalls. The Athenians at Plemmyrium found that "The water which they used was scarce and had to be fetched from far" (Thucydides 7.4.6).
- **Grain stores.** Nothing opened places a granary in 405 to 385. The rebels of 404 cut the tyrant off from the countryside (Diodorus 14.8.1, 14.8.4: "shut off as he now was from access to the countryside"). In 356 "The tyrant's mercenaries, stationed on the acropolis, as their supply of grain failed at this time, were in dire distress" (16.18.2). In 214 the Island had "the public granaries", "walled about with squared stone and made strong like a citadel" (Livy 24.21.11 to 24.21.12; plan 10, guessed, marked later). Himilcon stocked his forts with "wine and grain and all other provisions" (Diodorus 14.63.3).

## Where the guard lived, and where the rich lived

- **The guard.** On the Island: Dionysius gave its houses "to his friends and the mercenaries" (Diodorus 14.7.5). Theodorus in 396: "the acropolis, which is guarded by the weapons of slaves, is a hostile redoubt in our city; the multitude of mercenaries has been gathered to hold the Syracusans in slavery" (14.65.3). In 405 the mercenaries were everywhere: "the city was thronged with mercenary soldiers" (13.96.2). Under Dionysius II Leontines and Campanians guarded Epipolae (Plutarch, *Dion* 27). The keeper of the fortress and treasure was Andron (Polyaenus 5.2.4, in `events.json`). Barracks in the Euryalus fort are of uncertain date (Livius.org, second-hand). **The plan marks the guard on the Island (plan 5).**
- **The rich.** No source opened says where the rich families lived. What there is: in 405 Dionysius "entering the houses of those who were hostile toward him, some of them he killed and others he banished" (13.113.3), and the land of the exiled cavalry went to his friends (14.7.4); in 399 arms were made "in the most distinguished homes" (14.41.6); in 356 the looters went first for "the houses by the market-place" (16.20.3). Mignosa (p. 310) suggests that under Gelon the better quarters were in Achradina near the Island and in Neapolis. **The plan's "the best houses? near the agora" (plan 32) is an invention, set in italic.**

## Not found in what was opened

- The place of the assembly before the 330s; the place of the mint; the gymnasium of Tyche; the temple of Fortune; the gate of Achradina; Gelon's tomb (destroyed by Himilcon, Diodorus 14.63.3: "that of Gelon and his wife Demaretê, of costly construction"); the "middle of the harbour" fort; Labdalum and Syke (Thucydides 6.97.5, 6.98.2; Pleiades has no place for Syke); Trogilus (6.99.1; the Pleiades point in our files is a rough one).
- A population figure for 405 to 385 from an ancient source (Livius.org's 60,000 is second-hand and unsourced).

## To fetch

These are named by the saved texts but not saved. If Jacob can save any, they would firm up the plan:

1. **Beste, H.-J. and Mertens, D., *Die Mauern von Syrakus* (2015).** The architectural study of the Dionysian walls and Euryalus, with the plan (Beilage 1) that Mignosa reproduces; it would replace every guessed wall line. Cited by Mignosa pp. 293 to 296.
2. **Winter, F. E., "The Chronology of the Euryalus Fortress at Syracuse", *American Journal of Archaeology* 67.4 (1963)**, and **Karlsson, L., *Fortification Towers and Masonry Techniques in the Hegemony of Syracuse, 405-211 B.C.* (1992)**: the dating case for Euryalus and the towers (via Govan).
3. **Polacco, L. and Mirisola, R.**, the paleogeographic maps of Syracuse (1994, 1996): the ancient coast, marshes and harbours (via Mignosa figs. 16, 19, 22, 38).
4. **Basile, B., "I neosoikoi di Siracusa" (2002) and Basile 2012**: the ship-sheds of the Small and Great Harbours (via Mignosa).
5. **Diodorus 15.6 in English** (LacusCurtius, Book 15 first page, already on PR #138's fetch list): Philoxenus and the quarries.
6. **Frederiksen, "Archaeology in South Italy and Sicily, 1973-76", *Archaeological Reports* 23 (1976)**: the Piazza della Vittoria sanctuary (via Govan).
7. **A survey of the Dionysian wall line** as GIS or a scanned plan from any open source, to check `northWall` and `southWall` in `plan-key.json`.

## Labels

The places and quotes above are history. These are invention: every position marked "guessed" on the plan, every drawn line (`plan-key.json` gives all lines `kind: invention`), the 396 camp's outline, the guess about the rich, and everything in `ideas.md`.
