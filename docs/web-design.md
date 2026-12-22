# The web: how the reign's systems hold each other (draft, thread 76)

*Status (2026-12-22): rule 1 is built, in a smaller and sharper form, as the men with plans: see `docs/reign-rivals.md`. The rest stays parked. Draft notes, nothing built, not yet agreed with thread 66. Read against thread 66's branch at c41f660 (2026-12-21); check the engine again before building. Rows marked "to check" haven't been opened in a saved text.*

**In one line:** today every chain runs from you to a man. In the web, the men hold each other too, and somebody holds you.

## What touches nothing today
- **The men and each other.** Only friend or enemy pairs. Nobody lends, marries, bargains or recruits. A man joins a plot on his own `hold` number, never because of who asked him.
- **Silver.** It buys works and favours. It never belongs to anyone, so nobody can be rich, broke, bribed or skimming (the greedy trait's -1 simply vanishes).
- **What the spies find.** Clues and one man's heart. Nothing to keep, spend or trade.
- **Carthage.** One number and a date. Nobody over there wants anything.
- **Your own nature.** Twelve one-line bonuses from the rise. What you do later never changes you.

## Five rules
1. **The men hold each other.** The same links (debt, marriage) run between them. Each season up to two men make one move that fits what they want: lend, wed, dig up a secret, ask for a client's seat, take Carthage's silver. A plot recruits along these links. A debtor votes gladly against the man he owes. You often see one end only: "somebody paid Damon's debts." Break a patron at law and you can take his ledger: whoever owed him now owes you.
2. **A secret is a thing.** Hold it (a link on him), burn it in front of him (he's grateful), give it to his enemy, read it on the steps (evidence at a trial), or send it to Carthage. You can forge one, but whoever forged it now has a secret about you. You start with one against you: the attack that won you your bodyguard was staged, and one man at the table knows.
3. **Silver has names.** Each man has a purse. A skimming treasurer fills his own, and purses pay for loans and for plots. You can borrow from a man, and then he holds you.
4. **Carthage has a table too.** Himilcon and two rivals, one visible move a season. One of your men may be in their pay. A letter or a secret sent across the water can set them on each other.
5. **What you do becomes what you are.** Each winter you take one saying, offered from what you did that year (law, blood, craft, mercy, gold). It changes a rule and has a price, and each man likes or dislikes you for it.

Later, only if these five work: one great work, with a question of whose name goes on it. Thread 74 has four great works after the siege, so agree these with it.

## How they connect
```mermaid
flowchart LR
  silver[Purses] -->|loans| ties[Links between men]
  silver -->|pays for| plot[The plot]
  ties -->|who joins| plot
  ties -->|who votes| trial[Trials]
  trial -->|the ledger, seized| ties
  secrets[Secrets] -->|proof| trial
  secrets -->|a new link| chain[Your chain on him]
  secrets -->|letters| carthage[Carthage's table]
  carthage -->|bribes| silver
  carthage -->|treason| secrets
  deeds[What you are] -->|changes the rules of| chain
  secrets -->|forging| deeds
  trial --> deeds
  chain --> plot
```

## Where each idea comes from
| Idea | From | Checked? |
|---|---|---|
| Hooks and secrets you hold and spend | Crusader Kings 3 | from general knowledge |
| Rivals' favours and votes for sale | Republic of Rome, John Company | from general knowledge |
| A leading Carthaginian betrays his rival general in a letter to Dionysius | Justin 20.5.11 to 20.5.14 (Hanno and Suniatus; a later war) | opened, in the phoenician-punic-world saved texts |
| Informers mixing with the citizens | Plutarch, Dion 28 (the "tale-bearers", under his son) | opened |
| Hipparinus, fellow general, whose daughter he married | Plutarch, Dion 3 | opened |
| Hipparinus backed the tyranny after wasting his fortune | Aristotle, Politics 1306a | to check |
| The staged attack that won him a bodyguard | Diodorus 13.95 | to check |
| Tricks for raising silver | pseudo-Aristotle, Oeconomica 2.2 | to check; text is saved |
| Sayings that change a rule | Disco Elysium; Jacob's rule that beliefs matter more than traits. Reuse the 21 beliefs from the old game | not looked up yet |

## How it could plug in
- New files only: `reign/web/` (rules, page pieces) and `reign/data/web.json`. State in `s.flags.web`, so old saves load.
- Hooks wanted in the engine: season start; men's moves after `hearts` and before the sword; an extra term in `links`, in who joins a plot, and in `votes`; new effects in `apply`; a call when you kill, judge, pardon, forge or break a promise.
- Reveal slowly: nothing new in the first season, then each piece appears when the first one happens, with one line and a tip.
- Thread 74 reads links, hearts, friends and rivals after the siege. A secret held should probably die with you, like a debt. Tell thread 74 if a new link kind is added.
- Thread 73 keeps the men's memories and stories; thread 72's battles read what holds a man. Both could read links between men.

## Measure
Baseline, 200 games each on normal, c41f660: does nothing 0%, random 0%, same routine 3%, marches every season 0%, attentive 27%. The design doc aims for an attentive player at about half, so 27% is already low before anything is added. Add a scripted player who uses the web, and compare it with the attentive one who ignores it.

## Next steps
1. Read Jacob's notes on tonight's version and the research on what makes games like this fun, and change this design to fit.
2. Check the rows above, then agree the hooks with thread 66.
3. Build rules 1 and 2 first and measure. Add 3, 4 and 5 one at a time, and keep only what changes what players do.
