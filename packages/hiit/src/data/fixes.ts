// Paul's corrections to blocks whose written parts didn't add up to the block's length
// (answered one at a time, 2026-12-20). Each replaces a block's text with the parts in full, in
// the shorthand the guided timer reads; `was` is the source text it replaces, so a fix stops
// applying if the library is rebuilt and that block changes.
//
// Also from Paul, applied in steps.ts for every block: when the parts run over by exactly the
// last walk recovery, that walk recovery is dropped (the block ends on the effort).
export interface BlockFix {
  id: string;
  block: number;
  was: string[];
  lines: string[];
  /** A new block length, when Paul said the block is longer than listed. */
  seconds?: number;
}

export const FIXES: BlockFix[] = [
  { id: 'tread-floor-02-12', block: 1, was: ['1m push/30s base'],
    lines: ['5x (1m push / 30s base) + 30s push'] },
  { id: 'tread-floor-05-01', block: 1, was: ['2x 5m TFD (match/beat, 75s walk recovery)'],
    lines: ['5m TFD + 75s walk recovery + 5m TFD (match/beat the first)'] },
  { id: 'tread-floor-11-02', block: 2, was: ['6m TFD + 45s all out'],
    lines: ['6m TFD + 45s all out'], seconds: 405 },
  ...[0, 1].map((block) => ({
    id: 'tread-floor-10-14', block, was: ['each', '4x (1m push / 45s base) + 3x (1m all out / 45s walk recovery)'],
    lines: ['3x (1m push / 45s base) + 1m push + 2x (1m all out / 45s walk recovery) + 1m all out'],
  })),
  { id: 'tread-floor-02-03', block: 1, was: ['3x 45s all out'],
    lines: ['75s base + 45s all out + 90s walk recovery + 45s all out + 90s walk recovery + 45s all out'] },
  { id: 'tread-floor-03-18', block: 1, was: ['4.5m TFD + 1m push-all out + 1m all out'],
    lines: ['4.5m TFD + 1m push-all out + 1m all out'], seconds: 390 },
  { id: 'tread-floor-03-18', block: 2, was: ['3.5m TFD + 1m push + 1m push-all out + 1m all out'],
    lines: ['3.5m TFD + 1m push + 1m push-all out + 1m all out'], seconds: 390 },
  { id: 'tread-floor-10-12', block: 0, was: ['1m push, 90s base, 1m all out'],
    lines: ['1m push, 90s base, 1m all out, 1m walk recovery, 1m push, 1m all out'] },
  ...[0, 2, 4].map((block) => ({
    id: 'tread-01-02', block, was: ['3 rounds of 30s each base / push / push-all out / all out + 1m walk recovery'],
    lines: ['3x (30s each base / push / push-all out / all out + 1m walk recovery)'], seconds: 480,
  })),
  { id: 'tread-02-23', block: 0, was: ['1m push / 1:30 base'],
    lines: ['4x (1m push / 1:30 base) + 30s all out'] },
  { id: 'tread-06-11', block: 1, was: ['3.5m push / 30s base'],
    lines: ['3x (3.5m push / 30s base) + 1m all out'] },
];
