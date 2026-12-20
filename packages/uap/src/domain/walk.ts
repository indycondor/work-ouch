// The guided walkthrough (BRD §5): one step per letter (A1/A2/A3 together), a weight and reps
// entry per set prefilled from last time, and a rest timer that never blocks. Pure.
import type { SyncedRecord } from '@work-ouch/core';
import { norm } from './norm';
import type { Dose, Item, Workout } from './types';

export interface StepItem { index: number; item: Item; dose: Dose }
export interface Step { letter: string; items: StepItem[] }

/** Items grouped by letter, without those not done this week. */
export function steps(w: Workout, week: number): Step[] {
  const out: Step[] = [];
  w.items.forEach((item, index) => {
    const dose = item.weeks[week - 1] ?? null;
    if (!dose) return;
    const letter = item.slot[0];
    const last = out.at(-1);
    if (last && last.letter === letter) last.items.push({ index, item, dose });
    else out.push({ letter, items: [{ index, item, dose }] });
  });
  return out;
}

export interface SetEntry { weight: string; reps: string; done: boolean }

export interface ActiveRun {
  workoutId: string;
  week: number;
  /** The plan slot this fulfils ("dayIndex:key"), or null when opened outside the plan. */
  slotId: string | null;
  /** Override: "Continue the program from here" was picked (BRD §4). */
  continueHere?: boolean;
  step: number;
  startedAt: number;
  /** By item index: one entry per set. */
  sets: Record<number, SetEntry[]>;
  rest: { until: number; total: number } | null;
}

/** What was lifted last time, per exercise (from the logs). */
export type Prefill = (name: string) => { weight: number | null; reps: number | null }[] | undefined;

export function startRun(w: Workout, week: number, slotId: string | null, now: number, prefill: Prefill = () => undefined): ActiveRun {
  const sets: Record<number, SetEntry[]> = {};
  for (const step of steps(w, week)) {
    for (const { index, item, dose } of step.items) {
      const last = prefill(item.name) ?? [];
      sets[index] = Array.from({ length: Math.max(1, dose.sets) }, (_, i) => {
        const prev = last[i] ?? last.at(-1);
        return { weight: prev?.weight != null ? String(prev.weight) : '', reps: prev?.reps != null ? String(prev.reps) : '', done: false };
      });
    }
  }
  return { workoutId: w.id, week, slotId, step: 0, startedAt: now, sets, rest: null };
}

export function setField(run: ActiveRun, index: number, set: number, field: 'weight' | 'reps', value: string): ActiveRun {
  const list = run.sets[index]?.map((e, i) => (i === set ? { ...e, [field]: value } : e));
  return list ? { ...run, sets: { ...run.sets, [index]: list } } : run;
}

/** Ticks a set; ticking it done starts that exercise's rest. */
export function toggleSet(run: ActiveRun, index: number, set: number, restSec: number | undefined, now: number): ActiveRun {
  const list = run.sets[index];
  if (!list?.[set]) return run;
  const done = !list[set].done;
  const next = { ...run, sets: { ...run.sets, [index]: list.map((e, i) => (i === set ? { ...e, done } : e)) } };
  if (done && restSec) next.rest = { until: now + restSec * 1000, total: restSec };
  return next;
}

export function startRest(run: ActiveRun, sec: number, now: number): ActiveRun {
  return { ...run, rest: { until: now + sec * 1000, total: sec } };
}

export const clearRest = (run: ActiveRun): ActiveRun => ({ ...run, rest: null });

export function restLeft(run: ActiveRun, now: number): number {
  return run.rest ? Math.max(0, run.rest.until - now) : 0;
}

export function goTo(run: ActiveRun, step: number, total: number): ActiveRun {
  return { ...run, step: Math.max(0, Math.min(total, step)), rest: null };
}

// --- Logs ------------------------------------------------------------------------

export interface LoggedSet { weight: number | null; reps: number | null }
export interface LoggedExercise { name: string; sets: LoggedSet[] }

/** One finished UAP workout with what was lifted (groups/{gid}/uapLogs/{id}). */
export interface UapLog extends SyncedRecord {
  workoutId: string;
  week: number;
  date: string;
  completionId: string;
  exercises: LoggedExercise[];
}

const num = (s: string): number | null => {
  const n = Number(s.replace(',', '.'));
  return s.trim() !== '' && Number.isFinite(n) ? n : null;
};

/** The sets worth keeping: ticked, or with a number typed in. */
export function loggedExercises(w: Workout, run: ActiveRun): LoggedExercise[] {
  const out: LoggedExercise[] = [];
  for (const [i, entries] of Object.entries(run.sets)) {
    const item = w.items[Number(i)];
    if (!item || item.weeks[run.week - 1] === null) continue;
    const sets = entries
      .filter((e) => e.done || e.weight.trim() || e.reps.trim())
      .map((e) => ({ weight: num(e.weight), reps: num(e.reps) }));
    if (sets.length) out.push({ name: item.name, sets });
  }
  return out;
}

/** Last time each exercise was logged, newest first wins. */
export function prefillFrom(logs: UapLog[]): Prefill {
  const sorted = [...logs].filter((l) => l.deletedAt === undefined).sort((a, b) => b.createdAt - a.createdAt);
  return (name) => {
    const key = norm(name);
    for (const log of sorted) {
      const ex = log.exercises.find((e) => norm(e.name) === key && e.sets.some((s) => s.weight !== null || s.reps !== null));
      if (ex) return ex.sets;
    }
    return undefined;
  };
}

/** History for one exercise: date, week and sets, newest first. */
export function historyFor(logs: UapLog[], name: string): { date: string; sets: LoggedSet[] }[] {
  const key = norm(name);
  return logs
    .filter((l) => l.deletedAt === undefined)
    .sort((a, b) => b.createdAt - a.createdAt)
    .flatMap((l) => l.exercises.filter((e) => norm(e.name) === key).map((e) => ({ date: l.date, sets: e.sets })));
}

/** "3 × 8-10 · rest 30 s" */
export function doseLabel(d: Dose): string {
  const parts = [d.sets > 1 ? `${d.sets} × ${d.reps}` : d.reps];
  if (d.work && !/\d\s?s\b/.test(d.reps)) parts.push(`${d.work} s on`);
  if (d.repRest) parts.push(`${secLabel(d.repRest)} between reps`);
  if (d.rest) parts.push(`rest ${secLabel(d.rest)}`);
  return parts.join(' · ');
}

export function secLabel(s: number): string {
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} min ${r} s` : `${m} min`;
}

/** How many timed reps a drill has: the top of "8-10", or 1. */
export function repCount(d: Dose): number {
  const m = /^(\d+)(?:-(\d+))?\b/.exec(d.reps);
  return m ? Number(m[2] ?? m[1]) : 1;
}
