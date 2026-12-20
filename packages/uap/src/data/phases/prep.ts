// Preparation (Phase 0), 3 weeks. Source: "Preparation - Phase 0 - ALL" (2017 edition).
import { days, phaseKit, presets } from '../../domain/build';
import type { Phase } from '../../domain/types';

const { x, d, w } = phaseKit('prep', 3);

export const prep: Phase = {
  id: 'prep',
  index: 0,
  name: 'Preparation',
  weeks: 3,
  scheduleFrom: 'prep',
  notes: ['Getting ready for the harder work ahead and learning the new exercises and techniques.'],
  workouts: [
    w('str1', 'Strength 1', 'lift', [
      x('A1', 'DB Split Squat', '3-0-1-0', '2x8-10 r30; 3x8-10 r30; 3x6-8 r30'),
      x('A2', 'Cook Hip Lift', '2-0-2-2', '2x6-8 r30; 3x8-10 r30; 3x10-12 r30'),
      x('A3', 'Cable Pull Through', '2-0-1-0', '2x8-10 r30; 3x8-10 r30; 3x6-8 r30'),
      x('B1', 'Barbell Bench Press', '3-0-1-0', '2x8-10 r60; 3x8-10 r60; 3x6-8 r60'),
      x('B2', 'Semi-supinated Grip Chin-up', '2-0-1-0', '2x4-6 r60; 3x4-6 r60; 3x6-8 r60'),
      x('C1', '1/2 Cubans', '2-0-2-0', '2x6-8 r30'),
      x('C2', 'Bow and Arrow', '2-0-2-3', '2x10-12 r30'),
    ]),
    w('str2', 'Strength 2', 'lift', [
      x('A1', 'Sandbag Squat', '3-0-1-0', '2x8-10 r30; 3x8-10 r30; 3x6-8 r30'),
      x('A2', 'DB Single Leg Deadlift (SLDL)', '3-0-1-0', '2x8-10 r30; 3x8-10 r30; 3x6-8 r30'),
      x('B1', 'Alternating Iso Hold DB Bench', '3-0-1-0', '2x8-10 r30; 3x8-10 r30; 3x6-8 r30'),
      x('B2', 'Split Squat to Cable Row', '3-0-1-2', '2x8-10 r30; 3x8-10 r30; 3x6-8 r30'),
      x('C1', 'Stability Ball Hip Raise to Bridge', '2-0-1-2', '2x6-8 r30; 3x6-8 r30; 3x8-10 r30'),
      x('C2', 'W Raise', '1-0-1-3', '2x6-8 r30'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Plank', 'x-x-x-x', '3x25s; 3x30s; 3x35s'),
      x('A2', 'Oblique Bridge', '1-2-1-0', '3x8-10; 3x10-12; 3x12-14'),
      x('A3', 'Rowboat', '2-1-2-1', '3x8-10; 3x10-12; 3x12-14'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', '1 & 1/4 Wood Chop', 'x-1-2-0', '3x8-10; 3x9-11; 3x10-12'),
      x('A2', 'Stability Ball Pull-in', '1-1-1-1', '3x8-10; 3x8-10; 3x10-12'),
      x('A3', 'Plank Row', '1-3-2-0', '3x8-10; 3x8-10; 3x10-12'),
    ]),
    w('linear', 'Linear conditioning', 'cond', [
      d('A', 'Run at 80% sprint speed', '1x8-10 w20 rr40; 1x10-12 w20 rr40; 1x12-14 w20 rr40', { note: 'Rest is walking.' }),
    ], ['Do your linear warm-up first.', 'At least 3 conditioning days a week (up to 5), alternating linear and lateral. Short enough to do after a lift.']),
    w('lateral', 'Lateral conditioning', 'cond', [
      d('A', 'Skater Hops', '1x3-4 w30 rr90; 1x4-5 w30 rr90; 1x5-6 w30 rr90'),
    ], ['Do your lateral warm-up first.', 'At least 3 conditioning days a week (up to 5), alternating linear and lateral.']),
    w('saq1', 'SAQ 1 · linear and vertical', 'saq', [
      d('A', 'Box Jumps', '1x4 rr30', { after: 120 }),
      d('B', '6 Forward Frog Jumps', '1x4 rr90'),
    ]),
    w('saq2', 'SAQ 2 · lateral', 'saq', [
      d('A', 'Lateral Bound and Stick', '2x6 (3 each foot, 5 s hold)', { after: 120 }),
      d('B', 'Lateral Single Leg Box Jumps', '3x3 each foot, in and out'),
    ]),
  ],
  presets: presets({
    7: days('core1 + linear', 'core2 + str1', 'saq2 + lateral', 'str2', 'saq1 + linear', 'core1 + lateral', '=Active rest'),
    6: days('core1 + linear', 'core2 + str1', 'saq2 + lateral', 'str2', 'saq1 + linear', 'core1 + lateral'),
    5: [
      days('core2 + str1', 'saq1 + linear', 'str2', 'core1 + lateral', 'saq1 + linear'),
      days('core2 + str1', 'saq2 + lateral', 'str2', 'core1 + linear', 'saq2 + lateral'),
    ],
    4: [
      days('core2 + str1', 'saq1 + linear', 'str2', 'core1 + lateral'),
      days('core2 + str1', 'saq2 + lateral', 'str2', 'core1 + linear'),
    ],
    3: days('core1 + str1', 'core2 + str2', 'saq1 (or SAQ 2, your choice) + linear (or lateral, your choice)'),
    2: days('core1 + str1', 'core2 + str2'),
  }),
};
