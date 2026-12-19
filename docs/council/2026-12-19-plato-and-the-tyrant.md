# Lessons from *Plato and the Tyrant*, chapter "Adamantine Bonds"

Thread 65, 2026-12-19. **A design note, nothing built.** Jacob photographed nine pages of James Romm's *Plato and the Tyrant* (pages 62 to 67 and 71 to 72, from the chapter "Adamantine Bonds") and asked: "What lessons can our game take from this". Then: "Write the design note".

The book's footnotes are not in the photos, so every story below was traced back to its ancient passage in the saved texts. Where I could not find it, the note says "not found in saved texts". Each game shape is marked *invention*, with the game or passage it borrows from.

## The short answer

**The game already has most of these stories, but as single events. The book's real lesson is how they connect.** Romm's chapter reads Dionysius' anecdotes through Plato's *Republic*: the tyrant needs war, needs money, needs to remove the best men, and needs to suspect everyone, and each need feeds the next. In the game, the barber, the trench round the bed, the ball game, Marsyas' dream, Andron, the tin coins, Demeter's ornaments, the report of your death, the man with the secret and Theodorus' speech are all already events. Each one is a single choice that comes and goes.

So this note proposes very few new anecdotes. It proposes five links between them:

1. **War keeps you in power**, so winning it is dangerous, above all a victory won without you.
2. **Every money trick spends your word**, and the bill comes later.
3. **Purging the best leaves you with worse men.**
4. **Every test of loyalty also catches loyal men.**
5. **The guard has a face and a master**, and at the decisive moment the guard's captain is the swing vote.

Three of these answer the fresh-eyes playtest of test 5 (`docs/playtests/2026-12-19-fresh-eyes-test5/findings.md`): the war "barely happens unless you go looking for it"; the guard "decided all three games" and nobody found "the lever that would calm it down"; and the game felt too easy.

## What the pages hold, and where each story stands

| Story on the pages | Ancient source | Found in saved texts? | In the game now | Likely legend? |
|---|---|---|---|---|
| Plato's spiral: spare the people, then tax them, then turn the guard on them (p. 62) | Plato, *Republic* 8.567a, 8.568d to 8.569c | Yes | No | No (it is theory, aimed at Dionysius) |
| Temples robbed with jokes: the Locri winds, Zeus' cloak, the auction and recall (p. 62) | Cicero, *On the Nature of the Gods* 3.83 to 3.84 | Yes (Yonge's chapter XXXIV) | The auction and recall only, as `asclepiusOfferings` (from Polyaenus 5.2.19) | Probably embroidered; Cicero tells it as a moral example |
| Taxes that took all a man owned in five years (p. 62) | Aristotle, *Politics* 5.1313b | Yes | Yes, "the five-year tax" in the tyrant's book (`tyrantsBook`) | No |
| Tin (the book says bronze) paid out as silver by vote (p. 62) | Pseudo-Aristotle, *Economics* 2.2.20 | Yes | Yes, `tinCoinage`; also thirty matters no. 5 | Partly: coins of the type survive (the book's photo, p. 63) |
| The forced loan repaid in drachmas stamped at double value (p. 62 to 63) | Pseudo-Aristotle, *Economics* 2.2.20 | Yes | No | Possible; the book cites coins as well |
| The tyrant must purge "who is brave ... wise ... rich" (p. 63) | Plato, *Republic* 8.567b to 8.567d | Yes | No | No (theory) |
| Plato sold as a slave (p. 63) | Diogenes Laertius 3.19; Plutarch, *Dion* 5 | Yes, both (`diogenes-laertius-lives-3-17-23.hicks.txt`; *Dion* in the website repo) | No (after the game's decade) | The sources disagree on who sold him |
| The tablets of Aeschylus and Euripides (p. 64) | Not named on the pages (the book says "two reports") | Not found in saved texts | No | Unknown |
| Philoxenus' letter of one repeated "o" (p. 64) | Not named on the pages | Not found in saved texts | Philoxenus and the quarries is in the dinners (`yourVerses`), from Diodorus 15.6 (Greek) | The proverb is late; the story may be made up to explain it |
| Antiphon: the best bronze is the tyrant-slayers' statues; flogged to death (p. 64) | Not named on the pages | Not found in saved texts | No | Unknown |
| The courtesans who spied, then were tortured (p. 64) | Aristotle, *Politics* 5.1313b; Polyaenus 5.2.13 | Yes, both | Yes, "what the musicians hear" | No for the spies; the torture is Polyaenus only |
| The iron speculator sent away (p. 64 to 65) | The book cites Aristotle | Not found in saved texts (the saved *Politics* files are books 3 to 6) | No | Unknown |
| Drunkards promoted; "someone who's hated more than I am" (p. 65) | Not named on the pages | Not found in saved texts | No | The book says "is said to" and "reportedly" |
| Dion valued within the family (p. 65) | Romm's own reading | Not checked | Dion is in the cast data | Not a story, a judgment |
| The barber's coal, the daughters who shaved him (p. 65) | Cicero, *Tusculan Disputations* 5.58; Plutarch, *Dion* 9 | Yes, both | Yes, `barbersBlade` and a scar | The book: "some of these anecdotes may be apocryphal" |
| Kin stripped at the door; Leptines' borrowed spear (p. 66) | Plutarch, *Dion* 9 | Yes | Yes, `borrowedSpear` and the scar "stripped at the door" | Possibly |
| The trench and the bridge round the bed (p. 66) | Cicero, *Tusculan Disputations* 5.59 | Yes | Yes, `trenchBed` and a scar | Possibly |
| The ball game: "you trust your life with him" (p. 66) | Cicero, *Tusculan Disputations* 5.60 | Yes (Yonge does not name the young man; the book calls him Leon) | Yes, `ballGameJoke` | Possibly |
| Marsyas killed for a dream (p. 66) | Plutarch, *Dion* 9 | Yes | Yes, `marsyasDream` | Possibly |
| The woman of Himera's dream of the red-haired man (p. 66 to 67) | Timaeus, says the book | Not found in saved texts | No | Very likely; a prophecy told after the fact |
| The man with the secret for finding plots (p. 67) | Polyaenus 5.2.3 | Yes | Yes ("the man with the secret") | Possibly |
| Andron, who did not report the offer at once (p. 67) | Polyaenus 5.2.4 | Yes | Yes, `andronTempted` | Possibly |
| The report of his death, and who celebrated (p. 67) | Polyaenus 5.2.15 (killed on the voyage) and 5.2.16 (feigned illness) | Yes | Yes, "a report of your death" | Possibly |
| The blank sealed tablets for the captains (p. 67) | Polyaenus 5.2.12 | Yes | No | Possibly; Polyaenus tells a similar story of Himilcon (book 5, Himilco 2) |
| The heir kept shut away (p. 67) | Plutarch, *Dion* 9 | Yes | Proposed (the scar "the heir among toys") | No |
| The prophecy of "his betters": he held back from victory (p. 71) | Diodorus 15.74.3 | Yes | Proposed, not built (`docs/research/customs.md` no. 5) | Diodorus tells it as a story; Romm: "whether by way of accusation or excuse is unclear" |
| The war with Carthage kept going on purpose (p. 71) | Plato, *Republic* 8.566e; Aristotle, *Politics* 5.1313b; Diodorus 14.68.1 | Yes | No (war is a choice the player makes or skips) | It is an accusation, made by enemies |
| The fleet wins without him; the city talks of revolt (p. 71) | Diodorus 14.64.1 to 14.64.4 | Yes | No (Theodorus' event fires on war or the clock, not on a victory) | No |
| Theodorus' speech; Pharacidas the Spartan decides it (p. 72) | Diodorus 14.64.5 to 14.70.3 | Yes | Yes, `theodorusSpeaks`; also `reckoning` and `theodorusMirror` read your own record back | It is a speech written by a historian (likely from Timaeus) |

So 22 of the 28 stories with an ancient source are in the saved texts (Dion's place in the family is Romm's own judgment, not a story). The six not found are the Aeschylus tablets, Philoxenus' letter, Antiphon, the iron speculator, the promoted drunkards, and the woman of Himera. They are listed at the end as texts to save. None of them should enter the game as history until a passage is saved.

---

## Lesson 1. War keeps you in power, so winning is dangerous

**The story.** In 396 Dionysius was away with the fleet's escort when the Syracusans, left to themselves, beat a Carthaginian squadron. Proud that they had won "without his presence", they talked of deposing him; at the assembly Theodorus said the tyrant was "as wary of peace as he is of war".

**The sources.**
- The victory: "thinking how often Dionysius had met defeat, whereas they, without his presence, had won a victory over the Carthaginians, they were now puffed up with pride. And as they gathered in groups they talked together about how they took no steps to end their slavery to Dionysius ... for up until then they had been without arms, but now because of the war they had weapons at their command" (Diodorus 14.64.3 to 14.64.4).
- Victory no better than defeat: "no one of us faces battle with good courage so long as victory differs not a whit from defeat; for if conquered, we shall have to obey the commands of the Carthaginians, and if conquerors, to have in Dionysius a harsher master than they would be" (14.65.2).
- Why he fears peace: "he believes that, as matters stand, the Syracusans, because of their fear of the enemy, will not attempt anything against him, but that once the Carthaginians have been defeated they will claim their freedom, since they will have weapons in their hands" (14.68.1). Theodorus then lists the chances Dionysius let slip, at Panormus, Messana and Catana (14.68.5 to 14.68.7).
- The theory behind it: once the tyrant is settled, "in the first place he is always stirring up some war so that the people may be in need of a leader" (Plato, *Republic* 8.566e); "the tyrant is a stirrer-up of war, with the deliberate purpose of keeping the people busy and also of making them constantly in need of a leader" (Aristotle, *Politics* 5.1313b).
- The excuse: he had an oracle that he would die when he had conquered "his betters"; taking them to be the Carthaginians, "he was accustomed to withdraw in the hour of victory and accept defeat willingly" (Diodorus 15.74.3).
- How he kept the citizens' arms in check: after disarming them, he handed out weapons a hundred stades from the city before a battle, and "before they re-entered the city ... the men were ordered to ground their weapons, which were carried away and kept under guard" (Polyaenus 5.2.14).

**Legend?** The victory and the speech are Diodorus' narrative (likely from Timaeus, who hated tyrants). That Dionysius stalled the war on purpose is an enemy's accusation; the oracle is a story. Show both readings.

**Status.** **New**, and it **fixes a playtest finding** (war barely happens). Today war is something the player declares or avoids, and peace is a small reward ("peace for two silver"). Nothing makes a victory risky, and nothing makes war attractive for its own sake.

**A possible game shape** (*invention*, from the passages above and two rules of Republic of Rome, `docs/research/games-library/republic-of-rome.md`: unrest rises for every war left unfought (no. 3), and a commander who won a land victory must lay down his command or revolt, so "the man you sent to win your war becomes the biggest threat to you the moment he wins" (no. 7)):
- **Fear of the enemy holds the city.** While Carthage is at war with you or has landed, plots among the citizens and the rich are weaker. When peace comes, that help ends at once, and the citizens remember they want their freedom. This gives the tyrant a reason to want war (Plato, Aristotle) and makes peace a test, not a prize.
- **Victory without you.** When a battle by land or sea is won by an army or fleet you did not lead, the citizens' mood rises, but so does their boldness: the commander gains a following, and within a season or two Theodorus can stand up, with this victory as his best argument. This joins the war council's idea "the victorious general" (`docs/council/2026-12-19-war-battles.md`, no. 4) and gives it a reason from history.
- **The arms at the gate.** After each campaign with a citizen levy, one choice: take the weapons back at the gate (fear grows, as with the `twoBonds` switch, and the citizens sour), or let the men keep them (goodwill grows, and a rising has arms). A small, recurring, heavy choice, from Polyaenus 5.2.14.
- **Holding back.** At the moment a battle could become a rout, you may let the enemy go (the prophecy, or plain calculation). Carthage stays in the war, so the city's fear holds, but each time is written in your record, and Theodorus reads it out, as he named Panormus, Messana and Catana (14.68.5 to 14.68.7). This works with `reckoning`, which already reads your own record back.
- **The cost so war does not become free.** Plato's war-taxes (*Republic* 8.567a): every season of war raises the tax clock. That keeps the game from becoming easier.

## Lesson 2. Every money trick spends your word, and the bill comes later

**The story.** Dionysius raised money by robbing temples with a joke, by tin coins voted to be silver, by a collection returned once so that the second collection would be trusted and kept, and by repaying a loan with drachmas stamped at double value. Plato predicts the order: the temples first, then the property of the men he destroys, and at last the common people, who then try to throw him out.

**The sources.**
- The order of payment: "if there are sacred treasures in the city he will spend these as long as they last and the property of those he has destroyed, thus requiring smaller contributions from the populace. But what when these resources fail? ... the people which begot the tyrant will have to feed him and his companions" (Plato, *Republic* 8.568d to 8.568e). Then the people protest, and the tyrant will "use force against his father ... after he has once taken from him his arms" (8.569b).
- The collection returned, then kept: he asked for two staters a head, returned it, "In this way he won the confidence of the citizens; so that when he again asked for money, they contributed in the expectation that they would receive it back. But this time he kept it" (Pseudo-Aristotle, *Economics* 2.2.20).
- The double drachma: he borrowed from the citizens; when they asked for it back, "he bade each bring him, under pain of death, whatever silver he possessed. This silver when brought he coined into drachmae each bearing the face value of two: with these he repaid the previous debt and also what had just been brought in" (*Economics* 2.2.20).
- Tin: "he minted a coinage of tin ... The citizens perforce voted that everyone should regard as silver, and not as tin, whatever he received" (*Economics* 2.2.20). The book says bronze and shows a bronze coin; the saved translation says tin.
- The herds: he promised no tax on new herds until a date, then taxed them; "The citizens were angry at being thus deceived, and proceeded to kill and sell their beasts" (*Economics* 2.2.20).
- The temples: after robbing Persephone's temple at Locri, "See, my friends, what favorable winds the immortal Gods bestow upon church-robbers"; he took the golden mantle from Olympian Zeus, saying it "was too heavy in summer and too cold in winter", and put a woollen cloak on the statue; then he sold the temple goods by the crier and ordered every buyer to give them back, "Thus to his impiety towards the Gods he added injustice to man" (Cicero, *On the Nature of the Gods* 3.83 to 3.84, Yonge's chapter XXXIV, saved in the website repo at `sources/religion/cicero-nd-book3-yonge.txt`). *Economics* 2.2.41 tells a version where the images get "robes of white linen" instead.
- The total: "in five years men had contributed the whole of their substance" (Aristotle, *Politics* 5.1313b).

**Legend?** The *Economics* is a collection of tricks written to be clever, and the double drachma may be tidied up. Cicero's temple jokes are told to make a moral point. The five-year tax is Aristotle's own example. The tricks are plausible as a pattern even if each one is embroidered.

**Status.** **Extends** what is built. The game has the five-year tax and the property of the condemned as measures (`tyrantsBook`), the purse that runs dry (`purseDry`), `tinCoinage`, `demeterOrnaments`, `asclepiusOfferings`, and thirty matters no. 3 to no. 7 (the returned collection, the orphans, the tin, the herds, the altars). What is missing is a link between them: each trick stands alone and pays in silver and a mood that recovers. The double drachma and the temple jokes are new.

**A possible game shape** (*invention*, from the "won the confidence ... this time he kept it" line, and Frostpunk's promises and laws that cannot be taken back, `docs/research/games-library/frostpunk.md` no. 1; the card marks promises as from memory):
- **Your word.** One plain word for how far the city believes your promises: *trusted*, *doubted*, *disbelieved*. Every trick that works by a promise (a loan, a collection, a tax holiday, a decree that tin is silver) spends it. While you are trusted, a trick pays in full; doubted, half; disbelieved, the city hoards and pays nothing, and every promise you make (including Theodorus' "promise to lay down your power") is believed by no one.
- **The double drachma** as a new matter: a loan falls due; repay it honestly (silver), repay it in double-stamped coin (both debts cleared, your word falls two steps, the rich remember), or default.
- **Plato's ladder.** The sources of money come in Plato's order: sacred treasures, then the condemned, then the people. When the first two are spent, taxing the people is the only road, and that road ends with the people disarmed (8.569b). Each rung can be a step in the tyrant's book.
- **The joke as a choice.** Robbing a temple lets you choose to say something: the jest (the rich laugh, the pious never forget) or silence. The chronicle keeps the line. Pure flavour, cheap.

## Lesson 3. Purging the best leaves you with worse men

**The story.** Plato says the tyrant must find out who is brave, proud, wise and rich and become their enemy "until he purge the city", the opposite of a doctor's purge. Romm adds that Dionysius promoted drunkards and gamblers, and said of a villain he raised that he wanted someone hated more than he was; yet inside his family he kept capable men like Dion.

**The sources.**
- The purge: "He must look sharp to see, then, who is brave, who is great-souled, who is wise, who is rich and such is his good fortune that, whether he wishes it or not, he must be their enemy and plot against them all until he purge the city. A fine purgation, he said. Yes, said I, just the opposite of that which physicians practise on our bodies. For while they remove the worst and leave the best, he does the reverse" (Plato, *Republic* 8.567c). Before it: "the tyrant must do away with all such if he is to maintain his rule, until he has left no one of any worth, friend or foe" (8.567b).
- What is left: the necessity "which bids him dwell for the most part with base companions who hate him, or else forfeit his life" (8.567d).
- In Dionysius' own words: "he was on his guard against his friends who were men of sense, because he knew that they would rather be tyrants than subjects of a tyrant" (Plutarch, *Dion* 9). Aristotle makes it a rule: "it is a mark of a tyrant to be extremely distrustful of his friends, on the ground that, while all have the wish, these chiefly have the power" (*Politics* 5.1313b).
- The drunkards and "someone who's hated more than I am": not found in saved texts (the book's notes 35 and 36).

**Legend?** Plato is theory, but aimed at what he saw. The drunkards and the hated man are anecdotes the book marks with "is said to" and "reportedly".

**Status.** **Extends.** The scar "trusts no man of sense" exists (`scars`), and the circle (`circle`) seats people by ties. But putting an able man to death costs only moods and a bereaved relative; the people who replace him are as good as he was. Purging is too cheap, which feeds "too easy".

**A possible game shape** (*invention*, from Plato 8.567b to 8.567d and CK3's council, where a powerful vassal left off the council takes an opinion penalty and each lever on a vassal trades money for loyalty, `docs/research/games-library/crusader-kings-3.md` no. 3):
- **The pool gets worse.** Each able person you kill or exile (able: a skill, a following, or a seat held well) lowers the quality of the men who are left to fill your offices. Offices filled from a thin pool do their work worse (a general who loses more battles, a treasurer who skims). Shown in words on the seat: "filled by a lesser man".
- **The lightning rod** (needs the passage saved first): you may raise a man the city hates to a seat. Hatred and plots aimed at you aim partly at him; he takes what he can, and when he falls, the city cheers. A choice with a gain and a cost, and very much in the spirit of Plato's "base companions who hate him".
- **Family is the exception, and the trap.** Talent inside your house is safe to use, which pushes power toward kin, Leptines and later Dion, and toward the household card (`householdPays`). Romm's line that Dion "somehow never fell from the tyrant's favor" under the father, but would under the son, points to the heir campaign.

## Lesson 4. Every test of loyalty also catches loyal men

**The story.** Dionysius tested people: a false report of his death, blank sealed tablets for his captains, a false claim that he knew of Andron's offer. Each one caught some traitors and killed some men who had done nothing yet: Andron never touched the treasure, the captain who broke a seal may only have been eager, and the young man at the ball game only smiled.

**The sources.**
- The blank tablets: he gave every captain a sealed tablet, "entirely blank inside", to open only at a signal; before the signal he collected them, and "Those, who had broken their seals, he ordered to be executed for breach of orders" (Polyaenus 5.2.12).
- The report of his death: "Those who were hostile to the tyranny joyfully met together, and congratulated each other ... As soon as he was informed of their names, Dionysius ordered them to be seized, and put them to death" (Polyaenus 5.2.15; the feigned illness is 5.2.16).
- Andron: Dionysius "had heard nothing of such a proposition, but he was suspicious, as tyrants always are"; Andron confessed, and was executed "because he had not revealed the proposal ... immediately" (Polyaenus 5.2.4).
- The ball game: "he ordered them both to be slain, the one for showing how he might be taken off, the other for approving of what had been said by smiling. But he was so concerned at what he had done that nothing affected him more during his whole life" (Cicero, *Tusculan Disputations* 5.60).
- Marsyas: killed "for having dreamed that he killed him, declaring that this vision must have visited his sleep because in his waking hours he had purposed and planned such a deed" (Plutarch, *Dion* 9).
- The cheap version: the man with the secret told him, "Only claim, as I have done, that you possess the secret ... and no-one will venture into any conspiracy against you" (Polyaenus 5.2.3).

**Legend?** Polyaenus collects stratagems and tends to make them neat. Cicero and Plutarch use these stories as warnings. The book: "some of these anecdotes may be apocryphal".

**Status.** **Extends.** All of these but the blank tablets are events, and the game has misleading warnings (`clues`, `falseRumors`). But in each event the answer is clear-cut: the person is guilty or not, and the event tells you. The book's point is that the tyrant never knows, and kills on suspicion.

**A possible game shape** (*invention*, from the passages above and Dwarf Fortress' justice, where "nearly anyone can be blamed, but the populace is 'affronted' by nonsensical convictions" and witnesses with grudges file false reports, `docs/research/games-library/dwarf-fortress.md` no. 8):
- **A test returns names, not truth.** Each test (a death report, sealed tablets, questioning the musicians, the Andron trap) gives a short list of names. The game knows (from the seeded dice) who on the list is really plotting and who is not; you do not. The more often you test, the longer and less reliable the list.
- **Acting on the list.** Execute, exile, watch or ignore. Killing an innocent man makes a bereaved relative (the game already makes them), adds strain (`strain`, "more if the victim was close to you") and tells the city that loyalty is no protection. Watching is safe but slow, and the plot may strike first.
- **The cheap trick works only while believed.** The man with the secret's bluff keeps plots small, until someone calls it. Use it twice and it stops working.
- **The blank tablets** as a new event at a fleet's sailing: test the captains (finds the eager and the disloyal alike) or trust them (the destination may leak to Carthage).

## Lesson 5. The guard has a face and a master: Pharacidas decides

**The story.** At the end of Theodorus' speech the Syracusans looked to the Spartan admiral Pharacidas and his men, expecting Sparta, the old enemy of tyrants, to back liberty. Pharacidas, a friend of Dionysius, said Sparta had sent him to fight Carthage, not to overthrow Dionysius; the mercenaries closed round the tyrant and the citizens did nothing.

**The sources.**
- The citadel and its guard: "the acropolis, which is guarded by the weapons of slaves, is a hostile redoubt in our city; the multitude of mercenaries has been gathered to hold the Syracusans in slavery" (Diodorus 14.65.3).
- The swing vote: "when Pharacidas the Lacedaemonian, the admiral of the allies, stepped up to the platform, all expected that he would take the lead for liberty. But he was on friendly terms with the tyrant and declared that the Lacedaemonians had dispatched him to aid the Syracusans and Dionysius against the Carthaginians, not to overthrow the rule of Dionysius. At this statement so contrary to expectation the mercenaries flocked about Dionysius, and the Syracusans in dismay made no move" (14.70.1 to 14.70.2). It had happened before: "Aretes the Lacedaemonian ... had betrayed them" (14.70.3).
- How the tyrant paid it back: "later he won the favour of the multitude by kindly words, honouring some of them with gifts and inviting some to general banquets" (14.70.3).
- Plato's version: the tyrant's guard are "Drones ... an alien and motley crew", or freed slaves "enlisted ... in his bodyguard"; and the people, trying to escape the smoke, "plunged into the fire of enslavement to slaves" (*Republic* 8.567d to 8.567e, 8.569c). Romm (p. 72): "Enslavement to slaves, one of tyranny's consequences in *Republic*."

**Legend?** No for the event; the speech's wording is Diodorus'.

**Status.** **Extends** and **fixes a playtest finding** (the guard nobody can calm). `theodorusSpeaks` already has "Look to the Spartan admiral to speak for you", helped by a flag for friendship with Sparta. But in ordinary play the guard is a faction with a mood and a demand (land, citizenship) that the player often cannot meet, and the screen never says what would help. The fresh-eyes playtest also found "Aristotle the Spartan" and "the captain of the guard" shown as two different people while they are one man.

**A possible game shape** (*invention*, from 14.70 and Suzerain, where the king's authority depends on the loyalty of three royal houses, `docs/research/games-library/suzerain.md`):
- **The guard's captain is a person with a master.** The guard's mood is mostly the captain's mood, shown on his card in words with what would move it: pay, honours, a feast, his home city's friendship. The captain answers partly to his own city (Sparta for Pharacidas, and for the game's own Aristotle the Spartan; a Campanian or Iberian chief for other captains), so friendship with that city is a lever. That answers "the screen never told me what would help" directly.
- **He is the swing vote.** At any crisis where the citizens and the guard face each other (Theodorus' speech, a rising, a demand refused too often), the decisive roll is the captain's choice, not a faction total. He speaks in the scene, as Pharacidas did, and the player can see which way he leans before it happens.
- **After he saves you, you pay.** Gifts and banquets for the crowd (14.70.3) and a debt to the captain that he will call in.
- **The weapons of slaves.** When the guard is strong and the citizens disarmed, the city's word (`cityLife`) and Theodorus' charge use Plato's phrase: the people are slaves of slaves. Wording only, but it carries the book's point.

---

## Smaller things from the pages

| Story | Source | Status | Possible use (*invention*) |
|---|---|---|---|
| Philoxenus' letter of repeated "o" | Not found in saved texts | New, flavour | When an exile you invite back refuses, the chronicle calls it "a Philoxenus letter". Only once the passage is saved. |
| Antiphon and the tyrant-slayers' bronze | Not found in saved texts | New | A frank guest at your dinner answers "the bronze of Harmodius and Aristogeiton"; punish him (the hard men approve, the Greek world hears) or laugh. Fits the dinners' frank-guest slot. Only once saved. |
| The tablets of Aeschylus and Euripides | Not found in saved texts | Extends the "craving" hook in `docs/research/later-beats-397-354.md` | Buy a famous poet's relics; silver and the Muses' temple; the mockery abroad. Later chapter. |
| The iron speculator | The book cites Aristotle; not found in saved texts | New | A rich man corners a trade; send him away (the rich take note) or tax him. Wealth "could be used to purchase armed force" (Romm). |
| The woman of Himera's dream | Timaeus per the book; not found in saved texts | New, legend | A warning that comes true, told after the fact: only as chronicle colour, marked legend. |
| Kin stripped at the door; the borrowed spear | Plutarch, *Dion* 9 | In the game | Leptines "troubled him too, as seen in his later actions" (Romm): the spear can be the first sign in the brother's arc (`later-beats-397-354.md`). |
| The heir kept shut away | Plutarch, *Dion* 9: "he made little waggons and lampstands and wooden chairs and tables" | Proposed | Already a scar idea; belongs to the heir campaign. |

## What I'd build first

Suggestions only. Jacob decides, and wants to talk them through before anything is built.

1. **The guard's captain as a person and the swing vote (cheap).** It answers the strongest playtest finding with history: the guard already decides games; this gives it a face, a master and a lever the player can read. Mostly a card, wording and one roll moved from a faction to a man. It also fixes the two-names bug.
2. **War keeps you in power: the enemy's fear holds the city, victory without you, the arms at the gate (costly).** The book's central lesson and the one the game lacks entirely. It gives the player a reason to want war, makes peace a test, and pairs with the war council's "victorious general". Costly because it touches plots, battles and the end of a war, so it needs its own test run.
3. **Your word: money tricks that spend trust (cheap).** Most of the tricks are already in the game; one plain word that they all spend, plus the double drachma, turns six separate events into one story about a city that stops believing you. Mostly data on matters that exist.

Runner-up: **tests that catch loyal men** (lesson 4). It would make suspicion a real gamble, but it needs hidden truth behind each list and more balancing.

## Questions for Jacob

1. Which of the three, if any, do you want worked up into a build plan?
2. Should winning a war be able to make your position worse (lesson 1)? It is the book's point, but it can feel unfair if the game does not warn you. The rule from `CLAUDE.md` stands: warnings before the blow.
3. The six stories not in the saved texts (above): do you want them saved, so they can be used as history? You could paste the book's notes 28 to 36 and 42, and I can fetch what they point to.

## What is invention

All the game shapes: the city's fear holding plots back, victory without you, the arms at the gate, holding back from victory as a choice, your word and its three steps, the double-drachma matter, Plato's ladder as rules, the pool of able men, the lightning rod, tests returning names, the captain as swing vote and his card. The stories and quotes are history, with the doubts marked above.

## Sources

Ancient passages quoted from the saved texts:
- Diodorus 14.64 to 14.70: `sources/diodorus/english/book14.loeb.txt` in JacobOwl/phoenician-punic-world (Oldfather, Loeb).
- Diodorus 15.74.3: `sources/diodorus/english/book15-73-74.loeb.txt` (same repo).
- Plato, *Republic* 8.565 to 8.569: `docs/research/saved-texts/plato-republic-8-565-569.shorey.txt` (Shorey).
- Aristotle, *Politics* 5.1313b: `docs/research/saved-texts/aristotle-politics-5-1313a-1314b.rackham.txt` (Rackham).
- Pseudo-Aristotle, *Economics* 2.2.20 and 2.2.41: `sources/sicily-tyrants/pseudo-aristotle-oeconomica-2-2.armstrong.txt` (website repo; Armstrong, Loeb).
- Cicero, *Tusculan Disputations* 5.57 to 5.63: `docs/research/saved-texts/cicero-tusculan-disputations-5-57-63.yonge.txt` (Yonge).
- Cicero, *On the Nature of the Gods* 3.83 to 3.84: `sources/religion/cicero-nd-book3-yonge.txt` (website repo; Yonge's chapter XXXIV).
- Plutarch, *Dion* 9: `sources/plutarch/dion.perrin.txt` (website repo; Perrin).
- Polyaenus 5.2.3, 5.2.4, 5.2.12 to 5.2.16: `sources/sicily-tyrants/polyaenus-book5.shepherd.txt` (website repo; Shepherd, 1793).

Not found in saved texts (to save before use as history): the Aeschylus and Euripides tablets; Philoxenus' letter; Antiphon and the tyrant-slayers' bronze; the iron speculator (the book cites Aristotle); the promoted drunkards and "someone who's hated more than I am"; the woman of Himera (the book cites Timaeus). The book's own notes are not in the photos.

The book: James Romm, *Plato and the Tyrant*, pages 62 to 67 and 71 to 72, from Jacob's photos. Games: the cards in `docs/research/games-library/` named above (Republic of Rome, Frostpunk, CK3, Dwarf Fortress, Suzerain), each with its own sources and its own notes on what was opened.
