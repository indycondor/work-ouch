// The UAP program: one Start, 13 phases in order, week by week (BRD §4). Pure: dates come in as
// 'YYYY-MM-DD' strings and nothing here reads the clock or storage.
import { PHASES } from '../data/phases';
import type { DaysPerWeek, Phase, PlanDay, Workout } from './types';

export const DAY_CHOICES: DaysPerWeek[] = [2, 3, 4, 5, 6, 7];

/** Where Paul is in the program. Stored as one document and synced (groups/{gid}/uap/program). */
export interface ProgramState {
  /** 0-based index into PHASES. PHASES.length = the program is finished. */
  phase: number;
  /** 1-based week inside the phase. */
  week: number;
  /** First day of the current week. A week lasts 7 days from here. */
  weekStart: string;
  /** Days picked for this week; unset until Paul picks (BRD §4: picked at the start of each week). */
  days?: DaysPerWeek;
  /** Plan slots done this week ("dayIndex:key") with the date each was done. */
  done: Record<string, string>;
  /** Plan slots Paul skipped this week. */
  skipped: string[];
  /** Set while the week is paused: the day the pause began. */
  pausedOn?: string;
  startedOn: string;
}

export interface PlanSlot {
  /** "dayIndex:key", unique within the week. */
  id: string;
  workout: Workout;
  note?: string;
}

export interface PlanDayView {
  index: number;
  slots: PlanSlot[];
  label?: string;
}

// --- Dates (pure, local calendar days) -------------------------------------------

function toUtc(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(day: string, n: number): string {
  const t = new Date(toUtc(day) + n * 86_400_000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000);
}

// --- Phases and workouts ----------------------------------------------------------

export function phaseAt(index: number, phases = PHASES): Phase | undefined {
  return phases[index];
}

export function workoutById(id: string, phases = PHASES): Workout | undefined {
  const [pid] = id.split('.');
  return phases.find((p) => p.id === pid)?.workouts.find((w) => w.id === id);
}

export function phaseOf(workoutId: string, phases = PHASES): Phase | undefined {
  return phases.find((p) => p.id === workoutId.split('.')[0]);
}

/**
 * A key from a (possibly borrowed) schedule → this phase's workout. Order: the phase's own
 * aliases, its own key, then the key without its number ("cond1" → "cond") so a lender's
 * "1" and "2" both become a phase's single one (BRD §4).
 */
export function resolveKey(phase: Phase, key: string): Workout | undefined {
  const find = (k: string) => phase.workouts.find((w) => w.key === k);
  const alias = phase.aliases?.[key];
  return (alias ? find(alias) : undefined) ?? find(key) ?? find(key.replace(/\d+$/, ''));
}

/** The plan days for a phase, week and number of days. Preparation's 4 and 5 alternate by week. */
export function planFor(phase: Phase, week: number, days: DaysPerWeek): PlanDayView[] {
  const preset = phase.presets[days];
  const list: PlanDay[] = Array.isArray(preset[0]) ? (preset as [PlanDay[], PlanDay[]])[(week - 1) % 2] : (preset as PlanDay[]);
  return list.map((d, index) => {
    const slots: PlanSlot[] = [];
    for (const { key, note } of d.workouts) {
      const workout = resolveKey(phase, key);
      if (!workout) continue;
      const id = `${index}:${workout.key}`;
      if (slots.some((s) => s.id === id)) continue;
      slots.push(note ? { id, workout, note } : { id, workout });
    }
    return d.label ? { index, slots, label: d.label } : { index, slots };
  });
}

export function currentPlan(s: ProgramState, phases = PHASES): PlanDayView[] {
  const phase = phases[s.phase];
  if (!phase || !s.days || s.pausedOn) return [];
  return planFor(phase, s.week, s.days);
}

export const isFinished = (s: ProgramState, phases = PHASES) => s.phase >= phases.length;

export function slotState(s: ProgramState, slotId: string): 'done' | 'skipped' | 'todo' {
  if (s.done[slotId]) return 'done';
  return s.skipped.includes(slotId) ? 'skipped' : 'todo';
}

/** The first plan day that still has something to do: what Today shows. */
export function nextDay(s: ProgramState, phases = PHASES): PlanDayView | undefined {
  return currentPlan(s, phases).find((d) => d.slots.some((x) => slotState(s, x.id) === 'todo'));
}

// --- Moving through the program -----------------------------------------------------

function freshWeek(s: ProgramState, phase: number, week: number, weekStart: string): ProgramState {
  const { days: _d, pausedOn: _p, ...rest } = s;
  return { ...rest, phase, week, weekStart, done: {}, skipped: [] };
}

export function start(today: string): ProgramState {
  return { phase: 0, week: 1, weekStart: today, done: {}, skipped: [], startedOn: today };
}

/** Moves on a week (and a phase after its last week) for every 7 days passed. Paused weeks hold. */
export function settle(s: ProgramState, today: string, phases = PHASES): ProgramState {
  if (s.pausedOn || isFinished(s, phases)) return s;
  let out = s;
  while (!isFinished(out, phases) && daysBetween(out.weekStart, today) >= 7) {
    const phase = phases[out.phase];
    const next = out.week < phase.weeks ? { p: out.phase, w: out.week + 1 } : { p: out.phase + 1, w: 1 };
    out = freshWeek(out, next.p, next.w, addDays(out.weekStart, 7));
  }
  return out;
}

export function pickDays(s: ProgramState, days: DaysPerWeek): ProgramState {
  return { ...s, days };
}

export function markDone(s: ProgramState, slotId: string, date: string): ProgramState {
  return { ...s, done: { ...s.done, [slotId]: date }, skipped: s.skipped.filter((x) => x !== slotId) };
}

export function skip(s: ProgramState, slotId: string): ProgramState {
  return s.skipped.includes(slotId) ? s : { ...s, skipped: [...s.skipped, slotId] };
}

export function unskip(s: ProgramState, slotId: string): ProgramState {
  return { ...s, skipped: s.skipped.filter((x) => x !== slotId) };
}

export type RestartScope = 'week' | 'phase' | 'program';

/** Restart from today. Past completions stay on the calendar (they're separate records). */
export function restart(s: ProgramState, scope: RestartScope, today: string): ProgramState {
  if (scope === 'program') return start(today);
  const phase = Math.min(s.phase, PHASES.length - 1);
  return freshWeek(s, phase, scope === 'phase' ? 1 : s.week, today);
}

export function pause(s: ProgramState, today: string): ProgramState {
  return s.pausedOn ? s : { ...s, pausedOn: today };
}

/** Resume the same week, laid out again from today; what was done before the pause stays done. */
export function resume(s: ProgramState, today: string): ProgramState {
  if (!s.pausedOn) return s;
  const { pausedOn: _p, ...rest } = s;
  return { ...rest, weekStart: today };
}

/** Override → "Continue the program from here": move to that phase and week, starting today. */
export function jumpTo(s: ProgramState, phase: number, week: number, today: string): ProgramState {
  return freshWeek(s, phase, week, today);
}

/** 1-based day of the current week (1-7) for "Day 3 of the week". */
export function dayOfWeek(s: ProgramState, today: string): number {
  return Math.min(7, Math.max(1, daysBetween(s.weekStart, today) + 1));
}

/** "UAP · Off-season 3 · Lower 1 · Week 2" (BRD §5). */
export function completionTitle(workout: Workout, week: number, phases = PHASES): string {
  const phase = phaseOf(workout.id, phases);
  return `UAP · ${phase?.name ?? ''} · ${workout.name.split(' · ')[0]} · Week ${week}`;
}
