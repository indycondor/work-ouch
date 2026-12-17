// Helpers for turning a device (from the guide, or custom) into a DeviceProfile
// and for editing its dial calibration. The actual resistance interpolation
// lives in protocol.ts (dialForPercent); this is just profile setup.

import type { DeviceProfile } from '@/domain/types';
import type { DeviceGuideEntry } from './devices';

/**
 * Sensible starting calibration for an uncalibrated dial device: light at the
 * bottom of the dial, near-max at the top, one anchor in the middle. The user
 * refines these from their own effort — see the calibration editor.
 */
export function defaultDialCalibration(steps: number): Record<number, number> {
  const mid = Math.max(2, Math.round(steps / 2));
  return { 1: 15, [mid]: 55, [steps]: 95 };
}

/** Build an editable profile from a purchase-guide entry. */
export function profileFromGuide(entry: DeviceGuideEntry): DeviceProfile {
  if (entry.scale === 'dial') {
    const dialSteps = entry.dialSteps ?? 10;
    return {
      id: entry.id,
      name: entry.name,
      scale: 'dial',
      dialSteps,
      dialCalibration: defaultDialCalibration(dialSteps),
    };
  }
  return { id: entry.id, name: entry.name, scale: 'pressure' };
}

export interface CalibrationRow {
  step: number;
  pct: number;
}

export function calibrationToRows(cal: Record<number, number> = {}): CalibrationRow[] {
  return Object.entries(cal)
    .map(([step, pct]) => ({ step: Number(step), pct }))
    .sort((a, b) => a.step - b.step);
}

export function rowsToCalibration(rows: CalibrationRow[]): Record<number, number> {
  const out: Record<number, number> = {};
  for (const r of rows) {
    if (Number.isFinite(r.step) && Number.isFinite(r.pct)) out[r.step] = r.pct;
  }
  return out;
}
