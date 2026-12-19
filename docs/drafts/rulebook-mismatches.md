# Where the game's words and its code disagree (Test 5)

Companion to `docs/drafts/rulebook.md`. Checked on `main` at commit **ccf858f** (18 December 2026). Report only: nothing in `src/`, `ui/` or `data/` was changed.

**What counts.** Player-facing words in `ui/` (screens, tooltips, How to play), `data/actions.json`, `data/wordings.json`, the switch summaries in `data/switches.json` (shown on the start screen), other player-visible text in `data/*.json`, and event lines the engine writes for the player. Each is compared with what the code does **in Test 5** (the island game, the "Reap what you sow" balance package and its 37 switches).

**How it was checked.** Each item was traced through the code path Test 5 takes. Items marked *(run)* were also confirmed by playing headless Test 5 games from small scripts outside the repo. Items marked *(read)* were traced by reading only. Line numbers are for ccf858f. Re-checked against 92c60d5: the Test 5 preset is unchanged, none of the quoted words changed, and six idle Test 5 games play out identically on both commits. Some line numbers in `data/actions.json`, `ui/views/island.ts` and `ui/app/shell.ts` have moved down 2 to 5 lines since.

**Severity.** HIGH: a player would make a wrong choice, or be misled about a cost, a chance or a danger. MEDIUM: misleading but less likely to change a decision. LOW: wording, or a stale detail with little effect.

Totals: 11 HIGH, 33 MEDIUM, 40 LOW.

---

## HIGH

### H1. Fighting in the front rank: "killed (1 in 36)"
- **Game says** (`data/scenes.json:117`): "+1. On a 1 (1 in 6) you are wounded and lose an action next season; wounded in a lost battle, you are killed (1 in 36)."
- **Code does** (`src/core/scenes.ts:223-225, 302-306`): the wound is rolled before the battle (1 in 6); any lost battle after a wound kills you. So the chance of death is 1 in 6 times your chance of losing: about 1 in 12 at even odds, nearly 1 in 6 when you are likely to lose. Death ends the game; it is not one of the falls that leads to exile (`data/exile.json` falls). *(read)*
- **Why it matters:** it is the only choice in a battle that can end the game, and the number makes it look nearly safe.

### H2. The battle scene's odds count a combined attack as certain
- **Game says** (`ui/components/scene.ts:28-34`, shown at line 52): "You win about N times in 10", worked out from the plate's bonuses, which include "+2 a combined attack, if both parts arrive in time" (`src/core/plate.ts:47`).
- **Code does** (`src/core/island.ts:299-302`, `src/core/plate.ts:54-58`): each of the two parts then rolls, and comes late for −2 on a 1 or 2. The odds line ignores this, and the turning point and draws. Example: an even plate shows 4 in 10; after "Attack with what you have" the real chance is about 26%. The map's own forecast (`island.ts:204-217`) does count lateness, so the two screens disagree. *(read, with a worked example)*

### H3. Accepting Carthage's terms: "its anger falls to 4"
- **Game says** (`data/actions.json:363`): "Peace: each side keeps what it holds, Carthage's army goes home, and its anger falls to 4."
- **Code does** (`src/core/carthage.ts:143`): `if (!returnsOn(s)) s.clock = Math.min(s.clock, 4)`. With "Carthage comes back" on, anger keeps its level and cannot fall below it while Carthage recovers (`src/core/returns.ts:20-35`). The terms accepted are the envoys' terms, which can cost you up to 6 silver or towns (`src/core/war.ts:283-306`). *(read)*
- **Why it matters:** a player may take a bad peace to cool Carthage and get no cooling at all.

### H4. How to play: "At 10 a Carthaginian army lands"
- **Game says** (`ui/views/help.ts:11`, shown in the How to play glossary at `help.ts:123`): "The Carthage clock. It rises 1 each summer, and more for riots or attacks on Carthage's towns. At 10 a Carthaginian army lands."
- **Code does** (`src/core/season.ts:87-88`, `src/core/state.ts:80`): every island game has a census, so the clock-10 invasion never runs. War comes from Carthage's council, usually at anger 7 (6 once you hold four towns), and each landing is announced a season ahead (`src/core/carthage.ts:46-104`, `src/core/war.ts:230-247`). The ledger itself shows the correct "anger" tooltip in island games (`ui/app/shell.ts:136`); only How to play shows the old one. *(run)*
- **Why it matters:** a player keeping anger under 10 thinks he is safe; war comes at 7.

### H5. The silver and grain forecast is one season out of step
- **Game says** (`ui/app/shell.ts:164`, built by `src/core/forecast.ts:17-24, 40-46`): "At the end of this season:" followed by the harvest (+6, shown in summer), the fleet's grain (+2, shown in winter) and the towns' tribute (shown in summer).
- **Code does** (`src/core/season.ts:53-62, 399-405`): the season number moves on before the next world step, so the summer harvest and tribute arrive at the end of **spring**, and the fleet's grain at the end of **autumn**. In summer the forecast shows +6 that will not come; in spring it hides the +6 that will. *(run: forecast and actual grain printed side by side for five seasons)*
- **Why it matters:** grain under 3 means a certain riot; the forecast is the screen a player plans grain from.

### H6. Burning the ships in Libya: "+1 in battle while the vow holds"
- **Game says** (`data/libya.json:18`): "+1 in battle while the vow holds"; island page (`ui/views/island.ts:281`): "You burnt the ships: +1 in battle while the vow holds."
- **Code does** (`src/core/libya.ts:220-224`): at the start of the next season the vow turns to regret (−1) unless a Libyan battle was already won or a town plundered since landing. Neither can happen: the landing season leaves the army moved at the Quarries (where plunder is refused), and Carthage's first army comes 2 seasons later. *(run: regret at the season after landing in 5 of 5 games)*
- **Why it matters:** the player burns for +1 and always fights the first battle at −1.

### H7. A beaten Carthaginian army less than half your size never breaks
- **Game says** (`data/switches.json:54`, "Beaten armies can break"): "An army beaten in battle with no food left, or beaten for the second time within a year, scatters instead of falling back." The after-battle notes (`data/scenes.json:154-161`) promise "a quarter lost, not a third" for sack and terms.
- **Code does** (`src/core/scenes.ts:272`): `o.loseAfter = myWin ? (foe.men * 2 < mine.men ? "truce" : undefined) : pick`. A Carthaginian army under half your size always "asks a truce" when you beat it: it loses only a sixth and is exempt from breaking (`src/core/island.ts:342, 362`). *(run: a starving, twice-beaten army of 4 beaten by 9 lost 1 point and fell back, in 5 of 5 wins)*

### H8. The map's battle forecast leaves out the ground, walls and turncoats
- **Game says** (`ui/views/island.ts:229`): "A battle: you win N in 100".
- **Code does** (`src/core/island.ts:188-218`): the forecast uses only the capped bonuses. It leaves out the ground card, a levy fighting before its own walls, parts that turn (which swing both totals), and the turning point, all added later in `src/core/scenes.ts:202-232`. *(run: the forecast missed a levy fighting before its own walls and the citizens' levy turning)*

### H9. How to play: the strike rule is the Standard package's, and half of it is missing
- **Game says** (`ui/views/help.ts:119`): "A plot can strike only after a season at Named and with strength 6 or more (under Standard balance; the start screen says what the other packages change)." The stage tooltip (`help.ts:22`) says the same.
- **Code does** (`src/core/season.ts:213-214`, `data/tuning.json` reapWhatYouSow): Test 5 needs strength **8**, and the plot also waits until its strength + 2 beats your defense or it has been Named 3 seasons. The stages are at 4 and 7, not 3 and 5. The Test 5 card on the start screen names the package but shows none of its numbers (`ui/views/start.ts:15-37`). The Dangers card does show 8. *(run)*

### H10. How to play: "You lose if a plot kills or exiles you, a political rival deposes you, or Carthage takes the city"
- **Game says** (`ui/views/help.ts:112`): the above, in a paragraph that also says "autumn 405 BC" and "The game runs forty seasons, to the summer of 395."
- **Code does** (`src/core/exile.ts:142-152`, `data/exile.json` falls): with "Fallen, not finished" on, being driven out, deposed or losing the city all start an exile and the game goes on. Test 5 starts in autumn 400 with the citadel built and runs 20 seasons. *(run)*

### H11. Hunters in exile: "can strike at you at the end of this season", a season early
- **Game says** (`ui/views/exile.ts:35`): "Men sent by {ruler} can strike at you at the end of this season"; Dangers (`exile.ts:85`): "They can strike at the end of this season."
- **Code does** (`src/core/exile.ts:473` and `:479`): the warning shows once the hunt is Named (`named <= season`), but the strike needs `named < season`. In the season the hunt is Named, no strike can come. The line "They can strike from next season" can never show. *(run: Named in season 31, struck in 32; Named 35, struck 36)*
- **Why it matters:** in exile, actions are scarce; the false alarm spends a move or a "lie low".

---

## MEDIUM

| # | Where | Game says | Code does |
|---|---|---|---|
| M1 | `ui/views/verdict.ts:30, 36` | After a full game: "Before you go: your verdict" and "Your rule ended early, which is a result too." | A full game ends with its season stored as 39 (`season.ts:405`); 39 − 20 < 20, so every finished Test 5 game is called early, survived or not. *(run)* |
| M2 | `ui/views/help.ts:20`, `ui/views/city.ts:92` | An agenda "moves a step forward whether or not you act." | Under "Reap what you sow" a Content or Loyal faction holds back agendas against you; a Marginal faction's never moves; each step needs 4+ (`ai.ts:386, 404-412`). *(read)* |
| M3 | `data/tuning.json:47` (start screen), `help.ts:85`, `city.ts:61` | "Keep a faction happy and it leaves you alone." | The guard's "Citizens of Syracuse" agenda is not marked against you, so a Content guard still pushes it, and its third step costs a season's defense (`data/agendas.json`, `ai.ts:405-434`). *(run)* |
| M4 | `data/actions.json:356, 357, 366, 367` | Muster, Send, Ravage, Reinforce cost "(the generalship)". | With "Lead the army yourself" on, none needs the generalship (`island-actions.ts:43`). *(read)* |
| M5 | `data/crises.json:30`, `data/actions.json:417` | Stay and fight: "A die plus your guard and the citadel's walls, 5 or more". | The guard counts half its strength, rounded down, at most 3 (`crises.ts:136-140`). With guard 4 it reads as certain; it is 5 in 6. *(read)* |
| M6 | `data/crises.json:7` | The guilty die: "their kin will not forget." | Only their factions −1 mood; no kin grudges and no feud passes on, unlike Execute (`crises.ts:68-72`). *(read)* |
| M7 | `ui/app/shell.ts:126` | Guard ledger: "paid, at your door". | Ignores a turned captain; the guard can give no defense while the ledger reads well (`state.ts:138-145`). The defense line beside it is right. *(read)* |
| M8 | `data/agendas.json:56` | Kingmakers, when complete: "The guard backs whichever plot pays best, and does not defend you." | Completing it does nothing special; only its three steps sell the guard (`ai.ts:435-438, 449-490`). *(read)* |
| M9 | `data/actions.json:313` | Offer terms to exiles: "A rival drops one rank." | Coming home counts as surviving you under the feud rule (+1, or Nemesis the second time), then −1: no net drop (`ops.ts:148`, `feud.ts:54-66`). *(read)* |
| M10 | `data/actions.json:88` | Imprison fails: "They flee the city and become a rival (Hunted)." | He also survives you, so he starts at rank 2, a Schemer (`actions.ts:366-369`). *(read)* |
| M11 | `data/switches.json:139`, `ui/views/people.ts:31` | A Devoted rival "climbs no higher than Contender". | Only the step to Pretender is blocked (`actions.ts:960-964`); he can reach Power behind the throne, where his seats turn hostile. *(read)* |
| M12 | `data/switches.json:159` | Debates happen "on a seat you hold or on a quarrel against you". | Quarrels against you are a plain roll (`quarrels.ts:216-238`). Debates also happen when you challenge for a seat you don't hold (`board.ts:173-175`). *(read)* |
| M13 | `data/switches.json:134` | "Losing a seat is a crisis with three answers." | Only losses outside your turn open one (`board.ts:84`): not a lost debate, not a plot's seizure. Two of the three crises have four answers. *(run)* |
| M14 | `src/core/board.ts:496` | "The admiral is away": the choice "Give {him} the fleet" shows "You take back the fleet." | The effect gives him the fleet (`data/board.json` boardPetAdmiral). *(run)* |
| M15 | `data/board.json:79` (treasury and fleet lines), `data/actions.json:369` | A friendly treasurer "pays the guard for you"; a favour makes him use his seat "whatever he thinks of you". | Guard pay needs his opinion at +1 or more, the fleet's grain 0 or more (`season.ts:59, 71`), whatever his card says. *(read)* |
| M16 | `ui/views/help.ts:9` | "a friendly fleet brings 2 each winter". | At war only on the order "escort the grain"; not while beached in Libya (`fleets.ts:56, 84`). *(read)* |
| M17 | `data/fleets.json:26`, `data/actions.json:406` | Escort: "the fleet brings grain each autumn"; "your convoys are safer". | It comes in winter (`season.ts:57`); in peace any order but harbour gives it; convoys are off in Test 5. *(run)* |
| M18 | `src/core/island-actions.ts:319` | Strike at Carthage's fleet: the +2 note shows only just after a landing. | Every strike gets +2 and sinks one more on a win (`fleets.ts:241, 264, 337`). *(read)* |
| M19 | `data/actions.json:411` | Envoy abroad: success means "for a year you may ask it for help". | Help is unlocked whether the roll succeeds or fails (`abroad.ts:156`). *(read)* |
| M20 | `data/actions.json:412` | Marriage: "a die plus its mood or lean, 5 or more". | Locri adds its mood +1, Rhegium its lean +2 (`abroad.ts:76`): 2 in 3 and 1 in 3 at the start, not 1 in 2 and nil. *(read)* |
| M21 | `data/switches.json:75` | Himilcon's bargain: "the council's war party loses weight". | The flag is set during your turn and read in a step that has already passed, so it never fires; no recovery starts (`events.ts:631`, `carthage.ts:432`). *(read)* |
| M22 | `ui/components/war.ts:31` | "A landing is coming: Carthage's fleet is ready and lands this season." | Landings happen only in Carthage's step, before your turn; on your turn it cannot land "this season". The warning is never withdrawn if the landing falls through (`war.ts:230-247`). *(read)* |
| M23 | `ui/views/island.ts:281` | Regret lasts "until they win or plunder". | Only a win ends it (`libya.ts:290`). *(read)* |
| M24 | `src/core/libya.ts:270` | "Carthage leaves your army in Libya and turns on Syracuse while you are away." | Only anger +2 (unlogged) and the goal set to war for the rest of the season. *(read)* |
| M25 | `data/switches.json:151` | Bonuses besides strength "add up to +3 at most on each side". | The cap covers only some; the ground, own walls, turncoats and the turning point are added outside it. A combined attack's +2 can be swallowed by the cap while its late risk stays (`island.ts:274-275`). *(run)* |
| M26 | `data/ground.json:11` | The shore: "Ships at hand: a beaten army that reaches them loses fewer men." | Nothing reads it (`scenes.ts:96-110`); it is also the fallback card at four places. *(read)* |
| M27 | `data/scenes.json:177, 184` | Fall back: "A third of the army is lost"; truce: "Only a sixth lost and the army holds together". | A bold Carthaginian general always pursues: another sixth or third, after either (`scenes.ts:271`, `island.ts:344-347`). *(read)* |
| M28 | `data/actions.json:361` | Embassy: the city "pays you silver in summer and sends men when you muster." | Gela and Acragas start with divided houses; as allies they send nothing (`towns.ts:103-109`). *(run)* |
| M29 | `data/switches.json:148` | "Towns are not won over by an army still standing at Syracuse." | Only the two size bonuses are lost (`island.ts:678-681`); at war Gela still goes over 4 in 6 to an army at Syracuse. *(run)* |
| M30 | `data/actions.json:360` | Disband: "The men go home". | The towns never get their men back (`island.ts:789-793`). *(read)* |
| M31 | `data/scenes.json:72` | Send the reserve: "your reserve is spent: no retreat to camp if you lose." | With no reserve it costs nothing and the wing holds (`scenes.ts:214`): strictly better than the default. *(read)* |
| M32 | `src/core/contingents.ts:222` | A far-off levy: "Unless you pay them (1 silver), they go home next season." | Paying covers one season only, and there is no second warning (`contingents.ts:219`). *(read)* |
| M33 | `data/switches.json:158` | "If you live, a choice of what to do with the guilty." | The choice comes only when the plot fails outright, not after a wound or a seized office (`crises.ts:52`). *(read)* |

---

## LOW

| # | Where | Game says | Code does |
|---|---|---|---|
| L1 | `ui/views/start.ts:39` | Start screen story: "Autumn, 405 BC ... The citadel on the Island is not yet built." | Shown above Test 5, which opens in autumn 400 with the citadel built. |
| L2 | `ui/views/help.ts:9`, `ui/components/now.ts:31` | "the hungry may riot". | Under 3 grain they always riot; Dominant citizens twice (`ai.ts:352-361`). |
| L3 | `data/actions.json` watch | Defense +1 "if they are in a plot" on success. | Also on a failed roll (`actions.ts:655`). |
| L4 | `ui/views/help.ts:8` | Silver: "Levies, striking coin and raids bring it in." | Raids are not in Test 5; tribute, sacks and loans are. |
| L5 | `data/actions.json:133` | "The winning side +1 power." | Only factions voting for gain, only on a pass. |
| L6 | `data/crises.json:31` | "Your rule is over." | Flee starts an exile you can win back. |
| L7 | `ui/views/season.ts:79` | "Refusing in public costs..." (implies silence is gentler). | Unanswered petitions cost the same. Refusing the guard's citizenship request costs nothing. |
| L8 | `ui/views/season.ts:86` | "refusing again makes an enemy". | For office and silver requests, a different office or a later request is a first refusal again; a man you owe a favour turns at the first, unwarned. |
| L9 | `ui/app/shell.ts:148` | Tyranny "changes some events and who offers you marriage". | Also stops the yearly vote on the generalship and fleet, and gives ±1 in accusations. |
| L10 | `ui/views/city.ts:61` | "Content: no plots"; "Uneasy: neither helps nor plots". | Rivals in a Content faction can still plot; Uneasy citizens march and can back your influence. |
| L11 | `ui/views/ending.ts:8` | Ending titles. | No title for the exile and "settled" endings: they read "The end". |
| L12 | `board.ts:337, 497` | "Let me take Motya": "hold on undefined firms". | No seat is passed, so the text breaks and the hold never firms. |
| L13 | `data/actions.json` forceFavor | "it votes your way in your next vote". | Only laws; not seat votes, quarrels or debates. |
| L14 | `data/actions.json:282` | "influence −2". | With secrets on, the fall is the secret's own (−1 to −3) plus extras. |
| L15 | `board.ts:219-220` | The ladder's "Next:" lines. | Looser than the rules (a pretender also needs influence equal to yours). |
| L16 | `data/board.json:124` | "Only by force, by its keeper's betrayal, or by surrender". | Revoke an office takes it in one action with no roll. |
| L17 | `data/actions.json:371` | "Only an arrest takes the post from him again." | Also absence, death or mutiny. |
| L18 | `ui/views/help.ts:15` | Offices plus half a faction's power. | The captaincy adds 1. |
| L19 | `data/switches.json` secrets, `ui/components/intrigue.ts:79` | "A hold on each side keeps both mouths shut." | Not while your hold is resting (2 seasons after use). |
| L20 | `data/crises.json:37` | "Needs a friend of standing". | Any free man at +2 or more. |
| L21 | `data/actions.json:255` | "Their plot learns someone tried, and they resent it." | Only his opinion −1. |
| L22 | `data/actions.json:244` | Plant a rumor: "Two people each -1 opinion of the other." | No such change; it splits a shared plot and costs a rival influence. |
| L23 | `ui/views/dangers.ts:33` | "a Content faction stops backing plots". | Uneasy is enough. |
| L24 | `dangers.ts:89`, `now.ts:18` | A plot "can strike at the end of this season if its strength is 8 or more". | It also needs the closeness rule or 3 seasons Named. |
| L25 | `dangers.ts:63, 87` | A new plot's "Earliest blow: 3 seasons from now". | It is the end of the fourth season counting this one. |
| L26 | `ui/views/help.ts:14` | Base, guard, citadel, watches. | Leaves out the keeper of the citadel while you lead the army. |
| L27 | `ui/views/dangers.ts:103` | "it must beat it by 5 or more to kill you" (built from the switch numbers). | 5+ is a die: exile on 1 to 3, death on 4 to 6. |
| L28 | `data/actions.json` exile actions | Win a friend: "On a 1 your letter goes to the ruler"; Strike: "2 or 3: you are thrown back". | A 1 also starts a hunt; being thrown back also costs citizens, sets notice to 6 and starts a hunt. |
| L29 | `data/board.json` captain lines | Hostile: "the guard answers to him, not to you". | The card's "hostile" (rival of rank 2+) is wider than the rule that stops the guard. *(likely)* |
| L30 | `data/crises.json:6` | "Watch them. Leave them free and named." | No watch is set. |
| L31 | `data/switches.json:119`, `data/exile.json:121` | "A kill or a decade in exile still ends the game"; "The decade ends with you still in exile". | There is no exile limit; the game ends at summer 395. |
| L32 | `ui/views/island.ts:194` | "No wish: your general takes the ground as he finds it." | With no wish he seeks open ground. |
| L33 | `data/actions.json:402`, `island-actions.ts:330` | Hostages: "its town cools toward you", "until the war is over". | Only a town's levy costs lean; the bond lasts as long as the army. |
| L34 | `data/scenes.json:137` | Higher ground: "even if you win you lose a sixth more". | Only if you win (in your favour). |
| L35 | `ui/components/scene.ts:67` | Refusing battle. | A failure also costs −1 and picks the turning point's first choice. |
| L36 | `data/ground.json:5` | "chariots cancel the other side's horse". | True, but Carthage's horse and chariots never earn the +1 themselves. |
| L37 | `commission.ts:69, 72` | Homecoming: "a victory or a town taken". | Also needs at least as many wins as losses. |
| L38 | `data/fleets.json:38` | "a loss becomes a rout: twice the ships lost". | All but one sound squadron, at most double. |
| L39 | `data/switches.json:157` (and :147) | Envoy "away for a season or two". | Always one season. |
| L40 | Various | Smaller slips: How to play lists actions not in Test 5 and "the eight cities" (nine places); a sack's fear "to every free town" (also allies); terms warm "the Greek towns" (Carthage's too); secret silver "allies may see" (certain); Libya: sailing home does not give towns back, a razed town can be yours again, march and lane rolls omit a modifier; herald's "at the next debate" is the next vote; the anger tip omits −2 for a lost army; the silver forecast omits rowers and mending; a fed army reads "short" every other season. |

---

## Rules a player can't discover from the screen

These are listed in plain words in section 18 of the rulebook. The ones that most change play: arrears are cleared only by the arrears action; the guard is paid before summer's tribute; you start at 4 silver because of seat upkeep; Syracuse's stores never feed the army; towns never regrow men; the plot "closeness" rule (strength + 2 must beat your defense, or 3 seasons Named); a blow by 3 or 4 takes the treasury first; a captain in a plot silently turns the guard; only one town a season goes over; sea battles never count in the war's ledger.

---

## Notes for the thread that merges this

**What this is.** Two new files, no code or data changed. The rulebook is a draft for Jacob to read; nothing in the game links to it yet.

**Not done.**
- I traced the code and ran headless games; I did not play through the browser, so how each text actually renders was not checked.
- Rules for switches Test 5 leaves off are not covered.
- Individual events (matters) are described as a system, not one by one.

**Parked ideas** (for `docs/later.md`, not built):
- A "Test 5 rules" panel on the start screen that shows the balance package's numbers (strength 8, stages 4 and 7, the closeness rule).
- Rewrite How to play per scenario, or hide its citadel-game paragraphs on island games.
- Show the levies' field pay and the horsemen in the muster preview.
- Make the forecast read the season that is coming, not the one now.

**Questions for Jacob.**
1. Are some of these intended? In particular the small-army truce (H7), the vow that always turns to regret (H6), and the guard's citizenship agenda moving while the guard is Content (M3).
2. Should How to play be per scenario, or should the rulebook replace it for the island game?
3. Do you want the rulebook kept up to date as the code changes, or treated as a snapshot for Test 5?
