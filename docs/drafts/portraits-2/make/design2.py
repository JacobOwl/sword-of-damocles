# What each look must keep, and why. Everything not locked here is free: a search (tune.py) picks it so that faces tell
# apart at 64 px. 'reason' speaks only of locked features; notes.md adds the full look from the JSON.
# Always locked: sex, age, skin for Punic and Libyan people. Greeks may be olive or fair.
W = "Herodotus 4.191, Libyans west of the Triton 'wear their hair long on the right side of their heads ... and they paint their bodies with vermilion' (herodotus/libya-4-168-199.godley.txt)"
PRIEST = "Wikipedia, 'Ancient Carthage': priests 'distinguished from most of the population by being clean shaven' (titles/wikipedia-ancient_carthage.txt; modern summary, not about these years)"
EAR = "ANS 1997.9.135, Siculo-Punic tetradrachm of 340 to 320 BC: goddess 'wearing a wreath of reeds, earrings and necklace' (sicily-places/ans-mantis-siculo-punic-all.tsv)"
L = {
 # ---- Carthage ----
 "hannibal": (dict(head="band", headCol="gold", hairCol="white"), "Old general, dead in 406. Gold band because Diodorus' Greek calls him king 'according to the laws' at the time, the same reason Himilcon has one.", "Diodorus 13.43.5, Greek 'κατὰ νόμους τότε βασιλεύοντα' (diodorus/sicilian-wars.greek.txt)"),
 "himilconSon": (dict(head="band", headCol="ochre", beard="none", clothes="sea"), "Young heir of a disgraced father: an ochre band that echoes his father's gold one, a dark cloak (invention), and too young for a full beard.", ""),
 "suniatus": (dict(head="none", clothes="gold"), "The most powerful man in Carthage: no mark of office, a gold cloak for his wealth.", ""),
 "hannoGeneral": (dict(head="helmet"), "A general, so a helmet pushed back (the editor has only the Greek one).", ""),
 "libyanLeader": (dict(hair="long", clothes="s4", head="band", headCol="sand"), "Young rebel with deep brown skin and long locks, as Herodotus describes the farming Libyans. A white cloak and a sand band frame the dark face at small size.", W),
 "carthalo": (dict(head="band", headCol="seaLight"), "Merchant with ships in the western trade: a sea-green band.", ""),
 "sibbolet": (dict(head="sakkos", headCol="gold"), "Trades with Greeks: a Greek woman's hair bag, in gold. The editor gives every woman gold earrings; Siculo-Punic coins show earrings on the goddess.", EAR),
 "maharbal": (dict(head="pilos", headCol="ochre"), "Sent abroad with silver to hire armies: a traveller's felt cap.", ""),
 "adherbal": (dict(head="none", clothes="olive"), "Old landowner with estates in Libya: an olive cloak for the land.", ""),
 "bostar": (dict(head="wreath", headCol="gold", clothes="ochre"), "A suffete of the year: a gold wreath as his sign of office and an ochre cloak (invention).", ""),
 "hasdrubal": (dict(head="wreath", headCol="ochre", beard="none", clothes="s4"), "Priest of Demeter and Kore: clean-shaven, as Carthage's priests were said to be, an ochre wreath for the grain goddesses, a white robe.", PRIEST),
 "synalus": (dict(head="band", headCol="terracotta", clothes="sea"), "Judge of the Hundred who audits generals: a stern red band and a dark sea-blue cloak (invention).", ""),
 "annobal": (dict(head="pilos", headCol="sand"), "Speaker of the craftsmen: a workman's felt cap, like Damon the smith's.", ""),
 "bodostor": (dict(head="none", clothes="greek"), "Speaker of the dockyards: a sea-teal cloak.", ""),
 "zarzas": (dict(hair="long", hairCol="grey", clothes="ochre", head="none"), "First man of a Libyan town: deep brown skin and long locks, as Herodotus describes Libyans; grey hair and beard read clearly on dark skin at small size.", W),
 # ---- Leontini ----
 "leontini-lysimachus": (dict(head="band", headCol="cream"), "First man of Leontini: a cream band of standing.", ""),
 "leontini-thrasydaeus": (dict(hair="long", head="none"), "Exile of Acragas: long locks grown out in exile.", ""),
 "leontini-hippocrates": (dict(head="pilos"), "Refugee of Gela: a traveller's felt cap.", ""),
 "leontini-deinocrates": (dict(head="band", headCol="gold"), "Grain-lord, rich and greedy: a gold band.", ""),
 "leontini-acestorides": (dict(head="pilos", clothes="red"), "Mercenary captain from overseas: a felt cap, as the census gives captains from Greece, and the guard's red cloak.", ""),
 # ---- Catana ----
 "catana-arcesilaus": (dict(head="helmet"), "General of the Catanians who let Dionysius in: a general's helmet.", ""),
 "catana-timocrates": (dict(head="none"), "Harbour-master of Catana.", ""),
 "catana-adranodorus": (dict(head="band", headCol="olive"), "Landowner under Aetna: an olive band.", ""),
 "catana-philistion": (dict(head="none"), "Friend of Rhegium, fiery.", ""),
 "catana-magius": (dict(head="helmet", clothes="red"), "Old captain of the Campanians: a helmet and the guard's red cloak; a short beard or none, as the census gives Campanians. No Greek legend: an Oscan name.", ""),
 "catana-pasiphilus": (dict(hair="long", beard="long", head="none"), "Escaped the sale of his city, grim: hair and beard left uncut.", ""),
 # ---- Naxos ----
 "naxos-procles": (dict(head="band", headCol="gold"), "Commander who sold his city for 'the promised gifts': a gold band.", "Diodorus 14.15.2 (quoted in the town sheet)"),
 "naxos-megacles": (dict(head="none", clothes="olive"), "Leader of the Naxian assembly: the citizens' olive cloak.", ""),
 "naxos-themistus": (dict(head="band", headCol="seaLight"), "Friend of Rhegium across the strait: a sea-green band.", ""),
 "naxos-sikelheadman": (dict(hair="long", head="band", headCol="red", clothes="ochre"), "Sikel headman given Naxos' land: long hair, a red band and an ochre cloak to mark him as not Greek (invention; no source shows Sikel dress). He has no name in the sheet.", ""),
 "naxos-zoippus": (dict(head="pilos"), "A survivor fighting at Mylae: a soldier's felt cap.", ""),
 # ---- Messana ----
 "messana-laomedon": (dict(head="none", clothes="cream"), "Spoke the army home: a plain old man in a cream cloak.", "Diodorus 14.40.4 to 14.40.5 (quoted in the town sheet)"),
 "messana-theodotes": (dict(head="helmet"), "First man and one of Messana's generals: a helmet.", ""),
 "messana-archagathus": (dict(head="band", headCol="seaLight", clothes="gold"), "Shipowner of the strait: a sea-green band and a gold cloak for his money.", ""),
 "messana-micythus": (dict(head="none"), "Italiote, a friend of Rhegium.", ""),
 "messana-polyzelus": (dict(head="band", headCol="cream"), "Led the party that sent its families away: a cream band of standing.", ""),
 "messana-hicetas": (dict(head="wreath", headCol="olive"), "Head of the party of the oracle: a laurel wreath for the god's word (invention).", ""),
 "messana-crinippus": (dict(head="pilos"), "Locrian newly settled in 395: a traveller's felt cap.", ""),
 # ---- Gela ----
 "gela-dexippus": (dict(head="helmet", hair="long", clothes="red"), "Spartan commander: helmet, long hair and a red cloak, the common picture of a Spartan (not checked against a saved source).", ""),
 "gela-thrasybulus": (dict(head="none", clothes="sea"), "Son of a rich man put to death in 405: a dark sea-blue cloak.", ""),
 "gela-archagathus": (dict(head="band", headCol="olive"), "Landowner back from exile: an olive band for his land.", ""),
 "gela-pasiphilus": (dict(head="pilos", clothes="gold"), "Leader of the Geloan people, showy: a workman's cap with a gold cloak.", ""),
 "gela-telines": (dict(head="wreath", headCol="olive"), "Priest of the old temples: a priest's wreath, as the census gives priests.", ""),
 "gela-damarete": (dict(head="veil"), "Widow who led the women to the altars in 405: veiled.", ""),
 # ---- Acragas ----
 "acragas-argeius": (dict(head="helmet", beard="short"), "The general spared because he was 'very much younger': young, in a helmet.", "Diodorus 13.87.5 (quoted in the town sheet)"),
 "acragas-antisthenes": (dict(head="band", headCol="gold", clothes="gold"), "The horse-breeder whose daughter's wedding had eight hundred chariots: old enough for a married daughter, showy in gold.", "Diodorus 13.84.1 (quoted in the town sheet)"),
 "acragas-zoippus": (dict(head="band", headCol="purpleLight", clothes="ochre"), "Collects Carthage's tribute: a lilac band, Carthage's colour. The same band marks Empedion and Crinippus, Carthage's friends.", ""),
 "acragas-megacles": (dict(head="wreath", headCol="olive"), "Heir of Tellias of the wine-cellars, generous: a feast wreath.", ""),
 "acragas-exaenetus": (dict(head="wreath", headCol="olive", beard="none", clothes="s4"), "Olympic foot-race winner of 412: young, beardless, white-robed, a victor's olive wreath (the olive crown is general knowledge, not checked against a saved source).", "Diodorus 13.82.7 (quoted in the town sheet)"),
 "acragas-polyzelus": (dict(head="none", clothes="blood"), "Dionysius' partisan: the ruler's blood-red as his cloak.", ""),
 "acragas-themistus": (dict(head="pilos"), "Leader of the returned people, about 393: a felt cap.", ""),
 # ---- Motya ----
 "motya-daimenes": (dict(head="helmet"), "A Greek who fought for Carthage and was crucified for it: a Greek helmet on Carthage's purple coin.", "Diodorus 14.53.4 (quoted in the town sheet)"),
 "motya-bostar": (dict(head="band", headCol="cream"), "First man of Motya: a cream band of standing.", ""),
 "motya-sibbolet": (dict(head="veil", headCol="cream", clothes="terracotta"), "Widow who runs the dye-works: a cream veil and a red-dyed dress (a lilac one vanished into the purple coin at small size).", ""),
 "motya-carthalo": (dict(head="pilos", headCol="ochre"), "Shipwright of the harbour: a workman's felt cap.", ""),
 "motya-zarzas": (dict(hair="long", head="band", headCol="red"), "Head of a Libyan household: long locks as Herodotus gives Libyans, a red band for their vermilion paint; olive skin, as the census gives half its Libyans.", W),
 # ---- Panormus ----
 "panormus-maharbal": (dict(head="band", headCol="gold"), "First man of Panormus: a gold band.", ""),
 "panormus-bodostor": (dict(head="band", headCol="seaLight", clothes="gold"), "Merchant of the harbour, greedy: a sea-green band, a gold cloak.", ""),
 "panormus-synalus": (dict(head="wreath", headCol="gold", beard="none"), "Priest of Baal: clean-shaven, as Carthage's priests were said to be, with a priest's gold wreath.", PRIEST),
 "panormus-adherbal": (dict(head="helmet", clothes="red"), "Captain of the town's levy: helmet and a red cloak.", ""),
 "panormus-heraclia": (dict(head="sakkos"), "Himeraean widow trading at Panormus: a Greek woman's hair bag.", ""),
 # ---- Aetna ----
 "aetna-theodotes": (dict(head="helmet", clothes="seaLight"), "Cavalryman who fled Syracuse: a helmet, and a blue cloak close to the rich families' sea-blue.", ""),
 "aetna-hippocrates": (dict(head="none"), "Exile who lost his land and left his family in Syracuse.", ""),
 "aetna-thrasydaeus": (dict(hair="long", head="band", headCol="red"), "Young hothead of the exiles: long hair, a red band.", ""),
 # ---- Camarina ----
 "camarina-menes": (dict(head="none", clothes="red"), "Commander who stirred the crowd to stone the generals: a red cloak.", "Diodorus 13.87.5 (quoted in the town sheet)"),
 "camarina-timocrates": (dict(head="band", headCol="s3"), "Rich man who carried his silver out: a silver band.", ""),
 "camarina-lysimachus": (dict(head="pilos"), "Led his people to Leontini: a traveller's felt cap.", ""),
 "camarina-hicetas": (dict(head="helmet", crest="blood"), "Captain of the levy that joined Dionysius first: a helmet with a blood-red crest, the ruler's colour.", ""),
 # ---- Selinus ----
 "selinus-empedion": (dict(head="band", headCol="purpleLight"), "Had 'always favoured the cause of the Carthaginians': a lilac band, Carthage's colour.", "Diodorus 13.59.3 (quoted in the town sheet)"),
 "selinus-deinocrates": (dict(head="band", headCol="s3", clothes="sea"), "Came back with Hermocrates: a sea-blue cloak, close to the colour of Syracuse's rich families.", ""),
 "selinus-philistion": (dict(head="pilos", clothes="olive"), "Farming under the tribute: a farmer's felt cap and an olive cloak.", ""),
 "selinus-adranodorus": (dict(head="helmet"), "Captain of the men who joined Dionysius in 397: a helmet.", ""),
 # ---- Himera ----
 "himera-diocles": (dict(head="band", clothes="olive"), "The people's leader of Syracuse, exiled about 408: the citizens' olive as his cloak.", "Diodorus 13.61.3, 13.75.5 (quoted in the town sheet)"),
 "himera-thrasybulus": (dict(head="helmet"), "Marched with Hermocrates: a helmet.", ""),
 "himera-crinippus": (dict(head="band", headCol="purpleLight"), "Made friends with Himilcon in 396: a lilac band, Carthage's colour.", ""),
 "himera-damarata": (dict(head="veil"), "Widow shipped to Messana in 409: veiled.", ""),
}
