# The Long Chain: the empire act (one page)

*Third act of the new Sword of Damocles. You beat the siege and chose to rule on. Thread 74, for thread 66 to agree. All new files under `reign/empire/`.*

**In one line:** you can't hold an empire yourself, so you send your men out to hold it, and every mile you send a man takes a link off his chain. At the end you die, and find out what held.

**The question it asks.** The elder Dionysius said his rule was bound with adamant: fear, force, ships, guards. Dion said goodwill was the only chain that lasts (Plutarch, *Dion* 10). In this act your death settles it. Fear dies with you. So do debts. Oaths, marriages and real loyalty don't.

## How it plays (a second sitting, 40 to 50 minutes, same save)
- **A turn is two years**, 396 to 367 BC. You're 34 at the start. The clock in act one was Carthage; here it is your own life.
- **The map is wide:** Sicily, south Italy, the Adriatic, Greece, Carthage. Your men's heads stand in the towns they hold, each on a real chain back to Syracuse.
- **Each turn:** the letters come in → one scene at court → send each man (a town, a war, a chance abroad, or a seat at home) → two orders (the same bind, pull and break) → two years pass.

## Four rules that carry it
1. **Distance.** Sicily takes 1 off a man's chain, the near Italian coast 2, beyond that 3. A man under your eye is near your throat; a man far away is hardly held. There's no safe place for a great man.
2. **You can't see a heart from here. You only have his letters, and his silver.** Loyal men complain. Men who are leaving write beautifully. Silver comes short for three reasons: bad luck, greed, or treason. Your spymaster can send ears to a town or two to find out which.
3. **Drift is shown before it lands.** Short silver, then he won't come home when called, then he crowns himself. Calling him home is the test, and if he fails it you've started the war.
4. **Three ways to keep a town, and only one needs a man.** *Garrison it* (pays best, needs a governor). *Empty it into Syracuse* (pays once, and Greece never forgets). *Let it go free* (pays little, stays while your name is good). An empire of fear runs out of men. An empire of goodwill runs out of money.

## How a reign ends well
- **"If the hair broke tonight":** press it any time and the map shows which towns would still be yours. That is the score, always visible.
- **The deathbed.** Name an heir: your son (as able as you let him become, and an able son is dangerous), one of your men, or nobody: give the city back. Then the chains go, one at a time, year by year.
- **Getting up from under the sword.** Damocles was allowed to leave. Cicero says Dionysius couldn't: he had done too much to be safe among free men. You can, if your dread is low, the people like you, and nobody has blood to collect. Hard, and the best story.
- **Ending badly:** the knife at home, or Carthage at the gate with nothing left in between.

## Where it comes from
| Piece | From |
|---|---|
| Governors who grow into rivals; good men too big to use | Imperator: Rome (power base, disloyal under 33 refuse orders); Republic of Rome |
| Far lands held more loosely; the chain | Old World (families), CK3 (hooks); Philistus in the Adriatic, Leptines and his private peace (Diodorus 14.102.3; Plutarch, *Dion* 11) |
| Letters whose tone gives a man away | Xenophon, *Hiero* 1.15 (praise under a tyrant is suspect); Papers, Please |
| Informers in every town | Plutarch, *Dion* 28; Aristotle, *Politics* 1313b |
| Three fates of a town | Tauromenium settled (14.96.4), Caulonia emptied (14.106.3), the ten thousand freed at the Eleporus, "the finest act of his life" (14.105.4) |
| The Italian league: hit one, meet all | Diodorus 14.91.1, 14.101.1 |
| Olympia: glory you can be laughed at for | Diodorus 14.109; Lysias 33; Xenophon, *Hiero* 11.6 |
| The oracle: "you will die when you beat your betters" | Diodorus 15.74.3 to 15.74.4 |
| The son kept making toy wagons | Plutarch, *Dion* 9 |
| Your legacy is judged after you're gone | John Company, Oath (the next game inherits this one) |

## Where it plugs in
Entry: the existing "rule on" button on a won siege, as "Build the empire" next to "Wait for the next general". It takes the same `State`, keeps the men, bonds, scars and grudges, and stores its own things in `s.flags.empire`. It uses only exported functions from `reign/core/engine.ts`. The page part is one function, `mountEmpire(...)`. Until it's wired in, it has its own test page.
