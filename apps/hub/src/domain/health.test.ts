import { describe, expect, it } from 'vitest';
import { healthSummary, mergeHealthUploads, parseHealthLine } from './health';

const S = '2026-12-27T10:00:00-05:00';
const E = '2026-12-27T10:46:00-05:00';

describe('parseHealthLine', () => {
  it('reads a full line, with or without units', () => {
    const w = parseHealthLine(`${S}|${E}|Traditional Strength Training|1,012.4 kcal|131.4|162 count/min|Apple Watch`)!;
    expect(w).toEqual({
      start: S, end: E, type: 'Traditional Strength Training', durationSec: 2760, kcal: 1012, avgHr: 131, maxHr: 162, source: 'Apple Watch',
    });
    expect(healthSummary(w)).toBe('46 min · 1012 kcal · avg 131 · max 162');
  });
  it('accepts a decimal comma', () => {
    expect(parseHealthLine(`${S}|${E}|Run|312,4|131,6|162`)).toMatchObject({ kcal: 312, avgHr: 132 });
  });
  it('leaves out missing numbers instead of storing zero', () => {
    expect(parseHealthLine(`${S}|${E}||||`)).toEqual({ start: S, end: E, type: 'Workout', durationSec: 2760 });
  });
  it('rejects lines without a real start and end', () => {
    for (const l of ['', 'hello', `${S}||Run`, `${E}|${S}|Run`, `Dec 27, 2026|${E}|Run`]) expect(parseHealthLine(l)).toBeNull();
  });
});

describe('mergeHealthUploads', () => {
  it('keeps one entry per workout, the most complete, newest first', () => {
    const later = '2026-12-28T07:00:00-05:00|2026-12-28T07:30:00-05:00|Running|300|150|175|';
    const out = mergeHealthUploads([`${S}|${E}|Run|300|130|160`, `${later}\n${S}|${E}|Run|300||\njunk`]);
    expect(out.map((w) => w.type)).toEqual(['Running', 'Run']);
    expect(out[1].avgHr).toBe(130);
  });
  it('a later sync replaces half-synced heart rate, whatever order uploads are read in', () => {
    const early = `2026-12-27T10:47:00-05:00\n${S}|${E}|Run|300|110|140|`;
    const late = `2026-12-27T18:00:00-05:00\n${S}|${E}|Run|300|131|162|`;
    for (const texts of [[early, late], [late, early]]) expect(mergeHealthUploads(texts)).toMatchObject([{ avgHr: 131, maxHr: 162 }]);
  });
});
