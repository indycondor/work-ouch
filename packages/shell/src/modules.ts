import type { WorkoutCompletion } from '@work-ouch/core';

type Source = WorkoutCompletion['module'];

/**
 * Display name and colors for every completion source.
 * `color`: dots and accents (CSS variable, light/dark aware, defined in base.css).
 * `strong`: solid backgrounds behind white text (passes 4.5:1 in both themes).
 * `ink`: text and links in the module's color, where `color` is too light to read (HIIT's gold).
 */
export const MODULES: Record<Source, { label: string; color: string; strong: string; ink?: string }> = {
  breathing: { label: 'Breathing', color: 'var(--m-breathing)', strong: '#0F766E' },
  hiit: { label: 'HIIT', color: 'var(--m-hiit)', strong: '#A16207', ink: 'var(--m-hiit-ink)' },
  uap: { label: 'UAP', color: 'var(--m-uap)', strong: '#1D4ED8' },
  strength: { label: 'Strength', color: 'var(--m-strength)', strong: '#6D28D9' },
  pt: { label: 'PT', color: 'var(--m-pt)', strong: '#4D7C0F' },
  challenges: { label: 'Challenges', color: 'var(--m-challenges)', strong: '#BE185D' },
  'orange-theory': { label: 'Orange Theory', color: 'var(--m-otf)', strong: '#C2410C' },
  cardio: { label: 'Cardio', color: 'var(--m-cardio)', strong: '#0369A1' },
};

export const MODULE_ORDER: Source[] = ['breathing', 'hiit', 'uap', 'strength', 'pt', 'challenges', 'orange-theory', 'cardio'];
