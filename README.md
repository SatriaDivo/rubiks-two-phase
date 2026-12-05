# Rubik's Cube Solver — two-phase with a work budget

Entry for make.fun's "Build the best Rubik's Cube solver, 6 December 2026" bounty
(`rubiks-cube-solver-01-run-20261206`, $150 over 50 places).

`main.ts` reads each `/input/<id>/cube.txt` and writes `/output/<id>/solution.txt`. Node 22,
standard library only, no dependencies. The solver is the kit's own two-phase implementation
(derived from cubejs 1.3.2, MIT — see NOTICE); what this entry changes is how the search is budgeted.

## The change

The starter gives every cube a node budget drawn from a fixed pool of 80 M and caps one cube at
28 M. That cap stops the search early. Raising it lifts the practice score from **737,528 to
766,899** — but spending the extra budget on a deadline instead is the wrong move, and the rules say
why.

### Why the budget is work, not time

The rules state: *"budget the wall by work, not by the clock: a search cut off by the clock answers
differently from one execution to the next."* A nondeterministic entry compares unequal between its
two executions and is **unranked, earning nothing on any column**. So a `Date.now()` deadline is not
merely risky, it is the one documented way to forfeit the whole entry.

This entry therefore uses a fixed node count, identical in every execution:

A flat budget wastes most of its nodes: a shallow pass already settles the easy cubes, and only the
long ones gain from going deeper. So the budget is spent in two deterministic passes — a shallow pass
over every cube, then a deep pass for the cubes still sitting on a long answer:

| pass 1 | pass 2 | total | measured wall | practice score |
|---|---|---|---|---|
| 12 M flat | — | 120 M | 27–44 s | 749,083 |
| 16 M flat | — | 160 M | 31–59 s | 766,899 |
| **8 M** | **14 M, only if ≥ 17 moves** | ~56 M | **36–37 s** | **766,899** |

The two-pass layout reaches the 16 M score for a third of the nodes, because the whole spread between
them was one cube, i004, at 19 moves against 16. It ships at 36–37 s of a 60 s cap, and three
consecutive runs produced byte-identical output (sha `d580f110f09784a7`).

## Practice score

| entry | score |
|---|---|
| house baseline, two-phase 1.0.0 | 585,405 |
| kit starter | 737,528 |
| **this entry** | **766,899** |

Per instance: 19, 19, 18, 16, 18, 17, 19, 18, 19, 16 moves against pars of 16, 14, 15, 14, 16, 14,
16, 15, 15, 15. Scoring is `200 + 800 · min(1, par/moves)²`, so one move off par 14 costs about a
fifth of that instance's length points.

## What did not work

- **Deeper phase 1** (`d1 <= 18` instead of 15, the starter's own ceiling): no score change at all,
  and the wall blew out to 56–71 s. The node ceiling, not the depth loop, is what bounds the result
  on these cubes.
- **A wall-clock deadline** at 40 s/56 s: reached 766,899, but it is the documented forfeit. Replaced
  with the fixed node count above.
