// The workout library: src/data/workouts.json, built from Paul's file by scripts/build-library.ts.
import data from '../data/workouts.json';
import { KIND_LABEL, workoutSeconds, type Kind, type Workout } from './parse';

export const LIBRARY = data as Workout[];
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
