import { useEffect, useState } from 'react';
import { saveStrengthMax, saveStrengthSettings, watchStrengthMaxes, watchStrengthSettings } from '@work-ouch/cloud';
import { useSession } from '@work-ouch/shell';
import { DEFAULT_SETUP, normalizeSetup, type Setup } from '../domain/build';
import { editMax, maxMap, type StrengthMax } from '../domain/maxes';
import type { ActiveRun } from '../domain/run';

/** Last focus, level and Home/Gym, synced (BRD §3). The length is Short every time the screen opens. */
export function useSetup(): [Setup, (s: Setup) => void] {
  const { groupId } = useSession();
  const [setup, setSetup] = useState<Setup>(DEFAULT_SETUP);
  useEffect(() => watchStrengthSettings<Partial<Setup>>(groupId, (s) => {
    if (!s) return;
    setSetup((cur) => normalizeSetup({ ...cur, ...(s.focus ? { focus: s.focus } : {}), ...(s.level ? { level: s.level } : {}), ...(s.place ? { place: s.place } : {}) }));
  }), [groupId]);
  const save = (s: Setup) => {
    const next = normalizeSetup(s);
    setSetup(next);
    saveStrengthSettings(groupId, { focus: next.focus, level: next.level, place: next.place, updatedAt: Date.now() });
  };
  return [setup, save];
}

export function useMaxes(): [Record<string, StrengthMax>, (exerciseId: string, lb: number | null) => void] {
  const { user, groupId } = useSession();
  const [records, setRecords] = useState<StrengthMax[]>([]);
  useEffect(() => watchStrengthMaxes<StrengthMax>(groupId, setRecords), [groupId]);
  const set = (exerciseId: string, lb: number | null) => {
    const existing = records.find((r) => r.exerciseId === exerciseId);
    const next = editMax(existing, exerciseId, lb, crypto.randomUUID(), Date.now(), user.uid);
    if (!next) return;
    setRecords((rs) => [...rs.filter((r) => r.exerciseId !== exerciseId), next]);
    saveStrengthMax(groupId, next);
  };
  return [maxMap(records), set];
}

// The workout in progress lives on this device, so a reload or the phone sleeping never loses it.
const KEY = 'work-ouch.strength-run';

function load(): ActiveRun | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ActiveRun | null;
    return v && v.workout && Array.isArray(v.workout.blocks) && Array.isArray(v.sets) ? v : null;
  } catch {
    return null;
  }
}

export function useActiveRun(): [ActiveRun | null, (r: ActiveRun | null) => void] {
  const [run, setRun] = useState<ActiveRun | null>(load);
  const set = (r: ActiveRun | null) => {
    setRun(r);
    try {
      if (r) localStorage.setItem(KEY, JSON.stringify(r)); else localStorage.removeItem(KEY);
    } catch {
      // Storage blocked: the workout still runs until the page closes.
    }
  };
  return [run, set];
}

export function useNow(on: boolean, ms = 250): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [on, ms]);
  return now;
}
