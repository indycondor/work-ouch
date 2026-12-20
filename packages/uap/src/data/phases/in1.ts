// In-season 1, 4 weeks. Source: the "In-season - Phase 1" PDFs (Lower, Upper, Core, Conditioning, SAQ, Scheduling), 2017 edition.
import { days, phaseKit, presets } from '../../domain/build';
import type { Phase } from '../../domain/types';

const { x, d, w } = phaseKit('in1', 4);

export const in1: Phase = {
  id: 'in1',
  index: 10,
  name: 'In-season 1',
  weeks: 4,
  scheduleFrom: 'in1',
  notes: ['The schedule assumes practices or tournaments at the weekend.'],
  workouts: [
    w('lower', 'Lower', 'lift', [
      x('A1', 'Front Squat', '4-0-1-0', '3x6-8 r10; 3x5-7 r10; 2x4-6 r10; 3x5-7 r10'),
      x('A2', 'Tuck Jump', undefined, '3x5 r120; 3x5 r120; 2x5 r120; 3x5 r120'),
      x('B1', 'Barbell RDL', '3-0-1-0', '3x6-8 r90; 3x5-7 r90; 2x4-6 r90; 3x5-7 r90'),
      x('B2', 'Walking Lunges', '3-0-1-0', '3x6-8 r120; 3x6-8 r120; 2x6-8 r120; 3x6-8 r120'),
      x('C1', 'Stability Ball Hip Ext. with Lying Leg Curl', '2-0-1-0', '3x8-10 r90; 3x8-10 r90; 2x8-10 r90; 3x8-10 r90'),
      x('C2', 'Romanian Rhythm Squat', 'x-x-x-x', '3x50 r90; 3x50 r90; 2x50 r90; 3x50 r90'),
  
    ]),
    w('upper', 'Upper', 'lift', [
      x('A1', 'Push Press', '1-0-x-0', '3x8-10 r150; 3x7-9 r150; 2x6-8 r150; 3x7-9 r150'),
      x('B1', 'Flat Barbell Bench', '4-0-1-0', '3x6-8 r120; 3x5-7 r120; 2x4-6 r120; 3x5-7 r120'),
      x('B2', '1 & 1/4 Semi-supinated Grip Chin-up', '3-0-1-1', '3x6-8 r120; 3x5-7 r120; 2x4-6 r120; 3x5-7 r120'),
      x('C1', 'Cali Press', '2-2-1-0', '3x6-8 r75; 3x7-9 r75; 2x8-10 r75; 3x7-9 r75'),
      x('C2', 'Side Plank Row', '3-0-1-2', '3x6-8 r75; 3x7-9 r75; 2x8-10 r75; 3x7-9 r75'),
  
    ]),
    w('coreA', 'Core A', 'core', [
      x('A1', 'Plank', 'x-x-x-x', '3x25s; 3x30s; 3x35s; 3x40s'),
      x('A2', 'Oblique Bridge', '1-2-1-0', '3x10-12; 3x12-14; 3x14-16; 3x16-18'),
      x('A3', 'Rowboat', '2-1-2-1', '3x15; 3x20; 3x25; 3x30'),
    ]),
    w('coreB', 'Core B', 'core', [
      x('B1', 'Stir the Pot', undefined, '3x6; 3x8; 3x10; 3x12'),
      x('B2', 'Stability Ball Pike', '1-2-1-2', '3x8-10; 3x10-12; 3x12-14; 3x14-16'),
      x('B3', 'Stability Ball DB Paused Russian Twist', '2-0-2-0', '3x8; 3x10; 3x12; 3x14'),
    ]),
    w('cond1', 'Conditioning 1', 'cond', [
      d('A', 'Run at 80% sprint speed', '1x10-16 w20 rr40; 1xlast week + 2 w20 rr40; 1xlast week + 2 w20 rr40; 1xlast week + 2 w20 rr40', { note: 'Rest is walking.' }),
    ]),
    w('cond2', 'Conditioning 2', 'cond', [
      d('A', '160 Shuttle', '1x2 rr90', { after: 120 }),
      d('B', '160 Shuttle', '1x2 rr90', { after: 120 }),
      d('C', '160 Shuttle', '1x1 rr90; 1x2 rr90; 1x2 rr90; 1x2 rr90'),
    ], ['Rest 90 s (not 2 min) after the first block in weeks 3 and 4.']),
    w('saq1', 'SAQ 1 · linear speed and jumping', 'saq', [
      d('A', 'Mountain Climber', '3x15s r60; 3x15s r60; 3x15 s, then sprint 10 yd r90; 3x20 s, then sprint 10 yd r90', { after: 120 }),
      d('B', '6 Forward Frog Jumps', '2x1 r120'),
    ]),
    w('saq2', 'SAQ 2 · agility and footwork', 'saq', [
      d('A', 'Wide Fast Feet', '1x4 × 15 s (2 each foot) w15 rr30; 1x4 × 15 s (2 each foot) w15 rr30; 1x4 × 15 s (2 each foot) w15 rr30; 1x4 × 20 s (2 each foot) w20 rr30', { after: 120 }),
      d('B', 'Zigzag Grid', '1x3: both feet 15 s, right foot 10 s, left foot 10 s (side) rr120; 1x3: both feet 15 s, right foot 10 s, left foot 10 s (side) rr120; 1x3: both feet 20 s, right foot 12 s, left foot 12 s (side) rr120; 1x3: both feet 15 s, right foot 10 s, left foot 10 s (forward) rr120'),
    ]),
  ],
  presets: presets({
    7: days('saq1 + cond1 + coreA', '=Active rest', 'upper + coreB', 'lower + cond2', 'saq2', '=Tournament or practice', '=Tournament or practice'),
    6: days('saq1 + cond1 + coreA', 'upper + coreB', 'lower + cond2', 'saq2', '=Tournament or practice', '=Tournament or practice'),
    5: days('cond1 + coreA', 'saq1', 'upper + coreB', 'lower + cond2', 'saq2'),
    4: days('cond1 + coreA', 'upper + coreB', 'saq1', 'lower'),
    3: days('cond1 + coreA', 'upper + coreB', 'lower'),
    2: days('cond1 + coreA', 'lower'),
  }),
};
