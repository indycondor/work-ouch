import { describe, expect, it } from 'vitest';
import { buildCompletion } from '@work-ouch/core';
import { activeDaysInMonth, addMonths, byDate, monthGrid } from './calendar';

describe('monthGrid', () => {
  it('starts weeks on Monday and pads with neighbouring months', () => {
    // December 2026 starts on a Tuesday and ends on a Thursday.
    const weeks = monthGrid({ year: 2026, month: 12 });
    expect(weeks).toHaveLength(5);
    expect(weeks[0][0]).toEqual({ date: '2026-11-30', day: 30, inMonth: false });
    expect(weeks[0][1]).toEqual({ date: '2026-12-01', day: 1, inMonth: true });
    expect(weeks[4][3]).toEqual({ date: '2026-12-31', day: 31, inMonth: true });
    expect(weeks[4][6]).toEqual({ date: '2027-01-03', day: 3, inMonth: false });
  });

  it('handles February in a leap year', () => {
    const days = monthGrid({ year: 2028, month: 2 }).flat().filter((d) => d.inMonth);
    expect(days).toHaveLength(29);
  });

  it('every week has 7 days', () => {
    for (let m = 1; m <= 12; m++) {
      for (const w of monthGrid({ year: 2027, month: m })) expect(w).toHaveLength(7);
    }
  });
});

describe('addMonths', () => {
  it('crosses year boundaries', () => {
    expect(addMonths({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(addMonths({ year: 2027, month: 1 }, -1)).toEqual({ year: 2026, month: 12 });
    expect(addMonths({ year: 2026, month: 3 }, -15)).toEqual({ year: 2024, month: 12 });
  });
});

describe('grouping', () => {
  const c = (id: string, date: string) => buildCompletion({ module: 'hiit', date, title: 'x' }, id, 1);
  const items = [c('a', '2026-12-01'), c('b', '2026-12-01'), c('c', '2026-12-05'), c('d', '2027-01-01')];

  it('groups by date', () => {
    const m = byDate(items);
    expect(m.get('2026-12-01')?.map((x) => x.id)).toEqual(['a', 'b']);
    expect(m.get('2026-12-02')).toBeUndefined();
  });

  it('counts distinct active days in a month', () => {
    expect(activeDaysInMonth(items, { year: 2026, month: 12 })).toBe(2);
  });
});
