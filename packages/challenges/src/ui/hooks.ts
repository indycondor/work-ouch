import { useEffect, useState } from 'react';
import type { ActiveRun } from '../domain/run';

// The attempt in progress lives on this device only (a run is one phone in one gym), so a
// reload, a crash or the phone sleeping never loses it. Saved results go to the cloud.
const KEY = 'work-ouch.challenge-run';

function load(): ActiveRun | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ActiveRun | null;
    return v && typeof v.startAt === 'number' && Array.isArray(v.marks) ? v : null;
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
      // Storage full or blocked: the run still works until the page closes.
    }
  };
  return [run, set];
}

/** The current time, refreshed every `ms` while `on`. */
export function useNow(on: boolean, ms = 100): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [on, ms]);
  return now;
}
