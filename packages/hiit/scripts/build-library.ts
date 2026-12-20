// Makes src/data/workouts.json from Paul's workout file (kept out of the repo).
// Run: npx vite-node packages/hiit/scripts/build-library.ts -- <path to source .json>
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BRAND, buildLibrary, workoutSeconds } from '../src/domain/parse';

const src = process.argv.filter((a) => a.endsWith('.json')).pop();
if (!src) throw new Error('Give the source .json path');
const lib = buildLibrary(JSON.parse(readFileSync(src, 'utf8')));
const text = JSON.stringify(lib);
const brand = text.match(BRAND);
if (brand) throw new Error(`Brand names left in: ${[...new Set(brand)].join(', ')}`);
const out = fileURLToPath(new URL('../src/data/workouts.json', import.meta.url));
writeFileSync(out, JSON.stringify(lib, null, 0).replace(/\},\{"id"/g, '},\n{"id"') + '\n');
const byKind = lib.reduce<Record<string, number>>((m, w) => ({ ...m, [w.kind]: (m[w.kind] ?? 0) + 1 }), {});
const timed = lib.filter((w) => workoutSeconds(w).allTimed).length;
console.log(`${lib.length} workouts`, byKind, `fully timed: ${timed}`, `bytes: ${text.length}`);
