# Story metrics, round two: every Test 5 game

450 games of Test 5, 20 seasons each, written by `node scripts/story-metrics-2.ts`. The numbers are in [results.md](results.md). Replay any game of any arm with `node scripts/story-metrics-2.ts --one ARM:PLAYER:SEED`; the arms are `second`, `test5`, `off-test5Fixes`, `off-evenBattles`, `off-battleScenes`, `off-groundChoice`, `off-contingents`, `off-carthageReturns`, `off-fleets`, `off-friendsAbroad`, `off-crisisScenes`, `off-assemblyDebates`, `off-libyaCrossing`, `none`.

## The careful ruler

| Seed | Ended | Beats | War beats | First ten seasons | Story score | Kinds | Longest quiet | Words a season |
| ---: | --- | ---: | ---: | ---: | ---: | --- | --- | ---: |
| 1 | still ruling | 9 | 1 | 4 | 9 | 2 rises, 2 seats, 1 reversal, 1 death, 1 warning, 1 war, 1 friend abroad | 5 (seasons 16 to 20) | 660 |
| 2 | still ruling | 13 | 5 | 5 | 10 | 4 rises, 1 turncoat, 2 reversals, 1 war, 1 contingent, 4 friends abroad | 3 (seasons 5 to 7) | 590 |
| 3 | still ruling | 24 | 12 | 6 | 16 | 4 rises, 1 seat, 1 turncoat, 5 reversals, 1 warning, 2 contingents, 3 sea beats, 1 comeback, 5 friends abroad, 1 crossing | 4 (seasons 5 to 8) | 650 |
| 4 | still ruling | 18 | 7 | 7 | 15 | 4 rises, 2 seats, 1 turncoat, 3 reversals, 1 death, 2 contingents, 2 sea beats, 3 friends abroad | 2 (seasons 5 to 6) | 644 |
| 5 | killed in season 17 | 21 | 9 | 8 | 16 | 2 rises, 1 seat, 2 turncoats, 4 reversals, 2 deaths, 1 warning, 3 contingents, 1 comeback, 5 friends abroad | 3 (seasons 4 to 6) | 693 |
| 6 | killed in season 14 | 15 | 3 | 11 | 10 | 4 rises, 1 seat, 1 turncoat, 4 reversals, 1 death, 1 warning, 3 friends abroad | 2 (seasons 3 to 4) | 524 |
| 7 | still ruling | 12 | 3 | 9 | 9 | 3 rises, 2 seats, 3 reversals, 1 death, 3 friends abroad | 5 (seasons 16 to 20) | 612 |
| 8 | still ruling | 19 | 5 | 9 | 12 | 7 rises, 1 seat, 1 turncoat, 4 reversals, 1 war, 2 sea beats, 3 friends abroad | 2 (seasons 3 to 4) | 703 |
| 9 | killed in season 17 | 11 | 5 | 9 | 7 | 3 rises, 1 death, 2 warnings, 5 friends abroad | 9 (seasons 8 to 16) | 402 |
| 10 | still ruling | 19 | 6 | 9 | 17 | 5 rises, 2 seats, 2 turncoats, 2 reversals, 2 deaths, 2 sea beats, 1 comeback, 3 friends abroad | 1 (seasons 1 to 1) | 686 |
| 11 | still ruling | 10 | 3 | 6 | 9 | 3 rises, 1 seat, 2 reversals, 1 exile, 1 sea beat, 2 friends abroad | 3 (seasons 12 to 14) | 501 |
| 12 | still ruling | 13 | 5 | 4 | 11 | 2 rises, 2 seats, 1 turncoat, 3 reversals, 1 contingent, 1 sea beat, 3 friends abroad | 3 (seasons 8 to 10) | 677 |
| 13 | still ruling | 17 | 9 | 6 | 10 | 2 rises, 4 reversals, 1 death, 1 war, 1 sea beat, 1 comeback, 7 friends abroad | 2 (seasons 8 to 9) | 587 |
| 14 | still ruling | 13 | 3 | 5 | 9 | 2 rises, 3 seats, 4 reversals, 1 war, 3 friends abroad | 3 (seasons 6 to 8) | 661 |
| 15 | still ruling | 18 | 6 | 6 | 14 | 4 rises, 2 seats, 2 turncoats, 4 reversals, 1 contingent, 2 sea beats, 3 friends abroad | 2 (seasons 3 to 4) | 698 |
| 16 | killed in season 7 | 8 | 1 | 8 | 8 | 1 rise, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 602 |
| 17 | still ruling | 5 | 1 | 1 | 5 | 1 rise, 1 seat, 1 reversal, 1 death, 1 friend abroad | 8 (seasons 3 to 10) | 591 |
| 18 | still ruling | 16 | 6 | 6 | 14 | 4 rises, 1 turncoat, 1 reversal, 1 death, 1 warning, 1 war, 1 exile, 1 contingent, 3 sea beats, 1 comeback, 1 friend abroad | 2 (seasons 1 to 2) | 618 |
| 19 | still ruling | 15 | 4 | 6 | 14 | 2 rises, 2 seats, 1 turncoat, 3 reversals, 1 death, 1 warning, 1 war, 2 sea beats, 1 comeback, 1 friend abroad | 2 (seasons 13 to 14) | 603 |
| 20 | still ruling | 11 | 3 | 8 | 11 | 2 rises, 1 seat, 1 turncoat, 3 reversals, 1 death, 1 sea beat, 2 friends abroad | 5 (seasons 11 to 15) | 632 |
| 21 | in exile at the end | 9 | 1 | 5 | 8 | 3 rises, 1 seat, 1 turncoat, 2 reversals, 1 war, 1 friend abroad | 4 (seasons 17 to 20) | 497 |
| 22 | still ruling | 14 | 8 | 11 | 9 | 3 rises, 2 deaths, 1 war, 2 sea beats, 6 friends abroad | 4 (seasons 16 to 19) | 628 |
| 23 | still ruling | 17 | 4 | 11 | 13 | 6 rises, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 warning, 1 exile, 1 sea beat, 3 friends abroad | 5 (seasons 12 to 16) | 540 |
| 24 | still ruling | 11 | 3 | 6 | 11 | 2 rises, 1 seat, 2 reversals, 1 death, 1 warning, 1 war, 2 contingents, 1 friend abroad | 4 (seasons 13 to 16) | 654 |
| 25 | still ruling | 16 | 5 | 6 | 13 | 3 rises, 2 seats, 2 turncoats, 2 reversals, 1 warning, 1 war, 5 friends abroad | 2 (seasons 13 to 14) | 608 |
| 26 | still ruling | 13 | 7 | 4 | 9 | 3 rises, 1 seat, 1 reversal, 1 war, 2 contingents, 5 friends abroad | 5 (seasons 6 to 10) | 643 |
| 27 | still ruling | 9 | 1 | 5 | 7 | 1 rise, 3 seats, 3 reversals, 1 death, 1 friend abroad | 6 (seasons 15 to 20) | 589 |
| 28 | still ruling | 20 | 11 | 11 | 13 | 2 rises, 1 seat, 1 turncoat, 3 reversals, 1 death, 1 war, 5 sea beats, 1 comeback, 5 friends abroad | 2 (seasons 19 to 20) | 698 |
| 29 | still ruling | 11 | 3 | 6 | 8 | 3 rises, 3 seats, 1 turncoat, 1 reversal, 3 friends abroad | 3 (seasons 8 to 10) | 545 |
| 30 | still ruling | 17 | 7 | 5 | 12 | 2 rises, 2 seats, 1 turncoat, 4 reversals, 1 war, 1 turned battle, 1 sea beat, 5 friends abroad | 4 (seasons 16 to 19) | 647 |
| 31 | killed in season 7 | 7 | 3 | 7 | 6 | 1 rise, 1 turncoat, 1 death, 1 warning, 3 friends abroad | 4 (seasons 1 to 4) | 709 |
| 32 | still ruling | 16 | 6 | 6 | 9 | 5 rises, 1 seat, 3 reversals, 1 war, 1 sea beat, 5 friends abroad | 4 (seasons 4 to 7) | 635 |
| 33 | in exile at the end | 18 | 8 | 10 | 14 | 5 rises, 1 turncoat, 3 reversals, 1 warning, 2 contingents, 3 sea beats, 2 friends abroad, 1 crossing | 5 (seasons 16 to 20) | 534 |
| 34 | still ruling | 12 | 5 | 5 | 9 | 2 rises, 1 seat, 1 turncoat, 1 warning, 1 war, 1 exile, 5 friends abroad | 4 (seasons 4 to 7) | 578 |
| 35 | still ruling | 14 | 4 | 7 | 11 | 2 rises, 1 seat, 1 turncoat, 4 reversals, 2 deaths, 1 sea beat, 3 friends abroad | 3 (seasons 4 to 6) | 602 |
| 36 | still ruling | 17 | 4 | 6 | 13 | 4 rises, 1 seat, 1 turncoat, 4 reversals, 2 deaths, 1 warning, 1 sea beat, 3 friends abroad | 3 (seasons 8 to 10) | 708 |
| 37 | still ruling | 10 | 1 | 5 | 7 | 4 rises, 1 seat, 1 turncoat, 3 reversals, 1 friend abroad | 5 (seasons 15 to 19) | 631 |
| 38 | still ruling | 25 | 8 | 7 | 15 | 6 rises, 1 seat, 2 turncoats, 6 reversals, 1 death, 1 war, 1 contingent, 1 sea beat, 6 friends abroad | 2 (seasons 10 to 11) | 681 |
| 39 | still ruling | 8 | 2 | 5 | 8 | 2 rises, 1 seat, 1 turncoat, 1 reversal, 1 death, 1 sea beat, 1 friend abroad | 5 (seasons 16 to 20) | 614 |
| 40 | still ruling | 17 | 6 | 7 | 14 | 4 rises, 2 seats, 1 turncoat, 3 reversals, 1 war, 2 contingents, 3 sea beats, 1 friend abroad | 3 (seasons 18 to 20) | 702 |
| 41 | still ruling | 17 | 7 | 8 | 9 | 3 rises, 1 seat, 1 turncoat, 4 reversals, 1 war, 7 friends abroad | 2 (seasons 9 to 10) | 619 |
| 42 | still ruling | 16 | 1 | 6 | 13 | 6 rises, 1 seat, 2 turncoats, 3 reversals, 1 death, 1 warning, 1 war, 1 friend abroad | 2 (seasons 3 to 4) | 667 |
| 43 | still ruling | 14 | 3 | 6 | 11 | 4 rises, 1 seat, 1 turncoat, 3 reversals, 1 warning, 1 war, 3 friends abroad | 2 (seasons 3 to 4) | 605 |
| 44 | still ruling | 19 | 6 | 8 | 15 | 3 rises, 2 seats, 1 turncoat, 4 reversals, 2 deaths, 1 war, 3 contingents, 3 friends abroad | 2 (seasons 19 to 20) | 664 |
| 45 | still ruling | 17 | 6 | 9 | 14 | 3 rises, 1 seat, 2 turncoats, 3 reversals, 2 deaths, 2 sea beats, 1 comeback, 3 friends abroad | 2 (seasons 1 to 2) | 687 |
| 46 | still ruling | 19 | 7 | 13 | 14 | 5 rises, 1 seat, 1 turncoat, 2 reversals, 2 deaths, 1 warning, 3 sea beats, 4 friends abroad | 5 (seasons 12 to 16) | 604 |
| 47 | killed in season 6 | 7 | 1 | 7 | 7 | 2 rises, 1 seat, 1 reversal, 1 death, 1 warning, 1 friend abroad | 1 (seasons 1 to 1) | 627 |
| 48 | still ruling | 8 | 1 | 5 | 6 | 3 rises, 3 seats, 1 warning, 1 friend abroad | 6 (seasons 5 to 10) | 624 |
| 49 | still ruling | 10 | 4 | 6 | 9 | 2 rises, 1 seat, 1 turncoat, 2 reversals, 1 sea beat, 3 friends abroad | 4 (seasons 14 to 17) | 607 |
| 50 | still ruling | 13 | 4 | 2 | 10 | 3 rises, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 war, 4 friends abroad | 4 (seasons 4 to 7) | 595 |
| 51 | still ruling | 13 | 4 | 4 | 10 | 2 rises, 1 turncoat, 4 reversals, 1 death, 1 war, 1 sea beat, 3 friends abroad | 3 (seasons 3 to 5) | 576 |
| 52 | still ruling | 8 | 2 | 4 | 7 | 3 rises, 2 seats, 1 war, 2 friends abroad | 5 (seasons 16 to 20) | 605 |
| 53 | in exile at the end | 13 | 4 | 5 | 13 | 3 rises, 2 turncoats, 2 reversals, 1 warning, 1 war, 1 turned battle, 1 contingent, 2 friends abroad | 6 (seasons 15 to 20) | 560 |
| 54 | still ruling | 20 | 7 | 8 | 15 | 2 rises, 2 seats, 1 turncoat, 5 reversals, 3 deaths, 3 sea beats, 1 comeback, 3 friends abroad | 1 (seasons 1 to 1) | 715 |
| 55 | in exile at the end | 15 | 9 | 7 | 8 | 3 rises, 3 reversals, 1 contingent, 1 sea beat, 7 friends abroad | 3 (seasons 6 to 8) | 577 |
| 56 | still ruling | 13 | 4 | 8 | 11 | 3 rises, 2 seats, 1 turncoat, 3 reversals, 1 sea beat, 3 friends abroad | 4 (seasons 14 to 17) | 633 |
| 57 | still ruling | 14 | 4 | 5 | 15 | 2 rises, 1 seat, 3 turncoats, 2 reversals, 1 death, 1 war, 1 contingent, 1 sea beat, 1 comeback, 1 friend abroad | 3 (seasons 13 to 15) | 702 |
| 58 | still ruling | 12 | 5 | 5 | 8 | 4 rises, 1 seat, 1 turncoat, 1 war, 5 friends abroad | 3 (seasons 13 to 15) | 645 |
| 59 | in exile at the end | 11 | 3 | 6 | 8 | 3 rises, 1 seat, 1 turncoat, 3 reversals, 3 friends abroad | 2 (seasons 3 to 4) | 576 |
| 60 | still ruling | 16 | 6 | 6 | 13 | 2 rises, 2 seats, 4 reversals, 1 death, 1 war, 2 contingents, 1 sea beat, 3 friends abroad | 3 (seasons 9 to 11) | 641 |
| 61 | killed in season 8 | 7 | 1 | 7 | 7 | 1 rise, 2 turncoats, 1 reversal, 1 death, 1 warning, 1 friend abroad | 3 (seasons 3 to 5) | 572 |
| 62 | still ruling | 9 | 1 | 7 | 9 | 3 rises, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 friend abroad | 6 (seasons 15 to 20) | 607 |
| 63 | still ruling | 22 | 11 | 10 | 17 | 4 rises, 2 seats, 2 reversals, 2 deaths, 1 war, 1 turned battle, 2 contingents, 3 sea beats, 5 friends abroad | 2 (seasons 12 to 13) | 663 |
| 64 | still ruling | 17 | 10 | 10 | 12 | 4 rises, 1 seat, 1 reversal, 1 warning, 2 contingents, 1 sea beat, 1 comeback, 5 friends abroad, 1 crossing | 2 (seasons 4 to 5) | 636 |
| 65 | still ruling | 19 | 5 | 7 | 10 | 5 rises, 1 seat, 7 reversals, 1 warning, 1 contingent, 1 sea beat, 3 friends abroad | 4 (seasons 5 to 8) | 631 |
| 66 | still ruling | 10 | 3 | 4 | 10 | 3 rises, 1 seat, 1 turncoat, 1 warning, 1 war, 1 contingent, 1 sea beat, 1 friend abroad | 4 (seasons 3 to 6) | 680 |
| 67 | still ruling | 17 | 5 | 8 | 11 | 4 rises, 4 seats, 3 reversals, 1 death, 1 contingent, 3 sea beats, 1 friend abroad | 2 (seasons 3 to 4) | 656 |
| 68 | still ruling | 10 | 2 | 6 | 9 | 3 rises, 1 seat, 1 turncoat, 3 reversals, 1 sea beat, 1 friend abroad | 6 (seasons 15 to 20) | 652 |
| 69 | still ruling | 17 | 8 | 4 | 13 | 4 rises, 1 seat, 1 turncoat, 3 reversals, 1 turned battle, 2 contingents, 1 sea beat, 4 friends abroad | 4 (seasons 5 to 8) | 631 |
| 70 | still ruling | 18 | 5 | 7 | 14 | 2 rises, 4 seats, 4 turncoats, 2 reversals, 1 warning, 1 sea beat, 3 friends abroad, 1 crossing | 3 (seasons 18 to 20) | 735 |
| 71 | killed in season 6 | 5 | 1 | 5 | 5 | 2 rises, 1 death, 1 warning, 1 friend abroad | 1 (seasons 1 to 1) | 585 |
| 72 | still ruling | 10 | 3 | 4 | 10 | 2 rises, 2 turncoats, 2 reversals, 1 war, 3 friends abroad | 4 (seasons 4 to 7) | 580 |
| 73 | still ruling | 16 | 4 | 5 | 12 | 3 rises, 2 seats, 1 turncoat, 5 reversals, 1 war, 1 contingent, 2 sea beats, 1 friend abroad | 1 (seasons 1 to 1) | 666 |
| 74 | killed in season 8 | 9 | 2 | 9 | 9 | 3 rises, 1 seat, 1 turncoat, 1 death, 1 warning, 2 friends abroad | 1 (seasons 1 to 1) | 599 |
| 75 | still ruling | 23 | 10 | 8 | 11 | 6 rises, 2 seats, 5 reversals, 1 contingent, 2 sea beats, 7 friends abroad | 2 (seasons 5 to 6) | 627 |
| 76 | still ruling | 21 | 9 | 9 | 11 | 4 rises, 1 seat, 1 turncoat, 5 reversals, 1 death, 1 sea beat, 8 friends abroad | 3 (seasons 18 to 20) | 587 |
| 77 | still ruling | 17 | 6 | 6 | 15 | 3 rises, 2 seats, 2 turncoats, 2 reversals, 1 warning, 1 war, 1 contingent, 2 sea beats, 3 friends abroad | 3 (seasons 10 to 12) | 663 |
| 78 | still ruling | 16 | 4 | 6 | 11 | 2 rises, 1 seat, 1 turncoat, 7 reversals, 1 war, 1 sea beat, 3 friends abroad | 2 (seasons 8 to 9) | 583 |
| 79 | still ruling | 8 | 3 | 4 | 8 | 1 rise, 1 seat, 2 reversals, 1 death, 1 comeback, 2 friends abroad | 5 (seasons 7 to 11) | 593 |
| 80 | in exile at the end | 10 | 1 | 3 | 6 | 1 rise, 2 seats, 6 reversals, 1 friend abroad | 3 (seasons 3 to 5) | 548 |
| 81 | still ruling | 8 | 2 | 3 | 8 | 2 rises, 2 deaths, 1 warning, 1 exile, 1 sea beat, 1 friend abroad | 8 (seasons 4 to 11) | 521 |
| 82 | still ruling | 15 | 7 | 6 | 13 | 1 rise, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 warning, 1 war, 2 contingents, 1 sea beat, 4 friends abroad | 3 (seasons 18 to 20) | 624 |
| 83 | still ruling | 13 | 3 | 9 | 12 | 2 rises, 2 seats, 1 turncoat, 3 reversals, 1 warning, 1 exile, 3 friends abroad | 3 (seasons 11 to 13) | 521 |
| 84 | still ruling | 15 | 6 | 7 | 13 | 2 rises, 2 seats, 2 reversals, 2 deaths, 1 war, 2 contingents, 4 friends abroad | 2 (seasons 16 to 17) | 629 |
| 85 | still ruling | 15 | 5 | 5 | 12 | 3 rises, 2 seats, 1 turncoat, 3 reversals, 1 war, 1 sea beat, 4 friends abroad | 2 (seasons 9 to 10) | 604 |
| 86 | in exile at the end | 8 | 1 | 5 | 6 | 4 rises, 1 seat, 2 reversals, 1 friend abroad | 5 (seasons 16 to 20) | 587 |
| 87 | still ruling | 17 | 11 | 6 | 12 | 2 rises, 2 seats, 1 reversal, 1 warning, 3 contingents, 1 sea beat, 6 friends abroad, 1 crossing | 3 (seasons 17 to 19) | 660 |
| 88 | still ruling | 18 | 5 | 7 | 13 | 4 rises, 3 seats, 4 reversals, 1 death, 1 war, 2 contingents, 1 sea beat, 1 comeback, 1 friend abroad | 1 (seasons 1 to 1) | 624 |
| 89 | still ruling | 15 | 6 | 7 | 12 | 2 rises, 2 seats, 1 turncoat, 3 reversals, 1 death, 1 sea beat, 5 friends abroad | 2 (seasons 7 to 8) | 571 |
| 90 | still ruling | 19 | 9 | 10 | 9 | 4 rises, 1 turncoat, 5 reversals, 7 sea beats, 1 friend abroad, 1 crossing | 3 (seasons 3 to 5) | 730 |
| 91 | still ruling | 19 | 8 | 5 | 12 | 5 rises, 1 seat, 3 reversals, 1 death, 1 war, 1 contingent, 2 sea beats, 5 friends abroad | 4 (seasons 5 to 8) | 636 |
| 92 | still ruling | 12 | 2 | 5 | 11 | 3 rises, 2 seats, 1 turncoat, 2 reversals, 1 death, 1 war, 1 sea beat, 1 friend abroad | 3 (seasons 9 to 11) | 659 |
| 93 | still ruling | 17 | 5 | 7 | 14 | 3 rises, 2 seats, 1 turncoat, 4 reversals, 1 warning, 1 war, 2 sea beats, 3 friends abroad | 2 (seasons 10 to 11) | 618 |
| 94 | still ruling | 13 | 2 | 7 | 10 | 3 rises, 2 seats, 1 turncoat, 4 reversals, 1 death, 1 sea beat, 1 friend abroad | 2 (seasons 3 to 4) | 636 |
| 95 | still ruling | 17 | 7 | 7 | 10 | 1 rise, 1 seat, 2 turncoats, 4 reversals, 1 warning, 1 war, 7 friends abroad | 2 (seasons 9 to 10) | 666 |
| 96 | still ruling | 12 | 1 | 7 | 8 | 3 rises, 1 seat, 1 turncoat, 6 reversals, 1 friend abroad | 3 (seasons 18 to 20) | 561 |
| 97 | still ruling | 17 | 7 | 7 | 10 | 5 rises, 1 seat, 3 reversals, 1 death, 1 turned battle, 1 sea beat, 5 friends abroad | 2 (seasons 3 to 4) | 631 |
| 98 | still ruling | 10 | 1 | 4 | 8 | 4 rises, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 friend abroad | 5 (seasons 14 to 18) | 620 |
| 99 | still ruling | 16 | 9 | 13 | 11 | 2 rises, 1 seat, 1 turncoat, 3 reversals, 1 contingent, 5 sea beats, 3 friends abroad | 4 (seasons 17 to 20) | 620 |
| 100 | still ruling | 18 | 8 | 6 | 12 | 2 rises, 6 reversals, 1 death, 1 war, 3 contingents, 2 sea beats, 3 friends abroad | 4 (seasons 3 to 6) | 694 |
| 101 | still ruling | 20 | 6 | 6 | 15 | 4 rises, 2 seats, 1 turncoat, 4 reversals, 2 warnings, 1 war, 3 sea beats, 3 friends abroad | 2 (seasons 9 to 10) | 613 |
| 102 | still ruling | 9 | 2 | 6 | 9 | 3 rises, 1 seat, 1 turncoat, 1 reversal, 1 death, 1 sea beat, 1 friend abroad | 5 (seasons 13 to 17) | 585 |
| 103 | in exile at the end | 11 | 1 | 5 | 10 | 5 rises, 2 turncoats, 1 reversal, 1 warning, 1 war, 1 friend abroad | 5 (seasons 16 to 20) | 571 |
| 104 | still ruling | 13 | 2 | 7 | 10 | 4 rises, 3 seats, 1 turncoat, 2 reversals, 1 death, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 641 |
| 105 | in exile at the end | 14 | 3 | 5 | 14 | 2 rises, 2 seats, 1 turncoat, 2 reversals, 1 death, 2 warnings, 1 war, 1 sea beat, 2 friends abroad | 5 (seasons 15 to 19) | 569 |
| 106 | still ruling | 23 | 10 | 10 | 15 | 3 rises, 2 seats, 1 turncoat, 4 reversals, 2 deaths, 1 war, 2 sea beats, 8 friends abroad | 1 (seasons 1 to 1) | 610 |
| 107 | still ruling | 10 | 2 | 7 | 8 | 2 rises, 1 seat, 1 turncoat, 4 reversals, 1 sea beat, 1 friend abroad | 4 (seasons 11 to 14) | 619 |
| 108 | still ruling | 27 | 12 | 8 | 15 | 5 rises, 7 reversals, 2 deaths, 1 war, 4 contingents, 2 sea beats, 1 comeback, 5 friends abroad | 1 (seasons 1 to 1) | 656 |
| 109 | killed in season 15 | 21 | 8 | 8 | 17 | 4 rises, 2 seats, 1 turncoat, 3 reversals, 1 death, 2 warnings, 3 contingents, 1 sea beat, 3 friends abroad, 1 crossing | 1 (seasons 1 to 1) | 661 |
| 110 | still ruling | 17 | 5 | 10 | 13 | 3 rises, 3 seats, 2 turncoats, 3 reversals, 1 war, 5 friends abroad | 4 (seasons 10 to 13) | 644 |
| 111 | still ruling | 15 | 7 | 7 | 9 | 2 rises, 1 seat, 1 turncoat, 3 reversals, 1 war, 7 friends abroad | 2 (seasons 19 to 20) | 599 |
| 112 | still ruling | 16 | 9 | 4 | 13 | 1 rise, 3 seats, 1 turncoat, 2 reversals, 3 contingents, 1 sea beat, 3 friends abroad, 2 crossings | 5 (seasons 16 to 20) | 642 |
| 113 | still ruling | 13 | 6 | 8 | 12 | 3 rises, 1 seat, 1 reversal, 1 death, 1 war, 2 contingents, 2 sea beats, 2 friends abroad | 4 (seasons 4 to 7) | 648 |
| 114 | still ruling | 5 | 2 | 3 | 5 | 1 rise, 2 reversals, 1 sea beat, 1 friend abroad | 6 (seasons 7 to 12) | 581 |
| 115 | still ruling | 14 | 4 | 5 | 11 | 4 rises, 2 seats, 1 turncoat, 1 reversal, 1 death, 1 war, 1 sea beat, 3 friends abroad | 3 (seasons 14 to 16) | 607 |
| 116 | killed in season 20 | 15 | 5 | 8 | 13 | 3 rises, 1 turncoat, 3 reversals, 1 death, 1 warning, 1 war, 1 turned battle, 1 sea beat, 3 friends abroad | 2 (seasons 8 to 9) | 651 |
| 117 | in exile at the end | 16 | 6 | 10 | 11 | 5 rises, 1 seat, 3 reversals, 1 warning, 2 sea beats, 3 friends abroad, 1 crossing | 6 (seasons 15 to 20) | 629 |
| 118 | still ruling | 11 | 2 | 4 | 10 | 4 rises, 1 seat, 1 turncoat, 1 reversal, 1 death, 1 war, 1 comeback, 1 friend abroad | 3 (seasons 5 to 7) | 634 |
| 119 | still ruling | 12 | 5 | 4 | 8 | 2 rises, 5 reversals, 1 contingent, 1 sea beat, 3 friends abroad | 4 (seasons 4 to 7) | 663 |
| 120 | still ruling | 12 | 4 | 9 | 9 | 5 rises, 1 seat, 1 turncoat, 1 death, 1 sea beat, 3 friends abroad | 4 (seasons 16 to 19) | 602 |
| 121 | still ruling | 13 | 4 | 7 | 9 | 4 rises, 2 seats, 2 reversals, 1 death, 4 friends abroad | 4 (seasons 17 to 20) | 611 |
| 122 | still ruling | 19 | 6 | 6 | 17 | 5 rises, 2 seats, 2 turncoats, 1 reversal, 2 warnings, 1 war, 2 sea beats, 1 comeback, 3 friends abroad | 2 (seasons 18 to 19) | 677 |
| 123 | killed in season 16 | 19 | 5 | 8 | 17 | 2 rises, 2 seats, 2 turncoats, 5 reversals, 1 death, 1 warning, 1 war, 2 contingents, 2 sea beats, 1 friend abroad | 3 (seasons 12 to 14) | 721 |
| 124 | still ruling | 14 | 2 | 8 | 9 | 4 rises, 1 seat, 1 turncoat, 5 reversals, 1 war, 1 contingent, 1 friend abroad | 2 (seasons 19 to 20) | 632 |
| 125 | still ruling | 14 | 3 | 8 | 8 | 6 rises, 3 seats, 1 reversal, 1 warning, 3 friends abroad | 2 (seasons 12 to 13) | 621 |
| 126 | still ruling | 16 | 6 | 7 | 12 | 2 rises, 3 turncoats, 3 reversals, 1 warning, 1 war, 1 contingent, 5 friends abroad | 2 (seasons 10 to 11) | 626 |
| 127 | killed in season 12 | 12 | 3 | 9 | 10 | 4 rises, 1 turncoat, 2 reversals, 1 death, 1 warning, 3 friends abroad | 3 (seasons 8 to 10) | 603 |
| 128 | still ruling | 17 | 5 | 6 | 13 | 2 rises, 2 seats, 1 turncoat, 5 reversals, 2 deaths, 1 sea beat, 1 comeback, 3 friends abroad | 3 (seasons 18 to 20) | 626 |
| 129 | still ruling | 18 | 6 | 9 | 14 | 4 rises, 1 seat, 1 turncoat, 4 reversals, 2 deaths, 2 contingents, 1 sea beat, 3 friends abroad | 3 (seasons 17 to 19) | 686 |
| 130 | still ruling | 9 | 2 | 4 | 9 | 2 rises, 2 seats, 1 turncoat, 1 reversal, 1 war, 1 contingent, 1 friend abroad | 6 (seasons 15 to 20) | 674 |
| 131 | still ruling | 26 | 9 | 9 | 17 | 6 rises, 4 seats, 1 turncoat, 4 reversals, 2 warnings, 3 contingents, 3 sea beats, 1 comeback, 1 friend abroad, 1 crossing | 2 (seasons 1 to 2) | 681 |
| 132 | still ruling | 11 | 3 | 5 | 12 | 2 rises, 1 seat, 2 turncoats, 1 reversal, 1 death, 1 war, 1 sea beat, 1 friend abroad, 1 crossing | 3 (seasons 12 to 14) | 688 |
| 133 | still ruling | 16 | 7 | 4 | 12 | 4 rises, 1 seat, 1 turncoat, 2 reversals, 1 war, 2 sea beats, 5 friends abroad | 6 (seasons 4 to 9) | 658 |
| 134 | in exile at the end | 11 | 2 | 7 | 9 | 4 rises, 1 turncoat, 3 reversals, 1 warning, 1 turned battle, 1 friend abroad | 8 (seasons 13 to 20) | 522 |
| 135 | still ruling | 10 | 1 | 6 | 10 | 2 rises, 3 seats, 2 turncoats, 2 deaths, 1 friend abroad | 2 (seasons 3 to 4) | 654 |
| 136 | still ruling | 27 | 14 | 9 | 12 | 5 rises, 1 seat, 5 reversals, 1 death, 1 war, 5 sea beats, 1 comeback, 8 friends abroad | 1 (seasons 1 to 1) | 695 |
| 137 | still ruling | 19 | 9 | 14 | 14 | 1 rise, 4 turncoats, 4 reversals, 1 warning, 3 contingents, 2 sea beats, 3 friends abroad, 1 crossing | 4 (seasons 12 to 15) | 635 |
| 138 | still ruling | 12 | 3 | 2 | 10 | 1 rise, 2 seats, 1 turncoat, 3 reversals, 1 warning, 1 war, 3 friends abroad | 6 (seasons 6 to 11) | 620 |
| 139 | still ruling | 12 | 2 | 7 | 11 | 2 rises, 2 seats, 3 reversals, 1 death, 1 warning, 1 war, 1 sea beat, 1 friend abroad | 3 (seasons 15 to 17) | 657 |
| 140 | still ruling | 16 | 7 | 4 | 14 | 1 rise, 1 seat, 1 turncoat, 3 reversals, 1 death, 1 warning, 1 war, 1 contingent, 2 sea beats, 3 friends abroad, 1 crossing | 2 (seasons 1 to 2) | 693 |
| 141 | still ruling | 12 | 4 | 5 | 10 | 3 rises, 1 seat, 1 turncoat, 3 reversals, 1 sea beat, 3 friends abroad | 3 (seasons 4 to 6) | 617 |
| 142 | still ruling | 19 | 6 | 7 | 12 | 3 rises, 2 seats, 6 reversals, 1 death, 1 war, 3 sea beats, 3 friends abroad | 1 (seasons 1 to 1) | 697 |
| 143 | still ruling | 19 | 9 | 12 | 14 | 1 rise, 1 seat, 2 turncoats, 1 reversal, 1 death, 2 warnings, 1 war, 1 exile, 1 sea beat, 1 comeback, 7 friends abroad | 5 (seasons 14 to 18) | 636 |
| 144 | killed in season 19 | 14 | 3 | 7 | 11 | 4 rises, 2 seats, 3 reversals, 1 death, 1 warning, 2 sea beats, 1 friend abroad | 2 (seasons 7 to 8) | 661 |
| 145 | killed in season 9 | 6 | 1 | 6 | 6 | 1 rise, 1 seat, 1 reversal, 1 death, 1 warning, 1 friend abroad | 3 (seasons 1 to 3) | 714 |
| 146 | still ruling | 12 | 5 | 4 | 9 | 2 rises, 1 seat, 2 turncoats, 1 reversal, 1 war, 5 friends abroad | 4 (seasons 4 to 7) | 623 |
| 147 | still ruling | 14 | 3 | 4 | 11 | 2 rises, 2 seats, 5 reversals, 1 warning, 1 war, 2 sea beats, 1 friend abroad | 2 (seasons 6 to 7) | 631 |
| 148 | still ruling | 11 | 2 | 5 | 7 | 2 rises, 1 seat, 6 reversals, 1 sea beat, 1 friend abroad | 2 (seasons 3 to 4) | 564 |
| 149 | still ruling | 22 | 10 | 9 | 14 | 1 rise, 7 reversals, 2 deaths, 1 warning, 1 war, 3 contingents, 3 sea beats, 3 friends abroad, 1 crossing | 4 (seasons 6 to 9) | 684 |
| 150 | still ruling | 15 | 5 | 5 | 10 | 5 rises, 1 seat, 1 turncoat, 2 reversals, 1 war, 5 friends abroad | 3 (seasons 6 to 8) | 662 |

## The patron

| Seed | Ended | Beats | War beats | First ten seasons | Story score | Kinds | Longest quiet | Words a season |
| ---: | --- | ---: | ---: | ---: | ---: | --- | --- | ---: |
| 1 | still ruling | 25 | 11 | 7 | 18 | 2 rises, 2 seats, 2 turncoats, 6 reversals, 1 death, 1 warning, 3 contingents, 3 sea beats, 1 comeback, 3 friends abroad, 1 crossing | 2 (seasons 13 to 14) | 655 |
| 2 | still ruling | 22 | 6 | 6 | 14 | 5 rises, 1 seat, 1 turncoat, 7 reversals, 1 warning, 1 war, 2 contingents, 1 sea beat, 3 friends abroad | 2 (seasons 6 to 7) | 656 |
| 3 | still ruling | 12 | 1 | 5 | 9 | 4 rises, 2 seats, 1 turncoat, 4 reversals, 1 friend abroad | 3 (seasons 8 to 10) | 605 |
| 4 | still ruling | 15 | 3 | 11 | 14 | 3 rises, 2 seats, 2 turncoats, 4 reversals, 1 war, 2 sea beats, 1 friend abroad | 4 (seasons 13 to 16) | 645 |
| 5 | still ruling | 19 | 4 | 7 | 15 | 3 rises, 2 seats, 2 turncoats, 5 reversals, 1 death, 1 warning, 1 war, 3 friends abroad, 1 crossing | 2 (seasons 9 to 10) | 647 |
| 6 | still ruling | 21 | 7 | 8 | 14 | 3 rises, 3 seats, 1 turncoat, 5 reversals, 2 deaths, 1 sea beat, 1 comeback, 5 friends abroad | 1 (seasons 6 to 6) | 607 |
| 7 | still ruling | 16 | 5 | 7 | 11 | 5 rises, 1 seat, 1 turncoat, 3 reversals, 1 death, 1 comeback, 4 friends abroad | 4 (seasons 8 to 11) | 582 |
| 8 | still ruling | 19 | 6 | 8 | 14 | 1 rise, 3 seats, 1 turncoat, 5 reversals, 1 death, 1 warning, 1 war, 2 contingents, 1 sea beat, 3 friends abroad | 2 (seasons 6 to 7) | 660 |
| 9 | still ruling | 15 | 1 | 7 | 12 | 5 rises, 2 seats, 2 turncoats, 3 reversals, 2 warnings, 1 friend abroad | 3 (seasons 18 to 20) | 661 |
| 10 | still ruling | 13 | 3 | 5 | 9 | 2 rises, 2 seats, 5 reversals, 1 death, 3 friends abroad | 3 (seasons 18 to 20) | 575 |
| 11 | killed in season 17 | 10 | 2 | 5 | 9 | 4 rises, 1 turncoat, 1 reversal, 1 death, 1 warning, 1 sea beat, 1 friend abroad | 4 (seasons 9 to 12) | 626 |
| 12 | still ruling | 21 | 11 | 8 | 16 | 2 rises, 2 seats, 1 turncoat, 3 reversals, 1 death, 1 war, 1 contingent, 4 sea beats, 5 friends abroad, 1 crossing | 2 (seasons 1 to 2) | 628 |
| 13 | still ruling | 19 | 9 | 9 | 13 | 1 rise, 1 seat, 6 reversals, 1 death, 1 warning, 3 contingents, 2 sea beats, 3 friends abroad, 1 crossing | 3 (seasons 16 to 18) | 635 |
| 14 | in exile at the end | 8 | 2 | 5 | 8 | 2 rises, 2 seats, 1 death, 1 war, 1 comeback, 1 friend abroad | 3 (seasons 6 to 8) | 595 |
| 15 | killed in season 6 | 4 | 1 | 4 | 4 | 1 rise, 1 death, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 551 |
| 16 | still ruling | 15 | 2 | 7 | 12 | 3 rises, 1 seat, 2 turncoats, 6 reversals, 1 war, 1 sea beat, 1 friend abroad | 3 (seasons 18 to 20) | 646 |
| 17 | still ruling | 22 | 7 | 8 | 13 | 3 rises, 4 seats, 6 reversals, 1 death, 1 war, 1 turned battle, 1 contingent, 4 sea beats, 1 friend abroad | 2 (seasons 4 to 5) | 720 |
| 18 | still ruling | 20 | 11 | 8 | 14 | 3 rises, 1 turncoat, 4 reversals, 1 warning, 2 contingents, 2 sea beats, 1 comeback, 5 friends abroad, 1 crossing | 2 (seasons 1 to 2) | 622 |
| 19 | still ruling | 11 | 4 | 6 | 9 | 2 rises, 1 seat, 3 reversals, 1 war, 3 friends abroad, 1 crossing | 3 (seasons 16 to 18) | 652 |
| 20 | still ruling | 14 | 1 | 10 | 10 | 3 rises, 3 seats, 1 turncoat, 5 reversals, 1 exile, 1 friend abroad | 4 (seasons 16 to 19) | 541 |
| 21 | still ruling | 15 | 2 | 4 | 10 | 3 rises, 1 seat, 1 turncoat, 7 reversals, 1 death, 1 comeback, 1 friend abroad | 3 (seasons 8 to 10) | 644 |
| 22 | still ruling | 17 | 6 | 9 | 13 | 3 rises, 2 seats, 1 turncoat, 3 reversals, 1 death, 1 warning, 1 sea beat, 5 friends abroad | 3 (seasons 11 to 13) | 596 |
| 23 | still ruling | 19 | 4 | 9 | 14 | 5 rises, 2 seats, 2 turncoats, 5 reversals, 1 death, 1 sea beat, 3 friends abroad | 2 (seasons 7 to 8) | 608 |
| 24 | still ruling | 17 | 8 | 6 | 10 | 4 rises, 4 reversals, 1 death, 2 contingents, 1 sea beat, 5 friends abroad | 3 (seasons 4 to 6) | 620 |
| 25 | still ruling | 12 | 4 | 8 | 8 | 1 rise, 1 seat, 6 reversals, 1 contingent, 1 sea beat, 1 friend abroad, 1 crossing | 6 (seasons 15 to 20) | 655 |
| 26 | still ruling | 13 | 5 | 6 | 9 | 3 rises, 2 seats, 1 reversal, 2 deaths, 5 friends abroad | 3 (seasons 15 to 17) | 554 |
| 27 | in exile at the end | 16 | 4 | 7 | 10 | 5 rises, 2 seats, 4 reversals, 1 war, 1 sea beat, 3 friends abroad | 3 (seasons 4 to 6) | 587 |
| 28 | still ruling | 16 | 5 | 7 | 10 | 2 rises, 1 seat, 7 reversals, 1 death, 2 sea beats, 3 friends abroad | 3 (seasons 16 to 18) | 552 |
| 29 | still ruling | 20 | 6 | 10 | 12 | 3 rises, 2 seats, 1 turncoat, 7 reversals, 1 exile, 1 contingent, 5 friends abroad | 1 (seasons 1 to 1) | 623 |
| 30 | still ruling | 9 | 3 | 5 | 9 | 2 rises, 2 seats, 1 turncoat, 1 reversal, 3 friends abroad | 4 (seasons 4 to 7) | 532 |
| 31 | still ruling | 17 | 6 | 7 | 13 | 3 rises, 1 seat, 2 turncoats, 4 reversals, 1 war, 1 sea beat, 5 friends abroad | 2 (seasons 1 to 2) | 616 |
| 32 | still ruling | 11 | 1 | 4 | 10 | 4 rises, 1 seat, 1 turncoat, 1 reversal, 2 warnings, 1 war, 1 friend abroad | 3 (seasons 4 to 6) | 622 |
| 33 | in exile at the end | 16 | 1 | 8 | 10 | 3 rises, 3 seats, 1 turncoat, 7 reversals, 1 death, 1 friend abroad | 3 (seasons 18 to 20) | 600 |
| 34 | still ruling | 15 | 5 | 6 | 10 | 2 rises, 1 seat, 1 turncoat, 5 reversals, 1 war, 5 friends abroad | 4 (seasons 17 to 20) | 619 |
| 35 | still ruling | 11 | 3 | 4 | 9 | 1 rise, 4 seats, 1 turncoat, 1 reversal, 1 warning, 3 friends abroad | 3 (seasons 3 to 5) | 650 |
| 36 | still ruling | 13 | 3 | 4 | 9 | 3 rises, 1 turncoat, 5 reversals, 1 war, 3 friends abroad | 4 (seasons 8 to 11) | 665 |
| 37 | still ruling | 11 | 6 | 4 | 10 | 2 rises, 1 turncoat, 1 reversal, 1 warning, 1 contingent, 2 sea beats, 3 friends abroad | 3 (seasons 4 to 6) | 622 |
| 38 | still ruling | 13 | 4 | 8 | 10 | 3 rises, 1 seat, 4 reversals, 1 death, 2 sea beats, 2 friends abroad | 3 (seasons 18 to 20) | 598 |
| 39 | still ruling | 18 | 5 | 7 | 12 | 2 rises, 1 seat, 1 turncoat, 7 reversals, 1 death, 1 war, 1 sea beat, 1 comeback, 3 friends abroad | 2 (seasons 1 to 2) | 608 |
| 40 | still ruling | 12 | 3 | 6 | 12 | 3 rises, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 war, 2 contingents, 1 friend abroad | 5 (seasons 13 to 17) | 611 |
| 41 | still ruling | 10 | 1 | 7 | 9 | 1 rise, 2 seats, 1 turncoat, 4 reversals, 1 death, 1 friend abroad | 4 (seasons 14 to 17) | 619 |
| 42 | still ruling | 11 | 2 | 4 | 8 | 3 rises, 3 seats, 3 reversals, 1 sea beat, 1 friend abroad | 3 (seasons 3 to 5) | 603 |
| 43 | still ruling | 20 | 5 | 11 | 11 | 6 rises, 1 seat, 6 reversals, 2 deaths, 1 contingent, 1 sea beat, 3 friends abroad | 2 (seasons 13 to 14) | 664 |
| 44 | in exile at the end | 11 | 1 | 9 | 10 | 3 rises, 3 seats, 2 turncoats, 1 reversal, 1 warning, 1 friend abroad | 4 (seasons 13 to 16) | 526 |
| 45 | still ruling | 11 | 6 | 6 | 10 | 1 seat, 1 turncoat, 2 reversals, 1 war, 1 contingent, 2 sea beats, 3 friends abroad | 6 (seasons 15 to 20) | 670 |
| 46 | still ruling | 18 | 5 | 9 | 13 | 3 rises, 1 seat, 2 turncoats, 5 reversals, 1 death, 1 warning, 1 sea beat, 4 friends abroad | 3 (seasons 7 to 9) | 626 |
| 47 | still ruling | 24 | 10 | 9 | 14 | 4 rises, 2 seats, 1 turncoat, 7 reversals, 1 turned battle, 1 contingent, 5 sea beats, 3 friends abroad | 1 (seasons 1 to 1) | 623 |
| 48 | still ruling | 15 | 6 | 7 | 10 | 4 rises, 2 seats, 3 reversals, 2 sea beats, 4 friends abroad | 3 (seasons 18 to 20) | 580 |
| 49 | in exile at the end | 15 | 3 | 10 | 12 | 4 rises, 1 seat, 1 turncoat, 4 reversals, 1 death, 1 warning, 1 sea beat, 1 comeback, 1 friend abroad | 6 (seasons 15 to 20) | 527 |
| 50 | killed in season 15 | 7 | 3 | 6 | 6 | 3 reversals, 1 death, 1 sea beat, 2 friends abroad | 4 (seasons 11 to 14) | 503 |
| 51 | killed in season 14 | 10 | 3 | 6 | 9 | 1 rise, 1 seat, 1 turncoat, 2 reversals, 1 death, 1 warning, 3 friends abroad | 2 (seasons 6 to 7) | 630 |
| 52 | still ruling | 11 | 1 | 7 | 9 | 3 rises, 4 seats, 1 turncoat, 2 reversals, 1 friend abroad | 2 (seasons 9 to 10) | 627 |
| 53 | still ruling | 19 | 7 | 8 | 14 | 2 rises, 3 seats, 4 reversals, 2 deaths, 1 war, 1 turned battle, 1 sea beat, 1 comeback, 4 friends abroad | 2 (seasons 5 to 6) | 623 |
| 54 | still ruling | 20 | 8 | 9 | 15 | 4 rises, 2 seats, 1 turncoat, 3 reversals, 1 death, 1 war, 2 contingents, 1 sea beat, 5 friends abroad | 1 (seasons 1 to 1) | 642 |
| 55 | still ruling | 13 | 2 | 9 | 11 | 2 rises, 1 seat, 2 turncoats, 6 reversals, 1 sea beat, 1 friend abroad | 3 (seasons 12 to 14) | 669 |
| 56 | still ruling | 21 | 7 | 8 | 14 | 2 rises, 2 seats, 7 reversals, 2 deaths, 1 war, 1 contingent, 2 sea beats, 4 friends abroad | 2 (seasons 1 to 2) | 661 |
| 57 | still ruling | 9 | 3 | 4 | 8 | 1 rise, 2 reversals, 2 deaths, 1 war, 3 friends abroad | 5 (seasons 10 to 14) | 555 |
| 58 | in exile at the end | 11 | 3 | 8 | 10 | 3 rises, 1 seat, 2 reversals, 2 deaths, 1 sea beat, 1 comeback, 1 friend abroad | 5 (seasons 12 to 16) | 480 |
| 59 | still ruling | 15 | 2 | 7 | 11 | 2 rises, 2 seats, 1 turncoat, 7 reversals, 1 death, 1 sea beat, 1 friend abroad | 2 (seasons 3 to 4) | 600 |
| 60 | still ruling | 18 | 3 | 7 | 11 | 3 rises, 4 seats, 5 reversals, 2 deaths, 1 war, 3 friends abroad | 2 (seasons 12 to 13) | 631 |
| 61 | still ruling | 13 | 1 | 4 | 9 | 5 rises, 1 seat, 1 turncoat, 4 reversals, 1 warning, 1 friend abroad | 2 (seasons 6 to 7) | 593 |
| 62 | still ruling | 12 | 3 | 6 | 11 | 1 rise, 3 seats, 2 turncoats, 2 reversals, 1 war, 3 friends abroad | 5 (seasons 16 to 20) | 609 |
| 63 | still ruling | 18 | 5 | 10 | 14 | 2 rises, 1 seat, 2 turncoats, 6 reversals, 1 warning, 1 war, 2 sea beats, 3 friends abroad | 2 (seasons 16 to 17) | 622 |
| 64 | still ruling | 13 | 4 | 10 | 12 | 3 rises, 2 seats, 1 turncoat, 2 reversals, 1 war, 1 sea beat, 3 friends abroad | 7 (seasons 14 to 20) | 605 |
| 65 | still ruling | 21 | 7 | 13 | 16 | 3 rises, 1 seat, 1 turncoat, 6 reversals, 2 deaths, 1 warning, 3 contingents, 2 sea beats, 1 friend abroad, 1 crossing | 2 (seasons 15 to 16) | 595 |
| 66 | still ruling | 13 | 2 | 6 | 10 | 1 rise, 1 seat, 2 turncoats, 5 reversals, 2 deaths, 2 friends abroad | 2 (seasons 5 to 6) | 590 |
| 67 | still ruling | 16 | 4 | 9 | 13 | 3 rises, 2 seats, 1 turncoat, 5 reversals, 1 warning, 1 contingent, 1 sea beat, 1 friend abroad, 1 crossing | 2 (seasons 3 to 4) | 677 |
| 68 | still ruling | 12 | 2 | 5 | 9 | 3 rises, 1 seat, 1 turncoat, 4 reversals, 1 death, 1 sea beat, 1 friend abroad | 2 (seasons 4 to 5) | 580 |
| 69 | still ruling | 20 | 8 | 8 | 13 | 4 rises, 2 seats, 4 reversals, 1 death, 1 war, 2 contingents, 1 sea beat, 5 friends abroad | 2 (seasons 18 to 19) | 637 |
| 70 | still ruling | 14 | 2 | 6 | 10 | 1 rise, 5 seats, 1 turncoat, 3 reversals, 1 death, 1 war, 1 sea beat, 1 friend abroad | 3 (seasons 8 to 10) | 637 |
| 71 | still ruling | 16 | 4 | 6 | 14 | 3 rises, 3 seats, 1 turncoat, 3 reversals, 1 death, 1 war, 2 sea beats, 1 comeback, 1 friend abroad | 2 (seasons 6 to 7) | 642 |
| 72 | still ruling | 13 | 2 | 3 | 7 | 7 rises, 1 seat, 3 reversals, 1 sea beat, 1 friend abroad | 6 (seasons 5 to 10) | 570 |
| 73 | still ruling | 12 | 3 | 4 | 9 | 1 rise, 2 seats, 1 turncoat, 4 reversals, 1 war, 3 friends abroad | 3 (seasons 15 to 17) | 567 |
| 74 | still ruling | 24 | 2 | 10 | 15 | 9 rises, 3 seats, 1 turncoat, 6 reversals, 2 deaths, 1 war, 1 turned battle, 1 friend abroad | 2 (seasons 16 to 17) | 646 |
| 75 | still ruling | 23 | 4 | 8 | 16 | 5 rises, 4 seats, 2 turncoats, 6 reversals, 1 death, 1 war, 2 sea beats, 2 friends abroad | 1 (seasons 3 to 3) | 656 |
| 76 | in exile at the end | 18 | 4 | 10 | 11 | 5 rises, 2 seats, 5 reversals, 1 warning, 1 war, 1 sea beat, 3 friends abroad | 2 (seasons 19 to 20) | 608 |
| 77 | still ruling | 12 | 2 | 6 | 11 | 2 rises, 2 seats, 2 turncoats, 3 reversals, 1 war, 1 sea beat, 1 friend abroad | 2 (seasons 4 to 5) | 589 |
| 78 | still ruling | 16 | 4 | 8 | 11 | 4 rises, 2 seats, 1 turncoat, 5 reversals, 1 sea beat, 3 friends abroad | 2 (seasons 6 to 7) | 527 |
| 79 | killed in season 6 | 6 | 0 | 6 | 6 | 1 rise, 2 seats, 1 reversal, 1 death, 1 warning | 2 (seasons 1 to 2) | 668 |
| 80 | killed in season 11 | 14 | 4 | 10 | 10 | 3 rises, 1 seat, 4 reversals, 1 death, 1 warning, 1 sea beat, 3 friends abroad | 1 (seasons 1 to 1) | 690 |
| 81 | killed in season 15 | 22 | 10 | 7 | 15 | 4 rises, 1 seat, 3 reversals, 1 death, 3 warnings, 2 contingents, 2 sea beats, 5 friends abroad, 1 crossing | 2 (seasons 4 to 5) | 731 |
| 82 | still ruling | 16 | 4 | 6 | 11 | 4 rises, 4 seats, 1 turncoat, 3 reversals, 1 sea beat, 3 friends abroad | 2 (seasons 5 to 6) | 622 |
| 83 | still ruling | 18 | 4 | 8 | 15 | 4 rises, 4 seats, 2 turncoats, 3 reversals, 1 war, 2 sea beats, 1 comeback, 1 friend abroad | 2 (seasons 9 to 10) | 666 |
| 84 | still ruling | 11 | 1 | 6 | 7 | 4 rises, 2 seats, 4 reversals, 1 friend abroad | 3 (seasons 6 to 8) | 601 |
| 85 | still ruling | 11 | 2 | 5 | 9 | 3 rises, 2 seats, 3 reversals, 1 war, 1 sea beat, 1 friend abroad | 4 (seasons 17 to 20) | 633 |
| 86 | still ruling | 15 | 6 | 5 | 14 | 3 rises, 2 seats, 1 turncoat, 2 reversals, 1 warning, 2 contingents, 3 friends abroad, 1 crossing | 2 (seasons 1 to 2) | 618 |
| 87 | still ruling | 10 | 3 | 4 | 9 | 1 rise, 2 seats, 2 turncoats, 1 warning, 1 war, 3 friends abroad | 6 (seasons 13 to 18) | 664 |
| 88 | still ruling | 13 | 3 | 9 | 9 | 3 rises, 4 seats, 3 reversals, 2 sea beats, 1 friend abroad | 2 (seasons 4 to 5) | 639 |
| 89 | still ruling | 19 | 7 | 9 | 12 | 2 rises, 1 seat, 1 turncoat, 7 reversals, 1 war, 1 contingent, 1 sea beat, 5 friends abroad | 4 (seasons 16 to 19) | 598 |
| 90 | still ruling | 12 | 1 | 6 | 10 | 4 rises, 3 seats, 1 turncoat, 2 reversals, 1 war, 1 friend abroad | 3 (seasons 18 to 20) | 609 |
| 91 | still ruling | 20 | 6 | 8 | 16 | 4 rises, 2 seats, 2 turncoats, 5 reversals, 1 death, 2 sea beats, 1 comeback, 3 friends abroad | 1 (seasons 1 to 1) | 658 |
| 92 | still ruling | 11 | 3 | 4 | 8 | 1 rise, 1 turncoat, 4 reversals, 1 death, 1 exile, 3 friends abroad | 4 (seasons 7 to 10) | 563 |
| 93 | still ruling | 20 | 7 | 6 | 16 | 4 rises, 2 seats, 1 turncoat, 4 reversals, 1 death, 1 war, 2 contingents, 1 sea beat, 3 friends abroad, 1 crossing | 2 (seasons 3 to 4) | 669 |
| 94 | still ruling | 11 | 1 | 5 | 11 | 2 rises, 3 seats, 2 turncoats, 1 reversal, 2 deaths, 1 friend abroad | 3 (seasons 17 to 19) | 639 |
| 95 | still ruling | 15 | 2 | 6 | 10 | 2 rises, 4 seats, 1 turncoat, 5 reversals, 1 war, 1 sea beat, 1 friend abroad | 1 (seasons 1 to 1) | 668 |
| 96 | in exile at the end | 15 | 5 | 9 | 13 | 3 rises, 1 seat, 1 turncoat, 3 reversals, 1 warning, 1 war, 1 sea beat, 1 comeback, 3 friends abroad | 4 (seasons 16 to 19) | 556 |
| 97 | still ruling | 21 | 7 | 7 | 13 | 3 rises, 3 seats, 6 reversals, 1 death, 1 war, 3 contingents, 1 sea beat, 3 friends abroad | 1 (seasons 1 to 1) | 692 |
| 98 | in exile at the end | 19 | 7 | 8 | 12 | 4 rises, 2 seats, 1 turncoat, 4 reversals, 1 war, 1 sea beat, 5 friends abroad, 1 crossing | 1 (seasons 1 to 1) | 694 |
| 99 | still ruling | 14 | 5 | 7 | 9 | 2 rises, 1 seat, 1 turncoat, 4 reversals, 1 warning, 5 friends abroad | 4 (seasons 17 to 20) | 592 |
| 100 | still ruling | 20 | 6 | 4 | 15 | 5 rises, 1 seat, 2 turncoats, 5 reversals, 1 death, 1 contingent, 3 sea beats, 1 comeback, 1 friend abroad | 4 (seasons 6 to 9) | 689 |
| 101 | killed in season 14 | 13 | 1 | 8 | 9 | 4 rises, 1 seat, 4 reversals, 1 death, 1 warning, 1 war, 1 friend abroad | 2 (seasons 6 to 7) | 673 |
| 102 | still ruling | 26 | 10 | 11 | 18 | 5 rises, 3 seats, 1 turncoat, 4 reversals, 1 death, 1 warning, 1 war, 3 contingents, 2 sea beats, 4 friends abroad, 1 crossing | 3 (seasons 18 to 20) | 703 |
| 103 | in exile at the end | 5 | 1 | 3 | 5 | 1 rise, 2 reversals, 1 death, 1 friend abroad | 7 (seasons 13 to 19) | 511 |
| 104 | killed in season 19 | 15 | 3 | 4 | 11 | 4 rises, 1 turncoat, 3 reversals, 1 death, 2 warnings, 1 war, 3 friends abroad | 2 (seasons 1 to 2) | 624 |
| 105 | still ruling | 21 | 4 | 6 | 15 | 4 rises, 2 seats, 2 turncoats, 7 reversals, 1 warning, 1 war, 2 contingents, 1 sea beat, 1 friend abroad | 2 (seasons 4 to 5) | 667 |
| 106 | still ruling | 15 | 6 | 4 | 13 | 2 rises, 1 seat, 1 turncoat, 3 reversals, 1 death, 1 war, 2 sea beats, 3 friends abroad, 1 crossing | 2 (seasons 3 to 4) | 627 |
| 107 | still ruling | 15 | 5 | 7 | 10 | 1 rise, 1 seat, 1 turncoat, 5 reversals, 2 deaths, 1 sea beat, 4 friends abroad | 3 (seasons 6 to 8) | 584 |
| 108 | still ruling | 12 | 1 | 8 | 7 | 3 rises, 1 seat, 6 reversals, 1 death, 1 friend abroad | 2 (seasons 12 to 13) | 576 |
| 109 | still ruling | 15 | 6 | 7 | 9 | 4 rises, 1 seat, 3 reversals, 1 war, 1 sea beat, 5 friends abroad | 1 (seasons 1 to 1) | 601 |
| 110 | still ruling | 19 | 7 | 9 | 15 | 3 rises, 1 seat, 2 turncoats, 5 reversals, 1 death, 3 sea beats, 1 comeback, 3 friends abroad | 3 (seasons 10 to 12) | 618 |
| 111 | still ruling | 15 | 4 | 7 | 12 | 3 rises, 2 turncoats, 4 reversals, 1 death, 1 war, 1 sea beat, 3 friends abroad | 2 (seasons 9 to 10) | 612 |
| 112 | still ruling | 13 | 2 | 3 | 9 | 1 rise, 3 seats, 1 turncoat, 6 reversals, 1 turned battle, 1 friend abroad | 3 (seasons 18 to 20) | 686 |
| 113 | still ruling | 16 | 2 | 10 | 11 | 4 rises, 1 seat, 2 turncoats, 7 reversals, 1 sea beat, 1 friend abroad | 3 (seasons 11 to 13) | 599 |
| 114 | still ruling | 11 | 1 | 3 | 9 | 4 rises, 3 seats, 1 turncoat, 1 warning, 1 war, 1 friend abroad | 4 (seasons 6 to 9) | 631 |
| 115 | still ruling | 14 | 6 | 9 | 11 | 1 rise, 2 seats, 1 turncoat, 2 reversals, 2 deaths, 1 sea beat, 5 friends abroad | 2 (seasons 12 to 13) | 572 |
| 116 | still ruling | 19 | 3 | 8 | 15 | 4 rises, 3 seats, 2 turncoats, 5 reversals, 1 death, 1 war, 1 sea beat, 1 comeback, 1 friend abroad | 1 (seasons 1 to 1) | 649 |
| 117 | still ruling | 14 | 4 | 7 | 12 | 2 rises, 2 seats, 1 turncoat, 4 reversals, 1 war, 1 sea beat, 3 friends abroad | 2 (seasons 14 to 15) | 662 |
| 118 | still ruling | 10 | 1 | 7 | 10 | 3 rises, 2 seats, 1 turncoat, 2 reversals, 1 war, 1 friend abroad | 5 (seasons 16 to 20) | 625 |
| 119 | still ruling | 18 | 10 | 5 | 8 | 1 turncoat, 6 reversals, 1 death, 5 sea beats, 5 friends abroad | 5 (seasons 7 to 11) | 667 |
| 120 | still ruling | 17 | 6 | 4 | 12 | 3 rises, 4 seats, 3 reversals, 1 warning, 2 contingents, 3 friends abroad, 1 crossing | 2 (seasons 4 to 5) | 621 |
| 121 | killed in season 11 | 9 | 1 | 7 | 9 | 2 rises, 1 seat, 2 reversals, 2 deaths, 1 warning, 1 friend abroad | 2 (seasons 6 to 7) | 543 |
| 122 | still ruling | 17 | 5 | 6 | 11 | 5 rises, 2 seats, 1 turncoat, 4 reversals, 1 sea beat, 4 friends abroad | 1 (seasons 1 to 1) | 622 |
| 123 | in exile at the end | 17 | 2 | 9 | 16 | 4 rises, 3 seats, 2 turncoats, 2 reversals, 2 deaths, 2 warnings, 1 sea beat, 1 friend abroad | 1 (seasons 1 to 1) | 607 |
| 124 | in exile at the end | 11 | 1 | 4 | 11 | 2 rises, 1 seat, 2 turncoats, 3 reversals, 1 death, 1 warning, 1 friend abroad | 4 (seasons 17 to 20) | 583 |
| 125 | still ruling | 13 | 3 | 10 | 8 | 4 rises, 3 seats, 3 reversals, 3 friends abroad | 3 (seasons 12 to 14) | 609 |
| 126 | still ruling | 9 | 2 | 2 | 8 | 2 rises, 3 seats, 2 reversals, 1 sea beat, 1 friend abroad | 7 (seasons 3 to 9) | 555 |
| 127 | in exile at the end | 14 | 5 | 13 | 10 | 2 rises, 1 seat, 1 turncoat, 5 reversals, 2 sea beats, 3 friends abroad | 7 (seasons 14 to 20) | 644 |
| 128 | still ruling | 15 | 5 | 4 | 14 | 2 rises, 2 seats, 1 turncoat, 3 reversals, 1 warning, 1 war, 2 sea beats, 3 friends abroad | 4 (seasons 17 to 20) | 635 |
| 129 | still ruling | 12 | 2 | 8 | 9 | 5 rises, 2 seats, 2 reversals, 1 exile, 1 sea beat, 1 friend abroad | 2 (seasons 7 to 8) | 588 |
| 130 | still ruling | 16 | 4 | 3 | 13 | 4 rises, 1 turncoat, 4 reversals, 1 death, 1 warning, 1 war, 1 contingent, 1 comeback, 1 friend abroad, 1 crossing | 3 (seasons 5 to 7) | 643 |
| 131 | still ruling | 12 | 1 | 7 | 10 | 3 rises, 3 seats, 1 turncoat, 3 reversals, 1 warning, 1 friend abroad | 3 (seasons 18 to 20) | 603 |
| 132 | in exile at the end | 11 | 2 | 9 | 9 | 4 rises, 1 seat, 1 reversal, 1 death, 1 warning, 1 war, 1 sea beat, 1 friend abroad | 5 (seasons 11 to 15) | 474 |
| 133 | still ruling | 16 | 5 | 5 | 12 | 2 rises, 1 seat, 5 reversals, 1 death, 1 warning, 1 war, 2 contingents, 3 friends abroad | 3 (seasons 5 to 7) | 635 |
| 134 | still ruling | 18 | 2 | 10 | 12 | 5 rises, 3 seats, 1 turncoat, 5 reversals, 1 warning, 1 war, 1 sea beat, 1 friend abroad | 1 (seasons 4 to 4) | 676 |
| 135 | in exile at the end | 17 | 3 | 9 | 12 | 1 rise, 1 seat, 1 turncoat, 6 reversals, 1 death, 3 warnings, 1 exile, 3 friends abroad | 4 (seasons 11 to 14) | 562 |
| 136 | still ruling | 15 | 3 | 8 | 10 | 2 rises, 2 seats, 1 turncoat, 7 reversals, 3 friends abroad | 3 (seasons 7 to 9) | 579 |
| 137 | still ruling | 15 | 5 | 8 | 12 | 2 rises, 1 seat, 1 turncoat, 5 reversals, 1 death, 1 sea beat, 1 comeback, 3 friends abroad | 2 (seasons 3 to 4) | 647 |
| 138 | still ruling | 12 | 8 | 4 | 11 | 1 rise, 1 turncoat, 2 reversals, 3 contingents, 2 sea beats, 1 comeback, 1 friend abroad, 1 crossing | 5 (seasons 3 to 7) | 572 |
| 139 | still ruling | 18 | 5 | 6 | 11 | 4 rises, 2 seats, 6 reversals, 1 war, 3 sea beats, 2 friends abroad | 2 (seasons 9 to 10) | 684 |
| 140 | still ruling | 9 | 3 | 4 | 6 | 1 rise, 4 seats, 1 reversal, 3 friends abroad | 5 (seasons 3 to 7) | 640 |
| 141 | still ruling | 9 | 2 | 6 | 10 | 2 rises, 1 seat, 1 turncoat, 1 reversal, 2 deaths, 1 sea beat, 1 friend abroad | 4 (seasons 15 to 18) | 590 |
| 142 | still ruling | 16 | 2 | 7 | 12 | 3 rises, 4 seats, 2 turncoats, 5 reversals, 1 sea beat, 1 friend abroad | 2 (seasons 3 to 4) | 580 |
| 143 | still ruling | 12 | 3 | 8 | 10 | 3 rises, 2 seats, 3 reversals, 1 war, 2 sea beats, 1 friend abroad | 3 (seasons 18 to 20) | 648 |
| 144 | still ruling | 12 | 2 | 9 | 11 | 3 rises, 2 seats, 1 turncoat, 3 reversals, 1 war, 1 sea beat, 1 friend abroad | 7 (seasons 14 to 20) | 650 |
| 145 | still ruling | 11 | 4 | 8 | 8 | 1 rise, 4 seats, 2 reversals, 1 sea beat, 3 friends abroad | 3 (seasons 1 to 3) | 668 |
| 146 | still ruling | 22 | 7 | 10 | 13 | 4 rises, 3 seats, 2 turncoats, 6 reversals, 4 sea beats, 3 friends abroad | 2 (seasons 17 to 18) | 738 |
| 147 | still ruling | 19 | 2 | 9 | 12 | 6 rises, 2 seats, 1 turncoat, 6 reversals, 1 death, 1 war, 1 comeback, 1 friend abroad | 2 (seasons 6 to 7) | 607 |
| 148 | still ruling | 18 | 5 | 7 | 9 | 1 rise, 3 seats, 2 turncoats, 7 reversals, 5 friends abroad | 2 (seasons 12 to 13) | 547 |
| 149 | still ruling | 20 | 12 | 12 | 13 | 2 rises, 5 reversals, 1 warning, 3 contingents, 5 sea beats, 1 comeback, 2 friends abroad, 1 crossing | 3 (seasons 18 to 20) | 656 |
| 150 | still ruling | 8 | 2 | 5 | 7 | 1 rise, 1 turncoat, 3 reversals, 1 warning, 1 sea beat, 1 friend abroad | 4 (seasons 17 to 20) | 585 |

## The iron hand

| Seed | Ended | Beats | War beats | First ten seasons | Story score | Kinds | Longest quiet | Words a season |
| ---: | --- | ---: | ---: | ---: | ---: | --- | --- | ---: |
| 1 | still ruling | 27 | 2 | 10 | 15 | 9 rises, 2 seats, 1 turncoat, 2 reversals, 10 deaths, 1 war, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 626 |
| 2 | in exile at the end | 18 | 1 | 17 | 12 | 7 rises, 1 seat, 1 turncoat, 6 deaths, 1 warning, 1 war, 1 friend abroad | 5 (seasons 16 to 20) | 465 |
| 3 | in exile at the end | 20 | 0 | 12 | 14 | 5 rises, 2 seats, 3 turncoats, 1 reversal, 7 deaths, 1 warning, 1 war | 4 (seasons 17 to 20) | 541 |
| 4 | still ruling | 25 | 5 | 14 | 15 | 4 rises, 2 turncoats, 3 reversals, 9 deaths, 1 warning, 1 war, 5 friends abroad | 2 (seasons 1 to 2) | 591 |
| 5 | still ruling | 30 | 9 | 13 | 17 | 6 rises, 2 seats, 4 reversals, 9 deaths, 2 sea beats, 5 friends abroad, 2 crossings | 2 (seasons 1 to 2) | 609 |
| 6 | still ruling | 29 | 3 | 17 | 17 | 7 rises, 1 seat, 5 turncoats, 2 reversals, 8 deaths, 2 warnings, 1 war, 3 friends abroad | 2 (seasons 1 to 2) | 630 |
| 7 | in exile at the end | 20 | 1 | 11 | 14 | 4 rises, 1 seat, 3 turncoats, 8 deaths, 2 warnings, 1 war, 1 friend abroad | 4 (seasons 17 to 20) | 563 |
| 8 | still ruling | 34 | 2 | 15 | 15 | 11 rises, 2 seats, 1 turncoat, 3 reversals, 14 deaths, 1 warning, 1 sea beat, 1 friend abroad | 3 (seasons 1 to 3) | 605 |
| 9 | killed in season 14 | 22 | 1 | 12 | 10 | 8 rises, 2 turncoats, 1 reversal, 9 deaths, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 677 |
| 10 | still ruling | 27 | 2 | 13 | 13 | 6 rises, 3 seats, 8 reversals, 7 deaths, 1 war, 1 sea beat, 1 friend abroad | 1 (seasons 2 to 2) | 641 |
| 11 | killed in season 14 | 20 | 1 | 10 | 12 | 5 rises, 1 seat, 3 turncoats, 9 deaths, 1 warning, 1 friend abroad | 2 (seasons 5 to 6) | 635 |
| 12 | still ruling | 12 | 0 | 6 | 7 | 5 rises, 4 reversals, 2 deaths, 1 war | 3 (seasons 10 to 12) | 634 |
| 13 | killed in season 15 | 25 | 2 | 12 | 12 | 5 rises, 1 turncoat, 6 reversals, 10 deaths, 1 warning, 2 friends abroad | 2 (seasons 6 to 7) | 642 |
| 14 | in exile at the end | 16 | 0 | 15 | 11 | 4 rises, 1 turncoat, 1 reversal, 8 deaths, 1 warning, 1 war | 5 (seasons 11 to 15) | 430 |
| 15 | killed in season 11 | 17 | 2 | 13 | 12 | 3 rises, 2 seats, 3 turncoats, 6 deaths, 1 warning, 1 sea beat, 1 friend abroad | 1 (seasons 2 to 2) | 645 |
| 16 | still ruling | 27 | 6 | 10 | 17 | 5 rises, 2 seats, 1 turncoat, 1 reversal, 11 deaths, 1 war, 2 contingents, 1 sea beat, 3 friends abroad | 1 (seasons 1 to 1) | 637 |
| 17 | in exile at the end | 20 | 1 | 7 | 10 | 3 rises, 8 reversals, 5 deaths, 2 warnings, 1 war, 1 friend abroad | 2 (seasons 1 to 2) | 676 |
| 18 | still ruling | 29 | 2 | 12 | 15 | 7 rises, 3 seats, 4 turncoats, 2 reversals, 11 deaths, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 621 |
| 19 | still ruling | 21 | 2 | 11 | 12 | 5 rises, 1 seat, 1 turncoat, 11 deaths, 1 war, 1 turned battle, 1 friend abroad | 2 (seasons 1 to 2) | 659 |
| 20 | still ruling | 32 | 2 | 13 | 15 | 10 rises, 2 seats, 2 turncoats, 3 reversals, 13 deaths, 1 sea beat, 1 friend abroad | 2 (seasons 8 to 9) | 656 |
| 21 | still ruling | 26 | 6 | 17 | 15 | 7 rises, 2 seats, 3 reversals, 8 deaths, 1 contingent, 1 sea beat, 4 friends abroad | 2 (seasons 17 to 18) | 598 |
| 22 | in exile at the end | 24 | 4 | 15 | 15 | 7 rises, 2 turncoats, 2 reversals, 9 deaths, 1 sea beat, 2 friends abroad, 1 crossing | 6 (seasons 15 to 20) | 495 |
| 23 | still ruling | 24 | 3 | 10 | 13 | 4 rises, 1 seat, 7 reversals, 8 deaths, 1 war, 3 friends abroad | 1 (seasons 1 to 1) | 641 |
| 24 | still ruling | 27 | 5 | 13 | 13 | 5 rises, 3 turncoats, 6 reversals, 7 deaths, 1 war, 5 friends abroad | 2 (seasons 1 to 2) | 610 |
| 25 | still ruling | 28 | 1 | 14 | 15 | 8 rises, 3 seats, 4 turncoats, 1 reversal, 9 deaths, 1 warning, 1 exile, 1 friend abroad | 3 (seasons 15 to 17) | 546 |
| 26 | still ruling | 11 | 0 | 6 | 5 | 1 rise, 1 seat, 8 reversals, 1 death | 3 (seasons 10 to 12) | 654 |
| 27 | still ruling | 25 | 1 | 8 | 12 | 6 rises, 2 seats, 7 reversals, 9 deaths, 1 sea beat | 3 (seasons 6 to 8) | 667 |
| 28 | still ruling | 33 | 3 | 15 | 14 | 10 rises, 1 seat, 3 turncoats, 4 reversals, 12 deaths, 3 friends abroad | 2 (seasons 1 to 2) | 596 |
| 29 | still ruling | 37 | 8 | 16 | 20 | 7 rises, 1 seat, 5 turncoats, 2 reversals, 12 deaths, 2 warnings, 2 contingents, 3 sea beats, 3 friends abroad | 2 (seasons 1 to 2) | 626 |
| 30 | killed in season 7 | 13 | 1 | 13 | 11 | 2 rises, 2 turncoats, 1 reversal, 6 deaths, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 618 |
| 31 | still ruling | 23 | 1 | 5 | 12 | 8 rises, 1 seat, 4 turncoats, 8 deaths, 1 war, 1 friend abroad | 2 (seasons 1 to 2) | 668 |
| 32 | still ruling | 17 | 0 | 9 | 8 | 3 rises, 2 seats, 10 reversals, 2 deaths | 3 (seasons 16 to 18) | 671 |
| 33 | still ruling | 31 | 4 | 11 | 18 | 8 rises, 2 seats, 4 turncoats, 3 reversals, 9 deaths, 1 warning, 2 contingents, 1 sea beat, 1 friend abroad | 1 (seasons 1 to 1) | 614 |
| 34 | still ruling | 30 | 2 | 15 | 16 | 9 rises, 1 seat, 3 turncoats, 1 reversal, 11 deaths, 2 warnings, 1 war, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 618 |
| 35 | still ruling | 26 | 4 | 13 | 15 | 7 rises, 2 seats, 4 reversals, 8 deaths, 1 warning, 1 sea beat, 3 friends abroad | 1 (seasons 1 to 1) | 646 |
| 36 | still ruling | 31 | 1 | 13 | 11 | 11 rises, 3 reversals, 15 deaths, 1 war, 1 friend abroad | 1 (seasons 1 to 1) | 592 |
| 37 | still ruling | 28 | 2 | 12 | 13 | 7 rises, 1 seat, 1 turncoat, 6 reversals, 11 deaths, 1 comeback, 1 friend abroad | 2 (seasons 1 to 2) | 622 |
| 38 | still ruling | 29 | 7 | 15 | 20 | 4 rises, 2 seats, 4 turncoats, 1 reversal, 9 deaths, 2 warnings, 2 contingents, 1 sea beat, 3 friends abroad, 1 crossing | 2 (seasons 1 to 2) | 636 |
| 39 | still ruling | 27 | 4 | 9 | 14 | 9 rises, 2 seats, 2 turncoats, 1 reversal, 9 deaths, 4 friends abroad | 2 (seasons 18 to 19) | 567 |
| 40 | in exile at the end | 13 | 0 | 8 | 12 | 4 rises, 2 reversals, 4 deaths, 2 warnings, 1 exile | 6 (seasons 15 to 20) | 428 |
| 41 | still ruling | 33 | 9 | 13 | 15 | 7 rises, 1 seat, 6 reversals, 9 deaths, 1 war, 7 sea beats, 1 comeback, 1 friend abroad | 2 (seasons 1 to 2) | 708 |
| 42 | still ruling | 28 | 1 | 14 | 13 | 9 rises, 2 seats, 3 turncoats, 12 deaths, 1 warning, 1 friend abroad | 1 (seasons 1 to 1) | 581 |
| 43 | still ruling | 23 | 5 | 8 | 16 | 5 rises, 2 seats, 1 turncoat, 3 reversals, 7 deaths, 2 sea beats, 3 friends abroad | 3 (seasons 16 to 18) | 635 |
| 44 | still ruling | 35 | 1 | 12 | 14 | 10 rises, 1 seat, 4 turncoats, 4 reversals, 14 deaths, 1 war, 1 friend abroad | 1 (seasons 1 to 1) | 603 |
| 45 | killed in season 7 | 9 | 0 | 9 | 6 | 3 rises, 1 turncoat, 4 deaths, 1 warning | 4 (seasons 1 to 4) | 712 |
| 46 | still ruling | 25 | 3 | 18 | 15 | 7 rises, 1 seat, 1 turncoat, 4 reversals, 8 deaths, 1 war, 1 sea beat, 1 comeback, 1 friend abroad | 2 (seasons 1 to 2) | 644 |
| 47 | killed in season 14 | 25 | 3 | 16 | 15 | 6 rises, 1 seat, 3 turncoats, 1 reversal, 10 deaths, 1 warning, 1 sea beat, 1 friend abroad, 1 crossing | 2 (seasons 1 to 2) | 678 |
| 48 | still ruling | 34 | 3 | 16 | 13 | 13 rises, 1 seat, 2 turncoats, 14 deaths, 1 warning, 3 friends abroad | 1 (seasons 1 to 1) | 596 |
| 49 | still ruling | 31 | 2 | 17 | 11 | 12 rises, 1 seat, 1 turncoat, 15 deaths, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 531 |
| 50 | killed in season 11 | 16 | 1 | 13 | 13 | 1 rise, 1 seat, 5 turncoats, 2 reversals, 5 deaths, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 713 |
| 51 | still ruling | 17 | 4 | 7 | 11 | 2 rises, 1 seat, 3 reversals, 6 deaths, 1 war, 1 sea beat, 3 friends abroad | 3 (seasons 10 to 12) | 657 |
| 52 | still ruling | 36 | 1 | 17 | 13 | 13 rises, 3 seats, 4 turncoats, 14 deaths, 1 war, 1 friend abroad | 1 (seasons 1 to 1) | 656 |
| 53 | in exile at the end | 24 | 2 | 17 | 14 | 7 rises, 1 seat, 1 turncoat, 10 deaths, 2 warnings, 1 war, 1 sea beat, 1 friend abroad | 6 (seasons 12 to 17) | 479 |
| 54 | still ruling | 32 | 2 | 12 | 16 | 8 rises, 3 seats, 4 turncoats, 2 reversals, 12 deaths, 1 warning, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 653 |
| 55 | still ruling | 35 | 1 | 17 | 14 | 10 rises, 1 seat, 3 turncoats, 2 reversals, 17 deaths, 1 war, 1 friend abroad | 2 (seasons 1 to 2) | 591 |
| 56 | killed in season 20 | 30 | 2 | 17 | 17 | 7 rises, 2 seats, 4 turncoats, 3 reversals, 10 deaths, 1 warning, 1 war, 1 sea beat, 1 friend abroad | 1 (seasons 1 to 1) | 603 |
| 57 | in exile at the end | 30 | 8 | 10 | 21 | 7 rises, 1 seat, 2 turncoats, 2 reversals, 8 deaths, 2 warnings, 3 contingents, 2 sea beats, 1 comeback, 1 friend abroad, 1 crossing | 2 (seasons 1 to 2) | 570 |
| 58 | still ruling | 32 | 6 | 17 | 18 | 6 rises, 2 seats, 4 turncoats, 2 reversals, 10 deaths, 2 warnings, 1 sea beat, 5 friends abroad | 2 (seasons 1 to 2) | 637 |
| 59 | still ruling | 18 | 2 | 9 | 11 | 3 rises, 1 seat, 1 reversal, 10 deaths, 1 war, 1 sea beat, 1 friend abroad | 4 (seasons 14 to 17) | 651 |
| 60 | still ruling | 24 | 1 | 6 | 13 | 8 rises, 2 seats, 1 turncoat, 1 reversal, 10 deaths, 1 war, 1 friend abroad | 2 (seasons 1 to 2) | 640 |
| 61 | killed in season 11 | 11 | 0 | 10 | 9 | 2 rises, 1 seat, 1 reversal, 6 deaths, 1 warning | 4 (seasons 7 to 10) | 473 |
| 62 | still ruling | 26 | 4 | 15 | 18 | 6 rises, 1 seat, 2 turncoats, 2 reversals, 8 deaths, 1 warning, 1 war, 1 exile, 1 sea beat, 3 friends abroad | 2 (seasons 10 to 11) | 586 |
| 63 | still ruling | 27 | 3 | 8 | 12 | 7 rises, 3 reversals, 14 deaths, 1 sea beat, 2 friends abroad | 2 (seasons 1 to 2) | 642 |
| 64 | killed in season 20 | 33 | 6 | 11 | 19 | 8 rises, 1 seat, 2 turncoats, 3 reversals, 11 deaths, 1 warning, 1 war, 2 turned battles, 1 sea beat, 3 friends abroad | 2 (seasons 1 to 2) | 650 |
| 65 | in exile at the end | 8 | 0 | 6 | 7 | 1 rise, 1 seat, 1 reversal, 3 deaths, 2 warnings | 9 (seasons 6 to 14) | 333 |
| 66 | still ruling | 23 | 1 | 6 | 12 | 7 rises, 1 seat, 3 turncoats, 10 deaths, 1 war, 1 friend abroad | 3 (seasons 1 to 3) | 656 |
| 67 | killed in season 19 | 19 | 0 | 9 | 10 | 3 rises, 1 seat, 8 reversals, 6 deaths, 1 warning | 2 (seasons 9 to 10) | 636 |
| 68 | still ruling | 33 | 1 | 12 | 17 | 10 rises, 2 seats, 4 turncoats, 2 reversals, 11 deaths, 2 warnings, 1 exile, 1 friend abroad | 2 (seasons 1 to 2) | 567 |
| 69 | in exile at the end | 19 | 3 | 10 | 14 | 4 rises, 1 turncoat, 3 reversals, 6 deaths, 1 warning, 1 war, 1 contingent, 1 sea beat, 1 friend abroad | 5 (seasons 15 to 19) | 507 |
| 70 | still ruling | 26 | 3 | 15 | 15 | 6 rises, 2 seats, 1 turncoat, 2 reversals, 11 deaths, 1 war, 3 friends abroad | 3 (seasons 18 to 20) | 620 |
| 71 | still ruling | 14 | 0 | 6 | 10 | 4 rises, 2 reversals, 5 deaths, 2 warnings, 1 exile | 4 (seasons 7 to 10) | 545 |
| 72 | still ruling | 30 | 3 | 15 | 15 | 10 rises, 1 seat, 2 turncoats, 1 reversal, 12 deaths, 1 war, 1 contingent, 1 sea beat, 1 friend abroad | 2 (seasons 12 to 13) | 624 |
| 73 | still ruling | 31 | 5 | 10 | 16 | 5 rises, 1 seat, 4 turncoats, 3 reversals, 12 deaths, 1 warning, 4 sea beats, 1 friend abroad | 2 (seasons 1 to 2) | 605 |
| 74 | killed in season 17 | 24 | 1 | 13 | 12 | 6 rises, 1 seat, 1 turncoat, 3 reversals, 11 deaths, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 655 |
| 75 | killed in season 4 | 5 | 0 | 5 | 4 | 1 reversal, 3 deaths, 1 warning | 2 (seasons 1 to 2) | 672 |
| 76 | still ruling | 29 | 6 | 10 | 15 | 8 rises, 1 seat, 1 turncoat, 2 reversals, 10 deaths, 1 war, 1 sea beat, 5 friends abroad | 2 (seasons 1 to 2) | 591 |
| 77 | still ruling | 27 | 1 | 14 | 15 | 7 rises, 2 seats, 2 turncoats, 2 reversals, 12 deaths, 1 war, 1 friend abroad | 2 (seasons 1 to 2) | 608 |
| 78 | still ruling | 47 | 8 | 22 | 21 | 12 rises, 1 seat, 3 turncoats, 3 reversals, 18 deaths, 1 warning, 1 war, 2 contingents, 2 sea beats, 1 comeback, 3 friends abroad | 2 (seasons 1 to 2) | 641 |
| 79 | killed in season 7 | 6 | 0 | 6 | 6 | 2 rises, 1 reversal, 2 deaths, 1 warning | 3 (seasons 1 to 3) | 668 |
| 80 | still ruling | 33 | 4 | 13 | 18 | 9 rises, 4 seats, 2 turncoats, 2 reversals, 11 deaths, 1 war, 1 turned battle, 2 sea beats, 1 friend abroad | 2 (seasons 1 to 2) | 735 |
| 81 | in exile at the end | 9 | 0 | 7 | 9 | 3 rises, 1 turncoat, 3 deaths, 2 warnings | 9 (seasons 7 to 15) | 352 |
| 82 | killed in season 8 | 13 | 1 | 13 | 10 | 4 rises, 1 seat, 1 reversal, 5 deaths, 1 warning, 1 friend abroad | 1 (seasons 1 to 1) | 638 |
| 83 | still ruling | 13 | 0 | 7 | 9 | 5 rises, 1 seat, 2 reversals, 5 deaths | 4 (seasons 1 to 4) | 625 |
| 84 | in exile at the end | 22 | 3 | 14 | 11 | 6 rises, 4 reversals, 7 deaths, 1 warning, 1 war, 3 friends abroad | 6 (seasons 15 to 20) | 530 |
| 85 | still ruling | 22 | 3 | 6 | 15 | 5 rises, 1 seat, 5 reversals, 4 deaths, 2 warnings, 1 war, 1 exile, 3 friends abroad | 4 (seasons 8 to 11) | 533 |
| 86 | still ruling | 31 | 6 | 12 | 16 | 6 rises, 1 seat, 1 turncoat, 3 reversals, 13 deaths, 1 warning, 2 sea beats, 4 friends abroad | 2 (seasons 1 to 2) | 635 |
| 87 | killed in season 7 | 6 | 0 | 6 | 7 | 2 rises, 1 turncoat, 2 deaths, 1 warning | 5 (seasons 1 to 5) | 705 |
| 88 | in exile at the end | 26 | 1 | 20 | 15 | 8 rises, 2 seats, 3 turncoats, 2 reversals, 9 deaths, 1 warning, 1 friend abroad | 4 (seasons 14 to 17) | 540 |
| 89 | in exile at the end | 23 | 2 | 12 | 14 | 5 rises, 4 turncoats, 3 reversals, 8 deaths, 1 warning, 1 sea beat, 1 friend abroad | 5 (seasons 16 to 20) | 546 |
| 90 | still ruling | 24 | 4 | 11 | 14 | 5 rises, 1 seat, 1 turncoat, 1 reversal, 11 deaths, 1 war, 3 sea beats, 1 friend abroad | 2 (seasons 1 to 2) | 634 |
| 91 | still ruling | 18 | 8 | 9 | 14 | 4 rises, 1 seat, 1 reversal, 3 deaths, 1 war, 1 turned battle, 2 sea beats, 5 friends abroad | 2 (seasons 9 to 10) | 643 |
| 92 | still ruling | 13 | 1 | 9 | 6 | 1 rise, 6 reversals, 5 deaths, 1 friend abroad | 3 (seasons 10 to 12) | 660 |
| 93 | still ruling | 20 | 4 | 9 | 13 | 5 rises, 1 seat, 2 reversals, 7 deaths, 1 war, 1 sea beat, 3 friends abroad | 2 (seasons 16 to 17) | 589 |
| 94 | still ruling | 22 | 2 | 11 | 12 | 6 rises, 2 reversals, 11 deaths, 1 war, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 574 |
| 95 | still ruling | 18 | 3 | 9 | 11 | 3 rises, 2 seats, 1 turncoat, 2 reversals, 7 deaths, 3 friends abroad | 2 (seasons 4 to 5) | 554 |
| 96 | still ruling | 28 | 1 | 10 | 13 | 3 rises, 1 seat, 3 turncoats, 8 reversals, 12 deaths, 1 friend abroad | 2 (seasons 7 to 8) | 657 |
| 97 | still ruling | 30 | 0 | 12 | 13 | 9 rises, 1 seat, 2 turncoats, 6 reversals, 11 deaths, 1 warning | 2 (seasons 1 to 2) | 644 |
| 98 | still ruling | 13 | 1 | 9 | 11 | 3 rises, 1 seat, 1 turncoat, 1 reversal, 4 deaths, 1 warning, 1 exile, 1 friend abroad | 8 (seasons 7 to 14) | 468 |
| 99 | in exile at the end | 22 | 4 | 11 | 12 | 5 rises, 1 reversal, 9 deaths, 2 warnings, 1 war, 3 sea beats, 1 friend abroad | 4 (seasons 17 to 20) | 552 |
| 100 | killed in season 20 | 21 | 0 | 8 | 10 | 4 rises, 1 turncoat, 11 reversals, 4 deaths, 1 warning | 3 (seasons 1 to 3) | 627 |
| 101 | killed in season 11 | 20 | 1 | 16 | 12 | 5 rises, 3 turncoats, 1 reversal, 9 deaths, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 662 |
| 102 | still ruling | 27 | 4 | 14 | 16 | 6 rises, 1 seat, 3 reversals, 10 deaths, 1 warning, 1 war, 1 exile, 1 sea beat, 3 friends abroad | 4 (seasons 10 to 13) | 542 |
| 103 | in exile at the end | 19 | 2 | 11 | 14 | 2 rises, 3 turncoats, 2 reversals, 9 deaths, 1 warning, 1 comeback, 1 friend abroad | 3 (seasons 18 to 20) | 529 |
| 104 | still ruling | 25 | 2 | 11 | 15 | 2 rises, 3 seats, 5 turncoats, 3 reversals, 10 deaths, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 620 |
| 105 | still ruling | 16 | 1 | 12 | 9 | 3 rises, 1 seat, 5 reversals, 6 deaths, 1 friend abroad | 4 (seasons 9 to 12) | 634 |
| 106 | still ruling | 16 | 0 | 12 | 11 | 3 rises, 1 turncoat, 5 reversals, 5 deaths, 1 warning, 1 exile | 3 (seasons 8 to 10) | 446 |
| 107 | still ruling | 29 | 1 | 12 | 13 | 8 rises, 2 seats, 4 turncoats, 13 deaths, 1 war, 1 friend abroad | 2 (seasons 1 to 2) | 648 |
| 108 | still ruling | 26 | 3 | 13 | 14 | 7 rises, 1 seat, 1 turncoat, 3 reversals, 11 deaths, 1 sea beat, 1 comeback, 1 friend abroad | 4 (seasons 1 to 4) | 582 |
| 109 | still ruling | 24 | 3 | 9 | 16 | 6 rises, 1 seat, 1 turncoat, 4 reversals, 5 deaths, 2 warnings, 1 war, 1 exile, 3 friends abroad | 1 (seasons 1 to 1) | 609 |
| 110 | killed in season 13 | 26 | 3 | 17 | 15 | 7 rises, 1 seat, 1 turncoat, 3 reversals, 10 deaths, 1 warning, 1 sea beat, 1 friend abroad, 1 crossing | 1 (seasons 1 to 1) | 652 |
| 111 | in exile at the end | 22 | 2 | 14 | 15 | 5 rises, 1 seat, 1 turncoat, 1 reversal, 9 deaths, 2 warnings, 1 war, 1 sea beat, 1 friend abroad | 2 (seasons 1 to 2) | 597 |
| 112 | still ruling | 24 | 2 | 12 | 14 | 5 rises, 5 seats, 2 turncoats, 1 reversal, 9 deaths, 1 contingent, 1 friend abroad | 2 (seasons 1 to 2) | 663 |
| 113 | still ruling | 32 | 1 | 18 | 13 | 10 rises, 4 seats, 1 turncoat, 2 reversals, 14 deaths, 1 friend abroad | 2 (seasons 1 to 2) | 618 |
| 114 | still ruling | 13 | 1 | 9 | 10 | 2 rises, 4 reversals, 4 deaths, 1 warning, 1 war, 1 friend abroad | 5 (seasons 10 to 14) | 684 |
| 115 | killed in season 8 | 11 | 3 | 11 | 9 | 1 rise, 1 turncoat, 1 reversal, 4 deaths, 1 warning, 3 friends abroad | 3 (seasons 1 to 3) | 675 |
| 116 | still ruling | 21 | 3 | 7 | 14 | 4 rises, 1 seat, 4 reversals, 7 deaths, 1 warning, 1 war, 1 sea beat, 1 friend abroad, 1 crossing | 2 (seasons 1 to 2) | 616 |
| 117 | still ruling | 26 | 7 | 10 | 14 | 8 rises, 1 turncoat, 1 reversal, 8 deaths, 1 warning, 1 sea beat, 1 comeback, 5 friends abroad | 2 (seasons 1 to 2) | 580 |
| 118 | still ruling | 19 | 1 | 3 | 14 | 6 rises, 1 seat, 2 reversals, 6 deaths, 1 warning, 1 war, 1 exile, 1 friend abroad | 3 (seasons 1 to 3) | 511 |
| 119 | still ruling | 19 | 1 | 10 | 12 | 4 rises, 1 seat, 1 turncoat, 1 reversal, 9 deaths, 1 warning, 1 exile, 1 friend abroad | 4 (seasons 17 to 20) | 574 |
| 120 | killed in season 12 | 8 | 0 | 7 | 6 | 2 rises, 1 turncoat, 4 deaths, 1 warning | 6 (seasons 6 to 11) | 453 |
| 121 | killed in season 5 | 9 | 0 | 9 | 9 | 2 rises, 1 turncoat, 1 reversal, 4 deaths, 1 warning | 1 (seasons 3 to 3) | 632 |
| 122 | still ruling | 22 | 2 | 10 | 12 | 6 rises, 1 seat, 5 reversals, 8 deaths, 2 friends abroad | 1 (seasons 1 to 1) | 614 |
| 123 | still ruling | 27 | 3 | 11 | 12 | 8 rises, 1 seat, 1 reversal, 13 deaths, 1 war, 3 friends abroad | 2 (seasons 1 to 2) | 595 |
| 124 | still ruling | 24 | 1 | 10 | 16 | 7 rises, 2 seats, 1 turncoat, 2 reversals, 8 deaths, 1 warning, 1 war, 1 exile, 1 friend abroad | 3 (seasons 9 to 11) | 579 |
| 125 | killed in season 14 | 18 | 3 | 13 | 14 | 4 rises, 2 turncoats, 2 reversals, 6 deaths, 1 warning, 3 friends abroad | 2 (seasons 1 to 2) | 649 |
| 126 | still ruling | 25 | 4 | 12 | 14 | 5 rises, 1 seat, 1 turncoat, 3 reversals, 11 deaths, 1 sea beat, 3 friends abroad | 2 (seasons 1 to 2) | 562 |
| 127 | killed in season 6 | 7 | 0 | 7 | 6 | 1 rise, 2 reversals, 3 deaths, 1 warning | 3 (seasons 1 to 3) | 573 |
| 128 | killed in season 11 | 12 | 0 | 7 | 9 | 3 rises, 1 seat, 3 reversals, 4 deaths, 1 warning | 4 (seasons 6 to 9) | 664 |
| 129 | killed in season 16 | 28 | 2 | 17 | 15 | 8 rises, 1 seat, 1 turncoat, 3 reversals, 11 deaths, 1 warning, 1 war, 1 turned battle, 1 friend abroad | 1 (seasons 1 to 1) | 674 |
| 130 | still ruling | 35 | 4 | 16 | 16 | 11 rises, 3 seats, 1 turncoat, 2 reversals, 13 deaths, 1 war, 1 sea beat, 3 friends abroad | 2 (seasons 1 to 2) | 618 |
| 131 | still ruling | 38 | 5 | 17 | 18 | 11 rises, 1 seat, 4 turncoats, 2 reversals, 14 deaths, 1 war, 2 contingents, 2 sea beats, 1 friend abroad | 1 (seasons 1 to 1) | 654 |
| 132 | still ruling | 25 | 11 | 8 | 18 | 4 rises, 1 turncoat, 3 reversals, 5 deaths, 1 warning, 2 contingents, 3 sea beats, 1 comeback, 5 friends abroad | 2 (seasons 8 to 9) | 632 |
| 133 | in exile at the end | 17 | 2 | 12 | 12 | 3 rises, 1 turncoat, 3 reversals, 6 deaths, 1 warning, 1 war, 1 sea beat, 1 friend abroad | 5 (seasons 16 to 20) | 473 |
| 134 | still ruling | 20 | 5 | 12 | 13 | 3 rises, 1 seat, 2 reversals, 8 deaths, 1 war, 1 turned battle, 1 sea beat, 3 friends abroad | 5 (seasons 16 to 20) | 649 |
| 135 | still ruling | 34 | 4 | 14 | 17 | 10 rises, 2 seats, 2 turncoats, 2 reversals, 14 deaths, 2 contingents, 1 sea beat, 1 friend abroad | 1 (seasons 2 to 2) | 629 |
| 136 | still ruling | 24 | 4 | 16 | 15 | 5 rises, 2 turncoats, 2 reversals, 10 deaths, 1 war, 1 sea beat, 3 friends abroad | 2 (seasons 1 to 2) | 617 |
| 137 | killed in season 11 | 18 | 0 | 12 | 12 | 5 rises, 1 seat, 3 turncoats, 1 reversal, 7 deaths, 1 warning | 1 (seasons 1 to 1) | 613 |
| 138 | killed in season 10 | 11 | 1 | 11 | 10 | 1 rise, 2 turncoats, 1 reversal, 5 deaths, 1 warning, 1 friend abroad | 3 (seasons 1 to 3) | 692 |
| 139 | killed in season 13 | 10 | 1 | 9 | 8 | 3 rises, 5 deaths, 1 warning, 1 friend abroad | 5 (seasons 8 to 12) | 519 |
| 140 | still ruling | 35 | 4 | 18 | 15 | 10 rises, 2 seats, 1 turncoat, 6 reversals, 12 deaths, 1 sea beat, 3 friends abroad | 1 (seasons 2 to 2) | 627 |
| 141 | still ruling | 25 | 2 | 14 | 14 | 7 rises, 2 seats, 3 reversals, 10 deaths, 1 war, 1 sea beat, 1 friend abroad | 3 (seasons 17 to 19) | 610 |
| 142 | in exile at the end | 25 | 3 | 10 | 14 | 8 rises, 1 seat, 2 turncoats, 1 reversal, 9 deaths, 1 warning, 3 friends abroad | 3 (seasons 18 to 20) | 498 |
| 143 | killed in season 10 | 17 | 1 | 17 | 12 | 3 rises, 3 turncoats, 2 reversals, 7 deaths, 1 warning, 1 friend abroad | 2 (seasons 1 to 2) | 657 |
| 144 | still ruling | 18 | 1 | 5 | 12 | 4 rises, 1 seat, 4 reversals, 7 deaths, 1 war, 1 friend abroad | 3 (seasons 6 to 8) | 625 |
| 145 | killed in season 8 | 5 | 1 | 5 | 5 | 1 rise, 2 deaths, 1 warning, 1 sea beat | 4 (seasons 1 to 4) | 770 |
| 146 | still ruling | 33 | 0 | 12 | 14 | 6 rises, 1 seat, 4 turncoats, 6 reversals, 14 deaths, 1 warning, 1 war | 2 (seasons 1 to 2) | 608 |
| 147 | still ruling | 33 | 1 | 11 | 14 | 9 rises, 2 seats, 4 turncoats, 1 reversal, 15 deaths, 1 war, 1 friend abroad | 2 (seasons 1 to 2) | 677 |
| 148 | still ruling | 21 | 3 | 9 | 14 | 7 rises, 2 seats, 1 reversal, 7 deaths, 1 war, 1 contingent, 1 sea beat, 1 friend abroad | 3 (seasons 15 to 17) | 633 |
| 149 | still ruling | 23 | 4 | 15 | 14 | 3 rises, 1 turncoat, 2 reversals, 12 deaths, 1 war, 1 sea beat, 3 friends abroad | 3 (seasons 16 to 18) | 600 |
| 150 | still ruling | 17 | 3 | 11 | 12 | 4 rises, 2 seats, 3 reversals, 4 deaths, 1 war, 3 friends abroad | 2 (seasons 1 to 2) | 704 |
