// THE single completion path for Breathing (BRD §8, NFR).
//
// Every "I finished something" here (IMST sessions, workout days, Orange Theory
// substitutions) flows through completeImst() / completeDay(). Each writes the module's
// own record AND a hub calendar entry through Work Ouch's complete(), which is where a
// later Capacitor + HealthKit wrap hooks in (packages/cloud/src/completionService.ts).

import { complete, saveBreathing } from '@work-ouch/cloud';
import { nanoId } from '../lib/id';
import { todayIso } from '../lib/date';
import { useStore } from '../store/useStore';
import type { DayCompletion, ImstSession } from '../domain/types';
import { hubEntryForDay, type CompleteDayInput } from '../domain/hubEntry';
import { hubTitle } from '../domain/exercises';
export type { CompleteDayInput };

function session(): { gid: string; uid: string } {
  const { groupId, uid } = useStore.getState();
  if (!groupId || !uid) throw new Error('Breathing is not connected to an account');
  return { gid: groupId, uid };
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
  const { gid, uid } = session();
  const date = input.date ?? todayIso();
  const id = nanoId();
  const c = complete(gid, uid, {
    module: 'breathing', date, title: hubTitle('imst', { breaths: input.breathsCompleted }), detailRecordId: id,
  });
  const s: ImstSession = {
    id,
    date,
    breathsCompleted: input.breathsCompleted,
    breathsTarget: input.breathsTarget,
    resistanceValue: input.resistanceValue,
    resistanceScale: input.resistanceScale,
    targetPercent: input.targetPercent,
    completionId: c.id,
    savedAt: Date.now(),
  };
  saveBreathing(gid, 'sessions', s);
  return s;
}


export async function completeDay(input: CompleteDayInput): Promise<DayCompletion> {
  const { gid, uid } = session();
  const date = input.date ?? todayIso();
  const id = nanoId();
  const c = complete(gid, uid, { ...hubEntryForDay(input), date, detailRecordId: id });
  const d: DayCompletion = {
    id, date, weekday: input.weekday, plannedType: input.plannedType, source: input.source, completionId: c.id, savedAt: Date.now(),
  };
  saveBreathing(gid, 'days', d);
  return d;
}

export interface CompleteExerciseInput {
  kind: 'emst' | 'warmup' | 'downshift' | 'box';
  breathsCompleted: number;
  breathsTarget: number;
  durationSec: number;
  resistanceValue?: number;
  resistanceScale?: ImstSession['resistanceScale'];
  targetPercent?: number;
}

/** EMST, warm-up, downshift and box: same path as IMST (hub entry + module record). */
export function completeExercise(input: CompleteExerciseInput): ImstSession {
  const { gid, uid } = session();
  const date = todayIso();
  const id = nanoId();
  const minutes = Math.max(1, Math.round(input.durationSec / 60));
  const c = complete(gid, uid, {
    module: 'breathing', date, title: hubTitle(input.kind, { breaths: input.breathsCompleted, minutes }), detailRecordId: id,
  });
  const s: ImstSession = {
    id, date, kind: input.kind,
    breathsCompleted: input.breathsCompleted,
    breathsTarget: input.breathsTarget,
    durationSec: input.durationSec,
    resistanceValue: input.resistanceValue ?? 0,
    resistanceScale: input.resistanceScale ?? 'pressure',
    targetPercent: input.targetPercent ?? 0,
    completionId: c.id,
    savedAt: Date.now(),
  };
  saveBreathing(gid, 'sessions', s);
  return s;
}
