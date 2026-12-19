# Seat: strategy video-game designer (conquest council, 2026-12-18)

**My short answer.** Make the fall of a town a verdict with a lasting object on the map and in the city. Make the harsh verdicts *work*, so the player keeps choosing them. Then let the map and one speech show him the total. That is the Frostpunk trick: the system rewards the next hard step, and the reckoning comes from facts, not a meter.

Every switch below is new, optional and off by default. Game mechanics were checked on the web this session unless marked "unverified". Links are at the end.

## 1. What to do with a taken town

**How games do it.**
- *Rome: Total War* (2004, Remastered): after a city falls you pick Occupy, Enslave or Exterminate. Enslave moves part of the people into your other cities, which then grow faster, and pays a one-off sum. Exterminate pays most and fixes public order, but the town can't recruit and earns little.
- *Total War: Attila*: Sack, Liberate, Loot and occupy, Occupy, Subjugate, Raze. Raze leaves the region abandoned, and resettling it later costs a lot.
- *Imperator: Rome*: occupying a territory kills or enslaves part of its pops. The slaves move free to your capital first, then to smaller cities (ACOUP's walkthrough).
- *Songs of Syx*: a conquered settlement can be shown mercy, ransacked or annihilated, and you choose how many to enslave (official wiki).

**Options.**
- **A. Keep today's rule** (choose spare or sack before the march). Cheap, but the choice comes before the player has seen the town.
- **B. A verdict at the gate** (switch `townFates`). When a town falls, one card with up to six fates, grouped in three plain headings. ★ **My pick.**
- **C. Fates as a policy.** One standing order covers every town. Cheaper on clicks, but it hides the cost. I reject it: the cost should be felt each time.

**The six fates in B** (each from a passage; the effects are invention, open to tuning):

| Fate | Passage | Now | Later |
|---|---|---|---|
| **Spare and seat a friend** | today's rule | town kept, men -1 | its houses remember it (`townBoards`) |
| **Bring them to Syracuse** | Leontini 14.15.4; Caulonia 14.106.3 | town emptied, no silver | a newcomer quarter in Syracuse (section 2) |
| **Sell them** | Naxos and Catana 14.15.2 to 3 | silver now, soldiers +mood | a slave count in Syracuse; the town is an empty site |
| **Ransom them** | Rhegium 14.112 ("a mina of silver") | some silver over two seasons | families freed carry a grudge home |
| **Give the land away** (to the mercenaries, an ally, or the Sicels) | 14.78.1 to 3; 14.15.3; 14.106.3 | wage debt paid, or a friend made | a colony that is loyal to its pay, not to you |
| **Raze it** | 14.15.2; 14.106.3; Attila's Raze | most fear, plunder | ruins on the map; refounding is slow and costly (Attila) |

**The reward loop (the trap).** Harsh fates must pay off. Diodorus gives the rule himself: Leontini gave up "reflecting on the fate of the Naxians and Catanians" (14.15.4). So each sale or razing raises fear in every free town (the game already has a fear number), and a town with high fear may open its gates without a siege. Mercenary land pays the wage debt, but Dionysius "then recruited other mercenaries" (14.78.3): the wage bill returns, and the next town looks like land again. That treadmill is the slide. Nobody forces it; it is just the cheapest move each time.

## 2. Resettlement into Syracuse

**How games do it.** *Imperator*: foreign pops can wait to assimilate, or you can integrate them. Integration lets them rise, but it makes your other integrated and primary-culture pops less happy (ACOUP). *Stellaris*: forced resettlement exists "at a hefty cost" (dev diary 26; the exact cost is not stated there). *Frostpunk*: the Londoners, a faction that wants to go back home (TV Tropes).

**Options.**
- **A. A population number for Syracuse.** Rejected: a number with no face, and Jacob hates spreadsheets.
- **B. Newcomer quarters as objects** (switch `newcomers`). ★ **My pick.** Each resettled town becomes one card in Syracuse: "The Leontines", "The Geloans and Camarinaeans", "The New Citizens" (freed slaves, 14.7.4), "The slaves sold here". At most four cards. That keeps the cast short.

**Each quarter has three things:** how it came (brought, bought, freed), a mood, and one choice the player makes once:
- **Make them citizens** (Caulonia: citizenship and "exemption from taxes for five years", 14.106.3). They become loyal sooner, but the old citizens' mood drops (Imperator's integration rule). Silver is lost for five years.
- **Leave them as residents.** No cost now. Their mood drifts toward the side that promises them home. If it bottoms out they walk out, as the Geloans and Camarinaeans "left him and departed to Leontini" (13.113.4), and a hostile town appears on the map.

**Lasting costs.** Every quarter eats. It shortens the city's bread in a siege (section 3). A sold-slave quarter is a resource with a fuse: in 397 he "set free the slaves and manned sixty ships" (14.58.1), and in 392 he freed slaves and later "sent back the slaves to their masters" (14.96.3). So freeing them is a defined action that gives ships and costs the rich families. And if Syracuse weakens, emptied towns can be refounded by their survivors, who "gained back their native lands" (14.78.4) as enemies. That is the Londoners idea made historical.

## 3. Sieges, both ways

**How games do it.** *CK3*: forts have a level that sets how long a siege lasts; siege weapons and siege events make them fall faster (PC Gamer on dev diary 3; the list of events is unverified). *Banner Saga*: the caravan shows how many days the supplies will last, the count drops every day, and when it hits zero people die (Banner Saga wiki).

**Options.**
- **A. A progress bar** (CK3). Cheap and readable, but nothing to decide.
- **B. A bread count on both sides** (switch `cityBread`). ★ **My pick.** Each besieged place shows "bread for N seasons", as Banner Saga does. The besieger's camp has one too, fed by supply (`armySupply`). The siege is a race between two counts. Each season the besieger picks one defined action: *wait*, *storm* (costs men, and a stormed town's soldiers sack in anger), *treat* (offer a fate in advance, as at Leontini), or *work the gate* (a house inside, via `townBoards`). Rhegium is the model: eleven months, the defenders eating grass (14.108 to 14.111).
- **C. Full siege scenes for every town.** Too many popups. Keep scenes for Syracuse only.

**Syracuse besieged by Carthage.** Same bread count, but the newcomer quarters now matter: each one shortens the bread, and a resident quarter with low mood can open a gate. The player's past conquests decide how long his city holds. No new rule, just the two systems meeting.

**Syracuse seized by rebels.** `crisisScenes` already plays 404. Add a second trigger for 405-style seizures: the rich and the cavalry rise when hatred has built up ("the hatred against Dionysius was flaring up", 13.112.1). That hatred should be fed by section 1 fates: each town emptied or sold under the eyes of the army is a mark. **Retaking the city** is one scene with defined choices: march back at night and burn a gate (13.113.1 to 3), bargain, or wait outside for the rebels to split. After it comes the verdict on the rebels: kill, banish, or pardon. That is the same "fate" card as a foreign town, aimed at your own people.

## 4. Conquest and the cost of tyranny

**How games do it.** *Frostpunk*: laws are permanent, later ones are harsher, and the closing message depends on which laws you passed. Players found that only some laws, such as Forceful Persuasion and Pledge of Loyalty, decided whether "we crossed the line" (Steam discussion). The New Order law removes the hope bar entirely (gamepressure guide). *EU4*: devastation from looting (+5%) and scorched earth (+25%) cuts supply and goods and falls only 1% a year (dev diary, 6 December 2016).

**Pick: let the map keep the score** (switch `scarredMap`). No morality meter. Three visible things:
1. **Town marks.** Emptied towns go grey, razed towns show ruins, given towns show the new owner's colour (Campanians, Locrians, mercenaries). They never reset on their own.
2. **A wasted countryside.** EU4-style devastation on a town's land after a sack or ravaging. It cuts grain and supply and fades over years, not seasons.
3. **The speech** (switch `theodorusMirror`). Once enough Greek towns are emptied, sold or razed, an assembly speaker reads the charge. It is Theodorus' speech (14.65 to 14.69), but its list is filled from the player's own action log: "he sold into slavery Naxos and Catanê" becomes the towns *you* sold. "We have been enclosed in one city" (14.66.4) becomes true on the map. It is a reckoning made of facts, which is what Frostpunk's ending aims for. It also answers that ending's main complaint, that it judged laws rather than results, because here the list is results.

**End of campaign:** two small maps side by side, 405 and now, with the count of Greek towns still standing. No verdict text. The player draws the conclusion.

**Hooks for the sibling threads** (named, not designed):
- *Ruler's scars:* the city seized and his household harmed (13.112.4; the suicide is in Plutarch *Dion* 3, unverified until checked in the saved texts). Each "storm and sack" or "sell" verdict can be a stress source in their system (Darkest Dungeon: at 100 stress a hero gets an affliction, with a 25% base chance of a virtue instead, per the wiki).
- *Family grudges:* a house displaced, ransomed or sold carries a grudge token into its newcomer quarter or into exile.
- *Chronicle:* each fate writes one line from the log, in Diodorus' plain register.

## 5. What not to do

- **No good-or-evil meter.** Facts on the map only. A meter tells the player what to feel.
- **No harsh fate that is always best or always worst.** If selling is always optimal, it is not a choice. If it is always punished, nobody picks it and there is no slide.
- **No pop simulation.** No Imperator-style pop counts or Syracuse population number. Four quarter cards at most.
- **No popup per town.** One verdict card, then a chronicle line.
- **No undo.** Frostpunk's laws can't be cancelled. Fates are permanent; only survivors refounding a town can reverse one, and that isn't the player's doing.
- **No torture or atrocity scenes.** Phyton (14.112) and the Phoenicians (14.46) go in the chronicle as Diodorus tells them, not as playable choices.
- **Don't let the trap be hidden too well.** Each verdict card shows its "later" line in plain words. The player should walk into it with open eyes.

## Links (checked this session)

- Rome: Total War fates: https://gamepretty.com/total-war-rome-remastered-maintaining-public-order-when-to-occupy-enslave-or-exterminate-a-settlement/
- Total War: Attila fates: https://www.gamepressure.com/totalwarattila/after-the-assault/z873f8
- Imperator pops and slaves: https://acoup.blog/2024/07/26/collections-teaching-paradox-imperator-part-iia-pops-and-chains/
- Songs of Syx slaves: https://songsofsyx.com/wiki/index.php/Slaves
- Stellaris dev diary 26: https://forum.paradoxplaza.com/forum/threads/stellaris-dev-diary-26-migration-slavery-purges.914917/post-20837067
- CK3 sieges: https://www.pcgamer.com/crusader-kings-3-developer-diary-reveals-how-war-is-waged
- Banner Saga caravan: https://bannersaga.fandom.com/wiki/Caravan
- Frostpunk laws: https://www.gamepressure.com/frostpunk/the-book-of-laws/zca19a and https://www.gamepressure.com/frostpunk/the-purpose-book-of-laws/z2ad85
- Frostpunk ending ("crossed the line"): https://steamcommunity.com/app/323190/discussions/0/1696045708654961998 and https://tvtropes.org/pmwiki/pmwiki.php/Videogame/Frostpunk
- EU4 devastation: https://forum.paradoxplaza.com/forum/threads/eu4-development-diary-6th-of-december-2016.986850/post-22175005
- Darkest Dungeon virtue chance: https://darkestdungeon.wiki.gg/wiki/Virtue

**Unverified:** the list of CK3 siege events; Stellaris' exact resettlement cost; any Frostpunk end-of-game recap screen (I found only the closing message); Plutarch *Dion* 3.
