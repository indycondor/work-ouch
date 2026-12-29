// @work-ouch/core: shared types every Work Ouch app builds on.
//
// Pure TypeScript only (pattern §4 rule 1): no React, storage, DOM or Date.now().
// These conventions keep the backend swappable: local-only (Variant L) today,
// Firebase sync (Variant S) later, without changing app code.

/** Milliseconds since the Unix epoch, set by the client (pattern §5). */
export type EpochMs = number;

/** The modules that make up Work Ouch. The hub plans and tracks across all of them. */
export type ModuleId = 'breathing' | 'hiit' | 'uap' | 'strength' | 'pt' | 'challenges';

/**
 * Fields every stored record carries so it can sync later:
 * - `id`: random UUID, never a counter, so records from two devices never collide.
 * - `ownerId`: 'local' until accounts exist; a Firebase uid afterwards.
 * - `deletedAt`: soft delete (tombstone) so deletions can sync and be undone.
 */
export interface SyncedRecord {
  id: string;
  ownerId: string;
  createdAt: EpochMs;
  updatedAt: EpochMs;
  deletedAt?: EpochMs;
}

/** Owner id used before accounts exist. */
export const LOCAL_OWNER = 'local';

/**
 * A finished workout from any module, in the one shape the hub understands.
 * Modules keep their own detailed records; this is the summary the hub tracks.
 * All writes go through each app's single completion service (pattern §4 rule 3).
 */
export interface WorkoutCompletion extends SyncedRecord {
  /** Which module it came from; 'orange-theory' for a one-tap OTF day; 'cardio' for a planned cardio day. */
  module: ModuleId | 'orange-theory' | 'cardio';
  /** Local calendar day the workout counts for: 'YYYY-MM-DD'. */
  date: string;
  title: string;
  durationSec?: number;
  /** Id of the planned session this fulfils, if it was planned. */
  plannedSessionId?: string;
  /** Id of the module's own detailed record (e.g. an IMST session). */
  detailRecordId?: string;
}

/** Builds the sync fields for a new record. Time and id are passed in to keep this pure. */
export function newRecordFields(id: string, now: EpochMs, ownerId: string = LOCAL_OWNER): SyncedRecord {
  return { id, ownerId, createdAt: now, updatedAt: now };
}

/** What a module reports when a workout is finished. */
export interface CompletionInput {
  module: ModuleId | 'orange-theory' | 'cardio';
  date: string;
  title: string;
  durationSec?: number;
  plannedSessionId?: string;
  detailRecordId?: string;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Builds a WorkoutCompletion. Pure: the id, time and owner are passed in.
 * Throws on an invalid date or empty title so bad records never reach storage.
 */
export function buildCompletion(
  input: CompletionInput,
  id: string,
  now: EpochMs,
  ownerId: string = LOCAL_OWNER,
): WorkoutCompletion {
  if (!ISO_DAY.test(input.date)) throw new Error(`Invalid date: ${input.date}`);
  const title = input.title.trim();
  if (!title) throw new Error('A completion needs a title');
  const c: WorkoutCompletion = { ...newRecordFields(id, now, ownerId), module: input.module, date: input.date, title };
  if (input.durationSec !== undefined) c.durationSec = input.durationSec;
  if (input.plannedSessionId) c.plannedSessionId = input.plannedSessionId;
  if (input.detailRecordId) c.detailRecordId = input.detailRecordId;
  return c;
}

/** Marks a record deleted (tombstone) instead of removing it, so the delete can sync and be undone. */
export function softDelete<T extends SyncedRecord>(record: T, now: EpochMs): T {
  return { ...record, deletedAt: now, updatedAt: now };
}

/** Reverses softDelete. */
export function restore<T extends SyncedRecord>(record: T, now: EpochMs): T {
  const { deletedAt: _gone, ...rest } = record;
  return { ...(rest as T), updatedAt: now };
}

/** Live (not deleted) records only. */
export function live<T extends SyncedRecord>(records: T[]): T[] {
  return records.filter((r) => r.deletedAt === undefined);
}

/** The local calendar day of a Date as 'YYYY-MM-DD'. Pure: the caller passes the Date. */
export function localIsoDay(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * New max (Paul, 2026-12-29): a completed set beats the saved max when its weight is heavier and
 * its reps (when typed) reach the bottom of the target ("8-10 each side" → 8). With no max saved
 * there's nothing to beat. Returns the new max, or null.
 */
export function beatsMax(max: number | null | undefined, lb: number | null | undefined, reps: number | null | undefined, target: string): number | null {
  if (max == null || lb == null || !(lb > max)) return null;
  const low = Number.parseInt(target.match(/\d+/)?.[0] ?? '', 10);
  if (reps != null && Number.isFinite(low) && reps < low) return null;
  return lb;
}
