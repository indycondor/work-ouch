// Core domain types. These are storage- and UI-agnostic so the same shapes
// can later be handed to a Capacitor/HealthKit layer (BRD §8).

/** ISO date string, day-resolution: 'YYYY-MM-DD'. */
export type IsoDate = string;

/**
 * How an IMST device expresses resistance.
 * - 'pressure': device reads in cmH2O (e.g. POWERbreathe medic).
 * - 'dial': arbitrary numbered dial; mapped to % of max via calibration.
 */
export type DeviceScale = 'pressure' | 'dial';

export interface DeviceProfile {
  /** Reference id from the device guide, or 'custom'. */
  id: string;
  name: string;
  scale: DeviceScale;
  /** For 'pressure' devices: the max the dial can express, in cmH2O. */
  maxPressureCmH2O?: number;
  /** For 'dial' devices: number of dial steps (1..dialSteps). */
  dialSteps?: number;
  /**
   * For 'dial' devices: calibration mapping dial step -> estimated % of PImax.
   * Sparse; interpolated between known points. e.g. { 1: 20, 5: 60, 9: 95 }.
   */
  dialCalibration?: Record<number, number>;
}

/** Result of a self-administered PImax retest (FR-1). */
export interface PimaxTest {
  id: string;
  date: IsoDate;
  /** Measured PImax in cmH2O (or best estimate for dial devices). */
  pimaxCmH2O: number;
  note?: string;
  /** When it was saved (epoch ms): orders tests taken the same day. */
  savedAt?: number;
}

/**
 * A completed breathing session (FR-4). Originally IMST only; `kind` says which of the
 * six exercises it was (missing = IMST, for records saved before the others existed).
 */
export interface ImstSession {
  id: string;
  date: IsoDate;
  kind?: 'imst' | 'emst' | 'warmup' | 'downshift' | 'box';
  /** Timed exercises (downshift, box): seconds actually done. */
  durationSec?: number;
  breathsCompleted: number;
  breathsTarget: number;
  /** Resistance actually used, in the device's own scale. */
  resistanceValue: number;
  resistanceScale: DeviceScale;
  /** ~75% PImax target at time of session, in cmH2O, for history/audit. */
  targetPercent: number;
  /** The hub calendar entry for it; removing that entry removes the session. */
  completionId?: string;
  savedAt?: number;
}

/** PEmax (breathe-out strength, cmH2O) or breath-hold (seconds to first urge). */
export interface BreathingTest {
  id: string;
  date: IsoDate;
  kind: 'pemax' | 'hold';
  value: number;
  savedAt?: number;
}

export type PlannedDayType = 'imst' | 'cardio' | 'strength' | 'hiit' | 'rest';

export interface Exercise {
  name: string;
  sets?: number;
  reps?: string; // "8-12", "30s", etc.
  equipment?: string;
  notes?: string;
}

/** A template workout attached to a planned day. */
export interface WorkoutTemplate {
  id: string;
  title: string;
  type: Exclude<PlannedDayType, 'rest' | 'imst'>;
  exercises: Exercise[];
}

/** One day within the weekly plan (FR-5). */
export interface PlannedDay {
  /** 0 = Monday .. 6 = Sunday. */
  weekday: number;
  label: string;
  /** IMST is daily; this lists the *workout* focus for the day. */
  type: PlannedDayType;
  template?: WorkoutTemplate;
}

export interface WeeklyPlan {
  id: string;
  name: string;
  days: PlannedDay[];
}

/** How a given day's workout was completed (FR-6, FR-7). */
export type CompletionSource = 'planned' | 'orange-theory';

/** A logged completion event for a scheduled workout day. */
export interface DayCompletion {
  id: string;
  date: IsoDate;
  weekday: number;
  plannedType: PlannedDayType;
  source: CompletionSource;
  /** The hub calendar entry for it; removing that entry removes the day's check-off. */
  completionId?: string;
  savedAt?: number;
}

export interface Settings {
  device: DeviceProfile | null;
  imstTargetDaysPerWeek: number; // BRD: 6
  imstBreathsPerSession: number; // BRD: 30
  imstTargetPercent: number; // BRD: ~75
  retestIntervalDays: number; // BRD: biweekly = 14
  activePlanId: string | null;
}
