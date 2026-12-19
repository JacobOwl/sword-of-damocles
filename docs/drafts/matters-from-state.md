# Thirty matters that grow from the game's state (2026-12-19)

**Design only. Nothing here is built, and nothing changes the rules until Jacob picks.** Duet job 6 from `docs/duet-prompts.md`. Two files: this card, and `docs/drafts/matters-from-state.json`, the same thirty in the shape of `data/events.json` and `data/board.json`.

## In five lines

1. **Thirty matters, each fired by something really happening:** a seat falling empty, a rival feeding the poor, the guard's pay buying no bread, an exile coming home to find a stranger in his house.
2. **Someone always brings it, for a reason of his own,** and in nine of them he has already acted before you hear of it: you answer a move, not a pop-up.
3. **Every choice costs something real, and the costs are in different coins** (a faction's mood, silver, a person's goodwill, a man's standing on the board, time, Carthage's anger), so no outcome line wins on its own.
4. **21 of the 30 rest on a passage I opened** in the saved texts (Diodorus, Plutarch's *Dion*, Aristotle's *Politics*, pseudo-Aristotle's *Economics*); the other 9 are invention and say so.
5. **They chain:** 27 of them lead to another of the thirty or to a matter already in the game, in chains of two or three.

## What I read first

`docs/playtests/2026-11-26-jacob-test2/notes.md` (his complaints: office requests that felt like "giving things up for no reason", the same actions over and over, the mint and the squeeze actions that kept firing when empty), `docs/council/2026-11-26-offices-rivals-events.md` (3B, matters from moves, and his picks), `docs/drafts/petitions-draft.md`, `data/events.json`, `data/board.json` and `data/island-events.json` (the formats, and every event already written, so I don't repeat one), `src/core/types.ts` and the matter code in `src/core/board.ts` (what state exists and how board matters are fired; read only), `docs/research/events-405-395.md` and `docs/research/customs.md`. Then the three council docs I had to stay clear of (city politics, PR #133; cost of tyranny, PR #136; conquest, PR #134, on their branches) and the games library (PR #139).

## How to read a card

- **Trigger:** what in the game makes it appear, in plain words. *Reads* lists the state it looks at, by its name in the code. *New* is what the engine doesn't have yet; the full list is under "What the engine would need".
- **Brings it:** who comes to you, and why. Every one has a motive of his own.
- The quoted paragraph is what the player would read. Names in braces are parts the game casts, as in the existing events.
- **Choices:** two to four, each with what it costs and what it changes. Every number is invention, for a first count, and Jacob's to change.
- **Leads to:** the later matter it can open. "The existing" means a matter already in the game.
- **Why it isn't obvious:** my case that no choice is simply best. The self-test near the end checks it.
- The line in italics is for Jacob, not the player: history or invention, the passage, the exact words I opened, and a game from the library where one helped.

## Fixed for all thirty

- **Fired the way the board fires its matters.** Like everything in `data/board.json`, these are chained events: code that watches the state (in `board.ts` or beside it) decides when one comes and who is cast; the words, choices and costs stay in data. Nothing here is written as code.
- **They share the board's limit** of two matters a season (my suggestion; it's a question below), and each waits eight seasons before it can come again.
- **No code words for the player.** Text the player reads uses names and plain words; ids stay in the data. My checking script refuses a card that breaks this.
- **Off limits, because other threads are designing them now:** marriage, heirs, wives and the ruler's household; the ruler's health, strain and scars; patrons and debts; suspicion and the inner circle; war, battles, sieges and taken towns. Where a matter came near one of these I moved it or cut it (see "What I left out").

## How they avoid the obvious answer

Four rules, used throughout:

1. **The other man moves first.** In nine matters (9, 10, 12, 14, 20, 21, 22, 23, 26) a rival or a group has already acted: bread handed out in his name, a seer in the agora, a motion in the assembly. Every answer still leaves him a little stronger; the choice is how much, and at what price. This is Twilight Struggle's rule that your best card can fire your enemy's event.
2. **Different coins.** Each choice spends a different thing, so the player has to weigh people and moods, not pick the biggest number.
3. **The bill comes later.** Ten matters (2, 3, 4, 5, 6, 11, 15, 20, 21, 27) send part of the cost seasons later: a promise, an oath, a hidden debasement, a debt to orphans. This is Suzerain's delayed consequence.
4. **The safe answer feeds the board.** The free or easy choice usually raises someone's standing on the ladder (a vote seats the strongest man, a refusal makes a rival, a gift builds a following).

## The spread

| Area | Matters | From sources |
|---|---|---|
| Seats and the board | 1, 2 | 1 |
| Money and the mint | 3, 4, 5 | 2 |
| Grain and prices | 6, 8, 9 | 1 |
| Gods, oracles and festivals | 7, 10, 11, 12 | 4 |
| The mercenary guard | 13, 14, 15 | 1 |
| Exiles and returners | 16, 17 | 2 |
| The rich families | 18, 19 | 2 |
| The assembly | 20, 21 | 2 |
| Foreigners in the city | 22, 28 | 2 |
| Old grudges | 23, 24, 25 | 1 |
| The sea and trade | 26, 27 | 2 |
| Building works | 29, 30 | 1 |
| **All** | **30** | **21** |

Seats also come into 22 (a motion to silence a man), 24 and 25 (town commands) and 26 (the fleet taken from its admiral), so the board appears in more than its own two.


---

## Seats and the board

### 1. The empty chair

**Trigger:** A seat other than the citadel loses its holder: he dies, flees, is held or is exiled. At least two men at Notable or higher, from different factions, want it.  
*Reads:* `offices`, `board.seats`, `people.status`, `board.standing`, `people.wants`, `people.ambition`, `people.faction`. *New:* a record that a seat fell empty (board.losses only records seats you lose); casting two claimants for the same seat.

**Brings it:** The two front-runners, each with his faction behind him. Each comes to say the other will turn the seat against you.

> {Holder}'s chair stands empty, and {seat} with it. Before the day is out {first} and {second} are both at your door. Each has friends waiting in the street, and each says the other would use {seat} against you.

**Choices:**
1. **Give it to {first}:** {First} takes the seat and thanks you. {Second} counts it as a refusal (a second refusal makes him your rival), and his faction sours a step.
2. **Give it to {second}:** The same, the other way round.
3. **Give it to one of your own men:** The seat goes to a man of your house. Both claimants count it as a refusal and both their factions sour. You now hold one more seat through your own people, which is what makes the other factions band together.
4. **Let the assembly choose:** No refusal and no grudge. The seat goes at once to whichever man has more backing, and he owes you nothing for it. It may be the man you least wanted.

**Leads to:** The man who lost comes back next season with his price (2, The loser's price).

**Why it isn't obvious:** Each answer costs a different thing: a man's goodwill, two factions' moods, or control of who wins. The free answer, the vote, is the one most likely to seat your strongest enemy.

*History for keeping posts in your own people's hands: Diodorus 13.96.1. The empty seat, the two claimants and the vote are invention. Diodorus 13.96.1: "He made changes also in the military posts, conferring their commands upon his most faithful followers".*

### 2. The loser's price

**Trigger:** One season after a man at A power or higher was refused a seat, or lost a vote for one.  
*Reads:* `board.refused`, `board.losses`, `board.standing`, `board.commands`, `island.cities (towns you hold)`. *New:* a record of who lost a seat they asked for, kept for one season; a 'named promise' that the next empty seat can break.

**Brings it:** The man who lost. He needs something to show his friends, or they drift to a better patron.

> {Loser} has not forgotten the seat that went to another man. He comes with a smaller request: something his friends can see.

**Choices:**
1. **Give him the command of {town}:** He is content, and his refusal is wiped. But a town command is a seat too, and a commander can open his gates to Carthage, as Arcesilaus opened Catana.
2. **Send him abroad as your envoy:** *(costs 1 silver)* He is gone for a year and off the board at home. Abroad he makes friends of his own, who will know his name and not yours.
3. **Promise him the next seat that falls empty:** It costs nothing now. If the next empty seat goes to anyone else, he becomes your rival at once, Humiliated.
4. **Tell him he has had his answer:** A second refusal. Twice refused, he turns rival.

**Leads to:** A command can lead to the existing matter A general's offer (the commander sells the town). A broken promise makes him a rival. A town with two old houses can bring 25, Two houses, one command.

**Why it isn't obvious:** The command pleases him and arms him; the embassy removes him and grows him; the promise is free until it is ruinous; the refusal makes a rival. None of them is simply safe.

*Invention. Context: a town's general who sold it, Diodorus 14.15.1. Diodorus 14.15.1: "for Arcesilaüs, the general of the Catanians, had offered to betray the city to him". Game: [Frostpunk 2: promises as the currency of a vote](../research/games-library/frostpunk.md#10-frostpunk-2-promises-as-the-currency-of-a-vote).*


---

## Money and the mint

### 3. Money back, then money kept

**Trigger:** A big outlay is under way (a great work or ships being built) and you have 1 silver or less.  
*Reads:* `silver`, `works`, `building`, `offices.treasury`. *New:* a 'trust' flag that changes what the next call on the city's purse brings.

**Brings it:** Whoever holds the treasury. If you hold it, the richest man at your table. He knows an old trick, and he would like to be the one who thought of it.

> {Adviser} has an idea for the money. Call the assembly, ask two staters a head for a secret purpose, then give it all back. When you ask a second time, they will pay gladly, expecting it back again.

**Choices:**
1. **Ask, return it, then ask again and keep it:** Silver +3. The city learns the second collection is not coming back: the citizens and the rich sour a step, and the next time you ask the city for silver it brings 1 less.
2. **Ask once, and give it all back:** No silver, and the work waits a season. The city remembers an honest collection: both moods rise, and the next time you ask, it brings 1 more.
3. **Ask openly, and say what it is for:** Silver +1. The rich pay most and grumble.
4. **Slow the work instead:** The work waits a season. {Adviser} tells his friends you would not listen.

**Leads to:** If the trick is used, the poor remember it when a champion proposes land and an end to debts (20).

**Why it isn't obvious:** The trick is the most silver, but it spends the city's trust for good. Honesty is worth something only if you will need the city's purse again, and in a war you will.

*History: pseudo-Aristotle, Economics 2.2.20. The adviser and the numbers are invention. pseudo-Aristotle, Economics 2.2.20: "In this way he won the confidence of the citizens; so that when he again asked for money, they contributed in the expectation that they would receive it back. But this time he kept it for building the fleet.". Game: [King of Dragon Pass / Six Ages: advisors with their own agendas](../research/games-library/king-of-dragon-pass.md#10-advisors-with-their-own-agendas-six-ages). Game: [Suzerain: delayed consequences that come due](../research/games-library/suzerain.md#5-delayed-consequences-that-come-due).*

### 4. The orphans' estates

**Trigger:** You owe the guard more than you have (what the guard is owed is above your silver) and its pay is at least a season behind.  
*Reads:* `guard.owed`, `silver`, `guard.arrearsSeasons`, `offices.treasury`, `board.captain`. *New:* a condition that compares what the guard is owed with your silver.

**Brings it:** The treasurer, or the captain of the guard if you hold the treasury yourself. The guard must be paid, and he knows where idle money sits: the estates of minors, held in trust.

> {Adviser} has a list made: every house whose heirs are still children. Their estates sit idle in trust. The city could use them until each child comes of age.

**Choices:**
1. **Use the orphans' estates:** Silver +3, and the guard can be paid. In two years the eldest heirs come of age, with guardians from the great houses (24, The orphans come of age).
2. **Use only the estates of exiles' children:** Silver +2. The exiles abroad hear of it, and their cause grows (a letter from the exiles comes sooner).
3. **Pay the guard half, and owe the rest:** No silver raised. The guard's mood falls a step, and its arrears stay.
4. **Leave the orphans alone:** The guard's mood falls a step, and {adviser} says the guard may find another paymaster.

**Leads to:** Eight seasons later: 24, The orphans come of age.

**Why it isn't obvious:** The money is real and the bill is late. Choosing it is a bet that you will be richer, or gone, in two years.

*History: pseudo-Aristotle, Economics 2.2.20. Who proposes it and the numbers are invention. pseudo-Aristotle, Economics 2.2.20: "Dionysius ordered a list to be made for him of all houses whose heirs were orphan. Having obtained a complete list, he made use of the orphans’ property until each should come of age.". Game: [Suzerain: delayed consequences that come due](../research/games-library/suzerain.md#5-delayed-consequences-that-come-due).*

### 5. The silver runs thin

**Trigger:** You struck coin three or more times in the last four seasons, and the last strike brought in little. (In Jacob's second test he struck coin 12 times for silver once.)  
*Reads:* `inputs (strikeCoin)`, `silver`, `offices.mint`. *New:* a count of strikes in the last four seasons; a hidden 'debased' state with a chance each season to be found out.

**Brings it:** The master of the mint: the seat's holder, or your own moneyer if you hold it. The silver that comes in is not enough to keep the dies busy, and he has a way to stretch it.

> The master of the mint comes to you with a handful of new coins. There is not enough silver coming in to keep striking at this rate, he says. A little copper in each coin would never be noticed. Not at first.

**Choices:**
1. **Mix in base metal, quietly:** Silver +2 now. Each season after, a chance that the merchants find out: then the rich sour two steps and grain from overseas costs 1 more for a year.
2. **Let the mint rest for a year:** No strikes for four seasons. The rich like sound coin and warm a step.
3. **Buy silver bars from Punic merchants:** *(costs 1 silver)* Your next two strikes bring 1 more each. Carthage's merchants carry home word of how short your purse is: Carthage's anger +1.
4. **Strike tin, and have the assembly call it silver:** This becomes the old matter Coins of tin, which goes before the assembly.

**Leads to:** The existing matters Coins of tin and Light coins.

**Why it isn't obvious:** Each answer spends something different: trust that may never be missed, a year of income, Carthage's knowledge of your weakness, or a public vote.

*Invention. It leads into the existing tin-coin matter, which is history (pseudo-Aristotle, Economics 2.2.20). pseudo-Aristotle, Economics 2.2.20: "On another occasion being in straits for silver he minted a coinage of tin, and summoning a public assembly, spoke at length in its favor.".*


---

## Grain and prices

### 6. No tax on new herds

**Trigger:** You squeezed the city four or more times in six seasons (seized property, struck coin or levied the rich) and grain is 3 months or less.  
*Reads:* `inputs (seize, strikeCoin, levy)`, `grain`, `offices.treasury`. *New:* a count of squeeze actions over six seasons.

**Brings it:** The treasurer, with the grain-lords' complaint in his hand: men have stopped raising sheep and cattle because your taxes take the profit.

> Your taxes have done what taxes do: men have stopped raising sheep and cattle. The pastures are emptying, and meat and hides are dear. The treasurer has a remedy, and a second remedy behind it.

**Choices:**
1. **Promise no tax on new herds, then tax them:** Men buy stock at once: grain +1. In two seasons the tax falls on the new herds, and the owners answer (7, Beasts on every altar).
2. **Promise it, and keep the promise:** Silver -1 now, the tax you give up. Next year the flocks are back: grain +1 then, and the rich warm a step.
3. **Tax as before:** Silver +1. The flocks keep shrinking: grain -1 next year.

**Leads to:** The trap leads to 7, Beasts on every altar, and from there to the gods.

**Why it isn't obvious:** The trap pays best and starts a quarrel with the temples. Keeping faith pays only next year. Doing nothing slowly starves the city.

*History: pseudo-Aristotle, Economics 2.2.20. pseudo-Aristotle, Economics 2.2.20: "Finding that because of his imposts the citizens were ceasing to rear sheep and cattle, he made proclamation that he needed no more money until a certain 〈date〉; so that those who now became possessed of any stock would not be liable to taxation.". Game: [Suzerain: delayed consequences that come due](../research/games-library/suzerain.md#5-delayed-consequences-that-come-due).*

### 7. Beasts on every altar

*Counted under gods, oracles and festivals.*

**Trigger:** Chained: two seasons after the herd trap (6). The owners kill and sell their beasts rather than pay; when you limit the slaughter, they offer the animals to the gods instead.  
*Reads:* `flags.herdTrap`.

**Brings it:** The herd owners and the priests together. The owners have found a way round your decree, and the priests are not going to refuse an offering.

> The new tax has fallen on the new herds, and the owners are killing their beasts rather than pay. You forbade slaughter beyond each day's need. Now every altar in Syracuse runs with blood: they are offering the animals to the gods, and no law forbids a sacrifice.

**Choices:**
1. **Forbid the sacrifice of female beasts:** The breeding stock survives and the tax comes in: silver +2. The priests and the pious call it an insult to the gods: the citizens and the rich sour a step, and the next bad sign will be read against you.
2. **Let them sacrifice:** A season of feasts: the citizens warm a step and grain +1 now. Next year the flocks are gone: grain -1. Silver +1.
3. **Cancel the tax, and say the goddess asked it:** No silver. Everyone warms a step, but the city saw you back down: plots gain heart (+1) for a season.

**Leads to:** Forbidding the sacrifice marks you as impious, and the next bad sign is read against you (10, One sign, two readings).

**Why it isn't obvious:** Money and the herds, or the gods' goodwill, or your authority: you keep two and lose one.

*History: pseudo-Aristotle, Economics 2.2.20. pseudo-Aristotle, Economics 2.2.20: "the owners retorted by offering their animals as sacrifices; whereupon the despot forbade the sacrifice of female beasts".*

### 8. One man's granaries

**Trigger:** Syracuse has 2 months of grain or less, and a head of a rich house (a contractor who runs your convoys, or a rich man at Notable or higher) bought up the last harvest while it was cheap.  
*Reads:* `grain`, `convoys.contractors`, `census`, `board.standing`. *New:* a record of private grain stores (the convoy contractors are the closest thing today).

**Brings it:** The man who holds the grain. He offers to sell to the city, at his price, before the crowd finds out who has it.

> {Holder} bought the harvest when it was cheap. Now the city's bins are nearly empty and his are full. He comes to you first, he says, as a friend. His price is three times last year's.

**Choices:**
1. **Pay his price:** *(costs 3 silver)* Grain +2. His profit buys him a following: his influence +1.
2. **Set a fair price, and make him sell:** *(costs 1 silver)* Grain +2. The rich sour a step and he holds a grudge. For a year, grain ships come less often: traders don't like fixed prices.
3. **Seize his stores:** Grain +3, and the citizens warm a step. The rich sour two steps, and it counts as a blow against him: three blows and a man answers.
4. **Let him sell in the market as he likes:** Grain +1. The citizens sour a step, and his name is on every tongue: influence +1.

**Leads to:** If the citizens go hungry, a rival feeds them in his own name (9, Bread from a rival's hand).

**Why it isn't obvious:** Paying feeds the city and grows him. Force feeds the city and costs you the rich and the traders. The cheapest choice leaves people hungry.

*Invention.*

### 9. Bread from a rival's hand

**Trigger:** Grain is 1 month or less, or the citizens rioted for bread this year, and a man at A power or higher who is not your friend (opinion 0 or less) has silver or stores. He does not ask: he hands out bread in the agora in his own name, and the matter is your answer.  
*Reads:* `grain`, `flags (bread riot)`, `board.standing`, `people.opinion`. *New:* a flag for a bread riot this year.

**Brings it:** Nobody asks. Your rival has already acted; your officials tell you what he is doing.

> In the agora this morning, {rival}'s slaves were handing out loaves from carts. By noon the crowd was calling his name. He has asked nothing of you. He did not need to.

**Choices:**
1. **Match his handout:** *(costs 2 months of grain)* The citizens warm a step. He still gains, but less: influence +1 instead of +2.
2. **Forbid private handouts:** The citizens sour a step, and he gains anyway (influence +1), with a grudge: you took bread from the poor.
3. **Find out where his grain came from:** *(costs 1 action)* A roll. If he bought it off Carthaginian ships, he is shamed: influence -2. If not, you look petty: the citizens sour and he gains +2.
4. **Stand beside him, and share the credit:** *(costs 1 silver)* The citizens warm a step. He gains +1 and likes you better for it.

**Leads to:** His next move is usually a measure in the assembly: 20, Land and an end to debts.

**Why it isn't obvious:** Every answer still lifts him. The question is how much, and what you pay to keep it small.

*Invention. Game: [Twilight Struggle: your best card fires your enemy's event](../research/games-library/twilight-struggle.md#1-playing-a-card-with-your-opponents-event).*


---

## Gods, oracles and festivals

### 10. One sign, two readings

**Trigger:** A bad sign this season (the existing matter A bad omen, or an eclipse), and either a man at A rival or higher, or a faction Angry or worse. His seer reads the sign in public, against you. Weighted up if you have been called impious.  
*Reads:* `events.fired (omen)`, `board.standing`, `factions.mood`, `flags.impiety`. *New:* an eclipse as a world event.

**Brings it:** A seer in the rival's pay. He stands up in the agora and explains what the gods meant.

> The whole city saw the sign. Now a seer who eats at {rival}'s table has stood up in the agora: the gods foretell the darkening of something that shines, he says, and nothing in Syracuse shines brighter than its tyrant.

**Choices:**
1. **Have your own seer read it the other way:** *(costs 1 silver)* A roll. Win: the rival is laughed at (influence -1) and the citizens warm. Lose: his reading spreads (citizens sour, his influence +1). Harder if you are called impious.
2. **Say the sky moves by its own laws:** The educated rich warm a step. The citizens think you mock the gods: they sour a step.
3. **Arrest the seer:** He is silenced, and becomes a martyr: the citizens sour and the rival's influence +1.
4. **Offer a great sacrifice:** *(costs 2 silver, 1 month of grain)* The citizens warm a step. It soothes the city but answers nothing: his influence +1.

**Leads to:** A rival who wins the reading may push for the old festival of liberation (12).

**Why it isn't obvious:** The only answer that can hurt him is a gamble; the safe answers all let him keep his reading.

*History: Plutarch, Dion 24 (357 BC): Dion knew eclipses recur, while his seer Miltas read the darkened moon as the end of the tyranny. A precedent, fifty years after the game's decade. Plutarch, Dion 24: "Now, to Dion this was nothing astonishing, for he knew that eclipses recurred at regular intervals". Plutarch, Dion 24: "for the divine powers indicated an eclipse of something that was now resplendent; but nothing was more resplendent than the tyranny of Dionysius". Game: [Dwarf Fortress: justice, where the public judges](../research/games-library/dwarf-fortress.md#8-justice-cases-witnesses-interrogation-and-convictions-the-public-judges).*

### 11. An oath at the Palici

**Trigger:** A free Sicel town is afraid of you (fear 2 or more), with your army within six days or your allies around it. Its lord asks for your oath at the Sicel shrine of the Palici that you will not take his town.  
*Reads:* `island.cities (side, fear, lean)`, `island.armies`, `census (town leaders)`. *New:* oaths to towns, remembered and broken (the petitions draft needs these too); a mark on the map for Sicel towns, if it isn't there.

**Brings it:** The town's lord. He would rather bind you with the gods than fight you.

> {Lord} of {town} sends word: he will not stand against you, but he asks a pledge. Come to the shrine of the Palici, where the Sicels swear their gravest oaths, and swear that you will never take {town}. Men who swear falsely there, they say, go blind.

**Choices:**
1. **Swear at the Palici:** {Town} warms by 2 and fears you less. If you ever take it, every Sicel town turns two steps against you and the citizens sour: you broke a sacred oath.
2. **Refuse to swear:** {Town} cools a step, and its lord listens to Carthage's envoys.
3. **Send a kinsman to swear in your name:** {Town} warms a step, no more: the lord sees a hedge. If the oath is ever broken, the kinsman carries the shame, and turns on you.
4. **Ask him to swear first, to you:** A roll. He swears: {town} warms a step and its men stand ready for you. He refuses, insulted: {town} cools by 2.

**Leads to:** Refusing hands him to Carthage (the existing matter Carthage's envoys). A lord driven out later may come to your altars (28).

**Why it isn't obvious:** The oath buys the town's goodwill with your freedom to take it later. The cheaper hedges buy less.

*History: Diodorus 11.89.5 on the shrine of the Palici. The oath asked of a tyrant is invention. Diodorus 11.89.5: "the most sacred oaths are taken there and men who swear falsely are immediately overtaken by the punishment of heaven".*

### 12. The Festival of Liberation

**Trigger:** Spring, under your tyranny, the citizens Uneasy or worse, and a citizens' leader or champion at A power or higher. He proposes to keep the old festival the Syracusans voted when they threw out the tyrant Thrasybulus.  
*Reads:* `season`, `tyranny`, `factions.citizens.mood`, `board.standing`, `people.political`.

**Brings it:** A champion of the citizens, who knows exactly what the festival is about.

> {Speaker} reminds the assembly of a vote their grandfathers made when Thrasybulus fell: a statue of Zeus the Liberator, games, and four hundred and fifty bulls for the people's feast, every year. Nobody has kept it in a long time. He thinks this spring would be a good time to start.

**Choices:**
1. **Let them hold it:** The citizens warm a step. Crowds sing of tyrants falling: {speaker}'s influence +1, and plots gain heart for a season.
2. **Hold it yourself, at your own cost:** *(costs 2 silver, 1 month of grain)* The citizens warm a step and you are the host. The songs are still about tyrants falling: {speaker}'s influence +1.
3. **Forbid it:** The citizens sour two steps: the tyrant fears a festival. {Speaker} counts it a refusal, and his influence +1.
4. **Give the day to your own victory:** *(costs 1 silver)* Only after a victory. The feast celebrates your win over Carthage: the citizens warm a step and {speaker} looks small (influence -1). But the old houses whose grandfathers voted the festival call it theft: the rich sour a step, and {speaker} holds a grudge.

**Leads to:** A festival crowd and a speaker with a cause can revive Diocles' law (21).

**Why it isn't obvious:** Allowing it and paying for it both feed his cause; forbidding it feeds it faster. The way out needs a victory you may not have.

*History: Diodorus 11.72.2, the festival voted after the fall of Thrasybulus (about 466). The revival is invention. Diodorus 11.72.2: "they all voted unanimously to make a colossal statue of Zeus the Liberator and each year to celebrate with sacrifices the Festival of Liberation".*


---

## The mercenary guard

### 13. Pay that buys no bread

**Trigger:** Grain is 2 months or less (bread is dear) while the guard is paid in silver and its pay is not behind.  
*Reads:* `grain`, `guard.arrearsSeasons`, `guard.upkeep`, `board.captain`.

**Brings it:** The captain of the guard. His men are paid on time, and their pay no longer buys a week's bread.

> {Captain} lays a coin on the table. A month ago, he says, this bought a man bread for a week. Today it buys him two days. His men are paid, and they are hungry, and hungry soldiers start to listen to whoever feeds them.

**Choices:**
1. **Pay them in grain:** Grain -1 a season for a year. The guard warms a step; the citizens sour a step: foreigners are fed first.
2. **Raise their pay:** The guard's pay rises for good (+1 a season). The guard warms a step.
3. **Let them buy at a soldiers' price:** The guard warms a step; the rich sour a step, since their merchants sell at a loss. For a year fewer grain ships come.
4. **Tell him to wait for the harvest:** The guard sours a step. If it was already unhappy, Carthage's agents find a willing captain (the existing matter Punic silver for a captain).

**Leads to:** A guard that is fed and settled starts asking for more: 15, Citizens' rights for the old soldiers. A hungry one is courted by Carthage.

**Why it isn't obvious:** Grain, silver for good, the rich, or the guard's loyalty: every answer moves the hunger to someone else.

*Invention.*

### 14. A company for hire

**Trigger:** The guard's pay is at least a season behind, and a rich man at A power or higher has silver to spare. He has hired one company of your guard as his own escort, off duty.  
*Reads:* `guard.arrearsSeasons`, `guard.strength`, `board.standing`, `people.faction`. *New:* a guard company that a person other than you has hired (shown on the guard card).

**Brings it:** Nobody asks. Your captain reports that one of his companies now walks the rich man home every night, and is paid for it.

> Your pay is late, and {patron} is not. One company of your guard now escorts {patron} home each night, and he pays them better for an evening than you do for a month. The men see no harm in it. Neither, he says, should you.

**Choices:**
1. **Forbid it:** The guard sours a step: you took their extra pay and still owe them. {Patron} holds a grudge.
2. **Allow it, and take a share:** Silver +1 a season for a year. The company's loyalty is now split: if {patron}'s faction backs a plot, the guard may follow.
3. **Pay the company yourself, and more:** *(costs 2 silver)* The company is yours again and pleased: the guard warms a step. {Patron}'s opinion falls a step.
4. **Post the company to a town garrison:** They leave the city: your guard at home is one weaker. {Patron} loses his escort and blames the posting, not you.

**Leads to:** A split company can join a plot backed by the rich, and the guard's loyalty is shown as divided until you settle it.

**Why it isn't obvious:** Every answer costs something different: the guard's mood, a share of your loyalty, silver, or men at home.

*Invention. Game: [Pax Pamir: changing loyalty, and what you lose](../research/games-library/pax-pamir.md#2-changing-loyalty-what-you-lose).*

### 15. Citizens' rights for the old soldiers

**Trigger:** No war for four seasons or more, the guard Content or Loyal, and its strength 2 or more. The captain asks that the men who have served longest be made citizens with votes.  
*Reads:* `island.war`, `factions.guard.mood`, `guard.strength`, `board.captain`. *New:* guard men enrolled as citizens, as a lasting group that votes.

**Brings it:** The captain of the guard, for his oldest men. They have buried friends for Syracuse; they want a say in it.

> {Captain} asks for something new. His oldest men have served you for years and have buried friends for this city. They ask to be enrolled as citizens, with votes in the assembly, like any Syracusan.

**Choices:**
1. **Enroll them as citizens:** The guard warms two steps, and the new citizens vote with you: +1 on your side in every assembly. The citizens and the rich each sour a step. If you ever fall, these men fight to keep their rights.
2. **Give them land, not votes:** *(costs 1 land)* The guard warms a step. They stay foreigners on Syracusan soil.
3. **Enroll only those who fought for the city, not for you:** Only after a war won. The guard warms a step, the citizens accept it, and {captain} is disappointed: his opinion falls a step.
4. **Refuse:** The guard sours a step, and so does {captain}.

**Leads to:** Armed men voting in the assembly is the kind of thing that revives Diocles' law (21).

**Why it isn't obvious:** Votes make your assembly safe now and build a faction that outlives you. Syracuse has done this before, and it ended in battle in the streets.

*History: Diodorus 11.72.3 and Aristotle, Politics 5.1303b, on Gelon's mercenaries made citizens and the fighting that followed. Diodorus 11.72.3: "For Gelon had enrolled as citizens more than ten thousand foreign mercenaries". Aristotle, Politics 5.1303b: "the Syracusans after the period of the tyrants conferred citizenship on their foreign troops and mercenaries and then faction set in and they came to battle".*


---

## Exiles and returners

### 16. Someone else's roof

**Trigger:** A man came home from exile this season (pardoned, by terms, or because a faction's agenda brought the exiles back), and houses were given out while he was away (land given to friends, to new citizens, or to the guard).  
*Reads:* `people.status (outside to free)`, `flags or inputs: giveLand, newCitizens, houses for the guard`, `people.rival.scars (Exiled)`. *New:* a record of whose house was given to whom (or simply: a flag that houses were given out).

**Brings it:** The returner. He walked to his father's house and found a stranger at the door.

> {Returner} came home trusting your pardon. He walked to his father's house and found {occupant} living in it, by your gift. He asks what your pardon is worth.

**Choices:**
1. **Give him back his house:** He is grateful (opinion +2), and exiles still abroad hear that your word holds. {Occupant} holds a grudge; if he is of the guard, the guard sours a step.
2. **Pay him the house's price:** *(costs 2 silver)* He takes the silver but not the insult: his opinion stays where it was. Every returner after him will expect to be paid too.
3. **Give him land elsewhere:** *(costs 1 land)* He accepts (opinion +1). The house stays with your man.
4. **He has his life; let that be enough:** He holds a grudge, and the exiles abroad decide your pardon is a trap: the next terms you offer them are refused.

**Leads to:** How you treat him decides whether the exiles abroad trust your next offer (17, The exiles at Rhegium, and the existing Terms for Aetna).

**Why it isn't obvious:** Justice costs a friend, silver costs every future pardon, and doing nothing costs the exiles who have not come home yet.

*History: Diodorus 14.7.5 (houses given to friends and mercenaries) and 14.9.8 (returning exiles treated well, so that the rest would come). Diodorus 14.7.5: "He also distributed the dwellings among the common people, except those on the island, which he gave to his friends and the mercenaries.". Diodorus 14.9.8: "Dionysius treated with humanity the exiles who returned, wishing to encourage the rest to return to their native land too.".*

### 17. The exiles at Rhegium

**Trigger:** Two or more men you exiled live abroad (scar Exiled, status outside), Rhegium and Messana are not your allies, and there is no war with Carthage. The exiles are urging Rhegium to strike before you grow stronger.  
*Reads:* `people.status`, `people.rival.scars`, `island.cities (rhegium, messana)`, `island.war`. *New:* Rhegium as a place on the map or abroad that can threaten war.

**Brings it:** A Messanian who does not want this war. His own people never voted for it, he says, and a gift in the right hands would keep Messana at home.

> Word from across the strait: your exiles, most of them living at Rhegium, talk of nothing but war. They tell the Rhegians that all Syracuse would rise if an army landed. Rhegium is listening. A man from Messana comes quietly: his city's generals lean the same way, but its people have not voted, and he could speak against it.

**Choices:**
1. **Send gifts to the speaker in Messana:** *(costs 2 silver)* Messana stays home, and Rhegium will not march alone. For this year. The exiles keep talking, and this can come again.
2. **Offer the exiles a pardon:** Their cause dies with their return. They come home, to houses you may have given away (16). The rich sour a step: they bought the exiles' estates.
3. **March the army to the border:** *(costs 1 action)* The strait sees you are ready: Rhegium takes alarm, and both cities are likelier to turn back. Your army is out of the city for a season.
4. **Let them talk:** A chance that Rhegium and Messana march together next season. Messana cools a step.

**Leads to:** A pardon brings 16, Someone else's roof. The border march leads to the existing Rhegium takes alarm.

**Why it isn't obvious:** Silver buys a year, a pardon ends the cause but brings the exiles home to old grudges, and a march costs a season with the army away from the city.

*History: Diodorus 14.40.2 to 14.40.6 (about 399): exiles at Rhegium urged war; a Messanian, Laomedon, talked his soldiers out of it; Dionysius waited at the border. Saved as excerpts in this repo. Diodorus 14.40.2: "who had been exiled by Dionysius, for most of them were at that time resident in Rhegium" (this repo's excerpt file). Diodorus 14.40.5: "for he advised them not begin a war against Dionysius who had done them no wrong" (this repo's excerpt file). Diodorus 14.40.6: "At the outset Dionysius had led out his army to the border of the Syracusan territory" (this repo's excerpt file).*


---

## The rich families

### 18. A funeral against the law

**Trigger:** A leading man of a great house dies (a rich-family person, or a house head at A power or higher). His house plans a funeral far grander than the old law against costly funerals allows.  
*Reads:* `people.status (to dead)`, `people.faction`, `board.standing`, `laws`. *New:* the old funeral law as a custom the city remembers (it need not be one of your laws).

**Brings it:** The dead man's kin, who want the city to see their house is still strong. Or the citizens' leader, who wants you to see it too.

> {Dead} is to be buried, and {heir} means the whole city to see it: hired mourners, a procession through the agora, a tomb to outshine any in Syracuse. The old law forbids all of it. Gelon himself was buried by that law.

**Choices:**
1. **Enforce the old law:** A fine: silver +1. The citizens warm a step; the rich sour a step, and {heir} holds a grudge.
2. **Let them bury him as they please:** The rich warm a step and {heir} rises (influence +1). The citizens sour: one law for the rich.
3. **Walk in the procession yourself:** *(costs 1 action)* {Heir} is moved (opinion +2) and the rich warm a step. The citizens see you break your own city's law in public: they sour a step.
4. **Hold a modest funeral at the city's cost:** *(costs 1 silver)* Within the law and with honour. Nobody is pleased: {heir} wanted grandeur (opinion -1), the citizens wanted a fine.

**Leads to:** If you had a hand in his death, his kin hold rites at the tomb each year (23).

**Why it isn't obvious:** The law, the rich, or the heir: the only answer that offends nobody pleases nobody either.

*History: Diodorus 11.38.2, the Syracusan law against costly funerals, kept by Gelon at his own burial. Diodorus 11.38.2: "the Syracusans had by law put an end to costly funerals and done away with the expense which customarily had been incurred for the dead".*

### 19. A quarrel over a love affair

**Trigger:** Two men of the same faction, both Notable or higher, and one of them away (with the army, at sea or abroad). While he was gone, his friend won over the young man he loved; on his return he has taken his friend's wife. The faction is splitting behind them.  
*Reads:* `people.faction`, `board.standing`, `people.where`, `people.status`, `people.married`. *New:* a quarrel between two other people, as a record (the city-politics thread's ties would carry this).

**Brings it:** Each man's friends, separately, asking you to take their side before the other does.

> It began with a love affair. While {wronged} was away, {wrongdoer} won over the young man he loved; when {wronged} came home, he took his revenge with {wrongdoer}'s wife. Now their friends will not sit at the same table, and their whole faction is choosing sides.

**Choices:**
1. **Make peace between them:** *(costs 1 action)* A roll. Success: both think better of you (+1 each) and the faction holds. Failure: both blame you for meddling.
2. **Back {wronged}:** He leads the faction from now on, and is grateful (+2). {Wrongdoer} takes his friends with him: the faction's power falls a step.
3. **Let them fight it out:** The faction is divided: its plots are weaker (-1) for a year. But a quarrel left to run ends in blood in the street.
4. **Exile them both:** Both go abroad, as rivals. Their faction sours two steps and is left without its leading men.

**Leads to:** Left alone, the quarrel becomes a street fight (a short new chained matter, not one of the thirty). Exiles abroad can bring 17.

**Why it isn't obvious:** A divided faction is the safest thing for you this year and the most dangerous thing next year.

*History: Aristotle, Politics 5.1303b, on a love quarrel between two young men of Syracuse's ruling class that split the city (date unknown, before 480). Aristotle, Politics 5.1303b: "For the constitution underwent a revolution as a result of a quarrel that arose between two young men, who belonged to the ruling class, about a love affair.".*


---

## The assembly

### 20. Land and an end to debts

**Trigger:** A citizens' leader or champion at A power or higher, the citizens' power at least the rich families', and grain 2 months or less or the citizens Angry. He moves it in the assembly himself.  
*Reads:* `board.standing`, `people.political`, `power(citizens)`, `power(rich)`, `grain`, `factions.citizens.mood`. *New:* a promise with a due date (the existing Your promise comes due could carry it).

**Brings it:** The champion of the poor. It is his move, not a request: the assembly will debate it whether you speak or not.

> {Champion} rises in the assembly and asks for two things: the land shared out among those who have none, and every debt wiped clean. Liberty rests on equality, he says, and slavery on the poverty of those who have nothing. The crowd roars. The rich go grey.

**Choices:**
1. **Back the measure:** *(costs 2 land)* The citizens warm two steps; the rich sour two steps. {Champion} won it: his influence +1.
2. **Oppose it:** The rich warm a step and the citizens sour one. {Champion} now has a cause: influence +1.
3. **Pass a smaller law of your own: the exiles' land for the poor:** The citizens warm a step and the rich stay as they are. {Champion} loses the credit (influence -1) and remembers. The exiles abroad grow angrier.
4. **Promise it once the war is won:** Only in war, or when war is near. The citizens warm a step now. The promise comes due when the war ends.

**Leads to:** A promise comes due after the war (a variant of the existing Your promise comes due).

**Why it isn't obvious:** Backing it breaks the rich, opposing it makes him a hero, stealing it makes him an enemy, and promising it only moves the bill.

*History: Plutarch, Dion 37 and 48 (356 BC: Hippo's proposal, which Dion later repealed) and Diodorus 19.9.5 (317 BC: Agathocles' promise). Both after the game's decade. Plutarch, Dion 37: "he induced Hippo, one of their leaders, to make proposals to the people for a distribution of land, urging that liberty was based on equality, and slavery on the poverty of those who had naught". Plutarch, Dion 48: "he opposed them and repealed their former decrees on this head, thereby winning their displeasure". Diodorus 19.9.5: "Agathocles promised in the Assembly both to abolish debts and to distribute land to the poor". Game: [Frostpunk 2: promises as the currency of a vote](../research/games-library/frostpunk.md#10-frostpunk-2-promises-as-the-currency-of-a-vote). Game: [Crusader Kings III: factions, discontent and the ultimatum](../research/games-library/crusader-kings-3.md#4-factions-discontent-ultimatum-civil-war).*

### 21. Diocles' law

**Trigger:** Your guard stood armed at an assembly this year, or a soldier of yours killed a citizen (the existing matter Blood in the agora), and a speaker at Notable or higher revives the old law of Diocles: no man may carry a weapon into the agora.  
*Reads:* `events.fired (bloodInAgora)`, `a flag for the guard at the assembly`, `board.standing`, `laws`. *New:* a flag that your guard attended an assembly armed; a law that keeps the guard out of the agora and weakens your side in votes.

**Brings it:** A speaker of the citizens, who has found a law older than your tyranny and a lawgiver everyone honours.

> {Speaker} reminds the assembly of Diocles, who made it death to bring a weapon into the agora. When Diocles himself walked in with a sword by mistake, he fell on it rather than break his own law. {Speaker} asks only that the law be kept again.

**Choices:**
1. **Accept the law:** The citizens warm two steps. Your guard can no longer stand in the agora: your side is weaker in votes (-1), and so is any man who would seize the agora by force.
2. **Have your men vote it down:** The citizens sour a step, and {speaker} gains a cause (influence +1).
3. **Keep it in public, and keep men close by:** The citizens warm a step now. Each season, a chance the city sees the swords under the cloaks: then they sour two steps.
4. **Arrest {speaker}:** He is held, the citizens sour two steps, and his law becomes a cause: plots gain heart (+1).

**Leads to:** The law and the lawgiver's shrine are tied: if you tear down his shrine (29), this matter is likelier; if this matter comes first, the shrine is harder to touch.

**Why it isn't obvious:** The law costs you the guard where votes happen, and everyone who would strike you there loses it too. Fighting it costs the citizens; faking it is a gamble.

*History: Diodorus 13.33.2 to 13.33.3, Diocles' law and death (about 410s). The revival is invention. Diodorus 13.33.3: "he cried out, "Not so, by Zeus, I will even uphold them." And drawing the sword he slew himself.".*

### 22. A Corinthian speaks for Syracuse

*Counted under foreigners in the city.*

**Trigger:** The citizens' leader is a foreigner (Nicoteles the Corinthian, at the start) and stands at A power or higher, and the rich families' leader is hostile to him. The rich move that only citizens may speak in the assembly.  
*Reads:* `people (nicoteles, or a census leader marked foreign)`, `board.standing`, `factions.rich`, `people.opinion`. *New:* a mark for a person who is not a citizen.

**Brings it:** The rich families' leader. He has noticed that the man who leads the Syracusans is not a Syracusan.

> {Mover} has a motion for the assembly: no man who is not a citizen of Syracuse may address it. Everyone knows whom he means. {Foreigner}, a Corinthian, has led the Syracusans for years, and the crowd loves him for it.

**Choices:**
1. **Back the motion:** {Foreigner} is silenced: influence -2. The rich warm a step and the citizens sour one. With no voice left, he turns to plotting.
2. **Oppose it:** The rich sour a step. {Foreigner} is grateful (+2) and speaks for you in the assembly for a year.
3. **Make him a citizen by decree:** The rich sour two steps; the citizens warm a step. {Foreigner} owes you (+2). Every foreigner in Syracuse now knows the way up.
4. **Stay out of it:** The side with more backing in the assembly wins. You owe nobody, and nobody owes you.

**Leads to:** A silenced Nicoteles is easy prey for a Spartan who wants to look like a liberator (the existing matter The Spartan envoy, in which Aristus kills him).

**Why it isn't obvious:** Silencing him pleases the rich and makes a plotter; protecting him costs the rich and binds a popular man to you, for a while.

*History: Diodorus 14.10.3 names Nicoteles the Corinthian as a leader of the Syracusans (404). The motion is invention. Diodorus 14.10.3: "then he slew Nicoteles the Corinthian, a leader of the Syracusans".*


---

## Old grudges

### 23. Rites at a condemned man's tomb

**Trigger:** A man you had executed, or who died in your prison, at least a year ago; it is the same season of the year he died, and his kin are free and hold a grudge. Their rites at his tomb draw a crowd.  
*Reads:* `people.status (dead)`, `the log (who killed him)`, `people.kin`, `people.grudges`, `season`. *New:* a record of who died at your order, and when.

**Brings it:** Nobody asks. Your officials report the crowd at the tomb and ask what you want done.

> A year ago today {dead} died at your order. This morning {kin} brought wine and oil to the tomb, and by noon a crowd had gathered: some to mourn, some to be seen mourning.

**Choices:**
1. **Let the rites go on:** {Kin} thinks a little better of you (+1). But a crowd that mourns your victim is a place where plots are made: plots gain heart (+1) for a season.
2. **Forbid the rites:** {Kin} becomes your rival, Bereaved. The citizens sour a step: the city has always cared how its dead are treated.
3. **Send an offering to the tomb:** *(costs 1 silver)* A roll. Accepted: {kin}'s grudge is laid to rest. Refused: the offering is thrown in the street, and the rich who saw it sour a step.
4. **Allow the rites, for kin only, behind closed doors:** No crowd and no plot. {Kin} keeps his grudge, and his opinion falls a step.

**Leads to:** A forbidden family becomes a rival who remembers (the feud record). An accepted offering ends it.

**Why it isn't obvious:** Each answer trades the kin against the crowd: the gentler you are to the family, the more room the crowd has.

*Invention. Context: Syracuse quarrelled bitterly over the burial of its dead, and exiled Diocles over it (Diodorus 13.75.5, about 408). Diodorus 13.75.5: "Finally the Syracusans not only buried the remains of the dead but also by turning out en masse paid honour to the burial procession. Diocles was exiled".*

### 24. The orphans come of age

**Trigger:** Chained: eight seasons after you used the orphans' estates (4). The eldest heirs are grown, and their guardians are men of the great houses.  
*Reads:* `flags.orphansDebt`.

**Brings it:** The heirs' guardians, heads of the great houses, on the heirs' behalf. They want the estates back, with what they would have earned.

> Two years ago you borrowed the estates of the city's orphans. The eldest of them are men now, and {guardian}, who speaks for them, wants the estates returned with what they would have earned in the meantime.

**Choices:**
1. **Repay in full:** *(costs 4 silver)* The rich warm a step. Your word is good.
2. **Repay in land, and part in silver:** *(costs 1 land, 1 silver)* The debt is settled and nobody is delighted.
3. **Give the eldest heir a post instead:** You give up one of your town commands to the eldest heir. {Guardian} is satisfied (+1). A young man owes you his first office, and is now a name on the board who can climb, and the town is his, not your own man's.
4. **Say the estates built the city's walls:** The rich sour two steps and {guardian} holds a grudge. The heirs grow up hating you: one of them is Notable and your enemy.

**Leads to:** Refusing makes a new young enemy, who can climb the ladder like anyone else.

**Why it isn't obvious:** This is the bill for 4. The cheapest answers today make the most expensive enemies.

*Invention, following on from pseudo-Aristotle, Economics 2.2.20 (which does not say what happened when the orphans came of age). Game: [Suzerain: delayed consequences that come due](../research/games-library/suzerain.md#5-delayed-consequences-that-come-due).*

### 25. Two houses, one command

**Trigger:** A town you hold, or an ally, has no commander of your choosing, and its two leading houses have an old feud. Both want the command.  
*Reads:* `board.commands`, `island.cities (side syracuse or ally)`, `census (each town's council)`. *New:* a feud between two census houses (or simply: pick the first two council members).

**Brings it:** Both houses, at once, each warning you about the other.

> Two houses run {town}, and they have hated each other since their grandfathers' day. {First} and {second} each ask you for the command of the town, and each swears the other would sell it to Carthage.

**Choices:**
1. **Name both, to watch each other:** Neither can open the gates without the other knowing: betrayal is much harder. But they quarrel over everything: {town}'s men -1.
2. **Name the stronger house:** {Town}'s men +1. The other house sulks: {town} cools a step. Betrayal is as likely as ever.
3. **Send a Syracusan of your own:** Betrayal is least likely. Both houses resent it: {town} cools a step. One of your men leaves the city.
4. **Let the town choose:** {Town} warms a step. The winner owes you nothing, and the loser blames you anyway.

**Leads to:** Any commander may later offer to sell the town (the existing matter A general's offer).

**Why it isn't obvious:** Safety from betrayal costs the town's strength or its goodwill; the town's goodwill costs your say over who holds it.

*History for pairing enemies so that neither can act: Carthage's council in 310 (Diodorus 20.10.1 to 20.10.2), which went wrong. Used here as a precedent; the matter is invention. Diodorus 20.10.1: "it appointed as generals of the armies Hanno and Bormilcar, men who had an inherited feud". Diodorus 20.10.2: "The councillors thought, indeed, that because of the private mistrust and enmity of the generals the safety of the city as a whole would be secured; but they completely missed the truth.".*


---

## The sea and trade

### 26. The admiral's own peace

**Trigger:** The fleet's holder is someone other than you, has been at sea or abroad with the ships for two seasons or more, and stands at A power or higher. He comes home having settled a war between other cities, to his own credit.  
*Reads:* `offices.fleet`, `people.where`, `board.standing`, `fleet orders`. *New:* a fleet holder away with the ships, as a state (the petitions draft needs it too); a standing with cities abroad.

**Brings it:** Nobody asks. The admiral sails into the Great Harbour to cheering, and his news arrives before he does.

> {Admiral} is home with the fleet, and the harbour is cheering him. While he was away he settled a war between two cities of Italy: he paid the ransoms himself and made them swear peace. Every Greek in Italy knows his name. Your plans for Italy needed those cities at war.

**Choices:**
1. **Honour him:** His influence +2 and he has friends abroad. Your way into Italy is shut for now.
2. **Relieve him of the fleet, and give it to another:** The fleet goes to {successor}. {Admiral} becomes your rival, Humiliated, and his friends abroad remain his.
3. **Say the peace was your order:** The cities abroad think better of you. {Admiral} knows the truth: his opinion falls two steps.
4. **Disown the peace:** The cities abroad are angry with you, and {admiral} sours a step. You keep the chance to step in later.

**Leads to:** A relieved admiral comes back with his price (2, The loser's price).

**Why it isn't obvious:** Credit, control or your plans abroad: you can keep any two, never all three.

*History: Diodorus 14.102.2 to 14.102.3 (about 389): Leptines settled the war between the Italian Greeks and the Lucanians, and Dionysius took the fleet from him and gave it to Thearides. Diodorus 14.102.3: "He won great acclaim among the Italian Greeks, having settled the war, as he had, to his own advantage, but without any profit to Dionysius.". Diodorus 14.102.3: "Consequently he relieved Leptines of his command and appointed Thearides, his other brother, commander of the fleet.". Game: [Root: Vagabond relationships, aid that feeds a rival](../research/games-library/root.md#9-vagabond-relationships-hostility-and-coalition).*

### 27. Leave to cut timber

**Trigger:** You began building ships (or a great work that needs timber), and the forests of Mount Etna are not enough: a second such work in a row, or the Sicel towns near Etna are against you.  
*Reads:* `inputs (buildSquadron, beginWork)`, `works`, `island.cities (towns near Etna)`. *New:* timber as a need of ships and works.

**Brings it:** An envoy of an Italian Greek city with forests to sell. His city will give leave to cut, for silver and a promise.

> Etna's firs and pines will not build all the ships you want. An envoy from Italy offers leave to cut on his city's hills, with teams to haul the logs to the sea. The price is silver, and one thing more: his city's timber must never be turned against the Greeks of Italy.

**Choices:**
1. **Buy leave, and give the promise:** *(costs 2 silver)* The work is on time. If you ever make war on a Greek city of Italy, the cities there turn against you all at once.
2. **Cut on Etna alone:** The work takes a season longer, and the Sicel towns near Etna cool a step: those are their forests.
3. **Take it from an unguarded shore:** The timber is free and on time. The cities of the strait take alarm (the existing matter Rhegium takes alarm), and the cities abroad think worse of you.

**Leads to:** Taking it leads to the existing Rhegium takes alarm. The promise can bind you years later.

**Why it isn't obvious:** Buying it costs silver and ties your hands in Italy; Etna costs time and the Sicels; theft costs nothing now and much later.

*History: Diodorus 14.42.4 (about 399): half his woodmen went to Etna, half to Italy with leave to cut. The price and the promise are invention. Diodorus 14.42.4: "After obtaining leave to transport timber from Italy he dispatched half of his woodmen to Mount Aetnê".*


---

## Foreigners in the city

### 28. A suppliant at the altars

**Trigger:** A beaten leader flees to Syracuse: a Sicel lord whose own people turned on him, a disgraced Carthaginian officer, or the first man of a town that changed sides. He sits at the altars in the agora by night and gives himself and his land to the city.  
*Reads:* `island.cities (changed side within 1)`, `island.carthage.people (disgraced)`, `census`. *New:* a guest held on the Island, as a lasting object.

**Brings it:** He asks for nothing but his life, and the city answers on its own: the people's speakers want him punished, the old men want him spared.

> At dawn the agora found a man at the altars: {guest}, who held {town} until his own people turned on him. He gives himself and his land to the city. {Speaker} wants him punished as an enemy. The old men say a suppliant at the altars belongs to the gods.

**Choices:**
1. **Spare him, and send him to Corinth on an allowance:** *(costs 2 silver)* The rich and the gods approve: the rich warm a step. The citizens' speakers wanted blood: the citizens sour a step. The town that drove him out cools a step.
2. **Give him to the crowd:** The citizens warm a step. The rich sour a step, and you are called impious: the next bad sign is read against you.
3. **Keep him on the Island as your guest:** His friends in {town} will not move against you while you hold him: {town} cannot fall below where it stands now. His enemies there are suspicious: {town} cools a step.
4. **Sell him back to the men who drove him out:** Silver +2, and {town} warms two steps. A suppliant sold from the altars is an offence to the gods: the rich sour a step, you are called impious, and cities abroad hear that Syracuse sells suppliants.

**Leads to:** An impious name feeds 10, One sign, two readings. A guest can be bargained over in a later embassy.

**Why it isn't obvious:** The city is split before you speak: whatever you do, one side of it watches you overrule it.

*History: Diodorus 11.92.1 to 11.92.3 (about 451): Ducetius at the altars; the people's speakers wanted him punished, the elders spared him and he was sent to Corinth. Diodorus 11.92.1: "seating himself at the altars he became a suppliant of the city, placing both his person and the land which he controlled at the disposition of the Syracusans". Diodorus 11.92.3: "the more fairminded of the elder citizens came forward and declared it as their opinion that they should spare the suppliant".*


---

## Building works

### 29. Stone from a hero's shrine

**Trigger:** City walls are being built (the existing Sixty thousand hands, or a great work of walls) and you have 2 silver or less, or the work is behind. Weighted up when Carthage's anger is 7 or more.  
*Reads:* `events.fired (epipolaeWall)`, `works`, `silver`, `clock`.

**Brings it:** The overseer of the walls. He has found good dressed stone close at hand: the shrine the city built for Diocles the lawgiver.

> The overseer of the walls has found what he needs: good dressed stone, already cut, a hundred paces from the line. It is the shrine the city built to Diocles the lawgiver, who died for his own law. Pull it down, he says, and the walls go up a season sooner.

**Choices:**
1. **Tear it down for the walls:** The walls are a season sooner and silver +1. The citizens sour a step, you are called impious, and Diocles' law is likelier to be revived (21).
2. **Buy stone from the quarries:** *(costs 2 silver)* Nothing else changes.
3. **Move the hero with full rites to a new shrine:** *(costs 1 silver)* The citizens warm a step. The priests choose the day: the walls wait a season.

**Leads to:** Tearing it down makes 21, Diocles' law, likelier.

**Why it isn't obvious:** With Carthage coming, a season matters more than a shrine; with Carthage far, the shrine matters more. The quarry is the safe middle and costs silver you may not have.

*History: Diodorus 13.35.2: Diocles' shrine, built at public expense, was torn down by Dionysius when the city walls were being built. Diodorus 13.35.2: "built a temple in his honour at public expense — the one which was torn down by Dionysius at a later time when the walls of the city were being constructed".*

### 30. His name on the gate

**Trigger:** A great work is under way, you are short of silver for it, and a rich man at Notable or A power offers to pay for one part of it (a gate, a tower, the roof of the workshops) if his name is cut over it.  
*Reads:* `works`, `silver`, `board.standing`, `people.faction`. *New:* a man's monument, which adds to his following for as long as it stands.

**Brings it:** The rich man himself. He wants the city to read his name every time it walks through the gate.

> {Donor} will pay for the new gate himself, every stone of it. He asks one thing: his name cut deep over the arch, where the whole city will read it each time it walks through.

**Choices:**
1. **Accept, with his name:** The gate is paid for (silver +2 to the work). His name is on it for good: influence +2, and he climbs.
2. **Accept, but in the city's name:** A roll. He agrees: silver +2, and he thinks better of you. He refuses: no silver, and he is offended.
3. **Accept, with both your names, yours first:** Silver +1 to the work. His influence +1. He grumbles about the order: opinion -1.
4. **Refuse:** The work waits a season. He is offended: opinion -1.

**Leads to:** A man with a monument climbs the ladder; at A power he starts asking for seats (1, The empty chair).

**Why it isn't obvious:** His silver builds your gate and his following at the same time. The cheaper you get it, the more he is worth afterwards.

*Invention. Game: [Twilight Struggle: your best card fires your enemy's event](../research/games-library/twilight-struggle.md#1-playing-a-card-with-your-opponents-event).*


---

## Testing myself: is any choice plainly best?

I went through the thirty asking one question: would a player who reads only the outcome lines pick the same choice every time? Eight failed in my drafts (seven while writing, one after the count below). Here is each, before and after.

| # | Matter | The problem | The rewrite |
|---|---|---|---|
| 10 | One sign, two readings | The great sacrifice soothed the city and cost only silver and grain: the safe pick every time. | The sacrifice now answers nothing: the rival keeps his reading and gains influence. Only the gamble can hurt him. |
| 12 | The Festival of Liberation | "Give the day to your own victory" had no downside once you had a win. | The old houses call it theft of their grandfathers' festival (the rich sour a step) and the speaker holds a grudge. Hosting it yourself also still feeds the speaker. |
| 16 | Someone else's roof | Paying the house's price was cheap and pleased everyone. | He takes the silver but not the insult (no gain in goodwill), and every later returner expects to be paid. |
| 17 | The exiles at Rhegium | Two silver to Messana ended the danger. | The gift only buys a year: the exiles keep talking and the matter can come back. The pardon ends the cause but brings old grudges home. |
| 24 | The orphans come of age | The post for the eldest heir cost nothing. | It now costs one of your town commands, handed to a young man who can climb. |
| 27 | Leave to cut timber | Buying leave was plainly right whenever you had the silver. | The Italians also want a promise that their timber is never used against them, which can bind you years later. |
| 28 | A suppliant at the altars | Sparing him pleased the rich and the gods and cost little; selling him paid well with one small cost. | Sparing him now angers the citizens' speakers and the town that drove him out, as in the source; selling him is impious and sours the rich. |
| 29 | Stone from a hero's shrine | Moving the hero with rites was cheap and pleased the citizens. | The priests choose the day: the walls wait a season. Now it depends on how close Carthage is. |


**The rough count.** A small script scored every choice with the same weights (a mood step 1.2, a silver or a month of grain 0.8, a land 1, a grudge -0.8, a rival -2, plots gaining heart -1.5, Carthage's anger -1, a rival's influence -0.6 a point, half weight for each side of a roll). It cannot see delayed bills, flags or chains, so it is a smoke test, not a verdict. Where one choice beat the next by 1.5 or more, I looked again by hand:

| # | Matter | Top choice by the count | Lead | Verdict by hand |
|---|---|---|---|---|
| 1 | The empty chair | Let the assembly choose | 1.6 | Not dominant. The vote scores 0 only because the count can't see that it seats whichever man is strongest, often your worst enemy. Kept. |
| 19 | A quarrel over a love affair | Let them fight it out | 1.5 | Not dominant. The count can't see the street fight a year later. Kept. |
| 24 | The orphans come of age | Give the eldest heir a post instead | 2.2 | Not dominant. The count can't see the lost town command or the new climber; I made that cost explicit (above). Kept. |


## What the engine would need

Gathered from the cards' *New* lines and the JSON's `draft.newConditions` and `draft.newEffects`. Several overlap with the gaps listed at the end of `docs/drafts/petitions-draft.md`.

**Records the game doesn't keep yet**
- A seat falling empty, and who lost a seat he asked for (1, 2). `board.losses` only records seats *you* lose.
- Who died at your order, and when (23).
- Private grain stores held by a rich house (8). The convoy contractors are the nearest thing.
- A quarrel between two people other than you (19, 25). The city-politics thread's ties would carry this, so it should wait for that design.
- Flags for a bread riot this year (9), your guard standing armed at an assembly (21), and houses given out while a man was in exile (16).
- Counts of squeeze actions and coin strikes over the last few seasons (5, 6). Jacob's test showed the need: coin struck 12 times for silver once.

**Effects that don't exist yet**
- Effects that land later: grain next year, a debasement found out by a roll, men hidden under cloaks found out by a roll (5, 6, 7, 21).
- A great work going slower or faster (3, 27, 29, 30).
- Named promises that come due, and oaths to towns that cost you when broken (2, 11, 20, 27). The petitions draft's 17 needs oaths too.
- Standing with cities abroad, friends abroad, and a man away from the city for a while (2, 26, 27, 28). The `friendsAbroad` switch may already hold some of this.
- Votes held on the spot: a seat, a motion, a town's command (1, 22, 25).
- Town commands given, shared or handed on (2, 24, 25).
- Guard extras: pay in grain for a time, a company that leans to a rich man in plots, a share of silver each season, the guard for sale, a lasting bonus in votes (4, 13, 14, 15, 21).
- A pardon for the exiles, and a foreign city threatening war (17); a new leader for a faction (19); a new named person entering at Notable (24); a guest held on the Island (28); fixed grain prices that keep ships away (8, 13).

**Flags one matter leaves for another**
- *Impiety* (7, 28, 29) makes 10 likelier and harder.
- *Returners treated well, badly or paid* (16) decides 17 and the existing Terms for Aetna.
- *Orphans' debt* (4) brings 24; the *herd trap* (6) brings 7; *Diocles' shrine torn down* (29) makes 21 likelier.
- *Refund trick* and *honest levy* (3) change what the next call on the city's purse brings.

**Cheapest to try first.** Seven can be written with conditions and effects that already exist, once a few lines of trigger code are added the way `board.ts` fires its matters: 7, 9, 10, 12, 18, 20 (without the promise) and 23. Two more need only one new effect each, for one choice: 21 (the hidden guard) and 22 (the vote).


## The closing table

How often is my guess for a 30-season game, before any count. Chains are the matters each one can lead to.

| # | Matter | Area | Trigger, in short | How often | Leads to |
|---|---|---|---|---|---|
| 1 | The empty chair | Seats and the board | a seat's holder dies, flees, is held or exiled; two men want it | 1 to 3 a game (each seat that loses its holder) | 2, The loser's price |
| 2 | The loser's price | Seats and the board | a season after a man of standing lost a seat | 1 to 2 a game (after empty chairs and votes) | the existing A general's offer; 25, Two houses, one command |
| 3 | Money back, then money kept | Money and the mint | a big work under way and silver 1 or less | about 1 a game, once each | 20, Land and an end to debts |
| 4 | The orphans' estates | Money and the mint | the guard is owed more than you have | 0 to 1 a game (only when the guard can't be paid) | 24, The orphans come of age |
| 5 | The silver runs thin | Money and the mint | coin struck 3 times in 4 seasons, little coming in | 1 a game for a player who leans on the mint | the existing Coins of tin; the existing Light coins |
| 6 | No tax on new herds | Grain and prices | 4 squeezes in 6 seasons and grain 3 or less | 0 to 1 a game (a squeezing player) | 7, Beasts on every altar |
| 7 | Beasts on every altar | Gods, oracles and festivals | two seasons after the herd trap | only after the herd trap | 10, One sign, two readings |
| 8 | One man's granaries | Grain and prices | grain 2 or less and a rich man holds the harvest | 1 a game (a lean winter) | 9, Bread from a rival's hand |
| 9 | Bread from a rival's hand | Grain and prices | famine or a bread riot, and an unfriendly man of standing | 0 to 2 a game (famine and a rising man) | 20, Land and an end to debts |
| 10 | One sign, two readings | Gods, oracles and festivals | a bad sign, and a rival or an Angry faction | 1 a game (after bad signs) | 12, The Festival of Liberation |
| 11 | An oath at the Palici | Gods, oracles and festivals | a free Sicel town afraid of your army | 0 to 2 a game (marching among Sicel towns) | the existing Carthage's envoys; 28, A suppliant at the altars |
| 12 | The Festival of Liberation | Gods, oracles and festivals | spring, tyranny, unhappy citizens, a champion | about 1 a game under a tyranny | 21, Diocles' law |
| 13 | Pay that buys no bread | The mercenary guard | grain 2 or less while the guard is paid in silver | 1 a game (a lean winter with a paid guard) | 15, Citizens' rights for the old soldiers; the existing Punic silver for a captain |
| 14 | A company for hire | The mercenary guard | pay late, and a rich man of standing with silver | 0 to 1 a game (late pay) | nothing chained |
| 15 | Citizens' rights for the old soldiers | The mercenary guard | a long peace and a loyal guard | 0 to 1 a game (a long peace) | 21, Diocles' law |
| 16 | Someone else's roof | Exiles and returners | an exile comes home after houses were given out | 1 to 2 a game (each return from exile) | 17, The exiles at Rhegium; the existing Terms for Aetna |
| 17 | The exiles at Rhegium | Exiles and returners | two or more exiles abroad, peace with Carthage | 0 to 1 a game (two or more exiles abroad) | 16, Someone else's roof; the existing Rhegium takes alarm |
| 18 | A funeral against the law | The rich families | a great man of the rich houses dies | 1 a game (each great man's death) | 23, Rites at a condemned man's tomb |
| 19 | A quarrel over a love affair | The rich families | two men of one faction, one of them away | rare: 0 to 1 a game | 17, The exiles at Rhegium |
| 20 | Land and an end to debts | The assembly | a champion of standing, the citizens strong and hungry | about 1 a game (a hungry city and a champion) | the existing Your promise comes due |
| 21 | Diocles' law | The assembly | armed men in the agora, and a speaker | 0 to 1 a game (armed men in the agora) | 29, Stone from a hero's shrine |
| 22 | A Corinthian speaks for Syracuse | Foreigners in the city | the citizens led by a foreigner of standing | 0 to 1 a game (405 start, while Nicoteles lives) | the existing The Spartan envoy |
| 23 | Rites at a condemned man's tomb | Old grudges | a year to the season since a man died at your order | 1 to 2 a game for a harsh ruler, none for a mild one | nothing chained |
| 24 | The orphans come of age | Old grudges | eight seasons after the orphans' estates | only after the orphans' estates | nothing chained |
| 25 | Two houses, one command | Old grudges | a town command to fill, and two feuding houses | 0 to 2 a game (each town command you fill) | the existing A general's offer |
| 26 | The admiral's own peace | The sea and trade | the fleet's holder abroad two seasons, a man of standing | 0 to 1 a game (a fleet holder at sea) | 2, The loser's price |
| 27 | Leave to cut timber | The sea and trade | ships being built and Etna's timber short | 0 to 1 a game (building ships) | the existing Rhegium takes alarm |
| 28 | A suppliant at the altars | Foreigners in the city | a beaten leader flees to Syracuse | 0 to 1 a game (a town turning or a Carthaginian disgraced) | 10, One sign, two readings |
| 29 | Stone from a hero's shrine | Building works | walls being built, silver short or the work behind | 0 to 1 a game (walls under way) | 21, Diocles' law |
| 30 | His name on the gate | Building works | a great work short of silver, a rich man of standing | 0 to 1 a game (a great work short of silver) | 1, The empty chair |

## What I left out

- **Already in the game, so not repeated:** a mercenary who kills a citizen (Blood in the agora), the Campanians' price and their seizure of Entella, the plunder of the Phoenician merchants (a choice in War, while Carthage is sick), the mercenaries' demand for pay, the tin coins, Demeter's ornaments, the spring festival, the bad omen (10 builds on it instead), and the twenty petitions of `docs/drafts/petitions-draft.md` (Gelon unarmed, the fine Philistus paid, the bones of the dead and the rest).
- **Too close to another thread's ground:** Dexippus, the Spartan commander dismissed on suspicion (Diodorus 13.96.1), reads as suspicion of the inner circle, so only his "faithful followers" line stays, in 1. The great oath at Demeter's shrine (Plutarch, *Dion* 56) is a test of a suspected man, so 11 uses the Palici instead. The tyranny thread's measures (the five-year tax, the listeners, houses for the guard, the property of the condemned) and the conquest thread's newcomers and land as pay are not touched. A strife between rich and poor in an allied town (Gela, Diodorus 13.93.2) was cut as too close to the conquest thread's town boards.
- **No saved text, so not used:** Aristotle's story of the Sicilian who bought up all the iron and was told by Dionysius to leave the city (*Politics* book 1) would make a better grain or trade matter than 8, but book 1 is not among the saved texts. If Jacob saves it, 8 can become history.

## Notes and questions for Jacob

I didn't touch `docs/handoff.md`, `docs/decisions.md`, `docs/later.md` or `docs/scope.md`, since other threads are editing them, so the notes that would go there are here.

**Questions**
1. Should these thirty share the board's limit of two matters a season, or have a draw of their own? I suggest sharing it, so they never crowd a season.
2. In nine matters the rival moves before you are asked (rule 1 above). Do you want more of that kind, or is nine enough?
3. Several matters lean on precedents outside 405 to 395: Gelon's funeral law (about 478), the Festival of Liberation (about 466), Ducetius at the altars (about 451), Miltas and the eclipse (357), Hippo's land law (356), Agathocles' promise (317) and Carthage's paired generals (310). I've treated them as things the city remembers or would do again. Keep them, or hold matters to the decade's own events?
4. The love quarrel (19) is Aristotle's story, and its details are adult (one man's revenge with the other's wife). The player text says only what the source says, plainly. Keep it, soften it, or cut it?

**Ideas to park in `docs/later.md`, if you agree**
- A short street-fight follow-up for 19, when a quarrel is left to run.
- "The new citizens shut out": after your fall, the guard men you enrolled (15) fight to keep their votes, as Gelon's did (Diodorus 11.72.3).
- An astronomer rewarded for predicting an eclipse (Plutarch, *Dion* 19, Helicon of Cyzicus), as a matter about who reads the sky for you.
- The iron story above, once saved.

## How I checked

- **Every quote was checked by script** against the saved file it names: the phrase must appear word for word, and the passage number must exist as a line. All of them passed. Files: in the Phoenician-Punic World repo (read only), `sources/diodorus/english/book11-38-72.loeb.txt`, `book11-73-92.loeb.txt`, `book13-1-42-91-96.loeb.txt`, `book13-gaps.txt`, `book14-1-18-97-117.loeb.txt`, `book14.loeb.txt`, `book19.loeb.txt`, `book20.loeb.txt`; `sources/plutarch/dion.perrin.txt`; `sources/sicily-tyrants/aristotle-politics-5.rackham.txt` and `pseudo-aristotle-oeconomica-2-2.armstrong.txt`. In this repo, `sources/diodorus/book14-19-40.loeb.excerpts.txt` (for 17; the website repo has no 14.40).
- **The same script** refuses a card with code words in player text, a name in braces with no part cast for it, fewer than two or more than four choices, no default choice, or a "leads to" that names a matter that doesn't exist.
- **Games** are cited only from the games library in PR #139 (`docs/research/games-library/`); the links resolve once that PR is merged. I didn't open any game page myself.
- **Not done:** nothing was run in the simulation. The JSON is not loaded by the game or checked by `npm test`, because drafts aren't, and several effects in it don't exist yet. The numbers are a first guess, not tuned.
