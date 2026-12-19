import { describe, expect, it } from 'vitest';
import { CHALLENGES, challengeById } from './library';
import { elapsed, formatDiff, formatTime, isDone, markStation, splits, startRun, undoMark } from './run';

describe('library', () => {
  it('has the PFT with its 6 stations in order', () => {
    const pft = challengeById('pft')!;
    expect(pft.stations.map((s) => s.name)).toEqual([
      'Tread', 'Burpee broad jump', 'Alternating forward lunge', 'Row', 'Hand-release push-up', 'Dumbbell neutral-grip thruster',
    ]);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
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
