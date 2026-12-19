# Dwarf Fortress (Tarn and Zach Adams, Bay 12 Games; Steam/Premium edition, Kitfox, Dec 2022 onward; wiki pages labelled v50 to v53)

A colony simulation where you direct a dwarven outpost inside a procedurally generated world that has already lived through centuries of simulated history. There is no win screen; nearly every fort eventually falls, and its story goes back into the world's record.

**Sources opened for this card:** 16 pages. **Mechanics from memory:** 0 (every mechanic below rests on an opened page; lines marked "my reading" are interpretation, not sourced fact).

Note on versions: the wiki pages fetched carry the "v50 Steam/Premium" banner; the Stress page says it describes v53.10. Numbers below are from those pages and may shift with later patches.

## Mechanics

### 1. World generation as a recorded history (Legends mode)
- **How it works:** Before you play, the game runs centuries of history: civilizations are placed, wars, duels, megabeast rampages and site founding all happen and are logged. Legends mode lets you browse every historical figure, site, artifact, written work, civilization and a chronological event list per Age; each entry has a description, an event list and stats such as kills and relatives, with linked names. "Any noticeable achievement made by the player in Fortress or Adventurer mode is recorded" there. Legends can't be opened while a fort or adventurer is active in that world; you retire or abandon first. An XML export exists and long histories can approach a gigabyte.
- **Problem it solves:** Gives every person and place a past, so the player meets people with deeds already attached. Maps to **Enemies you don't remember** and **Long quiet stretches** (the world is never "empty" at turn one).
- **How it feels in play:** Tarn Adams calls history "just a record" of "a giant zero-player strategy game going on." The fun is digging: finding the vampire who has lived in five settlements.
- **What players complain about:** Adams himself says finding good moments takes "post-processing or investigation" and weak dynamics make the output "boring"; reviewers note the stories are "deep in its code for you to discover" (Kotaku), i.e. buried.
- **Source:** [Legends (DF wiki)](https://dwarffortresswiki.org/legends), opened; [Q&A: Dissecting the development of Dwarf Fortress with Tarn Adams (Game Developer)](https://www.gamedeveloper.com/design/q-a-dissecting-the-development-of-i-dwarf-fortress-i-with-creator-tarn-adams), opened; [Dwarf Fortress: The Kotaku Review (2019)](https://kotaku.com/dwarf-fortress-the-kotaku-review-1834600921), opened.

### 2. Historical figures: the few who are tracked individually
- **How it works:** Only "a small percentage of the population is treated explicitly." Historical figures (histfigs) include worldgen nobles and their entourages, megabeasts, forgotten beasts, demons, necromancers, vampires, criminal bosses and their families; animals that kill members of a civilization or get named; every fort citizen on arrival; anyone named an adventurer talks to. Histfigs keep family links, titles and feats such as kill lists, and they persist off-site, ageing and dying there. People who are not histfigs have "almost no knowledge of anything."
- **Problem it solves:** A built-in rule for who is worth remembering: the simulation promotes a creature to a named figure when it does something (kills, gets named, holds office). Maps to **Enemies you don't remember** and **Too much text** (most of the crowd stays anonymous, so the player only reads about the few who matter).
- **How it feels in play:** The animal that killed your miner gets a name and a page. My reading: promotion-by-deed is what makes individuals stand out from a crowd of equals.
- **What players complain about:** No complaint source opened on this mechanic. The wiki page does not say enemies seek revenge on you personally, so "enemies remember you" is weaker than often claimed.
- **Source:** [Historical figure (DF wiki)](https://dwarffortresswiki.org/index.php/Historical_figure), opened.

### 3. Megabeasts: named monsters with a kill list and a trigger
- **How it works:** Megabeasts (dragons, titans, rocs and the like) are created in world generation as "named historical figures," so the game announces them by name; they build kill lists over history, and the most dangerous gain nicknames and links to gods. Most won't attack a fort until it has at least 100,000 wealth, 10,000 exported wealth and 80 dwarves (titans skip the export requirement; forgotten beasts need 50,000 created wealth and a discovered cavern). An attack is set at the start of a season with a timer; proximity matters (a dragon with a nearby lair is "far more likely to attack"). Over the Ages, more megabeasts die and worlds get safer.
- **Problem it solves:** The threat that arrives is a figure with a reputation, and it arrives because you grew rich. Maps to **Enemies you don't remember** and **Too easy once mastered** (success itself summons the danger).
- **How it feels in play:** You may have read about the dragon in Legends before it lands at your gate.
- **What players complain about:** No complaint source opened.
- **Source:** [Megabeast (DF wiki)](https://dwarffortresswiki.org/index.php/Megabeast), opened.

### 4. Sieges: scaled by wealth and population, sharpened by grievances
- **How it works:** On normal difficulty sieges begin at the Town title (80 population, 100,000 created wealth, "10 regulars"); hard halves those to 40 and 50,000. At Metropolis on normal, attacks grow to 120 regulars and 40 monsters. Once sieges are possible, 25% of invasions are sieges on normal (50% on hard), the rest ambushes. Goblins can siege without a war; humans siege after a diplomat dies in your fort, wagons are destroyed, you trade with their elven enemies or raid their sites; other dwarven entities siege if you raid them or refuse a petitioned artifact request. Armies must physically reach you (about a 30-tile radius); islands get no sieges. A siege is led by a general or "Master" plus squad leaders, and its goal is to "exterminate every dwarf in your fortress"; during it caravans stop.
- **Problem it solves:** War comes to the player's own map and is fought where they can see it, and specific acts (killing an envoy, refusing a claim) cause specific wars. Maps to **War that resolves off-screen**, **AI rivals with no will** and **Too easy once mastered**.
- **How it feels in play:** A siege is a visible, ongoing event with a start, a cut-off supply line and a retreat, not a summary line.
- **What players complain about:** The wiki notes a known bug where some sieges end on their own after months with invaders still present (Bug:10075). The page gives no general "revenge for past killings" rule, only the listed grievances.
- **Source:** [Siege (DF wiki)](https://dwarffortresswiki.org/index.php/Siege), opened.

### 5. Stress built from thoughts and memories
- **How it works:** Every emotion a dwarf feels, from a live event or a recalled memory, adds or subtracts "stress points"; stress also drifts toward neutral over time. Short-term memories hold recent thoughts; strong ones are promoted to long-term memory and revisited; the worst (death, miasma, trauma) go to core memory. Short-term stress runs -100,000 to 100,000; long-term -50,000 to 120,000, with statuses stressed at +25,000, haggard at +50,000 and harrowed at +100,000. Under ideal conditions long-term stress rises at most 20,160 a year and falls at most 43,564 a year. Personality facets (bravery, stress vulnerability, anxiety) set how fast stress builds and fades. A harrowed dwarf who sees a death can go insane.
- **Problem it solves:** Hardship has a delayed, cumulative cost carried by individuals, not a single happiness bar. Maps to **Power handed to you with no downside** (bad conditions you impose leave scars that resurface) and **Losing that feels random** (collapse is the end of a long visible slide).
- **How it feels in play:** A dwarf who watched a friend die keeps reliving it years later; the breakdown has a history you can read on their thoughts tab.
- **What players complain about:** The numbers are invisible in-game without third-party tools (the wiki says so); a Steam thread shows players unsure whether needs even affect mood, with one reply: "Some dwarves can't be made happy. That's just how it is."
- **Source:** [Stress (DF wiki)](https://dwarffortresswiki.org/Stress), opened; [Dwarfs not satisfying needs? (Steam, Dec 2022)](https://steamcommunity.com/app/975370/discussions/0/3727323242805485290), opened.

### 6. Tantrums and the tantrum spiral
- **How it works:** When short-term and long-term stress are both high, a dwarf breaks down; personality picks the form (tantrum, depression, or stumbling around "obliviously"). Tantruming dwarves drop their job for "several days," throw items, start fist fights that can maim, topple buildings, hurt pets. Those injuries, destroyed masterworks, and deaths from harsh punishment stress others, so one tantrum can "evolve into a tantrum spiral." A tantrum-prone dwarf may snap about once a month for "months if not years." Remedies: private bedrooms, seats and tables, fewer sightings of corpses, isolating a stressed dwarf in a furnished room, or exile (family and pets follow).
- **Problem it solves:** Collapse comes from a chain of visible causes inside the community, which players can trace and sometimes break. Maps to **Losing that feels random** (a spiral is earned, not dice) and **Too easy once mastered** (a stable fort can still unravel from one bad event).
- **How it feels in play:** The fall feels like a story you caused. "Losing is fun" culture grew around exactly these cascades.
- **What players complain about:** The wiki admits tantrum mechanics are "not well known yet," so causes can feel opaque even when they are systematic.
- **Source:** [Tantrum (DF wiki)](https://dwarffortresswiki.org/Tantrum), opened.

### 7. Nobles: demands, mandates, and punishment of others for the noble's whims
- **How it works:** The mayor is elected at 50 population; most other offices are appointed. Landholder titles (baron, count, duke) are offered by the outpost liaison when triggers are met (baron: 20 population, 100k created, 10k exported wealth; count 200k/20k; duke 300k/30k), one tier per visit. Each rank demands rooms (a duke wants a grand bedroom, grand dining room, opulent throne room, grand mausoleum, 5 chests, 3 cabinets...). Caps on simultaneous demands/mandates: baron 2/1, count 3/2, duke 5/3, monarch 10/5. Mandates (production orders or export bans) last "roughly half a year"; a failed production mandate gives the noble an unhappy thought and one or more dwarves are sentenced for "violation of production order." Export-ban violations incriminate the hauler. Some demands are impossible (metal beds), and jealous nobles get upset if lesser dwarves have better rooms.
- **Problem it solves:** Rank granted to you or your people arrives with obligations and someone else who pays when they fail. Maps to **Power handed to you with no downside** and **AI rivals with no will** (nobles make demands on their own initiative).
- **How it feels in play:** Elevation is a mixed blessing: the title is prestige, the noble's whims are a tax on everyone else.
- **What players complain about:** The wiki flags impossible demands (Bug:944) and a replaced mayor's mandate staying in force as bugs.
- **Source:** [Noble (DF wiki)](https://dwarffortresswiki.org/Noble), opened; [Mandate (DF wiki)](https://dwarffortresswiki.org/Mandate), opened.

### 8. Justice: cases, witnesses, interrogation, and convictions the public judges
- **How it works:** A sheriff or Captain of the Guard handles crimes: mandate violations, tantrum vandalism, murder, and plot crimes (espionage, treason, bribery, embezzlement). Cases list witnesses; cases older than a year go cold. Mandate crimes convict automatically; murder usually needs the player to choose the convict. Nearly anyone can be blamed, but the populace is "affronted" by nonsensical convictions. Interrogation pits the captain's social skills against the suspect's and can uncover crimes and villainous networks. Punishments escalate from a beating (which can kill) to prison to the Hammerer; capital punishment is 8 months in prison or 50 hammerstrikes. Justice has no statute of limitations, so a backlog can mean mass beatings.
- **Problem it solves:** Punishing someone is a choice with a cost in legitimacy, and false accusation is possible but noticed. Maps to **Power handed to you with no downside** and **Choices with an obvious answer** (the convenient scapegoat angers the public).
- **How it feels in play:** You play detective with imperfect testimony; vampires and witnesses with grudges file false reports.
- **What players complain about:** No complaint source opened.
- **Source:** [Justice (DF wiki)](https://dwarffortresswiki.org/Justice), opened.

### 9. Artifacts: named objects with owners, histories and claims
- **How it works:** A dwarf in a strange mood makes at most one artifact in their life: a unique, named item of unsurpassable quality. In world generation, heroic deeds can name objects (a warrior's boot used to slay a megabeast becomes an artifact). Each artifact's creation and locations are recorded in Legends; scepters can become symbols of rulers. Entities keep claims on artifacts and may send questers or agents to recover them, hire mercenaries, or "go to war" if they find one in another civilization's site; retrieving one from another site counts as theft ("expect a retaliatory invasion"). Other dwarves siege if you refuse a petitioned artifact request.
- **Problem it solves:** Power and prestige as a physical thing with a chain of custody that others want back. Maps to **AI rivals with no will** (claimants act to recover it) and **Enemies you don't remember** (the object ties a rival to you).
- **How it feels in play:** An object becomes a plot hook: holding it is both a crown and a target.
- **What players complain about:** No complaint source opened.
- **Source:** [Artifact (DF wiki)](https://dwarffortresswiki.org/index.php/Artifact), opened.

### 10. Villains and intrigue networks
- **How it works:** Villains are intelligent historical figures with "nefarious intent" who plot covertly: corrupt imprisonment, framing, sabotage, kidnapping for ransom, starting wars by corrupting an enemy's leaders, assassination through "cutouts/handlers." They corrupt others by intimidation, rank, blackmail, flattery, religious sympathy, promises of revenge or bribes, choosing the technique they expect to work (sometimes wrongly). Crime groups merge, skim tribute and spread branches to other cities; plots spread through position holders. Discovery in fort mode is via interrogation (Justice page); the wiki says criminal groups "need discovering rather than generating direct quests."
- **Problem it solves:** Rivals pursue goals through chains of people, so a threat has a source you can find. Maps to **AI rivals with no will** and **Enemies you don't remember**.
- **How it feels in play:** My reading: a trusted official turns out to be on someone's payroll, and the trail leads back to a named schemer.
- **What players complain about:** The page says the decision-making factors "will be" viewable in Legends, i.e. motives are not yet shown to the player.
- **Source:** [Villain (DF wiki)](https://dwarffortresswiki.org/Villain), opened.

### 11. "Losing is fun": no endpoint, fallen forts stay in the world
- **How it works:** The game has "no internal end point," so "eventually, almost every fortress will fall." A lost fort can be reclaimed or visited in adventure mode; a retired fort is handed to "your enlightened nobles" and rejoins world events and legends. The wiki notes a hidden win screen exists, so "no winning" is a philosophy more than an absolute.
- **Problem it solves:** Failure is reframed as content and as history, so a fall is a chapter. Maps to **Losing that feels random** (losing is expected and narrated) and **Too easy once mastered** (no plateau where you have "won").
- **How it feels in play:** Kotaku's reviewer found disasters entertaining, but noted that actually losing is rare because dwarves are durable, so many runs stall or get boring rather than end.
- **What players complain about:** Stalled, uneventful late forts (Kotaku); a brutal interface ("You will never, ever get used to this").
- **Source:** [Fun (DF wiki)](https://dwarffortresswiki.org/Fun), opened; [Dwarf Fortress: The Kotaku Review](https://kotaku.com/dwarf-fortress-the-kotaku-review-1834600921), opened.

## What this game could lend Sword of Damocles
- **Historical figures (promotion by deed):** only promote a person to a named, tracked rival when they do something to the player (kill an ally, win a battle, survive a purge); keep the rest anonymous. Hits **Enemies you don't remember** and **Too much text**.
- **Sieges scaled by wealth and grievance:** let Carthage's effort scale with the tyrant's wealth and specific provocations (an envoy killed, a town seized), and bring the siege onto the player's screen as a multi-season event. Hits **Too easy once mastered**, **AI rivals with no will**, **War that resolves off-screen**.
- **Nobles' mandates:** each office (citadel, mint, fleet) could carry standing demands from the faction that granted it, with someone punished or offended when unmet. Hits **Power handed to you with no downside**.
- **Stress memories and tantrum spirals:** let purges and executions leave long-term memories in witnesses that resurface as plots, so a fall is the end of a traceable chain. Hits **Losing that feels random**.
- **Artifacts with claims:** make power objects (a seal, a treasury key, a dedicated spoil) carry a claimant who acts to recover them. Hits **AI rivals with no will**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Enemies you don't remember | Historical figures | Only those who act get a name and a record. |
| Enemies you don't remember | Megabeasts | The attacker arrives with a name, nickname and kill list. |
| Enemies you don't remember | Legends mode | Every rival has a browsable life of deeds. |
| Too much text | Historical figures | Most people stay anonymous, so text centres on a few. |
| Long quiet stretches | Legends mode | The world starts with centuries of history already in motion. |
| Too easy once mastered | Sieges | Wealth and population raise the size of attacks. |
| Too easy once mastered | Tantrums and the tantrum spiral | A stable state can unravel from one event. |
| Too easy once mastered | "Losing is fun" | No plateau where the game is "won". |
| War that resolves off-screen | Sieges | Armies physically arrive and fight on the player's map. |
| AI rivals with no will | Sieges | Specific provocations trigger specific wars. |
| AI rivals with no will | Artifacts | Claimants send agents, mercenaries or armies to recover objects. |
| AI rivals with no will | Villains and intrigue | Schemers recruit, corrupt and assassinate on their own. |
| AI rivals with no will | Nobles | Nobles issue demands unprompted. |
| Power handed to you with no downside | Nobles | Titles come with room demands and mandates others are punished for. |
| Power handed to you with no downside | Justice | Nonsensical convictions affront the populace. |
| Power handed to you with no downside | Stress | Harsh conditions leave long-term memories that resurface. |
| Choices with an obvious answer | Justice | The easy scapegoat has a legitimacy cost. |
| Losing that feels random | Tantrums and the tantrum spiral | Collapse follows a visible chain of causes. |
| Losing that feels random | Stress | Breakdowns need both short- and long-term stress, so they are telegraphed. |
| Losing that feels random | "Losing is fun" | A fall becomes recorded history, not a dead end. |

## Sources
- [Historical figure (DF wiki)](https://dwarffortresswiki.org/index.php/Historical_figure): opened (who becomes a histfig, persistence).
- [Legends (DF wiki)](https://dwarffortresswiki.org/legends): opened (what Legends shows, player deeds recorded, export).
- [Megabeast (DF wiki)](https://dwarffortresswiki.org/index.php/Megabeast): opened (named figures, attack thresholds).
- [Siege (DF wiki)](https://dwarffortresswiki.org/index.php/Siege): opened (triggers, grievances, siege size).
- [Stress (DF wiki)](https://dwarffortresswiki.org/Stress): opened (memory tiers, stress values, statuses).
- [Tantrum (DF wiki)](https://dwarffortresswiki.org/Tantrum): opened (breakdowns, spirals, remedies).
- [Noble (DF wiki)](https://dwarffortresswiki.org/Noble): opened (offices, elevation triggers, room demands, caps).
- [Mandate (DF wiki)](https://dwarffortresswiki.org/Mandate): opened (production orders, export bans, sentencing).
- [Justice (DF wiki)](https://dwarffortresswiki.org/Justice): opened (cases, interrogation, punishments).
- [Artifact (DF wiki)](https://dwarffortresswiki.org/index.php/Artifact): opened (strange moods, naming, claims, retaliation).
- [Villain (DF wiki)](https://dwarffortresswiki.org/Villain): opened (plots, corruption methods, networks).
- [Fun (DF wiki)](https://dwarffortresswiki.org/Fun): opened ("losing is fun", retired forts rejoin the world).
- [Q&A: Dissecting the development of Dwarf Fortress (Game Developer, 2019)](https://www.gamedeveloper.com/design/q-a-dissecting-the-development-of-i-dwarf-fortress-i-with-creator-tarn-adams): opened (history as a simulation log, drawbacks).
- [Dwarf Fortress creator: dwarves are more human than human (PC Gamer, 31 Mar 2025)](https://www.pcgamer.com/games/sim/dwarf-fortress-dwarves-are-more-human-than-human-creator-says-theyre-allowed-to-embody-bigger-emotions-theyre-allowed-to-make-bigger-mistakes-theyre-allowed-to-do-anything): opened (Adams on dwarves making "bigger mistakes"; background only).
- [Dwarf Fortress: The Kotaku Review (Gita Jackson, 8 May 2019)](https://kotaku.com/dwarf-fortress-the-kotaku-review-1834600921): opened (buried stories, losing rare, interface complaints).
- [Dwarfs not satisfying needs? (Steam discussion, Dec 2022)](https://steamcommunity.com/app/975370/discussions/0/3727323242805485290): opened (player confusion over needs and mood).
