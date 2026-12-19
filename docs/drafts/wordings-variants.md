# Fresh wordings for the lines players see most

Draft for Jacob, job 11 of the round 3 Duet jobs, 2026-12-19. Nothing here is wired into the game: the wordings are in [wordings-variants.json](wordings-variants.json), in data/wordings.json's shape, and the scripts that counted the lines are in [wordings-variants/](wordings-variants/).

Jacob's two tests were "too much text, glazed over" and "same actions over and over". This draft answers both: four new wordings each for the 60 lines a player sees most (so they stop reading the same sentence), one shorter rewrite each for the 20 hardest lines (so there is less to read), and a list of places where the game says the same thing twice in one season (so a builder can cut lines, not only reword them).

## How the lines were counted

I played the playtest bot's three players (the careful ruler, the patron, the iron hand), 200 games each, 30 seasons a game, on two presets: the Second island test (the recommended game, the one the November 27 story metrics measured) and Test 5: the deeper war (which adds the battle, sea and friends-across-the-sea lines). That is 1200 games. Every line the player can see was counted, with names, towns and numbers taken out so that "Leptines's opinion of you falls to -2" and "Nicoteles's opinion of you falls to -1" count as one line. The counts below are **per game**, Second island test first, then Test 5.

- Second island test: 1130.7 lines a game, 4875 different sentences across the run.
- Test 5: 505.9 lines a game, 2974 different sentences.
- The dice lines ("Watch a person: rolled 4 + 1 ...") are not covered: the season view hides them unless designer mode is on, and shows "It worked" or "It failed" instead.
- `npm run sim -- --preset test5 --seeds 100` (40 seasons, the simple bot) agrees: no crashes, no broken states, and its most repeated line averages 11.1 times a game, the worst being "Grain ships come in from abroad." 28 times in one game.

To rerun: `node docs/drafts/wordings-variants/count-repeats.ts --setup second --games 200 --out /tmp/second.json`, the same with `--setup test5`, then `node docs/drafts/wordings-variants/group-lines.ts /tmp/second.json /tmp/test5.json > docs/drafts/wordings-variants/counts.json` and `node docs/drafts/wordings-variants/build-md.ts`. Each step gives the same file twice in a row.

### What I left out of the 60, and why

The commonest lines of all are bookkeeping: "Silver +2 (now 14)." (134 a game in the Second island test, 60 in Test 5), "Grain +1 months (now 6)." (51 and 17), a town's grain (18 and 14), guard strength, your purse, land. A player scans these for the number, and four ways to say "silver +2" would make the number harder to find, so I left them as they are. The fix for them is fewer lines, not other words: one line per store per season ("Silver: 14, up 3 this season") instead of one line per payment. I counted opinion, power, anger and how firmly a seat is held among the 60, because their words carry meaning the number doesn't, but I mark them as **fixed**: I suggest picking one wording and keeping it, not rotating.

## Part 1: four new wordings for each of the 60 most repeated lines

Ranked by how often a player sees the line, averaged over the two presets. Lines that go up or down are split by direction, so some ranks have two rows. **(D)** marks a wording in a voice like Diodorus's. **Fixed** marks a line where I suggest one wording, not a rotation. Every new wording keeps the line's names and meaning; most are shorter.

| # | Line now | A game (Second / Test 5) | New wordings |
| ---: | --- | ---: | --- |
| 1 | {Faction} power +N (now N, {Band}). **Fixed** | 61.19 / 34.96 | {Faction} gain ground ({Band}).<br>{Faction} grow stronger ({Band}).<br>More weight for {faction} ({Band}).<br>{Faction} gather strength ({Band}). |
| 1 | {Faction} power -N (now N, {Band}). **Fixed** | 61.19 / 34.96 | {Faction} lose ground ({Band}).<br>{Faction} grow weaker ({Band}).<br>Less weight for {faction} ({Band}).<br>{Faction} lose strength ({Band}). |
| 2 | {Faction} sour to {Mood}. | 30.55 / 14.33 | {Faction} turn {Mood}.<br>{Faction} cool to {Mood}.<br>{Faction} slip to {Mood}.<br>Among {faction}, feeling falls to {Mood}. |
| 3 | {Name}'s opinion of you falls to N. **Fixed** | 29.48 / 11.86 | {Name} thinks less of you ({opinion}).<br>{Name} cools toward you ({opinion}).<br>{Name} likes you less now ({opinion}).<br>{Name}'s regard for you slips ({opinion}). |
| 4 | {Faction} warm to {Mood}. | 27.43 / 11.59 | {Faction} ease to {Mood}.<br>{Faction} soften to {Mood}.<br>{Faction} come round to {Mood}.<br>Among {faction}, feeling mends: {Mood}. |
| 5 | {Whose} hold on {seat}: {Dug}. **Fixed** | 23.67 / 12.85 | {Whose} hold on {seat} is {dug}.<br>{Whose} grip on {seat} is {dug}.<br>{Whose} men in {seat} are {dug}.<br>{Seat}: {whose} hold is {dug} now. |
| 6 | {Name}'s opinion of you rises to N. **Fixed** | 21.96 / 9.01 | {Name} thinks better of you ({opinion}).<br>{Name} warms to you ({opinion}).<br>{Name} likes you better now ({opinion}).<br>{Name}'s regard for you grows ({opinion}). |
| 7 | {Name} holds a grudge: {reason}. | 15.69 / 6.7 | {Name} will not forget it: {reason}.<br>{Name} bears you a grudge: {reason}.<br>{Name} remembers: {reason}.<br>{Name} takes it ill that {reason}. (D) |
| 8 | {Name}'s petition goes unanswered. | 13.62 / 7.12 | {Name} hears nothing back.<br>No answer comes for {name}.<br>{Name}'s request lies unanswered.<br>You give {name} no answer. |
| 9 | {Faction} complete a step of {Agenda}: {Step}. | 10.49 / 9.69 | {Faction} take a step toward {agenda}: {step}.<br>{Faction} press on with {agenda}: {step}.<br>{Faction} move closer to {agenda} ({step}).<br>Another step for {faction} toward {agenda}: {step}. |
| 10 | Stories about you spread among {faction}. | 12.56 / 6.86 | Talk against you spreads among {faction}.<br>{Faction} hear stories about you.<br>Someone is telling tales about you to {faction}.<br>Slanders against you go round among {faction}. (D) |
| 11 | The assembly votes on {seat}: {tally}. {Winner} keeps it. | 11.26 / 2.01 | The vote on {seat} goes to {winner} ({tally}).<br>{Seat} stays with {winner} after the vote ({tally}).<br>The assembly leaves {seat} with {winner} ({tally}).<br>The assembly confirms {winner} in {seat} ({tally}). (D) |
| 11 | The assembly votes on {seat}: {tally}. {Winner} wins it. | 3.54 / 0.75 | The vote on {seat} goes to {winner} ({tally}).<br>{Seat} passes to {winner} by vote ({tally}).<br>The assembly gives {seat} to {winner} ({tally}).<br>The people vote {seat} to {winner} ({tally}). (D) |
| 12 | Carthage's anger rises to N of N. **Fixed** | 9.62 / 3.27 | Carthage grows angrier ({anger}).<br>Anger at you rises in Carthage ({anger}).<br>Carthage's grudge against you deepens ({anger}).<br>In Carthage, anger against you grows ({anger}). (D) |
| 12 | Carthage's anger falls to N of N. **Fixed** | 2.84 / 0.66 | Carthage's anger cools ({anger}).<br>Carthage is less angry with you ({anger}).<br>Anger at you eases in Carthage ({anger}).<br>In Carthage, tempers cool ({anger}). (D) |
| 13 | In Carthage, {bloc} warm to {Mood}. | 6.43 / 1.96 | In Carthage, {bloc} ease to {Mood}.<br>In Carthage, {bloc} come round to {Mood}.<br>{Bloc}, in Carthage, soften to {Mood}.<br>Across the sea, {bloc} warm to {Mood}. (D) |
| 13 | In Carthage, {bloc} sour to {Mood}. | 5.55 / 2.17 | In Carthage, {bloc} turn {Mood}.<br>In Carthage, {bloc} cool to {Mood}.<br>{Bloc}, in Carthage, slip to {Mood}.<br>Across the sea, {bloc} sour to {Mood}. (D) |
| 14 | {Name} gathers a following. | 10.19 / 3.42 | {Name} wins men to {his} side.<br>Men begin to gather around {name}.<br>{Name} builds a following.<br>Men flock to {name}. (D) |
| 15 | {Faction} become Dominant (power N). | 3.56 / 2.43 | {Faction} are Dominant now.<br>{Faction} rise to Dominant.<br>{Faction} grow Dominant.<br>{Faction} now carry great weight in the city (Dominant). |
| 15 | {Faction} are a force again (power N). | 4.02 / 2.03 | {Faction} recover their strength.<br>{Faction} count again in the city.<br>{Faction} have weight again.<br>{Faction} are Active again. |
| 15 | {Faction} fall to the margins (power N). | 0.68 / 0.3 | {Faction} lose their weight in the city.<br>{Faction} no longer count for much.<br>{Faction} are pushed to the edge.<br>{Faction} are Marginal now. |
| 16 | {Name} died, aged {age}. | 8.79 / 3.96 | {Name} dies at {age}.<br>Death takes {name}, at {age}.<br>{Name} is buried, aged {age}.<br>The families mourn {name}, dead at {age}. (D) |
| 17 | {Name} petitions you for {seat}. | 8.8 / 2.76 | {Name} asks you for {seat}.<br>{Name} comes asking for {seat}.<br>{Name} wants {seat}, and asks for it.<br>{Name} begs {seat} of you. (D) |
| 18 | Carthage's ships trade along the coasts. (+{silver} silver to Carthage's treasury.) | 7.42 / 2.7 | Carthage's ships ply the coasts and bring home {silver} silver.<br>Carthage's merchants work the coasts: {silver} silver for its treasury.<br>Trade fills Carthage's treasury: {silver} silver this season.<br>Punic ships carry trade along the coasts, and {silver} silver goes home to Carthage. |
| 19 | {Name} speaks for you among {faction}. | 7.23 / 2.71 | {Name} puts in a good word for you with {faction}.<br>{Name} argues your case among {faction}.<br>{Name} speaks up for you to {faction}.<br>{Name} pleads your cause before {faction}. (D) |
| 20 | You hold {seat}. | 7.05 / 2.56 | {Seat} is yours.<br>{Seat} is in your hands now.<br>You take {seat}.<br>{Seat} answers to you. |
| 21 | Whispers: Money is moving to men who have no reason to love you. / Whispers: Someone is paying the debts of men who hate you. | 5 / 3.95 | Men who owe you nothing have money to spend.<br>Your enemies' creditors have stopped knocking.<br>Silver is changing hands among men who wish you ill.<br>Gold, they say, is passing in secret among your enemies. |
| 22 | You put {law} to the assembly. For: {for}. Against: {against}. | 5.17 / 3.78 | You bring {law} before the assembly. For: {for}. Against: {against}.<br>{Law} goes to the assembly. With you: {for}. Against: {against}.<br>You ask the assembly for {law}: {for} for it, {against} against.<br>You lay {law} before the people; {for} support it, {against} speak against it. (D) |
| 23 | {Army} loses {men} (now {left}). **Fixed** | 7.36 / 1.45 | {Army} is down {men}, to {left}.<br>{Army} loses {men}; {left} remain.<br>{Army} is weaker by {men} ({left} left).<br>{Army} loses {men}, and {left} are left. (D) |
| 24 | {Name} holds {seat}. | 6.83 / 1.85 | {Seat} goes to {name}.<br>{Name} has {seat} now.<br>{Seat} is in {name}'s hands.<br>{Name} takes {seat}. |
| 25 | Your watchers follow {name}. | 6.87 / 1.54 | Your men shadow {name}.<br>You have {name} followed.<br>Eyes are on {name} now.<br>You set spies upon {name}. (D) |
| 26 | {Name} leaves without a word. {He} will be back for {seat}. | 6.34 / 2.03 | {Name} leaves in silence. {He} will be back for {seat}.<br>{Name} goes without a word; {seat} is not forgotten.<br>{Name} says nothing, and goes. {He} still wants {seat}.<br>{Name} departs in silence, resolved to return for {seat}. (D) |
| 27 | {Faction} can think no worse of you. Rebellious, they put their weight behind any plot against you. | 5.76 / 2.52 | {Faction} could not hate you more. They will back any plot against you.<br>{Faction} are as angry as they can be, and will back any plot against you.<br>{Faction} are lost to you: they will help anyone who plots against you.<br>{Faction} are wholly estranged, ready to join any plot against you. (D) |
| 28 | {Name} is held under guard. | 6.03 / 2.21 | {Name} is under guard.<br>{Name} is a prisoner now.<br>{Name} sits in your prison.<br>{Name} is in chains. |
| 29 | Carthage's yards build warships and transports. (Carthage's fleet is now {ships}.) | 4.07 / 3.82 | Carthage builds more ships: {ships} in its fleet now.<br>The shipwrights of Carthage are busy. Its fleet is {ships} now.<br>New hulls go into the water at Carthage: its fleet stands at {ships}.<br>At Carthage they build warships and transports; the fleet now numbers {ships}. (D) |
| 30 | The tribute of {count} Sicilian towns reaches Carthage. | 5.9 / 1.97 | Tribute from {count} towns of Sicily goes to Carthage.<br>Carthage collects its tribute from {count} Sicilian towns.<br>{Count} towns of Sicily pay Carthage its tribute.<br>Carthage's tribute comes in from {count} Sicilian towns. |
| 31 | Your guards take {name}. | 5.55 / 2.17 | Your guards seize {name}.<br>{Name} is arrested.<br>Your men lay hands on {name}.<br>You have {name} arrested. (D) |
| 32 | The assembly passes {law}. | 4.48 / 3.12 | {Law} passes.<br>{Law} becomes law.<br>The assembly votes for {law}.<br>The people approve {law}. (D) |
| 33 | Carthage sends men with silver to hire soldiers abroad. ({men} hired.) | 5.14 / 2.08 | Carthage hires soldiers abroad: {men}.<br>Carthage's recruiters come back with {men}.<br>Carthaginian silver buys {men} overseas.<br>Carthage sends recruiters with silver and hires {men}. (D) |
| 34 | Grain ships come in from abroad. | 5.12 / 1.87 | Grain arrives by sea.<br>Ships bring in grain from overseas.<br>Foreign grain fills the harbour.<br>The grain you bought abroad comes in. |
| 35 | Carthage sends men to hold {town}. | 4.22 / 2.35 | Carthage puts a garrison in {town}.<br>Punic soldiers arrive to hold {town}.<br>Carthage tightens its hold on {town}.<br>The Carthaginians place a garrison in {town}. (D) |
| 36 | {Name} demands citizenship for the guard. | 2.67 / 3.88 | {Name} wants the guard made citizens.<br>{Name} presses the guard's claim to citizenship.<br>{Name} insists: citizenship for the guard.<br>{Name} demands a citizen's rights for the guard. |
| 37 | Carthage's council turns to a new goal: {Goal}. {GoalText} | 3.82 / 2.62 | Carthage changes course: {goal}. {GoalText}<br>A new aim in Carthage's council: {goal}. {GoalText}<br>Carthage's council settles on {goal}. {GoalText}<br>The Carthaginians resolve on {goal}. {GoalText} (D) |
| 38 | {Name} will not ask you for {seat} again. | 5.02 / 1.31 | {Name} is done asking for {seat}.<br>{Name} stops asking for {seat}. Now {he} will act.<br>No more asking: {name} will take {seat} another way.<br>{Name} resolves to seek {seat} no longer by asking. (D) |
| 39 | {Asker} asks a loan from the treasury, at no interest, between friends. | 4.8 / 1.2 | {Asker} wants a loan from the treasury, with no interest.<br>{Asker} asks to borrow from the treasury, free, as a friend.<br>{Asker} asks for treasury silver on a friend's terms: no interest.<br>{Asker} begs a loan from the public chest, as one friend of another. (D) |
| 40 | {Name} would be your rival, and waits in the wings. | 4.46 / 1.4 | {Name} is a rival in waiting.<br>{Name} wants to be your rival, and bides {his} time.<br>{Name} would oppose you, given room.<br>{Name} waits for a place among your rivals. |
| 41 | {Army} marches from {from} to {to} ({days} days). | 4.62 / 1.18 | {Army} moves from {from} to {to}.<br>{Army} reaches {to} from {from}.<br>{Army} marches {days} days, {from} to {to}.<br>{Army} is on the road from {from} to {to}. |
| 42 | {Name} becomes your rival ({Scar}). | 3.85 / 1.9 | {Name} turns against you ({Scar}).<br>{Name} is your enemy now ({Scar}).<br>{Name} sets out to bring you down ({Scar}).<br>{Name} is now your open enemy ({Scar}). (D) |
| 43 | {Faction} hold back from {Agenda} while they are {Mood}. | 2.92 / 2.75 | {Faction} let {agenda} rest while they are {Mood}.<br>{Faction} put {agenda} aside while they are {Mood}.<br>{Faction} do not push {agenda} while they are {Mood}.<br>{Faction} are {Mood}, and leave {agenda} alone for now. |
| 44 | {Town} warms to you (lean +N). **Fixed** | 2.67 / 1.17 | {Town} warms to you.<br>{Town} leans your way a little more.<br>{Town} thinks better of you.<br>Feeling in {town} turns your way. |
| 44 | {Town} cools toward you (lean -N). **Fixed** | 1.33 / 0.5 | {Town} cools toward you.<br>{Town} leans away from you.<br>{Town} thinks worse of you.<br>Feeling in {town} turns against you. |
| 45 | {Name} is dead. | 3.87 / 1.76 | {Name} dies.<br>{Name} is no more.<br>{Name} lies dead.<br>Thus {name} dies. (D) |
| 46 | {Name} {did something}. His following grows. (the second sentence) | 3.6 / 2 | More men gather to {him}.<br>{His} name carries further.<br>{He} wins friends by it.<br>By this {his} influence grows. (D) |
| 47 | {Name} is out of a plot. | 4.18 / 1.41 | {Name} leaves the plot.<br>{Name} drops out of a plot.<br>{Name} is no longer in the plot.<br>The plotters lose {name}. |
| 48 | {Leader} comes before you for {faction}. They are done with complaining: they want silver for their own, now, or they will look for another master. | 3.47 / 1.99 | {Leader} speaks for {faction}: silver for their own, now, or they find another master.<br>{Leader} comes for {faction}. No more complaints: they want silver now, or a new master.<br>{Leader} brings the last word of {faction}: pay them now, or lose them.<br>{Leader}, for {faction}, declares that unless they have silver at once they will seek another master. (D) |
| 49 | A story goes round that sets {name} and {other} against each other. | 4.69 / 0.72 | Your story sets {name} and {other} at odds.<br>A rumor turns {name} and {other} against each other.<br>{Name} and {other} fall out over a story you planted.<br>By a slander you set {name} and {other} at variance. (D) |
| 50 | {Name} is in no plot. No grudges. | 4.46 / 0.89 | {Name} is clean: no plot, no grudge.<br>Nothing against {name}: no plot, no grudge.<br>{Name} plots nothing and bears you no grudge.<br>Your watchers find {name} innocent of any plot, and without a grudge. (D) |
| 51 | {Name}'s standing suffers. | 4.59 / 0.72 | {Name} loses face.<br>{Name} is less thought of now.<br>The story costs {name} standing.<br>{Name}'s good name is hurt. |
| 52 | You have {name} put to death. | 3.38 / 1.63 | {Name} is executed on your order.<br>At your word, {name} dies.<br>Your executioner takes {name}.<br>You put {name} to death. (D) |
| 53 | You pardon {name}. | 3.78 / 1.21 | You forgive {name}.<br>{Name} has your pardon.<br>You grant {name} a pardon.<br>You show {name} mercy. (D) |
| 54 | {Name} rises to rank N, {Title}. | 2.81 / 1.22 | {Name} rises to {Title}.<br>{Name} climbs to {Title}.<br>{Name} is a {Title} now.<br>{Name} grows into a {Title}. |
| 54 | {Name} falls to rank N, {Title}. | 0.18 / 0.07 | {Name} falls back to {Title}.<br>{Name} sinks to {Title}.<br>{Name} is only a {Title} now.<br>{Name} drops to {Title}. |
| 55 | Your watchers learn nothing about {name}. | 3.3 / 0.83 | Your watchers find nothing on {name}.<br>{Name} gives your watchers nothing.<br>Nothing turns up about {name}.<br>{Name}'s secrets stay hidden from your men. |
| 56 | {Name} becomes a political rival ({type}). {He} wants your place, not your life. | 2.41 / 1.62 | {Name} means to take your place ({type}), though not your life.<br>{Name} becomes a rival in politics ({type}): your place, not your blood.<br>{Name} stands against you in the city ({type}). It is your seat {he} wants, not your death.<br>{Name} contends with you for the first place in the city ({type}), seeking your office, not your life. (D) |
| 57 | {Who}'s war weariness rises to N of N. **Fixed** | 0 / 3.7 | {Who} tires of the war ({weariness}).<br>{Who} grows sick of the fighting ({weariness}).<br>War weariness spreads in {who} ({weariness}).<br>{Who} longs for an end to the war ({weariness}). (D) |
| 57 | {Who}'s war weariness falls to N of N. **Fixed** | 0 / 0 | {Who} finds new heart for the war ({weariness}).<br>{Who} is less weary of the war ({weariness}).<br>{Who}'s war weariness eases ({weariness}).<br>{Who} takes heart again ({weariness}). (D) |
| 58 | {Name} carries a new scar: {Scar}. | 2.69 / 0.95 | {Name} is marked: {Scar}.<br>{Name} bears a new scar: {Scar}.<br>{Name} will remember this: {Scar}.<br>A new wound for {name}: {Scar}. |
| 59 | {Name} is outside the walls. | 2.75 / 0.82 | {Name} is beyond the walls.<br>{Name} has left the city.<br>{Name} is out of the city.<br>{Name} lives outside the walls now. |
| 60 | Carthage calls up its Libyan subjects. ({men}.) | 2.47 / 1.07 | Carthage levies {men} from its Libyan subjects.<br>Libyan levies march for Carthage: {men}.<br>Carthage drafts its Libyans: {men}.<br>Carthage enrolls {men} from Libya. (D) |
| + | {Name} sails as your envoy to {power}. {He} will be away a season. | 0 / 1.46 | {Name} sails for {power} as your envoy, gone a season.<br>You send {name} to {power}. {He} will be back next season.<br>{Name} takes ship for {power} on your business; expect {him} back in a season.<br>You send {name} across the sea to {power}; {he} will be a season away. |

The last row is extra: the envoy line from Friends across the sea. It shows about once a game, but in 510 of the 600 Test 5 games, which is the "same thing every game" problem PR #140 found (with the Locri marriage vote and Pharacidas the Spartan admiral, which are scripted and sourced, so I did not reword them).

## Part 2: one shorter rewrite for each of the 20 hardest lines

Picked for length, numbers and clauses inside clauses, among lines a player actually sees (dice lines hidden). The count is per game, Second island test / Test 5.

| # | Line now | A game | Shorter |
| ---: | --- | ---: | --- |
| 1 | {Name} is in no plot. Grudges: {every grudge, repeats and all, up to a dozen}. | 2.22 / 0.19 | {Name} is in no plot, but holds grudges: {grudges}. |
| 2 | {Victim} has had enough of what you do to {him}. {He} goes to {ally} and asks {him} to hear {his} case before the assembly. Now two men are working together, because of you. | 2.22 / 0.53 | {Victim} has had enough, and takes {his} case to {ally}. You have made them allies. |
| 3 | {Leader} comes before you for {faction}. They are done with complaining: they want silver for their own, now, or they will look for another master. | 3.47 / 1.99 | {Leader}, for {faction}: silver now, or they find another master. |
| 4 | {Riser} no longer hides it: {he} wants your place, and a faction stands behind {him}. Each year from now on {he} will make a move of {his} own. | 1.53 / 0.9 | {Riser} now wants your place openly. A faction backs {him}, and {he} will act each year. |
| 5 | {Name} holds {seat} now, and it no longer answers to you. What he does with it from now on, he does for his own. | 2.58 / 0.42 | {Name} holds {seat} now, and uses it for {himself}, not for you. |
| 6 | You put {law} to the assembly. For: {for}. Against: {against}. | 5.17 / 3.78 | You propose {law}. For: {for}. Against: {against}. |
| 7 | The assembly votes on {seat}: {Name} N, You N. {Name} keeps it. | 14.8 / 2.76 | The assembly gives {seat} to {winner}. |
| 8 | {Faction} can think no worse of you. Rebellious, they put their weight behind any plot against you. | 5.76 / 2.52 | {Faction} are Rebellious: they will back any plot against you. |
| 9 | {Speaker} asks the assembly to audit the city's accounts: where the silver went, and who had it. Everyone knows whose accounts {he} means. | 1.32 / 0.5 | {Speaker} asks the assembly to audit the city's accounts. Everyone knows whose {he} means. |
| 10 | {Army} marches from {from} to {to} (N days, on the way to {dest}). | 0.43 / 0.55 | {Army} reaches {to}, marching for {dest}. |
| 11 | {Army} loses about N men (now about N men). | 7.36 / 1.45 | {Army} loses {men}, leaving {left}. |
| 12 | {Faction} power +N (now N, {Band}). | 61.19 / 34.96 | {Faction} gain power ({Band}). |
| 13 | Carthage's anger rises to N of N. | 9.62 / 3.27 | Carthage grows angrier ({anger}). |
| 14 | {Name} lets go of a grudge ({reason}, N/N). | 4.1 / 1.28 | {Name} forgives you one wrong: {reason}. |
| 15 | In Carthage, the blocs close ranks: the tyrant now holds N towns of Sicily. Each bloc will go to war a point sooner, and hire more men when it does. | 0 / 0.44 | Carthage closes ranks: you hold too many towns of Sicily, and every bloc now leans toward war. |
| 16 | The rich families' purses are thinner: {what} brings in N silver, not N. | 1.63 / 0.79 | The rich families have less to give: {what} brings in only {got} silver. |
| 17 | Carthage readies its fleet: about N men under {Name} will land in Sicily next season. | 0 / 0.86 | Next season {Name} lands in Sicily with {men}. |
| 18 | {Faction} complete a step of {Agenda}: {Step}. | 10.49 / 9.69 | {Faction} take a step toward {agenda}. |
| 19 | Named: {Leader} is done waiting. {His} plot has not grown in N seasons, and {he} means to strike at the end of next season with what {he} has. The names now spoken: {names}. | 1.04 / 0 | Named: {Leader} will strike at the end of next season with what {he} has: {names}. |
| 20 | {Whose} hold on {seat}: {Dug}. | 23.67 / 12.85 | {Whose} hold on {seat} is {dug}. |

Notes on part 2:

- **Grudges in the watch report:** the longest line in the game, up to 640 letters, because it lists every grudge, and the same grudge often twice ("you exposed his secret; ... you exposed his secret"). The rewrite needs a small code change as well as words: each grudge once, the three worst, then "and more".
- **Lets go of a grudge:** the "2/3" at the end is a count leaking out of the code. The rewrite drops it.
- **The assembly vote:** the tally ("Leptines 3, You 2") could move to the seat's card, where a player who wants the numbers can find them.
- **Power, anger, war weariness, a town's lean, how firmly a seat is held:** the rewrites use a word in place of the number. That needs the words chosen once (for anger, say: calm, sore, angry, furious, at war). Until then, the number can stay inside the brackets.

## Part 3: lines that say the same thing twice in one season

Counted per game, as seasons where both lines were said **about the same person** (or the same faction or town). Second island test / Test 5. The names in the examples show the pattern; any man can stand in them.

- **An arrest, told twice:** "Your guards take Leptines." then "Leptines is held under guard." 5.6 / 2.2 a game. Then often "Leptines is out of a plot." in the same season (3.9 / 1.3).
- **A death, told twice:** "You have Leptines put to death." then "Leptines is dead." 3.4 / 1.6 a game. When the arrest and the execution fall in one season, one man gets four lines: taken, held, put to death, dead (2.2 / 1.0).
- **A refusal, told up to five times:** "Hipparinus petitions you for the generalship.", "Hipparinus's petition goes unanswered.", "Hipparinus's opinion of you falls to -1.", "Hipparinus leaves without a word. He will be back for the generalship." The unanswered petition and the fall in opinion come together 10.2 / 3.1 times a game. A second refusal adds "holds a grudge: you refused him the generalship twice, the second time in public", "will not ask you for the generalship again", "becomes your rival (Humiliated)" and "carries a new scar: Humiliated" (each pair 0.6 to 1.5 a game).
- **The guard's demand, told up to three times:** "Aristotle the Spartan demands citizenship for the guard.", "Aristotle the Spartan's petition goes unanswered." (2.1 / 3.8 a game) and the guard's agenda step "The guard complete a step of Citizens of Syracuse: Demand." in the same season (2.4 a game in Test 5).
- **One rumour, two lines:** "A story goes round that sets Nicoteles and Theodorus against each other." then "Nicoteles's standing suffers." 4.6 / 0.7 a game.
- **One watch, two lines:** "Your watchers follow Damon the smith." then "Damon the smith is in no plot. No grudges." 2.2 / 0.7 a game.
- **One seat, three lines:** "The assembly votes on the generalship: You 2, Leptines 3. Leptines wins it.", "Leptines holds the generalship." and "Leptines holds the generalship now, and it no longer answers to you. ..." about 0.8 to 1.0 a game for each seat.
- **An escape, told twice:** "Theodorus slips through your guards and flees the city." then "Theodorus is outside the walls." 1.6 / 0.6 a game, often with "carries a new scar: Hunted" too (1.0 / 0.4).
- **A pardon, told two or three times:** "You pardon Andron.", "Andron is no longer your rival." (1.0 / 0.7) and "Andron lets go of a grudge ..." (0.4 in Test 5).
- **A law, before and after:** "You put a levy on the rich families to the assembly. For: ... Against: ..." then "The assembly passes a levy on the rich families." in the same season, 2.5 / 1.2 a game.
- **Rebellious, said twice in one line:** "The rich families can think no worse of you. Rebellious, they put their weight behind any plot against you." 4.1 a game. It fires when something sours a faction that is already Rebellious, which the sim counts as a cost that changed nothing (35.8 a game in Test 5 with the simple bot, over its limit of 10).
- **Carthage's levy and its cost:** "Carthage calls up its Libyan subjects." and "In Carthage, the Libyan subjects sour to Angry." come together every time (2.5 / 1.1 a game).
- **A favour and its result:** "Philistus speaks for you among the rich families." then "The rich families warm to Uneasy." 2.3 a game in the Second island test.
- **Opinion up and down in one season:** "Leptines's opinion of you falls to -1." and "Leptines's opinion of you rises to 0." for the same man in one season, 4.2 / 1.4 a game. One line with the net change would do.
- **A hold up and down in one season:** "Leptines's hold on the fleet: Dug in." and "Leptines's hold on the fleet: Settled." in one season, 1.0 a game in Test 5. Only where it ends matters.
- **A feud, three lines:** "You have Hipparinus put to death.", "Theste holds a grudge: you executed her kin Hipparinus." and "Theste swears that Hipparinus's death will not be forgotten. The feud passes to her." 0.45 a game in Test 5.

One more, on a larger scale: each season's chronicle retells that season's lines, and about three in four of its sentences repeat a line already shown that season, word for word (about 520 of 710 chronicle sentences a game in the Second island test, 240 of 310 in Test 5, where the story chronicle is on). That is by design, since the chronicle is its own page, but a player who reads both reads most things twice.

## Wiring notes for whoever builds this

- **A whole-line picker.** data/wordings.json adds one sentence after a fixed first sentence (src/core/vary.ts, flavored). These drafts replace the whole line, so they need a sibling function that picks a wording by the same hash (seed, season, key: no dice, replays stay exact) and keeps the plain line as the log entry's stock.
- **Readers that look at the words.** These read a line's text and would miss a reworded line unless they read its stock: src/core/chronicle.ts (NOISE, TURN, SKIP, the family-death pattern, "He wants your place, not your life"), data/story-shapes.json, data/carthage-chronicle.json (Carthage's trade, yards, hiring, Libyans, goals, army losses), ui/components/changed.ts ("You hold ", " holds the generalship.", " is dead."), ui/views/story.ts (up or down by "rises", "warm", "falls", "sour"), src/core/board.ts (the hold line), src/core/fork.ts (the status lines), the story-metrics scripts, and tests/council-fixes.test.ts, which checks that a line starts with its stock.
- **New slots.** {opinion}, {anger}, {weariness} (a word for the level), {dug} in small letters, {Band}, {Whose}, and pronoun slots where the code writes "His" whatever the person ("His following grows." for a woman, the same fault as the Theste line in the November 27 report).
- **"Sour to Content".** When a Loyal faction drops to Content the line says it "sours", which reads as worse than it is. The new wordings ("cool to", "turn") avoid it.
- **The existing add-on sentences.** Several lines here already have an added sentence in data/wordings.json (petitions, followings, rumours, coin, laws, Carthage's trade). Running both makes the line longer; I suggest dropping the add-on wherever a line gets a whole-line wording.
- **The army march line** keeps its number of days in one wording of four; the other three drop it to stay short. Keep only the one with days if Jacob wants the number in every march line. Every other key keeps the same slots in all its wordings.
- **War weariness falling** never happened in these runs (30 seasons); its wordings are there for completeness.

## What I would do first

- **Cut before rewording.** The pairs in part 3 come to roughly 30 lines a game in the Second island test and 14 in Test 5 that tell the player nothing new. Merging them (one line for an arrest, one for a death, one for a refusal) does more for "glazed over" than any wording.
- **Then the short forms** from part 2 for the lines players scan: power, opinion, anger, holds. One fixed wording each, not a rotation.
- **Then rotate the event lines** in part 1, starting with the top dozen: factions souring and warming, grudges, unanswered petitions, rumours, agenda steps.
- **Some repeats are the game, not the words.** The guard's citizenship demand comes up 3.9 times a game in Test 5, in every game, and "can think no worse of you" fires because actions keep souring a faction that is already Rebellious. New words would only hide those; they need a look at the rules. That is a design call for Jacob, so it is parked here and not in docs/later.md, which other threads are editing.
