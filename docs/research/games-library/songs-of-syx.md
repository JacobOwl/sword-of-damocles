# Songs of Syx (Jake de Laval as "Gamatron", solo developer; Early Access since 2020; covers up to Version 70, Dec 2025)

A low-fantasy city builder where a settlement grows from a few dozen people to tens of thousands of individually simulated citizens of several species, with real-time field battles of thousands of soldiers and a world map of rival kingdoms. It is the closest thing to a "Dwarf Fortress with Total War battles."

**Sources opened for this card:** 19 pages. **Mechanics from memory:** 0. Two mechanics rest partly on the Steam store text rather than rules pages and are flagged where they do.

Version caution: the game is in Early Access and changes fast. The official wiki pages fetched mostly give no version number (one says "as of version 0.62.28"), several Steam threads date from 2021 to 2024, and Version 70 (11 Dec 2025, per GamingOnLinux) rebuilt the battle engine. Treat older details as "how it worked then." The Steam store page was a stored copy retrieved 2026-11-29.

## Mechanics

### 1. Happiness as fulfillment against rising expectations
- **How it works:** "Happiness is fulfillment in proportion to expectations." Fulfillment comes from services and wants (food, drink, housing, lavatories, entertainment, hearths). Expectations rise as the settlement's population grows, and new immigrants start with lower expectations than old residents. Immigrants only come when a species' happiness is above 80%; unhappy citizens may leave. Modifiers include technology, serial killers at large, prosecution of a species, and free drink rations.
- **Problem it solves:** Growth raises the bar: what satisfied a village does not satisfy a city, so success creates its own pressure. Maps to **Too easy once mastered** and **Power handed to you with no downside** (bigger realm, bigger demands).
- **How it feels in play:** You never "solve" happiness; each new population tier asks for more.
- **What players complain about:** A 2025 Steam thread says growth is hard and winning requires "cheesing" the systems; the developer replied that recent changes aimed to lower difficulty.
- **Source:** [Citizen (Songs of Syx wiki)](https://www.songsofsyx.com/wiki/index.php/Citizen), opened; ["Sorry to say it but," (Steam, Feb 2025)](https://steamcommunity.com/app/1162750/discussions/0/604147119540935031), opened.

### 2. Loyalty and riots
- **How it works:** Loyalty is a settlement-wide measure of allegiance. "If this stat is less than 100%, there is a chance there could be riots." Happiness has the largest effect; indoctrination, education, soldiers in the settlement, armies stationed elsewhere, and whether a species is your founding species also count. Riot chance grows the further a species falls below 100%. Rioters are "berzerk, angry citizens" who attack people and damage buildings; other species can join; rioters may flee if outmatched. Guardposts spread through the city reduce damage, but a guarded city can still suffer if rioters outnumber guards.
- **Problem it solves:** Neglect has a physical consequence inside the city, not just a number. Maps to **Power handed to you with no downside** and **Losing that feels random** (a riot follows a visible slide below 100%).
- **How it feels in play:** The 2021 update notes said unhappy residents "will riot and ruin everything."
- **What players complain about:** No complaint source opened specific to riots.
- **Source:** [Riot (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Riot), opened; [Citizen (wiki)](https://www.songsofsyx.com/wiki/index.php/Citizen), opened; [Songs of Syx added reproduction and riots (GamingOnLinux, Sep 2021)](https://gamingonlinux.com/2021/09/fantasy-city-builder-songs-of-syx-added-in-reproduction-and-riots), opened.

### 3. Species with tolerances toward each other
- **How it works:** Eight species make up citizens (Amevias, Argonosh, Cretonians, Cantors, Dondorians, Garthimis, Humans, Tilapis). A table gives each species' tolerance of each other as a percentage: Humans 75% toward all; Garthimis 100% toward Argonosh and Amevias but 2% toward the rest; Dondorians 1% toward Argonosh; Tilapis 0% toward Dondorians. Low tolerance hurts happiness, and runaway racial tension can cause brawls. Species also suit different work (PC Gamer: Cantors are long-lived blue giants, fussy, best as guards and judges; Cretonians farm).
- **Problem it solves:** A mixed population is a standing political problem: every group you add makes another unhappy. Maps to **Choices with an obvious answer** (the best worker may be the one your majority hates) and **Other: factions that dislike each other, not just you**.
- **How it feels in play:** The PC Gamer writer ended with a ruling caste of blue giant judges and police, rationing everyone else to keep them content.
- **What players complain about:** The wiki doesn't explain how the percentages translate to effects, so the system is opaque.
- **Source:** [Race (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Race), opened; [I accidentally made a society of giant blue cops (PC Gamer, 21 Sep 2021)](https://www.pcgamer.com/uk/i-accidentally-made-a-society-of-giant-blue-cops-in-city-builder-songs-of-syx), opened.

### 4. Nobles: limited seats tied to the ruler's title
- **How it works:** Nobles unlock at the Mayor title. You pick any citizen and give them one of 17 noble posts, each boosting an industry (Master of Farms +10% all farms; Master of the Forge +15% smelters and smithies; Slavemaster +15% slave submission; Narcocrat +25% opiate farms and +50% slave submission). Seats scale with the settlement title: Mayor 3, Chieftain 5, Lord 8, King 11, High King 15, Emperor 20. Nobles ramp up: their skill grows over time. They accept only "chambers" as housing (as of 0.62.28 there was no real penalty for homeless nobles). The Steam store text says nobles can be appointed or imported from other kingdoms and "some may plot to usurp the player or join enemies"; the store's Early Access FAQ lists "Nobilities" as unfinished, and the wiki says nothing on coups or treachery.
- **Problem it solves:** A ladder of titles (Mayor to Emperor) that gates how many lieutenants you can hold, so power is a scarce number of named seats. Maps to **Power handed to you with no downside** (in intent; the store promises plotting) and **Enemies you don't remember** (a noble is a named person, not a modifier).
- **How it feels in play:** Choosing who sits in each seat and matching species to role.
- **What players complain about:** The noble system reads as unfinished: the wiki lists three removed posts and no penalties; usurpation is promised in store text, not shown in rules pages I opened.
- **Source:** [Noble (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Noble), opened; [Songs of Syx Steam store page](https://store.steampowered.com/app/1162750/Song_of_Syx/), opened (stored copy; plotting nobles claim is store text only).

### 5. Real-time field battles with thousands of individually simulated soldiers
- **How it works:** Soldiers train in a training-grounds room and need at least level 1 training; you set how much battlegear each wears, which matters more than training. Early devlogs allowed up to 96 divisions of up to 150 soldiers each; battles end when "someone routs," in an "RTW style" (Rome: Total War) view. The store page now claims "up to 50,000 individual units," each simulated and needing supplies. Version 70 (Dec 2025) added spearmen (formation defence when on guard), cavalry (via livestock), a new battle engine, a quick-battle mode and smarter AI tactics.
- **Problem it solves:** The decisive battle is played and watched by the player, and the army is made of the city's own people and goods. Maps to **War that resolves off-screen**.
- **How it feels in play:** A player in a 2024 thread says they "play these games for the battles" and fight manually rather than auto-resolve.
- **What players complain about:** Early versions called battles a prototype ("still a lot of work to do"); see mechanic 6 for the auto-resolve complaint.
- **Source:** [Battles And Kickstarter (Songs of Syx devlog, itch.io)](https://songsofsyx.itch.io/songs-of-syx/devlog/129935/battles-and-kickstarter), opened; [Songs of Syx Steam store page](https://store.steampowered.com/app/1162750/Song_of_Syx/), opened; [Songs of Syx gets a major upgrade with a focus on war (GamingOnLinux, Dec 2025)](https://www.gamingonlinux.com/2025/12/fantasy-city-builder-with-huge-battles-songs-of-syx-gets-a-major-upgrade-with-a-focus-on-war), opened; [A guide about battle? (Steam, Jan 2024)](https://steamcommunity.com/app/1162750/discussions/0/4138312226658002830), opened.

### 6. Sieges on the world map: a waiting period, then an assault that was auto-resolved
- **How it works:** An army marched to an enemy settlement besieges it; after some days you can assault. The developer explained the siege period "simulates building siege equipment and fortifications." Garrisons sally out against a weaker army, and nearby hostile armies can reinforce them. As of a January 2022 thread, the developer said only field battles could be fought in real time and city attacks were auto-resolved; real city assaults were being explored but hard (the AI must learn to defend generated cities). Players warned that auto-resolving the moment you arrive means "you will automatic lose." The version history later lists gatehouses and troops on walls for your own city's defence. I did not find a source confirming whether Version 70 made assaults on enemy cities playable.
- **Problem it solves:** A siege takes time and has a visible build-up, which raises the odds before the assault. Maps to **War that resolves off-screen** (partly; the assault itself was off-screen, the field battle on-screen).
- **How it feels in play:** Waiting out a siege to improve odds, then rolling the dice.
- **What players complain about:** "I can't even tell why my army is supposed to lose" (Steam, 2022) on auto-resolved assaults. This is exactly our problem 8 in miniature.
- **Source:** [Raising an army (Steam, Aug 2021)](https://steamcommunity.com/app/1162750/discussions/0/3037102935219068150), opened; [attacking cities (Steam, Jan 2022)](https://steamcommunity.com/app/1162750/discussions/0/3196992424208300211), opened; [Version history (wiki)](https://songsofsyx.com/wiki/index.php/Version_history), opened.

### 7. Raiders and rebels: pay or fight
- **How it works:** Raiders appear at a random time once the settlement has grown enough (the chance is adjustable in random games). You may pay them "a fraction of their resources" to keep away; refuse and they attack. If they reach the throne they steal a large amount of denari and stockpiles, kill citizens and damage buildings, then leave. Rebels differ: they offer "protection" for denari and resources, you have 4 days to decide, and if you refuse they come back later.
- **Problem it solves:** A recurring threat that offers a price, so every raid is a choice between gold and blood. Maps to **Choices with an obvious answer** (the price is set against your actual army) and **Long quiet stretches** (threats arrive once you grow).
- **How it feels in play:** A ransom note with a deadline.
- **What players complain about:** Players in 2025 said small factions demand nearly everything; the developer agreed tribute demands from small factions were annoying and "the ratio is off a bit."
- **Source:** [Raid (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Raid), opened; ["Sorry to say it but," (Steam, Feb 2025)](https://steamcommunity.com/app/1162750/discussions/0/604147119540935031), opened.

### 8. Rival kingdoms that live their own history (and a World Log)
- **How it works:** The world map is divided into regions; other settlements are neutral, allied or hostile depending on your dealings; small single-species "havens" join a faction that controls their area and meets their needs (faith, awe, population). NPC factions are simulated: "They can wage war with one another and suffer political strife," and a World Log (compass icon) records their actions over time. Players report kingdoms falling into civil war and being swallowed by neighbours, distant conquered regions rebelling from administration strain, neighbours declaring joint war on a rich player, and a -20 relations penalty with every nation at around 10 million denars. Diplomacy is thin: one player says it is "just sending emissaries" to flatter neighbours.
- **Problem it solves:** Rivals act without the player (war, civil strife, coalitions) and the record of what they did is readable. Maps to **AI rivals with no will** and **Too easy once mastered** (wealth triggers coalitions).
- **How it feels in play:** You check the log and find a neighbour has collapsed into anarchy.
- **What players complain about:** Limited diplomacy; few alliances except against the player; reputation that keeps falling (Steam threads 2023 to 2025).
- **Source:** [World (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/World), opened; [NPC cities / regions fight? (Steam, Apr 2024)](https://steamcommunity.com/app/1162750/discussions/0/4354492211820361212), opened; [End game, how has it changed in 2023? (Steam, Dec 2023)](https://steamcommunity.com/app/1162750/discussions/0/4031349199260549984), opened.

### 9. Slaves, crime and punishment as part of the population
- **How it works:** The version history lists "Proper slaves," gained by beating the raider Krull or "as a form of punishment," plus slave uprisings and sales to a slaver; criminals come as thieves, vandals, streakers and murderers, with prisons, courts and scaffolds. A 2021 update made slaves "rebel against you now if they're really unhappy." PC Gamer: "keeping people in bondage makes those who are like them uneasy with your rule." Nobles such as the Slavemaster and Narcocrat boost "slave submission."
- **Problem it solves:** Coercive power (enslavement, punishment) produces output and creates a resentful class plus unease in their kin. Maps to **Power handed to you with no downside**.
- **How it feels in play:** My reading: slaves are cheap labour on a fuse, and the fuse is visible in their submission level.
- **What players complain about:** No complaint source opened.
- **Source:** [Version history (wiki)](https://songsofsyx.com/wiki/index.php/Version_history), opened; [I accidentally made a society of giant blue cops (PC Gamer)](https://www.pcgamer.com/uk/i-accidentally-made-a-society-of-giant-blue-cops-in-city-builder-songs-of-syx), opened; [GamingOnLinux, Sep 2021](https://gamingonlinux.com/2021/09/fantasy-city-builder-songs-of-syx-added-in-reproduction-and-riots), opened.

### 10. Low-micromanagement rule: blueprints, not orders
- **How it works:** PC Gamer's 2020 preview praises the design where you lay out blueprints and your subjects figure out the logistics ("relying on your subjects to figure out the supply lines"); the store page stresses that "everything has upkeep" and a small drop in production can escalate.
- **Problem it solves:** The player governs at the level of policy and placement, while thousands of individuals carry it out, so the screen stays readable despite scale. Maps to **Too much text** (state is shown as a living city, not prose).
- **How it feels in play:** You watch carts and workers resolve the plan you drew.
- **What players complain about:** A 2025 player wanted direct control of logistics (pulling from mines across islands); the developer offered a workaround.
- **Source:** [Songs of Syx is a base building game with massive scale battles (PC Gamer, 12 Apr 2020)](https://pcgamer.com/songs-of-syx-is-a-base-building-game-with-massive-scale-battles), opened; [Steam store page](https://store.steampowered.com/app/1162750/Song_of_Syx/), opened.

Not covered: the "events" system and the emperor/empire layer beyond the title ladder. I found no rules page for either and have left them out rather than guess.

## What this game could lend Sword of Damocles
- **Raiders and rebels (pay or fight with a deadline):** Carthaginian or mercenary demands that name a price and a deadline, scaled to the player's visible strength. Hits **Choices with an obvious answer** and **AI rivals with no will**.
- **Rival kingdoms and the World Log:** a short readable log of what Carthage and the towns did this season on their own. Hits **AI rivals with no will** and **War that resolves off-screen**.
- **Sieges with a waiting period:** a siege as a multi-season state with odds that improve over time, then an assault the player sees. The Syx complaint ("can't tell why my army is supposed to lose") is the warning. Hits **War that resolves off-screen**.
- **Happiness against rising expectations:** factions whose expectations rise with the tyrant's power and wealth. Hits **Too easy once mastered** and **Power handed to you with no downside**.
- **Species tolerances (read as faction tolerances):** rich families, citizens and mercenaries who dislike each other, so favouring one costs another. Hits **Choices with an obvious answer**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Too easy once mastered | Happiness against rising expectations | Bigger settlements demand more to stay content. |
| Too easy once mastered | Rival kingdoms | Rich players face relations penalties and joint wars. |
| Power handed to you with no downside | Loyalty and riots | Below 100% loyalty, riots hit buildings and people. |
| Power handed to you with no downside | Slaves, crime and punishment | Coerced labour rebels and unsettles its kin. |
| Power handed to you with no downside | Nobles | Seats are scarce; the store promises usurping nobles (unconfirmed in rules). |
| Choices with an obvious answer | Species tolerances | The best worker group may be hated by the rest. |
| Choices with an obvious answer | Raiders and rebels | Pay a fraction now or fight; the price tracks your strength. |
| AI rivals with no will | Rival kingdoms and the World Log | Factions go to war, collapse and gang up without the player. |
| War that resolves off-screen | Real-time field battles | The decisive battle is fought and watched. |
| War that resolves off-screen | Sieges on the world map | A cautionary case: auto-resolved assaults left players unable to tell why they lost. |
| Enemies you don't remember | Nobles | Lieutenants are named individuals. |
| Losing that feels random | Loyalty and riots | Riot risk rises with a visible gap below 100%. |
| Long quiet stretches | Raiders and rebels | Threats switch on once the settlement grows. |
| Too much text | Low-micromanagement rule | State is shown as a living city, not prose. |
| Other: factions that dislike each other, not just you | Species tolerances | Tensions run between groups, not only against the ruler. |

## Sources
- [Citizen (Songs of Syx wiki)](https://www.songsofsyx.com/wiki/index.php/Citizen): opened (happiness formula, loyalty, 80% immigration threshold).
- [Riot (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Riot): opened (riot behaviour, guardposts).
- [Race (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Race): opened (eight species, tolerance table).
- [Noble (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Noble): opened (17 posts, seats by title, ramp-up).
- [Raid (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Raid): opened (tribute, rebels' 4-day choice).
- [World (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/World): opened (regions, havens, relations).
- [Version history (Songs of Syx wiki)](https://songsofsyx.com/wiki/index.php/Version_history): opened (slaves, criminals, invasion AI, walls and gatehouses; undated entries).
- [Songs of Syx Steam store page](https://store.steampowered.com/app/1162750/Song_of_Syx/): opened, stored copy (50,000 units, plotting nobles claim, Early Access FAQ, 94% positive of 6,738).
- [Battles And Kickstarter (itch.io devlog)](https://songsofsyx.itch.io/songs-of-syx/devlog/129935/battles-and-kickstarter): opened (96 divisions of 150, rout ends battle; date not shown).
- [Songs of Syx Version 70 (GamingOnLinux, 11 Dec 2025)](https://www.gamingonlinux.com/2025/12/fantasy-city-builder-with-huge-battles-songs-of-syx-gets-a-major-upgrade-with-a-focus-on-war): opened (new battle engine, spearmen, cavalry, AI tactics).
- [Songs of Syx added reproduction and riots (GamingOnLinux, Sep 2021)](https://gamingonlinux.com/2021/09/fantasy-city-builder-songs-of-syx-added-in-reproduction-and-riots): opened (happiness system, slave rebellion).
- [I accidentally made a society of giant blue cops (PC Gamer, 21 Sep 2021)](https://www.pcgamer.com/uk/i-accidentally-made-a-society-of-giant-blue-cops-in-city-builder-songs-of-syx): opened (species roles, slavery unease).
- [Songs of Syx is a base building game with massive scale battles (PC Gamer, 12 Apr 2020)](https://pcgamer.com/songs-of-syx-is-a-base-building-game-with-massive-scale-battles): opened (scale, low micromanagement).
- [Raising an army (Steam, Aug 2021)](https://steamcommunity.com/app/1162750/discussions/0/3037102935219068150): opened (siege period, sallies, auto-resolve warning).
- [attacking cities (Steam, Jan 2022)](https://steamcommunity.com/app/1162750/discussions/0/3196992424208300211): opened (developer: city attacks auto-resolved).
- [A guide about battle? (Steam, Jan 2024)](https://steamcommunity.com/app/1162750/discussions/0/4138312226658002830): opened (manual battle play).
- [NPC cities / regions fight? (Steam, Apr 2024)](https://steamcommunity.com/app/1162750/discussions/0/4354492211820361212): opened (AI wars, World Log).
- [End game, how has it changed in 2023? (Steam, Dec 2023)](https://steamcommunity.com/app/1162750/discussions/0/4031349199260549984): opened (civil wars, wealth penalty, thin diplomacy).
- ["Sorry to say it but," (Steam, Feb 2025)](https://steamcommunity.com/app/1162750/discussions/0/604147119540935031): opened (tribute demands, developer reply).
- Not reached: no Songs of Syx wiki page on events, the emperor/empire layer, slaves or crime turned up in searches; those topics rest on the version history and press only.
