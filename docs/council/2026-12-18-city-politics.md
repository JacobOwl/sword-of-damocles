# Deeper city politics: a small circle, ties that matter, heirs, a nemesis you remember, Plato (council, 2026-12-18)

Thread 53. **Built 2026-12-18: the five starred proposals** (Jacob: "Build all 5"), as switches `ties`, `patrons`, `marriageHouses`, `nemesisShown` and `circle`; see `docs/decisions.md`. The rest is still design only. Every rule is a switch, off by default. All numbers are invention. Rules choices stay Jacob's.

**Jacob's words** (reading James Romm, *Plato and the Tyrant*): "this book honestly has a better story ... Dionysus, he got his education by supporting the previous would-be tyrant ... after that guy, you know, tried to sneak in, failed, got killed, Dionysus has barely escaped punishment by pretending to be dead. But then later on, when he was able to take charge, he married that guy's daughter to consolidate support of that faction. That kind of thing's pretty cool." And: "I want the politics, the internal city politics, to be a lot deeper. Interpersonal relationships. We just have to balance that with, you know, not being overwhelmed by, like, 20 different characters whose names you don't remember." Then, of five ideas put to him, "all 5 are good", including succession and rival heirs, a nemesis who remembers ("I thought the Nemesis thing was already supposed to be a thing in the game"), and Plato visiting your court.

**This thread's part** is the internal-politics pillar plus those three ideas. Sibling threads cover the cost of tyranny (your character worsening, the wife's fate as a cost), war and resettlement, and the story and chronicle verdict. Where this doc touches their ground it says so and stops.

**How it was run.** One session, three seats written in turn: a historian (quotes opened this session in the saved texts of the Phoenician-Punic World repo, read-only), a games researcher (designer pages and rulebooks opened this session; anything not opened is marked "from memory, unverified"), and a player seat (Jacob's own test verdicts, from `docs/playtests/` and project notes). History quotes are on the card `docs/research/city-politics.md`.

## In six lines

1. **A circle of seven, not a cast of twenty-five.** Only the people in your circle (and your rivals) get full personalities, a voice and a tie to you. Everyone else is a face in a faction until a deed lifts them in. (King of Dragon Pass's clan ring of seven; the friends Dionysius gathered in 404, Diodorus 14.8.4.)
2. **Ties are objects with a story, not numbers.** "Philistus paid your fine" is a debt you hold and he expects repaid. Marriage, patronage, favours, oaths and feuds are a short list of typed ties you can spend, break or lose. (CK3's hooks, CK2's favours; Diodorus 13.91.4, 13.96.3.)
3. **Marriage swallows a faction, and puts a person in your house.** Marry the fallen man's daughter and his followers become yours; but the bride, her kin and later a second wife are people with their own stake. (Diodorus 13.96.3, 14.44.6 to 14.45.1; Plutarch *Dion* 3.)
4. **The nemesis exists but almost nobody meets him.** It needs a man to survive you twice; in 200 test-5 games it appeared 0.28 times a game over 40 seasons, and Jacob's games ran 6 to 20 seasons. Proposal: mark him at the first survival and let him come back with a memory (Shadow of Mordor).
5. **Heirs by two wives.** The two houses inside your house (Doris's sons, Aristomache's sons and her brother Dion) are a ready-made succession war. The wives fit the 405 to 395 decade; the grown heirs belong to Phase 3, where generations are in scope.
6. **Plato is a mirror, but he came about 388.** His first visit falls outside the Phase 2 decade (Plato, *Letter* 7.324). For Phase 2 the same mirror already exists in Philoxenus (Diodorus 15.6); Plato is proposed as a Phase 3 scene or a labelled what-if.

## What all three seats agreed

- **No people list to read.** Jacob never opened Court or Families in two tests, and read only structured parts (ledger, offices, factions, events, map). So relationships must show up where he already looks: on the seat cards, in matters and scenes, and in one small picture of the circle on the season screen.
- **Few names, used often.** A name earns its place by coming back. Every proposal below reuses the same seven to ten people rather than adding more.
- **Every tie has a reason in words.** "Bound to you: you married his niece, 405 BC." Never "+2 opinion".
- **Relationships must cost.** A tie you can only gain from is a bonus, not a story. Each tie below can be called in, broken, or turned against you.
- **History first, invention labelled.** The Hermocrates arc is the model: a patron who fails, a narrow escape, a marriage that absorbs his faction.

## Where the seats disagreed, and the proposed call

- **How many people in the circle.** Games seat: seven, as King of Dragon Pass. Player seat: five, since Jacob already lost track of fewer. Historian: the sources name about seven around Dionysius at any time (Leptines, Thearides, Polyxenus, Heloris, Philistus, the wife or wives, later Dion). *Proposed: seven seats, of which the game fills five at the start; the other two are earned.*
- **Numbers or words for ties.** Games seat: CK3-style opinion plus hooks. Player seat: no numbers at all. *Proposed: no visible numbers; a tie is a word and a line of reason, and the strength is shown as weak or strong (CK3's own split).*
- **Whether the wives speak.** Historian: Theste's reply to Dionysius is one of the best speeches in the sources (Plutarch *Dion* 21), and Aristomache speaks at Dion's return (*Dion* 51). Player seat: yes, but only in scenes, not as a council voice every season. *Proposed: wives and sisters hold circle seats with their own lines (this also answers the open question from thread 14 about women's council seats).*

---

## Part 1. What the game already has (checked 2026-12-18 on main, `3e6c216`)

Built and on in the test presets (`secondIslandTest`, `nearWarTest`, `test5`):

- **People** (`data/people.json`): each has traits (fixed, from `data/traits.json`: small +1 or -1 on rolls), an ambition, an opinion of *you* from -3 to +3, grudges against you with a reason, kin, and a `married` / `bound` flag. **There is no tie between two other people** except kin and the dinner bonds below. Traits never change.
- **Arrange a marriage** (`src/core/actions.ts`, action `marriage`): a dowry, the house warms by 2 and is "bound to yours"; a rival drops a rank. The spouse is not a person who then does anything.
- **The contested board** (`contestedBoard`, `src/core/board.ts`): seven seats with holders, votes, dug-in track, the ladder of standing and "the rising few". This is the right stage for ties: votes, appointments and losses are where a favour or a marriage should matter.
- **One feud record** (`feud`, `src/core/feud.ts`): a dated record per person, never deleted; a man who survives you twice becomes your Nemesis (rank 4, only one at a time).
- **Your council argues** (`council`, not in any preset) and **Secrets and leverage** (`secrets`, in the presets): CK3-like holds over people.
- **Dinners as the stage** (`dinners`, Workshop only): the only person-to-person ties in the game (friendships and quarrels that change who plotters recruit). Philoxenus and the quarries are there.
- **Quarrels with terms** (`quarrels`): a sworn public oath against a man, with a day.

**The gap, in one line:** the game knows how each person feels about you, but not how they feel about each other, and none of the people close to you (wife, brothers, friends) act as people. That is why the court feels empty and why Jacob skips its page.

### The nemesis: why Jacob hasn't met one

Measured this session: `npm run sim -- --seeds 200 --preset test5 --bot careful` on main. Over 40 seasons: **nemeses 55 in 200 games (0.28 a game)**, enemies made 3.54 a game, political rivals 3.05, Pretenders 0.55. Crashes 0, broken states 0. The man who ended your rule most often was "the brother of Demarchus" (8 games), then Hipparinus (6).

Three reasons it doesn't show in play:
1. **It is slow.** A man must survive you *twice* (escape your guards, live through a failed blow, come home from exile) before he is a Nemesis. Jacob's saves ran 6, about 10 and 20 seasons; most games never get there.
2. **It is a word.** When it happens, one news line says he "is now your Nemesis". He has no face of his own on the season screen, no memory he speaks, and no return scene.
3. **The best candidate is already there and unseen.** "The brother of Demarchus" (invented; Demarchus' execution is history, Diodorus 13.96.3) is the commonest killer in the batch, but he has no name and no scene. He is a nemesis in all but presentation.

Proposal 6 below fixes this without new systems.

---

## Part 2. Proposals (each a switch, off by default)

Cost: **cheap** is data and a small rule on systems that exist; **costly** is a new system or a new screen. Starred are the council's top five.

### ★ 1. The circle (switch `circle`), costly

**What you see.** A ring of seven portraits on the season screen, above the factions: you in the middle, the people closest to you around you. Each portrait shows one word for how they stand with you (Devoted, Loyal, Wary, Bitter, Afraid) and one line on what they want. A line between two portraits shows a tie between them (married, quarrelling, owed). Click a portrait for their card. That is the court; there is no separate list to open.

**Who is in it.** At the start (405): Leptines, Philistus, Heloris, Polyxenus, your wife (Hermocrates' daughter). Two empty seats. A person joins when a deed lifts them in (the rising few already does this for seats; the circle uses the same ladder) or when you marry, adopt or raise them. A person leaves by death, exile, disgrace or betrayal, and the empty seat is visible. King of Dragon Pass tells the player to replace a lost member "as soon as you can"; here an empty seat is a weakness the plotters can see.

**What they do.** Each season one circle member may bring you a matter in their own voice (a petition, a warning, a request for a seat) drawn from what is happening. When you choose an action, members who care say so in one line, as the existing council switch does, and their skill decides how good the advice is.

**From.** King of Dragon Pass / Six Ages: the clan circle "number seven, including a clan chieftain, and are selected by the player"; "the higher the skill ... the better the advice the leader will give"; quirks "will influence their actions as well as their advice, and may trigger unique events" ([Six Ages wiki, Clan Circle](https://sixages.fandom.com/wiki/Clan_Circle), opened). Blades in the Dark: each character picks from a short contacts list "one ... who is a close relationship (a good friend, a lover, a family relation, etc.)" ([Blades SRD](https://raw.githubusercontent.com/amazingrando/blades-in-the-dark-srd-content/master/Blades-in-the-Dark-SRD.md), opened; the matching rival pick was not re-read, from memory). History: in the crisis of 404 Dionysius "gathered together his friends to counsel with them", and Heloris, Polyxenus and Philistus each gave a different answer (Diodorus 14.8.4 to 14.8.5).

**Merges with.** The existing `council` switch (its seats become circle members); "the rising few" (the path in). Replaces the Court page; Families stays for whoever wants it.

### ★ 2. Ties as objects (switch `ties`), costly

A short, fixed list of ties, each with a reason line and a strength (weak or strong):

| Tie | Strong or weak | What it does | Where it comes from |
|---|---|---|---|
| **Blood** | strong | kin back you in crises; the sword check weighs a brother differently | Leptines and Thearides throughout |
| **Marriage** | strong | the spouse's house votes with you on the board; breaks if the spouse dies or is put away | Diodorus 13.96.3 (motive stated: "to make firm the tyranny") |
| **Patron** (he raised you) | strong, decays | he expects a seat; refusing him turns the tie into a grievance | Philistus paid your fine "throughout the whole day" (13.91.4); "Hipparinus put forward Dionysius" (Aristotle, *Politics* 1306a) |
| **Owed favour** (you owe him / he owes you) | weak, spent once | call it in for one vote, one appointment, one marriage acceptance | CK2 Conclave favours; CK3 weak hooks |
| **Oath** | strong until broken | sworn in public, as quarrels are; breaking it is a scene and a scar | Callippus' "great oath" at Demeter's shrine (Plutarch *Dion* 56), already the model for oaths in later.md |
| **Feud** | strong | as now (`feud`), but now drawn on the circle | `src/core/feud.ts` |
| **Friendship / quarrel** | weak | as dinner bonds now, but formed anywhere (shared exile, a battle, a dinner) | `src/core/dinner.ts` |

**The rules.** A strong tie can be used again after a cooldown; a weak one is gone once used (CK3: "weak Hooks are used up once expended, while Strong Hooks only get a cooldown", [dev diary 5](https://forum.paradoxplaza.com/forum/threads/ck3-dev-diary-5-schemes-secrets-and-hooks.1289167), opened). On the board, you can call in a favour to make a holder vote your way for one year, as CK2 lets a liege "call in a favor on a council member to make them vote like you on the council for one year" ([GameWatcher on the Conclave diary](https://www.gamewatcher.com/2016-19-01-dev-diary-for-crusader-kings-ii-conclave-delves-into-council-politics-and-favors), opened). Some people refuse to sit beside others: Republic of Rome's opposed statesmen, whose loyalty "is reduced to 0" when placed in a faction with their enemy ([living rules 1.07.411](https://tlscotarius.github.io/patresconscripti/livingrules_v106a.html), opened). In our game: put Philistus and Leptines' enemies on the same council and one of them sulks.

**Why it helps the cast problem.** Ties are drawn between the same seven to ten people, so each new tie deepens a name Jacob already knows instead of adding one.

### ★ 3. Marriage that swallows a faction (switch `marriageHouses`), cheap

**The history, exactly as Jacob read it.** Dionysius served Hermocrates' return; when it failed and Hermocrates was killed, "some of them who had been severely wounded were reported by their relatives as having died, in order that they might not be given over to the wrath of the multitude. Among their number was Dionysius" (Diodorus 13.75.9). As general, he "straightway married the daughter of Hermocrates ... and gave his sister in marriage to Polyxenus, the brother of Hermocrates' wife ... out of a desire to draw a distinguished house into relationship with him in order to make firm the tyranny" (13.96.3).

**The rule.** When the man who led a faction or a failed bid is dead or gone, his followers are a **leaderless house** (a small group on the faction card: "Hermocrates' men"). A marriage into his house makes them yours: their strength joins your side, and his kin take circle seats. If nobody claims them within a few seasons, a rival may (the same marriage, by him). The marriage brings a spouse who is a person (Proposal 4) and in-laws whose tie to you is only as strong as the marriage: if the spouse dies, the in-laws' tie drops to weak.

**A historical arc it would produce without scripting.** Polyxenus is tied to you twice, as Hermocrates' brother-in-law and as your sister's husband. After your wife's death in 405, one tie breaks. Polyxenus later "was moved by fear to run away and go into exile" (Plutarch *Dion* 21). The rule does not make him leave; it makes it plausible. (The arc is invention built on those two passages.)

**At the 405 start.** You begin already married to Hermocrates' daughter, with "Hermocrates' men" as a strong tie through her. This is cheap: data in `people.json` plus a group on the faction card.

**Optional prologue (out of scope now).** A short scene before 405 where you are Hermocrates' partisan at the gate of Achradina and must choose to fight, flee or play dead (13.75.7 to 13.75.9). Start dates are out of Phase 2, so this is parked in `docs/later.md` unless Jacob changes scope; thread 55 (PR #132) designs it in full as "The follower" opening, 408 to 405.

### 4. The spouse and the sister as people (part of `circle`), cheap once the circle exists

Wives and sisters hold circle seats and speak in scenes. Each has one stake (her house, her children, her brother) and one line of character. Sources:

- **Theste**, your sister, wife of Polyxenus. When he fled, Dionysius "upbraided her because she had been privy to her husband's flight"; she answered that "it would have been well for me to be called the wife of Polyxenus the exile, rather than the sister of Dionysius the tyrant", and he "is said to have admired Theste for this bold speech" (Plutarch *Dion* 21). A ready-made scene: punish her, admire her, or send her after him. Each choice moves a tie.
- **Doris and Aristomache** (from about 398): two wives married "on one day" who sup with him together; "the people of Syracuse wished that their countrywoman should be honoured above the stranger; but Doris had the good fortune to become a mother first" (Plutarch *Dion* 3). Dionysius "accused the mother of his Locrian wife of giving Aristomache drugs to prevent conception, and put her to death" (*Dion* 3). Two houses inside your house: the city favours Aristomache, Locri favours Doris, and every birth is a political event.
- **Hermocrates' daughter** (405): her fate belongs to the cost-of-tyranny thread (Diodorus 13.112.4; Plutarch *Dion* 3). This thread only notes that her death should break the marriage tie (Proposal 3) and leave an empty seat in the circle that everyone sees.

**From.** Suzerain: "Family also plays a prominent role in the story, adding greater personal weight to the player's decisions" ([Wikipedia](https://en.wikipedia.org/wiki/Suzerain_(video_game)), opened). CK3's spouse as a council seat (from memory, unverified).

### ★ 5. Patrons and the debt that sours (switch `patrons`), cheap

**The history.** Philistus paid Dionysius' fine for speaking out and said he would pay it all day (13.91.4); later he "for a long time was commander of the garrison that guarded the citadel" (Plutarch *Dion* 11, via `docs/drafts/rising-cast.md`). Hipparinus was Dionysius' colleague as general (Plutarch *Dion* 3), and Aristotle says "Hipparinus put forward Dionysius" (*Politics* 1306a). Both men raised the tyrant, and both houses became the tyranny's problem: Philistus was exiled about 386 after Leptines gave him his daughter "without so much as telling Dionysius" (*Dion* 11, via the rising-cast draft), and Hipparinus' son Dion overthrew the tyrant's son.

**The rule.** A patron tie starts strong and comes with an expectation (a seat, a marriage, a share). Each year it is not met, the tie weakens one step and the patron's line on his card changes ("He paid your fine. He has not forgotten."). Paid in full, it becomes a lasting strong tie. Ignored to the end, it becomes a feud with a reason the chronicle can tell. Paying a patron with a seat puts a powerful man in it; that is the trap.

**From.** Republic of Rome's loyalty and persuasion: a senator's loyalty is weighed against "the number of Talents in the Personal Treasury of the target Senator" ([living rules 1.07.411](https://tlscotarius.github.io/patresconscripti/livingrules_v106a.html), opened): a rich patron is hard to keep and hard to buy. CK3's "owing" a favour (from memory, unverified).

### ★ 6. The nemesis, made visible (switch `nemesisShown`), cheap

Built on `feud`; changes no rolls at first.

- **Marked at the first survival.** The first time a man survives you, he becomes **Marked**: his portrait moves into a rivals strip beside the circle, with his scar ("the Hunted"), the date, and what you did. He is the face you will see again.
- **He remembers, in his own words.** Each time he returns (from exile, from hiding, at a debate or a blow) he gets one line that names the past: "You sent men to my house in the spring of 404. I was on the roof." Lines are built from his feud record (already dated) and templates, like the chronicle.
- **He climbs while you are busy.** If you leave a Marked man alone, he takes a step a year on the ladder of standing (a seat, a following, a foreign friend), shown on his card. Shadow of Mordor's orcs gain power in the army's ranks when the player is away (described by PC Gamer in the writer's words; the designer's own line is "Sports are designed as systems which generate stories every year", [PC Gamer](https://www.pcgamer.com/shadow-of-mordors-nemesis-system-inspired-by-multiplayer-sports), opened).
- **Name the brother of Demarchus.** Give him an invented name and a portrait, since he is already the commonest killer. Same for "the leader of the exiles at Aetna" (real, but no text names him; an invented name labelled as such).
- **History behind it.** Polyxenus in exile: Croton trusted him "because of his hatred" (Diodorus 14.103.5, via the rising-cast draft). Heloris, once a friend or "adopted father" (14.8.5), was killed about 389 leading Dionysius' enemies (rising-cast draft).
- **Optional second step.** Let the first survival already make him a Nemesis when he is in your circle or bound to you by a tie (betrayal by a friend is faster than hatred by a stranger). That moves rolls, so it is a separate switch, `nemesisFaster`.

### ★ 7. Heirs by two wives (switch `heirs`), costly; Phase 3 for grown heirs

**The history.** "Dionysius had three children by his Locrian wife, and four by Aristomache" (Plutarch *Dion* 6). Doris bore "his eldest son" (*Dion* 3). Dion, Aristomache's brother, was first "honoured because of his sister" and later "beloved by the tyrant for his own sake", with leave to draw on the treasury (*Dion* 4). The courtiers later accused Dion of trying "to divert the power into the hands of the children of Aristomache, who were his nephews and nieces" (*Dion* 7). The tyrant kept his heir "closely shut up at home", where "he made little waggons and lampstands and wooden chairs and tables", "fearing that if he should get wisdom and associate with men of sense, he would plot against him" (*Dion* 9). At the deathbed, "according to Timaeus", the physicians kept Dion away and gave a draught that "made death follow sleep" (*Dion* 6; Plutarch flags it as Timaeus, so it is one voice, not a fact).

**The rule, in two stages.**
- **Phase 2 (fits the decade).** From the double wedding (about 398) the two wives are circle members with houses behind them. Births are events that move ties: a son to Doris pleases Locri and angers the Syracusans who wanted Aristomache honoured; years without a child to Aristomache invite the poison accusation scene (*Dion* 3). No grown heirs yet.
- **Phase 3 (generations are out of Phase 2 scope).** Each heir is raised one of two ways, chosen by you: **shut away** (safe, dull, a weak ruler later; the waggons) or **taught** (capable, but a rival in your lifetime; CK3's education and the heir who wants your seat, from memory, unverified). The heirs' uncles (Dion for Aristomache's line, Locri for Doris's) are ties that act. At your deathbed, a short scene: who is in the room decides who rules.

**From.** CK3 (heirs, education, the partition fear; from memory, unverified). King of Dragon Pass's ring members age and die (opened, above). History as above.

### 8. Plato at court, and Philoxenus now (switch `philosopherAtCourt`), cheap for Philoxenus, costly for Plato

**Dates first.** Plato writes "when I originally arrived at Syracuse, being about forty years old" (*Letter* 7.324). With his birth in about 428 to 427 (general knowledge, not checked in a saved text), that visit falls about 388 to 387, outside the 405 to 395 decade. So Plato himself cannot come in a Phase 2 game without a labelled what-if.

**What his visit was like** (Plutarch *Dion* 5): the talk "turned upon manliness"; when Plato said "tyrants least of all men had this quality" and that "the life of the just was blessed", the tyrant "got exceedingly angry and asked the philosopher why he had come to Sicily". Plato: "to seek a virtuous man". Dionysius: "it appears that you have not yet found such an one". Then he asked the Spartan captain to kill Plato on the voyage "or at all events to sell him into slavery", and Plato was sold at Aegina.

**Proposal.**
- **Phase 2, now: Philoxenus as the mirror.** He is already in the dinners switch (Diodorus 15.6: asked to judge the tyrant's poems, sent to the quarries). Lift him into the circle as a guest for a few seasons, with a recurring question you answer in a scene. Your answers are remembered and read back to you later.
- **Phase 3, or a what-if in Phase 2: Plato.** A guest who stays two or three seasons, brought by Dion (*Letter* 7.328, Dion describing "his own nephews and connections" to win Plato over). Each season one conversation scene with three answers (agree, argue, silence him). At the end, the scene from *Dion* 5: let him go, send him away, or have him sold. Selling him is quiet and cheap now and costs fame across the Greek world later (the friendsAbroad cards remember).
- **Ties to the sibling thread.** What your answers say about you belongs to the cost-of-tyranny thread's "who you are becoming" track, if it builds one. This switch only provides the scenes.

**From.** Suzerain: text conversations with "multiple-choice prompts for how their character might react" ([Wikipedia](https://en.wikipedia.org/wiki/Suzerain_(video_game)), opened). Pendragon's paired traits, "the sum of each Trait pair must always equal 20", a "tug-of-war between virtue and vice" ([Pendragon wiki](https://pendragonwiki.chaosium.com/rules/traits-and-passions.html), opened): a philosopher's question is a roll against such a pair.

### 9. Passions toward people (switch `passions`), cheap

Instead of one opinion number, each circle member has **one passion** about you or someone else: Love, Loyalty, Fear, Envy or Hate, at a strength (Normal, Strong, Consuming). A passion can be invoked in a crisis: a loyal brother's passion can carry him through a battle or a plot; a hateful one can make him strike early. Fail the invocation and the man breaks (sulks, flees, drinks), a Pendragon "Passion Crisis" ("A failure or fumble may subject a knight to several unpleasant states of mind, including Melancholy and Madness", [Pendragon wiki](https://pendragonwiki.chaosium.com/rules/traits-and-passions.html), opened). History hook: Leptines, "in no cowardly fashion, but without prudence" at Catana (14.60.4, via the rising-cast draft), and "ended his life in a blaze of glory" at Cronium (15.17.1, opened).

This also gives the player's own character something to change (your passions shift with what you do), which overlaps the cost-of-tyranny thread; if that thread builds a stress or affliction track for you, this switch should use it rather than duplicate it.

### 10. Suspicion that empties the circle (switch `suspicion`), cheap; shared border with the cost-of-tyranny thread

Aristotle's handbook of tyranny says the tyrant uses "every means that will make people as much as possible unknown to one another (for familiarity increases mutual confidence)" (*Politics* 1313b, opened). Dionysius made his own brother and son strip before entering his room, killed the guard who handed Leptines a spear to draw a map, and slew Marsyas "for having dreamed that he killed him"; he said "he was on his guard against his friends who were men of sense, because he knew that they would rather be tyrants than subjects of a tyrant" (Plutarch *Dion* 9, opened).

**Rule.** New actions under tyranny: *Search those who enter* (your circle members cannot plot in your room, but each tie in the circle weakens a step), *Break a friendship* (end a tie between two others, safer for you, colder court), *Act on a dream* (remove a circle member without proof). Each works. Each empties the ring a little. Over a long reign the circle fills with flatterers: Aristotle again, "tyranny is a friend of the base; for tyrants enjoy being flattered" (*Politics* 1314a, opened). The cost-of-tyranny thread owns how this feels at the end; this thread proposes only the actions and their effect on ties.

---

## Part 3. Keeping twenty names from drowning Jacob

- **The spotlight rule.** At most seven circle seats and three rival portraits are shown. A person outside them appears as "a man of the rich houses" with a face but no name, until a deed promotes him (the rising few).
- **Epithets, not lists.** Every named person has a two-word handle drawn from their record: "Philistus the Paymaster", "Polyxenus the Twice-Bound", "the Marked man of Aetna". The feud switch already makes titles ("the Survivor"); extend it to friends.
- **One picture, not a page.** The circle ring on the season screen replaces the Court page for daily use. Families stays for depth.
- **New people come with a tie.** Nobody enters the circle without a line saying how they connect to someone you already know.
- **Measure it.** Story metrics (PR #118) could count "names that came back": how many named people appear in three or more seasons of a 20-season game. Aim for six to ten, never twenty.

## Part 4. Proposed order (for Jacob to pick)

The council's top five, in build order:

1. **Nemesis made visible** (cheap; fixes something Jacob thought he already had).
2. **Marriage that swallows a faction** (cheap; the Hermocrates arc, and fits 405 exactly).
3. **Patrons and the debt that sours** (cheap; Philistus and Hipparinus are already in the cast).
4. **The circle** (costly; the screen piece that makes the rest visible).
5. **Ties as objects** (costly; the engine piece the circle draws).

Then heirs (the two wives in Phase 2, grown heirs in Phase 3), Philoxenus now and Plato later, passions, suspicion.

## Scope check

Phase 2's scope already has "about 25 people with traits, ambitions, money, relationships and grudges". Ties, the circle, patrons, marriage houses, the visible nemesis, the two wives and Philoxenus fit inside that line. **Out of scope until `docs/scope.md` changes:** grown heirs and succession (generations are cut), Plato's own visit (after 395), and the pre-405 prologue (choosing the start date is cut). Those are parked in `docs/later.md` with this doc as the reference.

## Questions for Jacob

1. Which of the five starred proposals do you want built first, and should they go into the next test preset?
2. Seven circle seats, or five?
3. Plato: a labelled what-if in the Phase 2 decade, or wait for Phase 3?
4. Should wives and sisters have council lines every season, or only scenes?
