// Challenge definitions. Content comes from Paul (here: the PFT event card he photographed);
// station names and amounts are copied as given. Don't invent challenges.

export interface Station {
  name: string;
  /** Amount as given on the card. */
  dose: string;
}

export interface Challenge {
  id: string;
  title: string;
  subtitle: string;
  source: string;
  /** Short how-it-works line shown before you start. */
  guidance: string;
  stations: Station[];
}

export const CHALLENGES: Challenge[] = [
  {
    id: 'pft',
    title: 'PFT',
    subtitle: 'Performance Fitness Test',
    source: 'Orangetheory PFT event card',
    guidance: '6 stations, done in order for one total time. Tap when you finish each station to log your split.',
    stations: [
      { name: 'Tread', dose: '0.65 mile at 2% incline' },
      { name: 'Burpee broad jump', dose: '50, bodyweight, over a floor mat' },
      { name: 'Alternating forward lunge', dose: '100 total, bodyweight' },
      { name: 'Row', dose: '1000 meters' },
      { name: 'Hand-release push-up', dose: '30, bodyweight' },
      { name: 'Dumbbell neutral-grip thruster', dose: '100' },
    ],
  },
];

export function challengeById(id: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id);
}
