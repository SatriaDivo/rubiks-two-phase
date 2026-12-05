import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { moveName } from './cube.mjs';
import { initTables, solveOne } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
const ids = readdirSync(I).sort();

// The wall is 60 s for the whole set and a run past it earns nothing on any column, so the deadline
// is measured rather than guessed. A node pool alone is not enough: the search stops when its own
// depth loop ends, so what a bigger budget buys is a longer search on the cubes that need it — and
// that only happens if the budget is above the ceiling the loop would otherwise hit (28 M in the
// starter, which is where 737 528 came from; 70 M reached 766 899 but ran 99 s).
const t0 = Date.now();
const WALL = Number(process.env.MAKEFUN_WALL_MS ?? 40000);
const NODES_PER_MS = 2600;              // measured on this machine; the ceiling rarely binds
const MAX_BUDGET = 140000000;           // above this the depth loop is what stops the search

let pool = 260000000;
for (let i = 0; i < ids.length; i++) {
  const id = ids[i];
  const s0 = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();

  const left = WALL - (Date.now() - t0);
  const rem = Math.max(1, ids.length - i);
  const share = Math.max(500, Math.floor(left / rem));
  const want = Math.floor(share * NODES_PER_MS + 6000000);
  const budget = Math.max(6000000, Math.min(MAX_BUDGET, Math.min(want, pool)));

  const r = solveOne(s0, budget);
  pool -= r.nodes;

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), r.moves.map(moveName).join(' ') + '\n');
}
