// Off-season 6, 4 weeks. Source: "Off-season - Phase 6 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows Off-season 4's (BRD §4, Paul OK'd 2026-12-20).
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { off4 } from './off4';

const { x, d, w } = phaseKit('off6', 4);

// Cells that change by week inside one drill.
const pro = ['5, 10, 15, 20', '5, 10, 15, 20, 10', '5, 10, 15, 20, 20', '5, 10, 15, 20, 30'];
const run = (a: number, b: number) => `sprint 5 yd and back, 5 clap push-ups, 10 and back, 5 frog jumps, ${a} and back, ${b} and back`;
const chase = [run(15, 5), run(20, 5), run(20, 10), run(20, 15)];

export const off6: Phase = {
  id: 'off6',
  index: 6,
  name: 'Off-season 6',
  weeks: 4,
  scheduleFrom: 'off4',
  workouts: [
    w('lower1', 'Lower 1', 'lift', [
      x('A', 'Power Snatch from Floor', '4-0-1-0', '4x3,3,2,1 r150; 4x3,3,2,1 r150; 3x3,2,1 r150; 4x3,3,2,1 r150'),
      x('B1', 'Paused Heel Elevated Back Squat', '3-3-x-0', '4x12,10,10,8 r10; 4x11,9,9,7 r10; 3x10,8,6 r10; 4x12,10,10,8 r10'),
      x('B2', 'Triple Jump', 'x-x-x-x', '4x2 r120; 4x2 r120; 3x2 r120; 4x2 r120'),
      x('C1', 'Lateral DB Lunge', 'x-x-x-x', '4x8-10 r75; 4x7-9 r75; 3x6-8 r75; 4x5-7 r75'),
      x('C2', 'Standing Hip Flexion', '1-1-1-3', '4x8-10 r60; 4x7-9 r60; 3x7-9 r60; 4x8-10 r60'),
    ]),
    w('lower2', 'Lower 2', 'lift', [
      x('A1', 'Backward Medicine Ball Toss', 'x-x-x-x', '2x6 r90'),
      x('A2', '1 Leg Medicine Ball Toss', 'x-x-x-x', '2x3 each leg r90; 2x3 each leg r90; 2x3 each leg r90; 2x3 each leg r90'),
      x('B1', 'Deadlift', '1-0-1-0', '3x4-6 r10; 3x3-5 r10; 2x2-4 r10; 3x4-6 r10'),
      x('B2', 'Box Jumps', 'x-x-x-x', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x5-7 r90'),
      x('C1', 'Heel Elevated Hip Lift', '3-0-1-0', '3x8-10 r75; 3x7-9 r75; 2x7-9 r75; 3x8-10 r75'),
      x('C2', 'Standing Calf Raises', 'x-x-x-x', '3x15-20 r75; 3x15-20 r75; 2x15-20 r75; 3x15-20 r75'),
    ]),
    w('upper1', 'Upper 1', 'lift', [
      x('A1', '1/2 Typewriter Chin-up', '3-0-1-1', '3x7-9 r75; 3x6-8 r75; 2x5-7 r75; 3x7-9 r75'),
      x('A2', 'Pullover', '3-0-2-0', '3x8-10 r90; 3x7-9 r90; 2x7-9 r90; 3x8-10 r90'),
      x('B1', 'Prone Incline Row/Iso DB Row', '3-0-1-0', '3x8-10 r75; 3x7-9 r75; 2x6-8 r75; 3x8-10 r75'),
      x('B2', 'Flat DB Bench with Iso Hold', '3-0-1-0', '3x8-10 r75; 3x7-9 r75; 2x6-8 r75; 3x5-7 r75'),
    ]),
    w('upper2', 'Upper 2', 'lift', [
      x('A1', "Paused High-Incline Semi-Sup'd DB Press", '2-2-1-0', '3x7-9 r90; 3x6-8 r90; 2x5-7 r90; 3x7-9 r90'),
      x('A2', '1 & 1/4 Inverse Row', '2-0-1-0', '3x7-9 r90; 3x6-8 r90; 2x5-7 r90; 3x7-9 r90'),
      x('B1', 'Single Arm DB Bench Press', '3-0-1-2', '3x8-10 r75; 3x7-9 r75; 2x6-8 r75; 3x8-10 r75'),
      x('B2', 'Single Arm Standing Cable Row', '2-0-1-2', '3x8-10 r75; 3x7-9 r75; 2x6-8 r75; 3x5-7 r75'),
      x('C1', 'Dip', '3-0-x-0', '3x6-8 r60; 3x5-7 r60; 2x4-6 r60; 3x6-8 r60'),
      x('C2', 'Incline Y to T Raise', '1-1-1-1', '3x6-8 r60; 3x7-9 r60; 2x8-10 r60; 3x9-11 r60'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Crunch and Reach', '2-0-1-2', '3x8-10'),
      x('A2', 'One Arm Carry', undefined, '3x25 yds; 3x30 yds; 3x35 yds; 3x40 yds'),
      x('A3', 'Diagonal Plate Raise', '2-0-2-0', '3x8-10'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Reverse Crunch', '1-0-1-2', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
      x('A2', 'Side Plank with Leg Raise', '2-0-1-1', '3x6-8; 3x7-9; 3x8-10; 3x9-11'),
      x('A3', 'Inchworm', '2-2-2-2', '3x6-8; 3x7-9; 3x8-10; 3x9-11'),
  
    ]),
    w('cond1', 'Conditioning 1', 'cond', [
      d('A', '150 Shuttle', '1x3 rr90; 1x4 rr90; 1x5 rr90; 1x6 rr90', { after: 180 }),
      d('B', 'Low Squat Jumps', '1x3 × 20 s w20 rr90; 1x3 × 25 s w25 rr90; 1x4 × 25 s w25 rr90; 1x4 × 30 s w30 rr90'),
    ]),
    w('cond2', 'Conditioning 2 · multidirectional', 'cond', [
      d('A', 'Sprint Circuit', chase.map((c) => `1x4 × (${c}) rr120`).join('; '), { after: 360 }),
      d('B', 'Extended Pro Lateral', pro.map((c) => `1x4 × (${c} yd) rr120`).join('; ')),
    ]),
    w('saq1', 'SAQ 1', 'saq', [
      d('A', '3 Point Start to Uphill Sprint', '2x4 × 15 yd, alternate forward foot r90; 2x4 × 15 yd, alternate forward foot r90; 2x4 × 20 yd, alternate forward foot r90; 2x4 × 25 yd, alternate forward foot r90', { after: 120 }),
      d('B', '3 Step Approach Jumps', '2x4, alternate jumping foot r120', { after: 180 }),
      d('C', 'Shuffle to Sprint', '1x4 × 15 yd (2 each direction); 1x4 × 15 yd (2 each direction); 1x4 × 20 yd (2 each direction); 1x4 × 25 yd (2 each direction)', { after: 120 }),
      d('D', 'Jog to Jab Step and Cut', '1x4 × 10 yd (2 each direction); 1x4 × 15 yd (2 each direction); 1x4 × 15 yd (2 each direction); 1x4 × 15 yd (2 each direction)', { after: 120 }),
      d('E', 'Jog to Waltz Step and Cut', '1x4 × 10 yd (2 each direction); 1x4 × 15 yd (2 each direction); 1x4 × 15 yd (2 each direction); 1x4 × 15 yd (2 each direction)'),
    ]),
    w('saq2', 'SAQ 2', 'saq', [
      d('A1', 'Backward Medicine Ball Toss', '2x6 r120'),
      d('A2', '1 Leg Medicine Ball Toss', '2x6 (3 each leg) r120'),
    ], ['Designed to be done right before Lower 2.']),
  ],
  presets: off4.presets,
};
