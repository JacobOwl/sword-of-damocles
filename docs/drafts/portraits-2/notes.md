# Draft portraits, round two: the Carthage cast and the town casts

**2026-12-29:** the 44 town faces went into the older game in PR 162 (`ui/art/town-faces/`). Every man in the reign game already has a painted face in `ui/look/art/men/`, so none of these is needed there. The Carthage cast and the Camarina, Himera, Naxos and Selinus faces aren't used anywhere yet.

Draft only, for Jacob's review. Nothing outside this folder changed: no game code, data, `ui/art/`, editor or scripts. **Every look is invention**: no source describes any of these faces. Same tile settings and coin form as `ui/art/portrait-looks.json`; all face left.

- **76 new faces:** 15 from `docs/drafts/carthage-cast.json` (the five who already have one are left alone: Himilcon, Magon, Hanno the elder, Bomilcar, and Magon's son from round one) and all 61 from `docs/drafts/town-casts.json`. Unnamed people ("Himilcon's son", "the leader of the Libyan rising", "a headman of the Sikels") got faces too, since the game shows them.
- **Open in the editor:** `looks-new.json`. Opening it replaces the cast loaded there; reopen `ui/art/portrait-looks.json` to get the 24 back. Ids are the sheets' own ids.
- **Pictures:** one 192 px WebP per person (`<id>.webp`, tile size 7, transparent outside the coin), `contact-sheet.png` at full size and `contact-sheet-64.png` with every face at 64 px, Carthage's five existing faces beside the new ones.

## Coin colours

- **Carthage, Motya and Panormus:** the editor's "Outsiders and Carthage" coin (Punic purple field, gold ring).
- **The Greek towns:** a bronze coin (field "Bronze, mid", ring "Bronze, light"), the colours the game already gives these towns' families in `src/core/census.ts` (`lookOf`: "the other Greek towns bronze"). The editor has no town faction, so this is the nearest thing to a town colour it has. I tried a darker bronze field: faces stood out more but black hair vanished, so I kept the game's.
- **Clothes vary per person** (the faction coins give everyone cream or sand). That is the main change from round one's method, made so faces tell apart; it's a proposal. Setting `clothes` back to `cream` (Carthage) or `sand` (towns) undoes it.
- **Small colour signs, all invention:** a gold band for a king or a very rich man (Hannibal, as Himilcon in round one), a lilac band (Carthage's colour) for Greeks who serve or befriend Carthage (Zoippus of Acragas, Empedion of Selinus, Crinippus of Himera), blood red (the ruler's colour) for Dionysius' men (Polyzelus of Acragas's cloak, Hicetas of Camarina's crest), the guard's red cloak for hired captains, felt caps for travellers, workmen and overseas captains (as the census gives captains from Greece), wreaths for priests, a victor and a suffete.

## Telling faces apart at 64 px (round one's lesson)

Round one's Carthaginians came out alike, and the darkest skin was hard to read small. What I did:

1. **Fixed what the story needs, then searched the rest.** For each person I fixed only the features with a reason (headwear for a general or a priest, a colour sign, long hair for Libyans). A small search (`make/tune.py`) then picked hair colour, hair style, beard, clothes and cap colours so that people in the same town, in Carthage, or with the same name differ as much as possible, scored on what survives at 64 px: headgear shape, light or dark hair, beard, clothes colour, skin.
2. **Checked side by side at 64 px** (`contact-sheet-64.png`), and changed what still looked alike. Changes that came from looking: brown hair is out for the Greek towns (it disappears into the bronze field); auburn is out for the same reason; Sibbolet of Motya's lilac dress vanished on the purple coin, so it's red; Bostar, Synalus, Himilcon's son, Exaenetus and Zoippus of Acragas got clothes or headwear changed after they read too close to a neighbour.
3. **The closest pairs that remain**, by picture at 64 px within one group: Synalus and Bodostor; Suniatus and Bostar; Carthalo and Bostar; the Libyan leader and Magon (both long black locks). All are about as close as Himilcon and Hanno the elder in the existing set, and each pair differs in headwear or cloak colour. Across towns, Pasiphilus of Catana and Micythus of Messana are the nearest (long locks, long beards).
4. **Deep brown skin:** two new people have it, both Libyans (the census gives half its Libyans deep skin). Each has something light against the face: the rising's leader a white cloak and a sand band, Zarzas grey locks and a grey beard. They still read darker than the rest at 64 px; the editor fix below would help Bomilcar too.
5. **Same names in both sheets:** Bostar, Sibbolet, Carthalo, Zarzas, Maharbal, Bodostor, Synalus and Adherbal each appear in Carthage and in Motya or Panormus as different people. Each pair differs in at least two of age, hair colour, headwear and clothes.

## Editor changes the sources point to (proposed, not made)

1. **Earrings for men.** Plautus' *Poenulus* (Roman comedy, about 200 BC, so later and a joke) mocks Carthaginian men: "they walk around with rings in their ears" (5.2, `sources/language/starks-puny-punic-poen-5.1-5.2.txt`). The editor draws earrings only on women.
2. **A Punic headdress.** Siculo-Punic coins of 320 to 310 BC show a head "wearing an oriental tiara" (ANS 1997.9.139) and "Dido? ... in tiara with stiff radiating pleats" (ANS 1967.152.714), both in `sources/sicily-places/ans-mantis-siculo-punic-all.tsv`. They're goddess or queen heads and later than 405, so this would be a shape to try, not a rule. The editor's only foreign-looking cap is the Greek felt cap.
3. **The long robe without a belt.** Same Plautus scene: "You, who have no belt". The bust shows only the shoulders, so this would mean a different neckline or drape.
4. **Libyan hair.** Herodotus' Libyans shave part of the head: the Macae "shave their hair to a crest" (4.175), the Maxyes wear hair "long on the right side of their heads and shave the left" (4.191) (`sources/herodotus/libya-4-168-199.godley.txt`). A crest or a half-shaved style would set Libyans apart; I used long locks, the nearest the editor has (a head facing left shows its right side).
5. **Deep skin at small size.** A lighter contour or highlight for "Deep brown" skin, so the face doesn't merge with dark hair and the purple field.
6. **A town coin in the editor's faction list** (the bronze coin above), so new town faces can be made from the editor's menu.

## How the pictures were made

No browser could be used here (browser downloads are switched off in this workspace), so, like round one, I ran the editor's own portrait and tile code outside a browser: `make/render.mjs` copies the same pieces out of `tools/mosaic-editor.html` that `scripts/build-mosaic-runtime.mjs` copies, and draws on a Node canvas. Checked against five of the 24: the same look, but the tiles fall a little differently from the editor's own files. For files exactly as the editor makes them, open `looks-new.json` and save all at 192 px as WebP.

`make/` holds the scripts: `render.mjs` (draw), `sheet.py` (contact sheets), `tune.py` with `design2.py` (what each look must keep, and why) and `start.json` (the looks before the search), `dist.py` and `pix.py` (the two likeness checks). Rerunning `tune.py start.json out.json` gives `looks-new.json` exactly.

## Sources opened (JacobOwl/phoenician-punic-world, read-only, 2026-12-19)

- `sources/diodorus/sicilian-wars.greek.txt`: Diodorus 13.43.5, Hannibal "κατὰ νόμους τότε βασιλεύοντα".
- `sources/herodotus/libya-4-168-199.godley.txt`: Herodotus 4.175, 4.191.
- `sources/titles/wikipedia-ancient_carthage.txt`: priests "distinguished from most of the population by being clean shaven" (modern summary, not about these years).
- `sources/sicily-places/ans-mantis-siculo-punic-all.tsv`: ANS 1997.9.135 (earrings and necklace on the goddess), 1997.9.139 and 1967.152.714 (tiaras).
- `sources/language/starks-puny-punic-poen-5.1-5.2.txt`: Plautus, *Poenulus* 5.2.
- Quotes from Diodorus about the town people come from the town sheet itself (`docs/drafts/town-casts.json`).

Not checked against a saved source, and said so in the table: the Spartan red cloak and long hair (Dexippus), and the Olympic olive crown (Exaenetus).

## Everyone, one line each

The Look column is read from `looks-new.json`; the Why column gives only the reason for the fixed features. The rest of each look was picked to keep faces apart.

### Carthage (carthage-cast)

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Hannibal son of Gisco (`hannibal`) | REAL | Carthage, the Elders | old, white long locks, long beard, gold band, vermilion cloak | Old general, dead in 406. Gold band because Diodorus' Greek calls him king 'according to the laws' at the time, the same reason Himilcon has one. | Diodorus 13.43.5, Greek 'κατὰ νόμους τότε βασιλεύοντα' (diodorus/sicilian-wars.greek.txt) |
| Himilcon's son (`himilconSon`) | REAL (no name in the sources) | Carthage, the Elders | young, brown short curls, no beard, ochre band, deep blue cloak | Young heir of a disgraced father: an ochre band that echoes his father's gold one, a dark cloak (invention), and too young for a full beard. | – |
| Suniatus (`suniatus`) | REAL | Carthage, the Elders | grown, brown, thinning, short beard, gold cloak | The most powerful man in Carthage: no mark of office, a gold cloak for his wealth. | – |
| Hanno the general (`hannoGeneral`) | REAL | Carthage, the Elders | grown, grey long locks, full beard, helmet, vermilion crest, sand cloak | A general, so a helmet pushed back (the editor has only the Greek one). | – |
| the leader of the Libyan rising (`libyanLeader`) | REAL (no name in the sources) | Carthage's Libyans | young, deep brown skin, black long locks, short beard, sand band, white cloak | Young rebel with deep brown skin and long locks, as Herodotus describes the farming Libyans. A white cloak and a sand band frame the dark face at small size. | Herodotus 4.191, Libyans west of the Triton 'wear their hair long on the right side of their heads ... and they paint their bodies with vermilion' (herodotus/libya-4-168-199.godley.txt) |
| Carthalo son of Hamilcar (`carthalo`) | INVENTED | Carthage, the Elders | grown, black short curls, long beard, sea-green band, sea-green cloak | Merchant with ships in the western trade: a sea-green band. | – |
| Sibbolet daughter of Hamilcar (`sibbolet`) | INVENTED | Carthage, the Elders | grown, black hair, gold hair bag, sea-green dress | Trades with Greeks: a Greek woman's hair bag, in gold. The editor gives every woman gold earrings; Siculo-Punic coins show earrings on the goddess. | ANS 1997.9.135, Siculo-Punic tetradrachm of 340 to 320 BC: goddess 'wearing a wreath of reeds, earrings and necklace' (sicily-places/ans-mantis-siculo-punic-all.tsv) |
| Maharbal son of Carthalo (`maharbal`) | INVENTED | Carthage, the Elders | grown, black short curls, long beard, ochre felt cap, cream cloak | Sent abroad with silver to hire armies: a traveller's felt cap. | – |
| Adherbal son of Sapho (`adherbal`) | INVENTED | Carthage, the Elders | old, grey, thinning, long beard, olive cloak | Old landowner with estates in Libya: an olive cloak for the land. | – |
| Bostar son of Malchus (`bostar`) | INVENTED | Carthage, the Elders | grown, black short curls, full beard, gold wreath, ochre cloak | A suffete of the year: a gold wreath as his sign of office and an ochre cloak (invention). | – |
| Hasdrubal son of Bostar (`hasdrubal`) | INVENTED | Carthage, the Elders | grown, brown, thinning, no beard, ochre wreath, white cloak | Priest of Demeter and Kore: clean-shaven, as Carthage's priests were said to be, an ochre wreath for the grain goddesses, a white robe. | Wikipedia, 'Ancient Carthage': priests 'distinguished from most of the population by being clean shaven' (titles/wikipedia-ancient_carthage.txt; modern summary, not about these years) |
| Synalus son of Adherbal (`synalus`) | INVENTED | Carthage, the Hundred | old, white short curls, short beard, vermilion band, deep blue cloak | Judge of the Hundred who audits generals: a stern red band and a dark sea-blue cloak (invention). | – |
| Annobal son of Malchus (`annobal`) | INVENTED | Carthage, the people's assembly | grown, brown long locks, full beard, sand felt cap, olive cloak | Speaker of the craftsmen: a workman's felt cap, like Damon the smith's. | – |
| Bodostor son of Bodashtart (`bodostor`) | INVENTED | Carthage, the people's assembly | grown, grey long locks, short beard, teal cloak | Speaker of the dockyards: a sea-teal cloak. | – |
| Zarzas son of Muttines (`zarzas`) | INVENTED | Carthage's Libyans | old, deep brown skin, grey long locks, full beard, ochre cloak | First man of a Libyan town: deep brown skin and long locks, as Herodotus describes Libyans; grey hair and beard read clearly on dark skin at small size. | Herodotus 4.191, Libyans west of the Triton 'wear their hair long on the right side of their heads ... and they paint their bodies with vermilion' (herodotus/libya-4-168-199.godley.txt) |

### Leontini

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Lysimachus son of Hicetas (`leontini-lysimachus`) | INVENTED | Leontini, Sicilian Greek | grown, grey, thinning, long beard, cream band, gold cloak | First man of Leontini: a cream band of standing. | – |
| Thrasydaeus son of Polyzelus (`leontini-thrasydaeus`) | INVENTED | Leontini, Sicilian Greek | grown, fair skin, black long locks, long beard, gold cloak | Exile of Acragas: long locks grown out in exile. | – |
| Hippocrates son of Telines (`leontini-hippocrates`) | INVENTED | Leontini, Sicilian Greek | grown, grey short curls, long beard, grey felt cap, sand cloak | Refugee of Gela: a traveller's felt cap. | – |
| Deinocrates son of Archagathus (`leontini-deinocrates`) | INVENTED | Leontini, Sicilian Greek | old, white, bald on top, short beard, gold band, olive cloak | Grain-lord, rich and greedy: a gold band. | – |
| Acestorides son of Pyrrhicus (`leontini-acestorides`) | INVENTED | Leontini, Greek from overseas | grown, black short curls, short beard, ochre felt cap, brick-red cloak | Mercenary captain from overseas: a felt cap, as the census gives captains from Greece, and the guard's red cloak. | – |

### Catana

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Arcesilaus of Catana (`catana-arcesilaus`) | REAL | Catana, Sicilian Greek | grown, black long locks, short beard, helmet, brick-red crest, gold cloak | General of the Catanians who let Dionysius in: a general's helmet. | – |
| Timocrates son of Zoippus (`catana-timocrates`) | INVENTED | Catana, Sicilian Greek | old, white long locks, long beard, sea-green cloak | Harbour-master of Catana. | – |
| Adranodorus son of Themistus (`catana-adranodorus`) | INVENTED | Catana, Sicilian Greek | grown, fair skin, black short curls, long beard, olive band, brick-red cloak | Landowner under Aetna: an olive band. | – |
| Philistion son of Megacles (`catana-philistion`) | INVENTED | Catana, Sicilian Greek | grown, fair skin, black, thinning, short beard, teal cloak | Friend of Rhegium, fiery. | – |
| Magius son of Vibius (`catana-magius`) | INVENTED | Catana, Campanian | old, white short curls, short beard, helmet, cream crest, brick-red cloak | Old captain of the Campanians: a helmet and the guard's red cloak; a short beard or none, as the census gives Campanians. No Greek legend: an Oscan name. | – |
| Pasiphilus son of Crinippus (`catana-pasiphilus`) | INVENTED | Catana, Sicilian Greek | grown, black long locks, long beard, pale grey cloak | Escaped the sale of his city, grim: hair and beard left uncut. | – |

### Naxos

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Procles of Naxos (`naxos-procles`) | REAL | Naxos, Sicilian Greek | grown, black, thinning, long beard, gold band, cream cloak | Commander who sold his city for 'the promised gifts': a gold band. | Diodorus 14.15.2 (quoted in the town sheet) |
| Megacles son of Theodotes (`naxos-megacles`) | INVENTED | Naxos, Sicilian Greek | grown, black short curls, short beard, olive cloak | Leader of the Naxian assembly: the citizens' olive cloak. | – |
| Themistus son of Lysimachus (`naxos-themistus`) | INVENTED | Naxos, Sicilian Greek | grown, grey short curls, short beard, sea-green band, sand cloak | Friend of Rhegium across the strait: a sea-green band. | – |
| a headman of the Sikels (`naxos-sikelheadman`) | INVENTED (no name in the sheet) | Naxos, Sikel | old, white long locks, long beard, brick-red band, ochre cloak | Sikel headman given Naxos' land: long hair, a red band and an ochre cloak to mark him as not Greek (invention; no source shows Sikel dress). He has no name in the sheet. | – |
| Zoippus son of Philistion (`naxos-zoippus`) | INVENTED | Naxos, Sicilian Greek | grown, grey short curls, short beard, sand felt cap, brick-red cloak | A survivor fighting at Mylae: a soldier's felt cap. | – |

### Messana

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Laomedon of Messana (`messana-laomedon`) | REAL | Messana, Sicilian Greek | old, white long locks, short beard, cream cloak | Spoke the army home: a plain old man in a cream cloak. | Diodorus 14.40.4 to 14.40.5 (quoted in the town sheet) |
| Theodotes son of Deinocrates (`messana-theodotes`) | INVENTED | Messana, Sicilian Greek | grown, grey short curls, full beard, helmet, brick-red crest, sand cloak | First man and one of Messana's generals: a helmet. | – |
| Archagathus son of Timocrates (`messana-archagathus`) | INVENTED | Messana, Sicilian Greek | grown, black short curls, long beard, sea-green band, gold cloak | Shipowner of the strait: a sea-green band and a gold cloak for his money. | – |
| Micythus son of Nypsius (`messana-micythus`) | INVENTED | Messana, Italian Greek | grown, black long locks, full beard, teal cloak | Italiote, a friend of Rhegium. | – |
| Polyzelus son of Thrasybulus (`messana-polyzelus`) | INVENTED | Messana, Sicilian Greek | old, white short curls, short beard, cream band, brick-red cloak | Led the party that sent its families away: a cream band of standing. | – |
| Hicetas son of Pasiphilus (`messana-hicetas`) | INVENTED | Messana, Sicilian Greek | grown, black short curls, short beard, olive wreath, brick-red cloak | Head of the party of the oracle: a laurel wreath for the god's word (invention). | – |
| Crinippus son of Hippocrates (`messana-crinippus`) | INVENTED | Messana, Italian Greek | old, white, thinning, long beard, grey felt cap, gold cloak | Locrian newly settled in 395: a traveller's felt cap. | – |

### Gela

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Dexippus the Spartan (`gela-dexippus`) | REAL | Gela, Greek from overseas (Spartan) | grown, grey long locks, full beard, helmet, brick-red crest, brick-red cloak | Spartan commander: helmet, long hair and a red cloak, the common picture of a Spartan (not checked against a saved source). | – |
| Thrasybulus son of Lysimachus (`gela-thrasybulus`) | INVENTED | Gela, Sicilian Greek | grown, grey long locks, short beard, deep blue cloak | Son of a rich man put to death in 405: a dark sea-blue cloak. | – |
| Archagathus son of Hicetas (`gela-archagathus`) | INVENTED | Gela, Sicilian Greek | grown, grey, thinning, full beard, olive band, vermilion cloak | Landowner back from exile: an olive band for his land. | – |
| Pasiphilus son of Zoippus (`gela-pasiphilus`) | INVENTED | Gela, Sicilian Greek | grown, grey short curls, full beard, ochre felt cap, gold cloak | Leader of the Geloan people, showy: a workman's cap with a gold cloak. | – |
| Telines son of Megacles (`gela-telines`) | INVENTED | Gela, Sicilian Greek | old, white long locks, long beard, olive wreath, cream cloak | Priest of the old temples: a priest's wreath, as the census gives priests. | – |
| Damarete daughter of Polyzelus (`gela-damarete`) | INVENTED | Gela, Sicilian Greek | old, grey hair, cream veil, gold dress | Widow who led the women to the altars in 405: veiled. | – |

### Acragas

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Argeius of Acragas (`acragas-argeius`) | REAL | Acragas, Sicilian Greek | young, black long locks, short beard, helmet, gold crest, cream cloak | The general spared because he was 'very much younger': young, in a helmet. | Diodorus 13.87.5 (quoted in the town sheet) |
| Antisthenes of Acragas (`acragas-antisthenes`) | REAL | Acragas, Sicilian Greek | old, white short curls, full beard, gold band, gold cloak | The horse-breeder whose daughter's wedding had eight hundred chariots: old enough for a married daughter, showy in gold. | Diodorus 13.84.1 (quoted in the town sheet) |
| Zoippus son of Hicetas (`acragas-zoippus`) | INVENTED | Acragas, Sicilian Greek | grown, black, thinning, full beard, lilac band, ochre cloak | Collects Carthage's tribute: a lilac band, Carthage's colour. The same band marks Empedion and Crinippus, Carthage's friends. | – |
| Megacles son of Tellias (`acragas-megacles`) | INVENTED | Acragas, Sicilian Greek | old, grey, bald on top, long beard, olive wreath, brick-red cloak | Heir of Tellias of the wine-cellars, generous: a feast wreath. | – |
| Exaenetus of Acragas (`acragas-exaenetus`) | REAL | Acragas, Sicilian Greek | young, black short curls, no beard, olive wreath, white cloak | Olympic foot-race winner of 412: young, beardless, white-robed, a victor's olive wreath (the olive crown is general knowledge, not checked against a saved source). | Diodorus 13.82.7 (quoted in the town sheet) |
| Polyzelus son of Timocrates (`acragas-polyzelus`) | INVENTED | Acragas, Sicilian Greek | grown, black long locks, short beard, blood-red cloak | Dionysius' partisan: the ruler's blood-red as his cloak. | – |
| Themistus son of Deinocrates (`acragas-themistus`) | INVENTED | Acragas, Sicilian Greek | grown, black long locks, short beard, sand felt cap, olive cloak | Leader of the returned people, about 393: a felt cap. | – |

### Motya

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Daimenes of Motya (`motya-daimenes`) | REAL | Motya, Sicilian Greek | grown, brown short curls, full beard, helmet, cream crest, sand cloak | A Greek who fought for Carthage and was crucified for it: a Greek helmet on Carthage's purple coin. | Diodorus 14.53.4 (quoted in the town sheet) |
| Bostar son of Gisco (`motya-bostar`) | INVENTED | Motya, Punic | old, grey, thinning, short beard, cream band, sand cloak | First man of Motya: a cream band of standing. | – |
| Sibbolet daughter of Adherbal (`motya-sibbolet`) | INVENTED | Motya, Punic | old, grey hair, cream veil, vermilion dress | Widow who runs the dye-works: a cream veil and a red-dyed dress (a lilac one vanished into the purple coin at small size). | – |
| Carthalo son of Malchus (`motya-carthalo`) | INVENTED | Motya, Punic | grown, grey long locks, full beard, ochre felt cap, sand cloak | Shipwright of the harbour: a workman's felt cap. | – |
| Zarzas son of Naravas (`motya-zarzas`) | INVENTED | Motya, Libyan | grown, black long locks, full beard, brick-red band, ochre cloak | Head of a Libyan household: long locks as Herodotus gives Libyans, a red band for their vermilion paint; olive skin, as the census gives half its Libyans. | Herodotus 4.191, Libyans west of the Triton 'wear their hair long on the right side of their heads ... and they paint their bodies with vermilion' (herodotus/libya-4-168-199.godley.txt) |

### Panormus

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Maharbal son of Sapho (`panormus-maharbal`) | INVENTED | Panormus, Punic | old, white long locks, short beard, gold band, cream cloak | First man of Panormus: a gold band. | – |
| Bodostor son of Hasdrubal (`panormus-bodostor`) | INVENTED | Panormus, Punic | grown, grey, thinning, full beard, sea-green band, gold cloak | Merchant of the harbour, greedy: a sea-green band, a gold cloak. | – |
| Synalus son of Bostar (`panormus-synalus`) | INVENTED | Panormus, Punic | old, grey, bald on top, no beard, gold wreath, cream cloak | Priest of Baal: clean-shaven, as Carthage's priests were said to be, with a priest's gold wreath. | Wikipedia, 'Ancient Carthage': priests 'distinguished from most of the population by being clean shaven' (titles/wikipedia-ancient_carthage.txt; modern summary, not about these years) |
| Adherbal son of Malchus (`panormus-adherbal`) | INVENTED | Panormus, Punic | grown, black, thinning, full beard, helmet, gold crest, brick-red cloak | Captain of the town's levy: helmet and a red cloak. | – |
| Heraclia daughter of Crinippus (`panormus-heraclia`) | INVENTED | Panormus, Sicilian Greek | grown, grey hair, ochre hair bag, cream dress | Himeraean widow trading at Panormus: a Greek woman's hair bag. | – |

### Aetna

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Theodotes son of Zoippus (`aetna-theodotes`) | INVENTED | Aetna, Sicilian Greek | grown, black, bald on top, short beard, helmet, white crest, sea-green cloak | Cavalryman who fled Syracuse: a helmet, and a blue cloak close to the rich families' sea-blue. | – |
| Hippocrates son of Polyzelus (`aetna-hippocrates`) | INVENTED | Aetna, Sicilian Greek | grown, grey, thinning, full beard, pale grey cloak | Exile who lost his land and left his family in Syracuse. | – |
| Thrasydaeus son of Megacles (`aetna-thrasydaeus`) | INVENTED | Aetna, Sicilian Greek | grown, black long locks, short beard, brick-red band, cream cloak | Young hothead of the exiles: long hair, a red band. | – |

### Camarina

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Menes of Camarina (`camarina-menes`) | REAL | Camarina, Sicilian Greek | grown, grey short curls, long beard, brick-red cloak | Commander who stirred the crowd to stone the generals: a red cloak. | Diodorus 13.87.5 (quoted in the town sheet) |
| Timocrates son of Theodotes (`camarina-timocrates`) | INVENTED | Camarina, Sicilian Greek | old, white, bald on top, full beard, pale grey band, cream cloak | Rich man who carried his silver out: a silver band. | – |
| Lysimachus son of Thrasybulus (`camarina-lysimachus`) | INVENTED | Camarina, Sicilian Greek | grown, black long locks, full beard, grey felt cap, sand cloak | Led his people to Leontini: a traveller's felt cap. | – |
| Hicetas son of Megacles (`camarina-hicetas`) | INVENTED | Camarina, Sicilian Greek | grown, black short curls, short beard, helmet, blood-red crest, sand cloak | Captain of the levy that joined Dionysius first: a helmet with a blood-red crest, the ruler's colour. | – |

### Selinus

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Empedion of Selinus (`selinus-empedion`) | REAL | Selinus, Sicilian Greek | old, grey long locks, long beard, lilac band, cream cloak | Had 'always favoured the cause of the Carthaginians': a lilac band, Carthage's colour. | Diodorus 13.59.3 (quoted in the town sheet) |
| Deinocrates son of Telines (`selinus-deinocrates`) | INVENTED | Selinus, Sicilian Greek | grown, black short curls, full beard, pale grey band, deep blue cloak | Came back with Hermocrates: a sea-blue cloak, close to the colour of Syracuse's rich families. | – |
| Philistion son of Archagathus (`selinus-philistion`) | INVENTED | Selinus, Sicilian Greek | grown, grey, thinning, short beard, ochre felt cap, olive cloak | Farming under the tribute: a farmer's felt cap and an olive cloak. | – |
| Adranodorus son of Hicetas (`selinus-adranodorus`) | INVENTED | Selinus, Sicilian Greek | grown, grey short curls, short beard, helmet, cream crest, teal cloak | Captain of the men who joined Dionysius in 397: a helmet. | – |

### Himera

| Person | | Faction | Look | Why | Source |
|---|---|---|---|---|---|
| Diocles of Syracuse (`himera-diocles`) | REAL | Himera, Sicilian Greek | grown, grey short curls, full beard, cream band, olive cloak | The people's leader of Syracuse, exiled about 408: the citizens' olive as his cloak. | Diodorus 13.61.3, 13.75.5 (quoted in the town sheet) |
| Thrasybulus son of Philistion (`himera-thrasybulus`) | INVENTED | Himera, Sicilian Greek | grown, black long locks, long beard, helmet, brick-red crest, sand cloak | Marched with Hermocrates: a helmet. | – |
| Crinippus son of Hicetas (`himera-crinippus`) | INVENTED | Himera, Sicilian Greek | grown, black, bald on top, short beard, lilac band, vermilion cloak | Made friends with Himilcon in 396: a lilac band, Carthage's colour. | – |
| Damarata daughter of Megacles (`himera-damarata`) | INVENTED | Himera, Sicilian Greek | old, white hair, sand veil, cream dress | Widow shipped to Messana in 409: veiled. | – |
