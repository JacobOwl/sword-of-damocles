# Reign bug hunt: every kind of failure found

Made by `node scripts/reign-bug-hunt.ts`. 20,160 reigns, 182,124 seasons, 1,298,253 steps checked. Report only: nothing was fixed. Each row is one kind of failure; the report groups them into distinct problems.

| # | what breaks | reigns | share | first season | players | modes | smallest setup found | command |
|---|---|---|---|---|---|---|---|---|
| 1 | player-facing text shows a double space (in a job's note) | 19213 | 95.3% | 1 | idle 1674, warpath 1668, first 1666 | learn 6417, damocles 6398, tyrant 6398 | tyrant:norise:full:idle | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 1` |
| 2 | player-facing text shows a name in lower case, as its code id (in the story log) | 5217 | 25.9% | 2 | warpath 1413, autopilot 1094, generous 808 | learn 1787, tyrant 1722, damocles 1708 | tyrant:norise:full:same | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:same --seed 10` |
| 3 | player-facing text shows a change of zero (+0 or −0) (in the season report (seat), its changes) | 3014 | 15.0% | 2 | first 1029, random 406, chaos 307 | learn 1071, tyrant 974, damocles 969 | tyrant:rise:full:idle | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 5` |
| 4 | a man offered as a new man to raise is not among those who could be raised | 2555 | 12.7% | 2 | chaos 225, masher 225, attentive 222 | learn 856, tyrant 850, damocles 849 | tyrant:norise:full:idle | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 7` |
| 5 | after a reload, the year's goal and its copy among the year's choices are no longer the same object (no effect on play) | 2271 | 11.3% | 4 | attentive 310, watchful 300, autopilot 275 | damocles 770, learn 763, tyrant 738 | did not shrink | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 6` |
| 6 | player-facing text shows a change of zero (+0 or −0) (in what a job gives) | 1712 | 8.5% | 1 | generous 223, watchful 204, attentive 195 | learn 603, tyrant 561, damocles 548 | tyrant:norise:full:idle | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 3` |
| 7 | nonsense input changes the game: an order of a kind that does not exist | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 8 | nonsense input changes the game: back a spot that does not exist | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 9 | nonsense input changes the game: back a spot with NaN | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 10 | nonsense input changes the game: give an order in the middle of a scene | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 11 | nonsense input changes the game: order "odds" with the same man twice | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 12 | nonsense input changes the game: order "raise" on a man already at the table | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 13 | nonsense input changes the game: place a man on a spot that does not exist (camp) | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 14 | nonsense input changes the game: watch a man who does not exist | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 15 | nonsense input throws an error: order "odds" with nobody named as the other man | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 16 | nonsense input throws an error: order "raise" on a man who does not exist | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 17 | nonsense input throws an error: place a man on a spot that does not exist (matter) | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 18 | nonsense input throws an error: place a man on a spot that does not exist (post) | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 19 | nonsense input throws an error: place a man on a spot that does not exist (talk) | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 20 | nonsense input throws an error: place a man on a spot that does not exist (war) | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 21 | nonsense input throws an error: place an unknown man | 1680 | 8.3% | 1 | masher 1680 | damocles 560, learn 560, tyrant 560 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1` |
| 22 | a man's plan is still aimed at a fallen man (ruin, dead) | 1130 | 5.6% | 5 | same 238, idle 211, first 152 | damocles 386, tyrant 386, learn 358 | tyrant:norise:full:idle | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 12` |
| 23 | nonsense input changes the game: call in a debt from a fallen man | 925 | 4.6% | 2 | masher 925 | learn 337, damocles 294, tyrant 294 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2` |
| 24 | nonsense input changes the game: order "odds" against a fallen man | 925 | 4.6% | 2 | masher 925 | learn 337, damocles 294, tyrant 294 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2` |
| 25 | nonsense input changes the game: place a fallen man in a seat | 925 | 4.6% | 2 | masher 925 | learn 337, damocles 294, tyrant 294 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2` |
| 26 | nonsense input changes the game: watch a fallen man | 925 | 4.6% | 2 | masher 925 | learn 337, damocles 294, tyrant 294 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2` |
| 27 | nonsense input changes the game: send a fallen man to a job | 918 | 4.6% | 2 | masher 918 | learn 332, damocles 293, tyrant 293 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2` |
| 28 | nonsense input changes the game: order "raise" on a fallen man | 905 | 4.5% | 2 | masher 905 | learn 329, damocles 288, tyrant 288 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2` |
| 29 | a fallen man has a live ask (dead, put off) | 726 | 3.6% | 10 | first 129, same 125, idle 109 | learn 287, tyrant 221, damocles 218 | tyrant:norise:full:idle | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 9` |
| 30 | nonsense input changes the game: call in a debt of a kind that does not exist | 586 | 2.9% | 2 | masher 586 | learn 220, damocles 183, tyrant 183 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2` |
| 31 | player-facing text shows a change of zero (+0 or −0) (in what an order does) | 276 | 1.4% | 10 | first 61, attentive 52, watchful 50 | learn 105, damocles 86, tyrant 85 | learn:norise:full:first | `node scripts/reign-bug-hunt.ts --one learn:norise:full:first --seed 8` |
| 32 | nonsense input changes the game: lend NaN soldiers | 182 | 0.90% | 13 | masher 182 | learn 78, damocles 52, tyrant 52 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 4` |
| 33 | nonsense input changes the game: lend soldiers to the army itself | 182 | 0.90% | 13 | masher 182 | learn 78, damocles 52, tyrant 52 | tyrant:norise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 4` |
| 34 | a fallen man has a live ask (dead, refused) | 153 | 0.76% | 14 | same 36, idle 33, first 16 | learn 65, damocles 44, tyrant 44 | tyrant:norise:staged:idle | `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 15` |
| 35 | an answer is taken, but the scene stays open with nothing to show (enemy) | 107 | 0.53% | 14 | random 58, chaos 48, last 1 | learn 43, damocles 32, tyrant 32 | tyrant:norise:full:random | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:random --seed 1` |
| 36 | a man at the table is offered as a new man to raise, while an order can still be given | 71 | 0.35% | 11 | same 46, idle 12, autopilot 5 | learn 30, tyrant 21, damocles 20 | learn:rise:staged:idle | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:idle --seed 15` |
| 37 | a scene takes an answer but does not close (work) | 54 | 0.27% | 13 | chaos 20, masher 20, same 14 | learn 30, damocles 12, tyrant 12 | tyrant:rise:full:same | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:same --seed 12` |
| 38 | a scene waits for an answer but offers none | 54 | 0.27% | 13 | chaos 20, masher 20, same 14 | learn 30, damocles 12, tyrant 12 | tyrant:rise:full:same | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:same --seed 12` |
| 39 | the game is stuck (nothing changes for 50 steps) | 54 | 0.27% | 13 | chaos 20, masher 20, same 14 | learn 30, damocles 12, tyrant 12 | tyrant:rise:full:same | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:same --seed 12` |
| 40 | nonsense input changes the game: lend a huge number of soldiers | 52 | 0.26% | 14 | masher 52 | learn 22, damocles 15, tyrant 15 | tyrant:rise:full:masher | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 6` |
| 41 | the enemy at large is also sitting at your table | 45 | 0.22% | 2 | last 36, warpath 6, same 3 | damocles 15, learn 15, tyrant 15 | tyrant:norise:full:last | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:last --seed 1` |
| 42 | a man's plan is still aimed at a fallen man (chair, dead) | 28 | 0.14% | 10 | generous 14, attentive 12, random 1 | learn 13, tyrant 10, damocles 5 | did not shrink | `node scripts/reign-bug-hunt.ts --one learn:norise:full:random --seed 66` |
| 43 | a fallen man has a live ask (exile, put off) | 27 | 0.13% | 5 | random 13, chaos 7, masher 7 | learn 15, damocles 6, tyrant 6 | did not shrink | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:random --seed 73` |
| 44 | a man's plan is still aimed at a fallen man (ruin, exile) | 16 | 0.08% | 5 | random 6, attentive 4, last 3 | damocles 7, tyrant 5, learn 4 | did not shrink | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:random --seed 124` |
| 45 | a fallen man is the subject of an open scene (rival, B, dead) | 12 | 0.06% | 7 | chaos 3, masher 3, same 3 | damocles 4, learn 4, tyrant 4 | did not shrink | `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:watchful --seed 26` |
| 46 | the game crashes: Cannot read properties of undefined (reading '…') | 12 | 0.06% | 7 | chaos 6, masher 6 | learn 8, damocles 2, tyrant 2 | did not shrink | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:chaos --seed 43` |
| 47 | a fallen man is the subject of an open scene (enemy, who, dead) | 3 | 0.01% | 14 | same 3 | damocles 1, learn 1, tyrant 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:same --seed 128` |
| 48 | a fallen man is the subject of an open scene (loyal, who, exile) | 3 | 0.01% | 10 | attentive 1, chaos 1, masher 1 | learn 2, damocles 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one damocles:rise:full:attentive --seed 77` |
| 49 | a fallen man is the subject of an open scene (ask, B, dead) | 1 | 0.00% | 13 | generous 1 | learn 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:generous --seed 98` |
| 50 | a fallen man is the subject of an open scene (audience, A, dead) | 1 | 0.00% | 12 | generous 1 | learn 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:generous --seed 19` |
| 51 | a fallen man is the subject of an open scene (audience, B, dead) | 1 | 0.00% | 23 | generous 1 | tyrant 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:generous --seed 92` |
| 52 | a fallen man is the subject of an open scene (rival, B, exile) | 1 | 0.00% | 23 | watchful 1 | damocles 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one damocles:rise:full:watchful --seed 77` |
| 53 | a scene takes an answer but does not close (enemy) | 1 | 0.00% | 14 | last 1 | learn 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one learn:norise:full:last --seed 17` |
| 54 | the reign has not ended after 900 steps | 1 | 0.00% | 14 | last 1 | learn 1 | did not shrink | `node scripts/reign-bug-hunt.ts --one learn:norise:full:last --seed 17` |

## Examples

### 1. player-facing text shows a double space (in a job's note)

- Season 1, a job's note, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 1`: "This one will be fought out, and can be lost.  Nobody will tell you if he'll hold." [.  N]
- Season 1, a job's note, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:idle --seed 1`: "This one will be fought out, and can be lost.  He may be slow to risk his men." [.  H]
- Season 1, a job's note, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 1`: "This one will be fought out, and can be lost.  He may hang back." [.  H]
- Season 1, a job's note, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 1`: "This one will be fought out, and can be lost.  He may hang back." [.  H]

### 2. player-facing text shows a name in lower case, as its code id (in the story log)

- Season 1, the story log, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:random --seed 8`: "gela" in "You kept your word: the road to gela."
- Season 5, the story log, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:random --seed 42`: "leontini" in "You kept your word: the road to leontini."
- Season 3, the story log, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:random --seed 6`: "leontini" in "You kept your word: the road to leontini."
- Season 7, the story log, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:random --seed 20`: "leontini" in "You kept your word: the road to leontini."

### 3. player-facing text shows a change of zero (+0 or −0) (in the season report (seat), its changes)

- Season 2, the season report (seat), its changes, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 5`: "Silver +0" [ +0]
- Season 2, the season report (seat), its changes, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:idle --seed 5`: "Silver +0" [ +0]
- Season 2, the season report (seat), its changes, `node scripts/reign-bug-hunt.ts --one learn:rise:full:idle --seed 5`: "Silver +0" [ +0]
- Season 2, the season report (seat), its changes, `node scripts/reign-bug-hunt.ts --one learn:rise:staged:idle --seed 5`: "Silver +0" [ +0]

### 4. a man offered as a new man to raise is not among those who could be raised

- Season 2, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 7`: antisthenes (he is the enemy at Aetna)
- Season 2, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:idle --seed 17`: dexippus (he is the enemy at Aetna)
- Season 2, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 7`: antisthenes (he is the enemy at Aetna)
- Season 2, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 9`: zoippus (he is the enemy at Aetna)

### 5. after a reload, the year's goal and its copy among the year's choices are no longer the same object (no effect on play)

- Season 8, replay, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 6`: s.flags.goalOpts.0.done: false against undefined
- Season 8, replay, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:idle --seed 40`: s.flags.goalOpts.0.done: false against undefined
- Season 4, replay, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 1`: s.flags.goalOpts.0.done: false against undefined
- Season 14, replay, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 17`: s.flags.goalOpts.0.done: false against undefined

### 6. player-facing text shows a change of zero (+0 or −0) (in what a job gives)

- Season 7, what a job gives, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 5`: "Silver +0" [ +0]
- Season 1, what a job gives, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:idle --seed 68`: "Silver +0" [ +0]
- Season 1, what a job gives, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 3`: "Silver +0" [ +0]
- Season 1, what a job gives, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 3`: "Silver +0" [ +0]

### 7. nonsense input changes the game: an order of a kind that does not exist

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.men.leptines.might: 3 against 2
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.men.leptines.might: 3 against 2
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.men.leptines.might: 3 against 2
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.men.leptines.might: 3 against 2

### 8. nonsense input changes the game: back a spot that does not exist

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.backing.garbage: undefined against 2
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.backing.garbage: undefined against 2
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.backing.garbage: undefined against 2
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.backing.garbage: undefined against 2

### 9. nonsense input changes the game: back a spot with NaN

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.backing.post:door: undefined against null
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.backing.post:door: undefined against null
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.backing.post:door: undefined against null
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.backing.post:door: undefined against null

### 10. nonsense input changes the game: give an order in the middle of a scene

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.silver: 5 against 3
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.silver: 8 against 6
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.silver: 12 against 10
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.silver: 13 against 11

### 11. nonsense input changes the game: order "odds" with the same man twice

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.men.leptines.love: 2 against 0
- Season 5, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.men.leptines.love: 1 against -1
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.men.leptines.love: 2 against 0
- Season 5, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.men.leptines.love: -2 against -4

### 12. nonsense input changes the game: order "raise" on a man already at the table

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.silver: 5 against 4
- Season 3, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.silver: 10 against 9
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.silver: 12 against 11
- Season 3, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.silver: 12 against 11

### 13. nonsense input changes the game: place a man on a spot that does not exist (camp)

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.plan.leptines: undefined against "camp"
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.plan.leptines: undefined against "camp"
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.plan.leptines: undefined against "camp"
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.plan.leptines: undefined against "camp"

### 14. nonsense input changes the game: watch a man who does not exist

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.watch: null against "nobody"
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.watch: null against "nobody"
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: s.watch: null against "nobody"
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: s.watch: null against "nobody"

### 15. nonsense input throws an error: order "odds" with nobody named as the other man

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: Cannot read properties of undefined (reading 'name') at short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)
- Season 5, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'name') at short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: Cannot read properties of undefined (reading 'name') at short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)
- Season 5, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'name') at short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)

### 16. nonsense input throws an error: order "raise" on a man who does not exist

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: Cannot read properties of undefined (reading 'lean') at makeMan (file:///home/claude/sod-hunt/reign/core/engine.ts:824:24)
- Season 3, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'lean') at makeMan (file:///home/claude/sod-hunt/reign/core/engine.ts:824:24)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: Cannot read properties of undefined (reading 'lean') at makeMan (file:///home/claude/sod-hunt/reign/core/engine.ts:824:24)
- Season 3, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'lean') at makeMan (file:///home/claude/sod-hunt/reign/core/engine.ts:824:24)

### 17. nonsense input throws an error: place a man on a spot that does not exist (matter)

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: Cannot read properties of undefined (reading 'id') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:217:78)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'id') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:217:78)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: Cannot read properties of undefined (reading 'id') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:217:78)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'id') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:217:78)

### 18. nonsense input throws an error: place a man on a spot that does not exist (post)

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: Cannot read properties of undefined (reading 'skill') at seatWork (file:///home/claude/sod-hunt/reign/core/engine.ts:176:17)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'skill') at seatWork (file:///home/claude/sod-hunt/reign/core/engine.ts:176:17)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: Cannot read properties of undefined (reading 'skill') at seatWork (file:///home/claude/sod-hunt/reign/core/engine.ts:176:17)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'skill') at seatWork (file:///home/claude/sod-hunt/reign/core/engine.ts:176:17)

### 19. nonsense input throws an error: place a man on a spot that does not exist (talk)

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: Cannot read properties of undefined (reading 'near') at canMarch (file:///home/claude/sod-hunt/reign/core/engine.ts:183:66)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'near') at canMarch (file:///home/claude/sod-hunt/reign/core/engine.ts:183:66)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: Cannot read properties of undefined (reading 'near') at canMarch (file:///home/claude/sod-hunt/reign/core/engine.ts:183:66)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'near') at canMarch (file:///home/claude/sod-hunt/reign/core/engine.ts:183:66)

### 20. nonsense input throws an error: place a man on a spot that does not exist (war)

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: Cannot read properties of undefined (reading 'need') at townNeed (file:///home/claude/sod-hunt/reign/core/engine.ts:186:66)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'need') at townNeed (file:///home/claude/sod-hunt/reign/core/engine.ts:186:66)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: Cannot read properties of undefined (reading 'need') at townNeed (file:///home/claude/sod-hunt/reign/core/engine.ts:186:66)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'need') at townNeed (file:///home/claude/sod-hunt/reign/core/engine.ts:186:66)

### 21. nonsense input throws an error: place an unknown man

- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: Cannot read properties of undefined (reading 'hurt') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:204:31)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'hurt') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:204:31)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 1`: Cannot read properties of undefined (reading 'hurt') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:204:31)
- Season 1, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 1`: Cannot read properties of undefined (reading 'hurt') at preview (file:///home/claude/sod-hunt/reign/core/engine.ts:204:31)

### 22. a man's plan is still aimed at a fallen man (ruin, dead)

- Season 3, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 1`: leptines against zoippus
- Season 7, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 5`: damon against leptines
- Season 8, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 35`: philistus against archylus
- Season 3, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one learn:rise:full:idle --seed 1`: leptines against zoippus

### 23. nonsense input changes the game: call in a debt from a fallen man

- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.men.hipparinus.wantKnown: false against true
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.men.hipparinus.wantKnown: false against true
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2`: s.men.hipparinus.seen: -9 against 1
- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 2`: s.men.leptines.seen: -9 against 3

### 24. nonsense input changes the game: order "odds" against a fallen man

- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.men.leptines.love: 0 against -1
- Season 5, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.men.leptines.love: 1 against 0
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2`: s.men.leptines.love: 5 against 4
- Season 5, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 2`: s.men.philistus.love: -4 against -5

### 25. nonsense input changes the game: place a fallen man in a seat

- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.posts.door: "archylus" against "hipparinus"
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.posts.door: "archylus" against "hipparinus"
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2`: s.posts.door: "archylus" against "hipparinus"
- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 2`: s.posts.door: "archylus" against "leptines"

### 26. nonsense input changes the game: watch a fallen man

- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.watch: null against "hipparinus"
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.watch: null against "hipparinus"
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2`: s.watch: null against "hipparinus"
- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 2`: s.watch: null against "leptines"

### 27. nonsense input changes the game: send a fallen man to a job

- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.plan.hipparinus: undefined against "matter:catapult-3"
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.plan.hipparinus: undefined against "matter:strike-1"
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2`: s.plan.hipparinus: undefined against "matter:catapult-1"
- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 2`: s.plan.leptines: undefined against "matter:selinusstone-3"

### 28. nonsense input changes the game: order "raise" on a fallen man

- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 1`: s.silver: 2 against 1
- Season 3, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 1`: s.silver: 10 against 9
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2`: s.silver: 9 against 8
- Season 4, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 2`: s.silver: 24 against 23

### 29. a fallen man has a live ask (dead, put off)

- Season 12, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 1`: {"who":"archylus","want":"silver","t":10,"due":13,"stage":"put off","said":"wait"}
- Season 10, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:idle --seed 67`: {"who":"dexippus","want":"silver","t":7,"due":10,"stage":"put off","said":"wait"}
- Season 10, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 9`: {"who":"damon","want":"respect","t":8,"due":11,"stage":"put off","said":"wait"}
- Season 11, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 114`: {"who":"philistus","want":"silver","t":7,"due":10,"stage":"put off","said":"wait"}

### 30. nonsense input changes the game: call in a debt of a kind that does not exist

- Season 9, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 4`: s.men.exaenetus.love: 1 against -1
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 3`: s.men.aristotle.seen: 4 against 12
- Season 2, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 2`: s.men.leptines.love: 5 against 3
- Season 7, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 10`: s.men.leptines.love: -1 against -3

### 31. player-facing text shows a change of zero (+0 or −0) (in what an order does)

- Season 3, what an order does, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:random --seed 57`: "Heart +0" [ +0]
- Season 3, what an order does, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:random --seed 18`: "Heart +0" [ +0]
- Season 11, what an order does, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:random --seed 26`: "Heart +0" [ +0]
- Season 8, what an order does, `node scripts/reign-bug-hunt.ts --one learn:rise:full:random --seed 30`: "Heart +0" [ +0]

### 32. nonsense input changes the game: lend NaN soldiers

- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 4`: s.flags.lent: undefined against {"walls":null,"ships":0}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 3`: s.flags.lent: undefined against {"walls":null,"ships":0}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 4`: s.flags.lent: undefined against {"walls":null,"ships":0}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 25`: s.flags.lent: undefined against {"walls":null,"ships":0}

### 33. nonsense input changes the game: lend soldiers to the army itself

- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 4`: s.flags.lent: undefined against {"walls":0,"ships":0,"army":null}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 3`: s.flags.lent: undefined against {"walls":0,"ships":0,"army":null}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 4`: s.flags.lent: undefined against {"walls":0,"ships":0,"army":null}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 25`: s.flags.lent: undefined against {"walls":0,"ships":0,"army":null}

### 34. a fallen man has a live ask (dead, refused)

- Season 9, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 1`: {"who":"leptines","want":"respect","t":4,"due":9,"stage":"refused","said":"wait","watcher":"archylus"}
- Season 12, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 114`: {"who":"philistus","want":"silver","t":7,"due":11,"stage":"refused","said":"wait","watcher":"dexippus"}
- Season 14, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:idle --seed 15`: {"who":"archylus","want":"silver","t":9,"due":13,"stage":"refused","said":"wait","watcher":"leptines"}
- Season 9, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one learn:rise:full:idle --seed 1`: {"who":"leptines","want":"respect","t":4,"due":9,"stage":"refused","said":"wait","watcher":"archylus"}

### 35. an answer is taken, but the scene stays open with nothing to show (enemy)

- Season 14, answering a scene (enemy), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:random --seed 40`: "Antisthenes the Three-fingered is at the gate", answer 3 "Shoot him from the wall"
- Season 14, answering a scene (enemy), `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:random --seed 17`: "Pancles the Horseman is at the gate", answer 3 "Shoot him from the wall"
- Season 14, answering a scene (enemy), `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:random --seed 1`: "Pancles the Lame is at the gate", answer 3 "Shoot him from the wall"
- Season 14, answering a scene (enemy), `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:random --seed 109`: "Argeius is at the gate", answer 2 "Shoot him from the wall"

### 36. a man at the table is offered as a new man to raise, while an order can still be given

- Season 11, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:idle --seed 93`: pharacidas
- Season 11, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:idle --seed 50`: arcesilaus
- Season 10, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:idle --seed 69`: heloris
- Season 11, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one learn:rise:full:idle --seed 93`: pharacidas

### 37. a scene takes an answer but does not close (work)

- Season 13, answering a scene (work), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:chaos --seed 49`: "Who has charge of it?": answered twelve times and still open; the answers given change the game each time
- Season 13, answering a scene (work), `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:chaos --seed 12`: "Who has charge of it?": answered twelve times and still open; the answers given change the game each time
- Season 12, answering a scene (work), `node scripts/reign-bug-hunt.ts --one learn:rise:full:chaos --seed 2`: "Who has charge of it?": answered twelve times and still open; the answers given change the game each time
- Season 13, answering a scene (work), `node scripts/reign-bug-hunt.ts --one learn:rise:staged:chaos --seed 12`: "Who has charge of it?": answered twelve times and still open; the answers given change the game each time

### 38. a scene waits for an answer but offers none

- Season 13, a scene (work), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:chaos --seed 49`: "Who has charge of it?" (work)
- Season 13, a scene (work), `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:chaos --seed 12`: "Who has charge of it?" (work)
- Season 12, a scene (work), `node scripts/reign-bug-hunt.ts --one learn:rise:full:chaos --seed 2`: "Who has charge of it?" (work)
- Season 13, a scene (work), `node scripts/reign-bug-hunt.ts --one learn:rise:staged:chaos --seed 12`: "Who has charge of it?" (work)

### 39. the game is stuck (nothing changes for 50 steps)

- Season 13, answering a scene (work), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:chaos --seed 49`: phase scene, scene work "Who has charge of it?"
- Season 13, answering a scene (work), `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:chaos --seed 12`: phase scene, scene work "Who has charge of it?"
- Season 12, answering a scene (work), `node scripts/reign-bug-hunt.ts --one learn:rise:full:chaos --seed 2`: phase scene, scene work "Who has charge of it?"
- Season 13, answering a scene (work), `node scripts/reign-bug-hunt.ts --one learn:rise:staged:chaos --seed 12`: phase scene, scene work "Who has charge of it?"

### 40. nonsense input changes the game: lend a huge number of soldiers

- Season 14, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:masher --seed 6`: s.flags.lent: undefined against {"walls":3,"ships":0}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:masher --seed 29`: s.flags.lent: undefined against {"walls":7,"ships":0}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:masher --seed 39`: s.flags.lent: undefined against {"walls":3,"ships":0}
- Season 13, masher, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:masher --seed 25`: s.flags.lent: undefined against {"walls":7,"ships":0}

### 41. the enemy at large is also sitting at your table

- Season 3, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:warpath --seed 99`: arcesilaus (out)
- Season 2, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:warpath --seed 66`: theodorus (out)
- Season 3, the plan, `node scripts/reign-bug-hunt.ts --one learn:rise:full:warpath --seed 99`: arcesilaus (out)
- Season 2, the plan, `node scripts/reign-bug-hunt.ts --one learn:norise:full:warpath --seed 66`: theodorus (out)

### 42. a man's plan is still aimed at a fallen man (chair, dead)

- Season 10, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one learn:norise:full:random --seed 66`: aristotle against hipparinus
- Season 12, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one learn:rise:full:warpath --seed 86`: damon against leptines
- Season 12, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:generous --seed 129`: archylus against hipparinus
- Season 27, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:generous --seed 30`: philistus against hipparinus

### 43. a fallen man has a live ask (exile, put off)

- Season 11, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:random --seed 73`: {"who":"polyxenus","want":"safety","t":9,"due":12,"stage":"put off","said":"wait"}
- Season 5, answering a scene (loyal), `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:random --seed 73`: {"who":"aristotle","want":"silver","t":3,"due":5,"stage":"put off","said":"no"}
- Season 11, answering a scene (audience), `node scripts/reign-bug-hunt.ts --one learn:rise:full:random --seed 73`: {"who":"polyxenus","want":"safety","t":9,"due":12,"stage":"put off","said":"wait"}
- Season 6, answering a scene (loyal), `node scripts/reign-bug-hunt.ts --one learn:rise:staged:random --seed 65`: {"who":"philistus","want":"respect","t":3,"due":5,"stage":"put off","said":"no"}

### 44. a man's plan is still aimed at a fallen man (ruin, exile)

- Season 5, answering a scene (loyal), `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:random --seed 124`: damon against aristotle
- Season 5, answering a scene (loyal), `node scripts/reign-bug-hunt.ts --one learn:rise:full:random --seed 135`: leptines against damon
- Season 6, answering a scene (loyal), `node scripts/reign-bug-hunt.ts --one learn:norise:full:random --seed 49`: philistus against biton
- Season 5, answering a scene (loyal), `node scripts/reign-bug-hunt.ts --one damocles:rise:full:random --seed 124`: damon against aristotle

### 45. a fallen man is the subject of an open scene (rival, B, dead)

- Season 12, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:watchful --seed 26`: rival talk "You've sent for Philistus": damon
- Season 12, the plan, `node scripts/reign-bug-hunt.ts --one learn:norise:staged:watchful --seed 26`: rival talk "You've sent for Philistus": damon
- Season 12, the plan, `node scripts/reign-bug-hunt.ts --one damocles:norise:staged:watchful --seed 26`: rival talk "You've sent for Philistus": damon
- Season 10, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:chaos --seed 51`: rival talk "You've sent for Theodorus": leptines

### 46. the game crashes: Cannot read properties of undefined (reading '…')

- Season 10, crash, `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:chaos --seed 43`: Cannot read properties of undefined (reading 'name') short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)
- Season 10, crash, `node scripts/reign-bug-hunt.ts --one learn:rise:staged:chaos --seed 103`: Cannot read properties of undefined (reading 'name') short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)
- Season 11, crash, `node scripts/reign-bug-hunt.ts --one learn:norise:full:chaos --seed 29`: Cannot read properties of undefined (reading 'name') short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)
- Season 10, crash, `node scripts/reign-bug-hunt.ts --one damocles:norise:full:chaos --seed 43`: Cannot read properties of undefined (reading 'name') short (file:///home/claude/sod-hunt/reign/core/engine.ts:46:68)

### 47. a fallen man is the subject of an open scene (enemy, who, dead)

- Season 14, the plan, `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:same --seed 128`: enemy  "Arcesilaus the Burned is at the gate": arcesilaus
- Season 14, the plan, `node scripts/reign-bug-hunt.ts --one learn:rise:full:same --seed 128`: enemy  "Arcesilaus the Burned is at the gate": arcesilaus
- Season 14, the plan, `node scripts/reign-bug-hunt.ts --one damocles:rise:full:same --seed 128`: enemy  "Arcesilaus the Burned is at the gate": arcesilaus

### 48. a fallen man is the subject of an open scene (loyal, who, exile)

- Season 22, answering a scene (fate), `node scripts/reign-bug-hunt.ts --one damocles:rise:full:attentive --seed 77`: loyal  "The hair holds": dexippus
- Season 10, the plan, `node scripts/reign-bug-hunt.ts --one learn:norise:full:chaos --seed 106`: loyal  "The hair holds": archylus
- Season 10, the plan, `node scripts/reign-bug-hunt.ts --one learn:norise:full:masher --seed 106`: loyal  "The hair holds": archylus

### 49. a fallen man is the subject of an open scene (ask, B, dead)

- Season 13, answering a scene (fight), `node scripts/reign-bug-hunt.ts --one learn:rise:staged:generous --seed 98`: ask demand "Exaenetus demands his money": aristotle

### 50. a fallen man is the subject of an open scene (audience, A, dead)

- Season 12, answering a scene (fight), `node scripts/reign-bug-hunt.ts --one learn:rise:staged:generous --seed 19`: audience arc:ditch:leg "Leptines saved a man he hates": leptines

### 51. a fallen man is the subject of an open scene (audience, B, dead)

- Season 23, answering a scene (fight), `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:generous --seed 92`: audience arc:tongue:beside "Only Leptines will sit by Biton": leptines

### 52. a fallen man is the subject of an open scene (rival, B, exile)

- Season 23, the plan, `node scripts/reign-bug-hunt.ts --one damocles:rise:full:watchful --seed 77`: rival talk "You've sent for Leptines": dexippus

### 53. a scene takes an answer but does not close (enemy)

- Season 14, answering a scene (enemy), `node scripts/reign-bug-hunt.ts --one learn:norise:full:last --seed 17`: "Pancles the Horseman is at the gate": answered twelve times and still open; the answers given change the game each time

### 54. the reign has not ended after 900 steps

- Season 14, the end, `node scripts/reign-bug-hunt.ts --one learn:norise:full:last --seed 17`: season 14, phase scene, 0 reigns ruled on

## What was played

| setup | reigns | with any failure | with a failure of the rules |
|---|---|---|---|
| tyrant:rise:full:idle | 140 | 140 (100.0%) | 65 (46.4%) |
| tyrant:rise:staged:idle | 140 | 138 (98.6%) | 23 (16.4%) |
| tyrant:norise:full:idle | 140 | 140 (100.0%) | 60 (42.9%) |
| tyrant:norise:staged:idle | 140 | 140 (100.0%) | 30 (21.4%) |
| learn:rise:full:idle | 140 | 140 (100.0%) | 66 (47.1%) |
| learn:rise:staged:idle | 140 | 138 (98.6%) | 38 (27.1%) |
| learn:norise:full:idle | 140 | 140 (100.0%) | 64 (45.7%) |
| learn:norise:staged:idle | 140 | 140 (100.0%) | 33 (23.6%) |
| damocles:rise:full:idle | 140 | 140 (100.0%) | 65 (46.4%) |
| damocles:rise:staged:idle | 140 | 138 (98.6%) | 23 (16.4%) |
| damocles:norise:full:idle | 140 | 140 (100.0%) | 60 (42.9%) |
| damocles:norise:staged:idle | 140 | 140 (100.0%) | 30 (21.4%) |
| tyrant:rise:full:random | 140 | 138 (98.6%) | 45 (32.1%) |
| tyrant:rise:staged:random | 140 | 129 (92.1%) | 23 (16.4%) |
| tyrant:norise:full:random | 140 | 140 (100.0%) | 54 (38.6%) |
| tyrant:norise:staged:random | 140 | 134 (95.7%) | 25 (17.9%) |
| learn:rise:full:random | 140 | 138 (98.6%) | 42 (30.0%) |
| learn:rise:staged:random | 140 | 131 (93.6%) | 29 (20.7%) |
| learn:norise:full:random | 140 | 140 (100.0%) | 53 (37.9%) |
| learn:norise:staged:random | 140 | 135 (96.4%) | 31 (22.1%) |
| damocles:rise:full:random | 140 | 138 (98.6%) | 45 (32.1%) |
| damocles:rise:staged:random | 140 | 129 (92.1%) | 23 (16.4%) |
| damocles:norise:full:random | 140 | 140 (100.0%) | 54 (38.6%) |
| damocles:norise:staged:random | 140 | 134 (95.7%) | 25 (17.9%) |
| tyrant:rise:full:autopilot | 140 | 140 (100.0%) | 46 (32.9%) |
| tyrant:rise:staged:autopilot | 140 | 136 (97.1%) | 35 (25.0%) |
| tyrant:norise:full:autopilot | 140 | 140 (100.0%) | 48 (34.3%) |
| tyrant:norise:staged:autopilot | 140 | 140 (100.0%) | 41 (29.3%) |
| learn:rise:full:autopilot | 140 | 140 (100.0%) | 45 (32.1%) |
| learn:rise:staged:autopilot | 140 | 138 (98.6%) | 45 (32.1%) |
| learn:norise:full:autopilot | 140 | 139 (99.3%) | 44 (31.4%) |
| learn:norise:staged:autopilot | 140 | 140 (100.0%) | 45 (32.1%) |
| damocles:rise:full:autopilot | 140 | 140 (100.0%) | 47 (33.6%) |
| damocles:rise:staged:autopilot | 140 | 136 (97.1%) | 35 (25.0%) |
| damocles:norise:full:autopilot | 140 | 140 (100.0%) | 48 (34.3%) |
| damocles:norise:staged:autopilot | 140 | 140 (100.0%) | 42 (30.0%) |
| tyrant:rise:full:warpath | 140 | 140 (100.0%) | 58 (41.4%) |
| tyrant:rise:staged:warpath | 140 | 140 (100.0%) | 42 (30.0%) |
| tyrant:norise:full:warpath | 140 | 140 (100.0%) | 44 (31.4%) |
| tyrant:norise:staged:warpath | 140 | 139 (99.3%) | 34 (24.3%) |
| learn:rise:full:warpath | 140 | 140 (100.0%) | 58 (41.4%) |
| learn:rise:staged:warpath | 140 | 140 (100.0%) | 40 (28.6%) |
| learn:norise:full:warpath | 140 | 140 (100.0%) | 45 (32.1%) |
| learn:norise:staged:warpath | 140 | 139 (99.3%) | 43 (30.7%) |
| damocles:rise:full:warpath | 140 | 140 (100.0%) | 58 (41.4%) |
| damocles:rise:staged:warpath | 140 | 140 (100.0%) | 42 (30.0%) |
| damocles:norise:full:warpath | 140 | 140 (100.0%) | 44 (31.4%) |
| damocles:norise:staged:warpath | 140 | 139 (99.3%) | 34 (24.3%) |
| tyrant:rise:full:generous | 140 | 140 (100.0%) | 53 (37.9%) |
| tyrant:rise:staged:generous | 140 | 139 (99.3%) | 32 (22.9%) |
| tyrant:norise:full:generous | 140 | 140 (100.0%) | 54 (38.6%) |
| tyrant:norise:staged:generous | 140 | 139 (99.3%) | 29 (20.7%) |
| learn:rise:full:generous | 140 | 140 (100.0%) | 48 (34.3%) |
| learn:rise:staged:generous | 140 | 140 (100.0%) | 27 (19.3%) |
| learn:norise:full:generous | 140 | 140 (100.0%) | 49 (35.0%) |
| learn:norise:staged:generous | 140 | 139 (99.3%) | 29 (20.7%) |
| damocles:rise:full:generous | 140 | 140 (100.0%) | 51 (36.4%) |
| damocles:rise:staged:generous | 140 | 139 (99.3%) | 32 (22.9%) |
| damocles:norise:full:generous | 140 | 140 (100.0%) | 54 (38.6%) |
| damocles:norise:staged:generous | 140 | 139 (99.3%) | 32 (22.9%) |
| tyrant:rise:full:attentive | 140 | 140 (100.0%) | 59 (42.1%) |
| tyrant:rise:staged:attentive | 140 | 138 (98.6%) | 36 (25.7%) |
| tyrant:norise:full:attentive | 140 | 139 (99.3%) | 47 (33.6%) |
| tyrant:norise:staged:attentive | 140 | 139 (99.3%) | 42 (30.0%) |
| learn:rise:full:attentive | 140 | 140 (100.0%) | 51 (36.4%) |
| learn:rise:staged:attentive | 140 | 139 (99.3%) | 34 (24.3%) |
| learn:norise:full:attentive | 140 | 139 (99.3%) | 46 (32.9%) |
| learn:norise:staged:attentive | 140 | 139 (99.3%) | 36 (25.7%) |
| damocles:rise:full:attentive | 140 | 140 (100.0%) | 60 (42.9%) |
| damocles:rise:staged:attentive | 140 | 138 (98.6%) | 37 (26.4%) |
| damocles:norise:full:attentive | 140 | 139 (99.3%) | 49 (35.0%) |
| damocles:norise:staged:attentive | 140 | 139 (99.3%) | 44 (31.4%) |
| tyrant:rise:full:watchful | 140 | 140 (100.0%) | 52 (37.1%) |
| tyrant:rise:staged:watchful | 140 | 138 (98.6%) | 38 (27.1%) |
| tyrant:norise:full:watchful | 140 | 139 (99.3%) | 49 (35.0%) |
| tyrant:norise:staged:watchful | 140 | 139 (99.3%) | 34 (24.3%) |
| learn:rise:full:watchful | 140 | 140 (100.0%) | 50 (35.7%) |
| learn:rise:staged:watchful | 140 | 139 (99.3%) | 34 (24.3%) |
| learn:norise:full:watchful | 140 | 140 (100.0%) | 43 (30.7%) |
| learn:norise:staged:watchful | 140 | 139 (99.3%) | 34 (24.3%) |
| damocles:rise:full:watchful | 140 | 140 (100.0%) | 55 (39.3%) |
| damocles:rise:staged:watchful | 140 | 138 (98.6%) | 41 (29.3%) |
| damocles:norise:full:watchful | 140 | 139 (99.3%) | 52 (37.1%) |
| damocles:norise:staged:watchful | 140 | 139 (99.3%) | 39 (27.9%) |
| tyrant:rise:full:chaos | 140 | 137 (97.9%) | 46 (32.9%) |
| tyrant:rise:staged:chaos | 140 | 136 (97.1%) | 28 (20.0%) |
| tyrant:norise:full:chaos | 140 | 140 (100.0%) | 51 (36.4%) |
| tyrant:norise:staged:chaos | 140 | 135 (96.4%) | 29 (20.7%) |
| learn:rise:full:chaos | 140 | 137 (97.9%) | 48 (34.3%) |
| learn:rise:staged:chaos | 140 | 136 (97.1%) | 35 (25.0%) |
| learn:norise:full:chaos | 140 | 140 (100.0%) | 53 (37.9%) |
| learn:norise:staged:chaos | 140 | 136 (97.1%) | 36 (25.7%) |
| damocles:rise:full:chaos | 140 | 137 (97.9%) | 46 (32.9%) |
| damocles:rise:staged:chaos | 140 | 136 (97.1%) | 28 (20.0%) |
| damocles:norise:full:chaos | 140 | 140 (100.0%) | 51 (36.4%) |
| damocles:norise:staged:chaos | 140 | 135 (96.4%) | 29 (20.7%) |
| tyrant:rise:full:same | 140 | 140 (100.0%) | 75 (53.6%) |
| tyrant:rise:staged:same | 140 | 137 (97.9%) | 25 (17.9%) |
| tyrant:norise:full:same | 140 | 139 (99.3%) | 70 (50.0%) |
| tyrant:norise:staged:same | 140 | 138 (98.6%) | 31 (22.1%) |
| learn:rise:full:same | 140 | 140 (100.0%) | 75 (53.6%) |
| learn:rise:staged:same | 140 | 137 (97.9%) | 41 (29.3%) |
| learn:norise:full:same | 140 | 139 (99.3%) | 71 (50.7%) |
| learn:norise:staged:same | 140 | 138 (98.6%) | 33 (23.6%) |
| damocles:rise:full:same | 140 | 140 (100.0%) | 75 (53.6%) |
| damocles:rise:staged:same | 140 | 137 (97.9%) | 25 (17.9%) |
| damocles:norise:full:same | 140 | 139 (99.3%) | 70 (50.0%) |
| damocles:norise:staged:same | 140 | 138 (98.6%) | 31 (22.1%) |
| tyrant:rise:full:last | 140 | 100 (71.4%) | 27 (19.3%) |
| tyrant:rise:staged:last | 140 | 79 (56.4%) | 23 (16.4%) |
| tyrant:norise:full:last | 140 | 136 (97.1%) | 24 (17.1%) |
| tyrant:norise:staged:last | 140 | 134 (95.7%) | 11 (7.9%) |
| learn:rise:full:last | 140 | 102 (72.9%) | 26 (18.6%) |
| learn:rise:staged:last | 140 | 80 (57.1%) | 23 (16.4%) |
| learn:norise:full:last | 140 | 136 (97.1%) | 23 (16.4%) |
| learn:norise:staged:last | 140 | 134 (95.7%) | 11 (7.9%) |
| damocles:rise:full:last | 140 | 100 (71.4%) | 27 (19.3%) |
| damocles:rise:staged:last | 140 | 79 (56.4%) | 23 (16.4%) |
| damocles:norise:full:last | 140 | 136 (97.1%) | 24 (17.1%) |
| damocles:norise:staged:last | 140 | 134 (95.7%) | 11 (7.9%) |
| tyrant:rise:full:first | 140 | 140 (100.0%) | 47 (33.6%) |
| tyrant:rise:staged:first | 140 | 139 (99.3%) | 27 (19.3%) |
| tyrant:norise:full:first | 140 | 139 (99.3%) | 51 (36.4%) |
| tyrant:norise:staged:first | 140 | 140 (100.0%) | 31 (22.1%) |
| learn:rise:full:first | 140 | 140 (100.0%) | 46 (32.9%) |
| learn:rise:staged:first | 140 | 139 (99.3%) | 36 (25.7%) |
| learn:norise:full:first | 140 | 140 (100.0%) | 60 (42.9%) |
| learn:norise:staged:first | 140 | 140 (100.0%) | 43 (30.7%) |
| damocles:rise:full:first | 140 | 140 (100.0%) | 47 (33.6%) |
| damocles:rise:staged:first | 140 | 139 (99.3%) | 27 (19.3%) |
| damocles:norise:full:first | 140 | 139 (99.3%) | 51 (36.4%) |
| damocles:norise:staged:first | 140 | 140 (100.0%) | 31 (22.1%) |
| tyrant:rise:full:masher | 140 | 140 (100.0%) | 43 (30.7%) |
| tyrant:rise:staged:masher | 140 | 140 (100.0%) | 28 (20.0%) |
| tyrant:norise:full:masher | 140 | 140 (100.0%) | 51 (36.4%) |
| tyrant:norise:staged:masher | 140 | 140 (100.0%) | 29 (20.7%) |
| learn:rise:full:masher | 140 | 140 (100.0%) | 46 (32.9%) |
| learn:rise:staged:masher | 140 | 140 (100.0%) | 35 (25.0%) |
| learn:norise:full:masher | 140 | 140 (100.0%) | 53 (37.9%) |
| learn:norise:staged:masher | 140 | 140 (100.0%) | 35 (25.0%) |
| damocles:rise:full:masher | 140 | 140 (100.0%) | 43 (30.7%) |
| damocles:rise:staged:masher | 140 | 140 (100.0%) | 28 (20.0%) |
| damocles:norise:full:masher | 140 | 140 (100.0%) | 51 (36.4%) |
| damocles:norise:staged:masher | 140 | 140 (100.0%) | 29 (20.7%) |

How reigns ended: lost: sword 15927, lost: breach 4148, unfinished 54, won: held 18, crashed 12, cut off 1. Reigns ruled on after a win: 2062.

## The longest reigns

| setup | seed | seasons | steps | ruled on | no failure at all | command |
|---|---|---|---|---|---|---|
| learn:norise:full:last | 17 | 14 | 900 | 0 | no | `node scripts/reign-bug-hunt.ts --one learn:norise:full:last --seed 17` |
| learn:rise:staged:attentive | 38 | 36 | 253 | 2 | no | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:attentive --seed 38` |
| tyrant:rise:full:watchful | 46 | 36 | 250 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:watchful --seed 46` |
| tyrant:rise:staged:watchful | 130 | 35 | 242 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:watchful --seed 130` |
| tyrant:norise:full:watchful | 19 | 37 | 236 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:norise:full:watchful --seed 19` |
| learn:norise:full:attentive | 87 | 33 | 235 | 2 | no | `node scripts/reign-bug-hunt.ts --one learn:norise:full:attentive --seed 87` |
| tyrant:rise:full:generous | 5 | 36 | 230 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:generous --seed 5` |
| tyrant:rise:full:attentive | 70 | 37 | 229 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:attentive --seed 70` |
| tyrant:rise:staged:watchful | 119 | 38 | 229 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:watchful --seed 119` |
| tyrant:rise:staged:watchful | 28 | 36 | 228 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:watchful --seed 28` |
| learn:rise:full:watchful | 111 | 34 | 226 | 2 | no | `node scripts/reign-bug-hunt.ts --one learn:rise:full:watchful --seed 111` |
| tyrant:norise:staged:watchful | 123 | 36 | 226 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:watchful --seed 123` |
| tyrant:norise:staged:watchful | 47 | 35 | 225 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:norise:staged:watchful --seed 47` |
| learn:norise:full:attentive | 130 | 38 | 224 | 2 | no | `node scripts/reign-bug-hunt.ts --one learn:norise:full:attentive --seed 130` |
| learn:rise:staged:watchful | 138 | 37 | 224 | 2 | no | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:watchful --seed 138` |
| tyrant:rise:staged:watchful | 81 | 35 | 224 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:watchful --seed 81` |
| tyrant:rise:full:generous | 103 | 38 | 223 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:full:generous --seed 103` |
| learn:rise:staged:watchful | 90 | 38 | 222 | 2 | no | `node scripts/reign-bug-hunt.ts --one learn:rise:staged:watchful --seed 90` |
| tyrant:rise:staged:attentive | 124 | 36 | 222 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:attentive --seed 124` |
| tyrant:rise:staged:watchful | 126 | 38 | 222 | 2 | no | `node scripts/reign-bug-hunt.ts --one tyrant:rise:staged:watchful --seed 126` |
