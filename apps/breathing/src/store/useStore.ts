// App-wide state (Zustand). Thin layer over the db module — loads records on
// init and re-reads after mutations that go through the completion service.

import { create } from 'zustand';
import type {
  DayCompletion,
  ImstSession,
  PimaxTest,
  Settings,
  WeeklyPlan,
} from '@/domain/types';
import * as db from '@/lib/db';
import { DEFAULT_PLAN } from '@/domain/plan/defaultPlan';

const DEFAULT_SETTINGS: Settings = {
  device: null,
  imstTargetDaysPerWeek: 6,
  imstBreathsPerSession: 30,
  imstTargetPercent: 75,
  retestIntervalDays: 14,
  activePlanId: 'default',
};

interface StoreState {
  ready: boolean;
  settings: Settings;
  plan: WeeklyPlan;
  pimaxTests: PimaxTest[];
  imstSessions: ImstSession[];
  dayCompletions: DayCompletion[];

  init: () => Promise<void>;
  refresh: () => Promise<void>;
  saveSettings: (patch: Partial<Settings>) => Promise<void>;
  addPimaxTest: (t: PimaxTest) => Promise<void>;
}

export const useStore = create<StoreState>((set, get) => ({
  ready: false,
  settings: DEFAULT_SETTINGS,
  plan: DEFAULT_PLAN,
  pimaxTests: [],
  imstSessions: [],
  dayCompletions: [],

  init: async () => {
    let settings = await db.getSettings();
    if (!settings) {
      settings = DEFAULT_SETTINGS;
      await db.putSettings(settings);
    }
    // Seed the default plan on first run.
    let plan = settings.activePlanId
      ? await db.getPlan(settings.activePlanId)
      : undefined;
    if (!plan) {
      plan = DEFAULT_PLAN;
      await db.putPlan(plan);
    }
    const [pimaxTests, imstSessions, dayCompletions] = await Promise.all([
      db.getPimaxTests(),
      db.getImstSessions(),
      db.getDayCompletions(),
    ]);
    set({ ready: true, settings, plan, pimaxTests, imstSessions, dayCompletions });
  },

  refresh: async () => {
    const [pimaxTests, imstSessions, dayCompletions] = await Promise.all([
      db.getPimaxTests(),
      db.getImstSessions(),
      db.getDayCompletions(),
    ]);
    set({ pimaxTests, imstSessions, dayCompletions });
  },

  saveSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    await db.putSettings(next);
    set({ settings: next });
  },

  addPimaxTest: async (t) => {
    await db.putPimaxTest(t);
    await get().refresh();
  },
}));
