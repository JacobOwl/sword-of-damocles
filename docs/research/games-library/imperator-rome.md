# Imperator: Rome (Paradox Development Studio, 2019; patch 2.0 "Marius", 16 February 2021, the final major patch)

A grand strategy game of the Mediterranean from 304 BC, where you run a state through its characters: a ruler, family heads, governors and generals whose loyalty decides whether the state holds. It launched badly, was rebuilt over two years, and development stopped after 2.0.

**Sources opened for this card:** 11 pages. **Mechanics from memory:** 0 (single claims marked unverified where so).

Note: `docs/game-research.md` used ACOUP's Imperator series once, for the warning that the game models only elites. This card extends it with the mechanics themselves.

## Mechanics

### 1. Character loyalty and power base
- **How it works:** Every character has loyalty; below 33 he is disloyal. Disloyal characters "refuse to give up positions, armies, or governorships, and ignore orders." Each character also has a power base, built from what you give him: +2 per office or command, +0.7 per 1% of the population in his governorship, +0.3 per 1% of the army he commands (up to +1.2 per cohort), +1 per 1% of the army personally loyal to him, +0.5 per 1% of land held as his holdings, and for family heads +1.2 per 1% of the country's family prestige. Power base itself lowers loyalty by 0.55 per point. Friends of the ruler get +15 loyalty, his rivals -10.
- **Problem it solves:** Every grant of power to a subject makes him both stronger and less loyal, so the ruler cannot simply give his best man everything. Maps to **Power handed to you with no downside** (offices and armies come with a loyalty cost) and **Too easy once mastered** (the one great general is the one most likely to turn).
- **How it feels in play:** You keep your most able general away from a big army because his power base would carry him over the edge.
- **What players complain about:** The wiki's own advice is not to make family heads governors or generals, which players read as the system punishing the obvious appointments (my reading; unverified as a complaint).
- **Source:** [Characters - Imperator Wiki](https://imperator.paradoxwikis.com/Characters), opened (verified for 2.0); [Civil war - Imperator Wiki](https://imperator.paradoxwikis.com/Civil_war), opened (the 33 threshold).

### 2. The civil war countdown
- **How it works:** When disloyal characters' combined power base, as a share of the country's total, passes the Civil War Threshold (base 25%, lowered by tyranny and higher country rank), a counter starts rising monthly. If not resolved, civil war breaks out after 40 months. Alerts fire when a province or a general turns disloyal. The rebels take all disloyal characters, their friends and immediate family, their governorships, holdings, armies and loyal cohorts. A civil war is "a war to the death": no peace deal, occupied land flips, and losing is game over. The winner may spare traitors (who keep a permanent dishonour mark) or execute them for a large loyalty boost. Civil war can also start outside the counter, when a trial of a character fails to convict, or through scripted events (the page names a Syracusan Tyranny chain).
- **Problem it solves:** Disloyalty builds into a visible, timed threat with a 40-month window to fix it, rather than a sudden revolt. Maps to **Losing that feels random** (warning and countdown), **AI rivals with no will** (disloyal men organise themselves), and **Long quiet stretches** (a running clock).
- **How it feels in play:** The countdown is the heartbeat of a large empire: you bribe, promote and transfer men to drag the disloyal share back under 25%.
- **What players complain about:** Devereaux: rebellions pull in friends and family so factions grow "much larger than the player expects", sometimes making a position unwinnable (ACOUP IIIb).
- **Source:** [Civil war - Imperator Wiki](https://imperator.paradoxwikis.com/Civil_war), opened (verified for 2.0); [ACOUP, Teaching Paradox Imperator Part IIIb](https://acoup.blog/2024/08/31/collections-teaching-paradox-imperator-part-iiib/), opened.

### 3. Loyal cohorts: armies that belong to their general
- **How it works:** A cohort led by a commander gains loyalty to him every month (base +0.5%, raised by his charisma, popularity, wealth and drilling; only 10% of that rate outside battle). A loyal cohort's sponsor pays 66% of its upkeep, it gets +10% discipline, and it adds to his power base (up to +4 per cohort). In a civil war loyal cohorts follow their sponsor, not the state. Patch 2.0 made disbanded loyal levies grant "loyal veterans" to their governor, but "reduced significantly" the power base veterans give.
- **Problem it solves:** Models the late Roman Republic's armies loyal to their general, and makes long campaigns politically dangerous. Maps to **Too easy once mastered** (one huge army under one man becomes a threat to the ruler) and **War that resolves off-screen** (who led which army matters after the war).
- **How it feels in play:** Rotating generals out before their legions become theirs; a victorious general returning with a loyal army is a crisis.
- **What players complain about:** None sourced for this card.
- **Source:** [Civil war - Imperator Wiki](https://imperator.paradoxwikis.com/Civil_war), opened; [Patch 2.0 - Imperator Wiki](https://imperator.paradoxwikis.com/Patch_2.0), opened.

### 4. Great families: prominence and the scorned family
- **How it works:** A state has a fixed number of major families: 3 for city states and local powers, up to 5 for great powers. Family heads gain prominence from their family's share of total family prestige. Each family expects a share of offices and commands. A family below its expected share becomes "scorned", with a significant loyalty penalty; one with double its share becomes "grateful". Family heads usually hold the largest power bases.
- **Problem it solves:** Patronage becomes a balancing act among a few named houses: every appointment pleases one and slights another. Maps to **Enemies you don't remember** (three to five houses, each with a head) and **Power handed to you with no downside** (you cannot give all jobs to one loyal family).
- **How it feels in play:** You appoint a mediocre man because his family is scorned and its head is near the disloyal line.
- **What players complain about:** None sourced for this card. (The wiki gives no number for the expected share.)
- **Source:** [Characters - Imperator Wiki](https://imperator.paradoxwikis.com/Characters), opened.

### 5. Republics: the Senate and party approval
- **How it works:** A republic's Senate has 100 seats split among parties, with influence based on power base (much reduced for serving governors and commanders). Actions that need Senate support: under 30 supporting seats, blocked; 51 or more, passes; 30 to 50, can be forced through at +0.67 tyranny per seat below 51, capped at 14 tyranny. Each party's approval moves its members' loyalty: +0.1 per point above 50, -0.3 per point below. Parties have objectives; meeting one gives +10 or +20 approval, and if unmet while the Senate is above 50 approval, the party forces it through. Using the consular veto costs 50 approval with the ruling party. Rulers serve 5-year terms, re-electable after 10 years, minimum age 35 (40 in an oligarchic republic).
- **Problem it solves:** The ruler of a republic can act without the Senate, but each forced act is a measured step toward tyranny. Maps to **Power handed to you with no downside** and **AI rivals with no will** (parties push their own objectives through).
- **How it feels in play:** A war vote at 45 seats: you can force it, for about 4 tyranny.
- **What players complain about:** Devereaux says Senate approval "does a decent job of communicating something true about the Roman Republic", but faults "the absence of the cursus honorum" and finds the game "rather more successful with tribal and monarchic governments than with republics" (ACOUP IIIa).
- **Source:** [Government - Imperator Wiki](https://imperator.paradoxwikis.com/Government), opened (verified for 2.0); [ACOUP, Teaching Paradox Imperator Part IIIa](https://acoup.blog/2024/08/24/collections-teaching-paradox-imperator-part-iiia-de-re-publica/), opened.

### 6. Tyranny
- **How it works:** Tyranny is a national value raised by forcing Senate votes (above), appointing a dictator (+10), and other high-handed acts. Devereaux summarises its two effects: it "carries both faction-wide loyalty penalties for characters and lowers the civil war threshold", so republics can fall into a spiral. High tyranny is also a requirement for turning a republic into a monarchy. Patch 2.0 cut tyranny's loyalty penalty by 15%. Each point of tyranny also speeds the decay of aggressive expansion slightly (-0.004 a month). The exact loyalty penalty per point and the decay rate are not in the pages I could read (unverified).
- **Problem it solves:** Acting outside the rules is allowed but compounds: it lowers loyalty and the threshold at which disloyalty becomes civil war at the same time. Maps to **Power handed to you with no downside** and **Losing that feels random** (the spiral is visible and self-inflicted).
- **How it feels in play:** One forced vote is cheap; a habit of them brings the civil war counter on.
- **What players complain about:** The double effect makes a "tyranny spiral" in republics (Devereaux, ACOUP IIIa). Paradox softened it in 2.0.
- **Source:** [Government - Imperator Wiki](https://imperator.paradoxwikis.com/Government), opened; [ACOUP Part IIIa](https://acoup.blog/2024/08/24/collections-teaching-paradox-imperator-part-iiia-de-re-publica/), opened; [Patch 2.0 - Imperator Wiki](https://imperator.paradoxwikis.com/Patch_2.0), opened; [State - Imperator Wiki](https://imperator.paradoxwikis.com/State), opened (AE link).

### 7. Dictatorship
- **How it works:** A republic may appoint a dictator if it has at least 75 Senate support. It costs 10 tyranny and gives +5% army morale, one extra election term, and the power to act without Senate approval. Forcing a dictator to step down costs 25 stability; murdering him costs the usual assassination tyranny and aggressive expansion plus 30 stability. Long dictatorships bring growing loyalty and tyranny penalties (figures not on the page).
- **Problem it solves:** An emergency power with an entry price and an exit price, so it is a road out of the republic rather than a free tool. Maps to **Power handed to you with no downside**.
- **How it feels in play:** The dictator is the moment a republic's player decides whether to become a king.
- **What players complain about:** None sourced for this card.
- **Source:** [Government - Imperator Wiki, later part of page](https://imperator.paradoxwikis.com/Government), opened.

### 8. Stability and legitimacy
- **How it works:** Stability runs 0 to 100, base 50, and drifts back toward 50. Above 50 each point gives +0.2% happiness and +0.5% research; below 50 each point costs 1% happiness. Below 20 the state is "disorganized": no office reassignment and no war declarations. Monarchies track legitimacy, which stability feeds: +0.003 legitimacy a month per stability point above 50, -0.01 per point below. Monarchies must manage pretenders, and patch 2.0 added "Support Pretender" (back a pretender abroad) and "Anoint" (pick your primary heir from pretenders).
- **Problem it solves:** A low-stability state literally cannot act (no war, no reshuffle), so bad management ties the ruler's hands. Maps to **Power handed to you with no downside**.
- **How it feels in play:** At stability 19 you cannot fire the disloyal governor you need to fire.
- **What players complain about:** None sourced for this card.
- **Source:** [State - Imperator Wiki](https://imperator.paradoxwikis.com/State), opened (verified for 2.0); [Patch 2.0 - Imperator Wiki](https://imperator.paradoxwikis.com/Patch_2.0), opened.

### 9. Aggressive expansion
- **How it works:** Conquest builds aggressive expansion (AE): +1 per territory annexed in a normal war, +5 for war without a casus belli, +25 for breaking a truce; a claim on the territory halves it. AE decays 0.2% of its current value a month, not at all while you are the aggressor in a war. Each point lowers subject loyalty (-0.25) and monthly stability; above 50, each point also cuts integrated culture happiness and political influence.
- **Problem it solves:** Conquest damages the home front, not just foreign opinion. Maps to **Too easy once mastered**.
- **How it feels in play:** A string of wars leaves you with restless subjects and shaky stability.
- **What players complain about:** Devereaux reads the game as asserting "that large empires are less stable than smaller states" (ACOUP IIIb).
- **Source:** [State - Imperator Wiki](https://imperator.paradoxwikis.com/State), opened.

### 10. Military traditions
- **How it works:** Seven culture groups each have two tradition trees (14 in all). Each tradition costs 80 military experience; a tree opens with a starting bonus that branches into three linear paths, chosen freely. North African groups have a Punic tree (levy size) and a Numidian tree (cavalry skirmish); Greeks have a Poleis tree (phalanx tactics) and a Kingdom tree. Since 2.0 a state unlocks another group's trees by integrating that culture (at least a quarter of the primary culture's pops, or 500).
- **Problem it solves:** Military identity grows from your culture and the peoples you absorb, so armies differ by who you are. Maps to **Repetition** (different paths per culture).
- **How it feels in play:** Conquering and integrating Numidians is how Carthage earns Numidian cavalry traditions.
- **What players complain about:** A long-time YouTuber said that even after 2.0, cultures differ mainly through modifiers, with few unique buildings or units (forum post, opened).
- **Source:** [Military traditions - Imperator Wiki](https://imperator.paradoxwikis.com/Military_traditions), opened; [Darren's thoughts on Imperator news (forum)](https://admin-forum.paradoxplaza.com/forum/threads/darrens-thoughts-on-imperator-news.1472029), opened.

### 11. From "mana" to people: the launch and the rebuild
- **How it works:** At launch actions were paid from abstract monarch power ("mana"); the April 2019 release date and the count of four power pools are from memory, unverified. Imperator became the only Paradox game with a negative Steam rating. Johan Andersson, creative director, said the fix was "changing the abstract currencies to logical currencies": in patch 1.2 political influence would depend on how loyal the nobles are, so "treacherous nobles will limit your influence" and make civil war likelier, and he admitted "I think I took the wrong lessons for EU4." In 2.0, political influence comes from offices, scaled by each holder's loyalty (up to +0.25 a month per office). Patch 2.0 also cut population output by 30% and most taxes, raised legion upkeep "significantly", let characters die during battles, and made the AI change a mission after 60 years on it.
- **Problem it solves:** Replacing a free currency with one produced by loyal subordinates makes the ruler's power depend on his people. Maps to **Power handed to you with no downside** and **Too easy once mastered** (2.0's economic cuts).
- **How it feels in play:** In 2.0 a disloyal official in a key office drains your ability to act.
- **What players complain about:** Players disliked spending one abstract resource for instant direct changes (PC Gamer, June 2019); another commenter: "the game launched too soon and was too reliant on mana" (forum, opened).
- **Source:** [PC Gamer, How Paradox is rebuilding Imperator: Rome (21 June 2019)](https://www.pcgamer.com/how-paradox-is-rebuilding-imperator-rome), opened; [Patch 2.0 - Imperator Wiki](https://imperator.paradoxwikis.com/Patch_2.0), opened; [State - Imperator Wiki](https://imperator.paradoxwikis.com/State), opened (influence per office).

### 12. Syracuse's mission trees, including "Death to Tyrants"
- **How it works:** The Magna Graecia content pack (dev diary of 17 February 2020) gave Syracuse four mission trees: Leadership of the Siceliotes (dominate eastern Sicily, take Akragas, fortify Ortygia), Punic Rivalry (navy, incite Greek cities to revolt against Carthage, rebuild Himera; Carthage may eventually sell its Sicilian holdings), Hegemon of Magna Graecia, and Death to Tyrants, in which republicans overthrow the monarchy by civil war ("To Arms") or coup ("Damokles' Lesson"). Both can fail, and a failed attempt can be retried only after 20 years. A Q&A reply in the thread said Syracuse was then the only nation with a republican plot mission.
- **Problem it solves:** Gives a scripted but branching arc to the Syracuse-Carthage rivalry, with failure as a real outcome. Maps to **Long quiet stretches** (goals from the start) and **Losing that feels random** (a coup that can fail, with a named retry wait).
- **How it feels in play:** A tyrant's state carries its own overthrow as a path in the mission tree.
- **What players complain about:** None sourced for this card. (Mission railroading is a common Paradox complaint; see the EU4 card.)
- **Source:** [Imperator: Rome dev diary, 17 February 2020 (thread page 3)](https://admin-forum.paradoxplaza.com/forum/developer-diary/imperator-rome-dev-diary-17th-of-february-2020.1331110/page-3), opened.

## What this game could lend Sword of Damocles
- **Power base lowers loyalty (0.55 per point):** each office or army the player grants a rival could raise his ambition as well as his strength, hitting **Power handed to you with no downside** and **Too easy once mastered** (the one huge army under one man).
- **Civil war counter (25% disloyal share, 40 months):** the guard or the rich families could start a visible countdown to revolt once enough power sits with disloyal men, hitting **Losing that feels random** and **AI rivals with no will**.
- **Loyal cohorts:** the mercenary guard's loyalty could drift to whoever pays and leads it, so a victorious commander becomes the next threat, hitting **Too easy once mastered** and **War that resolves off-screen**.
- **Scorned and grateful families:** a fixed set of three to five great Syracusan houses, each expecting a share of offices, hitting **Enemies you don't remember**.
- **Death to Tyrants and "Damokles' Lesson":** a republican coup path with a real failure chance and a long retry wait could be a model for the plot against the player, hitting **Losing that feels random**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Too easy once mastered | Character loyalty and power base | The strongest subject is the least loyal |
| Too easy once mastered | Loyal cohorts | A big army under one man becomes his |
| Too easy once mastered | Aggressive expansion | Conquest destabilises home |
| Too easy once mastered | From mana to people | 2.0 cut income and raised army upkeep |
| Enemies you don't remember | Great families | Three to five named houses, each with a head |
| Power handed to you with no downside | Character loyalty and power base | Every grant costs loyalty |
| Power handed to you with no downside | Great families | Jobs must be shared out or a house is scorned |
| Power handed to you with no downside | Senate and party approval | Forcing a vote costs tyranny per missing seat |
| Power handed to you with no downside | Tyranny | Lowers loyalty and the civil war threshold together |
| Power handed to you with no downside | Dictatorship | Entry and exit both have prices |
| Power handed to you with no downside | Stability and legitimacy | Low stability forbids key acts |
| Power handed to you with no downside | From mana to people | Influence comes from loyal office-holders |
| Long quiet stretches | Civil war countdown | A running 40-month clock |
| Long quiet stretches | Syracuse mission trees | Goals from turn one |
| AI rivals with no will | Civil war countdown | Disloyal men organise a revolt |
| AI rivals with no will | Senate and party approval | Parties force their own objectives |
| War that resolves off-screen | Loyal cohorts | Who commanded which legion shapes the peace |
| Repetition | Military traditions | Different paths by culture and conquest |
| Losing that feels random | Civil war countdown | Alerts and a 40-month warning |
| Losing that feels random | Tyranny | The spiral is visible and self-made |
| Losing that feels random | Syracuse mission trees | A coup that can fail, with a set retry wait |

## Sources
- [Characters - Imperator Wiki](https://imperator.paradoxwikis.com/Characters): opened (power base sources, family prominence, scorned and grateful families; verified for 2.0).
- [Civil war - Imperator Wiki](https://imperator.paradoxwikis.com/Civil_war): opened (33 loyalty, 25% threshold, 40 months, cohort loyalty, outcomes, Syracusan Tyranny chain named).
- [Government - Imperator Wiki](https://imperator.paradoxwikis.com/Government): opened in two parts (Senate thresholds, forced-vote tyranny, party approval, terms, dictatorship).
- [State - Imperator Wiki](https://imperator.paradoxwikis.com/State): opened (stability, legitimacy link, AE, influence per office). The tyranny section of this page was cut off in what I could read.
- [Military traditions - Imperator Wiki](https://imperator.paradoxwikis.com/Military_traditions): opened.
- [Patch 2.0 - Imperator Wiki](https://imperator.paradoxwikis.com/Patch_2.0): opened (release date, tyranny -15%, economy cuts, characters dying in battle).
- [PC Gamer, How Paradox is rebuilding Imperator: Rome](https://www.pcgamer.com/how-paradox-is-rebuilding-imperator-rome): opened (launch problems, Johan Andersson quotes).
- [Darren's thoughts on Imperator news (forum)](https://admin-forum.paradoxplaza.com/forum/threads/darrens-thoughts-on-imperator-news.1472029): opened (end of development, remaining content complaint).
- [Imperator: Rome dev diary, 17 February 2020, page 3](https://admin-forum.paradoxplaza.com/forum/developer-diary/imperator-rome-dev-diary-17th-of-february-2020.1331110/page-3): opened (Syracuse missions).
- [ACOUP, Teaching Paradox Imperator Part IIIa](https://acoup.blog/2024/08/24/collections-teaching-paradox-imperator-part-iiia-de-re-publica/): opened, partly (Senate, tyranny, cursus honorum critique).
- [ACOUP, Teaching Paradox Imperator Part IIIb](https://acoup.blog/2024/08/31/collections-teaching-paradox-imperator-part-iiib/): opened, partly (civil war size, large-empire instability, "only four major pieces of post-launch content").
- [ACOUP Part I](https://acoup.blog/2024/07/19/collections-teaching-paradox-imperator-part-i-divisa-in-partes-tres/) and [Part IIa](https://acoup.blog/2024/07/26/collections-teaching-paradox-imperator-part-iia-pops-and-chains/): not opened.
