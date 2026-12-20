// Pre-season 2, 4 weeks. Source: "Pre-season - Phase 2 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows Off-season 1's (BRD §4, Paul OK'd 2026-12-20),
// with Power in Lower's and Full body's slots and the Strength circuit in Upper's.
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { off1 } from './off1';

const { x, d, w } = phaseKit('pre2', 4);

export const pre2: Phase = {
  id: 'pre2',
  index: 8,
  name: 'Pre-season 2',
  weeks: 4,
  scheduleFrom: 'off1',
  aliases: { lower: 'power', upper: 'strength', full: 'power' },
  workouts: [
    w('strength', 'Strength circuit', 'lift', [
      x('A2', 'Bodyweight Squat', 'x-x-x-x', '3xAMRAP 40s r20'),
      x('B1', 'Bench Dip', '1-0-1-0', '3xAMRAP 40s r20; 3xAMRAP 40s r20; 2xAMRAP 40s r20; 3xAMRAP 40s r20'),
      x('B2', '45 Degree Walking Bodyweight Lunge', '1-0-1-0', '3xAMRAP 40s r20; 3xAMRAP 40s r20; 2xAMRAP 40s r20; 3xAMRAP 40s r20'),
      x('C1', 'Speed / Clap Push-ups', 'x-x-x-x', '3xAMRAP 40s r20; 3xAMRAP 40s r20; 2xAMRAP 40s r20; 3xAMRAP 40s r20'),
      x('C2', 'Diagonal Plate Raise', '2-0-2-0', '3xAMRAP 40s r20; 3xAMRAP 40s r20; 2xAMRAP 40s r20; 3xAMRAP 40s r20'),
      x('D1', 'Plank Step-up', 'x-x-x-x', '3xAMRAP 40s r20; 3xAMRAP 40s r20; 2xAMRAP 40s r20; 3xAMRAP 40s r20'),
      x('D2', 'Scissor Jumps', undefined, '3xAMRAP 40s r20; 3xAMRAP 40s r20; 2xAMRAP 40s r20; 3xAMRAP 40s r20'),
    ], ['The first exercise (A1) is cut off in the 2017 PDF, so it is left out (open question).']),
    w('power', 'Power circuit', 'lift', [
      x('A1', 'Single Arm DB High Pull', 'x-x-x-x', '3xAMRAP 30s r30; 4xAMRAP 30s r30; 5xAMRAP 30s r30; 5xAMRAP 30s r30'),
      x('A2', 'DB High Pull to Press', 'x-x-x-x', '3xAMRAP 30s r30; 4xAMRAP 30s r30; 5xAMRAP 30s r30; 5xAMRAP 30s r30'),
      x('A3', 'Squat to Press', 'x-x-x-x', '3xAMRAP 30s r30; 4xAMRAP 30s r30; 5xAMRAP 30s r30; 5xAMRAP 30s r30'),
      x('B1', 'Backward DB Lunge', '3-0-1-2', '3x8-10 r60; -; 3x10-12 r60; -'),
      x('B2', 'Russian Step-ups', '1-0-1-0', '-; 3x8-10 r60; -; 3x10-12 r60'),
    ], ['B: backward lunges in weeks 1 and 3, step-ups in weeks 2 and 4.']),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Deadbug', '2-1-1-1', '3x4-6; 3x4-6; 3x6-8; 3x6-8'),
      x('A2', 'Flat Lateral Flexion', '2-0-1-1', '3x4-6; 3x5-7; 3x6-8; 3x7-9'),
      x('A3', 'V-ups', '2-1-1-1', '3x8-10; 3x9-11; 3x10-12; 3x12-14'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Pre-stretch Crunch', '1-0-1-3', '3x8-10; 3x9-11; 3x10-12; 3x10-12'),
      x('A2', 'One Arm One Leg Row', '2-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
      x('A3', 'Kneeling Reverse Half Chop', '2-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
  
    ]),
    w('saq1', 'SAQ 1 · multidirectional', 'saq', [
      d('A', 'Lateral Bound and Return', '2x6 (3 starting on each foot) r60', { after: 120 }),
      d('B', 'Heiden Hops', '3x6 r120', { after: 120 }),
      d('C', '5-10-5 Lateral Drill', '2x2 (one each direction) r120'),
    ], ['Do it before Conditioning 1.']),
    w('cond1', 'Conditioning 1 · multidirectional', 'cond', [
      d('A', '5-10-5, Five Frog Jumps and Repeat', '1x2 rr60; 1x3 rr60; 1x3 rr60; 1x3 rr60', { after: 60 }),
      d('B', 'Zigzag Sprints', '1x2 rr60; 1x2 rr60; 1x3 rr60; 1x3 rr60', { after: 60 }),
      d('C', 'Figure Eight Sprints', '1x2 rr60; 1x2 rr60; 1x2 rr60; 1x3 rr60'),
    ]),
    w('saq2', 'SAQ 2 · linear speed', 'saq', [
      d('A', 'Galloping', '3x25 yd each leg r120'),
      d('B', 'Power Skips for Distance', '3x25 yd r60'),
      d('C', 'Forward Frog Jumps', '2x5 r90'),
    ], ['Do it before Conditioning 2.']),
    w('cond2', 'Conditioning 2 · linear and disc', 'cond', [
      d('A', 'Shuttle with Throwing', '1x4 (2 backhand, 2 forehand) rr90; 1x4 (2 backhand, 2 forehand) rr90; 1x6 (2 backhand, 2 forehand) rr90; 1x6 (2 backhand, 2 forehand) rr90', { after: 120, note: '10, 20 and 30 yards.' }),
      d('B', 'Pull and Sprint 70 yd', '1x2 rr60; 1x4 rr60; 1x4 rr60; 1x6 rr60'),
    ]),
  ],
  presets: off1.presets,
};
