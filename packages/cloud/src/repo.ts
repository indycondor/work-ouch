// THE only module that touches storage (pattern §4 rule 2). UI calls these
// functions and never builds Firestore paths or queries itself.
import {
  GoogleAuthProvider, onAuthStateChanged, signInWithRedirect, signOut as fbSignOut, type User,
} from 'firebase/auth';
import {
  collection, doc, getDoc, onSnapshot, orderBy, query, setDoc,
} from 'firebase/firestore';
import { live, newRecordFields, restore, softDelete, type SyncedRecord, type WorkoutCompletion } from '@work-ouch/core';
import { auth, db } from './firebase';
import type { GroupDoc, UserDoc } from './model';

export type { User };

// --- Auth ------------------------------------------------------------------
export function watchUser(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}
export function signIn(): Promise<void> {
  return signInWithRedirect(auth, new GoogleAuthProvider());
}
export function signOut(): Promise<void> {
  return fbSignOut(auth);
}

// --- Group -----------------------------------------------------------------
/**
 * Returns the user's group id, creating a personal group on first sign-in.
 * Awaited (not fire-and-forget) because it must confirm with the server (pattern §5).
 */
export async function ensurePersonalGroup(user: User, newId: () => string): Promise<string> {
  const userRef = doc(db, 'users', user.uid);
  const existing = await getDoc(userRef);
  const gid = (existing.data() as UserDoc | undefined)?.groupId;
  if (gid) return gid;

  const groupId = newId();
  const group: GroupDoc = {
    name: 'Personal',
    createdBy: user.uid,
    memberIds: [user.uid],
    members: { [user.uid]: { name: user.displayName ?? 'Me' } },
  };
  // Group first: the rules only let you create a group that lists you as its sole member.
  await setDoc(doc(db, 'groups', groupId), group);
  await setDoc(userRef, { groupId } satisfies UserDoc);
  return groupId;
}

// --- Completions -----------------------------------------------------------
function completionsCol(gid: string) {
  return collection(db, 'groups', gid, 'completions');
}

/** Live completions, newest day first. */
export function watchCompletions(gid: string, cb: (items: WorkoutCompletion[]) => void): () => void {
  const q = query(completionsCol(gid), orderBy('date', 'desc'));
  return onSnapshot(q, (snap) => cb(live(snap.docs.map((d) => d.data() as WorkoutCompletion))));
}

/** Fire-and-forget: the offline cache applies it now and syncs later (pattern §5). */
export function saveCompletion(gid: string, c: WorkoutCompletion): void {
  void setDoc(doc(completionsCol(gid), c.id), c);
}

export function deleteCompletion(gid: string, c: WorkoutCompletion, now: number): void {
  void setDoc(doc(completionsCol(gid), c.id), softDelete(c, now));
}

export function undoDeleteCompletion(gid: string, c: WorkoutCompletion, now: number): void {
  void setDoc(doc(completionsCol(gid), c.id), restore(c, now));
}

// --- PT: last picked exercises per set ----------------------------------------
// groups/{gid}/ptPicks/{setId} = { exerciseIds, updatedAt }. Shared by phone and iPad.
export interface PtPick { exerciseIds: string[]; updatedAt: number }

export function watchPtPicks(gid: string, cb: (picks: Record<string, string[]>) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'ptPicks'), (snap) => {
    const out: Record<string, string[]> = {};
    for (const d of snap.docs) out[d.id] = (d.data() as PtPick).exerciseIds ?? [];
    cb(out);
  });
}

/** Fire-and-forget, like every other write (pattern §5). */
export function savePtPick(gid: string, setId: string, exerciseIds: string[], now: number): void {
  void setDoc(doc(db, 'groups', gid, 'ptPicks', setId), { exerciseIds, updatedAt: now } satisfies PtPick);
}


// --- Challenges: timed attempts with splits --------------------------------------
// groups/{gid}/challengeRuns/{id}. The completion (calendar, history) links to it with
// detailRecordId; a run whose completion was removed is no longer shown.
export interface ChallengeRun {
  id: string;
  challengeId: string;
  /** Who did it: first name from their login, and their account. */
  name: string;
  uid: string;
  startedAt: number;
  totalMs: number;
  /** Time spent on each station, in order. */
  splitsMs: number[];
  /** Result of a reps or distance challenge (highest wins). Not used by timed ones. */
  count?: number;
  completionId: string;
  updatedAt: number;
}

export function watchChallengeRuns(gid: string, cb: (runs: ChallengeRun[]) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'challengeRuns'), (snap) => {
    cb(snap.docs.map((d) => d.data() as ChallengeRun).sort((a, b) => b.startedAt - a.startedAt));
  });
}

/** Fire-and-forget, like every other write (pattern §5). */
export function saveChallengeRun(gid: string, run: ChallengeRun): void {
  void setDoc(doc(db, 'groups', gid, 'challengeRuns', run.id), run);
}

// --- Breathing: IMST sessions, PImax tests, weekly-plan days, settings ----------
// groups/{gid}/breathingSessions|breathingPimax|breathingDays|breathingTests/{id} and
// groups/{gid}/breathing/settings. The record shapes belong to the Breathing module;
// this layer only stores them. Firestore refuses undefined values, so they are dropped.
export type BreathingKind = 'sessions' | 'pimax' | 'days' | 'tests';
const BREATHING_COLS: Record<BreathingKind, string> = {
  sessions: 'breathingSessions', pimax: 'breathingPimax', days: 'breathingDays', tests: 'breathingTests',
};
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export function watchBreathing<T>(gid: string, kind: BreathingKind, cb: (items: T[]) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, BREATHING_COLS[kind]), (snap) => cb(snap.docs.map((d) => d.data() as T)));
}

/** Fire-and-forget, like every other write (pattern §5). */
export function saveBreathing(gid: string, kind: BreathingKind, item: { id: string }): void {
  void setDoc(doc(db, 'groups', gid, BREATHING_COLS[kind], item.id), plain(item));
}

export function watchBreathingSettings<T>(gid: string, cb: (s: T | null) => void): () => void {
  return onSnapshot(doc(db, 'groups', gid, 'breathing', 'settings'), (snap) => cb(snap.exists() ? (snap.data() as T) : null));
}

export function saveBreathingSettings(gid: string, settings: object): void {
  void setDoc(doc(db, 'groups', gid, 'breathing', 'settings'), plain(settings));
}

// --- UAP: where Paul is in the program, and what he lifted ---------------------------
// groups/{gid}/uap/program = { state, updatedAt } (one document, so phone and iPad agree on the week)
// groups/{gid}/uapLogs/{id} = one finished workout's sets. Shapes belong to the UAP module.
export function watchUapProgram<T>(gid: string, cb: (state: T | null) => void): () => void {
  return onSnapshot(doc(db, 'groups', gid, 'uap', 'program'), (snap) =>
    cb(snap.exists() ? ((snap.data() as { state: T | null }).state ?? null) : null));
}

/** Fire-and-forget, like every other write (pattern §5). null clears the program. */
export function saveUapProgram(gid: string, state: object | null, now: number): void {
  void setDoc(doc(db, 'groups', gid, 'uap', 'program'), plain({ state, updatedAt: now }));
}

export function watchUapLogs<T>(gid: string, cb: (logs: T[]) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'uapLogs'), (snap) => cb(snap.docs.map((d) => d.data() as T)));
}

export function saveUapLog(gid: string, log: { id: string }): void {
  void setDoc(doc(db, 'groups', gid, 'uapLogs', log.id), plain(log));
}

// groups/{gid}/uapMaxes/{key} = one current max per UAP exercise (soft-deleted when cleared)
export function watchUapMaxes<T>(gid: string, cb: (maxes: T[]) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'uapMaxes'), (snap) => cb(snap.docs.map((d) => d.data() as T)));
}

/** Keyed by the exercise's key so phone and iPad always edit the same record. */
export function saveUapMax(gid: string, max: { exerciseId: string }): void {
  void setDoc(doc(db, 'groups', gid, 'uapMaxes', max.exerciseId), plain(max));
}

// --- Strength: last setup, current maxes, finished workouts ---------------------------------
// groups/{gid}/strength/settings = last focus, level and Home/Gym (one document, shared by phone and iPad)
// groups/{gid}/strengthMaxes/{exerciseId} = one current max per exercise (soft-deleted when cleared)
// groups/{gid}/strengthLogs/{id} = one finished workout. Shapes belong to the Strength module.
export function watchStrengthSettings<T>(gid: string, cb: (s: T | null) => void): () => void {
  return onSnapshot(doc(db, 'groups', gid, 'strength', 'settings'), (snap) => cb(snap.exists() ? (snap.data() as T) : null));
}

/** Fire-and-forget, like every other write (pattern §5). */
export function saveStrengthSettings(gid: string, settings: object): void {
  void setDoc(doc(db, 'groups', gid, 'strength', 'settings'), plain(settings));
}

export function watchStrengthMaxes<T>(gid: string, cb: (maxes: T[]) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'strengthMaxes'), (snap) => cb(snap.docs.map((d) => d.data() as T)));
}

/** Keyed by exercise id so phone and iPad always edit the same record. */
export function saveStrengthMax(gid: string, max: { exerciseId: string }): void {
  void setDoc(doc(db, 'groups', gid, 'strengthMaxes', max.exerciseId), plain(max));
}

export function saveStrengthLog(gid: string, log: { id: string }): void {
  void setDoc(doc(db, 'groups', gid, 'strengthLogs', log.id), plain(log));
}

// --- Apple Health: workouts posted by the iPhone Shortcut -------------------------------------
// groups/{gid}/healthKeys/{key} = a sync address (SyncedRecord; its id is the secret, soft-deleted when stopped)
// groups/{gid}/healthInbox/{key}/uploads/{id} = { text }, one workout per line (parsed by the hub's domain/health.ts)
export function watchHealthKeys(gid: string, cb: (keys: SyncedRecord[]) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'healthKeys'), (snap) => cb(live(snap.docs.map((d) => d.data() as SyncedRecord))));
}

/** Awaited: the address must exist on the server before the Shortcut can use it. */
export async function createHealthKey(gid: string, ownerId: string, now: number): Promise<void> {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const key = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  await setDoc(doc(db, 'groups', gid, 'healthKeys', key), newRecordFields(key, now, ownerId));
}

/** Awaited, so "stopped" is only shown once the server refuses the old address. */
export async function stopHealthKey(gid: string, key: SyncedRecord, now: number): Promise<void> {
  await setDoc(doc(db, 'groups', gid, 'healthKeys', key.id), softDelete(key, now));
}

/** The raw text of every upload made with this key. */
export function watchHealthUploads(gid: string, key: string, cb: (texts: string[]) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'healthInbox', key, 'uploads'), (snap) =>
    cb(snap.docs.map((d) => (d.data() as { text: string }).text)));
}
