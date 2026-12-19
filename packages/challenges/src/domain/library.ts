// Challenge definitions. Content comes from Paul (here: the PFT event card he photographed);
// station names and amounts are copied as given. Don't invent challenges.

export interface Station {
  name: string;
  /** Amount as given on the card. */
  dose: string;
  /** How to do it: our own short, general form cues (the card has none). */
  how: string[];
}

/**
 * How attempts are ranked. 'time': lowest total time wins (stations done for time).
 * 'count': highest result wins (reps or distance in a set time), entered at the end.
 */
export type Scoring = { kind: 'time' } | { kind: 'count'; unit: string };

export interface Challenge {
  id: string;
  scoring: Scoring;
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
    scoring: { kind: 'time' },
    title: 'PFT',
    subtitle: 'Performance Fitness Test',
    source: 'Orangetheory PFT event card',
    guidance: '6 stations, done in order for one total time. Tap when you finish each station to log your split.',
    stations: [
      {
        name: 'Tread', dose: '0.65 mile at 2% incline',
        how: [
          'Set the incline to 2% before you start.',
          'Run (or walk) 0.65 mile at the fastest pace you can hold.',
          'Tap done when the treadmill reads 0.65 mi.',
        ],
      },
      {
        name: 'Burpee broad jump', dose: '50, bodyweight, over a floor mat',
        how: [
          'Burpee: hands down, jump the feet back, chest to the floor, jump the feet back in.',
          'Stand and jump forward over the mat with both feet, landing softly with bent knees.',
          'Turn around and go back the other way. Each burpee + jump is 1 rep.',
        ],
      },
      {
        name: 'Alternating forward lunge', dose: '100 total, bodyweight',
        how: [
          'Step forward and lower until both knees are bent about 90°, back knee just off the floor.',
          'Front knee tracks over the toes; torso stays tall.',
          'Push back to standing and switch legs. Every lunge counts: 50 each side.',
        ],
      },
      {
        name: 'Row', dose: '1000 meters',
        how: [
          'Feet strapped in, set the monitor to show meters.',
          'Drive with the legs first, then lean back slightly and pull the handle to the lower ribs.',
          'Return in reverse: arms, body, then knees. Stop at 1000 m.',
        ],
      },
      {
        name: 'Hand-release push-up', dose: '30, bodyweight',
        how: [
          'Plank with hands under the shoulders, body in a straight line.',
          'Lower until your chest touches the floor, then lift your hands off it for a moment.',
          'Hands back down and push all the way up. Drop to the knees if you need to.',
        ],
      },
      {
        name: 'Dumbbell neutral-grip thruster', dose: '100',
        how: [
          'A dumbbell in each hand at the shoulders, palms facing each other.',
          'Squat down, hips just below the knees, chest up.',
          'Drive up and press the dumbbells overhead in one motion; lower them to the shoulders for the next rep.',
        ],
      },
    ],
  },
];

export function challengeById(id: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id);
}
