// Builds src/data/library.json from the exercise tables in docs/strength-exercises.md, so the
// doc Paul reviews stays the one source of truth for names, levels, Home/Gym and doses.
// Run: npm run library -w @work-ouch/strength
// Cues (our own words) and GIF links live in src/data/extras.ts, keyed by the same IDs.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const src = readFileSync(here('../../../docs/strength-exercises.md'), 'utf8');

const out = [];
for (const line of src.split('\n')) {
  const m = /^\| ([ULCF])-([A-Z]+)-(\d\d) \| (.+?) \| (Bodyweight|Medium|Heavy) \| (Home|Gym|Both) \| (.+?) \| (.+?) \|$/.exec(line);
  if (!m) continue;
  const [, focus, group, num, name, level, where, equipment, dose] = m;
  out.push({ id: `${focus}-${group}-${num}`, name, focus, group, level: level.toLowerCase(), where: where.toLowerCase(), equipment, dose });
}
if (out.length < 100) throw new Error(`Only ${out.length} exercises found: has the table layout changed?`);
writeFileSync(here('../src/data/library.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`Wrote ${out.length} exercises`);
