// Builds a workout from the setup (BRD §3-4): block plans from docs/strength-exercises.md, filled
// with exercises by group, level and place, no exercise twice when the pool allows it.
// Pure: randomness comes in as rng() so tests can fix it.
import {
  LEVEL_RANK, LIBRARY, available, exerciseById,
  type Exercise, type Focus, type Group, type Length, type Level, type Place,
} from './library';

export interface Setup { focus: Focus; length: Length; level: Level; place: Place }

export const FOCUSES: Focus[] = ['upper', 'lower', 'core', 'full'];
export const FOCUS_LABEL: Record<Focus, string> = { upper: 'Upper', lower: 'Lower', core: 'Core', full: 'Full body' };
export const LENGTH_LABEL: Record<Length, string> = { short: 'Short', long: 'Long', xl: 'Extra long' };
export const LENGTH_STOP: Record<Length, string> = { short: '30 min', long: '1 hour', xl: '2 hours' };
export const LENGTH_MIN: Record<Length, number> = { short: 30, long: 60, xl: 120 };
export const LEVEL_LABEL: Record<Level, string> = { bodyweight: 'Bodyweight', medium: 'Medium', heavy: 'Heavy' };
export const PLACE_LABEL: Record<Place, string> = { home: 'Home', gym: 'Gym' };

export const DEFAULT_SETUP: Setup = { focus: 'upper', length: 'short', level: 'medium', place: 'home' };

/** Extra long is for Full body only (BRD §3). */
export function lengthsFor(focus: Focus): Length[] {
  return focus === 'full' ? ['short', 'long', 'xl'] : ['short', 'long'];
}

/** Core offers only Bodyweight and Medium (BRD §3). */
export function levelsFor(focus: Focus): Level[] {
  return focus === 'core' ? ['bodyweight', 'medium'] : ['bodyweight', 'medium', 'heavy'];
}

/** Moves the length and level back into range after the focus changes (XL → Long, Heavy → Medium). */
export function normalizeSetup(s: Setup): Setup {
  const length = lengthsFor(s.focus).includes(s.length) ? s.length : 'long';
  const level = levelsFor(s.focus).includes(s.level) ? s.level : 'medium';
  return length === s.length && level === s.level ? s : { ...s, length, level };
}

export function setupTitle(s: Setup): string {
  return `${FOCUS_LABEL[s.focus]} · ${LENGTH_STOP[s.length]} · ${LEVEL_LABEL[s.level]}`;
}

// --- Block plans (docs/strength-exercises.md, Block plans) ----------------------------------
/** CORE = one of BRACE, FLEX, ROTATE, CARRY ("core pair" in Full body). */
type Slot = Group | 'CORE';
const CORE_GROUPS: Group[] = ['BRACE', 'FLEX', 'ROTATE', 'CARRY'];
const rep = <T,>(n: number, x: T): T[] => Array.from({ length: n }, () => x);

const UPPER_SHORT: Slot[][] = [...rep(3, ['PUSH', 'PULL'] as Slot[]), ['ARMS', 'ARMS']];
const CORE_SHORT: Slot[][] = [['BRACE', 'FLEX'], ['ROTATE', 'BRACE'], ['CARRY', 'FLEX'], ['ROTATE', 'BRACE']];
const FULL_LONG_FIRST5: Slot[][] = [['SQUAT', 'PUSH'], ['SQUAT', 'PUSH'], ['HINGE', 'PULL'], ['HINGE', 'PULL'], ['SQUAT', 'PULL']];

export const PLANS: Record<Focus, Partial<Record<Length, Slot[][]>>> = {
  upper: {
    short: UPPER_SHORT,
    long: [...rep(4, ['PUSH', 'PULL'] as Slot[]), ...rep(3, ['ARMS', 'ARMS'] as Slot[])],
  },
  lower: {
    short: [...rep(3, ['SQUAT', 'HINGE'] as Slot[]), ['CALF', 'HINGE']],
    long: [...rep(5, ['SQUAT', 'HINGE'] as Slot[]), ['SQUAT', 'CALF'], ['HINGE', 'CALF']],
  },
  core: {
    short: CORE_SHORT,
    long: [...CORE_SHORT, ['BRACE', 'FLEX'], ['ROTATE', 'CARRY'], ['BRACE', 'ROTATE']],
  },
  full: {
    short: [['SQUAT', 'PUSH'], ['HINGE', 'PULL'], ['SQUAT', 'PULL'], ['CORE', 'CORE']],
    long: [...FULL_LONG_FIRST5, ['CORE', 'CORE'], ['FINISH']],
    xl: [...FULL_LONG_FIRST5, ...FULL_LONG_FIRST5, ['CORE', 'CORE'], ['CORE', 'CORE'], ['FINISH']],
  },
};

/** Groups to borrow from when a group has nothing at this level and place (e.g. CARRY at Bodyweight). */
const FALLBACK: Record<Group, Group[]> = {
  PUSH: ['PULL', 'ARMS'], PULL: ['ARMS', 'PUSH'], ARMS: ['PUSH', 'PULL'],
  SQUAT: ['HINGE', 'CALF'], HINGE: ['SQUAT', 'CALF'], CALF: ['SQUAT', 'HINGE'],
  BRACE: ['FLEX', 'ROTATE', 'CARRY'], FLEX: ['BRACE', 'ROTATE', 'CARRY'],
  ROTATE: ['BRACE', 'FLEX', 'CARRY'], CARRY: ['BRACE', 'ROTATE', 'FLEX'],
  FINISH: ['FLEX', 'BRACE', 'ROTATE', 'CARRY'],
};

// --- Doses (docs/strength-exercises.md, Doses by level) -------------------------------------
export interface Dose {
  sets: number;
  /** What one set is: "10-12", "8 each side", "30-45 s", "30-40 yd", "30 s on / 30 s off". */
  target: string;
  restSec: number;
  restLabel: string;
}

export function doseFor(e: Exercise, level: Level, opts: { firstBlock: boolean; heavyLift: boolean }): Dose {
  const rest = level === 'bodyweight'
    ? { restSec: 60, restLabel: '45-60 s' }
    : opts.heavyLift ? { restSec: 150, restLabel: '2-3 min' } : { restSec: 90, restLabel: '60-90 s' };
  const side = e.dose.endsWith('/side') ? ' each side' : '';
  const kind = e.dose.replace('/side', '');
  if (kind === 'reps') {
    if (opts.heavyLift) return { sets: 4, target: `5-6${side}`, ...rest };
    const reps = level === 'bodyweight' ? '10-15' : level === 'heavy' ? '8-12' : opts.firstBlock ? '8-10' : '10-12';
    return { sets: 3, target: reps + side, ...rest };
  }
  if (kind === 'max reps') return { sets: 3, target: 'max, up to 10', ...rest };
  if (kind === 'hold' || kind === 'timed') return { sets: 3, target: `30-45 s${side}`, ...rest };
  if (kind === 'carry') return { sets: 3, target: `30-40 yd${side}`, ...rest };
  const onOff = /^(\d+) s on \/ (\d+) s off$/.exec(e.dose);
  if (onOff) return { sets: 3, target: e.dose, restSec: Number(onOff[2]), restLabel: `${onOff[2]} s` };
  const fixed = /^(\d+) × (.+)$/.exec(e.dose);
  if (fixed) return { sets: Number(fixed[1]), target: fixed[2], ...rest };
  return { sets: 3, target: e.dose, ...rest };
}

// --- The workout ------------------------------------------------------------------------------
export interface PlannedExercise extends Dose {
  id: string;
  /** The group it was picked for (Swap stays in it). */
  group: Group;
  heavyLift?: boolean;
}

export interface Workout { setup: Setup; blocks: PlannedExercise[][] }

export type Rng = () => number;

function weightedPick(pool: Exercise[], level: Level, rng: Rng): Exercise {
  // Exercises at the chosen level come up twice as often as easier ones mixed in (BRD §3, Q12).
  const w = pool.map((e) => (e.level === level ? 2 : 1));
  let r = rng() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= w[i];
    if (r < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function pick(group: Group, setup: Setup, used: Set<string>, inBlock: Set<string>, rng: Rng, heavyOnly: boolean): Exercise | undefined {
  const ok = (g: Group) => LIBRARY.filter((e) => e.group === g && available(e, setup.level, setup.place));
  const own = ok(group);
  const borrowed = FALLBACK[group].flatMap(ok);
  const tiers = [
    heavyOnly ? own.filter((e) => e.level === 'heavy' && !used.has(e.id)) : [],
    own.filter((e) => !used.has(e.id)),
    borrowed.filter((e) => !used.has(e.id)),
    // Small pools (e.g. Bodyweight at the gym): repeat an exercise, but never twice in one block.
    own.filter((e) => !inBlock.has(e.id)),
    borrowed.filter((e) => !inBlock.has(e.id)),
  ];
  const tier = tiers.find((t) => t.length > 0);
  return tier && weightedPick(tier, setup.level, rng);
}

export function buildWorkout(input: Setup, rng: Rng): Workout {
  const setup = normalizeSetup(input);
  const plan = PLANS[setup.focus][setup.length] ?? PLANS[setup.focus].short!;
  const used = new Set<string>();
  const blocks: PlannedExercise[][] = [];
  plan.forEach((slots, b) => {
    const inBlock = new Set<string>();
    const coreLeft = [...CORE_GROUPS];
    const block: PlannedExercise[] = [];
    slots.forEach((slot, i) => {
      let group: Group;
      if (slot === 'CORE') {
        group = coreLeft.splice(Math.floor(rng() * coreLeft.length), 1)[0];
      } else group = slot;
      // At Heavy, block 1 opens with the barbell lift (Smith machine at the gym).
      const heavyLift = setup.level === 'heavy' && b === 0 && i === 0;
      const e = pick(group, setup, used, inBlock, rng, heavyLift);
      if (!e) return;
      used.add(e.id);
      inBlock.add(e.id);
      const isHeavy = heavyLift && e.level === 'heavy';
      block.push({ id: e.id, group, ...(isHeavy ? { heavyLift: true } : {}), ...doseFor(e, setup.level, { firstBlock: b === 0, heavyLift: isHeavy }) });
    });
    if (block.length) blocks.push(block);
  });
  return { setup, blocks };
}

/** Another exercise from the same group, level and place that isn't in the workout yet (Q6). */
export function swapOptions(w: Workout, b: number, i: number): Exercise[] {
  const cur = w.blocks[b]?.[i];
  if (!cur) return [];
  const inWorkout = new Set(w.blocks.flat().map((p) => p.id));
  return LIBRARY.filter((e) => e.group === cur.group && !inWorkout.has(e.id) && available(e, w.setup.level, w.setup.place))
    .sort((x, y) => LEVEL_RANK[y.level] - LEVEL_RANK[x.level]);
}

export function swapExercise(w: Workout, b: number, i: number, rng: Rng): Workout {
  const options = swapOptions(w, b, i);
  if (!options.length) return w;
  const cur = w.blocks[b][i];
  const e = (cur.heavyLift && options.find((o) => o.level === 'heavy')) || options[Math.floor(rng() * options.length)];
  const heavyLift = !!cur.heavyLift && e.level === 'heavy';
  const next: PlannedExercise = { id: e.id, group: cur.group, ...(heavyLift ? { heavyLift: true } : {}), ...doseFor(e, w.setup.level, { firstBlock: b === 0, heavyLift }) };
  return { ...w, blocks: w.blocks.map((blk, k) => (k === b ? blk.map((p, j) => (j === i ? next : p)) : blk)) };
}

/** "A", or "A1"/"A2" in a block with more than one exercise. */
export function codeOf(b: number, i: number, count: number): string {
  const letter = String.fromCharCode(65 + b);
  return count > 1 ? `${letter}${i + 1}` : letter;
}

/** How to go through a block, e.g. "3 rounds: A1 then A2, rest 60-90 s after each round." */
export function blockHow(block: PlannedExercise[], b: number): string {
  const rounds = Math.max(...block.map((p) => p.sets));
  const rest = block.reduce((a, p) => (p.restSec > a.restSec ? p : a)).restLabel;
  if (block.length === 1) return `${rounds} sets, rest ${rest} between sets.`;
  const order = block.map((_, i) => codeOf(b, i, block.length)).join(' then ');
  return `${rounds} rounds: ${order}, rest ${rest} after each round.`;
}

export function nameOf(id: string): string {
  return exerciseById(id)?.name ?? id;
}
