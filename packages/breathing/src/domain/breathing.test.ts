import { describe, expect, it } from 'vitest';
import { imstStreak, pimaxSeries, weeklyImstAdherence } from './metrics';
import { resistanceTarget, targetPressure } from './imst/protocol';
import { hubEntryForDay } from './hubEntry';
import { DEFAULT_PLAN } from './plan/defaultPlan';
import type { ImstSession } from './types';

const s = (date: string): ImstSession => ({
  id: date, date, breathsCompleted: 30, breathsTarget: 30, resistanceValue: 50, resistanceScale: 'pressure', targetPercent: 75,
});

describe('metrics', () => {
  it('counts a streak in local days, late in the evening too', () => {
    const lateEvening = new Date(2026, 11, 19, 23, 30); // would be the 20th in UTC west of Greenwich
    expect(imstStreak([s('2026-12-17'), s('2026-12-18'), s('2026-12-19')], lateEvening)).toBe(3);
    expect(imstStreak([s('2026-12-17'), s('2026-12-18')], lateEvening)).toBe(2); // today not done yet
    expect(imstStreak([s('2026-12-16')], lateEvening)).toBe(0);
  });
  it('counts this week against the 6-day target', () => {
    const w = weeklyImstAdherence([s('2026-12-14'), s('2026-12-15'), s('2026-12-15'), s('2026-12-07')], 6, new Date(2026, 11, 19));
    expect(w).toMatchObject({ completed: 2, target: 6 });
  });
  it('sorts the PImax trend by date', () => {
    expect(pimaxSeries([
      { id: 'b', date: '2026-12-10', pimaxCmH2O: 90 }, { id: 'a', date: '2026-12-01', pimaxCmH2O: 80 },
    ]).map((p) => p.pimax)).toEqual([80, 90]);
  });
});

describe('protocol', () => {
  it('targets 75% of PImax on a pressure device', () => {
    expect(targetPressure(100, 75)).toBe(75);
    expect(resistanceTarget(100, 75, null).pressureCmH2O).toBe(75);
  });
});

describe('weekly plan → hub calendar', () => {
  it('logs each kind of day to the matching calendar entry', () => {
    const mon = DEFAULT_PLAN.days[0], tue = DEFAULT_PLAN.days[1], thu = DEFAULT_PLAN.days[3];
    expect(hubEntryForDay({ weekday: 0, plannedType: mon.type, source: 'planned', template: mon.template }))
      .toEqual({ module: 'strength', title: mon.template!.title });
    expect(hubEntryForDay({ weekday: 1, plannedType: tue.type, source: 'planned', template: tue.template }).module).toBe('cardio');
    expect(hubEntryForDay({ weekday: 3, plannedType: thu.type, source: 'planned', template: thu.template }).module).toBe('hiit');
    expect(hubEntryForDay({ weekday: 1, plannedType: 'cardio', source: 'orange-theory' })).toEqual({ module: 'orange-theory', title: 'Orange Theory' });
  });
});
