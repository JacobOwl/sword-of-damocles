# Europa Universalis IV (Paradox Development Studio, 2013; current patch 1.37.5, 17 October 2024; wiki sections verified for 1.24 to 1.34 as noted per mechanic)

A grand strategy game where you run a state from 1444 to 1821. You are the state, not a person; the systems that matter here are the ones that make expansion cost something and make the AI react to you.

**Sources opened for this card:** 13 pages. **Mechanics from memory:** 0 (single claims marked unverified where so).

Note: `docs/game-research.md` does not cover EU4. Wiki pages flag several sections as last verified for older patches; numbers below carry the verification version the page gave.

## Mechanics

### 1. Aggressive Expansion (AE)
- **How it works:** Taking land in a peace deal gives every nearby country an opinion penalty toward you, called AE. Its size scales with the province's development (capped at 30), the peace term (demanding a province 60%, forcing vassalisation 50%, a personal union 20%), the casus belli (Conquest 100%, Imperialism 75%, Reconquest 25%), and 150% if the land's owner was not your war enemy. Each observer then multiplies it by how close it is to the victim: +50% if it shares the province's culture, +25% for the same culture group, +50% for the same state religion, -50% for a different religious group, and less with distance. AE decays by 2 points a year by default. As it grows, an observer's attitude can turn Outraged. (Relations page verified for 1.24/1.25; distance rules changed in 1.31.)
- **Problem it solves:** Conquest has a price paid in neighbours' fear, and the price is highest among the victim's own kind. Maps to **Too easy once mastered** (the snowball) and **Power handed to you with no downside**.
- **How it feels in play:** Every peace deal is an AE budget: you take fewer provinces, or provinces of a different religion, to stay under the coalition line.
- **What players complain about:** Experienced players treat AE as a meter to manage (take land to just under -50, wait, repeat; general knowledge, unverified). Power creep from AE-reducing modifiers and mission claims has made it easier to dodge: "Mission trees hand out permanent claims and union CBs like candy" (forum, opened).
- **Source:** [Relations - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Relations), opened.

### 2. Coalitions
- **How it works:** Any country whose AE toward you is -50 or worse, has negative opinion of you and no truce with you, can join a coalition against you. At least 4 countries are needed. Coalitions are unlikely if their combined strength is far below yours and your allies'. A coalition acts as a defensive league: attacking one member brings the rest in (coalition war details not on the page I read; from memory, unverified).
- **Problem it solves:** Many small AI states, each too weak alone, organise themselves against the leader. Maps to **AI rivals with no will** and **Too easy once mastered**.
- **How it feels in play:** The coalition window shows names filling in; a coalition forming is the moment a run turns dangerous.
- **What players complain about:** None opened beyond the power-creep thread under AE.
- **Source:** [Relations - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Relations), opened.

### 3. AI attitudes and difficulty
- **How it works:** Each AI country holds an attitude toward each other country that says whether it sees it as an ally, a rival or a target. Two are documented on the page I read: Threatened (it sees you as a danger to its independence and seeks an alliance with you or, failing that, with strong allies elsewhere) and Outraged (from AE; can drive it into a coalition). AI war enthusiasm runs 100 to -100: high, it refuses peace and gives up less; low, it concedes sooner. On Hard, the AI gets bonuses and "reacts more harshly to player aggression and vulnerability"; the AI never faces call for peace and gets a free extra diplomat and leader pool, but its dice are not rigged. (Page verified for 1.30.)
- **Problem it solves:** The AI's behaviour is a readable state with a cause (your aggression, your weakness), so its moves feel motivated. Maps to **AI rivals with no will**.
- **How it feels in play:** Seeing a neighbour flip to Threatened tells you an alliance against you is coming before it happens.
- **What players complain about:** None sourced for this card.
- **Source:** [Artificial intelligence - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Artificial_intelligence), opened.

### 4. Overextension
- **How it works:** Each uncored province adds overextension equal to 80% of its development (a 10-development province adds 8%); there is no cap. At 100%: +5 national unrest, +50% stability cost, -100% trade power abroad, -2 diplomatic reputation, +0.5 corruption a year, and the AI views you more negatively and is more likely to declare war or form coalitions. Above 100%, uprisings come much faster (more than three times) and negative events fire about once a year, more often as it rises. It falls only as you core provinces (time and administrative power) or give land away. (Verified for 1.29/1.30.)
- **Problem it solves:** Swallowing land faster than you can digest it weakens you at home and invites attack. Maps to **Too easy once mastered** and **Power handed to you with no downside**.
- **How it feels in play:** After a big war you sit still for years coring, which sets the rhythm of conquest, pause, conquest.
- **What players complain about:** None sourced for this card.
- **Source:** [Overextension - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Overextension), opened.

### 5. Estates: loyalty, influence, privileges, disasters and crownland
- **How it works:** Each estate (nobles, clergy, burghers and others) has loyalty 0 to 100 (disloyal below 30, loyal at 60 and up) and influence 0 to 100. Granting a privilege buys loyalty and bonuses but usually adds influence, lowers maximum absolutism and may cut crownland by 5% or 10% for good; up to 6 privileges per estate. Revoking needs loyalty higher than influence and costs 20 loyalty. If an estate's influence reaches 100 while its loyalty is under 50 and you are at peace, a disaster starts ticking toward triggering. Crownland starts at 30%: under 30% brings tax and absolutism penalties, over 50% brings bonuses. "Seize Land" (every 5 years) takes 5% crownland but costs all estates 20% loyalty, and any estate falling below 30 spawns rebels. "Sale of titles" does the reverse for cash. (Verified for 1.31.)
- **Problem it solves:** The ruler's bargains with the great orders of society are visible and permanent: each favour bought now is power given away for good. Maps to **Power handed to you with no downside** (every privilege has a price in crown power) and **AI rivals with no will** (an over-mighty estate's disaster runs on its own clock).
- **How it feels in play:** You grant nobles a privilege to stop a revolt, then spend decades waiting for loyalty high enough to revoke it.
- **What players complain about:** The wiki's own strategy notes say estate disasters are "hard to trigger" and are stopped by being at war or keeping loyalty above 50, suggesting the threat is easy to dodge once known.
- **Source:** [Estates - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Estates), opened (both parts of the page).

### 6. Estate agendas and the Diet
- **How it works:** Every 5 years you may summon the Diet: three estates each propose an agenda (a task with a deadline) and you choose one. Completing it gives that estate 10% to 20% loyalty plus other rewards; failing it in time lowers that estate's loyalty equilibrium by 5% for 20 years, plus other penalties. Summoning also raises all estates' loyalty and influence by 5% for 20 years, stacking to +20% influence. (Verified for 1.31.)
- **Problem it solves:** Turns petitions from the powerful into a choice among three, with a deadline and a penalty for accepting and then failing. Maps to **Repetition** (the same petitions every season, here rationed to a chosen one every 5 years) and **AI rivals with no will** (refused or failed demands have lasting teeth).
- **How it feels in play:** You pick the agenda you can actually finish; a failed agenda sours that estate for a generation.
- **What players complain about:** None sourced for this card.
- **Source:** [Estates - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Estates), opened (later part of page).

### 7. Legitimacy
- **How it works:** Monarchies have legitimacy 0 to 100. At 0: +2 national unrest, -1 diplomatic reputation, -10 maximum absolutism; at 100 the reverse. A new ruler starts at a legitimacy set by his claim strength (weak, average, strong), not the previous ruler's. It changes yearly: -2 under a regency council, -1 per point of negative stability (up to -3), +0.1 per royal marriage. Pretender rebels who win install a ruler with a strong claim. (Verified for 1.27.)
- **Problem it solves:** A weak claim makes the whole state shakier until the ruler earns his place. Maps to **Power handed to you with no downside** (a new ruler inherits power without the standing to use it).
- **How it feels in play:** A weak-claim heir means years of unrest and pretenders before you can act boldly.
- **What players complain about:** None sourced for this card.
- **Source:** [Monarchy (Legitimacy) - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Legitimacy), opened.

### 8. Republican tradition, and re-electing yourself
- **How it works:** Republics have republican tradition 0 to 100, gaining +1 a year by default. Effects run from +200% stability cost at 0 to none at 100, and up to -2 unrest and +100% reform progress at 100. Re-electing the same ruler costs 2.5 tradition per year of the election cycle (he gains 1 in each skill). Re-electing him with tradition under 20 makes him a ruler for life (Presidential Dictator) or turns the state into a monarchy. Noble rebels grow stronger in a republic with low tradition. (Verified for 1.30.)
- **Problem it solves:** A strong leader can keep power, but each extension spends the republic's tradition, and spending too much ends the republic. Maps to **Power handed to you with no downside**.
- **How it feels in play:** Keeping a brilliant consul in office for a third term is a visible cost; the fourth term ends the republic.
- **What players complain about:** None sourced for this card.
- **Source:** [Republic - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Republic), opened; [Rebellions - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Rebellions), opened (noble rebels in low-tradition republics).

### 9. War score and call for peace
- **How it works:** War score comes from occupation, blockades, battles (capped at 40% either way) and holding the war goal, which ticks up for its holder to a cap of 25%. Provinces cost war score in the peace deal. At 100% the loser must accept any deal; 100% needs full occupation of the enemy while unoccupied yourself, otherwise the cap is 99%. Call for peace applies to human players only: after 5 years of war with at least 66.6% war score, war exhaustion starts rising (+0.005 a month, growing each month), faster if you ignore an enemy's unconditional surrender for 3 months. (Warfare sections verified for 1.24 to 1.29.)
- **Problem it solves:** Battles alone cannot win a war, and a player who keeps a won war going to grind the enemy is pushed to settle. Maps to **War that resolves off-screen** (the war's state is one shared number on screen) and **Too easy once mastered** (call for peace limits grinding).
- **How it feels in play:** A crushing field victory still leaves you needing sieges; a decisive battle shows as a visible jump in war score.
- **What players complain about:** None sourced for this card.
- **Source:** [Warfare - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Warfare), opened.

### 10. War exhaustion
- **How it works:** War exhaustion rises during war from attrition (minimum +0.01 a month), battle losses (larger countries gain less for the same losses), blockades (+0.1 a month at 100%), occupation of your land (+0.5 a month at 100%), and declaring war without a casus belli (+2). Up to 20 points; each gives +1 unrest, -1% manpower recovery, +3% core-creation cost, -2% goods produced. It decays 0.1 a month at peace, or can be bought down at 75 diplomatic power for 2 points. High war exhaustion makes the AI more willing to accept peace and less willing to join wars. (Verified for 1.30.)
- **Problem it solves:** Long wars wear down the home front for both sides, and the AI's willingness to make peace follows from it. Maps to **AI rivals with no will** (peace decisions follow a visible state) and **War that resolves off-screen** (cost of the war shown at home).
- **How it feels in play:** Even a winning war ends because your provinces start to revolt.
- **What players complain about:** None sourced for this card.
- **Source:** [War exhaustion - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/War_exhaustion), opened.

### 11. Rebels and unrest
- **How it works:** Each province's unrest adds national sources: +1 per point of war exhaustion, +5 at 100% overextension, +2 at 0 legitimacy, +2 per point of negative stability, +15 separatism in newly taken land, decaying over 30 years. Unrest builds rebel faction progress; at the critical point the first stack spawns in the richest affected province. Rebel types have distinct demands: peasants and particularists want autonomy; noble rebels want autonomy and cost 20 prestige and 20 legitimacy if they win; pretenders want to replace the ruler, never negotiate, must take the capital and do not disband after a lost battle; separatists take provinces to another nation. (Verified for 1.23/1.25.)
- **Problem it solves:** Each internal failure (war weariness, overreach, a weak claim) produces a specific enemy with a specific demand. Maps to **AI rivals with no will** (rebels march on their own) and **Losing that feels random** (unrest sources are itemised in advance).
- **How it feels in play:** A pretender's army is a different kind of threat from peasants: it cannot be bought off.
- **What players complain about:** None sourced for this card.
- **Source:** [Rebellions - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Rebellions), opened.

### 12. Mission trees
- **How it works:** Each country gets a grid of missions in which completing one task unlocks the next and gives a reward (from memory: claims, permanent claims, modifiers; the page I read did not cover rewards). Generic trees have about 15 missions; regional and national trees vary (Japanese 25, Malay 21, Holy Roman 9). Some nations start with short trees that point toward forming a bigger nation, which then gets a larger tree. (Verified for 1.34.)
- **Problem it solves:** Gives a direction to a sandbox where players felt lost. Maps to **Long quiet stretches** (always a next goal).
- **How it feels in play:** Strong rewards pull every game of a nation down the same road.
- **What players complain about:** "The missions encourage players to play each faction the same way every time"; "providing ideas and options, not a railroad track" (forum, opened). "The AI is usually not capable of using the OP mission trees that they have" (forum, opened). This is a warning for **Repetition** and **Too easy once mastered**.
- **Source:** [Missions - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Missions), opened; forum threads in Sources, opened.

## What this game could lend Sword of Damocles
- **AE weighted by kinship (culture +50%, same religion +50%):** taking a Greek town could alarm other Greek towns far more than taking a Sikel one, and enough alarm could form a league, hitting **Too easy once mastered** (one huge army wins the island) and **AI rivals with no will**.
- **Coalitions at a threshold with a minimum of 4 members:** Sicilian towns, or rich families, could band together once enough of them fear the tyrant, hitting **AI rivals with no will**.
- **Estate privileges that cut crown power for good, and Seize Land with a revolt line at 30:** buying a faction's loyalty could permanently trade away a pillar, hitting **Power handed to you with no downside**.
- **Estate agendas (choose one of three, penalty for failing):** petitions could come as a rationed choice with deadlines and lasting penalties, hitting **Repetition** and **AI rivals with no will** (refusals with teeth).
- **Warning from mission trees:** strong scripted rewards make every game the same; any goal tree should branch and stay modest, against **Repetition**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Too easy once mastered | Aggressive Expansion | Conquest alarms neighbours, most of all the victim's kin |
| Too easy once mastered | Coalitions | Small states unite against the leader |
| Too easy once mastered | Overextension | Undigested land weakens you and invites attack |
| Too easy once mastered | War score and call for peace | Battles capped at 40%; grinding a won war is penalised |
| Power handed to you with no downside | Aggressive Expansion | Every province taken has a diplomatic price |
| Power handed to you with no downside | Overextension | New land costs years of coring |
| Power handed to you with no downside | Estates | Privileges permanently trade away crown power |
| Power handed to you with no downside | Legitimacy | A weak claim weakens the state |
| Power handed to you with no downside | Republican tradition | Each re-election spends tradition |
| Long quiet stretches | Mission trees | Always a next goal (with the railroading warning) |
| AI rivals with no will | Coalitions | AI states organise on their own |
| AI rivals with no will | AI attitudes | Threatened and Outraged states show motive |
| AI rivals with no will | Estate agendas | Failed demands sour an estate for 20 years |
| AI rivals with no will | War exhaustion | AI peace decisions follow a visible state |
| AI rivals with no will | Rebels and unrest | Each failure spawns a specific enemy |
| War that resolves off-screen | War score and call for peace | A battle shows as a jump in one shared number |
| War that resolves off-screen | War exhaustion | The war's cost is shown at home |
| Repetition | Estate agendas | Petitions rationed to one chosen every 5 years |
| Repetition | Mission trees | Warning: strong rewards make every game alike |
| Losing that feels random | Rebels and unrest | Unrest sources itemised before rebels spawn |

## Sources
- [Relations - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Relations): opened (AE formula multipliers, decay, coalition conditions).
- [Artificial intelligence - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Artificial_intelligence): opened (attitudes, war enthusiasm, difficulty, AI advantages).
- [Overextension - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Overextension): opened.
- [Estates - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Estates): opened, both parts (loyalty, influence, privileges, disasters, crownland, seize land, agendas, Diet).
- [Monarchy (Legitimacy) - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Legitimacy): opened.
- [Republic - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Republic): opened.
- [Warfare - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Warfare): opened (war score sources, caps, call for peace).
- [War exhaustion - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/War_exhaustion): opened.
- [Rebellions - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Rebellions): opened.
- [Missions - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Missions): opened (structure and counts only).
- [Patches - Europa Universalis 4 Wiki](https://eu4.paradoxwikis.com/Patches): opened (latest patch 1.37.5, 17 October 2024).
- [Forum: missions are too linear](https://admin-forum.paradoxplaza.com/forum/threads/missions-are-too-linear-discourage-variety-and-encourage-playing-each-faction-the-same-way-each-time.1459084): opened.
- [Forum: has power creep become an official dev policy for EU4](https://admin-forum.paradoxplaza.com/forum/threads/has-power-creep-become-an-official-dev-policy-for-eu4.1593021): opened.
- Not opened: the EU4 Personalities page and Casus belli page (seen in search results only).
