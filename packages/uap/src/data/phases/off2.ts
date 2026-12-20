// Off-season 2, 4 weeks. Source: "Off-season - Phase 2 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows Off-season 4's (BRD §4, Paul OK'd 2026-12-20).
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { off4 } from './off4';

const { x, d, w } = phaseKit('off2', 4);

export const off2: Phase = {
  id: 'off2',
  index: 2,
  name: 'Off-season 2',
  weeks: 4,
  scheduleFrom: 'off4',
  workouts: [
    w('lower1', 'Lower 1', 'lift', [
      x('A1', 'Squat Jumps', 'x-x-x-x', '3x10-12 r120; 3x10-12 r120; 2x10-12 r120; 3x10-12 r120'),
      x('A2', 'Snatch Grip Jumps', 'x-x-x-x', '3x6-8 r120; 3x6-8 r120; 2x6-8 r120; 3x6-8 r120'),
      x('B1', 'Russian Step-ups', '1-0-1-0', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('B2', 'DB Single Leg Deadlift (SLDL)', '3-0-1-0', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('C1', 'Walking Side Lunges', '1-1-1-0', '3x8-10 r30; 3x7-9 r30; 2x6-8 r30; 3x8-10 r30'),
      x('C2', 'Supine Band Hip Flexion', '2-0-1-2', '3x6-8 r30; 3x7-9 r30; 2x9-11 r30; 3x9-11 r30'),
    ]),
    w('lower2', 'Lower 2', 'lift', [
      x('A1', 'High Pull from Hang', 'x-x-x-x', '3x5-7 r10; 3x5-7 r10; 2x4-6 r10; 3x4-6 r10'),
      x('A2', 'Reactive Squat', 'x-x-x-x', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('B1', '1 & 1/4 RFESS', '3-0-1-1', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('B2', 'Weighted Hip Thrusts', '2-0-2-2', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x5-7 r90'),
    ]),
    w('upper1', 'Upper 1', 'lift', [
      x('A1', 'Push Press', '1-0-x-0', '3x6-8 r90; 3x5-7 r90; 2x4-6 r90; 3x8-10 r90'),
      x('A2', 'Supine Grip Chin-up', '2-0-1-2', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('B1', 'Cali Press', '2-2-1-0', '3x8-10 r60; 3x7-9 r60; 3x6-8 r60; 3x8-10 r60'),
      x('B2', 'RRR Press', '1-1-1-1', '3x7-9 r60; 3x8-10 r60; 3x9-11 r90; 3x10-12 r60'),
    ]),
    w('upper2', 'Upper 2', 'lift', [
      x('A1', 'Flat Barbell Bench', '4-0-1-0', '3x7-9 r10; 3x6-8 r10; 2x5-7 r10; 3x7-9 r10'),
      x('A2', 'Lying Medicine Ball Toss', 'x-x-x-x', '3x6 r90; 3x6 r90; 2x6 r90; 3x6 r90'),
      x('A3', 'Paused DB Row', '3-0-1-2', '3x8-10 r120; 3x7-9 r120; 2x6-8 r120; 3x8-10 r120'),
      x('B1', 'Stability Ball Incline DB Fly', '3-0-1-0', '3x8-10 r60; 3x7-9 r60; 2x6-8 r60; 3x5-7 r60'),
      x('B2', '1 & 1/4 Supine Grip Inverse Rows', '2-0-1-0', '3x8-10 r60; 3x7-9 r60; 2x7-9 r60; 3x8-10 r60'),
      x('C1', 'Plate Drop', 'x-x-x-x', '3x6-8 r60; 3x7-9 r60; 2x8-10 r60; 3x9-11 r60'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Paused Rotation Plank', '2 counts in each position', '3x6-8; 3x7-9; 3x8-10; 3x9-11'),
      x('A2', 'Diagonal Plate Raise', '2-0-2-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
      x('A3', 'Leg Lowering', '3-0-1-0', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Kneeling Overhead Pallof Press', '10-1-2-1', '3x10s; 3x12s; 3x15s; 3x18s'),
      x('A2', 'Kneeling Reverse Half Chop', '2-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
      x('A3', 'One Arm One Leg Row', '2-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
  
    ]),
    w('cond', 'Conditioning', 'cond', [
      d('A', 'Run at 70% sprint speed', '1x15-50 w30 rr30', { note: 'Rest is walking. Just fast enough to land mid- to forefoot with good mechanics.' }),
    ], ['1-2 days a week. Restorative, not hard: keep some fitness and help recovery from lifting and plyos.']),
    w('saq1', 'SAQ 1 · linear and vertical', 'saq', [
      d('A', 'Box Jumps', '2x4 r120', { after: 120 }),
      d('B', 'Low Squat to Scissor Jumps', '3x6 (3 each leg) r120', { after: 120 }),
      d('C', 'Single Leg Bench Pushoffs', '4x5 each leg (2 sets each leg) r120', { after: 180 }),
      d('D1', 'Lean / Fall / Run', '2x10 yd; 2x15 yd; 2x20 yd; 2x25 yd', { after: 60 }),
      d('D2', 'Three Point Start', '2x10 yd (one start each leg); 2x15 yd (one start each leg); 2x20 yd (one start each leg); 2x25 yd (one start each leg)', { after: 120 }),
    ], ['The main SAQ day: ideally 48 hours before and after a leg day.']),
    w('saq2', 'SAQ 2 · lateral', 'saq', [
      d('A', 'Countermovement Lateral Hops', '3x6 (3 each direction) r90', { after: 120 }),
      d('B', '5-10-5 Drill', '4x1 r90', { after: 120, note: 'Alternate the starting direction each set.' }),
      d('C', 'Shuffle to Sprint', '4x20 yd (2 each direction) r120; 4x20 yd (2 each direction) r120; 4x25 yd (2 each direction) r120; 4x25 yd (2 each direction) r120'),
    ]),
  ],
  presets: off4.presets,
};
