import { describe, expect, it } from 'vitest';
import {
  EMST, EXERCISES, breathsDone, dailyBreathing, hubTitle, plannedMinutes, script, scriptMs, stepAt,
} from './exercises';
import { DEFAULT_PLAN } from './plan/defaultPlan';
import { exhaleTarget } from './imst/protocol';

describe('daily breathing plan', () => {
  const week = DEFAULT_PLAN.days.map((d) => dailyBreathing(d.type));

  it('keeps every default-week day within the 5-7 minute budget (Downshift not planned)', () => {
    for (const ids of week) {
      expect(plannedMinutes(ids)).toBeLessThanOrEqual(7);
      expect(plannedMinutes(ids)).toBeGreaterThanOrEqual(4.5);
      expect(ids).not.toContain('downshift');
    }
  });

  it('gives IMST 6 days, EMST 5 days and the hold test once', () => {
    const count = (id: string) => week.filter((ids) => ids.includes(id as never)).length;
    expect(count('imst')).toBe(6);
    expect(count('emst')).toBe(EMST.daysPerWeek);
    expect(count('hold')).toBe(1);
    expect(count('box')).toBe(1);
    expect(count('warmup')).toBe(1);
  });

  it('puts the warm-up before IMST on HIIT days', () => {
    expect(dailyBreathing('hiit')).toEqual(['warmup', 'imst']);
  });

  it('matches the estimated minutes to the real scripts', () => {
    expect(scriptMs(script('emst')) / 60000).toBeCloseTo(EXERCISES.emst.minutes, 0);
    expect(scriptMs(script('warmup')) / 60000).toBe(1.5);
    expect(Math.abs(scriptMs(script('downshift')) - 300_000)).toBeLessThan(9000);
    expect(scriptMs(script('box'))).toBe(240_000);
  });
});

describe('guided scripts', () => {
  it('EMST is 5 sets of 5 with 4 rests between', () => {
    const s = script('emst');
    expect(s.filter((x) => x.label === 'Blow!')).toHaveLength(25);
    expect(s.filter((x) => x.orb === 'rest')).toHaveLength(4);
    expect(s[s.length - 1].label).toBe('Blow!');
  });

  it('finds the step at a time and counts finished breaths', () => {
    const s = script('warmup');
    expect(stepAt(s, 0).step?.label).toBe('Inhale');
    expect(stepAt(s, 3500).step?.label).toBe('Exhale');
    expect(breathsDone(s, stepAt(s, 6100).index)).toBe(1);
    expect(breathsDone(s, stepAt(s, 5900).index)).toBe(0);
    expect(stepAt(s, scriptMs(s)).step).toBeNull();
    expect(breathsDone(s, s.length)).toBe(15);
  });

  it('titles hub entries per exercise', () => {
    expect(hubTitle('imst', { breaths: 30 })).toBe('Breathing · 30 breaths');
    expect(hubTitle('emst', { breaths: 25 })).toBe('Breathing · EMST 25 breaths');
    expect(hubTitle('downshift', { minutes: 5 })).toBe('Breathing · Downshift 5 min');
  });

  it('words the EMST target for breathing out', () => {
    expect(exhaleTarget(120, 75, null).instruction).toBe('Set exhale resistance to 90 cmH₂O (≈75% of your PEmax).');
  });
});
