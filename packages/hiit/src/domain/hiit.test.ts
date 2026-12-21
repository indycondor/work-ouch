// Made-up shorthand in the same style as the source, so tests carry none of the library's text.
import { describe, expect, it } from 'vitest';
import { buildLibrary, parseLength, parseWorkout, skipReason, workoutSeconds } from './parse';
import { COMPLETE, LIBRARY, forDay, isComplete } from './library';
import { active, blockClock, isDone, next, pause, resume, settle, startRun } from './run';

const entry = (summary: string, status = 'indexed') => ({ date: '2026-03-04', status, summary, tags: ['benchmark', 'hell_week'] });

describe('lengths', () => {
  it('reads clock, minutes, ranges and per-block lengths; ignores meters', () => {
    expect(parseLength('17:30').seconds).toBe(1050);
    expect(parseLength('4.5m metabolic').seconds).toBe(270);
    expect(parseLength('2 x 11m')).toEqual({ seconds: 660, count: 2 });
    expect(parseLength('6.5-8m').seconds).toBe(435);
    expect(parseLength('150m row').seconds).toBeNull();
  });
});

describe('splitting shorthand into blocks', () => {
  it('splits stations and numbered blocks, keeping order and lengths', () => {
    const w = parseWorkout('tread-floor', entry(
      'Tread B1 (10:00): 3x 1m push / 1m base. B2 (5:30): 30s AO / 30s WR. Floor (2 x 12m supersets): B1 8 squat; 8 S/A row. B2 10 alt lunge.',
    ));
    expect(w.blocks.map((b) => [b.name, b.seconds])).toEqual([
      ['Tread · Block 1', 600], ['Tread · Block 2', 330], ['Floor · Block 1', 720], ['Floor · Block 2', 720],
    ]);
    expect(w.blocks[1].lines).toEqual(['30s all out / 30s walk recovery']);
    expect(w.blocks[2].lines).toEqual(['supersets', '8 squat', '8 single-arm row']);
    expect(w.tags).toEqual(['Benchmark']);
  });

  it('pairs "B1 (4m) & B3 (5m)" and ignores block names inside brackets or after "of"', () => {
    const w = parseWorkout('tread', entry('B1 (4m) & B3 (5m) hills (B2 flat); B2 (3m) flat run. B4: Choice of B1 or B2.'));
    expect(w.blocks.map((b) => [b.name, b.seconds, b.lines[0]])).toEqual([
      ['Block 1', 240, 'hills (B2 flat)'], ['Block 2', 180, 'flat run'], ['Block 3', 300, 'hills (B2 flat)'], ['Block 4', null, 'Choice of B1 or B2'],
    ]);
  });

  it('takes the focus, drops repeats and notes, and strips brand names', () => {
    const w = parseWorkout('strength', entry('Upper (from 1/2 rpt): B1 (12m): 8 OTF chest press. Not a repeat of 1/5. B2 (10m): 6 curl (rest not indexed).', 'partial'));
    expect(w.focus).toBe('Upper');
    expect(w.partial).toBe(true);
    expect(w.blocks.map((b) => b.lines.join(' | '))).toEqual(['8 chest press', '6 curl']);
    expect(skipReason(entry('Confirmed repeat of 7/1 (see 2026-07-01).'))).toBe('repeat');
    expect(skipReason(entry('Upcoming', 'upcoming'))).toBe('not described');
  });

  it('builds a library without duplicates', () => {
    const lib = buildLibrary({ workouts: { '2G': [entry('Tread (20m): run. Floor (20m): lift.'), { ...entry('Tread (20m): run. Floor (20m): lift.'), date: '2026-03-05' }] } });
    expect(lib).toHaveLength(1);
    expect(workoutSeconds(lib[0])).toEqual({ seconds: 2400, allTimed: true });
  });
});

describe('the shipped library', () => {
  it('has all three kinds, every workout has blocks, and no brand names', () => {
    expect(LIBRARY.length).toBeGreaterThan(250);
    for (const k of ['tread-floor', 'tread', 'strength'] as const) expect(LIBRARY.some((w) => w.kind === k)).toBe(true);
    expect(LIBRARY.every((w) => w.blocks.length > 0)).toBe(true);
    expect(JSON.stringify(LIBRARY)).not.toMatch(/orange|OTF|tornado/i);
    expect(new Set(LIBRARY.map((w) => w.id)).size).toBe(LIBRARY.length);
  });
  it('marks complete workouts: fully timed, a full class, and not partial', () => {
    expect(COMPLETE.length).toBeGreaterThan(100);
    expect(COMPLETE.length).toBeLessThan(LIBRARY.length);
    for (const w of COMPLETE) {
      expect(workoutSeconds(w).allTimed).toBe(true);
      expect(workoutSeconds(w).seconds).toBeGreaterThanOrEqual(35 * 60);
      expect(w.partial).toBe(false);
    }
    expect(LIBRARY.filter((w) => !workoutSeconds(w).allTimed).some(isComplete)).toBe(false);
  });

  it('Tread + Floor workouts start on the floor, then the tread', () => {
    for (const w of LIBRARY.filter((x) => x.kind === 'tread-floor')) {
      const tread = w.blocks.map((b) => b.station === 'tread' || b.station === 'tread-row');
      expect(tread.indexOf(true) === -1 || tread.slice(tread.indexOf(true)).every(Boolean), w.id).toBe(true);
    }
  });

  it("picks today's workout, or the next listed day", () => {
    const w = forDay('tread-floor', '12-31');
    expect(w).toBeDefined();
  });
});

describe('the block timer', () => {
  const w = parseWorkout('tread', entry('B1 (1m): easy jog. B2: hill walk. B3 (2m): fast run.'));
  it('auto-ends timed blocks, waits on untimed ones, and does not count pauses', () => {
    let r = startRun(w.id, 0);
    r = settle(r, w, 61_000);
    expect(r.marks).toEqual([60_000]);
    expect(blockClock(r, w, 61_000)).toMatchObject({ index: 1, elapsed: 1000, left: null });
    r = next(r, 90_000);
    r = pause(r, 100_000);
    expect(active(r, 500_000)).toBe(100_000);
    r = resume(r, 500_000);
    expect(blockClock(r, w, 510_000).left).toBe(120_000 - 20_000);
    r = settle(r, w, 999_999);
    expect(isDone(r, w)).toBe(true);
    expect(r.marks).toEqual([60_000, 90_000, 210_000]);
  });
});
