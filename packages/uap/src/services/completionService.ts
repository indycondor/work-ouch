// The module's single completion path (pattern §4 rule 3): every finished UAP workout goes
// through saveRun(), which logs it to the hub calendar with complete(), keeps the sets lifted,
// and moves the program on. Returns the new program state for the caller to save.
import { complete, saveUapLog } from '@work-ouch/cloud';
import { newRecordFields } from '@work-ouch/core';
import { completionTitle, jumpTo, markDone, phaseOf, start, type ProgramState } from '../domain/program';
import { loggedExercises, type ActiveRun, type UapLog } from '../domain/walk';
import type { Workout } from '../domain/types';

export function saveRun(
  groupId: string,
  uid: string,
  workout: Workout,
  run: ActiveRun,
  state: ProgramState | null,
  today: string,
): ProgramState | null {
  const now = Date.now();
  const logId = crypto.randomUUID();
  const durationSec = Math.max(60, Math.round((now - run.startedAt) / 1000));
  const c = complete(groupId, uid, {
    module: 'uap', date: today, title: completionTitle(workout, run.week), durationSec, detailRecordId: logId,
  });
  const log: UapLog = {
    ...newRecordFields(logId, now, uid),
    workoutId: workout.id,
    week: run.week,
    date: today,
    completionId: c.id,
    exercises: loggedExercises(workout, run),
  };
  saveUapLog(groupId, log);

  if (run.continueHere) {
    const phase = phaseOf(workout.id);
    return phase ? jumpTo(state ?? start(today), phase.index, run.week, today) : state;
  }
  // Only tick the plan if it's still the week the workout was opened from.
  if (state && run.slotId && phaseOf(workout.id)?.index === state.phase && state.week === run.week) {
    return markDone(state, run.slotId, today);
  }
  return state;
}
