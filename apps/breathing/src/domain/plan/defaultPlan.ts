// Default weekly plan (FR-5). IMST is daily on top of every day; this maps the
// *workout* focus per weekday. Mon..Sun (0..6). One rest day, OTF-substitutable
// days are just normal workout days that can be tapped as "went to OTF".

import type { WeeklyPlan } from '@/domain/types';
import {
  CARDIO_ZONE2,
  HIIT_FLOOR,
  STRENGTH_LOWER,
  STRENGTH_UPPER,
} from './templates';

export const DEFAULT_PLAN: WeeklyPlan = {
  id: 'default',
  name: 'Default Week',
  days: [
    { weekday: 0, label: 'Mon', type: 'strength', template: STRENGTH_UPPER },
    { weekday: 1, label: 'Tue', type: 'cardio', template: CARDIO_ZONE2 },
    { weekday: 2, label: 'Wed', type: 'strength', template: STRENGTH_LOWER },
    { weekday: 3, label: 'Thu', type: 'hiit', template: HIIT_FLOOR },
    { weekday: 4, label: 'Fri', type: 'cardio', template: CARDIO_ZONE2 },
    { weekday: 5, label: 'Sat', type: 'strength', template: STRENGTH_UPPER },
    { weekday: 6, label: 'Sun', type: 'rest' },
  ],
};
