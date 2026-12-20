// Off-season 3, 4 weeks. Source: "Off-season - Phase 3 - ALL" (2017 edition).
import { days, phaseKit, presets } from '../../domain/build';
import type { Phase } from '../../domain/types';

const { x, d, w } = phaseKit('off3', 4);

export const off3: Phase = {
  id: 'off3',
  index: 3,
  name: 'Off-season 3',
  weeks: 4,
  scheduleFrom: 'off3',
  notes: ['Building maximum strength: let nothing get in the way of the heavy lifts.'],
  workouts: [
    w('lower1', 'Lower 1', 'lift', [
      x('A1', 'Lateral Bound and Stick', undefined, '2x6 r90'),
      x('A2', 'Tuck Jump', undefined, '2x5 r90'),
      x('B', 'Squat', '2-0-1-0', '5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 3x5,3,3 r180'),
      x('C1', 'DB Single Leg Deadlift (SLDL)', '3-0-1-0', '3x8-10 r60; 3x6-8 r60; 3x8-10 r60; 2x6-8 r60'),
      x('C2', 'Supine Band Hip Flexion', '2-0-1-2', '3x8-10 r60; 3x7-9 r60; 3x6-8 r60; 2x8-10 r60'),
      x('D', 'Low Squat Jumps', undefined, '3x12s r60; 3x12s r60; 3x15s r60; 2x15s r60'),
    ]),
    w('lower2', 'Lower 2', 'lift', [
      x('A1', 'Forward Frog Jumps', undefined, '2x5 r60'),
      x('A2', 'Power Skips for Distance', undefined, '2x6 r60'),
      x('B', 'Deadlift', '1-0-1-0', '5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 3x5,3,3 r180'),
      x('C1', 'Walking Lunges', '3-0-1-0', '3x8-10 r60; 3x8-10 r60; 3x8-10 r60; 2x8-10 r60'),
      x('C2', 'Stability Ball Hip Ext. with Lying Leg Curl', '2-0-1-0', '3x8-10 r60; 3x7-9 r60; 2x7-9 r60; 3x8-10 r60'),
    ]),
    w('upper1', 'Upper 1', 'lift', [
      x('A1', 'Semi-supinated Grip Chin-up', '2-0-1-0', '5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 3x5,3,3 r180'),
      x('B1', 'Single Arm DB Bench Press', '3-0-1-2', '3x5-7 r60; 3x5-7 r60; 3x4-6 r60; 2x4-6 r60'),
      x('B2', 'Single Arm Standing Cable Row', '2-0-1-2', '3x6-8 r60; 3x6-8 r60; 3x5-7 r60; 2x5-7 r60'),
      x('C1', 'Cuban to Press', '2-0-1-0', '3x8-10 r60; 3x8-10 r60; 3x8-10 r60; 2x8-10 r60'),
    ]),
    w('upper2', 'Upper 2', 'lift', [
      x('A1', 'Barbell Bench Press', '3-0-1-0', '5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 5x5,3,5,3,5 r180; 3x5,3,3 r180'),
      x('B1', 'Paused DB Row', '3-0-1-2', '3x8-10 r60; 3x8-10 r60; 3x6-8 r60; 2x6-8 r60'),
      x('B2', 'Pullover', '3-0-2-0', '3x8-10 r60; 3x8-10 r60; 3x6-8 r60; 2x6-8 r60'),
      x('C1', 'W Raise', '1-0-1-3', '2x6-8 r60; 2x6-8 r60; 2x8-10 r60; 2x8-10 r60'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Pre-stretch Crunch', '1-0-1-3', '3x6-8; 3x7-9; 3x8-10; 3x9-11'),
      x('A2', 'Single Leg Bosu Hip Extension', '2-0-2-0', '3x5-7; 3x6-8; 3x7-9; 3x8-10'),
      x('A3', 'Up and Down Bosu Plank', '3-0-1-0', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Deadbug Leg-only', '2-0-2-1', '3x5-7; 3x6-8; 3x7-9; 3x8-10'),
      x('A2', 'Plank Walk', '2-0-1-0', '3x40m'),
      x('A3', 'Side Plank with Hip Abduction', '2-0-1-0', '3x5-7; 3x6-8; 3x7-9; 3x8-10'),
  
    ]),
    w('cond1', 'Conditioning · multidirectional', 'cond', [
      d('A1', 'Backward Skip', '3x40 yd; 3x40 yd; 4x40 yd; 4x40 yd', { note: 'Walk or jog back to the start.' }),
      d('A2', 'Low Intensity Shuffles', '3x40 yd; 3x40 yd; 4x40 yd; 4x40 yd', { note: 'Walk or jog back to the start.' }),
      d('A3', 'Backward Run', '3x40 yd; 3x40 yd; 4x40 yd; 4x40 yd', { note: 'Walk or jog back to the start.' }),
      d('A4', 'Diagonal Marking Approach', '3x40 yd r180; 3x40 yd r180; 4x40 yd r180; 4x40 yd r180', { note: 'Jog back to the start.' }),
    ], ['A1-A4 are a circuit: rest 3 minutes between rounds (3 rounds in weeks 1-2, 4 in weeks 3-4).']),
    w('cond2', 'Conditioning · linear recovery', 'cond', [
      d('A', 'Run at 70% sprint speed', '1x19-24 w30 rr30; 1x20-25 w30 rr30; 1x20-25 w30 rr30; 1x21-26 w30 rr30'),
    ]),
    w('saq', 'SAQ · lateral', 'saq', [
      d('A', 'Wide Fast Feet', '2x10 s each foot r60; 2x12 s each foot r60; 2x12 s each foot r60; 2x12 s each foot r60', { after: 120 }),
      d('B', 'Jab Step Agility', '3x10 yd r90; 3x10 yd r90; 3x15 yd r90; 3x15 yd r90', { after: 120 }),
      d('C', 'Agility Waltz', '3x10 yd r90; 3x10 yd r90; 3x15 yd r90; 3x15 yd r90'),
    ]),
  ],
  presets: presets({
    7: days('lower1', 'upper1', 'core1 + cond1 (optional)', 'lower2', 'upper2 + core2', 'saq + cond2', '=Active rest'),
    6: days('lower1', 'upper1', 'core1 + cond1 (optional)', 'lower2', 'upper2 + core2', 'saq + cond2'),
    5: days('lower1', 'upper1', 'core1 + cond1', 'lower2', 'upper2'),
    4: days('lower1', 'upper1', 'lower2', 'upper2'),
    3: days('lower1', 'upper1', 'lower2'),
    2: days('lower1 (As and Bs only) + lower2 (Bs only)', 'upper1 (A only) + upper2 (A only)'),
  }),
};
