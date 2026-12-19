import { describe, expect, it } from 'vitest';
import { SETS, defaultPick, formatDose, picked, setById, type Exercise } from './library';
import { completeStep, current, endWalk, isFinished, previousExercise, skipExercise, startWalk, stepLabel, stepsFor } from './walk';

const ex = (id: string, dose: Exercise['dose']): Exercise => ({ id, name: id, dose });

describe('library', () => {
  it('has unique exercise ids across all sets', () => {
    const ids = SETS.flatMap((s) => s.exercises.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('formats doses as given, and says when the source gave none', () => {
    expect(formatDose({ sets: 3, reps: 12, perSide: true })).toBe('3 × 12 each side');
    expect(formatDose({ timeSec: 300 })).toBe('5 min');
    expect(formatDose({ sets: 3, timeSec: 45, upTo: true })).toBe('Up to 3 × 45 sec');
    expect(formatDose({ reps: 30, perSide: true })).toBe('30 reps each side');
    expect(formatDose({})).toBe('No dose in the source: your call');
  });
  it('picks in set order and defaults per set', () => {
    const daily = setById('bees-daily')!;
    expect(picked(daily, ['big-toe-stretch', 'backward-walks', 'nope']).map((e) => e.id)).toEqual(['backward-walks', 'big-toe-stretch']);
    expect(defaultPick(daily)).toHaveLength(daily.exercises.length);
    expect(defaultPick(setById('bees-strength')!)).toEqual([]);
  });
});

describe('walk', () => {
  it('builds steps: sets, timed sides, single blocks', () => {
    expect(stepsFor(ex('a', { sets: 2, timeSec: 15, perSide: true }))).toHaveLength(4);
    expect(stepsFor(ex('b', { sets: 3, reps: 12, perSide: true }))).toHaveLength(3);
    expect(stepsFor(ex('c', { timeSec: 60 }))).toEqual([{ set: 1, sets: 1, timeSec: 60 }]);
    expect(stepsFor(ex('d', {}))).toEqual([{ set: 1, sets: 1 }]);
    expect(stepLabel({ set: 2, sets: 3, side: 'First' })).toBe('Set 2 of 3 · First side');
    expect(stepsFor(ex('e', { sets: 5, reps: 5, perSide: true, alternateSides: true }))).toHaveLength(10);
  });
  it('steps through, skips, goes back and finishes', () => {
    let w = startWalk([ex('a', { sets: 2, reps: 5 }), ex('b', {}), ex('c', { timeSec: 30 })], 0);
    w = completeStep(w);
    expect(current(w)!.step.set).toBe(2);
    w = completeStep(w);
    expect(w.done).toEqual(['a']);
    w = skipExercise(w);
    expect(w.skipped).toEqual(['b']);
    w = previousExercise(w);
    expect(current(w)!.exercise.id).toBe('b');
    expect(w.skipped).toEqual([]);
    w = completeStep(completeStep(w));
    expect(isFinished(w)).toBe(true);
    expect(w.done).toEqual(['a', 'b', 'c']);
  });
  it('ending early marks the rest skipped', () => {
    let w = startWalk([ex('a', {}), ex('b', {}), ex('c', {})], 0);
    w = endWalk(completeStep(w));
    expect(isFinished(w)).toBe(true);
    expect(w.done).toEqual(['a']);
    expect(w.skipped).toEqual(['b', 'c']);
  });
});

import { allPictureKeys } from './library';
import { PICTURES } from '../pictures';

describe('pictures', () => {
  it('every Knees over toes exercise has drawings, and every drawing exists', () => {
    const kot = SETS.find((s) => s.id === 'knees-over-toes')!;
    expect(kot.exercises).toHaveLength(9);
    expect(kot.exercises.every((e) => (e.pictures ?? []).length > 0)).toBe(true);
    expect(allPictureKeys().size).toBe(28);
    for (const key of allPictureKeys()) expect(PICTURES[key], key).toBeTruthy();
    expect(Object.keys(PICTURES).sort()).toEqual([...allPictureKeys()].sort());
  });
  it('the photo and cartoon sets have exactly the same file names, so the switch can flip', () => {
    const names = (paths: string[]) => paths.map((p) => p.slice(p.lastIndexOf('/') + 1)).sort();
    const real = names(Object.keys(import.meta.glob('../pictures/real/*.png')));
    const cartoon = names(Object.keys(import.meta.glob('../pictures/cartoon/*.png')));
    expect(real).toEqual(cartoon);
    expect(real.map((n) => n.slice(0, -4))).toEqual([...allPictureKeys()].sort());
  });
});
