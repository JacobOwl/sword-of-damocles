# Fresh eyes on Test 5: three games read off the screen

**Commit played: `cf589eb`** (cf589eb162796e7397dc92f5f96c242fa43ff159, "Duet round 3: 14 big jobs for spare credit", 19 Dec 2026). Preset: Test 5, "the deeper war". The saves in [saves/](saves/) say build `cf589eb` and replay with `npm run replay-save`.

**How it was played.** I built the game (`npm run build`) and opened `ui/dist/index.html` in headless Chromium, driven by Playwright. Every choice came from reading the page text, the way a person reads it, not from the code. One click a turn, mostly; when a form showed odds I read them first (except twice, noted below, where I clicked like a careless player). Three games to the end of season 20:

1. **The careful ruler** (seed 1001): keep the peace, buy friends, never start a war.
2. **The war-lover** (seed 2002): declare war, fight every battle, sail every fleet, cross to Libya.
3. **The curious clicker** (seed 3003): press whatever looks interesting.

Each game has a diary with one entry per season: [game 1](diary-game1-careful.md), [game 2](diary-game2-war.md), [game 3](diary-game3-curious.md). Screenshots are in [shots/](shots/): every 4 seasons and at every scene I could catch, each at 1440 and 390 px wide (jpg, shrunk to keep the folder small). Words and buttons per season are in [counts.csv](counts.csv).

Nothing in `src/`, `ui/`, `data/`, `tests/` or any script was changed. This is a report only.

---

## The short version

Test 5's war works when you go looking for it. In the war game every land and sea battle reached me as a full scene, including two that Carthage started, which fixes the complaint from Jacob's test 4. The battle scene is the best screen in the game.

But the war barely happens unless you go looking for it. In the peaceful game there was no land battle in 20 seasons; in the curious game there was no battle at all, and I won a whole war with Carthage for 2 silver of agents in Libya. The thing that actually threatened me in all three games was **my own mercenary guard**, and I never found the lever that would calm it down.

The Libya what-if was the biggest disappointment: both landings ended before my army marched once in Africa.

The screen is still long: 1,400 to 1,600 words in season 1, rising to 2,000 to 2,600 by the middle of the game, with up to six matters a season.

![The battle at Panormus, desktop](shots/g2-s04-battle-panormus-1440.jpg)

*The battle scene at Panormus (game 2, season 4). The plate, both armies' tokens, the plan buttons and a turning point taken from Diodorus. This is what the whole war should feel like.*

---

## Each game retold

### Game 1, the careful ruler: "the tyrant hollowed out" (survived 20 seasons)

I bought friends, kept Carthage calm with envoys, and refused the guard's petition for land four times, because the button said "no land to give". In season 6 the guard gave up asking and became kingmakers, and my defence halved. That was the first moment I felt in danger, and it came from home. In season 9 the plot struck: I was wounded and lived, missing by one point (13 against 12) at odds of 5 in 6 against me. Then Nicoteles took my seats one at a time, the generalship, the fleet and the treasury, until Syracuse was a "Democracy" with me still sitting in the citadel. Carthage sat at anger 5 or 6 for fifteen seasons, then went to war in season 16 "after the rich families offered Carthage a deal". Nicoteles, who held the fleet, fought a sea battle at 0 in 10 that I never chose. Himilcon's 60,000 walked from Motya to Acragas to Gela to Messana and never came near me. The game stopped at season 20 with a Pretender one vote from my place.

*Would I retell it?* Yes: the wound, and the slow loss of the seats. But the ending felt like the tape running out.

### Game 2, the war-lover: "Motya by a gate at midnight" (driven out at season 17, killed at 20)

I declared war on the first season, and Gela and Acragas opened their gates for nothing. Then came five land battles in four seasons. I lost at Panormus, attacking at 16% with my columns late. I lost at Acragas because hiring mercenaries left the guard unpaid, and they changed sides in the middle of the battle. Gela was a draw. I won in the broken hills at Aetna, and won at Gela fighting in the front rank, where Himilcon's army was destroyed. Leptines won three sea battles. I crossed to Libya and burned my ships. The next season my "army wants battle" and broke up, and the guard somehow "marches home to Syracuse" across the sea. A traitor opened Motya at midnight; my own standing order sacked it. Panormus starved and was sacked too, and my war aim was met. I crossed to Libya again, and the plot struck me "in the citadel" while I was in Africa. In exile at Rhegium I struck for the city at 0% and died. There was no scene for that; only the chronicle said "you fall in the market place, as Hermocrates did".

*Would I retell it?* Yes, all of seasons 4 to 8 and Motya. Not the Libya part.

### Game 3, the curious clicker: "a war won for two silver" (driven out at season 17, ended in exile)

I paid a man in Messana, married Aristomache, declared war because the button was there, and sent 2 silver of agents to stir up Libya. Libya revolted, Carthage's war paused, and when I offered peace Carthage accepted and paid me. There was no battle. Meanwhile the guard was refused land it couldn't be given, "sold itself to a plot" in season 6, and finished its "choose the next ruler" agenda in season 13. After that the guard was "paid, but too angry to defend you", and nothing on screen said how to change that. I had some good moments: a slave told me who was in the exiles' plot, I sold Asclepius' offerings and then made the buyers give them back, and my friends gathered in the Island to counsel me. Along the way I stormed Messana at 0% and lost 5,000 men. The plot struck in season 17, exactly when the banner said it could: 17 signs, odds 6 in 6. I ended in exile at Messana with 0% to win.

*Would I retell it?* The Asclepius trick and the counsel in the Island, yes. The fall felt fair but helpless.

---

## The war in particular

**Did every battle reach me as a scene?** In game 2, yes, every one: five land battles and three sea battles, including the two Carthage started (Acragas and Aetna). Test 4's "missed a battle that showed only as a summary line" is fixed for battles in the field. What still arrives as a line or not at all:

- **Storming a wall** is two lines, not a scene (game 3, Messana, 5,000 dead).
- **An army that breaks up** in Libya was shown only in the folded log ("Your army breaks up... the guard marches home to Syracuse").
- **The exile's strike** (game 2, season 20): no scene. The verdict form opened straight away; how I died was only in the chronicle.
- **Game 1's only fight** was a sea battle chosen for me by the man who held the fleet, at 0 in 10. It was a scene, but not my battle.

**Did the ground matter?** Yes, and that's good: the one ground roll I won (broken hills at Aetna) was the one battle I won cleanly. But Himilcon won the ground in 4 of 5 battles, choosing the shore at Panormus after I asked for open ground. From the player's seat it feels like the ground is always his.

**Did the reserve call matter?** Once, beautifully: at Aetna I had ticked "hold back a reserve", Leontini's levy wavered, I sent the reserve and won. At Gela the same turning point offered "send the reserve to them" when I had no reserve, and the result said "But you had no reserve to send." The scene offered a choice I couldn't take.

**Did the contingents matter?** Yes. The muster names each town's levy, Leontini's levy wavered twice, and at Acragas the guard turned to fight for Carthage because I'd left it unpaid. That last one hurt, and it was my own doing, but neither the hire form nor the march form warned me that hiring would leave the guard unpaid. "Bind a contingent" listed only my own two parts, never the wavering ones.

**Was the navy clear?** The sea-battle scene is clear. The rest is muddy:

- In the Libya crossing, Magon's fleet of 1 "loses 1 squadron, and one is towed home as a prize". That happened twice.
- I burned my ships in Libya, and next season Leptines still had 6 squadrons "back on watch".
- In game 1 the fleet holder chose a 0-in-10 battle on his own; nothing said I could have stopped it.

**Did Carthage feel like an enemy with a will?** In game 2, yes. It landed, picked its ground, bought my guard, rebuilt for a year after losing Himilcon, and came back with a new commander. Its spring council scene changed its words as the war turned. In games 1 and 3, no:

- In game 1 the council scene was word for word the same three springs running, and Himilcon's army wandered the island for four seasons without coming for me.
- In game 3, one Libyan revolt ended the war in my favour without a fight, and the war card then said "Carthage's anger is 10 of 10, want war now" during the truce Carthage had just accepted.
- Twice the council scene said "Carthage's anger is 11"; the gauge stops at 10.

**The Libya what-if.** I liked the crossing itself. The line "Dionysius never did this. Agathocles did, in 310 BC." is honest and exciting, and so is the beach-or-burn scene. But the first landing died the next season to the "army wants battle" matter, an army that had won two battles a season earlier. The second landing was cut short by the plot at home. I never marched once in Libya. The season page said nothing about Libya while my army was there; only the island tab did.

![The sword falls, phone](shots/g3-s17-sword-falls-390.jpg)

*The blow in game 3 on a phone. Clear and fair ("17 signs", "6 in 6"), but the second portrait should be me, not Damon the smith.*

---

## Three lenses

Cheap means an afternoon or less; costly means a real change to rules or layout. The five starred are the ones I'd do first.

### UI designer and artist

| | Suggestion | Cost |
|---|---|---|
| ★ | **Scenes for every ending and every assault.** Give storming a wall, an army breaking up, and the exile's last strike their own scene (the plate and the result line are enough). Today the death in exile shows only in the chronicle. | Cheap |
| | **Fix the scene headers.** The blow showed "the leader of the exiles at Aetna against Hipparinus" (game 1) and "Nicoteles against Damon the smith" (game 3). The target is you, and the second portrait should be yours. | Cheap |
| | **The first-season box should go after season 1.** In game 3 it was still at the top of the page in season 18, in exile, because I never pressed "Got it". | Cheap |
| | **The end page shows the wrong left column for an exile.** After game 3 it read "The guard 7 strong, paid, at your door; Your defense 11; Government Democracy". | Cheap |
| | **Banner and seats disagree.** "You lost the generalship: Leptines holds it now" while the seats panel showed "Generalship: You". This happened in games 2 and 3. | Cheap |
| | **Two near-identical petition rows sit side by side with no undo.** In game 2 I hit the wrong Grant and gave away the assembly I had just won in a vote. Put the person and the office in the button ("Grant Damon the assembly"). | Cheap |
| | **Text bugs seen on screen**: "Nicoteles's hold on undefined firms" (the Motya matter, every game); "Leptines's fleet"; Aristomache as "his men... he remembers" and "You owe him"; "1 enemies made"; "Your verdict from season 40 is saved"; "The citizens warm to Angry"; "a stormy winter night" in spring; the chronicle's "Year 6" in a game that starts in 400 BC. | Cheap |
| | **The phone page is as long as before**: season 1 is 4,821 px at 390 wide, about 5¾ screens (it was 5½ in November). | Costly |

### Game designer

| | Suggestion | Cost |
|---|---|---|
| ★ | **Give the guard a lever.** In all three games the guard was the danger, and each time the trap was a petition I couldn't answer ("no land to give") and later a mood I couldn't move ("paid, but too angry to defend you"). Say on the guard's line what would cool it, in plain words, and give at least one route to land, or let silver answer the land petition at a price. | Cheap (the words) / Costly (a new route) |
| ★ | **Don't let "the army wants battle" end Libya.** The matter fired in the season after a landing, against an army that had just won two battles, and broke it up 300 miles from home. Count recent battles and the crossing as action, and don't let an army in Libya "march home" without ships. | Cheap |
| ★ | **Make the form tell the truth before you choose.** The levy on the rich said +3 silver and gave 1, and strike coin said +2 and gave 1 (the reason came only after). Hiring didn't say the guard's pay goes up. The march form said 28/44/28 for Gela, and the scene said 3 in 10. "Ask a truce: only a sixth lost" lost 15,000 of 35,000. A 0% storm was a button I could press. | Cheap |
| | **Carthage is too easy to stop.** 2 silver of Libyan agents paused the war and won the peace with no battle (game 3). Envoys held anger at 5 for fifteen seasons (game 1). The war came only "after the rich families offered Carthage a deal". Have Carthage come in the peaceful game too, perhaps on a timer the player can see. | Costly |
| | **Stop matters that contradict the board.** "The war with Carthage is over" and "Carthage is coming" were on one screen. Matters about Gela and Acragas came after I had lost both. "First man on the wall" came for towns with no walls. The same grain law appeared twice in one season, word for word. "Your army at Syracuse must forage or come home" came when it was home. | Cheap |
| | **Show what a grant costs.** Every grant uses an action and makes "passed over" grudges in everyone else who wanted the seat. Neither shows on the button. | Cheap |
| | **The same act, two rules.** Revoking Hipparinus's generalship was a 50% roll; revoking his assembly in the same season was "Certain: no roll". Stripping a Pretender of the treasury was also certain. | Cheap |
| | **The exile is good but can't be won.** The exile panel (game 2 at Rhegium, game 3 at Messana) is clear and well made, and the "terms from the city" matter mirrors the opening nicely. But with 3 seasons left and an empty purse the strike stayed at 0% both times. Either make the climb back reachable in time or say plainly that it takes years. | Costly |
| | **The assembly opponent rarely answers.** In game 1 Damon never answered once; the debate is a sum I top up rather than a contest. | Costly |
| | **Keep a battle plan between battles.** The plan I set on the island tab was gone ("No plan set") at the next battle. | Cheap |

### New player

| | Suggestion | Cost |
|---|---|---|
| ★ | **Fewer words, fewer matters.** Season 1 is 1,400 to 1,600 words; by mid-game it is 2,000 to 2,600 (peak 2,644, game 3 season 14), with up to six matters at once. This is Jacob's own complaint from test 4 and it hasn't moved much. Cap matters at three or four a season (the rest wait), and merge the duplicates. | Costly (the cap) / Cheap (the duplicates) |
| | **Say when an agenda finishes.** The guard's agenda went from "one step left" to "(done)" with no banner (game 3, season 13). In game 1 it jumped two steps in one season, so the "one step left" warning never showed at all. | Cheap |
| | **One name for one person.** "Aristotle the Spartan" and "The captain of the guard" appear as two different people in every target list, even while Aristotle holds the captaincy. | Cheap |
| | **Explain the government labels.** My government flipped Tyranny, Oligarchy, Unsettled, Democracy, Tyranny with no line saying what changed or why it matters. | Cheap |
| | **A "secret" that never shows.** "The feast worked... the guest of honour's secrets come out", but nothing came out. | Cheap |
| | **The chronicle leaves out the best bits.** It missed the wound, the Damocles dinner, both debates, the Libya revolt and peace, the Asclepius trick, my wins at Aetna and Gela, and both Libya landings. My best moments are exactly the ones it drops. | Cheap |
| | **The verdict form says "Your rule ended early"** even after surviving all 20 seasons (game 1). | Cheap |
| | **A new game showed the last game's result** ("What happened: Strike for Syracuse") on its first screen. | Cheap |

### The top five

1. ★ **Give the guard a lever** (game designer). It decided all three games, and the screen never told me what would help.
2. ★ **Libya shouldn't die to "the army wants battle"** (game designer). The what-if never got going.
3. ★ **Forms that tell the truth** (game designer). +3 that gives 1, odds that change between form and scene, and a 0% button you can press.
4. ★ **Fewer words and matters** (new player). Still 2,000+ words by mid-game, and up to six matters.
5. ★ **Scenes for every ending and assault** (UI). The death in exile, storming a wall and the Libya army breaking up all happen off-stage.

---

## The first fresh-eyes test (26 Nov): what's fixed

| # | Then | Now |
|---|---|---|
| ★1 | Put "Needs you" first | **Fixed.** Matters and petitions sit at the top of the middle column; the log folds below. |
| ★2 | Say each thing once | **Partly.** Matters no longer repeat in the open log. But the plot ladder still repeats its stage ("Named / Whispers Rumors Named Strike"), the same plot shows in both "Coming for you" and Dangers, and duplicate matters appear in one season. |
| ★3 | Hide the dice and the routine | **Mostly fixed.** Results say "It worked"; the per-town lines fold into "What shifted (19)". Dice show in the forms and scenes, where they help. |
| ★4 | Show only actions you can take | **Fixed.** "Not available now (69)" folds the rest. Some greyed buttons still give no reason ("Propose a law: none"). |
| ★5 | Left column: state, not rules | **Mostly fixed.** Each row is a state with one short line ("4 strong, sold to a plot"). |
| 6 | First-season box out of the story | **Partly.** It has "Got it", but if you never press it, it stays all game. |
| 7 | One name for "Dangers" | **Fixed.** The banner says "See Coming for you, under Dangers". |
| 8 | Merge two plots at one stage | **Fixed in game 1** ("Two plots" card); in game 3 two plots at different stages showed as two cards, which is right. |
| 9 | "Who matters" this season | **Fixed.** |
| 10 | Short rival names | **Remains.** "The leader of the exiles at Aetna" is still the name in every list. |
| 11 | Source line as a small mark | **Fixed.** "From the sources" is one short label. |
| 12 | Ledger from eight numbers to five | **Remains.** Still eight rows (silver, grain, anger, land, guard, defence, influence, government), though each is clearer. |
| 13 | Shorter title screen | **Fixed.** Story, Heloris's line, five presets and Begin. |
| 14 | Plot help in a fold | **Fixed.** "How this works" folds. |
| 15 | Numbers out of the prose | **Remains.** "The mercenary guard power +1 (now 9, Dominant)"; "about 40,000 men (4 from the citizens' levy...)". |
| 16 | Introduce systems over a year | **Remains.** Season 1 offers about 45 actions, the island, Carthage and abroad all at once. |
| 17 | Mood track, agenda steps, Government card | **Fixed** (mood words, "step 2 of 3", "one step left"). The government labels still lack a why. |
| 18 | Phone length | **Remains.** About 5¾ screens at 390 px in season 1. |

---

## Words and buttons: season 1 against season 20

Counted on the season page at 1440 px, folds closed, before doing anything. "Clickables" counts every visible button, link and fold header, so it isn't comparable with November's "88 buttons", which counted differently. Words are comparable (November: about 1,680 in season 1, about 2,100 by season 3).

| Game | Season 1 | Last season as ruler | Season 20 | Peak |
|---|---|---|---|---|
| 1, careful | 1,526 words, 148 clickables | (ruled all 20) | 2,202 words, 175 clickables | 2,473 words, 202 clickables (season 19) |
| 2, war | 1,376 words, 150 clickables | 2,516 / 180 (season 16) | 1,754 / 74 (in exile) | 2,516 (season 16) |
| 3, curious | 1,633 words, 153 clickables | 2,633 / 195 (season 17) | 1,549 / 76 (in exile) | 2,644 (season 14) |

So season 1 is a little shorter than in November, but the page grows by about half again over the game. The exile screen is the only screen that gets shorter, at about 1,550 to 1,750 words and 75 clickables.

---

## Where I first felt in danger, and whether I saw the end coming

- **Game 1**: season 6, when the guard became kingmakers. I saw the blow coming (named plot, "can strike this season"), and survived it by one point. The end wasn't an end: the game just stopped.
- **Game 2**: season 4, losing 15,000 men at Panormus. I saw the fall coming on the Dangers column, but I thought being in Libya put me out of reach; it didn't, and the scene said "they come for you in the citadel" while I was in Africa. I chose the death at season 20.
- **Game 3**: season 13, when the guard's agenda finished. The fall at 17 came exactly when the banner said it could. Fair, but I had no lever left to pull.

---

## Notes, parked ideas and questions

These would normally go in `docs/later.md` and `docs/handoff.md`; other threads are editing those, so they are here.

**Questions for Jacob or the next builder**

- Is it meant that a careful player sees no land battle in 20 seasons? Test 5 is "the deeper war", and two of my three games had no land battle at all.
- Should the guard's land petition ever be answerable without land? In all three games it was the root of the danger.
- The end page said "10 seasons as tyrant" in game 3, though I held the city from season 1 to 17. Does it count only seasons where the government read "Tyranny"? If so, say so.
- Should the plot reach you in the citadel while you're in Libya with your army?
- When a standing "sack it" order meets a town that comes over by treaty (Motya's midnight gate), should the game ask again?

**Parked ideas**

- A short "the war so far" strip on the season page while an army is abroad (Libya was invisible there).
- An "undo last grant" within the same season.
- Let the exile pay to learn exactly what would raise the strike odds above 0%.

**What I couldn't check**

- I didn't catch screenshots of the two Libya lane sea battles in game 2 (the scenes closed in the same step as the crossing). The other scenes are in [shots/](shots/).
- I clicked "Storm the walls" in game 3 season 14 without reading the 0% (a real misclick, kept in the diary), and in game 2 season 11 I pressed the wrong Grant. Both are kept as a new player would have done them.
- Headless Chromium came from the `@sparticuz/chromium` npm package, because the Playwright browser download is blocked here. It ran the game without errors.
