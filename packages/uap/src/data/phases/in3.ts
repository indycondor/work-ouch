// In-season 3, 4 weeks. Source: "In-season - Phase 3 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows In-season 1's (BRD §4, Paul OK'd 2026-12-20).
// Its conditioning page is titled "Conditioning In Season 2" in the PDF; it is In-season 3's.
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { in1 } from './in1';

const { x, d, w } = phaseKit('in3', 4);

export const in3: Phase = {
  id: 'in3',
  index: 12,
  name: 'In-season 3',
  weeks: 4,
  scheduleFrom: 'in1',
  aliases: { coreA: 'core1', coreB: 'core2' },
  workouts: [
    w('lower', 'Lower', 'lift', [
      x('A1', 'Paused Heel Elevated Back Squat', '3-3-x-0', '3x7-9 r10; 3x6-8 r10; 2x5-7 r10; 3x4-6 r10'),
      x('A2', 'Penta Jump', 'x-x-x-x', '3x1 r90; 3x1 r90; 2x1 r120; 3x1 r120'),
      x('B1', 'Backward Lunge to SLDL', '1-1-1-0', '3x8-10 r60; 3x7-9 r60; 3x6-8 r60; 2x8-10 r60'),
      x('B2', 'Cable Pull Through', '2-0-1-0', '3x6-8 r60; 3x7-9 r60; 3x6-8 r60; 2x5-7 r60'),
      x('C1', 'Heel Elevated Hip Lift', '3-0-1-0', '3x6-8 r30; 3x7-9 r30; 3x8-10 r30; 2x9-11 r30'),
      x('C2', 'Squat to Press', 'x-x-x-x', '3x16 r30; 3x18 r30; 3x20 r30; 2x22 r30'),
    ]),
    w('upper', 'Upper', 'lift', [
      x('A1', 'Flat DB Bench with Iso Hold', '3-0-1-0', '3x8-10 r10; 3x7-9 r10; 2x6-8 r10; 3x8-10 r10'),
      x('A2', 'Lying Medicine Ball Toss', 'x-x-x-x', '3x4 r60; 3x5 r60; 2x6 r60; 3x5 r60'),
      x('A3', '1 & 1/4 Inverse Row', '2-0-1-0', '3x8-10 r60; 3x7-9 r60; 2x6-8 r60; 3x8-10 r60'),
      x('B1', 'Curl to Press', '4-0-1-0', '3x8-10 r30; 3x7-9 r30; 2x6-8 r30; 3x8-10 r30'),
      x('B2', 'Paused DB Row', '3-0-1-2', '3x8-10 r30; 3x7-9 r30; 2x6-8 r30; 3x8-10 r30'),
      x('C1', 'RRR Press', '1-1-1-1', '2x7-9 r30; 2x8-10 r30; 2x9-11 r30; 2x10-12 r30'),
      x('C2', 'Plate Drop', 'x-x-x-x', '2x20s r30; 2x22s r30; 2x25s r30; 2x27s r30'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Plank Walk', '2-0-1-0', '3x40m'),
      x('A2', 'Stability Ball Pike', '1-2-1-2', '3x6-8; 3x7-9; 3x8-10; 3x9-11'),
      x('A3', 'Side Plank with Hip Abduction', '2-0-1-0', '3x6-8; 3x8-10; 3x10-12; 3x12-14'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Leg Lowering', '3-0-1-0', '3x4-6; 3x6-8; 3x8-10; 3x10-12'),
      x('A2', 'Paused Rotation Plank', '2 counts in each position', '3x10-12; 3x10-12; 3x12-14; 3x12-14'),
      x('A3', 'Diagonal Plate Raise', '2-0-2-0', '3x6-8; 3x8-10; 3x10-12; 3x12-14'),
  
    ]),
    w('cond1', 'Conditioning 1 · multidirectional', 'cond', [
      d('A', '5-10-5, Five Frog Jumps and Repeat', '1x3 rr90; 1x4 rr90; 1x3 rr60; 1x4 rr60', { after: 120 }),
      d('B', 'Sprint, Backward Skip, Backward Run, Diagonal Shuffle', '1x3 rr60; 1x3 rr60; 1x4 rr60; 1x4 rr60', { note: '20 yd of each.' }),
    ]),
    w('cond2', 'Conditioning 2 · disc', 'cond', [
      d('A1', '160 Yard Shuttle', '1x3; 1x3; 1x4; 1x4', { after: 60 }),
      d('A2', 'Kill Drill', '1x3 × 10 passes (2 each person); 1x3 × 14 passes (2 each person); 1x4 × 10 passes (2 each person); 1x4 × 14 passes (2 each person)', { after: 120 }),
    ]),
    w('saq1', 'SAQ 1 · linear speed and jumping', 'saq', [
      d('A', '3 Step Approach Jumps', '6x1 each leg r60', { after: 120 }),
      d('B', 'Low Run to Sprint', '5x15 yd r90; 5x15 yd r90; 5x20 yd r90; 5x20 yd r90'),
    ]),
    w('saq2', 'SAQ 2 · agility and footwork', 'saq', [
      d('A', 'Shuffle to Sprint', '1x6 × shuffle 8 yd, sprint 15 yd rr90; 1x6 × shuffle 8 yd, sprint 15 yd rr90; 1x6 × shuffle 10 yd, sprint 20 yd rr90; 1x6 × shuffle 10 yd, sprint 20 yd rr90', { after: 120, note: 'Alternate directions each rep.' }),
      d('B', 'Single Leg Line Hops', '1x4 × 5 yd rr90; 1x4 × 5 yd rr90; 1x6 × 8 yd rr90; 1x6 × 8 yd rr90', { note: 'Alternate legs each rep.' }),
    ]),
  ],
  presets: in1.presets,
};
