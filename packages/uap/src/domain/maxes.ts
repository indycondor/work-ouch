// Current maxes, like Strength's (Paul, 2026-12-21): the heaviest weight Paul uses at the normal
// reps, in pounds, one per exercise, synced. Shown on lifts that use dumbbells, kettlebells, a
// barbell, plates or a cable machine (the weight on the stack). Storage goes through @work-ouch/cloud.
import { live, newRecordFields, restore, softDelete, type SyncedRecord } from '@work-ouch/core';
import { lookup, norm } from './library';

export interface UapMax extends SyncedRecord {
  /** The exercise's key (see maxKey). */
  exerciseId: string;
  lb: number;
  /** The library name, for reading the record on its own. */
  name: string;
}

/** Cable-machine exercises, by library name (the names don't all say "cable"). */
const CABLE = new Set([
  'Cable Pull Through', '1 & 1/4 Supine grip Seated Row', 'Omni Seated Low Cable Row', 'Single Arm Standing Cable Row',
  'Split Squat to Cable Row', '1 & 1/4 Wood Chop', 'Kneeling Ovehead Pallov Press', 'Kneeling Reverse Half Chop',
  'Low Cable Chop', 'Pallof Press and Hold', 'Plank Row',
].map(norm));

const FREE_WEIGHT = /\b(dumbbell|kb|kettlebell|barbell|plate|trap bar|landmine|weighted)\b/;

const canonical = (name: string) => norm(lookup(name)?.name ?? name);

export function isCable(name: string): boolean {
  return CABLE.has(canonical(name)) || /\bcable\b/.test(norm(name));
}

/** Lifts that load a weight get a max. */
export function hasMax(name: string): boolean {
  const n = canonical(name);
  return isCable(name) || FREE_WEIGHT.test(n) || n === 'pullover';
}

/** A document id: the library name, loosely matched, with no slashes. */
export function maxKey(name: string): string {
  return canonical(name).replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Live maxes by key. */
export function maxMap(records: UapMax[]): Record<string, UapMax> {
  const out: Record<string, UapMax> = {};
  for (const m of live(records)) out[m.exerciseId] = m;
  return out;
}

/** Parses what was typed: a positive number of pounds, or null to clear. */
export function parseLb(text: string): number | null {
  const v = Number.parseFloat(text.replace(',', '.'));
  return Number.isFinite(v) && v > 0 ? Math.round(v * 10) / 10 : null;
}

/** The record to save after an edit, or null when there's nothing to change. */
export function editMax(existing: UapMax | undefined, name: string, lb: number | null, id: string, now: number, uid: string): UapMax | null {
  if (lb === null) return existing && existing.deletedAt === undefined ? softDelete(existing, now) : null;
  if (existing) {
    const base = existing.deletedAt !== undefined ? restore(existing, now) : existing;
    return { ...base, lb, updatedAt: now };
  }
  return { ...newRecordFields(id, now, uid), exerciseId: maxKey(name), name: lookup(name)?.name ?? name, lb };
}
