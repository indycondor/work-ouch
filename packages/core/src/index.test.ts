import { describe, expect, it } from 'vitest';
import { buildCompletion, live, LOCAL_OWNER, restore, softDelete } from './index';

describe('buildCompletion', () => {
  it('fills sync fields from the arguments', () => {
    const c = buildCompletion({ module: 'hiit', date: '2026-12-17', title: ' Tabata ' }, 'id-1', 1000);
    expect(c).toEqual({
      id: 'id-1', ownerId: LOCAL_OWNER, createdAt: 1000, updatedAt: 1000,
      module: 'hiit', date: '2026-12-17', title: 'Tabata',
    });
  });

  it('keeps optional fields only when given (Firestore rejects undefined)', () => {
    const c = buildCompletion({ module: 'orange-theory', date: '2026-12-17', title: 'OTF', durationSec: 3600 }, 'x', 1, 'uid-9');
    expect(c.durationSec).toBe(3600);
    expect(c.ownerId).toBe('uid-9');
    expect('plannedSessionId' in c).toBe(false);
  });

  it('rejects a bad date or an empty title', () => {
    expect(() => buildCompletion({ module: 'uap', date: '12/17/2026', title: 'x' }, 'a', 1)).toThrow();
    expect(() => buildCompletion({ module: 'uap', date: '2026-12-17', title: '  ' }, 'a', 1)).toThrow();
  });
});

describe('soft delete', () => {
  const c = buildCompletion({ module: 'strength', date: '2026-12-17', title: 'Lift' }, 'a', 1);

  it('tombstones, restores and filters', () => {
    const d = softDelete(c, 5);
    expect(d.deletedAt).toBe(5);
    expect(live([c, d])).toEqual([c]);
    const r = restore(d, 9);
    expect('deletedAt' in r).toBe(false);
    expect(r.updatedAt).toBe(9);
  });
});

import { beatsMax } from './index';
describe('beatsMax', () => {
  it('a heavier set at the target reps is a new max', () => {
    expect(beatsMax(40, 45, 8, '8-10 each side')).toBe(45);
    expect(beatsMax(40, 45, null, '8-10')).toBe(45);
  });
  it('not heavier, too few reps, or no max yet: no new max', () => {
    expect(beatsMax(40, 40, 10, '8-10')).toBeNull();
    expect(beatsMax(40, 45, 6, '8-10')).toBeNull();
    expect(beatsMax(undefined, 45, 10, '8-10')).toBeNull();
    expect(beatsMax(40, null, 10, '8-10')).toBeNull();
  });
});
