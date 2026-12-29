import { describe, expect, it } from 'vitest';
import { PHASES } from '../data/phases';
import { LIBRARY, cueFor, lookup, videoFor } from './library';
import { dose } from './build';
import {
  addDays, completionTitle, currentPlan, jumpTo, markDone, nextDay, pause, pickDays, planFor, resolveKey,
  restart, resume, settle, skip, start,
} from './program';
import {
  blockDone, blockHow, completeSet, setField, setReps, setWeight, doseLabel, goTo, loggedExercises, prefillFrom, repCount, setsDone, startRun, steps, toggleSet,
  type UapLog,
} from './walk';
import type { DaysPerWeek } from './types';

describe('content', () => {
  it('has the 13 phases in order: Prep 3 weeks, the rest 4', () => {
    expect(PHASES.map((p) => p.id)).toEqual(['prep', 'off1', 'off2', 'off3', 'off4', 'off5', 'off6', 'pre1', 'pre2', 'pre3', 'in1', 'in2', 'in3']);
    expect(PHASES.map((p) => p.weeks)).toEqual([3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
    PHASES.forEach((p, i) => expect(p.index).toBe(i));
  });

  it('every workout has items with one dose per week and unique ids', () => {
    const ids = new Set<string>();
    for (const p of PHASES) {
      for (const w of p.workouts) {
        expect(ids.has(w.id)).toBe(false);
        ids.add(w.id);
        expect(w.items.length, w.id).toBeGreaterThan(0);
        for (const it of w.items) {
          expect(it.weeks, `${w.id} ${it.name}`).toHaveLength(p.weeks);
          expect(it.weeks.some(Boolean), `${w.id} ${it.name}`).toBe(true);
          for (const d of it.weeks) if (d) expect(d.reps, `${w.id} ${it.name}`).not.toBe('');
        }
      }
    }
  });

  it('every preset for 2-7 days resolves to real workouts in every phase and week', () => {
    for (const p of PHASES) {
      for (const n of [2, 3, 4, 5, 6, 7] as DaysPerWeek[]) {
        for (let week = 1; week <= p.weeks; week++) {
          const plan = planFor(p, week, n);
          expect(plan, `${p.id} ${n}`).toHaveLength(n);
          for (const d of plan) expect(d.slots.length > 0 || !!d.label, `${p.id} ${n}d day ${d.index}`).toBe(true);
        }
      }
    }
  });

  it('borrowed schedules swap in the phase\'s own workouts (BRD §4)', () => {
    const off2 = PHASES[2];
    expect(resolveKey(off2, 'cond1')?.id).toBe('off2.cond');
    expect(resolveKey(off2, 'cond2')?.id).toBe('off2.cond');
    const pre2 = PHASES[8];
    expect(resolveKey(pre2, 'lower')?.id).toBe('pre2.power');
    expect(resolveKey(pre2, 'upper')?.id).toBe('pre2.strength');
    const in2 = PHASES[11];
    expect(resolveKey(in2, 'coreA')?.id).toBe('in2.core1');
  });

  it('Preparation\'s 4- and 5-day plans alternate by week', () => {
    const prep = PHASES[0];
    const keys = (w: number) => planFor(prep, w, 4).map((d) => d.slots.map((s) => s.workout.key).join('+'));
    expect(keys(1)).not.toEqual(keys(2));
    expect(keys(1)).toEqual(keys(3));
  });

  it('keeps the schedule\'s trims on the day', () => {
    const day = planFor(PHASES[1], 1, 3)[0];
    expect(day.slots[0]).toMatchObject({ note: 'skip the Cs' });
  });

  it('library: 185 entries, lookups survive the PDFs\' typos', () => {
    expect(LIBRARY).toHaveLength(185);
    expect(lookup('Kneeling Overhead Pallof Press')?.name).toBe('Kneeling Ovehead Pallov Press');
    expect(lookup('Box Jumps')).toBeDefined();
    expect(cueFor('Plank')).toBeTruthy();
    expect(videoFor('Some Unknown Drill').url).toContain('youtube.com/results');
  });
});

describe('dose strings', () => {
  it('parses sets, reps and timers', () => {
    expect(dose('3x8-10 r30')).toEqual({ sets: 3, reps: '8-10', rest: 30 });
    expect(dose('1x10-12 w20 rr40')).toEqual({ sets: 1, reps: '10-12', work: 20, repRest: 40 });
    expect(dose('3x25s')).toEqual({ sets: 3, reps: '25s', work: 25 });
    expect(dose('-')).toBeNull();
    expect(doseLabel(dose('3x8-10 r90')!)).toBe('3 × 8-10 · rest 1 min 30 s');
    expect(repCount(dose('1x10-12 w20 rr40')!)).toBe(12);
  });
});

describe('program', () => {
  const day0 = '2027-01-04';

  it('starts at Preparation week 1 and waits for the days to be picked', () => {
    const s = start(day0);
    expect(s).toMatchObject({ phase: 0, week: 1, weekStart: day0 });
    expect(currentPlan(s)).toEqual([]);
    expect(currentPlan(pickDays(s, 3))).toHaveLength(3);
  });

  it('auto-advances weeks and phases, asking for days again each week', () => {
    let s = pickDays(start(day0), 4);
    s = settle(s, addDays(day0, 6));
    expect(s.week).toBe(1);
    s = settle(s, addDays(day0, 7));
    expect(s).toMatchObject({ phase: 0, week: 2, weekStart: addDays(day0, 7) });
    expect(s.days).toBeUndefined();
    s = settle(s, addDays(day0, 21));
    expect(s).toMatchObject({ phase: 1, week: 1 });
    // Whole program: 3 + 12 × 4 = 51 weeks.
    s = settle(s, addDays(day0, 51 * 7));
    expect(s.phase).toBe(PHASES.length);
  });

  it('Today is the first day with something left; done and skipped count', () => {
    let s = pickDays(start(day0), 2);
    const [d1] = currentPlan(s);
    expect(nextDay(s)?.index).toBe(0);
    for (const slot of d1.slots) s = slot === d1.slots[0] ? markDone(s, slot.id, day0) : skip(s, slot.id);
    expect(nextDay(s)?.index).toBe(1);
  });

  it('pause holds the week; resume lays it out again from that day', () => {
    let s = pickDays(start(day0), 3);
    s = markDone(s, currentPlan(s)[0].slots[0].id, day0);
    s = pause(s, addDays(day0, 2));
    expect(currentPlan(s)).toEqual([]);
    expect(settle(s, addDays(day0, 30))).toBe(s);
    s = resume(s, addDays(day0, 30));
    expect(s).toMatchObject({ phase: 0, week: 1, weekStart: addDays(day0, 30), days: 3 });
    expect(Object.keys(s.done)).toHaveLength(1);
  });

  it('restarts the week, phase or program', () => {
    const s = { ...pickDays(start(day0), 4), phase: 3, week: 3 };
    expect(restart(s, 'week', '2027-03-01')).toMatchObject({ phase: 3, week: 3, weekStart: '2027-03-01', done: {} });
    expect(restart(s, 'phase', '2027-03-01')).toMatchObject({ phase: 3, week: 1 });
    expect(restart(s, 'program', '2027-03-01')).toMatchObject({ phase: 0, week: 1, startedOn: '2027-03-01' });
  });

  it('override can continue the program from the picked phase', () => {
    expect(jumpTo(start(day0), 9, 2, '2027-02-01')).toMatchObject({ phase: 9, week: 2, weekStart: '2027-02-01' });
  });

  it('titles completions as the BRD shows', () => {
    const w = PHASES[3].workouts.find((x) => x.key === 'lower1')!;
    expect(completionTitle(w, 2)).toBe('UAP · Off-season 3 · Lower 1 · Week 2');
  });
});

describe('walkthrough', () => {
  const w = PHASES[1].workouts.find((x) => x.key === 'lower')!;

  it('groups supersets by letter', () => {
    expect(steps(w, 1).map((s) => s.letter)).toEqual(['A', 'B', 'C']);
    expect(steps(w, 1)[0].items).toHaveLength(2);
  });

  it('prefills from the last log and logs ticked sets', () => {
    const log: UapLog = {
      id: 'l1', ownerId: 'u', createdAt: 1, updatedAt: 1, workoutId: w.id, week: 1, date: '2027-01-01', completionId: 'c',
      exercises: [{ name: 'Barbell RDL', sets: [{ weight: 60, reps: 10 }, { weight: 65, reps: 8 }] }],
    };
    let run = startRun(w, 2, null, 0, prefillFrom([log]));
    const rdl = w.items.findIndex((i) => i.name === 'Barbell RDL');
    expect(run.sets[rdl].map((e) => e.weight)).toEqual(['60', '65', '65']);
    run = toggleSet(run, rdl, 0, 30, 1000);
    expect(run.rest).toEqual({ until: 31_000, total: 30 });
    const logged = loggedExercises(w, run);
    expect(logged.find((e) => e.name === 'Barbell RDL')?.sets).toHaveLength(3);
  });

  it('lifts with a max start from the max, as in Strength, and keep reps from last time (2026-12-29)', () => {
    const log: UapLog = {
      id: 'l1', ownerId: 'u', createdAt: 1, updatedAt: 1, workoutId: w.id, week: 1, date: '2027-01-01', completionId: 'c',
      exercises: [{ name: 'Barbell RDL', sets: [{ weight: 60, reps: 10 }] }],
    };
    const rdl = w.items.findIndex((i) => i.name === 'Barbell RDL');
    let run = startRun(w, 2, null, 0, prefillFrom([log]), (n) => n === 'Barbell RDL');
    expect(run.sets[rdl].map((e) => [e.weight, e.reps])).toEqual([['', '10'], ['', '10'], ['', '10']]);
    expect(setWeight(run, rdl, 0, 95)).toBe(95);
    expect(setWeight(run, rdl, 0, undefined)).toBeNull();
    run = setField(run, rdl, 1, 'weight', '100');
    expect([0, 1, 2].map((k) => setWeight(run, rdl, k, 95))).toEqual([95, 100, 100]);
    const a = steps(w, 2).find((st) => st.items.some((x) => x.index === rdl))!;
    const at = a.items.findIndex((x) => x.index === rdl);
    run = completeSet({ ...run, ex: at }, a, 1000, (n) => (n === 'Barbell RDL' ? 95 : undefined));
    expect(run.sets[rdl][0]).toMatchObject({ done: true, weight: '95' });
    run = setField(run, rdl, 1, 'reps', '');
    run = setField(run, rdl, 0, 'reps', '8');
    expect(setReps(run, rdl, 1)).toBe('8');
  });

  it('Complete set alternates A1 → A2, starts the rest, and undoes once all sets are done', () => {
    const a = steps(w, 1)[0]; // A1 split squat, A2 RDL: 3 sets each, rest 30 s
    let run = startRun(w, 1, null, 0);
    run = completeSet(run, a, 1000);
    expect(setsDone(run, a.items[0].index)).toBe(1);
    expect(run.ex).toBe(1);
    expect(run.rest).toEqual({ until: 31_000, total: 30, next: 'A2' });
    for (let k = 0; k < 5; k++) run = completeSet(run, a, 2000 + k);
    expect(blockDone(run, a)).toBe(true);
    expect(run.rest).toBeNull(); // nothing left in the block: no rest after the last set
    run = completeSet(run, a, 9000); // all done: Undo set
    expect(blockDone(run, a)).toBe(false);
    expect(goTo(run, 1, 2).ex).toBe(0);
  });

  it('says how to go through a block', () => {
    expect(blockHow(steps(w, 1)[0])).toBe('3 rounds: A1 then A2, rest 30 s after each');
    const full = PHASES[1].workouts.find((x) => x.key === 'full')!;
    expect(blockHow(steps(full, 1)[0])).toBe('3 sets, rest 2 min after each');
  });

  it('skips items not done that week (Pre-season 2 power circuit B)', () => {
    const power = PHASES[8].workouts.find((x) => x.key === 'power')!;
    const names = (wk: number) => steps(power, wk).flatMap((s) => s.items.map((i) => i.item.name));
    expect(names(1)).toContain('Backward DB Lunge');
    expect(names(1)).not.toContain('Russian Step-ups');
    expect(names(2)).toContain('Russian Step-ups');
  });
});
