// UAP program content model (BRD §3). Pure data: names, doses and our own short cues only.

export type Kind = 'lift' | 'core' | 'saq' | 'cond';

/** One week's dose for an exercise or drill. */
export interface Dose {
  sets: number;
  /** As printed: "8-10", "25s", "6 each way", "5,3,5,3,5", "AMRAP 40s", "110 yd". */
  reps: string;
  /** Seconds to rest after each set (lifts), or between sets (drills). Drives the rest timer. */
  rest?: number;
  /** Drills: seconds to rest between reps. */
  repRest?: number;
  /** Drills: seconds of work per rep (a countdown). */
  work?: number;
}

export interface Item {
  /** "A1", "B", "C2" as the PDF labels it. Same letter = done together (superset or circuit). */
  slot: string;
  name: string;
  /** E-Is-C-IC, e.g. "3-0-1-0"; "x" = as fast as possible. */
  tempo?: string;
  /** Index 0 = week 1. null = not done that week. */
  weeks: (Dose | null)[];
  /** Seconds of rest after this block before the next letter ("rest 2 minutes"). */
  after?: number;
  /** Extra line shown with the item (e.g. "80% sprint speed"). */
  note?: string;
}

export interface Workout {
  /** Unique across the program: `${phaseId}.${key}`. */
  id: string;
  /** Short key inside the phase, used by schedules: 'lower1', 'saq1', 'cond', 'core2'… */
  key: string;
  name: string;
  kind: Kind;
  items: Item[];
  notes?: string[];
}

/** One planned day: workouts by key, and the trims the schedule page gives. */
export interface PlanDay {
  workouts: { key: string; note?: string }[];
  /** For days with no workout: "Active rest", "Tournament or practice". */
  label?: string;
}

export type DaysPerWeek = 2 | 3 | 4 | 5 | 6 | 7;

/** Presets by number of days. Arrays of two = alternate by week (odd weeks first). */
export type Presets = Record<DaysPerWeek, PlanDay[] | [PlanDay[], PlanDay[]]>;

export interface Phase {
  id: string;
  index: number;
  name: string;
  weeks: number;
  workouts: Workout[];
  /** Where the schedule came from: the phase's own page, or the phase it borrows from. */
  scheduleFrom: string;
  presets: Presets;
  /** Borrowed schedules: the lender's workout key → this phase's key (BRD §4). */
  aliases?: Record<string, string>;
  notes?: string[];
}
