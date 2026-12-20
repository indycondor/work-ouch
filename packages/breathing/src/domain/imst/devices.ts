// Device selection guide (FR-10). Reference data to help Paul choose an IMST
// device before purchase. Not exhaustive; honest, non-clinical framing.

import type { DeviceScale } from '../types';

export interface DeviceGuideEntry {
  id: string;
  name: string;
  scale: DeviceScale;
  /** For 'dial' devices: number of physical dial steps (1..dialSteps). */
  dialSteps?: number;
  /** How you set/measure resistance. */
  resistanceMechanism: string;
  approxPriceUsd: string;
  pros: string[];
  cons: string[];
  /** Good fit for the IMST "Colorado" high-resistance protocol? */
  imstFit: 'strong' | 'workable' | 'weak';
  /** Resists breathing out too, so it also does EMST. */
  resists: 'inhale' | 'both';
  note?: string;
}

// NOTE: figures are indicative and should be verified at purchase time.
export const DEVICE_GUIDE: DeviceGuideEntry[] = [
  {
    id: 'powerbreathe-kh2',
    name: 'POWERbreathe K-series (K3/K5)',
    scale: 'pressure',
    resistanceMechanism: 'Electronic; reads load and estimates PImax in cmH₂O.',
    approxPriceUsd: '$300–450',
    pros: [
      'Reads pressure directly — cleanest fit for %-of-PImax dosing.',
      'Can estimate PImax without separate manometer.',
    ],
    cons: ['Most expensive option.', 'Needs charging.'],
    imstFit: 'strong',
    resists: 'inhale',
    note: 'Best match for the biweekly-retest + 75%-of-PImax math.',
  },
  {
    id: 'powerbreathe-classic',
    name: 'POWERbreathe Classic (numbered dial)',
    scale: 'dial',
    dialSteps: 10,
    resistanceMechanism: 'Spring-loaded numbered dial (arbitrary steps).',
    approxPriceUsd: '$40–70',
    pros: ['Cheap and durable.', 'High enough resistance for IMST.'],
    cons: [
      'Dial numbers are not pressure units — needs calibration in-app.',
      'No PImax readout; retest is manual.',
    ],
    imstFit: 'workable',
    resists: 'inhale',
    note: 'Use the app dial-calibration to map steps to % of max.',
  },
  {
    id: 'the-breather',
    name: 'THE BREATHER',
    scale: 'dial',
    dialSteps: 6,
    resistanceMechanism: 'Separate inhale/exhale numbered dials.',
    approxPriceUsd: '$45–55',
    pros: ['Inexpensive, widely available.', 'Trains both inhale and exhale.'],
    cons: [
      'Lower peak resistance — may cap the high-resistance protocol.',
      'Dial is arbitrary; needs calibration.',
    ],
    imstFit: 'weak',
    resists: 'both',
    note: 'May not reach true high-resistance loads for the Colorado protocol.',
  },
  {
    id: 'airofit',
    name: 'Airofit / app-connected trainers',
    scale: 'pressure',
    resistanceMechanism: 'Electronic with companion app; reports pressure.',
    approxPriceUsd: '$150–350',
    pros: ['Pressure-aware.', 'Guided sessions in their own app.'],
    cons: ['Overlaps with this app.', 'Ecosystem lock-in.'],
    imstFit: 'workable',
    resists: 'both',
  },
];
