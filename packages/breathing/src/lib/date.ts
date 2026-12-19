import { format, startOfWeek, addDays, differenceInCalendarDays } from 'date-fns';
import type { IsoDate } from '../domain/types';

/** Day-resolution ISO string for "now". */
export function todayIso(): IsoDate {
  return format(new Date(), 'yyyy-MM-dd');
}

export function toIso(d: Date): IsoDate {
  return format(d, 'yyyy-MM-dd');
}

/** 0 = Monday .. 6 = Sunday, matching PlannedDay.weekday. */
export function mondayIndex(d: Date = new Date()): number {
  return (d.getDay() + 6) % 7;
}

/** ISO dates for the current Mon..Sun week. */
export function currentWeekDates(ref: Date = new Date()): IsoDate[] {
  const monday = startOfWeek(ref, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => toIso(addDays(monday, i)));
}

export function daysSince(iso: IsoDate): number {
  return differenceInCalendarDays(new Date(), new Date(iso));
}

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
