// The guided walkthrough as a pure state machine: no timers, no storage, no DOM.
// The UI owns the clock and calls these functions when a step is finished.
import type { Exercise } from './library';

/** One thing to do: a set (or the whole exercise), optionally one side of it. */
export interface Step {
  set: number;
  sets: number;
  side?: 'First' | 'Second';
  /** Timed step: count down this many seconds. Otherwise the user taps when done. */
  timeSec?: number;
}

export function stepsFor(e: Exercise): Step[] {
  const sets = e.dose.sets ?? 1;
  // Timed per-side work gets a step per side, and so do reps marked alternateSides;
  // other per-side reps are one step covering both sides.
  const split = e.dose.perSide && (e.dose.timeSec || e.dose.alternateSides);
  const sides: (Step['side'])[] = split ? ['First', 'Second'] : [undefined];
  const out: Step[] = [];
  for (let set = 1; set <= sets; set++) {
    for (const side of sides) {
      const s: Step = { set, sets };
      if (side) s.side = side;
      if (e.dose.timeSec) s.timeSec = e.dose.timeSec;
      out.push(s);
    }
  }
  return out;
}

export interface Walk {
  exercises: Exercise[];
  /** Index of the current exercise; equals exercises.length once finished. */
  at: number;
  /** Index of the current step inside the current exercise. */
  step: number;
  done: string[];
  skipped: string[];
  startedAt: number;
}

export function startWalk(exercises: Exercise[], now: number): Walk {
  return { exercises, at: 0, step: 0, done: [], skipped: [], startedAt: now };
}

export function isFinished(w: Walk): boolean {
  return w.at >= w.exercises.length;
}

export function current(w: Walk): { exercise: Exercise; step: Step; steps: Step[] } | null {
  const exercise = w.exercises[w.at];
  if (!exercise) return null;
  const steps = stepsFor(exercise);
  return { exercise, step: steps[w.step]!, steps };
}

const without = (xs: string[], id: string) => xs.filter((x) => x !== id);

/** The current step is finished: move to the next step, or the next exercise. */
export function completeStep(w: Walk): Walk {
  const c = current(w);
  if (!c) return w;
  if (w.step + 1 < c.steps.length) return { ...w, step: w.step + 1 };
  const id = c.exercise.id;
  return { ...w, at: w.at + 1, step: 0, done: [...without(w.done, id), id], skipped: without(w.skipped, id) };
}

export function skipExercise(w: Walk): Walk {
  const c = current(w);
  if (!c) return w;
  const id = c.exercise.id;
  return { ...w, at: w.at + 1, step: 0, skipped: [...without(w.skipped, id), id], done: without(w.done, id) };
}

/** Back to the start of the previous exercise, which counts as not done again. */
export function previousExercise(w: Walk): Walk {
  if (w.at === 0) return { ...w, step: 0 };
  const prev = w.exercises[w.at - 1]!.id;
  return { ...w, at: w.at - 1, step: 0, done: without(w.done, prev), skipped: without(w.skipped, prev) };
}

/** Stop early: everything not reached counts as skipped. */
export function endWalk(w: Walk): Walk {
  const rest = w.exercises.slice(w.at).map((e) => e.id).filter((id) => !w.done.includes(id));
  return { ...w, at: w.exercises.length, step: 0, skipped: [...w.skipped.filter((id) => !rest.includes(id)), ...rest] };
}

export function stepLabel(s: Step): string {
  const parts: string[] = [];
  if (s.sets > 1) parts.push(`Set ${s.set} of ${s.sets}`);
  if (s.side) parts.push(`${s.side} side`);
  return parts.join(' · ');
}
