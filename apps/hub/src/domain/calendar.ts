// Pure calendar helpers for the hub's month view. No Date.now(): "today" is passed in.
import type { WorkoutCompletion } from '@work-ouch/core';

export interface CalendarDay {
  /** 'YYYY-MM-DD' */
  date: string;
  day: number;
  inMonth: boolean;
}

export interface YearMonth {
  year: number;
  /** 1-12 */
  month: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function isoDay(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function yearMonthOf(date: string): YearMonth {
  return { year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) };
}

export function addMonths({ year, month }: YearMonth, delta: number): YearMonth {
  const zeroBased = year * 12 + (month - 1) + delta;
  return { year: Math.floor(zeroBased / 12), month: (zeroBased % 12) + 1 };
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 0 = Monday … 6 = Sunday. */
function mondayIndex(year: number, month: number, day: number): number {
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
}

/** Weeks (Monday first) covering the whole month, padded with days from the neighbouring months. */
export function monthGrid({ year, month }: YearMonth): CalendarDay[][] {
  const lead = mondayIndex(year, month, 1);
  const total = daysInMonth(year, month);
  const prev = addMonths({ year, month }, -1);
  const next = addMonths({ year, month }, 1);
  const prevTotal = daysInMonth(prev.year, prev.month);

  const cells: CalendarDay[] = [];
  for (let i = lead; i > 0; i--) {
    const d = prevTotal - i + 1;
    cells.push({ date: isoDay(prev.year, prev.month, d), day: d, inMonth: false });
  }
  for (let d = 1; d <= total; d++) cells.push({ date: isoDay(year, month, d), day: d, inMonth: true });
  for (let d = 1; cells.length % 7 !== 0; d++) {
    cells.push({ date: isoDay(next.year, next.month, d), day: d, inMonth: false });
  }

  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Completions grouped by date, each day's list in the order given. */
export function byDate(items: WorkoutCompletion[]): Map<string, WorkoutCompletion[]> {
  const map = new Map<string, WorkoutCompletion[]>();
  for (const c of items) {
    const list = map.get(c.date);
    if (list) list.push(c);
    else map.set(c.date, [c]);
  }
  return map;
}

/** Number of distinct days with at least one workout in the given month. */
export function activeDaysInMonth(items: WorkoutCompletion[], { year, month }: YearMonth): number {
  const prefix = `${year}-${pad(month)}-`;
  return new Set(items.filter((c) => c.date.startsWith(prefix)).map((c) => c.date)).size;
}
