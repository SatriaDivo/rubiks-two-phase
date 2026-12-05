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

| nodes / instance | total nodes | measured wall | practice score |
|---|---|---|---|
| 12 M | 120 M | 27–44 s | **749,083** |
| 16 M | 160 M | 31–59 s | 766,899 |

16 M scores higher but its measured wall reached 59 s against a 60 s cap — no margin on a slower
grader. **12 M is what ships**: it finishes in 27–44 s, leaving 16–33 s of headroom, and three
consecutive runs produced byte-identical output (sha `6c91e00a0d99`).

## Practice score

| entry | score |
|---|---|
| house baseline, two-phase 1.0.0 | 585,405 |
| kit starter | 737,528 |
| **this entry** | **749,083** |

Per instance: 19, 19, 18, 19, 18, 17, 19, 18, 19, 16 moves against pars of 16, 14, 15, 14, 16, 14,
16, 15, 15, 15. Scoring is `200 + 800 · min(1, par/moves)²`, so one move off par 14 costs about a
fifth of that instance's length points.

## What did not work

- **Deeper phase 1** (`d1 <= 18` instead of 15, the starter's own ceiling): no score change at all,
  and the wall blew out to 56–71 s. The node ceiling, not the depth loop, is what bounds the result
  on these cubes.
- **A wall-clock deadline** at 40 s/56 s: reached 766,899, but it is the documented forfeit. Replaced
  with the fixed node count above.
