// @work-ouch/core: shared types every Work Ouch app builds on.
//
// Pure TypeScript only (pattern §4 rule 1): no React, storage, DOM or Date.now().
// These conventions keep the backend swappable: local-only (Variant L) today,
// Firebase sync (Variant S) later, without changing app code.

/** Milliseconds since the Unix epoch, set by the client (pattern §5). */
export type EpochMs = number;

/** The modules that make up Work Ouch. The hub plans and tracks across all of them. */
export type ModuleId = 'breathing' | 'hiit' | 'uap' | 'strength';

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
  module: ModuleId;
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
