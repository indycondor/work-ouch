import { describe, expect, it } from 'vitest';
import { editMax, hasMax, isCable, maxKey, maxMap, parseLb } from './maxes';

describe('UAP current maxes', () => {
  it('cable machines get a max, like dumbbells and barbells', () => {
    for (const n of ['Cable Pull Through', 'Omni Seated Low Cable Row', 'Kneeling Ovehead Pallov Press', 'Low Cable Chop', 'Plank Row']) {
      expect(isCable(n)).toBe(true);
      expect(hasMax(n)).toBe(true);
    }
    expect(hasMax('DB Split Squat')).toBe(true);
    expect(isCable('DB Split Squat')).toBe(false);
    expect(hasMax('Barbell RDL')).toBe(true);
    expect(hasMax('Pullover')).toBe(true);
    expect(hasMax('Band Internal Rotations')).toBe(false);
    expect(hasMax('Cook Hip Lift')).toBe(false);
  });

  it('keys have no slashes and match spelling variants', () => {
    expect(maxKey('1 & 1/4 Wood Chop')).not.toContain('/');
    expect(maxKey('Kneeling Ovehead Pallov Press')).toBe(maxKey('Kneeling Overhead Pallof Press'));
  });

  it('saves, edits and clears', () => {
    expect(parseLb('42,5')).toBe(42.5);
    expect(parseLb('')).toBeNull();
    const a = editMax(undefined, 'Cable Pull Through', 50, 'id1', 1, 'u')!;
    expect(a).toMatchObject({ exerciseId: 'cable-pull-through', lb: 50, name: 'Cable Pull Through' });
    const b = editMax(a, 'Cable Pull Through', 60, 'x', 2, 'u')!;
    expect(maxMap([b])['cable-pull-through'].lb).toBe(60);
    const c = editMax(b, 'Cable Pull Through', null, 'x', 3, 'u')!;
    expect(maxMap([c])).toEqual({});
  });
});
