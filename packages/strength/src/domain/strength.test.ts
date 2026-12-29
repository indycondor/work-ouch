import { describe, expect, it } from 'vitest';
import { LIBRARY, MAX_EXERCISES, available, cueFor, exerciseById, gifFor, hasMax } from './library';
import {
  FOCUSES, PLANS, blockHow, buildWorkout, codeOf, doseFor, lengthsFor, levelsFor, normalizeSetup, setupTitle,
  swapExercise, swapOptions, type Setup,
} from './build';
import {
  begin, blockDone, blocksCompleted, canSave, completeBlock, completeSet, completionTitle, goToBlock, isLastBlock,
  logBlocks, newRun, setWeight, swapInRun, typeReps, typeWeight,
} from './run';
import type { Length, Level, Place } from './library';

/** Small seeded generator so builds are repeatable. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe('library', () => {
  it('has the 105 approved exercises with unique ids, each with a cue', () => {
    expect(LIBRARY).toHaveLength(105);
    expect(new Set(LIBRARY.map((e) => e.id)).size).toBe(105);
    for (const e of LIBRARY) expect(cueFor(e.id), e.id).not.toBe('');
  });

  it('keeps home-only gear home-only and gym machines gym-only', () => {
    const trxRow = exerciseById('U-PULL-03')!;
    expect(available(trxRow, 'medium', 'home')).toBe(true);
    expect(available(trxRow, 'medium', 'gym')).toBe(false);
    const legPress = exerciseById('L-SQUAT-13')!;
    expect(available(legPress, 'medium', 'gym')).toBe(true);
    expect(available(legPress, 'medium', 'home')).toBe(false);
  });

  it('gives maxes to dumbbell, kettlebell, plate, barbell and Smith lifts only', () => {
    expect(hasMax(exerciseById('U-PUSH-05')!)).toBe(true); // DB bench
    expect(hasMax(exerciseById('L-HINGE-06')!)).toBe(true); // KB swing
    expect(hasMax(exerciseById('L-HINGE-08')!)).toBe(true); // plate
    expect(hasMax(exerciseById('U-PUSH-16')!)).toBe(true); // Smith
    expect(hasMax(exerciseById('U-PULL-04')!)).toBe(false); // empty bar
    expect(hasMax(exerciseById('U-PUSH-11')!)).toBe(false); // machine
    expect(hasMax(exerciseById('U-PULL-08')!)).toBe(true); // cable
    expect(hasMax(exerciseById('U-PUSH-15')!)).toBe(true); // cable tower
    expect(hasMax(exerciseById('C-BRACE-01')!)).toBe(false);
    expect(MAX_EXERCISES.length).toBeGreaterThan(30);
  });

  it('links GIFs online from the dataset', () => {
    expect(gifFor('U-PUSH-01')?.url).toMatch(/^https:\/\/raw\.githubusercontent\.com\/.+\.gif$/);
    expect(gifFor('C-BRACE-06')?.match).toBe('drawing'); // Bird dog: our own drawing
    for (const e of LIBRARY) expect(gifFor(e.id), e.id).toBeDefined();
    expect(gifFor('C-BRACE-03')?.match).toBe('close');
  });
});

describe('setup', () => {
  it('offers Extra long only for Full body and Heavy everywhere but Core', () => {
    expect(lengthsFor('full')).toEqual(['short', 'long', 'xl']);
    expect(lengthsFor('upper')).toEqual(['short', 'long']);
    expect(levelsFor('core')).toEqual(['bodyweight', 'medium']);
    expect(levelsFor('lower')).toContain('heavy');
  });

  it('moves Extra long back to Long and Heavy to Medium when the focus changes', () => {
    expect(normalizeSetup({ focus: 'upper', length: 'xl', level: 'heavy', place: 'home' }))
      .toEqual({ focus: 'upper', length: 'long', level: 'heavy', place: 'home' });
    expect(normalizeSetup({ focus: 'core', length: 'short', level: 'heavy', place: 'home' }).level).toBe('medium');
  });

  it('titles the workout like the Start button', () => {
    expect(setupTitle({ focus: 'upper', length: 'short', level: 'medium', place: 'home' })).toBe('Upper · 30 min · Medium');
  });
});

describe('building a workout', () => {
  const places: Place[] = ['home', 'gym'];
  const cases: Setup[] = [];
  for (const focus of FOCUSES) for (const length of lengthsFor(focus)) for (const level of levelsFor(focus)) for (const place of places) {
    cases.push({ focus, length: length as Length, level: level as Level, place });
  }

  it.each(cases)('$focus $length $level $place: right block count, only usable exercises', (setup) => {
    for (let seed = 1; seed <= 5; seed++) {
      const w = buildWorkout(setup, seeded(seed));
      expect(w.blocks).toHaveLength(PLANS[setup.focus][setup.length]!.length);
      for (const blk of w.blocks) {
        expect(blk.length).toBeGreaterThanOrEqual(1);
        expect(blk.length).toBeLessThanOrEqual(3);
        expect(new Set(blk.map((p) => p.id)).size).toBe(blk.length);
        for (const p of blk) expect(available(exerciseById(p.id)!, setup.level, setup.place), p.id).toBe(true);
      }
    }
  });

  it('block counts follow the settled plan: Short 4, Long 7, Extra long 13', () => {
    expect(buildWorkout({ focus: 'upper', length: 'short', level: 'medium', place: 'home' }, seeded(1)).blocks).toHaveLength(4);
    expect(buildWorkout({ focus: 'lower', length: 'long', level: 'medium', place: 'home' }, seeded(1)).blocks).toHaveLength(7);
    expect(buildWorkout({ focus: 'full', length: 'xl', level: 'medium', place: 'home' }, seeded(1)).blocks).toHaveLength(13);
  });

  it('never repeats an exercise when the pool is big enough', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const w = buildWorkout({ focus: 'full', length: 'xl', level: 'heavy', place: 'home' }, seeded(seed));
      const ids = w.blocks.flat().map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('opens Heavy with the barbell lift at home and the Smith machine at the gym', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const home = buildWorkout({ focus: 'lower', length: 'short', level: 'heavy', place: 'home' }, seeded(seed)).blocks[0][0];
      expect(exerciseById(home.id)!.equipment).toMatch(/Barbell/);
      expect(home).toMatchObject({ heavyLift: true, sets: 4, target: '5-6', restLabel: '2-3 min' });
      const gym = buildWorkout({ focus: 'upper', length: 'short', level: 'heavy', place: 'gym' }, seeded(seed)).blocks[0][0];
      expect(exerciseById(gym.id)!.equipment).toMatch(/Smith/);
    }
  });

  it('only Heavy uses the barbell', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const w = buildWorkout({ focus: 'full', length: 'xl', level: 'medium', place: 'home' }, seeded(seed));
      for (const p of w.blocks.flat()) expect(exerciseById(p.id)!.level).not.toBe('heavy');
    }
  });

  it('fills Core CARRY at Bodyweight from another core group', () => {
    const w = buildWorkout({ focus: 'core', length: 'short', level: 'bodyweight', place: 'home' }, seeded(3));
    expect(w.blocks[2]).toHaveLength(2);
    for (const p of w.blocks.flat()) expect(exerciseById(p.id)!.focus).toBe('C');
  });
});

describe('doses', () => {
  const e = (id: string) => exerciseById(id)!;
  it('follows the dose table by level', () => {
    expect(doseFor(e('U-PUSH-01'), 'bodyweight', { firstBlock: false, heavyLift: false })).toMatchObject({ sets: 3, target: '10-15', restLabel: '45-60 s' });
    expect(doseFor(e('U-PUSH-05'), 'medium', { firstBlock: true, heavyLift: false })).toMatchObject({ target: '8-10', restLabel: '60-90 s' });
    expect(doseFor(e('U-PUSH-05'), 'medium', { firstBlock: false, heavyLift: false }).target).toBe('10-12');
    expect(doseFor(e('U-PUSH-05'), 'heavy', { firstBlock: false, heavyLift: false }).target).toBe('8-12');
    expect(doseFor(e('L-SQUAT-07'), 'medium', { firstBlock: false, heavyLift: false }).target).toBe('10-12 each side');
    expect(doseFor(e('C-BRACE-02'), 'medium', { firstBlock: false, heavyLift: false }).target).toBe('30-45 s each side');
    expect(doseFor(e('C-CARRY-02'), 'medium', { firstBlock: false, heavyLift: false }).target).toBe('30-40 yd');
    expect(doseFor(e('U-PULL-01'), 'medium', { firstBlock: false, heavyLift: false }).target).toBe('max, up to 10');
    expect(doseFor(e('F-FINISH-01'), 'bodyweight', { firstBlock: false, heavyLift: false })).toMatchObject({ sets: 3, restSec: 30 });
    expect(doseFor(e('F-FINISH-03'), 'bodyweight', { firstBlock: false, heavyLift: false })).toMatchObject({ sets: 3, target: '5' });
  });

  it('describes how to go through a block', () => {
    const w = buildWorkout({ focus: 'upper', length: 'short', level: 'medium', place: 'home' }, seeded(1));
    expect(codeOf(0, 1, 2)).toBe('A2');
    expect(codeOf(3, 0, 1)).toBe('D');
    expect(blockHow(w.blocks[0], 0)).toBe('3 rounds: A1 then A2, rest 60-90 s after each round.');
  });
});

describe('swap', () => {
  it('offers another exercise from the same group that is not in the workout', () => {
    const w = buildWorkout({ focus: 'upper', length: 'short', level: 'medium', place: 'home' }, seeded(2));
    const opts = swapOptions(w, 0, 0);
    const ids = new Set(w.blocks.flat().map((p) => p.id));
    expect(opts.length).toBeGreaterThan(0);
    for (const o of opts) {
      expect(ids.has(o.id)).toBe(false);
      expect(o.group).toBe(w.blocks[0][0].group);
    }
    const s = swapExercise(w, 0, 0, seeded(9));
    expect(s.blocks[0][0].id).not.toBe(w.blocks[0][0].id);
    expect(s.blocks[1]).toBe(w.blocks[1]);
  });
});

describe('running a workout', () => {
  const w = buildWorkout({ focus: 'upper', length: 'short', level: 'medium', place: 'home' }, seeded(4));
  const code = (i: number) => codeOf(0, i, 2);

  it('tracks sets per exercise and alternates A1 → A2 → A1', () => {
    let r = begin(newRun(w), 1000);
    expect(r.block).toBe(0);
    r = completeSet(r, 2000, code);
    expect(r.sets[0]).toEqual([1, 0]);
    expect(r.ex).toBe(1);
    expect(r.rest).toMatchObject({ sec: 90, next: 'A2' });
    r = completeSet(r, 3000, code);
    expect(r.ex).toBe(0);
    for (let k = 0; k < 4; k++) r = completeSet(r, 4000, code);
    expect(r.sets[0]).toEqual([3, 3]);
    expect(blockDone(r, 0)).toBe(true);
    expect(r.rest).toBeNull();
    // All sets done: the button undoes one.
    r = completeSet(r, 5000, code);
    expect(r.sets[0]).toEqual([3, 2]); // the shown exercise (A2)
  });

  it('moves through blocks and counts completed ones', () => {
    let r = begin(newRun(w), 0);
    r = completeBlock(r);
    expect(r.block).toBe(1);
    r = goToBlock(r, 0);
    expect(r.block).toBe(0);
    r = goToBlock(r, 3);
    expect(isLastBlock(r)).toBe(true);
    r = completeBlock(r);
    expect(blocksCompleted(r)).toBe(2);
    expect(canSave(r)).toBe(true);
    expect(completionTitle(r)).toBe('Strength · Upper · 30 min · Medium (2 of 4 blocks)');
    expect(logBlocks(r)[0]).toMatchObject({ completed: true });
  });

  it('nothing done means nothing to save', () => {
    expect(canSave(begin(newRun(w), 0))).toBe(false);
  });

  it('swaps the shown exercise and resets its sets', () => {
    let r = begin(newRun(w), 0);
    r = completeSet(r, 1, code);
    r = { ...r, ex: 0 };
    const s = swapInRun(r, seeded(5));
    expect(s.workout.blocks[0][0].id).not.toBe(r.workout.blocks[0][0].id);
    expect(s.sets[0][0]).toBe(0);
  });
});

describe('weight per set', () => {
  const setup: Setup = { focus: 'upper', length: 'short', level: 'medium', place: 'home' };
  const pick = (id: string) => ({ ...buildWorkout(setup, seeded(4)).blocks[0][0], id, sets: 3 });
  const w = { setup, blocks: [[pick('U-PUSH-05')], [pick('U-PUSH-01')]] }; // DB bench, then push-ups
  const code = () => 'A';
  const max = (lb?: number) => () => lb;
  const row = (r: ReturnType<typeof newRun>, m?: number) => [0, 1, 2].map((k) => setWeight(r, 0, 0, k, max(m)));

  it('assumes the max for every set', () => {
    let r = begin(newRun(w), 0);
    expect(row(r, 50)).toEqual([50, 50, 50]);
    r = completeSet(completeSet(r, 1, code, max(50)), 2, code, max(50));
    expect(logBlocks(r, max(50))[0].exercises[0]).toMatchObject({ setsDone: 2, weightsLb: [50, 50] });
  });

  it('carries a typed weight to the later sets, and clearing it goes back to the max', () => {
    let r = typeWeight(begin(newRun(w), 0), 1, '42.5');
    expect(row(r, 50)).toEqual([50, 42.5, 42.5]);
    r = typeWeight(r, 1, '');
    expect(row(r, 50)).toEqual([50, 50, 50]);
  });

  it('keeps completed sets when the max changes, and lets them be corrected', () => {
    let r = completeSet(begin(newRun(w), 0), 1, code, max(50));
    expect(row(r, 55)).toEqual([50, 55, 55]);
    r = typeWeight(r, 0, '45');
    expect(logBlocks(r, max(55))[0].exercises[0].weightsLb).toEqual([45]);
  });

  it('keeps reps typed beside the weight and logs them per set (2026-12-29)', () => {
    let r = typeReps(begin(newRun(w), 0), 0, '9');
    r = completeSet(r, 1, code, max(50));
    r = completeSet(r, 2, code, max(50));
    expect(logBlocks(r, max(50))[0].exercises[0]).toMatchObject({ weightsLb: [50, 50], reps: [9, 9] });
  });

  it('forgets the kept weight when a set is undone', () => {
    let r = begin(newRun(w), 0);
    for (let k = 0; k < 4; k++) r = completeSet(r, k, code, max(50));
    expect(r.sets[0][0]).toBe(2);
    expect(row(r, 55)).toEqual([50, 50, 55]);
  });

  it('logs null without a max, and no weights for unweighted exercises', () => {
    let r = completeSet(begin(newRun(w), 0), 1, code);
    r = completeSet(goToBlock(r, 1), 2, code);
    const log = logBlocks(r);
    expect(log[0].exercises[0].weightsLb).toEqual([null]);
    expect(log[1].exercises[0]).not.toHaveProperty('weightsLb');
  });

  it('starts over on swap, and still works for a run saved before weights existed', () => {
    const r = typeWeight(begin(newRun(w), 0), 0, '40');
    expect(row(swapInRun(r, seeded(5)), 50)).toEqual([50, 50, 50]);
    const old = { ...begin(newRun(w), 0), weights: undefined };
    expect(row(completeSet(typeWeight(old, 0, '40'), 1, code, max(50)), 50)).toEqual([40, 40, 40]);
  });
});
