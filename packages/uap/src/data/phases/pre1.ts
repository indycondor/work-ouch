// Pre-season 1, 4 weeks. Source: "Pre-season - Phase 1 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows Off-season 1's (BRD §4, Paul OK'd 2026-12-20).
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { off1 } from './off1';

const { x, d, w } = phaseKit('pre1', 4);

export const pre1: Phase = {
  id: 'pre1',
  index: 7,
  name: 'Pre-season 1',
  weeks: 4,
  scheduleFrom: 'off1',
  workouts: [
    w('lower', 'Lower', 'lift', [
      x('A1', 'Front DB Squat with Ankle Extension', 'x-x-x-x', '3x10-12 r60; 3x10-12 r60; 2x8-10 r60; 2x10-12 r60'),
      x('A2', 'Accentuated DB RDL', '3-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B1', 'Backward DB Lunge', '3-0-1-2', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B2', 'Cable Pull-Through', '2-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('C1', 'Wall Overhead ISO Squat', 'x-x-x-x', '3x25s r120; 3x30s r120; 2x35s r120; 3x35s r120'),
    ]),
    w('upper', 'Upper', 'lift', [
      x('A1', 'Incline Barbell Bench Press', '1-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('A2', 'Prone Grip Inverse Row', '1-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B1', 'Feet Elevated Push-Ups', '1-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B2', 'DB Row', '1-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('C1', 'Incline Y to T Raise', '1-1-1-1', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
    ]),
    w('full', 'Full body', 'lift', [
      x('A1', 'Single Leg Stability Ball Table Tops', '2-0-1-2', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('A2', 'Russian Step-ups', '1-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B1', 'Flat DB Bench with Iso Hold', '3-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B2', 'Supine Grip Chin-up', '2-0-1-2', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('C1', 'Bow and Arrow', '2-0-2-3', '3x8-10 r60; 3x8-10 r60; 2x10-12 r60; 3x10-12 r60'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Stir the Pot', undefined, '3x10 each way; 3x10 each way; 3x12 each way; 3x12 each way'),
      x('A2', 'Stability Ball DB Paused Russian Twist', '2-0-2-0', '3x10-12; 3x8-10; 3x6-8; 3x10-12'),
      x('A3', 'Stability Ball Pike', '1-2-1-2', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Kneeling Overhead Pallof Press', '10-1-2-1', '3x15s; 3x18s; 3x21s; 3x24s'),
      x('A2', '1 & 1/4 Wood Chop', 'x-1-2-0', '3x10-12; 3x8-10; 3x6-8; 3x10-12'),
      x('A3', 'Plank Walk', '2-0-1-0', '3x5 each way; 3x6 each way; 3x7 each way; 3x8 each way'),
  
    ]),
    w('cond1', 'Conditioning 1', 'cond', [
      d('A', 'Run 110 yd at 80% sprint speed', '1x4-6 rr40; 1x6-8 rr40; 1x6-8 rr40; 1x8-10 rr40', { after: 60, note: 'Full field plus end zones. Rest is walking.' }),
      d('B', '160 Shuttle', '1x3 rr90; 1x3 rr90; 1x4 rr90; 1x4 rr90', { after: 120, note: 'Across a field and back, twice.' }),
      d('C', 'Run 110 yd at 80% sprint speed', '1x4-6 rr40; 1x4-6 rr40; 1x6-8 rr40; 1x6-8 rr40', { note: 'Rest is walking.' }),
    ]),
    w('cond2', 'Conditioning 2', 'cond', [
      d('A1', 'Skater Hops', '1x2 r90; 1x3 r90; 1x3 r90; 1x3 r90'),
      d('A2', 'Shuffles', '1x2 r90; 1x2 r90; 1x3 r90; 1x3 r90'),
      d('A3', 'Short Shuttle', '1x2 r90; 1x2 r90; 1x2 r90; 1x3 r90'),
    ], ['Do these as a circuit.']),
    w('saq1', 'SAQ 1 · jumping', 'saq', [
      d('A', '2 Low Squat Jumps to Scissor Jumps', '4x2 rr60; 4x2 rr60; 4x3 rr60; 4x3 rr60', { after: 120 }),
      d('B', 'Single Leg Bench Pushoff Jumps', '3x5 each leg rr60'),
    ]),
    w('saq2', 'SAQ 2 · footwork', 'saq', [
      d('A', 'Jab Step and Cut', '3x10 yd jab step, cut 10 yd, each direction r60; 3x10 yd jab step, cut 15 yd, each direction r60; 3x10 yd jab step, cut 15 yd, each direction r60; 3x10 yd jab step, cut 20 yd, each direction r60', { after: 120 }),
      d('B', 'Waltz and Cut', '3x10 yd waltz, cut 10 yd, each direction r60; 3x10 yd waltz, cut 10 yd, each direction r60; 3x10 yd waltz, cut 15 yd, each direction r60; 3x10 yd waltz, cut 20 yd, each direction r60'),
    ]),
  ],
  presets: off1.presets,
};
