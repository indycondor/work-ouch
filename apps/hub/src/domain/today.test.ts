import { describe, expect, it } from 'vitest';
import { buildCompletion } from '@work-ouch/core';
import { daysBetween, lastDone, lastDoneLabel, weekOf } from './today';

describe('weekOf', () => {
  it('returns Monday to Sunday around the date', () => {
    expect(weekOf('2026-12-19')).toEqual([
      '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20',
    ]);
  });
  it('a Monday starts its own week; weeks cross months and years', () => {
    expect(weekOf('2026-12-28')[0]).toBe('2026-12-28');
    expect(weekOf('2027-01-01')).toEqual([
      '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03',
    ]);
  });
  it('Sunday belongs to the week before', () => {
    expect(weekOf('2026-12-20')[0]).toBe('2026-12-14');
  });
});

describe('last done', () => {
  const c = (id: string, module: 'hiit' | 'uap', date: string) => buildCompletion({ module, date, title: 'x' }, id, 1);
  const items = [c('a', 'hiit', '2026-12-10'), c('b', 'hiit', '2026-12-15'), c('c', 'uap', '2026-12-01')];

  it('finds the latest day per module', () => {
    expect(lastDone(items, 'hiit')).toBe('2026-12-15');
    expect(lastDone(items, 'strength')).toBeNull();
  });

  it('labels relative to today', () => {
    expect(daysBetween('2026-12-31', '2027-01-02')).toBe(2);
    expect(lastDoneLabel(null, '2026-12-19')).toEqual({ kind: 'never' });
    expect(lastDoneLabel('2026-12-19', '2026-12-19')).toEqual({ kind: 'today' });
    expect(lastDoneLabel('2026-12-18', '2026-12-19')).toEqual({ kind: 'yesterday' });
    expect(lastDoneLabel('2026-12-15', '2026-12-19')).toEqual({ kind: 'weekday', date: '2026-12-15' });
    expect(lastDoneLabel('2026-12-12', '2026-12-19')).toEqual({ kind: 'date', date: '2026-12-12' });
  });
});
