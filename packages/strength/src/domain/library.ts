// The exercise library (BRD §8, docs/strength-exercises.md). Pure: no React, storage or clock.
// src/data/library.json is built from the doc by scripts/build-library.mjs; cues and GIFs from data/extras.ts.
import data from '../data/library.json';
import { CUES, GIF_BASE, GIFS } from '../data/extras';
import birdDog from '../drawings/bird-dog.svg?url';

export type Focus = 'upper' | 'lower' | 'core' | 'full';
export type Length = 'short' | 'long' | 'xl';
export type Level = 'bodyweight' | 'medium' | 'heavy';
export type Place = 'home' | 'gym';
export type Group = 'PUSH' | 'PULL' | 'ARMS' | 'SQUAT' | 'HINGE' | 'CALF' | 'BRACE' | 'FLEX' | 'ROTATE' | 'CARRY' | 'FINISH';

export interface Exercise {
  id: string;
  name: string;
  /** Library letter: U, L, C or F (finishers). */
  focus: 'U' | 'L' | 'C' | 'F';
  group: Group;
  /** The lowest level that uses it. */
  level: Level;
  where: 'home' | 'gym' | 'both';
  equipment: string;
  /** Dose kind from the doc: reps, reps/side, max reps, hold, hold/side, timed, carry, carry/side, or a fixed dose. */
  dose: string;
}

export const LIBRARY = data as Exercise[];
const BY_ID = new Map(LIBRARY.map((e) => [e.id, e]));

export function exerciseById(id: string): Exercise | undefined {
  return BY_ID.get(id);
}

export const LEVEL_RANK: Record<Level, number> = { bodyweight: 0, medium: 1, heavy: 2 };

/** Usable at this level and place: its level is at or below the chosen one (BRD §3). */
export function available(e: Exercise, level: Level, place: Place): boolean {
  return LEVEL_RANK[e.level] <= LEVEL_RANK[level] && (e.where === 'both' || e.where === place);
}

/**
 * Exercises that get a saved current max (BRD §5a): anything loaded with dumbbells, kettlebells or
 * plates. Barbell and Smith machine lifts load plates, so they count; an empty bar (inverted row) doesn't.
 */
export function hasMax(e: Exercise): boolean {
  const eq = e.equipment.toLowerCase();
  if (eq.includes('empty barbell')) return false;
  // Cable machines get a max too (Paul, 2026-12-21): the weight on the stack.
  return /dumbbell|kettlebell|plate|barbell|smith|cable|pulley/.test(eq);
}

export const MAX_EXERCISES = LIBRARY.filter(hasMax);

export function cueFor(id: string): string {
  return CUES[id] ?? '';
}

export interface Gif { url: string; match: 'same' | 'close' | 'drawing'; shows: string }

/** Our own animated drawings, built into the app (work offline), for exercises with no GIF. */
const DRAWINGS: Record<string, string> = { 'C-BRACE-06': birdDog };

export function gifFor(id: string): Gif | undefined {
  if (DRAWINGS[id]) return { url: DRAWINGS[id], match: 'drawing', shows: 'our own drawing' };
  const g = GIFS[id];
  return g ? { url: GIF_BASE + g[0], match: g[1], shows: g[2] } : undefined;
}
