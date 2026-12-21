// The workout library: src/data/workouts.json, built from Paul's file by scripts/build-library.ts.
import data from '../data/workouts.json';
import { FIXES, type BlockFix } from '../data/fixes';
import { KIND_LABEL, workoutSeconds, type Kind, type Workout } from './parse';
import { readSteps } from './steps';

/** Paul's block corrections, applied where the block still reads as it did. */
export function applyFixes(lib: Workout[], fixes: BlockFix[] = FIXES): Workout[] {
  return lib.map((w) => {
    const mine = fixes.filter((f) => f.id === w.id);
    if (!mine.length) return w;
    return {
      ...w,
      blocks: w.blocks.map((b, i) => {
        const f = mine.find((x) => x.block === i && JSON.stringify(x.was) === JSON.stringify(b.lines));
        return f ? { ...b, lines: f.lines, seconds: f.seconds ?? b.seconds } : b;
      }),
    };
  });
}

/**
 * Paul (2026-12-20): a tread block with no length whose parts are all timed takes their total as
 * its length, as long as that's under 30 minutes.
 */
export function fillLengths(lib: Workout[]): Workout[] {
  return lib.map((w) => {
    let changed = false;
    const blocks = w.blocks.map((b) => {
      if (b.station !== 'tread' || b.seconds !== null) return b;
      const r = readSteps(b.lines.filter((l) => !/^each$/i.test(l.trim())).join(' + '));
      const steps = r?.phrases.flat();
      if (!r || r.repeat || !steps!.every((s) => s.seconds !== null)) return b;
      const total = steps!.reduce((t, s) => t + s.seconds!, 0);
      if (total <= 0 || total >= 30 * 60) return b;
      changed = true;
      return { ...b, seconds: total };
    });
    return changed ? { ...w, blocks } : w;
  });
}

/**
 * Paul (2026-12-21): in a Tread + Floor workout the floor comes first, then the tread. Row-only
 * blocks go with the floor; Tread/Row blocks with the tread. Each group keeps its own order.
 * (Applied after the fixes, which name blocks by their place in the source.)
 */
export function floorFirst(lib: Workout[]): Workout[] {
  const isFloor = (s: string) => s === 'floor' || s === 'row';
  return lib.map((w) => w.kind !== 'tread-floor' ? w : {
    ...w,
    blocks: [...w.blocks.filter((b) => isFloor(b.station)), ...w.blocks.filter((b) => !isFloor(b.station))],
  });
}

export const LIBRARY = floorFirst(fillLengths(applyFixes(data as Workout[])));
export const KINDS: Kind[] = ['tread-floor', 'tread', 'strength'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function dayLabel(day: string): string {
  const [m, d] = day.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

export function title(w: Workout): string {
  return w.focus ? `${KIND_LABEL[w.kind]} · ${w.focus}` : KIND_LABEL[w.kind];
}

export function minutesLabel(w: Workout): string {
  const { seconds, allTimed } = workoutSeconds(w);
  if (seconds === 0) return 'self-timed';
  return `${allTimed ? '' : '~'}${Math.round(seconds / 60)} min`;
}

/**
 * Complete enough to follow: every block has a length, about a full class (35+ min), not marked
 * partial in the source, real instructions, and Tread + Floor has both a tread and a floor part.
 * The rest stay in the library behind "Show incomplete" while their details get filled in.
 */
export function isComplete(w: Workout): boolean {
  const { seconds, allTimed } = workoutSeconds(w);
  const words = w.blocks.reduce((n, b) => n + b.lines.join(' ').split(/\s+/).filter(Boolean).length, 0);
  const bothParts = w.kind !== 'tread-floor'
    || (w.blocks.some((b) => b.station === 'floor') && w.blocks.some((b) => b.station !== 'floor'));
  return allTimed && seconds >= 35 * 60 && !w.partial && words >= 25 && bothParts;
}

export const COMPLETE = LIBRARY.filter(isComplete);

export function byId(id: string, lib = LIBRARY): Workout | undefined {
  return lib.find((w) => w.id === id);
}

/** Today's workout of a kind: the one listed for today's date, else the next listed day (wrapping). */
export function forDay(kind: Kind, mmdd: string, lib = LIBRARY): Workout | undefined {
  const list = lib.filter((w) => w.kind === kind).sort((a, b) => a.day.localeCompare(b.day));
  return list.find((w) => w.day >= mmdd) ?? list[0];
}

export function mmdd(d: Date): string {
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function blocksLabel(w: Workout): string {
  return w.blocks.length === 1 ? '1 block' : `${w.blocks.length} blocks`;
}
