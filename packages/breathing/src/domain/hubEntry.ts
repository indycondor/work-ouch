// Which hub calendar entry a weekly-plan day becomes. Pure, so it is tested.
import type { CompletionInput } from '@work-ouch/core';
import type { CompletionSource, PlannedDayType, WorkoutTemplate } from './types';

export interface CompleteDayInput {
  weekday: number;
  plannedType: PlannedDayType;
  source: CompletionSource;
  template?: WorkoutTemplate;
  date?: string;
}

/** Which hub calendar entry a plan day becomes. */
export function hubEntryForDay(input: CompleteDayInput): Pick<CompletionInput, 'module' | 'title'> {
  if (input.source === 'orange-theory') return { module: 'orange-theory', title: 'Orange Theory' };
  const name = input.template?.title;
  switch (input.plannedType) {
    case 'strength': return { module: 'strength', title: name ?? 'Strength' };
    case 'hiit': return { module: 'hiit', title: name ?? 'HIIT' };
    case 'cardio': return { module: 'cardio', title: name ?? 'Cardio' };
    default: return { module: 'breathing', title: name ?? 'Workout' };
  }
}

