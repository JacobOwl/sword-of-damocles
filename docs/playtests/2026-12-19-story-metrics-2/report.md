# Story metrics, round two: did Test 5 make games worth retelling?

Report only. No rule, data file or test was changed. The script is `scripts/story-metrics-2.ts`; every number below is in [results.md](results.md), and every Test 5 game is listed in [games.md](games.md).

## The short answer

**Yes, Test 5 games have more story, but almost all of it comes from three of the eleven switches, and two of those three tell the same few moments in nearly every game.**

- A Test 5 game has **17.5 beats** in its 20 seasons. With all eleven switches off (the same opening and the other rules) it has **15.0**, and the Second island test has **12.6**.
- The eleven together add about one beat for every **250 words** of extra reading. That is cheaper than Test 5's story as a whole (about 700 words a beat), so as a package they pay their way.
- **Three switches earn their place:** Friends across the sea (+1.75 beats a game, by far the most), Town contingents (+0.32) and Carry the war to Libya (+0.22).
- **Two only add reading:** Assembly debates (+19 words a season, no beats) and Plot and crisis scenes (+3 words a season, no beats).
- **One costs story:** Carthage comes back (−0.30 beats, +14 words a season).
- **One swaps story for its own lines:** A small navy adds sea battles but takes away more than a land beat a game, mostly by halving the land battles.
- **Four show no effect either way:** Test 4 fixes, Battles closer to even, Battle scenes, The ground and the general. Land battles happen in about one Test 5 game in three, and a bot takes the default answer at every scene, so these four almost never get a chance to matter here. They need a human playtest, not a counter.

The test from `CLAUDE.md`, "do ten seasons produce a story you would retell?", is still mostly no by round one's measure: by season 10, someone has a two-part story and something has closed in **21%** of Test 5 games (8% of the careful ruler's, 16% of the patron's, 39% of the iron hand's). That is about the same as the Second island test (23%). But the retold games below show that the counter misses the biggest moments, so that number undersells Test 5.

## How it was measured

Fourteen arms, each played by the playtest bot's three players (the careful ruler, the patron, the iron hand), 150 games each with seeds 1 to 150, 20 seasons each: 6,300 games.

1. **Second island test**, as it is on main now. It opens in 405 BC.
2. **Test 5**. It opens in autumn 400 BC, two years before Carthage's great war, and runs to the end of the decade.
3. **Test 5 without one switch**, for each of the eleven switches Test 5 added.
4. **Test 5 with all eleven off.** You didn't ask for this arm. I added it because it is the fair "before" for Test 5: the Second island test also differs in its opening year and in eight other switches.

A **beat** is something you'd mention when telling someone about the game, read from the log lines the player can see. Round one's eight kinds are read exactly as before. The six new war beats, and the log line each one reads, are:

- **A battle turned by the ground or a call.** A "Battle at Aetna" line where, without the ground's bonus ("knows the broken hills", "caught half across the river", "horse on the open plain") or the turning point's ("a wing gives way", "the charge reined in", "you fight in the front rank", "a reserve held back"), the winner would have lost or drawn.
- **A contingent that broke or went home.** "Catana's levy go home to Catana.", "The horsemen leave your army and go home.", or "the citizens' levy turns against you" on a battle line.
- **A fleet lost or a blockade that bit.** A sea battle won or lost ("A defeat at sea", "A great victory at sea"), "Magon's fleet sails into the Great Harbour of Syracuse, burns ships...", "Carthage's ships fall on your fleet on the beach of Libya", "...falls on the transports at sea", or a port that starves while your fleet's last order was to blockade.
- **Carthage coming back after a defeat.** Carthage loses a battle or an army, goes home, or makes peace, and then "Himilcon lands at Motya with about 35,000 men" in a later season.
- **A friend abroad who helped or let you down.** "Pharacidas the Spartan sails into the Great Harbour", "Corinth's ships arrive", "Locri's assembly agrees", or "...sail home: Sparta is no longer your friend", "Locri's assembly refuses your offer".
- **A crossing to Libya.** "...carries your army from Syracuse to the Quarries."

**Words a player reads** counts every visible log line (not the chronicle, as in round one), the text of each scene card, and the answers offered on each matter. **Choices** counts each matter and each choice a scene asks for. **Carthage wins** means Syracuse fell to Carthage or a peace was made on Carthage's terms.

Each switch is judged game by game: the same player and seed with the switch on and off, which share every roll until the switch first matters. A difference counts as real only when it is more than twice its standard error.

**Limits worth knowing.** The bots never choose at a scene; they take its default. So the four battle switches, crisis scenes and debates are counted as a player who always picks the safe answer would see them. Test 5 also leaves out "Stalled plots break" and "Fewer, truer whispers", the two plot rules the Second island test gained in PR 131. I don't know whether that was on purpose, so it's a question at the end.

## Every arm, side by side

All three players together, 450 games an arm.

| | Second island test | Test 5, all eleven off | Test 5 |
| --- | ---: | ---: | ---: |
| Beats per game | 12.6 | 15.0 | **17.5** |
| War beats per game | 0.02 | 0.14 | **3.79** |
| Beats in the first ten seasons | 6.3 | 7.0 | **8.4** |
| Longest quiet stretch, seasons | 4.2 | 3.4 | **3.0** |
| Words read per season | 469 | 586 | **618** |
| Choices per season | 2.4 | 3.0 | **3.2** |
| Ruler killed | 12% | 13% | 13% |
| Season of death, middle game | 15 | 13 | 11 |
| Carthage wins | 6% | 16% | **24%** |
| A peace on your terms | 0% | 20% | **3%** |
| A story by season 10 | 23% | 18% | 21% |

![Beats per game in each arm](beats-by-arm.svg)

What stands out:

- **The war got harder, and no one switch did it.** With all eleven on, you win a peace on your terms in 3% of games instead of 20%, and Carthage wins 24% instead of 16%. Turning any single switch off leaves you at 2% to 6%, so this comes from the switches working together. Your test 5 question was "Was the war hard enough?", and the answer is: it is now a lot harder than before.
- **Land battles became rare.** There are 0.37 land battles a game under Test 5, against 1.21 with the eleven off. The navy alone halves them (0.76 without it). In a 90-game check, the bots with a navy mustered 47 armies instead of 74, because they spend their silver on ships. So some of this is the bots' habit, not the rule. Either way, the battle switches rarely get played.
- **Dying didn't change much** (12% to 16% in every Test 5 arm), but rulers die a little earlier in Test 5: the middle death comes in season 11, against 15 in the Second island test.
- **The extra reading** is mostly the log, not the scenes. Test 5 reads 149 more words a season than the Second island test: about 86 from the log, 52 from scene cards and 10 from matters. Scene cards are 53 words a season in Test 5, and the assembly debates are 23 of those.

![Beats per season](beats-by-season.svg)

## The eleven switches

Each switch is read as Test 5 against Test 5 with that switch off. The full table, with error bands and per-player numbers, is in [results.md](results.md#the-eleven-switches).

| Switch | Beats it adds a game | Words it adds a season | Verdict |
| --- | ---: | ---: | --- |
| Friends across the sea | **+1.75** | −7 | Earns its place |
| Town contingents | **+0.32** | −1 | Earns its place |
| Carry the war to Libya | **+0.22** | 0 | Earns its place |
| A small navy | −0.26 (sea beats **+0.24**, other beats **−1.13**) | **−15** | Swaps other story for its own lines |
| Carthage comes back | **−0.30** | **+14** | Costs story |
| Assembly debates | 0.00 | **+19** | Only adds reading |
| Plot and crisis scenes | −0.03 | **+3** | Only adds reading |
| Test 4 fixes | −0.10 | −5 | No clear effect |
| Battles closer to even | −0.02 | −1 | No clear effect |
| Battle scenes | −0.07 | −1 | No clear effect |
| The ground and the general | +0.01 | 0 | No clear effect |

Bold numbers are beyond chance.

![What each switch adds](switches.svg)

- **Friends across the sea** is the biggest single gain, and the only switch that shortens the quiet stretches (by 0.44 seasons). But in 94% of Test 5 games it is the same two moments: Locri's vote on a marriage (283 games of 450 say yes, 139 say no) and Pharacidas arriving with two squadrons, then sailing home when Sparta cools (he arrives in 232 games and leaves in 198). Take away its own lines and its other beats don't move. It's a real story beat, but a samey one.
- **Town contingents** earns its place, but in a small way. Mostly it is the allied levies walking home unpaid (Catana's in 58 games, Messana's in 48, Leontini's in 39). A contingent turning in battle happens in only about one game in 24 (19 of 450).
- **Carry the war to Libya** is cheap and adds story when it happens, which is rare: 9% of games. In a 180-game check, half of the armies that crossed starved at the Quarries (4 of 8 destroyed, 1 came home). The bots mostly leave them sitting at the landing until the food runs out.
- **A small navy** adds sea battles (Magon's raid on the Great Harbour shows up in 42 games), but costs more than a land beat a game: fewer musters, fewer land battles, fewer armies cut down. It also cuts reading by 15 words a season. So it's a trade, not a gain.
- **Carthage comes back** costs story inside these 20 seasons. With it on, a peace brings a six-season truce, and Carthage declares war less often (1.06 wars a game, against 1.25 with it off), so there are fewer war beats of every kind. Its own moment, Carthage landing again after a defeat, is even a little rarer with it on (0.11 a game, against 0.14). Its yearly council scene adds 14 words a season.
- **Assembly debates** happen about 3 times a game and cost 19 words a season. A bot never answers, so each debate ends the way the old vote would have. A player who uses the levers might get a beat out of it; this count can't see that.
- **Plot and crisis scenes** add a card when a plot strikes. With the default answer, nothing else changes.
- **The four battle switches** have nothing to work on. A battle turned by the ground or a call happened in 4% of Test 5 games. When it does happen, it reads well (see the first game below), but at one land battle in three games, nobody will see it often.

## Six games retold

For each player, I took the Test 5 game with the best story score and the game with the fewest beats among those that ran all 20 seasons. (A ruler killed in season 6 has few beats only because the game is short.) The story score counts each kind of beat at most twice, so a purge of nine deaths counts as one story told nine times. It also adds one for each person who appears in two kinds of beat. Each game has a sheet in [sheets/](sheets/) with its beats and the game's own chronicle.

### Best: the careful ruler, seed 63

`node scripts/story-metrics-2.ts --one test5:careful:63`

> So I spend the first year chasing friends overseas. Locri turns down my marriage offer, and Sparta's admiral Pharacidas sails in, then sails straight home when Sparta cools on me. Twice. Meanwhile Nicoteles has taken the generalship, and when Carthage declares war he wants to lead the army against Motya himself. Himilcon lands with 35,000 men, and my fleet loses when it strikes his ships on the beach. I take the generalship back, raise 55,000 men and meet Himilcon outside Aetna. I was losing that battle, and the only thing that saved it was that my men knew the broken hills: a bloody draw. We make peace in spring 396, each side keeping what it holds, and that same season Magon's fleet still beats mine off Syracuse and burns the ship-sheds. Nicoteles dies of a fever, and my allies' levies walk home unpaid.

### Best: the patron, seed 1

`node scripts/story-metrics-2.ts --one test5:patron:1`

> Carthage declares war in my first year, and Himilcon lands at Motya with 40,000 men. My admiral Leptines catches their ships on the beach and wins. Then I try what Dionysius never did: telling no one, I ship 40,000 men to Libya under Thearides. And it sort of works. Himilcon storms Messana and lays siege to Syracuse itself, and then Carthage panics and calls him home. But my army just sits at the Quarries. The levies of Leontini, Catana and Messana go home unpaid, Magon's fleet burns my ship-sheds behind me, and by winter the army has starved away to nothing in Libya. A year later Himilcon is back at Motya, I lose the sea battle at the crossing even with Pharacidas' Spartans beside me, and two old friends, Hipparinus and Theodorus, turn up in plots against me.

### Best: the iron hand, seed 57

`node scripts/story-metrics-2.ts --one test5:tyrant:57`

> I start by killing anyone who might be a threat: Hipparinus, then Nicoteles, then the brother of Demarchus and Aristomache. After my fleet loses at the crossing, I do the bold thing and ship 20,000 men to Libya under Philistus. Megalepolis opens its gates, and then the army eats its last bread and starves. At home the killing goes on: Theodorus, Damon the smith, the leader of the exiles. Then my own family turns. Thearides plots and I execute him. Leptines plots, and in autumn 396 his men take the Island and I escape with my life to Leontini, while Leptines takes every office in Syracuse. In exile a Carthaginian merchant offers me silver to get rid of Leptines, a Persian agent pays me a fortune, and Himilcon lands at Motya again.

### Dullest: the careful ruler, seed 17 (5 beats, 8 quiet seasons)

`node scripts/story-metrics-2.ts --one test5:careful:17`

> Honestly, for two years not much happens. I hang a sword by a horse-hair over Doricus at dinner to make a point, Locri agrees to a marriage, and Nicoteles keeps pushing free grain for the poor through the assembly. Carthage declares war in summer 398. Himilcon lands at Motya and besieges Messana, and I never fight him once. Plague breaks out in his camp. Then he sends to me in secret: let his Carthaginians slip away by night and the silver in his camp is mine. I take it. His hired men are left behind, the Iberians ask to serve me, and Himilcon goes home and starves himself to death in the temples of Carthage. Meanwhile Nicoteles and I pass the generalship back and forth, and by the end he's a pretender.

### Dullest: the patron, seed 103 (5 beats, 7 quiet seasons)

`node scripts/story-metrics-2.ts --one test5:patron:103`

> It's Hipparinus's story really. He takes the assembly in my first spring and accuses me before it three times; I find out he's sworn into a plot and use it to force him out of the mint, but on the third try the assembly takes the treasury from me and gives it to him, and he climbs to pretender. Then Carthage declares war. Himilcon lands at Motya, besieges Messana, and in autumn 397 marches on Syracuse itself. I scrape together 15,000 men. The city starves all winter, and in spring 396 Syracuse falls to Carthage. I escape by sea to Rhegium with four followers. The rest is exile: a Persian agent pays me a fortune for nothing, my people start asking what terms the city would give them, and Thearides is seized carrying my letters.

### Dullest: the iron hand, seed 65 (8 beats, 9 quiet seasons)

`node scripts/story-metrics-2.ts --one test5:tyrant:65`

> In my first year I fine Hipparinus for light coins, strip him of the mint, jail him and put him to death. His kinswoman Aristomache swears at the grave that it won't be forgotten. Then I execute Nicoteles too, and that same autumn the plot strikes: Leptines leads it, his men take the Island, and I escape to Messana with a few friends and one company of hired men. That's season five. I spend the other fifteen in exile. A Persian agent pays me, Carthage goes to war with Leptines' Syracuse without me, and in spring 396 the hunters come. Philistus dies shielding me. Then nothing again until the decade ends.

**What the six show.** All three best games run on the same spine: friends abroad, a sea fight, a war with Carthage. Two of the three put an army in Libya and watch it starve. Two of the three "dullest" games are not dull at all. The patron's game has Syracuse falling to Carthage after a winter siege, and the careful ruler's has Himilcon taking a bribe and starving himself to death in Carthage, straight out of Diodorus. Neither counts as a beat, because round one's kinds count two-part stories (lost and won back, warned and struck) and miss one-way disasters: a city taken, a seat lost for good, an exile with no return, a bargain taken. Only the iron hand's game is truly dull, and that is because exile is quiet. Test 5 games with a flight into exile have a longest quiet stretch of 4.2 seasons and 541 words a season, against 2.7 seasons and 633 words for the rest.

## Compared with round one

Round one measured the Second island test over 30 seasons, 200 games per player, before PR 131 added the two plot rules.

- **A story by season 10** (someone in two kinds of beat, and something closed): round one 10% / 13% / 32% (careful / patron / iron hand). The Second island test now: 12% / 13% / 45%. Test 5: 8% / 16% / 39%. So the plot rules helped the iron hand most, and Test 5 is about level.
- **Quiet stretches of 8 seasons or more:** round one 25% / 16% / 14% (over 30 seasons). The Second island test now: 11% / 7% / 6% (over 20). Test 5: 3% / 0% / 2%. Test 5 games almost never go quiet.
- **Beats:** round one's careful ruler had 12.6 beats in 30 seasons. Test 5's has 14.4 in 20. That's about 70% more beats a season.
- **Carthage on stage before season 10**, round one's third starred idea: Test 5 does this by opening two years before the war. Wars end in a peace within 20 seasons in 45% of Test 5 games, against 3% of Second island test games.
- **Running out of people after season 8**, round one's fourth: unchanged. Men climbing to rival or pretender are 3.8 a game in every arm.
- **Words:** round one counted lines seen (about 1,270 a game over 30 seasons for the careful ruler). Test 5 shows about 950 lines in 20 seasons, or 618 words a season.

## Checks

- **`npm test`:** 216 tests, 215 passed, 0 failed, 1 skipped (the Dionysius card's quote check, which needs a saved Diodorus text this machine doesn't have).
- **`npm run sim -- --seeds 100`:** no crashes and no broken states. Endings: deposed 54, killed 27, exiled 19. One warning, the same as in round one: costs that changed nothing averaged 11.19 a game, just over the limit of 10.
- **The 6,300 games:** none crashed, every end state checked out, and every game replayed from its inputs to the same game.
- **Reruns:** the whole run was played twice into two folders, and every file came out the same. The typecheck (`npm run typecheck`) was not run: this machine has no installed packages, and installing them is your call.

## Things I noticed along the way

These are not fixed. Report only.

- **"99 days from home."** Levies in Libya grumble that they are "99 days from home". That's a stand-in distance showing through. It appeared 20 times in 180 games.
- **A raid after the peace.** In the careful ruler's seed 63, peace is made in spring 396, and that same season Magon's fleet beats yours off Syracuse and burns the ship-sheds. It happened once in 78 games with a peace in a 180-game check, so it's rare, but it reads as a broken promise.
- **The army in Libya starves.** Half the armies that crossed died of hunger at the Quarries or just past it. That may be the bots, but a player could fall into it too.
- **Test 4 fixes changes nearly every game** (only 3% of pairs come out the same), but nothing it changes shows in beats or words. With it on, rulers are killed 4 points less often (13% against 16%), which is at the edge of chance.

## Ideas

Each is marked cheap or costly. My top five are starred.

1. ★ **Give the battles a reason to happen** (costly). Under Test 5 there's a land battle in about one game in three, so battle scenes, the ground and even battles almost never play. Find out why the navy halves them (the bots spend on ships and muster less), and consider a Carthaginian general who seeks battle once he has landed.
2. ★ **Let Pharacidas leave once, with a story** (cheap). His arrival and his departure are the commonest war beats in the game, with the same lines nearly every time. Make his leaving a moment with a reason, and don't let him come back in the same year.
3. ★ **Count disasters as beats** (cheap, in the script only). Syracuse taken, a seat lost for good, an exile with no return, Himilcon's bargain taken. Two of the three "dullest" games hold the biggest moments of any game here.
4. ★ **Bring Carthage back inside Test 5's 20 seasons** (cheap). The six-season truce pushes the second landing past the end of the decade. A shorter truce in this preset, or a council scene that names the year of the return, would turn the switch from a cost into a story.
5. ★ **Judge the scenes in play, not by count** (cheap). Bots take every scene's default, so the counter can't see what battle scenes, crisis scenes and debates add. Either play Test 5 yourself with these in mind, or give the bots a rule that picks a non-default answer now and then.
6. **Say "across the sea" instead of "99 days from home"** (cheap).
7. **Feed the army in Libya** (cheap). Have the bot march inland or plunder before its food runs out, and check that a player gets a clear warning.
8. **Let a debate leave a mark** (cheap). The man who wins or loses a debate could gain or lose standing, so the scene changes something even when you take the default.
9. **Fold the levies going home into one line** (cheap). "Catana's, Messana's and Leontini's levies go home unpaid" instead of three lines in one season.
10. **Make sure Carthage's fleet stands down when peace is made** (cheap).
11. **Give exile its own goals and events** (costly). Games with a flight into exile go quiet: a longest quiet stretch of 4.2 seasons against 2.7, and 541 words a season against 633.
12. **Cut the bookkeeping lines in the log** (costly, a screen change). "Silver +1 (now 3)" and "Silver −2 (now 1)" appear about 57 times each per game. They are most of what makes Test 5 read more than the Second island test, and they never make a beat.
13. **Put Carthage on stage in the Second island test too** (costly). That's round one's idea, still open there: wars in that preset end in a peace in 3% of games.

## Parked ideas and questions

I didn't touch `docs/later.md`, `docs/handoff.md`, `docs/decisions.md` or `docs/scope.md`, because other threads are editing them. These belong there:

- **Parked:** ideas 1 to 13 above.
- **Question:** Test 5 leaves out "Stalled plots break" and "Fewer, truer whispers", which the Second island test has had since PR 131. Was that on purpose?
- **Question:** "Friends across the sea" is the biggest story switch, but it's the same marriage vote and the same Spartan admiral in nearly every game. Is that the story you want from friends abroad, or should it vary?
- **Question:** Should the bots learn to answer scenes, so a count like this one can judge them? Or will you judge the scenes in your own playtest?
