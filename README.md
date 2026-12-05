# Rubik's Cube Solver — two-phase with a measured deadline

Entry for make.fun's "Build the best Rubik's Cube solver, 6 December 2026" bounty
(`rubiks-cube-solver-01-run-20261206`, $150 over 50 places).

`main.ts` reads each `/input/<id>/cube.txt` and writes `/output/<id>/solution.txt`. Node 22,
standard library only, no dependencies. The solver is the kit's own two-phase implementation
(derived from cubejs 1.3.2, MIT — see NOTICE); what this entry changes is how the search is budgeted.

## The change

The starter gives every cube a node budget from a fixed pool of 80 M and caps a single cube at 28 M.
That cap is what stops the search: removing it, and letting the pool reach 70 M per cube, lifts the
practice score from **737,528 to 766,899**.

A bigger pool alone is not enough, because it ran 99 s against a 60 s wall for the whole set — and a
run past the wall earns nothing on any column. So the deadline is measured instead of guessed: the
clock is read once per instance, each cube gets a fair share of what is left, and the node budget is
that share converted at the ~2,600 nodes/ms this machine sustains. The same 766,899 comes out at a
40 s internal deadline, which finishes in about 50 s wall clock with margin for startup and writes.

Two runs at that setting produced byte-identical output, which the competition requires.

## Practice score

| entry | score |
|---|---|
| house baseline, two-phase 1.0.0 | 585,405 |
| kit starter | 737,528 |
| **this entry** | **766,899** |

Per instance: 19, 19, 18, 16, 18, 17, 19, 18, 19, 16 moves against pars of 16, 14, 15, 14, 16, 14,
16, 15, 15, 15.

## What did not work

Removing the solver's early-exit conditions (`bestLen === 16 && d1 >= 12`, and its 17 counterpart) so
phase 1 could descend further changed nothing: the depth loop is not what stops the search on these
cubes, the node ceiling is. Measured, not assumed — both variants scored exactly 766,899.
