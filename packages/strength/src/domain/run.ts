// The workout in progress (BRD §5): which block, which exercise, sets done per exercise, the rest
// timer, and which blocks were completed. Pure: the caller passes the time in.
import type { SyncedRecord } from '@work-ouch/core';
import { nameOf, setupTitle, swapExercise, type Rng, type Setup, type Workout } from './build';

export interface ActiveRun {
  workout: Workout;
  /** null while on the layout screen (before Begin). */
  block: number | null;
  ex: number;
  /** sets[b][i] = sets done of exercise i in block b. */
  sets: number[][];
  /** completed[b] = Complete block was tapped for block b. */
  completed: boolean[];
  startedAt: number | null;
  rest: { until: number; sec: number; next: string | null } | null;
}

export function newRun(workout: Workout): ActiveRun {
  return {
    workout, block: null, ex: 0,
    sets: workout.blocks.map((b) => b.map(() => 0)),
    completed: workout.blocks.map(() => false),
    startedAt: null, rest: null,
  };
}

/** Begin: the total clock starts at block 1. */
export function begin(run: ActiveRun, now: number): ActiveRun {
  return { ...run, block: 0, ex: 0, startedAt: run.startedAt ?? now };
}

export function exerciseDone(run: ActiveRun, b: number, i: number): boolean {
  return (run.sets[b]?.[i] ?? 0) >= (run.workout.blocks[b]?.[i]?.sets ?? 0);
}

export function blockDone(run: ActiveRun, b: number): boolean {
  return (run.workout.blocks[b] ?? []).every((_, i) => exerciseDone(run, b, i));
}

const setAt = (sets: number[][], b: number, i: number, v: number) =>
  sets.map((row, k) => (k === b ? row.map((x, j) => (j === i ? v : x)) : row));

/**
 * Complete set: counts a set for the shown exercise, starts its rest, and in a superset moves to
 * the next exercise that still has sets left (A1 → A2 → A1). Once all sets are done it undoes one.
 */
export function completeSet(run: ActiveRun, now: number, codeOf: (i: number) => string): ActiveRun {
  const b = run.block;
  if (b === null) return run;
  const i = run.ex;
  const p = run.workout.blocks[b][i];
  const done = run.sets[b][i];
  if (done >= p.sets) return { ...run, sets: setAt(run.sets, b, i, done - 1), rest: null };
  const sets = setAt(run.sets, b, i, done + 1);
  const n = run.workout.blocks[b].length;
  let ex = i;
  for (let k = 1; k <= n; k++) {
    const j = (i + k) % n;
    if (sets[b][j] < run.workout.blocks[b][j].sets) { ex = j; break; }
  }
  const allDone = run.workout.blocks[b].every((q, j) => sets[b][j] >= q.sets);
  const rest = allDone ? null : { until: now + p.restSec * 1000, sec: p.restSec, next: ex !== i ? codeOf(ex) : null };
  return { ...run, sets, ex, rest };
}

export function showExercise(run: ActiveRun, i: number): ActiveRun {
  return { ...run, ex: i };
}

export function goToBlock(run: ActiveRun, b: number): ActiveRun {
  const last = run.workout.blocks.length - 1;
  return { ...run, block: Math.max(0, Math.min(last, b)), ex: 0, rest: null };
}

/** Complete block: marks it and brings up the next one. Returns null after the last block. */
export function completeBlock(run: ActiveRun): ActiveRun {
  const b = run.block ?? 0;
  const completed = run.completed.map((c, k) => (k === b ? true : c));
  const last = b >= run.workout.blocks.length - 1;
  return { ...run, completed, ...(last ? { rest: null } : { block: b + 1, ex: 0, rest: null }) };
}

export function isLastBlock(run: ActiveRun): boolean {
  return (run.block ?? 0) >= run.workout.blocks.length - 1;
}

export function skipRest(run: ActiveRun): ActiveRun {
  return { ...run, rest: null };
}

export function restLeft(run: ActiveRun, now: number): number {
  return run.rest ? Math.max(0, run.rest.until - now) : 0;
}

/** Swap the shown exercise for another from its group (Q6); its sets start over. */
export function swapInRun(run: ActiveRun, rng: Rng): ActiveRun {
  const b = run.block;
  if (b === null) return run;
  const workout = swapExercise(run.workout, b, run.ex, rng);
  if (workout === run.workout) return run;
  return { ...run, workout, sets: setAt(run.sets, b, run.ex, 0), rest: null };
}

export function blocksCompleted(run: ActiveRun): number {
  return run.completed.filter(Boolean).length;
}

/** A partial workout still counts if at least one block is done (Q8). */
export function canSave(run: ActiveRun): boolean {
  return blocksCompleted(run) > 0 || run.sets.some((row) => row.some((n) => n > 0));
}

// --- Saved record (BRD §9) ---------------------------------------------------------------------
export interface StrengthLog extends SyncedRecord {
  date: string;
  setup: Setup;
  startedAt: number;
  endedAt: number;
  completionId: string;
  blocksCompleted: number;
  blockCount: number;
  blocks: { completed: boolean; exercises: { id: string; name: string; sets: number; target: string; setsDone: number }[] }[];
}

export function completionTitle(run: ActiveRun): string {
  const total = run.workout.blocks.length;
  const done = blocksCompleted(run);
  return `Strength · ${setupTitle(run.workout.setup)}${done < total ? ` (${done} of ${total} blocks)` : ''}`;
}

export function logBlocks(run: ActiveRun): StrengthLog['blocks'] {
  return run.workout.blocks.map((blk, b) => ({
    completed: run.completed[b],
    exercises: blk.map((p, i) => ({ id: p.id, name: nameOf(p.id), sets: p.sets, target: p.target, setsDone: run.sets[b][i] })),
  }));
}
