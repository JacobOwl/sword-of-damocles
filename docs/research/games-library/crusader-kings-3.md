# Crusader Kings III (Paradox Development Studio, 2020; wiki as read December 2026, current patch line including Roads to Power and All Under Heaven content)

A grand strategy game where you play one dynasty, one ruler at a time, from 867 or 1066 onward. Power is held through vassals' opinion, titles and fear, and the game ends only when your dynasty has no playable heir.

**Sources opened for this card:** 16 pages. **Mechanics from memory:** 0 (some single claims inside mechanics are marked unverified).

Note: `docs/game-research.md` already covered schemes, secrets, hooks and stress. This card does not repeat them; it covers the systems around them.

## Mechanics

### 1. Dread, and the Intimidated and Terrified states
- **How it works:** Dread runs 0 to 100 (150 for nomadic rulers). It is gained by actions that inspire fear, such as torturing or executing prisoners, and drifts back toward a personal "Dread Baseline" at 0.5 per month. Traits set the baseline (Sadistic +35, Wrathful +20, Compassionate -15, sickly or maimed rulers lower). Each character compares your dread to their own boldness: enough makes them Intimidated (less likely to join factions or schemes against you) or Terrified (never joins them). Fear also buys compliance: a Terrified target gets +150 acceptance for an arranged marriage and +50 for being imprisoned. Dread is lost by soft acts: releasing prisoners, accepting a faction's demands (-20).
- **Problem it solves:** Lets a ruler hold an unhappy realm by fear instead of love, but the fear fades unless renewed, and it depends on who you are (a sick or kind ruler has a low baseline). Maps to **Power handed to you with no downside** (fear must be paid for in deeds and decays) and **AI rivals with no will** (bold characters are not cowed and act anyway).
- **How it feels in play:** A run of executions buys a few quiet years; when the dread drains, the plotting comes back. A crippled old ruler feels his grip slip.
- **What players complain about:** Devereaux notes dread "stops working exactly when a faction is already over the threshold" to make demands, so it prevents rather than cures (ACOUP, below). A forum suggestion asked that dread cost the player stress and heir opinion, implying players feel it is too cheap (thread title only, snippet only: https://admin-forum.paradoxplaza.com/forum/threads/idea-dread-should-give-player-stress-and-opinion-malus-for-successor-from-same-dynasty.1744595).
- **Source:** [Attributes - CK3 Wiki, Dread section](https://ck3.paradoxwikis.com/index.php?section=26&title=Attributes), opened.

### 2. Tyranny
- **How it works:** Tyranny is an opinion penalty all vassals and courtiers feel toward a liege who acts without a valid reason. Imprisoning without cause +20, revoking a title without a reason +20, executing a vassal +10, banishing +5, raising a vassal's obligations +20 per step without a concession or hook (doubled for taxes Normal to High), and 20 per point a vassal's contract gets worse. Maximum 1000. It decays only 0.25 per month by default (0.15 or 0.05 with perks that slow it further). The key rule: no tyranny is gained "if the liege has a valid reason", so the game rewards finding a pretext (a crime, a secret, a hook) before acting.
- **Problem it solves:** Stops the ruler from using the arrest and revoke buttons freely. Maps to **Power handed to you with no downside** (prison and taxes cost opinion unless you have a reason).
- **How it feels in play:** You learn to dig for a crime before arresting a duke. Tyranny decays so slowly (about 3 a year) that one rash revocation is remembered for years.
- **What players complain about:** The pretext rule can become a checklist: once a spymaster finds a crime, the cost disappears (my reading of the rule, not a sourced complaint; unverified).
- **Source:** [Character - CK3 Wiki](https://ck3.paradoxwikis.com/Character), opened; [Subjects - CK3 Wiki](https://ck3.paradoxwikis.com/Subjects), opened (contract and obligation tyranny).

### 3. Vassal opinion and contracts
- **How it works:** Each feudal vassal has a contract setting taxes and levies in five steps. Tax opinion: Exempt +10, Low +5, Normal 0, High -15, Massive -25 (levy the same, at 0/10/25/35/50% of troops). A contract can be renegotiated only once per lifetime of either party, up to 4 items at once; any worsening costs tyranny (above). Rights such as protected title revocation (+5) or forced liege war support (+15) shift opinion. A powerful vassal left off the council takes -40 opinion of the liege. Your choice of heir also moves opinion (+30 if you back the primary heir, -20 otherwise).
- **Problem it solves:** Makes every lever on a vassal a trade: more money now for less loyalty. Maps to **Power handed to you with no downside**, and **Repetition** (the once-per-lifetime limit stops squeezing the same man every season).
- **How it feels in play:** The renegotiation is a rare, weighty moment, often done right after a new vassal inherits, when you hold a hook on him.
- **What players complain about:** None sourced for this card.
- **Source:** [Subjects - CK3 Wiki](https://ck3.paradoxwikis.com/Subjects), opened.

### 4. Factions: discontent, ultimatum, civil war
- **How it works:** Unhappy vassals form factions (Liberty, Independence, Claimant, Dissolution, and others; counties form popular revolts). The faction's Military Power is its members' strength against the liege's. Above a threshold, "typically 80%", Discontent rises, faster the stronger the faction; below it, Discontent falls. At 100% Discontent the AI delivers an ultimatum "shortly after" (an unjust imprisonment can trigger it early). Accept: the liege loses 20 dread and 20 legitimacy and the demand is enforced. Refuse: civil war; members stop paying taxes and levies but stay nominal vassals. If the liege wins, all members are imprisoned and he gains +20 dread and revocation reasons. Vassals at 80+ opinion cannot join; Terrified vassals cannot join; allies, hooks and prison also block joining. AI vassals cannot form factions in a new ruler's first 10 years (emperor), 5 (king) or 1 (duke). The designers said this "completely replaces the random province revolt chance that existed in CK2."
- **Problem it solves:** Revolt becomes visible and predictable: you can watch the bar fill and act (buy a member off, imprison its leader, win a war). Maps to **AI rivals with no will** (the AI issues demands on its own timing), **Losing that feels random** (the threat is shown long before the war), **Long quiet stretches** (a grace period, then pressure), and **Too easy once mastered** (a large realm is held only if its great men are content).
- **How it feels in play:** A faction at 79% is a tense standoff; the moment you lose a battle and your strength drops, it tips over.
- **What players complain about:** A CK2 player wrote that in CK3 "civil wars are rare" and revolts weak, and that it is "way too easy to overpower everyone" (forum thread, opened, below). Players also asked for partial concessions instead of all-or-nothing demands (dev diary thread replies).
- **Source:** [Subjects - CK3 Wiki](https://ck3.paradoxwikis.com/Subjects), opened; [CK3 Dev Diary #19, Factions and Civil Wars](https://forum.paradoxplaza.com/forum/threads/ck3-dev-diary-19-factions-and-civil-wars.1363951/), opened; [ACOUP, Teaching Paradox CK3 Part III](https://acoup.blog/2022/10/07/collections-teaching-paradox-crusader-kings-iii-part-iii-constructivisting-a-kingdom/), opened.

### 5. The council and councillor tasks
- **How it works:** Five councillors (chancellor, steward, marshal, spymaster, court chaplain) each pick one standing task, with effects that scale linearly with their skill. Examples: the spymaster's Disrupt Schemes lengthens hostile scheme phases by 5 days plus 0.5 per skill and adds 1% discovery chance per skill; Find Secrets gives 5% per skill per check to uncover a court secret; the chancellor's Domestic Affairs adds monthly vassal opinion and +1% tyranny loss per skill; the chaplain's Fabricate Claim progresses 3% a month plus 0.2% per skill. Changing a task loses its progress. Each task can fire one related event per year; positive events need skill above 8, negative ones skill below 15, so a bad councillor causes incidents. Friends work 20% better, best friends 30%; rivals 20% worse, nemeses 30% worse. Powerful vassals expect a seat (-40 opinion without one).
- **Problem it solves:** Turns the people around you into tools whose quality matters, and forces a trade between the able man and the dangerous man who demands a seat. Maps to **Enemies you don't remember** (the five councillors are the few faces you see every month) and **Power handed to you with no downside** (the seat must go to a powerful vassal or he sulks).
- **How it feels in play:** Seating a rival duke as marshal to keep him quiet, knowing he works 20% worse for you.
- **What players complain about:** None sourced for this card.
- **Source:** [Council - CK3 Wiki](https://ck3.paradoxwikis.com/Council), opened; [Subjects - CK3 Wiki](https://ck3.paradoxwikis.com/Subjects), opened (the -40).

### 6. Rivals and nemeses
- **How it works:** Rival is a named relation: -60 opinion, -20% councillor efficiency, and -35 stress for you when they die. Nemesis is the lifelong escalation: -120 opinion, -30% efficiency, and it cannot be ended manually. Conflict and friendship exclude each other. Vengeful characters are more likely to act to harm their rivals.
- **Problem it solves:** Picks out a few people from thousands and makes them matter for a lifetime. Maps to **Enemies you don't remember**, and to **AI rivals with no will** (vengeful rivals seek to harm you on their own).
- **How it feels in play:** A nemesis's death is a relief you feel (the stress drop). The relation itself tells a story without text.
- **What players complain about:** None sourced for this card.
- **Source:** [Character - CK3 Wiki](https://ck3.paradoxwikis.com/Character), opened.

### 7. Lifestyle focus and perk trees
- **How it works:** An adult picks a lifestyle (the wiki counts 6 adult lifestyles, among them the five skill lifestyles Diplomacy, Martial, Stewardship, Intrigue and Learning), each with 3 focuses. The lifestyle gives experience over time and through events; each lifestyle has 3 trees of 9 perks (27), each perk costing 1,000 XP, unlocked in order. The last perk of each tree grants a strong trait. The chosen lifestyle also decides which focus events can fire. Resetting perks is allowed once per lifetime and costs 100 stress.
- **Problem it solves:** Gives each ruler a direction and a slow personal arc across his reign, and narrows the event pool to that direction. Maps to **Long quiet stretches** (always something building) and **Repetition** (different lifestyles see different events).
- **How it feels in play:** A reign has a shape: you are building toward the Schemer or Architect trait. A new heir starts the climb again.
- **What players complain about:** None sourced for this card.
- **Source:** [Lifestyle - CK3 Wiki](https://ck3.paradoxwikis.com/Lifestyle), opened.

### 8. Partition succession: the built-in downside of winning
- **How it works:** Under the partition laws, a dead ruler's titles are split among his children. The player heir always keeps the primary title and capital; younger children take titles of the same rank first, then lower ones. High Partition (later era) guarantees the player heir at least half the titles. Primogeniture, which gives everything to the eldest, needs the third authority level and an innovation, and annoys younger children and some vassals (-5 to -10 opinion). Other governments use elections or candidate scores (elective title succession costs 1500 prestige per title to set up).
- **Problem it solves:** Every death undoes part of what you built, so a huge realm does not stay huge for free. Maps to **Too easy once mastered** (a reset each generation) and **Long quiet stretches** (succession is a crisis moment).
- **How it feels in play:** The last years of an old ruler are spent arranging which son gets what, or killing off the extra sons.
- **What players complain about:** The forum title "i hate this games succession" shows the frustration (thread title only; snippet only: https://forum.paradoxplaza.com/forum/threads/i-hate-this-games-succession.1424038/).
- **Source:** [Succession laws - CK3 Wiki](https://ck3.paradoxwikis.com/Succession_laws), opened.

### 9. Administrative government and noble families (Roads to Power)
- **How it works:** A bureaucratic government (Byzantine-style) where duchies and kingdoms are governorships the emperor grants, not inherited land. A new currency, Influence, pays for administrative acts: retiring a duchy governor costs 150 Influence (450 for a kingdom; more if he is from a Powerful Family), and a governor can be retired once every 5 years. Each year a governor has a 70% chance of a "governance issue" appearing (20% for six years after one). Houses become Noble Families with a Powerful Family Rating; the top 5 are Powerful Families, and one holding at least 25% of the realm becomes Dominant and cannot have its governors retired. The emperor is chosen by candidate score, which noble houses compete for.
- **Problem it solves:** Replaces land inheritance with a contest among a few great houses for appointed offices, and gives the ruler a limited budget for removing men. Maps to **Power handed to you with no downside** (removing a governor costs a scarce currency), **Enemies you don't remember** (five named families), and **AI rivals with no will** (a dominant family is protected and competes for the throne).
- **How it feels in play:** Closer to Sword of Damocles than feudal play: offices, not land, are the prize, and the great families are the opposition.
- **What players complain about:** None sourced for this card. The expansion's release date (2024) is from the brief, not checked.
- **Source:** [Administrative - CK3 Wiki](https://ck3.paradoxwikis.com/Administrative), opened.

### 10. Struggles: a regional story with phases
- **How it works:** A Struggle is a long regional conflict (Iberia; the Iranian Intermezzo). It cycles through named phases (Iberia: Opportunity, Hostility, Conciliation, Compromise). Player and AI acts called Catalysts add points that push it to the next phase: breaking a truce +25 toward Hostility, killing an involved character +5, releasing one +25 toward Conciliation. The phase changes 3 months after enough points. Each phase changes rules for everyone involved (Opportunity: mercenaries 30% cheaper; Hostility: same-faith levies reinforce 50% faster). Rulers whose capital, faith and culture are in the region are Involved; partly matching ones are Interlopers. Endings (Dominance, Status Quo, Détente) each need a particular phase and grant 10,000 renown.
- **Problem it solves:** Gives a region a story arc that the player's own deeds drive, instead of a script. Maps to **Long quiet stretches** (the phase always moves), **Repetition** (the path through the phases differs each game), and **AI rivals with no will** (AI rulers' acts also move it).
- **How it feels in play:** Each truce you break or prisoner you free visibly tips the region toward war or peace.
- **What players complain about:** None sourced for this card.
- **Source:** [Struggles - CK3 Wiki](https://ck3.paradoxwikis.com/Struggles), opened.

### 11. Battles, commander capture and war score
- **How it works:** War score runs -100 to +100. Battles against rulers can give at most 50% of it; the rest must come from occupation, holding the war target (1% a month if you hold all of it) or captives: capturing the enemy ruler gives +100, the primary heir +50. A battle has phases: Maneuver (2 days), Early Battle (12 days, no retreat; routed losses become fatal if you lose here), Late Battle, Aftermath (3 days of pursuit). Commanders roll a d10 every 3 days for Advantage. After a defeat the commander may be captured: base 10 capture vs 90 escape, multiplied by low prowess, doubled for Brave, tripled for one-legged or maimed, and much worse if the army is wiped out.
- **Problem it solves:** A battle is a few days of named phases, and the person who leads it can be taken, which can end the war at once. Maps to **War that resolves off-screen** (the captured ruler or heir is the war's headline) and **Losing that feels random** (capture odds follow from shown traits).
- **How it feels in play:** Leading your own army is a real gamble: the brave king doubles his capture risk.
- **What players complain about:** None sourced for this card. That commanders and knights can also be killed or wounded in battle is from memory; the wiki page I read did not cover it (unverified).
- **Source:** [Warfare - CK3 Wiki](https://ck3.paradoxwikis.com/Warfare), opened.

### 12. The random event pool, and Legends as the answer
- **How it works:** Most flavour arrives as events drawn from pools; events with easy triggers fire far more often. The game director admitted in Dev Diary 147 that "you're going to see the events with easy-to-happen triggers way more often" and called one pool "fairly poor and inconsequential", proposing longer cooldowns and random validity per character. Legends (patch 1.12, 4 March 2024, Legends of the Dead) take a different route: a Legend Seed from a deed or decision becomes a Heroic, Legitimizing or Holy legend of three qualities, which you spread with feasts, a Court Chronicler, promoters and buildings, and which pays out on completion (a Roman legend grants claims in Italy and Egypt).
- **Problem it solves:** Legends turn one deed into a long project the player chooses, rather than a pop-up. Maps to **Repetition** and **Choices with an obvious answer** (the diary's own diagnosis of the event pool).
- **How it feels in play:** Random events become wallpaper; a legend you are spreading is a goal you remember.
- **What players complain about:** "There's hardly ever anything new or interesting going on" (forum thread, opened). Another poster: "random events should be a 'nice-to-have' and not the backbone of the game" (opened). A third says CK3 "gets too specific in its writing", with the same scenery repeating (opened).
- **Source:** [Dev Diary 147, Some words from the game director (devtrackers copy)](https://devtrackers.gg/crusader-kings/p/818beeed-dev-diary-147-some-words-from-the-game-director), opened; [Patch 1.12 - CK3 Wiki](https://ck3.paradoxwikis.com/Patch_1.12), opened; forum threads in Sources, opened.

## What this game could lend Sword of Damocles
- **Factions (discontent bar at an 80% strength threshold, then ultimatum):** the rich families or the guard could gather strength visibly and deliver a demand on their own timing, hitting **AI rivals with no will** and **Losing that feels random**.
- **Tyranny with the "valid reason" exemption and slow decay:** arresting or taxing a man without a pretext could cost lasting opinion with every faction, hitting **Power handed to you with no downside**.
- **Dread with a decaying baseline and boldness check:** fear could block plots only against the timid and fade unless renewed by executions, hitting **Power handed to you with no downside** and **Too easy once mastered**.
- **Contract once per lifetime:** squeezing a given man could be a rare act tied to a new holder or a hook, hitting **Repetition** (same action on the same man every season).
- **Struggles with catalysts and phases:** the Syracuse versus Carthage contest could run as a phased struggle that the player's deeds push, hitting **Long quiet stretches** and **Repetition**.

## Problems this card helps with
| Problem | Mechanic | One line on how |
|---|---|---|
| Too easy once mastered | Partition succession | Each death splits the realm, undoing growth |
| Too easy once mastered | Factions | Large realms hold only while great vassals are content |
| Too easy once mastered | Dread | Fear decays, so it must be renewed |
| Choices with an obvious answer | Random event pool, and Legends | The director's own admission; Legends move flavour into chosen projects |
| Enemies you don't remember | Rivals and nemeses | A few named lifelong enemies with big numbers |
| Enemies you don't remember | Council | Five faces you see constantly |
| Enemies you don't remember | Administrative government | Five named powerful families as the opposition |
| Power handed to you with no downside | Tyranny | Prison, revocation and tax rises cost opinion without a pretext |
| Power handed to you with no downside | Vassal opinion and contracts | Every tax step has an opinion price |
| Power handed to you with no downside | Dread | Fear has to be bought with deeds and fades |
| Power handed to you with no downside | Administrative government | Removing a governor costs scarce Influence and a 5-year wait |
| Long quiet stretches | Struggles | Phases always moving |
| Long quiet stretches | Factions | Grace period, then building pressure |
| Long quiet stretches | Lifestyle focus | A personal goal always building |
| AI rivals with no will | Factions | AI delivers ultimatums and fights civil wars |
| AI rivals with no will | Rivals and nemeses | Vengeful rivals act to harm you |
| AI rivals with no will | Struggles | AI acts move the region too |
| War that resolves off-screen | Battles and war score | Captured rulers and heirs end wars; battles have named phases |
| Repetition | Vassal opinion and contracts | Once-per-lifetime renegotiation |
| Repetition | Random event pool, and Legends | Cooldowns and a player-driven alternative |
| Repetition | Lifestyle focus | Different lifestyles, different event pools |
| Losing that feels random | Factions | Threat visible long before the war |
| Losing that feels random | Battles and war score | Capture odds follow from visible traits |

## Sources
- [Subjects - CK3 Wiki](https://ck3.paradoxwikis.com/Subjects): opened (contracts, opinion numbers, factions, -40 council opinion, faction dread and legitimacy changes).
- [Character - CK3 Wiki](https://ck3.paradoxwikis.com/Character): opened (tyranny sources and decay, rival and nemesis numbers).
- [Attributes - CK3 Wiki, Dread section](https://ck3.paradoxwikis.com/index.php?section=26&title=Attributes): opened (dread range, decay, baselines, Intimidated and Terrified).
- [Council - CK3 Wiki](https://ck3.paradoxwikis.com/Council): opened (councillor tasks, event rule, friend and rival efficiency).
- [Succession laws - CK3 Wiki](https://ck3.paradoxwikis.com/Succession_laws): opened (partition laws, primogeniture requirements).
- [Administrative - CK3 Wiki](https://ck3.paradoxwikis.com/Administrative): opened (governors, Influence costs, powerful and dominant families).
- [Struggles - CK3 Wiki](https://ck3.paradoxwikis.com/Struggles): opened (phases, catalysts, endings).
- [Warfare - CK3 Wiki](https://ck3.paradoxwikis.com/Warfare): opened (war score, battle phases, commander capture).
- [Lifestyle - CK3 Wiki](https://ck3.paradoxwikis.com/Lifestyle): opened (lifestyles, perk trees, reset cost).
- [Patch 1.12 - CK3 Wiki](https://ck3.paradoxwikis.com/Patch_1.12): opened (Legends).
- [CK3 Dev Diary #19, Factions and Civil Wars](https://forum.paradoxplaza.com/forum/threads/ck3-dev-diary-19-factions-and-civil-wars.1363951/): opened (designer intent, 80% threshold, replacing CK2 random revolts).
- [Dev Diary 147 (devtrackers copy)](https://devtrackers.gg/crusader-kings/p/818beeed-dev-diary-147-some-words-from-the-game-director): opened (event frequency, "not a particularly hard game when you've mastered it", lack of mid-to-late AI challengers).
- [ACOUP, Teaching Paradox CK3 Part III](https://acoup.blog/2022/10/07/collections-teaching-paradox-crusader-kings-iii-part-iii-constructivisting-a-kingdom/): opened (dread and faction critique).
- [Forum: honest opinion from a CKII fan](https://forum.paradoxplaza.com/forum/threads/honest-opinion-from-a-ckii-fan.1452172/): opened (too easy, events as backbone, rare civil wars).
- [Forum: random events feels like I'm missing something](https://admin-forum.paradoxplaza.com/forum/threads/random-events-feels-like-im-missing-something.1848968): opened (repetition).
- [Forum: some thoughts on roleplaying, immersion and RNG](https://admin-forum.paradoxplaza.com/forum/threads/some-thoughts-on-roleplaying-immersion-and-rng.1728008): opened (over-specific, repeating event writing).
- [Forum: idea, dread should give player stress](https://admin-forum.paradoxplaza.com/forum/threads/idea-dread-should-give-player-stress-and-opinion-malus-for-successor-from-same-dynasty.1744595): snippet only (title).
- [Forum: i hate this games succession](https://forum.paradoxplaza.com/forum/threads/i-hate-this-games-succession.1424038/): snippet only (title).
- Not covered: Khans of the Steppe (2025) and the landless adventurer play from Roads to Power; event troupes. I did not open pages on them.
