// The module's single completion path (pattern §4 rule 3): every finished Strength workout goes
// through saveWorkout(), which logs it to the hub calendar with complete() and keeps the details.
import { complete, saveStrengthLog } from '@work-ouch/cloud';
import { newRecordFields } from '@work-ouch/core';
import { blocksCompleted, completionTitle, logBlocks, type ActiveRun, type MaxOf, type StrengthLog } from '../domain/run';

export function saveWorkout(groupId: string, uid: string, run: ActiveRun, maxOf: MaxOf, today: string, now: number): void {
  const logId = crypto.randomUUID();
  const startedAt = run.startedAt ?? now;
  const durationSec = Math.max(60, Math.round((now - startedAt) / 1000));
  const c = complete(groupId, uid, { module: 'strength', date: today, title: completionTitle(run), durationSec, detailRecordId: logId });
  const log: StrengthLog = {
    ...newRecordFields(logId, now, uid),
    date: today,
    setup: run.workout.setup,
    startedAt,
    endedAt: now,
    completionId: c.id,
    blocksCompleted: blocksCompleted(run),
    blockCount: run.workout.blocks.length,
    blocks: logBlocks(run, maxOf),
  };
  saveStrengthLog(groupId, log);
}
