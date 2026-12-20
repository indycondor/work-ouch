// App-wide state (Zustand), fed live from the signed-in group's synced data.
// connect() subscribes; Firestore's offline cache applies writes at once and syncs
// later, so screens never wait on the network. Records whose hub calendar entry was
// removed are left out (see setLiveCompletions).

import { create } from 'zustand';
import {
  saveBreathing, saveBreathingSettings, watchBreathing, watchBreathingSettings,
} from '@work-ouch/cloud';
import type { BreathingTest, DayCompletion, ImstSession, PimaxTest, Settings, WeeklyPlan } from '../domain/types';
import { DEFAULT_PLAN } from '../domain/plan/defaultPlan';

export const DEFAULT_SETTINGS: Settings = {
  device: null,
  imstTargetDaysPerWeek: 6,
  imstBreathsPerSession: 30,
  imstTargetPercent: 75,
  retestIntervalDays: 14,
  activePlanId: 'default',
};

interface Raw {
  sessions: ImstSession[];
  days: DayCompletion[];
  live: Set<string> | null;
}

interface StoreState {
  ready: boolean;
  groupId: string | null;
  uid: string | null;
  settings: Settings;
  plan: WeeklyPlan;
  pimaxTests: PimaxTest[];
  /** IMST sessions only (streak and adherence count these). */
  imstSessions: ImstSession[];
  /** Every breathing session, all six exercises. */
  allSessions: ImstSession[];
  /** PEmax and breath-hold results. */
  tests: BreathingTest[];
  dayCompletions: DayCompletion[];
  raw: Raw;

  /** Subscribe to a group's data; returns the unsubscribe. */
  connect: (groupId: string, uid: string) => () => void;
  /** Ids of the hub calendar entries that still exist. */
  setLiveCompletions: (ids: Set<string>) => void;
  /** Kept for the screens that called it after a write: data is live now. */
  refresh: () => Promise<void>;
  saveSettings: (patch: Partial<Settings>) => Promise<void>;
  addPimaxTest: (t: PimaxTest) => Promise<void>;
  addTest: (t: BreathingTest) => void;
}

/** Sessions saved before the other exercises existed have no kind: they are IMST. */
export const isImst = (s: ImstSession) => !s.kind || s.kind === 'imst';

const bySaved = <T extends { date: string; savedAt?: number }>(a: T, b: T) =>
  a.date.localeCompare(b.date) || (a.savedAt ?? 0) - (b.savedAt ?? 0);

/**
 * Keep records with no calendar link, whose entry still exists, or that were just saved
 * (their calendar entry may land a moment later, so they don't blink out).
 */
function visible<T extends { completionId?: string; savedAt?: number }>(items: T[], live: Set<string> | null): T[] {
  const now = Date.now();
  return live ? items.filter((x) => !x.completionId || live.has(x.completionId) || now - (x.savedAt ?? 0) < 10_000) : items;
}

export const useStore = create<StoreState>((set, get) => {
  const derive = (raw: Raw) => ({
    raw,
    allSessions: visible(raw.sessions, raw.live),
    imstSessions: visible(raw.sessions, raw.live).filter(isImst),
    dayCompletions: visible(raw.days, raw.live),
  });

  return {
    ready: false,
    groupId: null,
    uid: null,
    settings: DEFAULT_SETTINGS,
    plan: DEFAULT_PLAN,
    pimaxTests: [],
    imstSessions: [],
    allSessions: [],
    tests: [],
    dayCompletions: [],
    raw: { sessions: [], days: [], live: null },

    connect: (groupId, uid) => {
      set({ groupId, uid, ready: false });
      const loaded = new Set<string>();
      const mark = (k: string) => {
        loaded.add(k);
        if (loaded.size === 5) set({ ready: true });
      };
      const offs = [
        watchBreathingSettings<Settings>(groupId, (s) => {
          set({ settings: { ...DEFAULT_SETTINGS, ...(s ?? {}) } });
          mark('settings');
        }),
        watchBreathing<PimaxTest>(groupId, 'pimax', (items) => {
          set({ pimaxTests: [...items].sort(bySaved) });
          mark('pimax');
        }),
        watchBreathing<ImstSession>(groupId, 'sessions', (items) => {
          set(derive({ ...get().raw, sessions: [...items].sort(bySaved) }));
          mark('sessions');
        }),
        watchBreathing<BreathingTest>(groupId, 'tests', (items) => {
          set({ tests: [...items].sort(bySaved) });
          mark('tests');
        }),
        watchBreathing<DayCompletion>(groupId, 'days', (items) => {
          set(derive({ ...get().raw, days: [...items].sort(bySaved) }));
          mark('days');
        }),
      ];
      return () => offs.forEach((off) => off());
    },

    setLiveCompletions: (ids) => set(derive({ ...get().raw, live: ids })),

    refresh: async () => {},

    saveSettings: async (patch) => {
      const next = { ...get().settings, ...patch };
      set({ settings: next });
      const gid = get().groupId;
      if (gid) saveBreathingSettings(gid, next);
    },

    addTest: (t) => {
      const gid = get().groupId;
      const test: BreathingTest = { ...t, savedAt: t.savedAt ?? Date.now() };
      if (gid) saveBreathing(gid, 'tests', test);
    },

    addPimaxTest: async (t) => {
      const gid = get().groupId;
      const test: PimaxTest = { ...t, savedAt: t.savedAt ?? Date.now() };
      if (gid) saveBreathing(gid, 'pimax', test);
    },
  };
});
