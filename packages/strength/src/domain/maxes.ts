// Current maxes (BRD §5a): the heaviest weight Paul uses at the normal reps, in pounds, one per
// exercise, synced. Pure helpers; storage goes through @work-ouch/cloud.
import { live, newRecordFields, restore, softDelete, type SyncedRecord } from '@work-ouch/core';

export interface StrengthMax extends SyncedRecord {
  exerciseId: string;
  lb: number;
}

/** Live maxes by exercise id. */
export function maxMap(records: StrengthMax[]): Record<string, StrengthMax> {
  const out: Record<string, StrengthMax> = {};
  for (const m of live(records)) out[m.exerciseId] = m;
  return out;
}

/** Parses what was typed: a positive number of pounds, or null to clear. */
export function parseLb(text: string): number | null {
  const v = Number.parseFloat(text.replace(',', '.'));
  return Number.isFinite(v) && v > 0 ? Math.round(v * 10) / 10 : null;
}

/** The record to save after an edit, or null when there's nothing to change. */
export function editMax(existing: StrengthMax | undefined, exerciseId: string, lb: number | null, id: string, now: number, uid: string): StrengthMax | null {
  if (lb === null) return existing && existing.deletedAt === undefined ? softDelete(existing, now) : null;
  if (existing) {
    const base = existing.deletedAt !== undefined ? restore(existing, now) : existing;
    return { ...base, lb, updatedAt: now };
  }
  return { ...newRecordFields(id, now, uid), exerciseId, lb };
}
