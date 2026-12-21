import { useEffect, useState } from 'react';
import { saveUapMax, saveUapProgram, watchUapLogs, watchUapMaxes, watchUapProgram } from '@work-ouch/cloud';
import { localIsoDay } from '@work-ouch/core';
import { useSession } from '@work-ouch/shell';
import { settle, type ProgramState } from '../domain/program';
import type { ActiveRun, UapLog } from '../domain/walk';
import { editMax, maxKey, maxMap, type UapMax } from '../domain/maxes';

/** Current maxes by key, and a setter that saves right away (null clears). */
export function useMaxes(): [Record<string, UapMax>, (name: string, lb: number | null) => void] {
  const { user, groupId } = useSession();
  const [records, setRecords] = useState<UapMax[]>([]);
  useEffect(() => watchUapMaxes<UapMax>(groupId, setRecords), [groupId]);
  const set = (name: string, lb: number | null) => {
    const existing = records.find((r) => r.exerciseId === maxKey(name));
    const next = editMax(existing, name, lb, crypto.randomUUID(), Date.now(), user.uid);
    if (!next) return;
    setRecords((rs) => [...rs.filter((r) => r.exerciseId !== next.exerciseId), next]);
    saveUapMax(groupId, next);
  };
  return [maxMap(records), set];
}

/** The synced program state, moved on to this week. undefined while loading; null = not started. */
export function useProgram(): [ProgramState | null | undefined, (s: ProgramState | null) => void] {
  const { groupId } = useSession();
  const [state, setState] = useState<ProgramState | null | undefined>(undefined);
  useEffect(() => watchUapProgram<ProgramState>(groupId, setState), [groupId]);
  const save = (s: ProgramState | null) => {
    setState(s);
    saveUapProgram(groupId, s, Date.now());
  };
  // Auto-advance: weeks and phases move on by themselves (BRD §4).
  const today = localIsoDay(new Date());
  useEffect(() => {
    if (!state) return;
    const settled = settle(state, today);
    if (settled !== state) save(settled);
  }, [state, today]);
  return [state, save];
}

export function useLogs(): UapLog[] {
  const { groupId } = useSession();
  const [logs, setLogs] = useState<UapLog[]>([]);
  useEffect(() => watchUapLogs<UapLog>(groupId, setLogs), [groupId]);
  return logs;
}

// The workout in progress lives on this device, so a reload or the phone sleeping never loses it.
const KEY = 'work-ouch.uap-run';

function load(): ActiveRun | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ActiveRun | null;
    return v && typeof v.workoutId === 'string' && typeof v.step === 'number' ? v : null;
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
