# Darkest Dungeon (Red Hook Studios, 2016; base game plus the Radiant update and Crimson Court DLC as described on the wiki)

A turn-based dungeon crawler where you send parties of four expendable heroes into dungeons and manage the town (the Hamlet) between trips. Heroes carry stress, quirks and diseases from one trip to the next, and death is permanent.

**Sources opened for this card:** 20 pages. **Mechanics from memory:** 0 (two small details inside mechanics are marked as memory).

## Mechanics

### 1. The stress meter and the check at 100
- **How it works:** Each hero has a stress gauge from 0 to 200 that sits beside hit points. Stress comes mostly from fighting (enemy critical hits and stress attacks), plus small amounts for travel scaled by light, walking backwards, traps, curios, hunger, fleeing, and a comrade reaching Death's Door or dying. Stress persists between expeditions; returning to the Hamlet only caps it at 100. At 100 the hero takes an "Affliction Check": usually an affliction, rarely a virtue. Heroes heal small amounts of stress in combat: killing an enemy gives a 50% chance to heal 3, a critical hit heals the attacker 3, disarming a trap heals 8.
- **Problem it solves:** gives every fight a second cost beyond hit points, so a run that is winning on health can still be falling apart. Maps to **Too easy once mastered** (a second resource to manage) and **Power handed to you with no downside** (success in combat still costs something that carries home).
- **How it feels in play:** you watch two bars per hero and start making calls on the stress bar, not the health bar. The designers say they first wanted stress hidden, then realised the meter had to be fully visible to give clear feedback.
- **What players complain about:** grinding stress down in town is slow and costly; RPGFan says the upgrade economy "slows the pace of the game to a crawl."
- **Source:** [Stress (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Stress), opened; [Glossary (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Glossary), opened; [Game Design Deep Dive: Darkest Dungeon's Affliction System (Game Developer)](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system), opened.

### 2. Afflictions: heroes who stop obeying
- **How it works:** a failed check gives one of seven base afflictions (Fearful, Paranoid, Selfish, Masochistic, Abusive, Hopeless, Irrational; DLC adds Rapturous and Refracted). All but Rapturous cut resistances by 15% and max HP by 10%. Each has a per-turn chance (about 29% to 42%) to "act out": stress the party, move out of position, pass the turn, use a random skill, or attack an ally or itself. Each also refuses things: a Paranoid hero refuses healing, buffs, items, food and camp skills. Afflicted heroes also bark at the party when attacked or attacking, each comment giving 6 stress to the party or one ally. Rules stop the same hero acting out two turns running, or two heroes acting out back to back. Removal: Abbey or Tavern in town, or bring stress back to 0 in the dungeon.
- **Problem it solves:** the designers say "We want to put you in uncomfortable situations where you do not have complete control of your party." Stress becomes a story, not just a number. Maps to **Power handed to you with no downside** (your own people can turn on you) and **AI rivals with no will** (a subordinate with its own behaviour). The no-back-to-back rule keeps it from feeling like pure chaos, relevant to **Losing that feels random**.
- **How it feels in play:** barks come before the act-out and a symbol marks independent actions, so you usually see it coming one beat before it happens. The deep dive says barks are written per class and affliction pair, so a Selfish Grave Robber sounds different from a Selfish Bounty Hunter. The team also found a hero's affliction history tends to repeat, which builds a consistent personality.
- **What players complain about:** losing a run to a hero who refuses a heal can feel unfair; producer Tyler Sigman admitted in Early Access that some punishment was unfair and the team was "looking at some things to do with the RNG in general."
- **Source:** [Affliction (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Affliction), opened; [Affliction System deep dive (Game Developer)](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system), opened; [Designing for despair (Game Developer, Feb 2015)](https://gamedeveloper.com/business/-i-darkest-dungeon-i-designing-for-despair-and-kicking-you-when-you-re-down), opened.

### 3. Virtues: the rare reversal
- **How it works:** at 100 stress the base chance of a virtue instead of an affliction is 25%, minus 5% per level the hero is under the dungeon; trinkets can push it up to 75%; the final chance is clamped between 1% and 95%. Five virtues (Stalwart, Courageous, Focused, Powerful, Vigorous) give stat bonuses and a 25% start-of-turn act-out that helps others, such as healing party stress. A virtuous hero drops to 45 stress (the Stress page says 40 to 45) and can go past 100 without harm; at 200 the virtue breaks and stress resets to 0. Virtues end on returning home.
- **Problem it solves:** the breaking point is not always bad news, so the player cannot fully predict it, and the best moments of a run come from a near-collapse. Maps to **Choices with an obvious answer** (pushing on at high stress is a real gamble, not a known loss) and **Long quiet stretches** (a reversal mid-dungeon).
- **How it feels in play:** the narrator turns triumphant at a virtue; it reads as the hero's finest hour. The designers call these reversals central to memorable stories.
- **What players complain about:** at 25% it is rare enough that players plan around afflictions, not virtues (unverified, memory; no review opened that says so).
- **Source:** [Virtue (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Virtue), opened; [Darkest Dungeon narrator feature (TechRaptor)](https://techraptor.net/gaming/features/darkest-dungeon-narrator), opened.

### 4. Death's Door, the deathblow roll, and heart attacks
- **How it works:** a hero at 0 HP enters Death's Door instead of dying: -10 ACC, -25% DMG, -5 SPD, +33% stress. Every further hit forces a Death Blow resist check, base 67% (so 33% death per hit), capped at 87% with quirks and trinkets. Healing to 1 HP ends the penalties, but a lighter "Recovery" debuff stays to the end of the quest. At 200 stress a hero has a heart attack: drops to Death's Door, or dies if already there.
- **Problem it solves:** death is never a single unannounced blow. There is a visible warning state where you can still act (heal, retreat, swap position), and the odds are shown. Maps to **Losing that feels random** (a staged fall with a last chance) and **Long quiet stretches** (every hero near the edge becomes a scene).
- **How it feels in play:** the turn after a hero drops is the tensest of the game: do you spend the healer's turn or kill the enemy first?
- **What players complain about:** heart attacks (and corpses blocking formation) caused such a backlash in Early Access that Red Hook added options to switch them off, while still calling them the "official vision."
- **Source:** [Death's Door (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Death%27s_Door), opened; [Darkest Dungeon gets toggle for heart attacks and corpses (PC Gamer)](https://pcgamer.com/darkest-dungeon-gets-toggle-for-heart-attacks-and-corpses), opened.

### 5. The narrator (the Ancestor's voice)
- **How it works:** a single voice (Wayne June) comments on events: the opening, returning to the Hamlet, virtues, Death's Door, turning points in a fight, and overconfidence after an easy win. Creative director Chris Bourassa says the voice reacts to successes with amusement and to defeats "with apparent inevitability," and gets excited only on big hits so those feel rewarding. The lines are short and spoken, not paragraphs.
- **Problem it solves:** turns dice results into story beats without adding text to read, and frames losses as part of the tale. Bourassa says it reinforces "yes you're underpowered, yes you're vulnerable, focus up, think carefully." Maps to **Too much text** (voice and one-liners instead of reports), **Losing that feels random** (a loss is narrated as fate, not noise) and **Enemies you don't remember** (the moment gets a line).
- **How it feels in play:** producer Tyler Sigman called writing June into the full game "one of the best decisions we've made."
- **What players complain about:** no review opened criticises the narrator; repetition of lines over a long campaign is a plausible complaint but unverified (memory).
- **Source:** [Designing for despair (Game Developer)](https://gamedeveloper.com/business/-i-darkest-dungeon-i-designing-for-despair-and-kicking-you-when-you-re-down), opened; [Road to the IGF: Red Hook Studios (Game Developer)](https://www.gamedeveloper.com/audio/road-to-the-igf-red-hook-studios-i-darkest-dungeon-i-), opened; [TechRaptor narrator feature](https://techraptor.net/gaming/features/darkest-dungeon-narrator), opened.

### 6. Quirks and compulsions
- **How it works:** each hero holds up to 5 positive and 5 negative quirks; a new one past the limit replaces a random existing one. After each expedition survivors may gain quirks, with odds tied to outcome and stress (success: negative chance = 30 + 0.2 x stress; failure: 40 + 0.3 x stress). Each negative quirk has a 25% chance to lock after every mission. Some negatives take control: Kleptomaniac has a 35% chance to grab Treasure curios and steal the loot; Dipsomania 40% with drink curios. Others limit town relief: Known Cheat cannot use the Gambling Hall, Faithless won't pray. The Sanitarium removes one negative and locks one positive per week, for gold scaled by level.
- **Problem it solves:** veterans are not just stronger; they accumulate baggage that makes each one a distinct, imperfect person. Maps to **Power handed to you with no downside** (experience brings flaws), **Repetition** (two heroes of the same class play differently) and **Enemies you don't remember** (a hero is remembered for his vice).
- **How it feels in play:** you start building around one hero's quirks; a bad quirk locking in is a small tragedy.
- **What players complain about:** the Sanitarium's one-a-week limit and gold cost add to the grind (unverified as a quoted complaint; RPGFan's general grind complaint opened).
- **Source:** [Quirks (Darkest Dungeon) (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Quirks_(Darkest_Dungeon)), opened.

### 7. Diseases
- **How it works:** some enemy attacks and curios carry disease chances (Swine Wretch's Vomit 33%; Shallow Grave curio 50%; several food curios 25%). At the end of a dungeon there is a further chance: 32% minus a third of the hero's disease resist, minimum 5%, for heroes of resolve level 2 or more. Max 3 diseases; they "last until removed" by the Sanitarium or some camp skills. Effects mix good and bad: Rabies gives +15% DMG but -10 ACC.
- **Problem it solves:** a slow, lingering cost that follows the hero home, and some diseases are a trade rather than a pure loss. Maps to **Power handed to you with no downside**.
- **How it feels in play:** a diseased veteran is a choice: bench and pay, or send him out weakened.
- **What players complain about:** not found in opened sources.
- **Source:** [Disease (Darkest Dungeon) (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Disease_(Darkest_Dungeon)), opened.

### 8. Hamlet stress relief: the week off
- **How it works:** the Tavern and the Abbey reduce stress and can remove afflictions, but cost gold and take the hero out of the roster for a week. The Tavern options carry more risk of side effects. An idle hero recovers only 5 stress a week (15 with the Crimson Court's Puppet Theatre). Treatment quirks block some options. Most buildings are upgraded with heirlooms (Busts, Deeds, Portraits, Crests) to lower prices and add slots.
- **Problem it solves:** recovery is never free and always costs time and bench strength, so you cannot send your best team every week. Maps to **Power handed to you with no downside** and **Repetition** (the roster rotates by necessity).
- **How it feels in play:** you plan two parties: one going out, one recovering.
- **What players complain about:** "much of it is repetitious" and the late game a "tiring slog" (RPGFan review).
- **Source:** [Hamlet (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Hamlet), opened; [Stress (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Stress), opened; [Darkest Dungeon review (RPGFan)](https://www.rpgfan.com/review/darkest-dungeon/), opened.

### 9. Town events, drawn like a deck
- **How it works:** after an expedition there may be a town event; the wiki says they work "akin to a deck of event cards," and frequency is an option. Good examples: Town Fair (stress relief and Sanitarium free), Supply Run (-50% supply cost). Bad: Lost Shipment (-50% supply quantities), The Dark is Rising (-15% virtue chance next quest). Several lock one building but cut the price of its companion by 50%. Some are fixed to a week: "Blood Scourge" only on week 5, "Cornerstone" weeks 7 to 10, once each.
- **Problem it solves:** varies the town week to week, and the deck structure plus fixed-week events control pacing. Maps to **Repetition** (a deck rather than a weighted roll) and **Long quiet stretches** (scheduled beats at weeks 3, 5, 7 to 10).
- **How it feels in play:** an event can change which trip you take this week (cheap supplies, free Sanitarium).
- **What players complain about:** not found in opened sources.
- **Source:** [Town Events (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Town_Events), opened.

### 10. The light meter
- **How it works:** a torch gauge from 100 to 0 drains as you explore (6 per area on Darkest, 7 on Stygian) and is refilled with torches you bought. On Radiant: at 100 to 76 light, +25% chance to surprise monsters; at 25 to 1, monsters deal +10% damage, +3% crit, heroes take +30% stress, are surprised +25% more often, but loot is +75%; at 0, +40% stress and 95% extra curio loot.
- **Problem it solves:** a dial the player sets: safety against reward. Maps to **Too easy once mastered** (experts deliberately run dark for loot) and **Power handed to you with no downside** (the reward of darkness is paid in stress).
- **How it feels in play:** "do I light another torch?" is a small, constant decision with a visible effect.
- **What players complain about:** not found in opened sources.
- **Source:** [Light meter (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Light_meter), opened; [Game Modes (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Game_Modes), opened.

### 11. Permadeath and the roster
- **How it works:** dead heroes stay dead and go to the Graveyard. The Stage Coach brings a fresh set of free recruits each week (3 at level 1 of the upgrade up to 7 at level 5) and the barracks upgrade raises the roster cap (12 up to 28 on Darkest/Stygian). Experienced recruits cost Busts and Crests. One town event, From Beyond, lets you resurrect one of three graveyard heroes but strips their gear and skills.
- **Problem it solves:** heroes are replaceable, so losing one hurts but does not end the campaign; the player's real asset is the estate. Maps to **Losing that feels random** (a death is a setback, not game over) and **Enemies you don't remember** (the Graveyard keeps the names).
- **How it feels in play:** you grow attached to a few veterans and treat recruits as fodder until they prove themselves.
- **What players complain about:** rebuilding levelled heroes after a wipe is the main source of grind (RPGFan; PC Gamer on the Radiant update).
- **Source:** [Stage Coach (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Stage_Coach), opened; [Hamlet (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Hamlet), opened; [Town Events (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Town_Events), opened.

### 12. Difficulty modes and the time limit (Radiant, Darkest, Stygian, Bloodmoon)
- **How it works:** Darkest is the normal mode. Stygian ends the campaign at week 86 (week 85 is the last to kill the final boss) and ends it after 12 hero deaths; enemies get +20% health, the light drains faster and options are locked. Bloodmoon (Crimson Court) raises the limits to 100 weeks and 16 deaths. Radiant, added in a 2017 update, keeps monster stats and permadeath but cuts grind: faster XP, looser level rules for dungeons, heroes can return to the final dungeon at higher stress. PC Gamer reports Radiant brings the last third of the game in at about 40 hours instead of 80.
- **Problem it solves:** a clock and a death budget turn "grind safely forever" into real trade-offs; the easy mode removes tedium rather than danger. Maps to **Too easy once mastered** (the Stygian clock and death limit) and **Long quiet stretches** (Radiant removes padding).
- **How it feels in play:** on Stygian every wasted week is visible; on Radiant the run moves.
- **What players complain about:** the grind on Darkest was enough of a complaint to prompt Radiant at all.
- **Source:** [Game Modes (wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Game_Modes), opened; [Darkest Dungeon's grind-reducing Radiant update (PC Gamer)](https://www.pcgamer.com/uk/darkest-dungeons-grind-reducing-radiant-update-enters-public-beta/), opened.

## What this game could lend Sword of Damocles
- **Stress meter and the check at 100**: a visible strain meter on the tyrant himself (or on key lieutenants) that rises with each act of rule, so power used freely starts to cost; hits **Power handed to you with no downside**.
- **Afflictions with barks**: when a lieutenant or guard captain breaks, he acts on his own for a while and says so one beat before, so it is surprising but foreseeable; hits **AI rivals with no will** and **Losing that feels random**.
- **Death's Door and the deathblow roll**: a plot that lands puts the tyrant in a wounded, visible, few-turn danger state with shown odds instead of instant death; hits **Losing that feels random**.
- **The narrator**: one voice giving one spoken-style line on a turning point, in place of paragraphs; hits **Too much text** and **Enemies you don't remember**.
- **Stygian clock and death budget**: a hard season limit or a budget of lost loyal men that ends the reign; hits **Too easy once mastered**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Too easy once mastered | Stress meter | A second resource that combat success still drains. |
| Too easy once mastered | Light meter | Experts choose darkness for loot and pay in stress. |
| Too easy once mastered | Difficulty modes | Stygian's 86-week clock and 12-death limit. |
| Too much text | The narrator | Spoken one-liners frame events instead of written reports. |
| Choices with an obvious answer | Virtues | Pushing on at high stress is a real gamble, 25% to go well. |
| Enemies you don't remember | Quirks | Each hero is remembered for a vice that shapes play. |
| Enemies you don't remember | The narrator | A line marks the big moment. |
| Power handed to you with no downside | Afflictions | Your own heroes refuse orders and stress the party. |
| Power handed to you with no downside | Hamlet stress relief | Recovery costs gold and a week off the roster. |
| Power handed to you with no downside | Diseases | Lingering costs, some of them trades. |
| Long quiet stretches | Town events | Fixed-week events at weeks 3, 5, 7 to 10. |
| Long quiet stretches | Death's Door | Every downed hero becomes a scene. |
| AI rivals with no will | Afflictions | Subordinates with their own behaviour. |
| Repetition | Town events | Drawn like a deck, not a repeating roll. |
| Repetition | Quirks | Same class, different person. |
| Losing that feels random | Death's Door | A warning state with shown odds before death. |
| Losing that feels random | Afflictions | Barks and the no-back-to-back rule signal what comes next. |
| Losing that feels random | Permadeath and the roster | A death is a setback; the estate survives. |

## Sources
- [Stress (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Stress): opened (gauge, sources, relief amounts, 100/200 thresholds).
- [Virtue (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Virtue): opened (25% base, modifiers, virtue list).
- [Affliction (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Affliction): opened (affliction table, act-out rules, removal).
- [Glossary (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Glossary): opened (heart attack, Death's Door definitions).
- [Death's Door (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Death%27s_Door): opened (67% base resist, 87% cap, penalties).
- [Light meter (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Light_meter): opened (light bands table).
- [Quirks (Darkest Dungeon) (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Quirks_(Darkest_Dungeon)): opened (limits, formulas, compulsions, Sanitarium).
- [Quirk redirect (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Quirk): opened (redirect only).
- [Disease (Darkest Dungeon) (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Disease_(Darkest_Dungeon)): opened (chances, limits, examples).
- [Hamlet (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Hamlet): opened (buildings, heirlooms, Stage Coach).
- [Town Events (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Town_Events): opened (deck structure, examples, fixed weeks).
- [Stage Coach (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Stage_Coach): opened (roster and recruit numbers).
- [Game Modes (darkestdungeon.wiki.gg)](https://darkestdungeon.wiki.gg/wiki/Game_Modes): opened (Stygian/Bloodmoon/Radiant rules).
- [Game Design Deep Dive: the Affliction System (Game Developer)](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system): opened (design intent, barks, visible meter).
- [Darkest Dungeon: designing for despair (Game Developer, 2015)](https://gamedeveloper.com/business/-i-darkest-dungeon-i-designing-for-despair-and-kicking-you-when-you-re-down): opened (narrator intent, RNG admissions).
- [Road to the IGF: Red Hook Studios (Game Developer)](https://www.gamedeveloper.com/audio/road-to-the-igf-red-hook-studios-i-darkest-dungeon-i-): opened (narrator quotes).
- [The Darkest Dungeon narrator (TechRaptor)](https://techraptor.net/gaming/features/darkest-dungeon-narrator): opened (when the narrator speaks).
- [Darkest Dungeon gets toggle for heart attacks and corpses (PC Gamer)](https://pcgamer.com/darkest-dungeon-gets-toggle-for-heart-attacks-and-corpses): opened (backlash and options).
- [Darkest Dungeon's grind-reducing Radiant update (PC Gamer)](https://www.pcgamer.com/uk/darkest-dungeons-grind-reducing-radiant-update-enters-public-beta/): opened (Radiant changes, 40 vs 80 hours).
- [Darkest Dungeon review (RPGFan)](https://www.rpgfan.com/review/darkest-dungeon/): opened (grind and repetition complaints).
