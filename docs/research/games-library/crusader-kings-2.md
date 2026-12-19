# Crusader Kings II (Paradox Development Studio, 2012; wiki pages verified for patches 2.6 to 2.8 as noted per mechanic; the game's final patch is 3.3, from memory)

The predecessor of CK3: play a dynasty in medieval Europe (later Asia and Africa), one ruler at a time. Over seven years of expansions it gained most of the systems CK3 later rebuilt: plots, ambitions, favours, a voting council, societies.

**Sources opened for this card:** 14 pages. **Mechanics from memory:** 0 (single claims marked unverified where so).

Note: `docs/game-research.md` names CK2 plots and favours as the ancestors of CK3's schemes and hooks but did not open any CK2 page. This card extends it with rules-level detail.

## Mechanics

### 1. Plots and plot power
- **How it works:** A plot is "a scheme where multiple co-plotters cooperate toward a specific goal." You lead one plot at a time but may back any number. Plots have a power bar: military plots gain power from backers' troops (a vassal counts double the ratio of his levies to the liege's; foreign backers count one third), intrigue plots from backers' intrigue skill. Each plot has a threshold, for example revoking a vassal's title needs 80% strength and 1 backer; fabricating a claim on your liege needs 75% and 3 backers (60% chance) or 100% and 5 backers (90% chance). Backers show as willing, bribable or unwilling.
- **Problem it solves:** Conspiracy needs other people, so a plot is a coalition you must recruit, and it can be seen growing. Maps to **AI rivals with no will** (AI characters run plots against you) and **Enemies you don't remember** (the plot names its backers).
- **How it feels in play:** Recruiting backers is the game: each name added is a risk of discovery and a step toward the threshold.
- **What players complain about:** None sourced for this card. (The "a bit too random" and "very binary" quotes in `docs/game-research.md` are about CK3's own first scheme system, not CK2.)
- **Source:** [Plot - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Plot), opened (page verified for 2.8).

### 2. Murder plots: survival chances, discovery and blowback
- **How it works:** A murder plot gets "opportunities" (attempt events) more often as plot power rises, with big multipliers at 100%, 150% and 200%. The target survives 25% of attempts by default, but a relevant trait replaces that: Trusting 10%, Craven 50%, Paranoid 66%. Paranoid targets are 10 times more likely to sense plots. After an attempt the murderer is discovered 25% of the time if it succeeded, 50% if the victim lived. Blowback is heavy and specific: the target gets -200 opinion of the implicated plotter (stacking); a successful murderer gets "Known Murderer" (-10 with everyone for 50 years), Kinslayer if family, and the victim's parents and children take -100 and become rivals who may try to kill him. Imprisoning the plot's head ends the plot without tyranny.
- **Problem it solves:** Murder is possible but rarely clean; the consequences create the next enemy. Maps to **Losing that feels random** (the target's traits set the odds and are visible) and **Enemies you don't remember** (a failed attempt makes a sworn enemy with a reason).
- **How it feels in play:** Killing a paranoid duke is slow and risky; a botched attempt hands him a -200 grudge.
- **What players complain about:** None sourced for this card.
- **Source:** [Assassination - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Assassination), opened.

### 3. Ambitions
- **How it works:** An adult character holds one ambition at a time, picked from a list (Become a Councillor, Become Heir, Get Married, Amass Wealth, Acquire Title, Become King of X, Have a Son, Improve an Attribute, and others). Completing it pays out: Become King of X +500 prestige, Acquire Title +200 prestige, Become Councillor +1 in that skill. An ambition can be dropped only after holding it 3 years; some (Become King, Forge Bloodline) cannot be dropped. AI characters hold ambitions too, and with the Conclave expansion some (Become Heir, Get Married) are AI-only.
- **Problem it solves:** Every character, including the AI, wants something specific, so their behaviour has a direction. Maps to **AI rivals with no will** (an AI vassal who wants a council seat or a title acts on it) and **Long quiet stretches** (a personal goal to chase).
- **How it feels in play:** You can read a rival's ambition and know what he will push for; you can satisfy it to buy him, or block it.
- **What players complain about:** None sourced for this card.
- **Source:** [Ambition - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Ambition), opened.

### 4. Favours
- **How it works:** A favour is a debt one character owes another (Conclave DLC); a character can owe you at most one. Earned by buying it (gold plus good opinion), by events (a steward offered a county takes a favour instead, a caught thief councillor buys your silence), by supporting someone's council vote, or by a vassal war ending in surrender. Spent to force a specific yes: make a councillor vote as you for 3 years, force a marriage or betrothal that cannot then be broken, force someone into your faction (he takes -5 "Coerced" opinion for 10 years), force your liege to give you a council seat he cannot take back for 5 years, or make an elector vote with you for 10 years.
- **Problem it solves:** Gives obligations a single, countable form that converts into exactly one act. Maps to **Power handed to you with no downside** (a favour is used up; you must earn another) and **Repetition** (one favour per pair limits squeezing the same man).
- **How it feels in play:** A favour is a card in hand you save for the vote or the marriage that matters.
- **What players complain about:** None sourced for this card.
- **Source:** [Favors - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Favors), opened (page verified for 2.6, flagged possibly outdated).

### 5. The voting council (Conclave)
- **How it works:** With Conclave, the council votes on laws and on key acts: declaring war, granting or revoking titles, imprisoning, banishing and executing. A normal vote needs 2 yes votes for counts and dukes, 3 for kings and emperors. Each councillor has a stance: Loyalist (backs the liege unless it cuts his own power), Pragmatist (path of least resistance), Glory Hound (wants prestigious wars and a strong crown), Zealot (religion first), Malcontent (opposes unless he gains). Opinion shifts votes (a Loyalist gets +0.4 per opinion point; a Malcontent -1.6 per negative point); traits and relationships shift them too (+20 for a Malcontent if the liege is his rival). Huge vassals tend to be Malcontents. The liege can override a "no", but that counts as tyranny and makes the council discontent.
- **Problem it solves:** The ruler's great acts need other people's consent, and each councillor's reasons are legible. Maps to **Power handed to you with no downside** (arrest and execution need votes or cost tyranny) and **AI rivals with no will** (Malcontents oppose on principle).
- **How it feels in play:** Before arresting a duke you count votes and trade favours; an override is a public act of tyranny.
- **What players complain about:** None sourced for this card.
- **Source:** [Council vote - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Council_vote), opened.

### 6. Factions and ultimatums
- **How it works:** Vassals join factions with opinion limits per type: Independence factions take members up to 60 opinion of the liege, and members below 80 will not leave; Claimant factions take members above 25 only at a reduced rate. AI faction leaders may issue an ultimatum once the faction's strength reaches 75% of the liege's, much more likely at 100% and 150%. Players are warned at 70%. Most factions will not issue an ultimatum while the liege is defending in a war or attacking in a holy war or claim war. If refused, all members revolt together under a temporary rebel title. Conclave added "Increase Council Power" and "Oust Ruler" factions, which force council powers on the crown.
- **Problem it solves:** A visible threshold of danger, with the AI choosing when to strike. Maps to **AI rivals with no will** and **Losing that feels random** (the warning at 70%).
- **How it feels in play:** The rule against ultimatums during defensive wars lets a ruler deliberately keep a war going to hold off a revolt.
- **What players complain about:** None sourced for this card.
- **Source:** [Factions - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Factions), opened.

### 7. Merchant republic: patrician families and the Doge election
- **How it works:** A merchant republic (The Republic DLC) has five leading families, each headed by a Patrician, each with a Family Palace, trade posts and its own levies. When the Doge dies, the family head with the highest Respect wins: Age ÷ 2 + 2 × Prestige + 5 × Campaign Fund. Money put in the campaign fund is spent when the election happens. Patricians may war and plot against each other over trade posts and cities, but not against the Doge. Each adult male family member at court takes 1/10 of the Doge's monthly income (10 of them leave him only half). A family that dies out is replaced from the Doge's court.
- **Problem it solves:** A republic whose politics is five rival houses competing in money and prestige for one elected office. Maps to **AI rivals with no will** (rival families campaign and seize trade posts) and **Enemies you don't remember** (exactly five houses).
- **How it feels in play:** The last years of an old Doge are an election campaign: you pour gold into the fund and watch rival heads' prestige.
- **What players complain about:** None sourced for this card.
- **Source:** [Merchant republic - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Merchant_republic), opened.

### 8. Societies (Monks and Mystics)
- **How it works:** Societies are open or secret orders (Monastic Orders, Hermetics, Assassins, Demon Worshippers, Warrior Lodges, Secret Cults) with 4 ranks. Each has its own currency earned from traits or missions (Dark Power from sacrifice missions worth 200 to 300, Esoteric Knowledge from lab missions) and spent on powers (Assassins: hashish 150, an army 500). Higher ranks unlock stronger powers; Demon Worshippers must complete all missions to rise. Secret membership can be exposed: a vassal found to be a "Known Satanist" takes -30 general opinion, which "often leads to rebellion, revocation, or banishment"; a court chaplain hunting heretics finds about one a year.
- **Problem it solves:** A second ladder beside titles, with hidden membership that can be discovered and used. Maps to **Long quiet stretches** (missions to pursue in peacetime) and **Enemies you don't remember** (a secret society marks out a few characters).
- **How it feels in play:** Finding that a powerful duke is a secret devil worshipper is a weapon you can use.
- **What players complain about:** None sourced for this card.
- **Source:** [Societies - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Societies), opened; [Monks and Mystics page title in search results](https://ck2.paradoxwikis.com/Monks_and_Mystics), not opened.

### 9. Chinese Grace (Jade Dragon)
- **How it works:** China is a distant power you cannot easily fight. Grace is the favour its emperor owes you, earned monthly (+2 for sharing his culture and religion, +2 as a tributary at the cost of 50% of your revenue) or by gifts (a gift worth 4 years' income +300; a level-5 artifact +10,000; a concubine, eunuch or physician about 100), each once per 25 years. It is spent on requests, one per year: a physician 250, siege engineers 750, a scholar-bureaucrat 1,000, an imperial marriage 1,000, a Chinese invasion of a large rival 5,000. China's dynastic status changes randomly (Stable, Unrest, Civil War, Golden Age); a new dynasty "reset[s] all Grace". Its policy (Open, Expansionist, Isolationist) changes at an emperor's death; Isolationist disables all Grace actions. A failed invasion of China dismantles your realm and bars future dealings.
- **Problem it solves:** A great outside power with its own moods, whose favour is a currency you build slowly and can lose overnight. Maps to **AI rivals with no will** (China's status and policy shift on their own) and **Power handed to you with no downside** (help is bought, priced and rationed to once a year).
- **How it feels in play:** Like courting a superpower: years of gifts, then a dynasty falls and your credit is gone.
- **What players complain about:** None sourced for this card.
- **Source:** [China - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/China), opened; [Jade Dragon - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Jade_Dragon), opened (overview only).

### 10. Way of Life focus events
- **How it works:** An adult picks one of 10 focuses, two per skill (Rulership, Business, Seduction, Intrigue, Hunting, War, Carousing, Family, Scholarship, Theology). Each gives a flat bonus (Intrigue +3 intrigue and +5% plot power) and opens its own event chains, which can grant a lifestyle trait (only one per character) or shift personality traits (Stressed, Wounded, Lustful). A focus can be changed after 5 years. Risks are built in: duels can leave you wounded or maimed; several focuses lose their events while you lead troops; many events need peace.
- **Problem it solves:** Lets the player pick which kind of personal story he wants, and ties the events to that choice. Maps to **Repetition** (ten different event families) and **Long quiet stretches** (peacetime events).
- **How it feels in play:** A seduction focus produces lovers and bastards; a war focus produces duels and scars.
- **What players complain about:** None sourced for this card.
- **Source:** [Focus - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Focus), opened.

### 11. Infamy and coalitions against a growing realm
- **How it works:** In Dev Diary 11 ("Stopping the Snowball", 8 December 2015) the designer described infamy: "limited to be within the range of 0 to 100%", gained "primarily by conquering land through war" or inheriting large lands, decaying slowly based on your military potential. "When you hit 25% infamy, coalitions will be unlocked"; AI rulers join by how threatened they feel and the strength balance. If a member is attacked by the target, "they will automatically be called into the war." The shipped game called this Threat and defensive pacts (from memory, unverified).
- **Problem it solves:** Expansion raises a measurable threat that makes neighbours band together. Maps to **Too easy once mastered** (the snowball) and **AI rivals with no will** (neighbours organise against you).
- **How it feels in play:** Each conquest has a cost in the reaction of everyone nearby; pausing to let threat decay becomes part of the rhythm.
- **What players complain about:** None sourced for this card.
- **Source:** [Dev Diary 11, Stopping the Snowball (forum thread, page 4)](https://forum.paradoxplaza.com/forum/threads/dev-diary-11-stopping-the-snowball.896247/page-4), opened (quotes from the opening post); [same thread, page 5](https://admin-forum.paradoxplaza.com/forum/developer-diary/dev-diary-11-stopping-the-snowball.896247/page-5), opened.

## What this game could lend Sword of Damocles
- **Voting council with stances (Loyalist, Malcontent, Glory Hound):** arresting or executing a rich man could need votes from the factions' leaders, with an override counted as tyranny, hitting **Power handed to you with no downside**.
- **Ambitions for AI characters:** each named rival could hold one public want (a command, the mint, a marriage) and push for it, hitting **AI rivals with no will**.
- **Murder plots with trait-based survival and heavy blowback:** odds set by the target's visible traits, and a failed attempt makes a sworn enemy, hitting **Losing that feels random** and **Enemies you don't remember**.
- **Merchant republic Respect formula and campaign fund:** a Syracusan assembly or council election could be a visible race of age, prestige and money among a few houses, hitting **Enemies you don't remember**.
- **Chinese Grace:** Carthage, or Sparta, could be a distant power whose favour is earned by gifts and lost when its regime changes, hitting **AI rivals with no will**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Too easy once mastered | Infamy and coalitions | Conquest raises a threat that unites neighbours |
| Enemies you don't remember | Plots and plot power | A plot names its backers |
| Enemies you don't remember | Murder plots | A failed attempt makes a sworn enemy with a reason |
| Enemies you don't remember | Merchant republic | Exactly five rival houses |
| Enemies you don't remember | Societies | Secret membership marks out a few people |
| Power handed to you with no downside | Favours | One debt buys exactly one act, then it is gone |
| Power handed to you with no downside | Voting council | Arrests and executions need votes or cost tyranny |
| Power handed to you with no downside | Chinese Grace | Outside help is priced and rationed |
| Long quiet stretches | Ambitions | Every character has a goal to chase |
| Long quiet stretches | Societies | Peacetime missions |
| Long quiet stretches | Way of Life focus | Event chains in peacetime |
| AI rivals with no will | Ambitions | AI characters want specific things and act on them |
| AI rivals with no will | Plots and plot power | AI characters recruit plots against you |
| AI rivals with no will | Factions and ultimatums | AI chooses when to strike once over 75% |
| AI rivals with no will | Merchant republic | Rival houses campaign and fight over trade posts |
| AI rivals with no will | Chinese Grace | A great power with moods of its own |
| AI rivals with no will | Infamy and coalitions | Neighbours band together |
| Repetition | Favours | One favour per pair limits repeated squeezing |
| Repetition | Way of Life focus | Ten distinct event families |
| Losing that feels random | Murder plots | Survival odds come from visible traits |
| Losing that feels random | Factions and ultimatums | A warning at 70% before the 75% threshold |

## Sources
- [Plot - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Plot): opened (plot power, thresholds, plot types).
- [Assassination - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Assassination): opened (survival chances, discovery, opinion blowback).
- [Ambition - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Ambition): opened (list, rewards, 3-year cancel rule).
- [Favors - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Favors): opened (earning and spending favours).
- [Council vote - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Council_vote): opened (stances, vote thresholds, override as tyranny).
- [Factions - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Factions): opened (opinion limits, 70% and 75% thresholds).
- [Merchant republic - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Merchant_republic): opened (five families, Respect formula).
- [Societies - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Societies): opened (ranks, currencies, exposure).
- [China - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/China): opened (Grace gains, costs, statuses, policies).
- [Jade Dragon - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Jade_Dragon): opened (overview only; no numbers).
- [Focus - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Focus): opened (ten focuses, bonuses, 5-year switch).
- [Dev Diary 11, Stopping the Snowball, page 4](https://forum.paradoxplaza.com/forum/threads/dev-diary-11-stopping-the-snowball.896247/page-4) and [page 5](https://admin-forum.paradoxplaza.com/forum/developer-diary/dev-diary-11-stopping-the-snowball.896247/page-5): opened (infamy and coalitions, designer Groogy, 8 December 2015).
- [Forum: honest opinion from a CKII fan](https://forum.paradoxplaza.com/forum/threads/honest-opinion-from-a-ckii-fan.1452172/): opened (a player's praise of CK2's "strategic challenges"; used only as context).
- [Monks and Mystics - Crusader Kings II Wiki](https://ck2.paradoxwikis.com/Monks_and_Mystics): not opened.
