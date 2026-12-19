import { describe, expect, it } from 'vitest';
import { CHALLENGES, challengeById } from './library';
import { firstName, ordinal, placeOf, rank } from './rank';
import { elapsed, formatDiff, formatTime, isDone, markStation, splits, startRun, undoMark } from './run';

describe('library', () => {
  it('has the PFT with its 6 stations in order', () => {
    const pft = challengeById('pft')!;
    expect(pft.stations.map((s) => s.name)).toEqual([
      'Tread', 'Burpee broad jump', 'Alternating forward lunge', 'Row', 'Hand-release push-up', 'Dumbbell neutral-grip thruster',
    ]);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
    expect(CHALLENGES.every((c) => c.stations.every((s) => s.how.length > 0))).toBe(true);
  });
});

describe('run', () => {
  it('records a split per station and stops the clock at the last one', () => {
    let r = startRun('pft', 1000);
    expect(elapsed(r, 3, 5000)).toBe(4000);
    r = markStation(r, 3, 61000);
    r = markStation(r, 3, 91000);
    expect(isDone(r, 3)).toBe(false);
    r = markStation(r, 3, 100500);
    expect(isDone(r, 3)).toBe(true);
    expect(splits(r)).toEqual([60000, 30000, 9500]);
    expect(elapsed(r, 3, 999999)).toBe(99500);
    expect(markStation(r, 3, 200000)).toBe(r);
  });
  it('undoes a mis-tap', () => {
    let r = markStation(markStation(startRun('pft', 0), 6, 10), 6, 20);
    r = undoMark(r);
    expect(r.marks).toEqual([10]);
    expect(undoMark(startRun('pft', 0)).marks).toEqual([]);
  });
  it('never goes backwards if the clock does', () => {
    const r = markStation(markStation(startRun('pft', 100), 6, 500), 6, 400);
    expect(splits(r)).toEqual([400, 0]);
  });
  it('formats times', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(247_399)).toBe('4:07');
    expect(formatTime(247_399, true)).toBe('4:07.3');
    expect(formatTime(3_723_000)).toBe('1:02:03');
    expect(formatDiff(42_000)).toBe('+0:42');
    expect(formatDiff(-42_000)).toBe('−0:42');
  });
});

describe('medals', () => {
  const time = { kind: 'time' } as const;
  const count = { kind: 'count', unit: 'reps' } as const;
  it('gives gold, silver, bronze to the lowest times', () => {
    const r = rank([{ n: 'a', s: 600 }, { n: 'b', s: 500 }, { n: 'c', s: 700 }, { n: 'd', s: 800 }], time, (x) => x.s);
    expect(r.map((x) => [x.item.n, x.place, x.medal])).toEqual([['b', 1, 'gold'], ['a', 2, 'silver'], ['c', 3, 'bronze'], ['d', 4, undefined]]);
  });
  it('gives medals to the highest counts', () => {
    const r = rank([10, 30, 20], count, (x) => x);
    expect(r.map((x) => [x.item, x.medal])).toEqual([[30, 'gold'], [20, 'silver'], [10, 'bronze']]);
  });
  it('shares a place on a tie', () => {
    const r = rank([5, 5, 6, 7], time, (x) => x);
    expect(r.map((x) => x.place)).toEqual([1, 1, 3, 4]);
    expect(r.map((x) => x.medal)).toEqual(['gold', 'gold', 'bronze', undefined]);
  });
  it('places a new result', () => {
    expect(placeOf(550, [500, 600], time)).toBe(2);
    expect(placeOf(25, [20, 30], count)).toBe(2);
    expect(placeOf(400, [], time)).toBe(1);
  });
  it('takes the first name from the login', () => {
    expect(firstName('Paul Avilez', 'x@y.z')).toBe('Paul');
    expect(firstName('', 'sam.smith@x.com')).toBe('Sam');
    expect(firstName(null, null)).toBe('Me');
    expect(ordinal(1) + ordinal(2) + ordinal(3) + ordinal(4) + ordinal(11) + ordinal(22)).toBe('1st2nd3rd4th11th22nd');
  });
});
