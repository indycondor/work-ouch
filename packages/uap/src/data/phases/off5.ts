// Off-season 5, 4 weeks. Source: "Off-season - Phase 5 - ALL" (2017 edition).
// No schedule page in the 2017 edition: borrows Off-season 4's (BRD §4, Paul OK'd 2026-12-20).
import { phaseKit } from '../../domain/build';
import type { Phase } from '../../domain/types';
import { off4 } from './off4';

const { x, d, w } = phaseKit('off5', 4);

export const off5: Phase = {
  id: 'off5',
  index: 5,
  name: 'Off-season 5',
  weeks: 4,
  scheduleFrom: 'off4',
  workouts: [
    w('lower1', 'Lower 1', 'lift', [
      x('A1', 'Barbell Paused RFESS', '3-2-1-0', '4x8-10 r90; 4x7-9 r90; 3x6-8 r90; 4x8-10 r90'),
      x('A2', 'Split Squat Jump for Height', 'x-x-x-x', '4x4 r90; 4x4 r90; 3x4 r90; 4x4 r90'),
      x('B1', 'Barbell Single Leg SLDL', '3-0-1-0', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('B2', 'Backward DB Lunge', '3-0-1-2', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('C1', 'Stability Ball Hip Extensions/Lying Curl', '2-0-2-3', '3x4-6 r90; 3x4-6 r90; 2x4-6 r90; 3x4-6 r90'),
      x('C2', 'Romanian Rhythm Squat', 'x-x-x-x', '3x50 r90; 3x50 r90; 2x50 r90; 3x50 r90'),
    ]),
    w('lower2', 'Lower 2', 'lift', [
      x('A1', 'Russian Step-ups', '1-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('A2', 'Squat to Press', 'x-x-x-x', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B1', 'DB King Squat', '3-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B2', '45 Degree Walking DB Lunge', '1-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
    ]),
    w('upper1', 'Upper 1', 'lift', [
      x('A1', 'Paused Incline DB Bench Press', '3-2-1-0', '3x10-12 r10; 3x10-12 r10; 2x10-12 r10; 3x10-12 r10'),
      x('A2', 'Speed / Clap Push-ups', 'x-x-x-x', '3xAMRAP r60; 3xAMRAP r60; 2xAMRAP r60; 3xAMRAP r60'),
      x('B1', 'Low Incline to Flat Omni Semi-sup DB Press', '3-0-1-0', '3x8-10 r90; 3x8-10 r90; 2x8-10 r90; 3x8-10 r90', { note: '8-10 on the low incline, then straight into 8-10 flat.' }),
      x('B2', 'Omni Seated Low Cable Row', '2-0-1-0', '3x8-10 r90; 3x8-10 r90; 2x8-10 r90; 3x8-10 r90'),
    ]),
    w('upper2', 'Upper 2', 'lift', [
      x('A1', 'Low Incline Prone Paused DB Row', '3-0-1-2', '3x10-12 r90; 3x10-12 r90; 2x10-12 r90; 3x10-12 r90'),
      x('A2', 'Low Squat to Scissor Jumps', undefined, '3x10-12 r90; 3x10-12 r90; 2x10-12 r90; 3x10-12 r90'),
      x('B1', 'Single Leg Bench Hops', undefined, '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B2', 'Rotational Push-up', '2-0-1-0', '3x8-10 r60; 3x8-10 r60; 2x8-10 r60; 3x8-10 r60'),
      x('B3', 'Plate Drop', 'x-x-x-x', '3x12s r60; 3x12s r60; 2x12s r60; 3x12s r60'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Prone Same-Side Quadruped Stability', '2-2-2-2', '3x6-8; 3x7-9; 3x8-10; 3x9-11'),
      x('A2', 'Oblique Bridge', '1-2-1-0', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
      x('A3', 'Rowboat', '2-1-2-1', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Pallof Press and Hold', undefined, '3x10s; 3x12s; 3x15s; 3x18s'),
      x('A2', 'Low Cable Chop', '3-0-x-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
      x('A3', 'Barbell to Body Weight Crunch', '1-0-1-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
  
    ]),
    w('cond1', 'Conditioning 1', 'cond', [
      d('A', 'Run 110 yd at 80% sprint speed', '1x4-6 rr40; 1x5-7 rr40; 1x5-7 rr40; 1x5-7 rr40', { after: 60, note: 'Full field plus end zones. Rest is walking.' }),
      d('B', '160 Shuttle', '1x3 rr90', { after: 120, note: 'Across a field and back, twice.' }),
      d('C', 'Run 110 yd at 80% sprint speed', '1x4-6 rr40; 1x4-6 rr40; 1x5-7 rr40; 1x6-8 rr40', { note: 'Rest is walking.' }),
    ]),
    w('cond2', 'Conditioning 2', 'cond', [
      d('A', 'Zigzag Sprints', '1x2 rr90; 1x2 rr90; 1x3 rr90; 1x3 rr90', { after: 90 }),
      d('B', 'Forward, Back, Spin Sprints', '1x1 rr90; 1x2 rr90; 1x2 rr90; 1x2 rr90', { after: 90 }),
      d('C', 'Figure Eight Sprints', '1x2 rr90; 1x2 rr90; 1x2 rr90; 1x3 rr90'),
    ]),
    w('saq', 'SAQ · lateral', 'saq', [
      d('A', 'Single Leg Lateral Line Hops', '2x10 yd each foot r60', { after: 120 }),
      d('B', 'Low Run to Sprint', '3x3 s low, then 10 yd r90', { after: 120 }),
      d('C', 'Jab Step Agility to Cut', '2x10 yd jab step, cut 10 yd, each direction r90', { after: 120 }),
      d('D', 'Waltz Agility to Cut', '2x10 yd waltz, cut 10 yd, each direction r90'),
    ]),
  ],
  presets: off4.presets,
};
