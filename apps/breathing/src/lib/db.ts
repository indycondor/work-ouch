// Local persistence abstraction (BRD §8: local-only, offline, single user).
//
// Everything reads/writes through this module so storage is swappable and the
// rest of the app never touches IndexedDB directly. IndexedDB works inside a
// Capacitor WebView unchanged, so this does not block the future native wrap.

import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  DayCompletion,
  ImstSession,
  PimaxTest,
  Settings,
  WeeklyPlan,
} from '@/domain/types';

interface TrainerDB extends DBSchema {
  pimaxTests: { key: string; value: PimaxTest; indexes: { byDate: string } };
  imstSessions: { key: string; value: ImstSession; indexes: { byDate: string } };
  dayCompletions: { key: string; value: DayCompletion; indexes: { byDate: string } };
  plans: { key: string; value: WeeklyPlan };
  settings: { key: string; value: Settings };
}

const DB_NAME = 'workout-tracker';
const DB_VERSION = 1;
const SETTINGS_KEY = 'singleton';

let dbPromise: Promise<IDBPDatabase<TrainerDB>> | null = null;

function getDb(): Promise<IDBPDatabase<TrainerDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TrainerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const pimax = db.createObjectStore('pimaxTests', { keyPath: 'id' });
        pimax.createIndex('byDate', 'date');

        const imst = db.createObjectStore('imstSessions', { keyPath: 'id' });
        imst.createIndex('byDate', 'date');

        const comp = db.createObjectStore('dayCompletions', { keyPath: 'id' });
        comp.createIndex('byDate', 'date');

        db.createObjectStore('plans', { keyPath: 'id' });
        db.createObjectStore('settings');
      },
    });
  }
  return dbPromise;
}

// --- PImax tests -----------------------------------------------------------
export async function putPimaxTest(t: PimaxTest): Promise<void> {
  await (await getDb()).put('pimaxTests', t);
}
export async function getPimaxTests(): Promise<PimaxTest[]> {
  const all = await (await getDb()).getAllFromIndex('pimaxTests', 'byDate');
  return all;
}
export async function getLatestPimax(): Promise<PimaxTest | null> {
  const all = await getPimaxTests();
  return all.length ? all[all.length - 1] : null;
}

// --- IMST sessions ---------------------------------------------------------
export async function putImstSession(s: ImstSession): Promise<void> {
  await (await getDb()).put('imstSessions', s);
}
export async function getImstSessions(): Promise<ImstSession[]> {
  return (await getDb()).getAllFromIndex('imstSessions', 'byDate');
}

// --- Day completions -------------------------------------------------------
export async function putDayCompletion(c: DayCompletion): Promise<void> {
  await (await getDb()).put('dayCompletions', c);
}
export async function getDayCompletions(): Promise<DayCompletion[]> {
  return (await getDb()).getAllFromIndex('dayCompletions', 'byDate');
}

// --- Plans -----------------------------------------------------------------
export async function putPlan(p: WeeklyPlan): Promise<void> {
  await (await getDb()).put('plans', p);
}
export async function getPlan(id: string): Promise<WeeklyPlan | undefined> {
  return (await getDb()).get('plans', id);
}
export async function getAllPlans(): Promise<WeeklyPlan[]> {
  return (await getDb()).getAll('plans');
}

// --- Settings (singleton) --------------------------------------------------
export async function getSettings(): Promise<Settings | undefined> {
  return (await getDb()).get('settings', SETTINGS_KEY);
}
export async function putSettings(s: Settings): Promise<void> {
  await (await getDb()).put('settings', s, SETTINGS_KEY);
}
