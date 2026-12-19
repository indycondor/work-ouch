// THE only module that touches storage (pattern §4 rule 2). UI calls these
// functions and never builds Firestore paths or queries itself.
import {
  GoogleAuthProvider, onAuthStateChanged, signInWithRedirect, signOut as fbSignOut, type User,
} from 'firebase/auth';
import {
  collection, doc, getDoc, onSnapshot, orderBy, query, setDoc,
} from 'firebase/firestore';
import { live, restore, softDelete, type WorkoutCompletion } from '@work-ouch/core';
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

// --- PT: photos imported from the user's own copy of a program ------------------
// groups/{gid}/ptPhotos/{key} = { mime, data (base64), updatedAt }. Private to the group;
// never part of the public repo or hosted bundle.
export interface PtPhotoDoc { mime: string; data: string; updatedAt: number }

/** Live map of photo key → data URL. */
export function watchPtPhotos(gid: string, cb: (photos: Record<string, string>) => void): () => void {
  return onSnapshot(collection(db, 'groups', gid, 'ptPhotos'), (snap) => {
    const out: Record<string, string> = {};
    for (const d of snap.docs) {
      const p = d.data() as PtPhotoDoc;
      out[d.id] = `data:${p.mime};base64,${p.data}`;
    }
    cb(out);
  });
}

export function savePtPhoto(gid: string, key: string, mime: string, data: string, now: number): void {
  void setDoc(doc(db, 'groups', gid, 'ptPhotos', key), { mime, data, updatedAt: now } satisfies PtPhotoDoc);
}
