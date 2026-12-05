import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { moveName } from './cube.mjs';
import { initTables, solveOne } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
const ids = readdirSync(I).sort();

// The rules require the wall to be budgeted by work, not by the clock, because two executions that
// differ by a byte make the entry unranked. Every budget below is a constant node count, so the
// output is a function of the input alone.
//
// A flat 12 M per cube scored 749,083 and a flat 16 M scored 766,899; the whole difference was one
// cube, i004, at 19 moves against 16. So the budget is spent in two deterministic passes instead of
// one flat share: a shallow pass that settles the easy cubes, then a deep pass for the cubes still
// sitting on a long answer. That buys the i004 result without paying 16 M on cubes that never needed
// it, which is what keeps the whole set inside the cap.
const PASS1 = 8000000;    // every cube
const PASS2 = 14000000;   // only cubes whose answer is still long
const LONG = 17;          // a cube answered in this many moves or more gets the deep pass

const cubes = [];
for (const id of ids) {
  const s0 = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const r = solveOne(s0, PASS1);
  cubes.push({ id, s0, best: r.moves, len: r.moves.length });
}

for (const c of cubes) {
  if (c.len < LONG) continue;
  const r = solveOne(c.s0, PASS2);
  if (r.moves.length < c.len) {
    c.best = r.moves;
    c.len = r.moves.length;
  }
}

for (const c of cubes) {
  mkdirSync(join(O, c.id), { recursive: true });
  writeFileSync(join(O, c.id, 'solution.txt'), c.best.map(moveName).join(' ') + '\n');
}
