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
  /** Per-side reps done as separate steps (first side, then second), not one step. */
  alternateSides?: boolean;
  /** Rest the source allows between steps, in seconds ("up to"). */
  restSec?: number;
}

export interface Picture {
  /** Key of one of our own drawings (src/pictures/{real,cartoon}/<key>.png; the switch is src/pictures/style.ts). */
  key: string;
  caption: string;
}

export interface Exercise {
  id: string;
  name: string;
  dose: Dose;
  note?: string;
  /** Short how-to cues, in our own words. */
  how?: string[];
  /** Our own cartoon drawings of the positions. */
  pictures?: Picture[];
  /** Heading the exercise is listed under, inside a set. */
  group?: string;
}

export interface ExerciseSet {
  id: string;
  title: string;
  /** Short name used in the completion title, e.g. "Bees knees: Daily". */
  logTitle: string;
  guidance: string;
  /** Where the exercises come from. */
  source?: string;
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
    // Source: "Knee Ability Zero: The Picture-Book" (Ben Patrick, ATG), Paul's copy, read 2026-12-19.
    // Doses are from its recap page; the cues are short paraphrases. The pictures are our own
    // drawings (drawings/make.mjs), not the book's photos: this repo and the site are public.
    id: 'knees-over-toes',
    title: 'Knees over toes',
    logTitle: 'Knees over toes',
    guidance: '3 times a week, every other day, in this order. No equipment: a wall, a towel and a low chair.',
    source: 'Knee Ability Zero (Ben Patrick, ATG)',
    caution: 'Never work through pain. A burn in the muscle is fine; pain in the joint means back off.',
    pickAllByDefault: true,
    exercises: [
      {
        id: 'kot-tibialis-raise', name: 'Tibialis raise', dose: { reps: 25 },
        how: ['Butt against a wall, feet out in front, legs straight.', 'Pull your toes up, hold 2 sec. Lower, pause 2 sec at the bottom.', 'Feet closer to the wall is easier; farther out is harder.'],
        note: 'Higher-heeled shoes make it harder.',
        pictures: [
          { key: 'kot-tib-1', caption: 'Butt on the wall, legs straight' },
          { key: 'kot-tib-2', caption: 'Pull the toes up, hold 2 sec' },
          { key: 'kot-tib-easier', caption: 'Easier: feet closer to the wall' },
          { key: 'kot-tib-harder', caption: 'Harder: feet farther out' },
        ],
      },
      {
        id: 'kot-fhl-calf-raise', name: 'FHL calf raise', dose: { reps: 25 },
        how: ['Hands on the wall, walk back until your heels just lift.', 'Rise up with your weight on the big toes. Knees and hips stay straight.', 'Too easy: one leg at a time, other leg wrapped behind.'],
        note: 'One leg too hard for 25 in a row? Alternate legs in chunks until each side reaches 25.',
        pictures: [
          { key: 'kot-fhl-1', caption: 'Lean in until the heels just lift' },
          { key: 'kot-fhl-2', caption: 'Up onto the big toes' },
          { key: 'kot-fhl-easier', caption: 'Easier: stand closer to the wall' },
          { key: 'kot-fhl-harder', caption: 'Harder: one leg, the other wrapped behind' },
        ],
      },
      {
        id: 'kot-tibialis-raise-2', name: 'Tibialis raise (again)', dose: { reps: 25 },
        how: ['Straight back to it, same as the first round.'],
        pictures: [
          { key: 'kot-tib-1', caption: 'Butt on the wall, legs straight' },
          { key: 'kot-tib-2', caption: 'Pull the toes up, hold 2 sec' },
        ],
      },
      {
        id: 'kot-kot-calf-raise', name: 'KOT calf raise', dose: { reps: 25 },
        how: ['Stand about an arm\u2019s length from the wall, hands on it.', 'Bend your knees forward over your toes, only as far as is pain-free.', 'Hold that bend and move only your ankles: up and down.'],
        note: 'When 25 with full ankle bend is easy, go one leg at a time (alternate in chunks to 25 each).',
        pictures: [
          { key: 'kot-kcr-1', caption: 'Knees forward over the toes' },
          { key: 'kot-kcr-2', caption: 'Hold the bend; only the ankles lift' },
          { key: 'kot-kcr-harder', caption: 'Harder: one leg' },
        ],
      },
      {
        id: 'kot-patrick-step', name: 'Patrick step', dose: { reps: 25, perSide: true, alternateSides: true },
        how: ['Hold a wall or pole for balance if you need it.', 'Reach the free foot forward and slowly lower its heel to the floor. The standing knee bends over the toes.', 'Pause (no bounce), then rise back up.', 'The farther you reach, the more the knee bends: you control the load.'],
        note: 'Start on your weaker side. Optional: one extra set on the weaker side until the sides match.',
        pictures: [
          { key: 'kot-ps-1', caption: 'Hold something for balance' },
          { key: 'kot-ps-2', caption: 'Reach forward, slowly lower the heel' },
          { key: 'kot-ps-3', caption: 'Reach farther for more knee bend' },
          { key: 'kot-ps-goal', caption: 'Long-term: full ankle bend, heel never touches' },
        ],
      },
      {
        id: 'kot-atg-split-squat', name: 'ATG split squat', dose: { sets: 5, reps: 5, perSide: true, alternateSides: true, restSec: 30 },
        how: ['Long split stance. Lower slowly until the front hamstring covers the calf.', 'Torso upright, back toes pressed down, back knee off the floor.', 'Pause at the bottom, rise without changing posture.', 'Tight hips? Raise the front foot on a step and hold something for help.'],
        note: 'Back and forth between sides, up to 30 sec rest between them.',
        pictures: [
          { key: 'kot-atg-1', caption: 'Bottom: knee past toes, torso upright, back knee up' },
          { key: 'kot-atg-easier', caption: 'Easier: front foot on a step, hands on a stool' },
          { key: 'kot-atg-toes', caption: 'Back toes pressed down, not rolled over' },
          { key: 'kot-atg-knee', caption: 'Back knee stays off the floor' },
        ],
      },
      {
        id: 'kot-elephant-walk', name: 'Elephant walk', dose: { reps: 30, perSide: true },
        how: ['Hands on the floor in front (or fingertips, or on a box), knees bent.', 'Straighten one leg, bend it, then straighten the other.', 'Keep breathing. Bring the hands closer as it gets easier.'],
        pictures: [
          { key: 'kot-ew-1', caption: 'Hands out front, straighten one leg' },
          { key: 'kot-ew-2', caption: 'Bend it, then straighten the other' },
          { key: 'kot-ew-goal', caption: 'Over time: hands closer, both legs straight' },
        ],
      },
      {
        id: 'kot-l-sit', name: 'L-sit', dose: { timeSec: 60 },
        how: ['Level 1: sit with hands by your hips; lift one leg for a 2-count, then the other, back and forth.', 'Level 2: the same, with your butt off the floor too.', 'Level 3: full L-sit hold, both legs and butt up.'],
        note: 'Leaning back makes it easier, leaning forward harder.',
        pictures: [
          { key: 'kot-ls-1', caption: 'Level 1: lift one leg at a time' },
          { key: 'kot-ls-2', caption: 'Level 2: butt off the floor too' },
          { key: 'kot-ls-3', caption: 'Level 3: full L-sit' },
        ],
      },
      {
        id: 'kot-couch-stretch', name: 'Couch stretch', dose: { timeSec: 60, perSide: true },
        how: ['Thick padding under the knee. Start with the back foot on a low chair.', 'Then back foot up a wall, hands to the front thigh, and over time shoulders to the wall.', 'Only go as far as you can relax and breathe without pain.'],
        note: 'Once at the wall, squeeze the glute on the stretched side.',
        pictures: [
          { key: 'kot-cs-1', caption: 'Easier: back foot on a low chair' },
          { key: 'kot-cs-2', caption: 'Back shin up the wall, hands down' },
          { key: 'kot-cs-goal', caption: 'Goal: torso up, shoulders back toward the wall' },
        ],
      },
    ],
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
  else if (d.reps) out = `${d.reps} reps`;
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

/** Every drawing key the library refers to. */
export function allPictureKeys(): Set<string> {
  return new Set(SETS.flatMap((s) => s.exercises.flatMap((e) => (e.pictures ?? []).map((p) => p.key))));
}
