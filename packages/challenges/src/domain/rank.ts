// Medals: gold, silver and bronze for the three best results. Lowest time wins a timed
// challenge; highest reps or distance wins a count challenge. Equal results share a place
// (1, 1, 3), so a tie for first is two golds and the next result gets bronze.
import type { Scoring } from './library';

export type Medal = 'gold' | 'silver' | 'bronze';
export const MEDAL_EMOJI: Record<Medal, string> = { gold: '🥇', silver: '🥈', bronze: '🥉' };
const MEDALS: Medal[] = ['gold', 'silver', 'bronze'];

export interface Ranked<T> { item: T; place: number; medal?: Medal }

/** Best first, with places and medals. `score` is ms for 'time', the count for 'count'. */
export function rank<T>(items: T[], scoring: Scoring, score: (t: T) => number): Ranked<T>[] {
  const dir = scoring.kind === 'time' ? 1 : -1;
  const sorted = [...items].sort((a, b) => dir * (score(a) - score(b)));
  let place = 0;
  return sorted.map((item, i) => {
    if (i === 0 || score(item) !== score(sorted[i - 1])) place = i + 1;
    return { item, place, medal: MEDALS[place - 1] };
  });
}

/** Where a new result would place among earlier ones (1 = best). */
export function placeOf(result: number, others: number[], scoring: Scoring): number {
  const better = others.filter((o) => (scoring.kind === 'time' ? o < result : o > result)).length;
  return better + 1;
}

/** The first name to record with a result: first word of the sign-in name, else of the email. */
export function firstName(displayName: string | null | undefined, email: string | null | undefined): string {
  const fromName = displayName?.trim().split(/\s+/)[0];
  if (fromName) return fromName;
  const local = email?.split('@')[0]?.split(/[._+-]/)[0];
  return local ? local[0].toUpperCase() + local.slice(1) : 'Me';
}

export function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${s}`;
}
