// IMST resistance math (FR-2). Device-agnostic: given the latest PImax and the
// device profile, compute the resistance to set — in that device's own scale.
//
// BRD: "Colorado" high-resistance/low-rep protocol — 30 breaths/day, 6 days/wk,
// ~75% of PImax, biweekly retest.

import type { DeviceProfile } from '../types';

export interface ResistanceTarget {
  /** Target load in cmH2O (~targetPercent of PImax). */
  pressureCmH2O: number;
  /** The value to set on the device, in its own scale. */
  deviceValue: number;
  /** 'cmH2O' or 'dial'. */
  unit: 'cmH2O' | 'dial';
  /** Human-readable instruction, e.g. "Set dial to 6" or "Set to 45 cmH2O". */
  instruction: string;
}

/**
 * Target pressure = pimax * targetPercent/100.
 */
export function targetPressure(pimaxCmH2O: number, targetPercent: number): number {
  return Math.round(pimaxCmH2O * (targetPercent / 100));
}

/**
 * Interpolate a dial step for a desired % of max, using the device's sparse
 * calibration map (dial step -> estimated % of PImax). Returns a rounded step
 * clamped to [1, dialSteps].
 */
export function dialForPercent(device: DeviceProfile, percent: number): number {
  const cal = device.dialCalibration ?? {};
  const points = Object.entries(cal)
    .map(([step, pct]) => ({ step: Number(step), pct }))
    .sort((a, b) => a.step - b.step);

  const steps = device.dialSteps ?? 10;
  if (points.length === 0) {
    // No calibration yet: assume linear 0..100 across the dial range.
    return clamp(Math.round((percent / 100) * steps), 1, steps);
  }
  if (percent <= points[0].pct) return points[0].step;
  if (percent >= points[points.length - 1].pct) return points[points.length - 1].step;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (percent >= a.pct && percent <= b.pct) {
      const t = (percent - a.pct) / (b.pct - a.pct);
      return clamp(Math.round(a.step + t * (b.step - a.step)), 1, steps);
    }
  }
  return clamp(Math.round((percent / 100) * steps), 1, steps);
}

/**
 * Compute what to set on the device for today's session.
 */
export function resistanceTarget(
  pimaxCmH2O: number,
  targetPercent: number,
  device: DeviceProfile | null,
): ResistanceTarget {
  const pressure = targetPressure(pimaxCmH2O, targetPercent);

  if (device && device.scale === 'dial') {
    const step = dialForPercent(device, targetPercent);
    return {
      pressureCmH2O: pressure,
      deviceValue: step,
      unit: 'dial',
      instruction: `Set the dial to ${step} (≈${targetPercent}% of your PImax).`,
    };
  }

  // Pressure device (or no device chosen yet — express in cmH2O).
  return {
    pressureCmH2O: pressure,
    deviceValue: pressure,
    unit: 'cmH2O',
    instruction: `Set resistance to ${pressure} cmH₂O (≈${targetPercent}% of your PImax).`,
  };
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

/**
 * EMST: what to set for breathing OUT at targetPercent of PEmax. Dial devices reuse the
 * inhale calibration as an estimate (exhale dials are usually separate and uncalibrated).
 */
export function exhaleTarget(
  pemaxCmH2O: number,
  targetPercent: number,
  device: DeviceProfile | null,
): ResistanceTarget {
  const t = resistanceTarget(pemaxCmH2O, targetPercent, device);
  return {
    ...t,
    instruction: t.unit === 'dial'
      ? `Set the exhale dial to about ${t.deviceValue} (≈${targetPercent}% of your PEmax).`
      : `Set exhale resistance to ${t.pressureCmH2O} cmH₂O (≈${targetPercent}% of your PEmax).`,
  };
}
