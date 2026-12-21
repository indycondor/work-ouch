// Made-up shorthand in the source's style; none of the library's text.
import { describe, expect, it } from 'vitest';
import type { Block, Workout } from './parse';
import { advanceParts, blockGuide, partNow, readSteps } from './steps';
import { nextPart, settle, startRun, next } from './run';
import { applyFixes, fillLengths } from './library';
import data from '../data/workouts.json';
import type { Workout as W } from './parse';
import { FIXES } from '../data/fixes';

const tread = (seconds: number | null, ...lines: string[]): Block => ({ name: 'Block 1', station: 'tread', seconds, lines });
const sizes = (b: Block) => blockGuide(b)?.steps.map((s) => `${s.effort} ${s.seconds ?? `${s.miles}mi`}`);

describe('reading a tread block into parts', () => {
  it('expands rounds, shared times and "each"', () => {
    expect(sizes(tread(390, '2x (90s push / 30s walk recovery) + 2m base', 'then 30s all out')))
      .toEqual(['push 90', 'walk 30', 'push 90', 'walk 30', 'base 120', 'allout 30']);
    expect(sizes(tread(120, '2x 30s all out/walk recovery'))).toEqual(['allout 30', 'walk 30', 'allout 30', 'walk 30']);
    expect(sizes(tread(90, '30s each base → push-all out → all out'))).toEqual(['base 30', 'push-allout 30', 'allout 30']);
  });

  it('keeps incline notes on their part', () => {
    expect(blockGuide(tread(120, '1m base @ 3% / 1m push (power walkers 6%+)'))?.steps.map((s) => s.note))
      .toEqual(['@ 3%', 'power walkers 6%+']);
  });

  it("refuses parts that don't add up to the block, and words it can't read", () => {
    expect(blockGuide(tread(300, '2x (1m push / 1m base)'))).toBeNull();
    expect(blockGuide(tread(240, '2x (1m push / 1m base) with a smile'))).toBeNull();
    expect(blockGuide(tread(null, '1m push / 1m base'))).toBeNull();
    expect(blockGuide({ ...tread(120, '1m push / 1m base'), station: 'floor' })).toBeNull();
  });

  it('drops the last walk recovery when that is exactly the overrun (Paul\'s rule)', () => {
    expect(sizes(tread(120, '2x (45s push / 30s walk recovery)'))).toEqual(['push 45', 'walk 30', 'push 45']);
    expect(blockGuide(tread(130, '2x (45s push / 30s walk recovery)'))).toBeNull();
    expect(blockGuide(tread(120, '2x (30s walk recovery / 45s push)'))).toBeNull();
  });

  it('repeats a lone pattern in whole rounds when dropping the last walk recovery fills the block', () => {
    expect(sizes(tread(220, '20s push / 40s all out / 20s walk recovery'))).toEqual(
      ['push 20', 'allout 40', 'walk 20', 'push 20', 'allout 40', 'walk 20', 'push 20', 'allout 40']);
    expect(blockGuide(tread(210, '20s push / 40s all out / 20s walk recovery'))).toBeNull();
    expect(blockGuide(tread(220, '2x (20s push / 40s all out / 20s walk recovery)'))).toBeNull();
  });

  it('drops the last base when that is exactly the overrun (Paul\'s rule)', () => {
    expect(sizes(tread(180, '2x (1m push / 30s base) + 30s all out'))).toEqual(['push 60', 'base 30', 'push 60', 'allout 30']);
    expect(sizes(tread(150, '1m push / 30s base'))).toEqual(['push 60', 'base 30', 'push 60']);
  });

  it('puts an even walk recovery between back-to-back all outs (Paul\'s rule)', () => {
    expect(sizes(tread(240, '1m push, 3x 30s all out'))).toEqual(['push 60', 'allout 30', 'walk 45', 'allout 30', 'walk 45', 'allout 30']);
    expect(blockGuide(tread(241, '1m push, 3x 30s all out'))).toBeNull();
  });

  it('a tread block with no length takes the total of its timed parts, under 30 min', () => {
    const w = (lines: string[]) => fillLengths([{ id: 'x', kind: 'tread', day: '01-01', tags: [], partial: false,
      blocks: [tread(null, ...lines)] }])[0].blocks[0];
    expect(w(['3x (2m push / 1m base) + 2m push']).seconds).toBe(660);
    expect(blockGuide(w(['3x (2m push / 1m base) + 2m push']))).not.toBeNull();
    expect(w(['10x (2m push / 1m base)']).seconds).toBeNull(); // 30 min: too long
    expect(w(['0.2 mi push / 0.1 mi base']).seconds).toBeNull();
  });

  it("every one of Paul's block fixes still matches its block and reads exactly", () => {
    for (const f of FIXES) {
      const b = fillLengths(applyFixes(data as W[])).find((w) => w.id === f.id)?.blocks[f.block];
      expect(b?.lines, f.id).toEqual(f.lines);
      expect(blockGuide(b!), f.id).not.toBeNull();
    }
  });

  it('a lone "tread for distance" is the whole block', () => {
    expect(sizes(tread(600, 'TFD'))).toEqual(['tread 600']);
  });

  it('"repeat" fills the block with whole rounds', () => {
    expect(sizes(tread(360, '1m push / 1m base repeat'))).toHaveLength(6);
    expect(blockGuide(tread(300, '1m push / 1m base repeat'))).toBeNull();
  });

  it('distance parts repeat until the block ends, then the closing parts', () => {
    const g = blockGuide(tread(600, '0.2 mi push / 0.1 base + 1m all out finisher'))!;
    expect(g.loop).toBe(true);
    expect(g.steps.map((s) => s.miles)).toEqual([0.2, 0.1]);
    expect(g.tail).toEqual([{ effort: 'allout', seconds: 60 }]);
    expect(readSteps('0.2 mi push / 0.1 base')!.phrases).toHaveLength(1);
  });
});

describe('running the parts', () => {
  it('timed parts end by themselves', () => {
    const g = blockGuide(tread(120, '1m push / 30s base / 30s all out'))!;
    const p = advanceParts(g, { marks: [] }, 0, 120, 95_000);
    expect(p.marks).toEqual([60_000, 90_000]);
    expect(partNow(g, p)).toMatchObject({ row: 2, step: { effort: 'allout' } });
  });

  it('distance parts wait for a tap, loop, and give way to the closing part on time', () => {
    const w: Workout = { id: 'tread-x', kind: 'tread', day: '01-01', tags: [], partial: false,
      blocks: [tread(300, '0.1 mi push / 0.1 mi base + 1m walk recovery'), tread(60, 'TFD')] };
    let r = startRun(w.id, 0);
    r = settle(r, w, 50_000);
    expect(r.parts).toBeUndefined(); // still on the first distance part
    r = nextPart(r, 50_000);
    r = nextPart(r, 100_000);
    r = nextPart(r, 150_000);
    const g = blockGuide(w.blocks[0])!;
    expect(partNow(g, r.parts!)).toMatchObject({ row: 1, round: 2 });
    r = settle(r, w, 250_000); // 4:00 in: the 1m walk recovery starts
    expect(r.parts).toEqual({ marks: [50_000, 100_000, 150_000, 240_000], tailFrom: 4 });
    expect(partNow(g, r.parts!)).toMatchObject({ row: 2, inTail: true, step: { effort: 'walk' } });
    r = settle(r, w, 301_000); // next block: parts start over
    expect(r.marks).toEqual([300_000]);
    expect(r.parts).toBeUndefined();
    expect(next(r, 310_000).parts).toBeUndefined();
  });
});
