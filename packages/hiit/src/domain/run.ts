// The workout being done: a running clock that can pause, and block boundaries in "active" time
// (pauses don't count). A timed block ends by itself when its time is up; any block can be
// ended early with Next. Pure functions over a plain object, saved on the device.
import type { Workout } from './parse';

export interface ActiveRun {
  workoutId: string;
  startAt: number;
  /** Paused time before the current pause, ms. */
  pausedMs: number;
  pausedAt: number | null;
  /** Active time (ms) at which each finished block ended. */
  marks: number[];
}

export function startRun(workoutId: string, now: number): ActiveRun {
  return { workoutId, startAt: now, pausedMs: 0, pausedAt: null, marks: [] };
}

export function active(run: ActiveRun, now: number): number {
  const paused = run.pausedMs + (run.pausedAt !== null ? now - run.pausedAt : 0);
  return Math.max(0, now - run.startAt - paused);
}

export function pause(run: ActiveRun, now: number): ActiveRun {
  return run.pausedAt !== null ? run : { ...run, pausedAt: now };
}

export function resume(run: ActiveRun, now: number): ActiveRun {
  return run.pausedAt === null ? run : { ...run, pausedMs: run.pausedMs + (now - run.pausedAt), pausedAt: null };
}

/** End the current block now. */
export function next(run: ActiveRun, now: number): ActiveRun {
  return { ...run, marks: [...run.marks, active(run, now)] };
}

export function back(run: ActiveRun): ActiveRun {
  return { ...run, marks: run.marks.slice(0, -1) };
}

/**
 * Close every timed block whose time ran out (several, if the phone slept through them).
 * Returns the same object when nothing changed.
 */
export function settle(run: ActiveRun, w: Workout, now: number): ActiveRun {
  const t = active(run, now);
  let marks = run.marks;
  while (marks.length < w.blocks.length) {
    const b = w.blocks[marks.length];
    const start = marks.at(-1) ?? 0;
    if (b.seconds === null || t < start + b.seconds * 1000) break;
    marks = [...marks, start + b.seconds * 1000];
  }
  return marks === run.marks ? run : { ...run, marks };
}

export function isDone(run: ActiveRun, w: Workout): boolean {
  return run.marks.length >= w.blocks.length;
}

/** Where the current block stands. */
export function blockClock(run: ActiveRun, w: Workout, now: number): { index: number; elapsed: number; left: number | null } {
  const index = run.marks.length;
  const start = run.marks.at(-1) ?? 0;
  const elapsed = Math.max(0, active(run, now) - start);
  const b = w.blocks[index];
  return { index, elapsed, left: b && b.seconds !== null ? Math.max(0, b.seconds * 1000 - elapsed) : null };
}

export function clock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Countdown text: rounds up, so a block shows 0:01 until it really ends. */
export function countdown(ms: number): string {
  return clock(Math.ceil(ms / 1000) * 1000);
}
