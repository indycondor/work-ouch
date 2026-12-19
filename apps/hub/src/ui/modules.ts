import type { WorkoutCompletion } from '@work-ouch/core';

type Source = WorkoutCompletion['module'];

/** Display name and color token for every completion source. Colors live in styles.css. */
export const MODULES: Record<Source, { label: string; color: string }> = {
  breathing: { label: 'Breathing', color: 'var(--m-breathing)' },
  hiit: { label: 'HIIT', color: 'var(--m-hiit)' },
  uap: { label: 'UAP', color: 'var(--m-uap)' },
  strength: { label: 'Strength', color: 'var(--m-strength)' },
  'orange-theory': { label: 'Orange Theory', color: 'var(--m-otf)' },
};

export const MODULE_ORDER: Source[] = ['breathing', 'hiit', 'uap', 'strength', 'orange-theory'];
