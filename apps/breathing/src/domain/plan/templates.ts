// Workout templates built from Paul's home gym (BRD §5): treadmill, dumbbells,
// adjustable bench, lifting cage w/ barbell + pulley, open floor for HIIT.
//
// Template level only — planned exercises/sets/reps + check-off. No per-lift
// progressive-overload engine in v1 (BRD §6 out of scope).

import type { WorkoutTemplate } from '@/domain/types';

export const CARDIO_ZONE2: WorkoutTemplate = {
  id: 'cardio-zone2',
  title: 'Treadmill Zone 2',
  type: 'cardio',
  exercises: [
    {
      name: 'Zone 2 steady run/walk',
      reps: '30–40 min',
      equipment: 'Treadmill',
      notes: 'Conversational pace (~60–70% max HR). This is the VO2max driver.',
    },
  ],
};

export const HIIT_FLOOR: WorkoutTemplate = {
  id: 'hiit-floor',
  title: 'HIIT Floor Circuit',
  type: 'hiit',
  exercises: [
    { name: 'Skater hops', sets: 4, reps: '40s / 20s rest', equipment: 'Floor' },
    { name: 'Burpees', sets: 4, reps: '40s / 20s rest', equipment: 'Floor' },
    { name: 'Dumbbell thrusters', sets: 4, reps: '40s / 20s rest', equipment: 'Dumbbells' },
    { name: 'Mountain climbers', sets: 4, reps: '40s / 20s rest', equipment: 'Floor' },
  ],
};

export const STRENGTH_UPPER: WorkoutTemplate = {
  id: 'strength-upper',
  title: 'Upper Body Strength',
  type: 'strength',
  exercises: [
    { name: 'Barbell bench press', sets: 4, reps: '6–10', equipment: 'Cage + barbell + bench' },
    { name: 'Cable/pulley row', sets: 4, reps: '8–12', equipment: 'Pulley system' },
    { name: 'Dumbbell shoulder press', sets: 3, reps: '8–12', equipment: 'Dumbbells + bench' },
    { name: 'Lat pulldown', sets: 3, reps: '10–12', equipment: 'Pulley system' },
    { name: 'Dumbbell curls', sets: 3, reps: '10–12', equipment: 'Dumbbells' },
  ],
};

export const STRENGTH_LOWER: WorkoutTemplate = {
  id: 'strength-lower',
  title: 'Lower Body + Core Strength',
  type: 'strength',
  exercises: [
    { name: 'Barbell back squat', sets: 4, reps: '6–10', equipment: 'Cage + barbell' },
    { name: 'Romanian deadlift', sets: 3, reps: '8–10', equipment: 'Barbell' },
    { name: 'Bulgarian split squat', sets: 3, reps: '10 / leg', equipment: 'Dumbbells + bench' },
    { name: 'Back extensions', sets: 3, reps: '12–15', equipment: 'Bench' },
    { name: 'Weighted sit-ups', sets: 3, reps: '15–20', equipment: 'Bench + dumbbell' },
  ],
};

export const ALL_TEMPLATES: WorkoutTemplate[] = [
  CARDIO_ZONE2,
  HIIT_FLOOR,
  STRENGTH_UPPER,
  STRENGTH_LOWER,
];
