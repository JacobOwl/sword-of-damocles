# Old World (Mohawk Games, designer Soren Johnson, 2021; base game as patched to late 2026, with designer notes from 2021)

A historical 4X set in the ancient Mediterranean and Near East, where you play a dynasty of rulers rather than an eternal nation. Rulers age, marry, scheme and die; families inside your nation have opinions of you; a deck of several thousand events reads the game state and throws up stories.

**Sources opened for this card:** 22 pages. **Mechanics from memory:** 0 (two claims inside mechanics are marked unverified where no page supported them).

A note on numbers: the community reference at alcaras.github.io is built from the game's own data files and says it was synced to build 27092857 on 2 December 2026. Soren Johnson's designer notes date from 2021 and describe the design intent at release. Where the two differ (event counts especially), both are given.

## Mechanics

### 1. Orders: one shared action budget for everything
- **How it works:** Each turn the nation gets a pool of Orders, and moving a unit, using a worker, and most character actions all draw from the same pool. Most units also have a fatigue limit (workers 3 moves, scouts 5, per a guide); past it, a Forced March lets a unit keep going at double the Order cost per move plus 100 Training. Orders come mostly from Legitimacy, at "0.1 Orders per Legitimacy, always on" (so 100 Legitimacy is +10 Orders a turn), plus small sources such as Statesmen family cities (+1 each) and laws. Unspent Orders do not carry over; a guide says they are sold for gold. City production queues cost no Orders.
- **Problem it solves:** Johnson's complaint about "every unit moves" was that it gave "the illusion of tactical and strategic decision making", because each unit's best move is obvious. Orders force a "guns-AND-butter" trade every turn: winning testers often did not spend the most Orders on war. For us: **Choices with an obvious answer** and **Power handed to you with no downside** (a big army costs you the economy you did not run that turn).
- **How it feels in play:** PC Gamer's reviewer said it "teaches you that it's OK to not take action this turn." The turn becomes a budget, not a checklist.
- **What players complain about:** Some players wanted to bank Orders for emergencies and felt the AI always had spare ones (CivFanatics thread, 2022).
- **Source:** [Old World Designer Notes #1: Orders](https://www.designer-notes.com/old-world-designer-notes-1-orders/), opened; [Old World Reference: Order Economy](https://alcaras.github.io/owreference/order-economy), opened; [Cultured Vultures commands guide](https://culturedvultures.com/?p=159551), opened (fatigue numbers, unspent orders); [PC Gamer review](https://pcgamer.com/old-world-review), opened.

### 2. Legitimacy: the ruler's standing pays for the ruler's actions
- **How it works:** Legitimacy is the ruler's personal standing. It comes mainly from Cognomens and completed Ambitions, and it raises both family opinion and Orders per turn (mechanic 1). Spending it is a real cost: abdicating costs 10, naming a chosen heir costs 10 (80% success), adopting a child costs 4. Legitimacy from earlier rulers' cognomens decays when a new ruler takes over (the reference states this but gives no fraction). A Schemer leader can turn Legitimacy into +10 Orders once a turn, at a cost of 2 Legitimacy rising by 1 each use.
- **Problem it solves:** Power is tied to a person's reputation, so a weak new ruler has fewer actions and angrier families. For us: **Power handed to you with no downside** (power must be earned and is lost at succession) and **Too easy once mastered** (each new ruler starts lower).
- **How it feels in play:** A succession is a real dip: fewer Orders, more family trouble, until the heir earns a name of their own.
- **What players complain about:** Not found in the pages opened.
- **Source:** [Old World Reference: Concepts](https://alcaras.github.io/owreference/concepts), opened; [Hooded Horse wiki: Characters](https://wiki.hoodedhorse.com/Old_World/Characters), opened (legitimacy costs of actions); [Order Economy](https://alcaras.github.io/owreference/order-economy), opened (Schemer conversion).

### 3. Cognomens: a ruler's name as a running score, good or bad
- **How it works:** Each ruler earns a title ("the Wise", "the Great") when a tracked score crosses a threshold, and you hold the title with the highest Legitimacy you have reached: "the Warrior" is +10 at a score of 1,000, "the Drillmaster" +20 at 2,000, "the Able" +30 at 30,000, "the Great" +100 at 100,000. Thresholds rise with ruler number, so later rulers must do more for the same name. There are negative titles too: "the Unfortunate" (-20), "the Unready" (-40), "the Weak" (-60), "the Bad" (-80), "the Bloody" (-100), fed by cities lost (+2,000 to the bad score each) and units lost (+200 each).
- **Problem it solves:** It turns a ruler's record into a short, memorable label that also has a mechanical effect. For us: **Enemies you don't remember** (a name carries the story: "Leptines the Bloody") and **Too much text** (one word summarises a reign).
- **How it feels in play:** You play toward a name, and a bad run of defeats sticks to that ruler for good.
- **What players complain about:** Not found in the pages opened.
- **Source:** [Old World Reference: Cognomens](https://alcaras.github.io/owreference/cognomens), opened.

### 4. Ambitions and legacies: goals drawn from a tiered deck, offered by families
- **How it works:** The ruler is offered goals ("Control Four Cities", "Produce 500 Food") from a deck of 371, sorted into tiers 1 to 10; the tier you draw from is the number already completed plus one, so goals get harder. A new ambition comes no sooner than 5 turns after the last. Many are "offered to" a family type (Statesmen, Champions) with a weight. Ten completed wins an Ambition Victory, one of which must be a National Ambition (tier 10). When the ruler dies, that ruler's unfinished ambitions become Legacies the heir must finish within 20 turns, and failing one costs Legitimacy. Goals carry no reward of their own beyond Legitimacy and follow-up events.
- **Problem it solves:** Johnson wanted randomly drawn goals so players change direction instead of committing to one victory path at the start. For us: **Repetition** (a different set of aims each game), **Long quiet stretches** (a goal is always on the table), **Too easy once mastered** (tiers escalate).
- **How it feels in play:** Each ruler has a short to-do list that the dead ruler partly wrote for him.
- **What players complain about:** Not found in the pages opened.
- **Source:** [Old World Reference: Ambitions](https://alcaras.github.io/owreference/ambitions), opened; [Concepts](https://alcaras.github.io/owreference/concepts), opened (legacies, 20 turns); [Designer Notes #11: The End](https://www.designer-notes.com/old-world-designer-notes-11-the-end/), opened.

### 5. Families: internal factions with opinions, seats and rebels
- **How it works:** Each nation has families (the wiki lists four per nation, of which three are used in a game), from ten classes such as Champions, Clerics, Statesmen and Traders. Each new city is given to a family, and units built there belong to it. Opinion runs in brackets: Friendly (200+), Pleased (100 to 199), Cautious (0 to 99), Upset (-1 to -99), Angry (-100 to -199), Furious (-200 or below). At Angry a family's cities lose 10% Civics and Training, pay 20% more maintenance and have +5% rebel chance; at Furious it is -20%, +50% maintenance, no hurrying production and +10% rebel chance. Its units fight at -20% when Furious and +10% when Friendly. Each class wants different things: Champions the largest army, Clerics religious cities, Patrons wonders. Carthage's families are the Barcid (Riders), Didonian (Statesmen), Hannoid (Traders) and Magonid (Artisans).
- **Problem it solves:** Johnson added families and religions so there is "internal pressure" when outside threats are weak, and tied each family to a head because "it's harder to relate to a family than to a specific character." For us: **Long quiet stretches** (pressure without an enemy at the gates), **Power handed to you with no downside** (pleasing one class upsets another), **Enemies you don't remember** (a family has a face).
- **How it feels in play:** PC Gamer: "the triumvirate of influential families constantly vying for power and attention."
- **What players complain about:** Some found families weak unless they got a good city site, and dynasty choices unclear in effect (CivFanatics thread, 2022).
- **Source:** [Designer Notes #8 (families and religions)](https://www.designer-notes.com/?p=1722), opened; [Old World Reference: Opinion](https://alcaras.github.io/owreference/opinion), opened (all bracket numbers); [Hooded Horse wiki: Opinion](https://wiki.hoodedhorse.com/Old_World/Opinion), opened; [Hooded Horse wiki: Nations](https://wiki.hoodedhorse.com/Old_World/Nations), opened (Carthage families); [CivFanatics: mixed ratings thread](https://forums.civfanatics.com/threads/why-is-old-world-currently-sitting-on-mixed-ratings-on-steam.678130), opened.

### 6. Characters with archetypes, and opinion that flows one way
- **How it works:** Every character has four ratings (Wisdom, Charisma, Courage, Discipline) and an archetype from ten (Builder, Commander, Diplomat, Hero, Judge, Orator, Schemer, Scholar, and others), each with a power active "less than 10% of the time." Characters of the same archetype like each other (+60) and rival archetypes dislike each other (-60), for example Judge against Schemer. The council holds up to five posts (Spouse, Heir, Ambassador, Chancellor, Spymaster), each gated by archetype. Opinion "only ever flows in one direction": characters feed families, nations and religions, never back, because a feedback loop crashed the game.
- **Problem it solves:** Johnson's "Eternal China Syndrome": nations settle into stable, dull states. Leaders who change by "death or abdication or even deposition" keep shifting the board. For us: **Too easy once mastered** (your best tool dies with its holder) and **Repetition**.
- **How it feels in play:** A beloved Builder dies and their Hero daughter plays a different game; Johnson warns "Give the player a giant hammer too early, and the rest of the game is a nail."
- **What players complain about:** A reader comment on the designer note says characters are mostly resource multipliers and that a poor heir only lowers output rather than threatening what you built.
- **Source:** [Designer Notes #7: Characters](https://designer-notes.com/?p=1714), opened; [Hooded Horse wiki: Characters](https://wiki.hoodedhorse.com/Old_World/Characters), opened (archetype numbers, +60/-60, council posts).

### 7. Succession: heirs who matter before they rule
- **How it works:** When the ruler dies, the heir takes over and the player continues as the heir. The first four people in the line of succession add to national yields at half the ruler's rate, scaled by their opinion of you. Changing the succession law costs Civics and can anger characters pushed further from the throne. Players have "some, but not total, control" over an heir's archetype, chosen through the heir's field of study.
- **Problem it solves:** It makes the court a set of people with a stake, not a list. For us: **Enemies you don't remember** (the displaced heir has a reason to hate you) and **Power handed to you with no downside** (reordering the line has a price).
- **How it feels in play:** You groom an heir years ahead, and a disinherited sibling becomes a real problem.
- **What players complain about:** The same reader comment says heirs "seem never to die" and succession feels too controllable.
- **Source:** [Concepts](https://alcaras.github.io/owreference/concepts), opened; [Designer Notes #7](https://designer-notes.com/?p=1714), opened; [World History Encyclopedia interview](https://www.worldhistory.org/article/1661/game-interview-old-world-by-mohawk-games/), opened.

### 8. The event deck: subjects, triggers, and loose chains
- **How it works:** Events are a "virtual deck of event cards." Each has a trigger (meeting a new nation), requirements (a childless leader) and effects. When a trigger fires, the game gathers every event valid for the current state and picks one by weight, probability and priority. The core is **subjects**: game objects (a character, city, family, law) filled in for each event, each with its own tests, such as an adult child who is "NOT the heir but IS a bloodthirsty schemer," plus tests between subjects (a character vengeful toward another). Events are grouped in classes that roll on their own clocks, for example "Household 10%/turn · turn 10+ · every 10+" and "Sudden Death 3%/turn · turn 20+ · every 60+". Johnson gave "3,000+ events" in 2021 (about 2,000 before release); the reference now counts 4,874 events in 135 categories, or 5,306 with DLC (its own two figures disagree).
- **Problem it solves:** Johnson's aim is that "no two games are ever the same" and that events break "the same actions lead to the same results." For us: **Repetition** (our openers fire in 81 to 94% of games) and **Long quiet stretches** (classes with minimum turns and cooldowns spread events across the game).
- **How it feels in play:** Events are about your actual people; the same template reads differently because the schemer is your own son.
- **What players complain about:** "The game is RNG heavy and games can be won or lost through a random event" (CivFanatics thread). No explicit anti-repeat rule is stated in the designer note; the "every N+" notation on the reference suggests per-class cooldowns, but it is undefined there (unverified).
- **Source:** [Designer Notes #9: Events](https://www.designer-notes.com/?p=1733), opened; [Old World Reference: Story Events](https://alcaras.github.io/owreference/events), opened; [World History Encyclopedia interview](https://www.worldhistory.org/article/1661/game-interview-old-world-by-mohawk-games/), opened (2,000 figure).

### 9. Traits as the memory between events, and short chains
- **How it works:** Events rarely call each other directly. One event makes a leader a Drunk; a different event, by a different writer, requires a Drunk leader. Continuity lives in traits, treasures and "memories and relationships that modify opinions" that events add. The reference counts 246 chains linking 966 events, 130 with branches; the largest, "Neighbors", has 55 events and 5 steps; rivalry and grudge chains include "Vying for Favor" (14 events, 4 steps), "Family Quarrel" (6 events, 5 steps) and "Out For Blood" (6 events, 3 steps). Johnson admits loose links mean arcs can be "left dangling without resolution."
- **Problem it solves:** Many writers can add events without an "intricate event tree that could fail." For us: **Enemies you don't remember** (a slight becomes a trait or memory that later events read) and **Repetition** (small recombinable pieces). Johnson also said he was "fairly uncomfortable with opaque triggers and effects," so options show what they need.
- **How it feels in play:** A quarrel recurs years later because the trait it left is still on the man.
- **What players complain about:** Dangling arcs, per Johnson himself; no player complaint opened.
- **Source:** [Designer Notes #9](https://www.designer-notes.com/?p=1733), opened; [Old World Reference: Event Chains](https://alcaras.github.io/owreference/events/chains), opened; [Designer Notes #10: Diplomacy](https://designer-notes.com/?p=1742), opened (memories and relationships from event options).

### 10. Diplomacy by missions and events, not a bargaining table
- **How it works:** Johnson dropped the trade screen because it felt "like walking up to a vending machine." Diplomatic changes go through missions run by the Ambassador: one at a time, costing Civics or Training, taking several years, and the ambassador can die on the way (the game warns if the ambassador is sick). Completion fires an event that reads proximity, relative strength and who is winning the war. Nation opinion sets the odds: at Furious a foreign leader's war chance is high and war can be declared at every bracket except Pleased and Friendly; tribes at Furious get +100% war chance, at Angry +80%.
- **Problem it solves:** Predictable diplomacy becomes a "slot machine" players retry until it pays. For us: **AI rivals with no will** (foreign rulers act from opinion and the war situation, through events) and **Choices with an obvious answer** (no menu of guaranteed deals).
- **How it feels in play:** PC Gamer's Rome became hostile after one incident: "Rome only wanted war."
- **What players complain about:** The AI was "a bit too risk averse on the default difficulty" (PC Gamer).
- **Source:** [Designer Notes #10: Diplomacy](https://designer-notes.com/?p=1742), opened; [Old World Reference: Opinion](https://alcaras.github.io/owreference/opinion), opened (war odds); [PC Gamer review](https://pcgamer.com/old-world-review), opened.

### 11. An AI that plays as people in your story, not to win
- **How it works:** The AI cannot complete ambitions, so it can win only on points. Johnson calls this deliberate: the AI plays as characters in the human's game. It follows the same rules for growth, production and research with no per-turn bonuses; harder levels give it more cities at the start instead. A "Ruthless" option exists for players who want a more human-like opponent. Johnson: "a surprise ending to a 20-hour 4X game is not a good ending." The Orders limit applies to the AI too, and the team made attacking cheap (minor attrition for the attacker) so the AI does not throw troops away defending.
- **Problem it solves:** Surprise AI wins and AI that cheats. For us: **AI rivals with no will** (here partly answered by giving rivals story roles rather than victory goals) and **Losing that feels random** (no out-of-nowhere AI win). The brief asked about "AI with will"; that phrase was not found in any Old World page opened, and the opened sources describe no named AI personality system beyond leader archetypes and opinion.
- **How it feels in play:** Rivals are dangerous neighbours with moods, not racers.
- **What players complain about:** Swarms of AI units "appearing out of nowhere" and moving too far (CivFanatics thread).
- **Source:** [Designer Notes #11: The End](https://www.designer-notes.com/old-world-designer-notes-11-the-end/), opened; [Designer Notes category page (My Elephant in the Room)](https://www.designer-notes.com/category/mohawk/), opened; [World History Encyclopedia interview](https://www.worldhistory.org/article/1661/game-interview-old-world-by-mohawk-games/), opened.

## What this game could lend Sword of Damocles
- **Orders (1) and Legitimacy (2):** make our three actions a season grow or shrink with the tyrant's standing, and fall at a succession; hits **Power handed to you with no downside** and **Too easy once mastered**.
- **Event subjects (8):** write each event once with slots tested against state ("a man who is NOT your heir but IS a schemer with a grudge"), with per-class clocks and minimum seasons; hits **Repetition** and **Long quiet stretches**.
- **Traits as memory (9) and Cognomens (3):** let a slight or a defeat leave a word on a man ("the Bloody") that later events read; hits **Enemies you don't remember**.
- **Families with brackets (5):** our rich families, commons and guard already exist; Old World's bracket table (a rebel chance only at Angry and Furious, upkeep changes at every step) is a model for factions whose mood has stepped costs; hits **Long quiet stretches** and **Power handed to you with no downside**.
- **Ambitions from a tiered deck (4):** a short list of drawn aims for each tyrant, harder with each success, with unfinished ones left as a legacy; hits **Repetition** and **Too easy once mastered**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Choices with an obvious answer | Orders | Every action competes for one pool, so the best move costs another. |
| Choices with an obvious answer | Diplomacy by missions | No menu of guaranteed deals; outcomes depend on state and odds. |
| Power handed to you with no downside | Orders | A big army means the economy did not get its turn. |
| Power handed to you with no downside | Legitimacy | Standing pays for actions and drops at each succession. |
| Power handed to you with no downside | Families | Pleasing one class upsets another; rebel chance at Angry. |
| Power handed to you with no downside | Succession | Reordering the line costs Civics and angers those pushed down. |
| Too easy once mastered | Legitimacy | Each new ruler starts weaker. |
| Too easy once mastered | Characters with archetypes | Powers die with their holders, so no permanent hammer. |
| Too easy once mastered | Ambitions | Tiers escalate as you complete them. |
| Enemies you don't remember | Cognomens | One word sums up a ruler's record. |
| Enemies you don't remember | Families | Each family has a head with a face. |
| Enemies you don't remember | Succession | The displaced heir has a reason to hate you. |
| Enemies you don't remember | Traits as memory | A slight leaves a mark later events read. |
| Repetition | Event deck | Subjects fill each template with your own people. |
| Repetition | Ambitions | A different drawn set each game. |
| Long quiet stretches | Event deck | Classes roll on their own clocks from set turns. |
| Long quiet stretches | Families | Internal pressure when no enemy threatens. |
| AI rivals with no will | Diplomacy by missions | Foreign rulers act from opinion and the war's state. |
| AI rivals with no will | An AI that plays as people | Rivals are story actors with moods, not racers. |
| Losing that feels random | An AI that plays as people | No surprise AI victory at the end of a long game. |
| Too much text | Cognomens | A single title stands in for a paragraph of history. |

## Sources
- [Old World Designer Notes #1: Orders](https://www.designer-notes.com/old-world-designer-notes-1-orders/): opened (orders rationale, fatigue, forced march).
- [Old World Designer Notes #7: Characters](https://designer-notes.com/?p=1714): opened (archetypes, Eternal China Syndrome, succession control).
- [Old World Designer Notes #8 (families)](https://www.designer-notes.com/?p=1722): opened (family classes, opinion, rebels, one-way opinion).
- [Old World Designer Notes #9: Events](https://www.designer-notes.com/?p=1733): opened (event deck, subjects, 3,000+ events, loose coupling).
- [Old World Designer Notes #10: Diplomacy](https://designer-notes.com/?p=1742): opened (missions, ambassador, slot machine).
- [Old World Designer Notes #11: The End](https://www.designer-notes.com/old-world-designer-notes-11-the-end/): opened (ambition victory, AI asymmetry).
- [Designer Notes, Mohawk category (My Elephant in the Room)](https://www.designer-notes.com/category/mohawk/): opened (talk summary, AI follows same rules).
- [Old World Reference (index)](https://alcaras.github.io/owreference/): opened (data source and version).
- [Old World Reference: Concepts](https://alcaras.github.io/owreference/concepts): opened (legitimacy, legacies, succession).
- [Old World Reference: Ambitions](https://alcaras.github.io/owreference/ambitions): opened (371 ambitions, tiers, 5-turn gap).
- [Old World Reference: Order Economy](https://alcaras.github.io/owreference/order-economy): opened (0.1 Orders per Legitimacy, Schemer, decrees).
- [Old World Reference: Cognomens](https://alcaras.github.io/owreference/cognomens): opened (titles and values).
- [Old World Reference: Story Events](https://alcaras.github.io/owreference/events): opened (event counts, classes and clocks).
- [Old World Reference: Event Chains](https://alcaras.github.io/owreference/events/chains): opened (246 chains).
- [Old World Reference: Opinion](https://alcaras.github.io/owreference/opinion): opened (brackets and effects).
- [Hooded Horse wiki: Opinion](https://wiki.hoodedhorse.com/Old_World/Opinion): opened (brackets, effects by kind).
- [Hooded Horse wiki: Characters](https://wiki.hoodedhorse.com/Old_World/Characters): opened (council, archetypes, legitimacy costs).
- [Hooded Horse wiki: Nations](https://wiki.hoodedhorse.com/Old_World/Nations): opened (Carthage families, Dido).
- [Cultured Vultures commands guide](https://culturedvultures.com/?p=159551): opened (fatigue values, unspent orders).
- [PC Gamer review](https://pcgamer.com/old-world-review): opened (feel, AI risk-averse, Rome).
- [CivFanatics: why mixed ratings](https://forums.civfanatics.com/threads/why-is-old-world-currently-sitting-on-mixed-ratings-on-steam.678130): opened (player complaints, 2022).
- [World History Encyclopedia interview](https://www.worldhistory.org/article/1661/game-interview-old-world-by-mohawk-games/): opened (about 2,000 events pre-release, Dido, attacking cheap).
