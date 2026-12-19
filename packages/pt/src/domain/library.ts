// PT exercise library. Content comes from Paul, never invented here (CLAUDE.md).
// Source for the Bees knees sets: "Bees knees — combined knee exercise set for
// review" (Paul's saved Facebook collection, reviewed 2026-12-15). Doses are
// copied as given; where the source gives none, the dose is left empty.

export interface Dose {
  sets?: number;
  reps?: number;
  /** Seconds of work: per set when `sets` is given, otherwise one continuous block. */
  timeSec?: number;
  perSide?: boolean;
  /** The source says "up to" this dose. */
  upTo?: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  dose: Dose;
  note?: string;
  /** Heading the exercise is listed under, inside a set. */
  group?: string;
}

export interface ExerciseSet {
  id: string;
  title: string;
  /** Short name used in the completion title, e.g. "Bees knees: Daily". */
  logTitle: string;
  guidance: string;
  /** Shown before starting, for sets that need a deliberate choice. */
  caution?: string;
  /** Everything is picked until Paul changes it; otherwise nothing is. */
  pickAllByDefault: boolean;
  exercises: Exercise[];
  /** Set exists but its exercises haven't been provided yet. */
  waitingFor?: string;
}

const Q = 'Quads through range';
const SL = 'Single-leg control';
const H = 'Hamstrings';
const HG = 'Hips and glutes';
const CA = 'Calves and ankles';

export const SETS: ExerciseSet[] = [
  {
    id: 'bees-daily',
    title: 'Bees knees: Daily',
    logTitle: 'Bees knees: Daily',
    guidance: 'Frequent, low load. 10–20 minutes, most days. Controlled, not to exhaustion.',
    pickAllByDefault: true,
    exercises: [
      { id: 'backward-walks', name: 'Backward walks', dose: { timeSec: 300 }, note: 'Treadmill or flat ground. The most repeated item in your saves.' },
      { id: 'spanish-squats', name: 'Spanish squats', dose: { sets: 3, reps: 10 }, note: 'Band behind the knees, upright torso: quad/VMO loading. A hand-resisted version also appears.' },
      { id: 'single-leg-tke', name: 'Single-leg TKEs (terminal knee extensions)', dose: {}, note: 'Banded, for VMO activation and knee tracking.' },
      { id: 'wall-sit', name: 'Wall sit', dose: { sets: 3, timeSec: 20 }, note: 'Or 3 × 12 calf raises from the wall sit. Wall sit extensions are the harder single-leg version.' },
      { id: 'tibialis-raises', name: 'Tibialis raises', dose: {}, note: 'Front-of-shin strength. A banded version also appears.' },
      { id: 'soleus-hold', name: 'Bent-knee calf / soleus hold', dose: { sets: 3, timeSec: 45, upTo: true }, note: 'Isometric. Soleus calf raises are the moving version.' },
      { id: 'saigon-squat', name: 'Saigon squat (deep squat hold)', dose: { timeSec: 60 }, note: 'Deep knee mobility.' },
      { id: 'big-toe-stretch', name: 'Big toe stretch', dose: { timeSec: 60 }, note: 'Foot mobility for knee mechanics.' },
    ],
  },
  {
    id: 'bees-strength',
    title: 'Bees knees: Strength',
    logTitle: 'Bees knees: Strength',
    guidance: '2–3 times a week. Pick 4–6, not all. Sources suggest 2–3 sets of 10–15, or 3 × 12. Controlled tempo over speed.',
    pickAllByDefault: false,
    exercises: [
      { group: Q, id: 'reverse-nordics', name: 'Reverse Nordics', dose: { sets: 3, reps: 5 }, note: 'Lengthened-position quad work. Dose from the no-equipment routine.' },
      { group: Q, id: 'assisted-sissy-squats', name: 'Assisted sissy squats / sissy squat ISO', dose: {}, note: 'Deep knee flexion quad work.' },
      { group: Q, id: 'banded-sissy-planks', name: 'Banded sissy planks', dose: {} },
      { group: Q, id: 'goblet-squats', name: 'Goblet squats', dose: { sets: 3, reps: 12 } },
      { group: Q, id: 'box-squats', name: 'Box squats', dose: { sets: 3, reps: 12 } },
      { group: Q, id: 'hack-squats', name: 'Hack squats', dose: {} },
      { group: Q, id: 'banded-squat-hold', name: 'Banded squat hold', dose: { sets: 3, timeSec: 15 } },
      { group: Q, id: 'short-step-lunges', name: 'Short-step lunges', dose: {} },
      { group: Q, id: 'reverse-lunges', name: 'Reverse lunges', dose: { sets: 3, reps: 8 } },
      { group: SL, id: 'poliquin-step-downs', name: 'Poliquin step downs', dose: {} },
      { group: SL, id: 'reverse-step-ups', name: 'Reverse step-ups / weighted step-ups', dose: {} },
      { group: SL, id: 'single-leg-bear-squats', name: 'Single-leg bear squats', dose: {} },
      { group: SL, id: 'single-leg-rdl', name: 'Single-leg RDL', dose: { sets: 3, reps: 12, perSide: true } },
      { group: H, id: 'romanian-deadlift', name: 'Romanian deadlift', dose: { sets: 3, reps: 12 } },
      { group: H, id: 'single-leg-hamstring-hold', name: 'Single-leg hamstring hold / heel dig ISO', dose: { sets: 3, timeSec: 15 } },
      { group: H, id: 'hamstring-kickouts', name: 'Hamstring kickouts', dose: { sets: 3, timeSec: 30 } },
      { group: H, id: 'nordic-curls', name: 'Nordic curls', dose: {}, note: 'From the general athletic reel.' },
      { group: HG, id: 'banded-lateral-walks', name: 'Banded lateral walks', dose: { sets: 3, timeSec: 30 } },
      { group: HG, id: 'banded-glute-bridge', name: 'Banded glute bridge', dose: { sets: 3, reps: 15 } },
      { group: HG, id: 'ninety-ninety-hold', name: '90/90 hold', dose: {}, note: 'Outer hip.' },
      { group: HG, id: 'adductor-hold', name: 'Adductor hold', dose: {}, note: 'Inner hip.' },
      { group: HG, id: 'hip-flexor-hold', name: '90-degree hip flexor hold', dose: { sets: 3, timeSec: 15, perSide: true }, note: 'A hip flexor isometric hold also appears.' },
      { group: CA, id: 'single-leg-calf-raises', name: 'Single-leg calf raises', dose: {} },
      { group: CA, id: 'split-stance-calf-raises', name: 'Split-stance calf raises', dose: { sets: 3, reps: 8 } },
      { group: CA, id: 'spring-ankle-holds', name: 'Spring ankle isometric holds', dose: { sets: 3, timeSec: 30 } },
    ],
  },
  {
    id: 'bees-advanced',
    title: 'Bees knees: Advanced',
    logTitle: 'Bees knees: Advanced',
    guidance: 'Higher load or higher skill. Nothing is picked until you choose it.',
    caution: 'Review before including. Bilateral impacts before single-leg ones, and the assisted versions before full-range work.',
    pickAllByDefault: false,
    exercises: [
      { id: 'sled-push-pull', name: 'Sled pushes and pulls', dose: {}, note: 'Knee-friendly loading, but needs a sled. One routine uses a 100 yd pull.' },
      { id: 'single-leg-plyos-step', name: 'Partial-load single-leg plyometrics on a step', dose: {}, note: 'Return-to-impact work. The source says bilateral impacts first.' },
      { id: 'single-leg-plate-hops', name: 'Single-leg plate hops', dose: {}, note: 'Return-to-impact work.' },
      { id: 'bulgarian-split-squat-jumps', name: 'Bulgarian split squat jumps', dose: {}, note: 'Power work, from the athletic reel.' },
      { id: 'broad-jumps', name: 'Broad jumps', dose: {}, note: 'Power work, from the athletic reel.' },
      { id: 'sissy-squats-full', name: 'Unassisted sissy squats', dose: {}, note: 'Progress the assisted version first.' },
      { id: 'reverse-nordics-full', name: 'Full Reverse Nordics', dose: {}, note: 'Progress partial range first.' },
    ],
  },
  {
    id: 'knees-over-toes',
    title: 'Knees over toes',
    logTitle: 'Knees over toes',
    guidance: 'From the ATG "Knee Ability" program.',
    pickAllByDefault: true,
    exercises: [],
    waitingFor: 'Waiting for the exercise list.',
  },
];

export function setById(id: string): ExerciseSet | undefined {
  return SETS.find((s) => s.id === id);
}

/** "3 × 12 each side", "5 min", "Up to 3 × 45 sec". Empty dose: the source gave none. */
export function formatDose(d: Dose): string {
  const time = (s: number) => (s >= 60 && s % 60 === 0 ? `${s / 60} min` : `${s} sec`);
  let out: string;
  if (d.sets && d.reps) out = `${d.sets} × ${d.reps}`;
  else if (d.sets && d.timeSec) out = `${d.sets} × ${time(d.timeSec)}`;
  else if (d.timeSec) out = time(d.timeSec);
  else return 'No dose in the source: your call';
  if (d.perSide) out += ' each side';
  return d.upTo ? `Up to ${out}` : out;
}

/** The picked exercises, in the set's own order. Unknown ids are ignored. */
export function picked(set: ExerciseSet, ids: readonly string[]): Exercise[] {
  const want = new Set(ids);
  return set.exercises.filter((e) => want.has(e.id));
}

export function defaultPick(set: ExerciseSet): string[] {
  return set.pickAllByDefault ? set.exercises.map((e) => e.id) : [];
}
