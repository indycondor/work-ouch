// Derived metrics for the dashboard (FR-8): IMST streak, weekly adherence,
// PImax trend series. Pure functions over stored records.

import { currentWeekDates, toIso } from '../lib/date';
import type { DayCompletion, ImstSession, PimaxTest } from './types';

/** Unique ISO dates that have at least one IMST session. */
function imstDatesSet(sessions: ImstSession[]): Set<string> {
  return new Set(sessions.map((s) => s.date));
}

/**
 * Current consecutive-day IMST streak, counting back from today. A gap of one
 * day (today not yet done) does not break a streak that ran through yesterday.
 */
export function imstStreak(sessions: ImstSession[], today = new Date()): number {
  const done = imstDatesSet(sessions);
  let streak = 0;
  const cursor = new Date(today);

  // Allow "today not done yet": start from today, but if today is missing,
  // begin the count at yesterday.
  // Local calendar day (toISOString would use UTC and shift evenings to tomorrow).
  const iso = (d: Date) => toIso(d);
  if (!done.has(iso(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (done.has(iso(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface WeeklyImstAdherence {
  completed: number;
  target: number;
  daysWithSession: string[];
}

/** IMST sessions completed this week vs. the 6-day target (BRD success metric). */
export function weeklyImstAdherence(
  sessions: ImstSession[],
  targetDays: number,
  ref = new Date(),
): WeeklyImstAdherence {
  const week = new Set(currentWeekDates(ref));
  const daysWithSession = [...imstDatesSet(sessions)].filter((d) => week.has(d));
  return { completed: daysWithSession.length, target: targetDays, daysWithSession };
}

export interface WeeklyPlanAdherence {
  completedDates: Set<string>;
  weekDates: string[];
}

/** Workout-day completions mapped onto the current week (FR-7). */
export function weeklyPlanAdherence(
  completions: DayCompletion[],
  ref = new Date(),
): WeeklyPlanAdherence {
  const weekDates = currentWeekDates(ref);
  const week = new Set(weekDates);
  const completedDates = new Set(
    completions.filter((c) => week.has(c.date)).map((c) => c.date),
  );
  return { completedDates, weekDates };
}

export interface PimaxPoint {
  date: string;
  pimax: number;
}

/** Chronological PImax series for the trend chart (FR-8). */
export function pimaxSeries(tests: PimaxTest[]): PimaxPoint[] {
  return [...tests]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => ({ date: t.date, pimax: t.pimaxCmH2O }));
}
