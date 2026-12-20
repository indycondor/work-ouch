// In-season 2, 4 weeks. Source: "In-season - Phase 2 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows In-season 1's (BRD §4, Paul OK'd 2026-12-20).
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { in1 } from './in1';

const { x, d, w } = phaseKit('in2', 4);

export const in2: Phase = {
  id: 'in2',
  index: 11,
  name: 'In-season 2',
  weeks: 4,
  scheduleFrom: 'in1',
  aliases: { coreA: 'core1', coreB: 'core2' },
  workouts: [
    w('lower', 'Lower', 'lift', [
      x('A1', 'Front Foot Elevated Paused Split Squat', '3-2-2-0', '3x8-10 r10; 3x7-9 r10; 3x6-8 r10; 3x5-7 r10'),
      x('A2', 'Split Squat Jump for Height', 'x-x-x-x', '3x6 per leg r90'),
      x('B1', 'Weighted Hip Thrusts', '2-0-2-2', '3x8-10 r30; 3x7-9 r30; 3x6-8 r60; 3x5-7 r60'),
      x('B2', 'Goblet Squat', '3-0-1-0', '3x8-10 r30; 3x7-9 r30; 3x6-8 r60; 3x5-7 r60'),
      x('C1', 'Russian Step-ups', '1-0-1-0', '3x8-10 r30; 3x8-10 r30; 3x6-8 r30; 3x6-8 r30'),
      x('C2', 'Standing Hip Flexion', '1-1-1-3', '3x6-8 r30; 3x6-8 r30; 3x8-10 r30; 3x8-10 r30'),
    ]),
    w('upper', 'Upper', 'lift', [
      x('A1', 'Paused Incline DB Bench Press', '3-2-1-0', '3x8-10 r10; 3x7-9 r10; 3x6-8 r10; 2x5-7 r10'),
      x('A2', 'Speed / Clap Push-ups', 'x-x-x-x', '3x15-25 r90; 3x15-25 r90; 3x15-25 r90; 2x15-25 r90'),
      x('B1', 'Wide Grip Chin-up', '2-0-2-2', '3x8-10 r30; 3x7-9 r30; 3x6-8 r60; 3x5-7 r60'),
      x('B2', 'Pullover', '3-0-2-0', '3x8-10 r60; 3x7-9 r60; 3x6-8 r60; 3x6-8 r60'),
      x('C1', 'Bow and Arrow', '2-0-2-3', '3x7-9 r30; 3x8-10 r30; 3x9-11 r30; 3x10-12 r30'),
      x('C2', 'Band Internal Rotations', '2-0-1-0', '3x7-9 r30; 3x8-10 r30; 3x9-11 r30; 3x10-12 r30'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Inchworm', '2-2-2-2', '3x4-6; 3x5-7; 3x6-8; 3x7-9'),
      x('A2', 'Reverse Crunch', '1-0-1-2', '3x6-8; 3x8-10; 3x10-12; 3x12-14'),
      x('A3', 'Side Plank with Hip Abduction', '2-0-1-0', '3x6-8; 3x8-10; 3x10-12; 3x12-14'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Kneeling Reverse Half Chop', '2-0-1-0', '3x8-10; 3x9-11; 3x10-12; 3x11-13'),
      x('A2', 'Kneeling Overhead Pallof Press', '10-1-2-1', '3x20s; 3x25s; 3x30s; 3x35s'),
      x('A3', 'Crunch and Reach', '2-0-1-2', '3x9-11; 3x10-12; 3x11-13; 3x12-14'),
  
    ]),
    w('cond1', 'Conditioning 1 · multidirectional', 'cond', [
      d('A', 'Extended Pro Lateral', '1x3 × (5, 10, 15, 20, 10 yd) rr90; 1x4 × (5, 10, 15, 20, 10 yd) rr90; 1x4 × (5, 10, 15, 20, 10 yd) rr90; 1x4 × (5, 10, 15, 20, 10 yd) rr90', { after: 120 }),
      d('B', 'Zigzag Sprints', '1x3 rr90; 1x3 rr90; 1x4 rr90; 1x5 rr90'),
    ]),
    w('cond2', 'Conditioning 2 · disc', 'cond', [
      d('A', 'Shuttle with Throwing', '1x4 (2 backhand, 2 forehand) rr90; 1x4 (2 backhand, 2 forehand) rr90; 1x4 (2 backhand, 2 forehand) rr90; 1x6 (3 backhand, 3 forehand) rr90', { after: 120, note: '10, 20 and 30 yards.' }),
      d('B', 'Marking', '1x2 × 20 s w20 rr60; 1x3 × 20 s w20 rr60; 1x4 × 20 s w20 rr60; 1x3 × 20 s w20 rr60'),
    ]),
    w('saq1', 'SAQ 1 · linear speed and jumping', 'saq', [
      d('A', '2 Low Squat Jumps to Scissor and Sprint', '6x15 yd r60; 6x15 yd r60; 6x20 yd r60; 6x20 yd r60', { after: 120 }),
      d('B', '6 Tuck Jumps', '2x1 r90'),
    ]),
    w('saq2', 'SAQ 2 · agility and footwork', 'saq', [
      d('A', 'Jab Step to Sprint', '1x4 × 15 yd (2 each direction) rr90; 1x4 × 15 yd (2 each direction) rr90; 1x4 × 20 yd (2 each direction) rr90; 1x4 × 20 yd (2 each direction) rr90', { after: 120 }),
      d('B', 'Waltz and Cut', '1x4 × 15 yd (2 each direction) rr90; 1x4 × 15 yd (2 each direction) rr90; 1x4 × 20 yd (2 each direction) rr90; 1x4 × 20 yd (2 each direction) rr90'),
    ]),
  ],
  presets: in1.presets,
};
