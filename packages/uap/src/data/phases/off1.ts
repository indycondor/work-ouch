// Off-season 1, 4 weeks. Source: "Off-season - Phase 1 - ALL" (2017 edition).
import { days, phaseKit, presets } from '../../domain/build';
import type { Phase } from '../../domain/types';

const { x, d, w } = phaseKit('off1', 4);

export const off1: Phase = {
  id: 'off1',
  index: 1,
  name: 'Off-season 1',
  weeks: 4,
  scheduleFrom: 'off1',
  notes: [
    'Building a base of strength: the lifting sessions come first.',
    'On the 4-day plan, 10 minutes of conditioning once or twice a week is a good extra if you can fit it in.',
  ],
  workouts: [
    w('lower', 'Lower', 'lift', [
      x('A1', 'Front Foot Elevated Paused Split Squat', '3-2-2-0', '3x8-10 r30; 3x7-9 r30; 3x6-8 r30; 2x5-7 r30'),
      x('A2', 'Barbell RDL', '3-0-1-0', '3x8-10 r30; 3x8-10 r30; 3x6-8 r30; 2x5-7 r30'),
      x('B1', 'Front DB Squat with Ankle Extension', 'x-x-x-x', '3x10-12 r30; 3x10-12 r30; 3x9-11 r30; 3x8-10 r30'),
      x('B2', 'Bosu Plantar Flexion Paused Hip Ups', '2-0-2-2', '3x6-8 r30; 3x7-9 r30; 3x8-10 r30; 3x9-11 r30'),
      x('C1', 'Standing Calf Raises', 'x-x-x-x', '3x15-25 r30'),
      x('C2', 'Standing Hip Flexion', '1-1-1-3', '3x6-8 r30'),
    ]),
    w('upper', 'Upper', 'lift', [
      x('A1', 'Paused Incline DB Bench Press', '3-2-1-0', '3x8-10 r30; 3x7-9 r30; 3x6-8 r60; 3x5-7 r60'),
      x('A2', 'Low Incline Prone Paused DB Row', '3-0-1-2', '3x8-10 r30; 3x7-9 r30; 3x6-8 r60; 3x5-7 r60'),
      x('B1', 'Pullover', '3-0-2-0', '3x10-12 r30; 3x10-12 r30; 3x8-10 r60; 3x8-10 r60'),
      x('B2', '1 & 1/4 Semi-supinated Grip Chin-up', '3-0-1-1', '3x8-10 r30; 3x7-9 r30; 3x6-8 r30; 3x5-7 r30'),
      x('C1', 'Speed / Clap Push-ups', 'x-x-x-x', '3x15-25 r30'),
      x('C2', 'Incline Y to T Raise', '1-1-1-1', '3x6-8 r30; 3x6-8 r30; 3x8-10 r30; 3x8-10 r30'),
    ]),
    w('full', 'Full body', 'lift', [
      x('A1', 'Heel Elevated Back Squat', '4-0-1-0', '3x7-9 r120; 3x7-9 r120; 2x5-7 r150; 3x5-7 r150'),
      x('B1', 'Single Leg Hip Raise', '1-0-1-2', '3x5-7 r30; 3x6-8 r30; 3x7-9 r30; 3x8-10 r30'),
      x('B2', 'Lateral Heel Touches', '3-0-1-0', '3x5-7 r30; 3x6-8 r30; 3x7-9 r30; 3x8-10 r30'),
      x('C1', 'Rotational Push-up', '2-0-1-0', '3x8-10 r30; 3x7-9 r30; 2x6-8 r30; 3x8-10 r30'),
      x('C2', '1 & 1/4 Supine Grip Seated Row', '3-0-1-1', '3x8-10 r30; 3x7-9 r30; 2x6-8 r30; 3x8-10 r30'),
      x('C3', 'Band Internal Rotations', '2-0-1-0', '3x5-7 r30; 3x6-8 r30; 2x8-10 r30; 3x8-10 r30'),
    ]),
    w('core1', 'Core circuit 1', 'core', [
      x('A1', 'Inchworm', '2-2-2-2', '3x4-6; 3x5-7; 3x6-8; 3x7-9'),
      x('A2', 'Side Plank', undefined, '3x20s; 3x25s; 3x30s; 3x35s'),
      x('A3', 'Reverse Crunch', '1-0-1-2', '3x6-8; 3x8-10; 3x10-12; 3x12-14'),
    ]),
    w('core2', 'Core circuit 2', 'core', [
      x('B1', 'Stir the Pot', undefined, '3x6 each way; 3x7 each way; 3x8 each way; 3x9 each way'),
      x('B2', 'Stability Ball Pike', '1-2-1-2', '3x4-6 r30; 3x5-7 r30; 3x6-8 r30; 3x7-9 r30'),
      x('B3', 'Stability Ball DB Paused Russian Twist', '2-0-2-0', '3x8-10 r30; 3x6-8 r30; 3x8-10 r30; 3x6-8 r30'),
    ]),
    w('cond1', 'Conditioning 1', 'cond', [
      d('A', 'Run 110 yd at 80% sprint speed', '1x3-5 rr40; 1x4-6 rr40; 1x4-6 rr40; 1x4-6 rr40', { after: 60, note: 'Full field plus end zones. Rest is walking.' }),
      d('B', '160 Shuttle', '1x2 rr90; 1x2 rr90; 1x3 rr90; 1x3 rr90', { after: 120, note: 'Across a field and back, twice.' }),
      d('C', 'Run 110 yd at 80% sprint speed', '1x3-5 rr40; 1x4-6 rr40; 1x4-6 rr40; 1x4-6 rr40', { note: 'Rest is walking.' }),
    ]),
    w('cond2', 'Conditioning 2', 'cond', [
      d('A1', 'Skater Hops', '1x2 r90'),
      d('A2', 'Shuffles', '1x2 r90'),
      d('A3', 'Short Shuttle', '1x1 r90'),
    ], ['Do these as a circuit.']),
    w('saq1', 'SAQ 1 · lateral', 'saq', [
      d('A', 'Non-countermovement Lateral Hops', '3x3 each direction r60; 3x3 each direction r60; 3x3 each direction, single leg r60; 3x3 each direction, single leg r60', { after: 120 }),
      d('B', 'Lateral Skips', '4x15 yd each direction r120', { after: 180 }),
      d('C', 'Lateral Starts to Sprint', '1x3 each direction, 15 yd rr120; 1x3 each direction, 15 yd rr120; 1x3 each direction, 20 yd rr120; 1x3 each direction, 20 yd rr120'),
    ]),
    w('saq2', 'SAQ 2 · linear and vertical', 'saq', [
      d('A', 'Scissor Jumps', '3x6 (3 each leg) r120', { after: 120 }),
      d('B', 'Power Skips for Distance', '3x6 (3 each leg) r120', { after: 180 }),
      d('C', 'Accelerate / Decelerate', '2x4 × 25 yd rr120 r240; 2x4 × 30 yd rr120 r240; 2x4 × 35 yd rr120 r240; 2x4 × 40 yd rr120 r240', { after: 180 }),
      d('D', 'Low Squat Jumps', '3x10s w10 r40; 3x12s w12 r40; 3x14s w14 r40; 3x16s w16 r40'),
    ]),
  ],
  presets: presets({
    7: days('saq1 + core1', 'lower', 'upper', 'saq2 + cond1', 'full', 'cond2 + core2', '=Active rest (a warm-up, or a very short easy conditioning session)'),
    6: days('saq1 + core1', 'lower', 'upper', 'saq2 + cond1', 'full', 'cond2 + core2'),
    5: days('lower', 'upper', 'saq1 + core1', 'full', 'cond1 + core2'),
    4: days('lower', 'upper', 'saq1 + core1', 'full'),
    3: days('lower (skip the Cs) + core1', 'upper (skip the Cs) + core2', 'saq1 + full (skip the Cs)'),
    2: days('lower (skip the Cs) + core1', 'full + core2'),
  }),
};
