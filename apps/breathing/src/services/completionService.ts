// THE single completion abstraction (BRD §8, NFR).
//
// Every "I finished something" event in the app — IMST sessions, workout days,
// Orange Theory substitutions — flows through completeImst() / completeDay()
// here. Nothing else writes completion records directly to the DB.
//
// This is deliberately the ONE place a future Capacitor + HealthKit plugin
// hooks in: see syncToHealth() below. Keep it that way — do not scatter
// completion writes elsewhere.

import { nanoId } from '@/lib/id';
import { todayIso } from '@/lib/date';
import { putDayCompletion, putImstSession } from '@/lib/db';
import type {
  CompletionSource,
  DayCompletion,
  ImstSession,
  PlannedDayType,
} from '@/domain/types';

/** Placeholder for the deferred Apple Health write (BRD §6, §8). */
async function syncToHealth(_event: ImstSession | DayCompletion): Promise<void> {
  // No-op on web. A later Capacitor build replaces this single function body
  // with a HealthKit plugin call — nothing else in the app changes.
  return;
}

export interface CompleteImstInput {
  breathsCompleted: number;
  breathsTarget: number;
  resistanceValue: number;
  resistanceScale: ImstSession['resistanceScale'];
  targetPercent: number;
  date?: string;
}

export async function completeImst(input: CompleteImstInput): Promise<ImstSession> {
  const session: ImstSession = {
    id: nanoId(),
    date: input.date ?? todayIso(),
    breathsCompleted: input.breathsCompleted,
    breathsTarget: input.breathsTarget,
    resistanceValue: input.resistanceValue,
    resistanceScale: input.resistanceScale,
    targetPercent: input.targetPercent,
  };
  await putImstSession(session);
  await syncToHealth(session);
  return session;
}

export interface CompleteDayInput {
  weekday: number;
  plannedType: PlannedDayType;
  source: CompletionSource;
  date?: string;
}

export async function completeDay(input: CompleteDayInput): Promise<DayCompletion> {
  const completion: DayCompletion = {
    id: nanoId(),
    date: input.date ?? todayIso(),
    weekday: input.weekday,
    plannedType: input.plannedType,
    source: input.source,
  };
  await putDayCompletion(completion);
  await syncToHealth(completion);
  return completion;
}
