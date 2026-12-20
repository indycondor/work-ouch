// Off-season 4, 4 weeks. Source: "Off-season - Phase 4 - ALL" and "Offseason, Phase 4 Scheduling" (2017 edition).
import { days, phaseKit, presets } from '../../domain/build';
import type { Phase } from '../../domain/types';

const { x, d, w } = phaseKit('off4', 4);

export const off4: Phase = {
  id: 'off4',
  index: 4,
  name: 'Off-season 4',
  weeks: 4,
  scheduleFrom: 'off4',
  notes: ['The explosive lifts on leg days and the SAQ workouts matter most this phase. Plan around them and come in fully recovered.'],
  workouts: [
    w('lower1', 'Lower 1', 'lift', [
      x('A1', 'Rotational Scoop Toss', 'x-x-x-x', '2x4 each r120; 2x4 each r120; 1x4 each r120; 2x4 each r120'),
      x('B1', 'Snatch Progression', 'x-x-x-x', '5x1 r150; 5x1 r150; 3x1 r150; 5x1 r150'),
      x('B2', 'Box Jumps', 'x-x-x-x', '2x4 r150; 2x4 r150; 1x4 r150; 2x4 r150'),
      x('C1', 'Backward DB Lunge', '3-0-1-2', '3x8-10 r90; 3x7-9 r90; 2x7-9 r90; 3x8-10 r90'),
      x('C2', 'Barbell Romanian Deadlift', '2-0-1-0', '3x7-9 r90; 3x6-8 r90; 2x5-7 r90; 3x7-9 r90'),
    ]),
    w('lower2', 'Lower 2', 'lift', [
      x('A1', 'Frog Jumps', 'x-x-x-x', '2x5 r120; 2x5 r120; 1x5 r120; 2x5 r120'),
      x('A2', 'High Pull from the Floor', 'x-x-x-x', '3x4-6 r150; 3x4-6 r150; 2x4-6 r150; 3x4-6 r150'),
      x('B1', 'Squat Jumps', 'x-x-x-x', '3x10-12 r150; 3x10-12 r150; 2x10-12 r150; 3x10-12 r150'),
      x('C1', 'Heel Elevated Hip Lift', '3-0-1-0', '3x8-10; 3x7-9; 2x6-8; 3x5-7'),
    ]),
    w('upper1', 'Upper 1', 'lift', [
      x('A1', 'Push Press', '1-0-x-0', '3x6-8 r90; 3x5-7 r90; 2x4-6 r90; 3x6-8 r90'),
      x('A2', 'Semi-supinated Grip Chin-up', '2-0-1-0', '3x6-8 r120; 3x5-7 r120; 2x4-6 r120; 3x6-8 r120'),
      x('B1', 'Split Squat to Cable Row', '3-0-1-2', '3x8-10 r60; 3x7-9 r60; 2x6-8 r60; 3x8-10 r60'),
      x('B2', 'DB California Press', '2-1-1-0', '3x8-10 r60; 3x7-9 r60; 2x6-8 r60; 3x8-10 r60'),
    ]),
    w('upper2', 'Upper 2', 'lift', [
      x('A1', 'Speed / Clap Push-ups', 'x-x-x-x', '3x6 r120; 3x6 r120; 2x6 r120; 3x6 r120'),
      x('B1', "1-Arm Semi-sup' Grip Incline DB Bench", '3-0-1-0', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('B2', 'Prone Flat Elbow Out DB Row', '3-0-1-0', '3x8-10 r90; 3x7-9 r90; 2x6-8 r90; 3x8-10 r90'),
      x('C1', 'Stability Ball Incline DB Fly', '3-0-1-0', '3x8-10 r60; 3x7-9 r60; 2x6-8 r60; 3x8-10 r60'),
      x('C2', 'Bow and Arrow', '2-0-2-3', '2x8-10 r60; 2x8-10 r60; 1x8-10 r60; 2x8-10 r60'),
      x('C3', 'Cuban to Press', '2-0-1-0', '2x8-10 r60; 2x8-10 r60; 1x8-10 r60; 2x8-10 r60'),
    ]),
    w('core1', 'Core 1', 'core', [
      x('A1', 'Overhead Medicine Ball Carry', undefined, '3x40m'),
      x('A2', 'One Arm Carry', undefined, '3x40m'),
      x('A3', 'Prone Quadruped Bent Leg Lift', '2-2-2-2', '3x7-9; 3x8-10; 3x9-11; 3x10-12'),
    ]),
    w('core2', 'Core 2', 'core', [
      x('A1', 'Stir the Pot', undefined, '3x8 each way; 3x10 each way; 3x12 each way; 3x12 each way'),
      x('A2', 'Alt Leg Stability Ball Pull In', '2-1-1-1', '3x3-5; 3x4-6; 3x4-6; 3x5-7'),
      x('A3', 'Stability Ball DB Paused Russian Twist', '2-0-2-0', '3x8-10; 3x8-10; 3x10-12; 3x10-12'),
  
    ]),
    w('cond1', 'Conditioning 1 · multidirectional', 'cond', [
      d('A', '160 Shuttle', '1x2 rr90; 1x3 rr90; 1x3 rr90; 1x4 rr90', { after: 120, note: '40 yd there and back, twice.' }),
      d('B', '5-10-5, Five Frog Jumps and Repeat', '1x2 rr90; 1x2 rr90; 1x3 rr90; 1x3 rr90'),
    ]),
    w('cond2', 'Conditioning 2 · linear recovery', 'cond', [
      d('A', 'Run at 80% sprint speed', '1x10-12 w20 rr40; 1x11-13 w20 rr40; 1x12-14 w20 rr40; 1x13-15 w20 rr40', { note: 'Rest is walking.' }),
    ]),
    w('saq1', 'SAQ 1 · lateral', 'saq', [
      d('A', 'Countermovement Lateral Hops', '3x3 each direction r90', { after: 120 }),
      d('B', 'Lateral Bound and Return', '2x4 (2 starting on each foot) r120', { after: 180 }),
      d('C', '5-10-5 Lateral Drill', '4x1 (2 starts each direction) r120'),
    ]),
    w('saq2', 'SAQ 2 · linear and vertical', 'saq', [
      d('A', 'Galloping', '3x20 yd each leg r120', { after: 180 }),
      d('B', '3 Step Approach Jumps', '4x1 each leg r120', { after: 120 }),
      d('C', '5-10-5 Linear Drill', '4x1 r120', { after: 180 }),
      d('D', 'Accelerate / Decelerate', '3x20 yd r90'),
    ]),
  ],
  presets: presets({
    7: days('lower1 + cond1', 'upper1 + core1', 'saq1 + cond2', 'upper2', 'lower2 + core2', 'saq2', '=Active rest'),
    6: days('lower1 + cond1', 'upper1 + core1', 'saq1 + cond2', 'upper2', 'lower2 + core2', 'saq2'),
    5: days('lower1', 'upper1 + core1', 'saq1 + cond1 (if time)', 'lower2 + core2', 'saq2'),
    4: days('lower1', 'upper1 + core1', 'saq2 + cond1 (if time)', 'lower2 + core2'),
    3: days('lower1 (skip the Cs) + core1', 'saq2 + cond1 (if time)', 'lower2 + core2'),
    2: days('saq1 + lower1 (skip the Cs) + core1', 'saq2 (a third of it) + lower2 + core2'),
  }),
};
