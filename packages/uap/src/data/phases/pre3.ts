// Pre-season 3, 4 weeks. Source: "Pre-season - Phase 3 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows In-season 1's (BRD §4, Paul OK'd 2026-12-20).
// Its Conditioning 1 slot gets Tabata and Conditioning 2 gets Conditioning with disc;
// Linear recovery isn't in the borrowed plan but can be opened from the phase.
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { in1 } from './in1';

const { x, d, w } = phaseKit('pre3', 4);

export const pre3: Phase = {
  id: 'pre3',
  index: 9,
  name: 'Pre-season 3',
  weeks: 4,
  scheduleFrom: 'in1',
  aliases: { coreA: 'core1', coreB: 'core2', cond1: 'tabata', cond2: 'disc' },
  workouts: [
    w('lower', 'Lower', 'lift', [
      x('A1', 'High Pull from the Floor', 'x-x-x-x', '3x5,5,5 r180; 3x5,5,3 r180; 2x5,3 r180; 3x5,3,3 r180'),
      x('B1', '1 & 1/4 RFESS', '3-0-1-1', '3x7-9 r120; 3x6-8 r120; 2x5-7 r120; 3x7-9 r120'),
      x('B2', 'Weighted Hip Thrusts', '2-0-2-2', '3x7-9 r120; 3x6-8 r120; 2x5-7 r120; 3x7-9 r120'),
      x('C1', 'Accentuated Barbell RDL', '3-0-1-0', '3x8-10 r75; 3x7-9 r75; 2x6-8 r75; 3x8-10 r75'),
      x('C2', 'Supine Band Hip Flexion', '2-0-1-2', '3x8-10 r75; 3x8-10 r75; 2x8-10 r75; 3x8-10 r75'),
    ]),
    w('upper', 'Upper', 'lift', [
      x('A1', 'Squat Jumps', 'x-x-x-x', '3x10-12 r150; 3x10-12 r150; 2x10-12 r150; 3x10-12 r150'),
      x('B1', "1-Arm Semi-sup' Grip Incline DB Bench", '3-0-1-0', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('B2', 'Prone Inertia Flat Elbow Out Row', '2-1-1-1', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('C1', 'Stability Ball Incline DB Fly', '3-0-1-0', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x5-7 r90'),
      x('C2', 'Single Arm Standing Cable Row', '2-0-1-2', '3x8-10 r90; 3x7-9 r90; 2x7-9 r90; 3x8-10 r90'),
      x('C3', 'RRR Press', '1-1-1-1', '3x6-8 r90; 3x6-8 r90; 2x8-10 r90; 3x8-10 r90'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Prone Same-Side Quadruped Stability', '2-2-2-2', '3x8; 3x8; 3x10; 3x10'),
      x('A2', 'Side Plank with Hip Abduction', '2-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
      x('A3', 'Reverse Crunch', '1-0-1-2', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'One Arm Carry', undefined, '3x20m each arm'),
      x('A2', 'Side Medicine Ball Toss', '2-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
      x('A3', 'Barbell to Body Weight Crunch', '1-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
  
    ]),
    w('tabata', 'Tabata conditioning', 'cond', [
      d('A', 'Sprint', '1x4 w20 rr10; 1x5 w20 rr10; 1x6 w20 rr10; 1x8 w20 rr10', { after: 240 }),
      d('B', 'Sprint', '1x4 w20 rr10; 1x3 w20 rr10; 1x2 w20 rr10; -'),
    ], ['Do your linear warm-up first.', 'Straight-line sprints are best; shuttle runs work too.']),
    w('disc', 'Conditioning with disc', 'cond', [
      d('A1', 'Kill Drill', '1x2; 1x3; 1x3; 1x3'),
      d('A2', 'Marking and Pivoting', '1x2; 1x2; 1x3; 1x3'),
      d('A3', 'Jump and Sprint Ladder', '1x2; 1x2; 1x2; 1x3', { note: '10 low squat jumps, sprint 10, sprint 15, 5 clap jumps, sprint 20.' }),
    ], ['With a disc and a partner; take turns. Rest 30 s plus the time your partner is going.', 'Do your multidirectional warm-up first.']),
    w('recovery', 'Linear conditioning and recovery', 'cond', [
      d('A', 'Run at 70% sprint speed', '1x25-30 w30 rr30; 1x30-35 w30 rr30; 1x35-40 w30 rr30; 1x40-45 w30 rr30', { note: 'About the pace of a fast mile.' }),
    ], ['Do your linear warm-up first.', 'An easy day: do as many reps as feel comfortable.']),
    w('saq1', 'SAQ 1 · jumping and acceleration', 'saq', [
      d('A', '2 Low Squat Jumps to Scissor Jump and Sprint 10 yd', '2x4 (each leg landing forward twice) rr45 r90', { after: 120 }),
      d('B', 'Power Skips for Distance', '3x3 each leg r60', { after: 120 }),
      d('C', '3 Step Approach Jumps', '3x4 (2 each leg) rr30 r90'),
    ], ['Same every week: progress by being more explosive, higher, farther and faster.']),
    w('saq2', 'SAQ 2 · footwork and discwork', 'saq', [
      d('A', 'Jog 10 yd, Jab Step, Sprint 10 yd', '2x4 (2 to the left, 2 to the right) rr30 r90', { after: 120 }),
      d('B', 'Jog 10 yd, Waltz Step, Sprint 10 yd', '2x4 (2 to the left, 2 to the right) rr30 r90', { after: 120 }),
      d('C', '3 Cone Throw and Go', '3x3 each throw, each direction (12 throws) r120', { note: 'Cones about 10 yd apart. Pause between reps to do each one with focus.' }),
    ], ['Same every week: progress by being more explosive, higher, farther and faster.']),
  ],
  presets: in1.presets,
};
