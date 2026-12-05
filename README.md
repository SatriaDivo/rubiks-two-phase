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
over every cube, then a deep pass for the cubes still sitting on a long answer.

### Why the budget is smaller than the best score I could reach

I could reach 766,899. I am not shipping it. Measured wall time on one idle machine, four runs each:

| pass 1 | pass 2 | score | wall, 4 runs | spread | x2 (slower grader) |
|---|---|---|---|---|---|
| 8 M | 14 M | 766,899 | 41, 66, 71 s | **30 s** | 82–142 s — over the cap |
| 12 M flat | — | 749,083 | 27–44 s | 17 s | 54–88 s — no margin |
| **4 M** | **8 M** | **737,528** | **22.8, 25.0, 22.4, 22.8 s** | **2.5 s** | **45–50 s** |

The 60 s wall is for the whole set, and a run past it earns nothing on any column — the entry has no
score, ranks below every scored entry and takes no reward. Under that rule a configuration whose own
measured wall swings by 30 s on an idle machine is not a better entry than one that finishes in 23 s
every time; it is a coin flip on forfeiting everything. The deeper budget is worth 29,371 points and
risks the entire entry, so the shallow one ships.

Three consecutive runs at 4 M / 8 M produced byte-identical output (sha `04fae3229e905a8f`).

## Practice score

| entry | score |
|---|---|
| house baseline, two-phase 1.0.0 | 585,405 |
| kit starter | 737,528 |
| **this entry** | **737,528** |

Per instance: 19, 19, 19, 19, 18, 18, 19, 18, 19, 16 moves against pars of 16, 14, 15, 14, 16, 14,
16, 15, 15, 15. Scoring is `200 + 800 · min(1, par/moves)²`, so one move off par 14 costs about a
fifth of that instance's length points.

## What did not work

- **Deeper phase 1** (`d1 <= 18` instead of 15, the starter's own ceiling): no score change at all,
  and the wall blew out to 56–71 s. The node ceiling, not the depth loop, is what bounds the result
  on these cubes.
- **A third pass at 48 M for cubes still on 19 moves**: 63 s, score unchanged. Whatever stops those
  cubes, more nodes do not move it.
- **A wall-clock deadline** at 40 s/56 s: reached 766,899, but it is the documented forfeit. Replaced
  with the fixed node count above.
