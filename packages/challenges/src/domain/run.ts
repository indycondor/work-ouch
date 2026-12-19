// A timed attempt in progress. Pure: the UI passes in the time. Times are wall-clock
// (epoch ms), so the clock stays right if the phone sleeps or the app reloads mid-run.

export interface ActiveRun {
  challengeId: string;
  startAt: number;
  /** When each station was finished, in order. */
  marks: number[];
}

export function startRun(challengeId: string, now: number): ActiveRun {
  return { challengeId, startAt: now, marks: [] };
}

/** Finish the current station. Ignored once every station is done. */
export function markStation(run: ActiveRun, stations: number, now: number): ActiveRun {
  if (run.marks.length >= stations) return run;
  const last = run.marks.at(-1) ?? run.startAt;
  return { ...run, marks: [...run.marks, Math.max(now, last)] };
}

/** Undo a mis-tap: the last station is running again. */
export function undoMark(run: ActiveRun): ActiveRun {
  return { ...run, marks: run.marks.slice(0, -1) };
}

export function isDone(run: ActiveRun, stations: number): boolean {
  return run.marks.length >= stations;
}

/** Time spent on each finished station. */
export function splits(run: ActiveRun): number[] {
  return run.marks.map((m, i) => m - (i === 0 ? run.startAt : run.marks[i - 1]));
}

/** Total so far; stops at the last station. */
export function elapsed(run: ActiveRun, stations: number, now: number): number {
  return (isDone(run, stations) ? run.marks.at(-1)! : now) - run.startAt;
}

/** "4:07", "1:02:03"; with tenths "4:07.3". Rounds down, like a stopwatch. */
export function formatTime(ms: number, tenths = false): string {
  const t = Math.max(0, Math.floor(ms / 100));
  const s = Math.floor(t / 10);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = h > 0 ? `${h}:${String(m).padStart(2, '0')}` : `${m}`;
  return `${mm}:${String(sec).padStart(2, '0')}${tenths ? `.${t % 10}` : ''}`;
}

/** "+0:42" slower or "−0:42" faster than another time. */
export function formatDiff(ms: number): string {
  return `${ms < 0 ? '−' : '+'}${formatTime(Math.abs(ms))}`;
}
