// Made-up shorthand in the source's style; none of the library's text.
import { describe, expect, it } from 'vitest';
import type { Block } from './parse';
import { blockLabel, blockLetter, blockMoves, readMoves } from './moves';

const names = (lines: string[]) => readMoves(lines)?.moves.map((m) => m.name);

describe('readMoves', () => {
  it('splits a list and carries the count forward', () => {
    const m = readMoves(['10 squat jump, sit-up, plank hold'])!;
    expect(m.moves).toEqual([
      { name: 'Squat jump', dose: '10' }, { name: 'Sit-up', dose: '10' }, { name: 'Plank hold', dose: '10' },
    ]);
    expect(m.groups).toEqual([0]);
  });

  it('keeps "each" and turns seconds and minutes into words', () => {
    expect(readMoves(['6 each step-up, 30s wall sit, 1m march'])!.moves.map((m) => m.dose)).toEqual(['6 each', '30 s', '1 min']);
  });

  it('puts row buy-ins and finishers in the notes, not the moves', () => {
    const m = readMoves(['300m row + 8 curl, press', '30s burpee finisher'])!;
    expect(m.moves.map((x) => x.name)).toEqual(['Curl', 'Press']);
    expect(m.notes).toEqual(['+ 300m row', '+ 30s burpee finisher']);
  });

  it('a "low row" is a move, not a buy-in', () => {
    expect(names(['8 deadlift + 8 bent low row'])).toEqual(['Deadlift', 'Bent low row']);
  });

  it('short format lines are notes', () => {
    expect(readMoves(['mini-band circuit', '8 lunge, bridge'])!.notes).toEqual(['mini-band circuit']);
  });

  it('does not split a describing word off with a slash', () => {
    expect(names(['one-arm/kneeling press'])).toBeUndefined();
    expect(names(['TRX/balance curl, press'])).toBeUndefined();
    expect(names(['S/L hold press, march'])).toEqual(['S/L hold press', 'March']);
  });

  it('leaves choices, round-by-round and add lines as text', () => {
    expect(readMoves(['choice squat or lunge'])).toBeNull();
    expect(readMoves(['R2 add 5 swing'])).toBeNull();
    expect(readMoves(['10 curl, add 8 burpee'])).toBeNull();
  });

  it('an "&" between two lists makes two groups in one block (Paul, 2026-12-26)', () => {
    const m = readMoves(['press/sit-up/row & curl/lunge/deadlift'])!;
    expect(m.moves.map((x) => x.name)).toEqual(['Press', 'Sit-up', 'Row', 'Curl', 'Lunge', 'Deadlift']);
    expect(m.groups).toEqual([0, 3]);
  });

  it('an "&" between two single moves stays one group', () => {
    const m = readMoves(['press to stand & lunge to curl'])!;
    expect(m.moves.map((x) => x.name)).toEqual(['Press to stand', 'Lunge to curl']);
    expect(m.groups).toEqual([0]);
  });

  it('slashes in a count or in brackets do not make groups', () => {
    expect(readMoves(['6/12/12 curl & row (reg/alt), 6 press'])?.groups ?? [0]).toEqual([0]);
  });
});

describe('blocks', () => {
  const b = (name: string, station: Block['station'], lines: string[]): Block => ({ name, station, seconds: 240, lines });
  it('reads floor blocks only', () => {
    expect(blockMoves(b('Floor · Block 1', 'floor', ['8 squat, press']))).not.toBeNull();
    expect(blockMoves(b('Tread · Block 1', 'tread', ['8 squat, press']))).toBeNull();
  });
  it('letters blocks by position and keeps the station', () => {
    const w = { blocks: [b('Floor · Block 1', 'floor', []), b('Tread', 'tread', []), b('Block 3', 'floor', [])] };
    expect(blockLetter(0)).toBe('A');
    expect([0, 1, 2].map((i) => blockLabel(w, i))).toEqual(['Block A · Floor', 'Block B · Tread', 'Block C']);
  });
});
