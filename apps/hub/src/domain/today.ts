// Pure helpers for the hub's Today view. "today" is always passed in.
import type { ModuleId, WorkoutCompletion } from '@work-ouch/core';
import { isoDay } from './calendar';

/** Monday-first week (7 'YYYY-MM-DD' days) containing `date`. */
export function weekOf(date: string): string[] {
  const [y, m, d] = date.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const mondayOffset = (new Date(t).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(t + (i - mondayOffset) * 86_400_000);
    return isoDay(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate());
  });
}

/** Whole days from a to b ('YYYY-MM-DD'), positive when b is later. */
export function daysBetween(a: string, b: string): number {
  const ms = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((ms(b) - ms(a)) / 86_400_000);
}

/** Most recent day a module was done, or null. Items may be in any order. */
export function lastDone(items: WorkoutCompletion[], module: ModuleId): string | null {
  let best: string | null = null;
  for (const c of items) if (c.module === module && (best === null || c.date > best)) best = c.date;
  return best;
}

export type LastDoneLabel =
  | { kind: 'never' }
  | { kind: 'today' }
  | { kind: 'yesterday' }
  /** 2–6 days ago: show the weekday name. */
  | { kind: 'weekday'; date: string }
  /** A week or more ago: show the date. */
  | { kind: 'date'; date: string };

export function lastDoneLabel(last: string | null, today: string): LastDoneLabel {
  if (last === null) return { kind: 'never' };
  const ago = daysBetween(last, today);
  if (ago <= 0) return { kind: 'today' };
  if (ago === 1) return { kind: 'yesterday' };
  if (ago < 7) return { kind: 'weekday', date: last };
  return { kind: 'date', date: last };
}
