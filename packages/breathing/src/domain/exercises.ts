// The six breathing exercises (Paul approved all six and their doses on 2026-12-19),
// the step-by-step scripts the guided screen plays, and which exercises each planned
// day gets. Pure functions: no timers, no storage.
//
// Daily budget: Paul wants 5-7 minutes of planned breathing a day. dailyBreathing()
// keeps every default-week day inside that. Downshift is NOT planned: it is offered
// only right after a HIIT or UAP workout is completed (never for Orange Theory).

import type { PlannedDayType } from './types';

export type ExerciseId = 'imst' | 'emst' | 'warmup' | 'downshift' | 'box' | 'hold';

export interface ExerciseInfo {
  id: ExerciseId;
  name: string;
  emoji: string;
  /** Where it sits on the Breathe screen. */
  group: 'trainer' | 'calm' | 'test';
  /** One line: what it is for. */
  why: string;
  /** The dose, as approved. */
  dose: string;
  /** Rough minutes, for the daily budget. */
  minutes: number;
  /** Needs a trainer that resists breathing out. */
  needsExhaleTrainer?: boolean;
}

/** IMST pacing: matches the original session screen (3s in, 3s out). */
export const IMST_BREATH_MS = 6000;
/** EMST: 5 sets of 5 at ~75% of PEmax, 5 days a week. */
export const EMST = { sets: 5, reps: 5, percent: 75, inMs: 3000, blowMs: 2000, restMs: 25000, daysPerWeek: 5 };
/** Warm-up: 15 breaths at ~40% of PImax, IMST pacing. */
export const WARMUP = { breaths: 15, percent: 40 };
/** Downshift (cyclic sighing): 5 minutes. */
export const DOWNSHIFT = { inMs: 2000, againMs: 1000, outMs: 6000, totalMs: 5 * 60_000 };
/** Box breathing: 4-4-4-4 for 4 minutes. */
export const BOX = { sideMs: 4000, totalMs: 4 * 60_000 };

export const EXERCISES: Record<ExerciseId, ExerciseInfo> = {
  imst: {
    id: 'imst', name: 'IMST', emoji: '🫁', group: 'trainer', minutes: 3,
    why: 'Breathe-in strength. Your core daily set for the diaphragm and breathe-in muscles.',
    dose: '30 breaths at ~75% of PImax · 6 days a week',
  },
  emst: {
    id: 'emst', name: 'EMST', emoji: '💨', group: 'trainer', minutes: 4, needsExhaleTrainer: true,
    why: 'Breathe-out strength. The mirror of IMST: forceful exhales against resistance.',
    dose: '25 breaths (5 × 5) at ~75% of PEmax · 5 days a week',
  },
  warmup: {
    id: 'warmup', name: 'Warm-up set', emoji: '🔥', group: 'trainer', minutes: 1.5,
    why: 'A quick light IMST set before HIIT. Evidence that it helps is mixed.',
    dose: '15 breaths at ~40% of PImax',
  },
  downshift: {
    id: 'downshift', name: 'Downshift', emoji: '🌬️', group: 'calm', minutes: 5,
    why: 'Cyclic sighing: two inhales, then a long slow exhale. Brings you down after a hard session.',
    dose: '5 minutes · offered after you finish HIIT or UAP',
  },
  box: {
    id: 'box', name: 'Box breathing', emoji: '⬜', group: 'calm', minutes: 4,
    why: 'In, hold, out, hold. For calm and focus.',
    dose: '4-4-4-4 · 4 minutes',
  },
  hold: {
    id: 'hold', name: 'Breath-hold test', emoji: '⏱️', group: 'test', minutes: 2,
    why: 'Seconds until your first urge to breathe. A rough comfort marker, not a fitness score.',
    dose: 'Once a week, seated',
  },
};

export const EXERCISE_ORDER: ExerciseId[] = ['imst', 'emst', 'warmup', 'downshift', 'box', 'hold'];

/**
 * The planned breathing for a day, in the order to do it.
 * Rest: box + breath-hold test (no IMST: IMST is 6 days a week).
 * HIIT: warm-up before + IMST (EMST skipped to stay in budget; Downshift is offered after).
 * Any other workout day: IMST + EMST.
 * On the default week this gives IMST 6 days, EMST 5 days, hold test weekly, every day 4.5-7 min.
 */
export function dailyBreathing(type: PlannedDayType): ExerciseId[] {
  if (type === 'rest') return ['box', 'hold'];
  if (type === 'hiit') return ['warmup', 'imst'];
  return ['imst', 'emst'];
}

export function plannedMinutes(ids: ExerciseId[]): number {
  return ids.reduce((sum, id) => sum + EXERCISES[id].minutes, 0);
}

// --- Guided-session scripts -----------------------------------------------------------

export type Orb = 'in' | 'out' | 'hold' | 'rest';

export interface Step {
  label: string;
  ms: number;
  orb: Orb;
  /** Breath number this step belongs to (counted exercises). */
  breath?: number;
  /** Set number (EMST). */
  set?: number;
}

export type GuidedId = 'emst' | 'warmup' | 'downshift' | 'box';

export function script(id: GuidedId): Step[] {
  const steps: Step[] = [];
  if (id === 'emst') {
    for (let s = 1; s <= EMST.sets; s++) {
      for (let r = 1; r <= EMST.reps; r++) {
        const breath = (s - 1) * EMST.reps + r;
        steps.push({ label: 'Breathe in', ms: EMST.inMs, orb: 'in', breath, set: s });
        steps.push({ label: 'Blow!', ms: EMST.blowMs, orb: 'out', breath, set: s });
      }
      if (s < EMST.sets) steps.push({ label: 'Rest', ms: EMST.restMs, orb: 'rest', set: s });
    }
  } else if (id === 'warmup') {
    for (let b = 1; b <= WARMUP.breaths; b++) {
      steps.push({ label: 'Inhale', ms: IMST_BREATH_MS / 2, orb: 'in', breath: b });
      steps.push({ label: 'Exhale', ms: IMST_BREATH_MS / 2, orb: 'out', breath: b });
    }
  } else if (id === 'downshift') {
    const cycle = DOWNSHIFT.inMs + DOWNSHIFT.againMs + DOWNSHIFT.outMs;
    const n = Math.round(DOWNSHIFT.totalMs / cycle);
    for (let b = 1; b <= n; b++) {
      steps.push({ label: 'Inhale', ms: DOWNSHIFT.inMs, orb: 'in', breath: b });
      steps.push({ label: '…and again', ms: DOWNSHIFT.againMs, orb: 'in', breath: b });
      steps.push({ label: 'Long exhale', ms: DOWNSHIFT.outMs, orb: 'out', breath: b });
    }
  } else {
    const n = Math.round(BOX.totalMs / (4 * BOX.sideMs));
    for (let b = 1; b <= n; b++) {
      steps.push({ label: 'Inhale', ms: BOX.sideMs, orb: 'in', breath: b });
      steps.push({ label: 'Hold', ms: BOX.sideMs, orb: 'hold', breath: b });
      steps.push({ label: 'Exhale', ms: BOX.sideMs, orb: 'out', breath: b });
      steps.push({ label: 'Hold', ms: BOX.sideMs, orb: 'hold', breath: b });
    }
  }
  return steps;
}

export function scriptMs(steps: Step[]): number {
  return steps.reduce((sum, s) => sum + s.ms, 0);
}

/** Where a session stands `elapsed` ms after it started. */
export function stepAt(steps: Step[], elapsed: number): { index: number; step: Step | null; intoStep: number } {
  let t = 0;
  for (let i = 0; i < steps.length; i++) {
    if (elapsed < t + steps[i].ms) return { index: i, step: steps[i], intoStep: elapsed - t };
    t += steps[i].ms;
  }
  return { index: steps.length, step: null, intoStep: 0 };
}

/** Breaths fully finished before step `index` (the last step of a breath must be past). */
export function breathsDone(steps: Step[], index: number): number {
  let done = 0;
  for (let i = 0; i < Math.min(index, steps.length); i++) {
    const s = steps[i];
    const next = steps[i + 1];
    if (s.breath && (!next || next.breath !== s.breath)) done = s.breath;
  }
  return done;
}

/** Hub calendar title for a finished exercise. */
export function hubTitle(id: Exclude<ExerciseId, 'hold'>, amount: { breaths?: number; minutes?: number }): string {
  if (id === 'imst') return `Breathing · ${amount.breaths} breaths`;
  if (id === 'emst') return `Breathing · EMST ${amount.breaths} breaths`;
  if (id === 'warmup') return `Breathing · Warm-up ${amount.breaths} breaths`;
  if (id === 'downshift') return `Breathing · Downshift ${amount.minutes} min`;
  return `Breathing · Box ${amount.minutes} min`;
}
