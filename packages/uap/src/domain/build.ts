// Small builders so the phase files read like the PDF tables.
import type { DaysPerWeek, Dose, Item, Kind, PlanDay, Presets, Workout } from './types';

/**
 * A dose string per week, split by ';'. One entry = same every week.
 *   "3x8-10 r30"           3 sets of 8-10, rest 30 s
 *   "4x20s w20 rr40"       4 reps of 20 s work, 40 s between reps
 *   "2x6 (3 each foot) r120"
 *   "-"                    not done that week
 */
export function doses(spec: string, weeks: number): (Dose | null)[] {
  const parts = spec.split(';').map((s) => s.trim());
  const list = parts.length === 1 ? Array(weeks).fill(parts[0]) : parts;
  if (list.length !== weeks) throw new Error(`Expected ${weeks} weeks in "${spec}"`);
  return list.map(dose);
}

export function dose(s: string): Dose | null {
  if (s === '-') return null;
  const m = /^(\d+)x(.+)$/.exec(s);
  if (!m) throw new Error(`Bad dose "${s}"`);
  const d: Dose = { sets: Number(m[1]), reps: '' };
  let rest = m[2];
  const take = (re: RegExp) => {
    const t = re.exec(rest);
    if (!t) return undefined;
    rest = rest.replace(re, '');
    return Number(t[1]);
  };
  d.work = take(/\s+w(\d+)\b/);
  d.repRest = take(/\s+rr(\d+)\b/);
  d.rest = take(/\s+r(\d+)\b/);
  d.reps = rest.trim();
  // A timed hold or "AMRAP 40s" gets a countdown.
  const timed = /^(?:AMRAP )?(\d+)s$/.exec(d.reps);
  if (timed && !d.work) d.work = Number(timed[1]);
  for (const k of ['work', 'repRest', 'rest'] as const) if (!d[k]) delete d[k];
  return d;
}

export interface ItemOpts { tempo?: string; after?: number; note?: string }

export function item(slot: string, name: string, spec: string, weeks: number, opts: ItemOpts = {}): Item {
  const it: Item = { slot, name, weeks: doses(spec, weeks) };
  if (opts.tempo) it.tempo = opts.tempo;
  if (opts.after) it.after = opts.after;
  if (opts.note) it.note = opts.note;
  return it;
}

/** A phase-scoped helper: w(key, name, kind, items, notes) with the phase id and week count filled in. */
export function phaseKit(phaseId: string, weeks: number) {
  return {
    /** Lift or core exercise: tempo first, as the PDFs print it. */
    x: (slot: string, name: string, tempo: string | undefined, spec: string, opts: Omit<ItemOpts, 'tempo'> = {}) =>
      item(slot, name, spec, weeks, { ...opts, tempo }),
    /** SAQ or conditioning drill. */
    d: (slot: string, name: string, spec: string, opts: Omit<ItemOpts, 'tempo'> = {}) => item(slot, name, spec, weeks, opts),
    w: (key: string, name: string, kind: Kind, items: Item[], notes?: string[]): Workout => {
      const wk: Workout = { id: `${phaseId}.${key}`, key, name, kind, items };
      if (notes?.length) wk.notes = notes;
      return wk;
    },
  };
}

/**
 * A day from text: "lower1 + core1 (skip the Cs)" → workouts with trims.
 * A day with no workout keys is a label: "=Active rest".
 */
export function day(text: string): PlanDay {
  if (text.startsWith('=')) return { workouts: [], label: text.slice(1) };
  return {
    workouts: text.split('+').map((p) => {
      const m = /^\s*([\w-]+)\s*(?:\((.+)\))?\s*$/.exec(p);
      if (!m) throw new Error(`Bad day "${text}"`);
      return m[2] ? { key: m[1], note: m[2] } : { key: m[1] };
    }),
  };
}

export const days = (...list: string[]): PlanDay[] => list.map(day);

export function presets(p: Record<DaysPerWeek, PlanDay[] | [PlanDay[], PlanDay[]]>): Presets {
  return p;
}
