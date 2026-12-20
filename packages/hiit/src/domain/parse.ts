// Turns a workout written as shorthand ("Tread B1 (17:30): ...; Floor (2 x 11m): B1 ... B2 ...")
// into timed blocks the HIIT timer can run. Used once by scripts/build-library.ts to make
// src/data/workouts.json from Paul's file; the app only reads the result.
//
// Workouts are kept generic: no brand or class names (Paul, 2026-12-20: "I'm only looking at
// these as blocks and raw workouts").

export type Kind = 'tread-floor' | 'tread' | 'strength';
export type Station = 'tread' | 'row' | 'tread-row' | 'floor';

export interface Block {
  name: string;
  station: Station;
  /** Planned length; null when the source gives none (the timer counts up instead). */
  seconds: number | null;
  lines: string[];
}

export interface Workout {
  id: string;
  kind: Kind;
  /** Month and day it was listed for, 'MM-DD' (the library follows the calendar). */
  day: string;
  /** e.g. "Upper", "Lower", "Total body". */
  focus?: string;
  tags: string[];
  blocks: Block[];
  /** Some blocks were missing in the source. */
  partial: boolean;
}

export const KIND_LABEL: Record<Kind, string> = {
  'tread-floor': 'Tread + Floor',
  tread: 'Tread',
  strength: 'Strength',
};

export const STATION_LABEL: Record<Station, string> = {
  tread: 'Tread', row: 'Row', 'tread-row': 'Tread/Row', floor: 'Floor',
};

/** Source tags worth keeping, renamed; everything else is dropped. */
const TAGS: Record<string, string> = {
  lift_more: 'Heavy', run_row: 'Run/Row', elevation_gain: 'Incline', switch: 'Switch',
  minibands: 'Mini bands', bosu: 'BOSU', '3g_style': 'Row', low_bench: 'Low bench',
  incline_bench: 'Incline bench', partner: 'Partner', benchmark: 'Benchmark',
};
export function cleanTags(tags: string[]): string[] {
  return [...new Set(tags.map((t) => TAGS[t]).filter(Boolean))];
}

/** Brand and class names are taken out of the text. */
export const BRAND = /\b(OTF|Orangetheory|Orange|OTbeat|OTFoundations|Splat\w*|Tornado|DriTri|Inferno)\b/gi;

const ABBREV: [RegExp, string][] = [
  [/\bAO\b/g, 'all out'],
  [/\bWR\b/g, 'walk recovery'],
  [/\bPW\b/g, 'power walkers'],
  [/\bS\/A\b/g, 'single-arm'],
  [/\bSL\b/g, 'single-leg'],
  [/\balt\b/g, 'alternating'],
  [/\bea\b/g, 'each'],
  [/\brds\b/g, 'rounds'],
  [/\brd\b/g, 'round'],
  [/\brev\b/g, 'reverse'],
  [/\bw\/o\b/g, 'without'],
  [/\bw\//g, 'with '],
  [/\s*->\s*/g, ' → '],
];

export function expand(s: string): string {
  let out = s;
  for (const [re, to] of ABBREV) out = out.replace(re, to);
  return out.replace(BRAND, '').replace(/\s{2,}/g, ' ').replace(/\s+([,.;:)])/g, '$1').replace(/\(\s*\)/g, '').trim();
}

/** Seconds from a length like "17:30", "7m", "4.5m", "6.5-8m"; per block for "2 x 11m". */
export function parseLength(s: string | undefined): { seconds: number | null; count: number } {
  if (!s) return { seconds: null, count: 1 };
  const times = s.match(/(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*m\b/i);
  if (times) return { seconds: Math.round(Number(times[2]) * 60), count: Number(times[1]) };
  const clock = s.match(/\b(\d{1,2}):(\d{2})\b/);
  if (clock) return { seconds: Number(clock[1]) * 60 + Number(clock[2]), count: 1 };
  const range = s.match(/\b(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*m(?:in)?\b/i);
  if (range) return { seconds: Math.round(((Number(range[1]) + Number(range[2])) / 2) * 60), count: 1 };
  const mins = s.match(/\b(\d+(?:\.\d+)?)\s*(?:m|min)\b/i);
  // "150m" is meters, not minutes: no block runs past an hour.
  if (mins && Number(mins[1]) <= 60) return { seconds: Math.round(Number(mins[1]) * 60), count: 1 };
  return { seconds: null, count: 1 };
}

/** What a bracket says besides the length: "(18.5m reverse drop sets)" → "reverse drop sets". */
export function bracketNote(inner: string | undefined): string {
  if (!inner) return '';
  return inner
    .replace(/\b\d+\s*x\s*\d+(?:\.\d+)?\s*m\b|\b\d{1,2}:\d{2}\b|\b\d+(?:\.\d+)?\s*-\s*\d+(?:\.\d+)?\s*m(?:in)?\b|\b\d+(?:\.\d+)?\s*(?:m|min)\b(?!\s*(?:row|push|base|run|walk))/i, '')
    .replace(/^[\s,;:-]+|[\s,;:-]+$/g, '')
    .trim();
}

const FOCUS: Record<string, string> = { E: 'Endurance', S: 'Strength', P: 'Power' };

function lines(text: string): string[] {
  return text
    .split(/;\s+|\.\s+(?=[A-Z0-9(])/)
    .map((l) => expand(l.replace(/^[\s:,.-]+|[\s.]+$/g, '')))
    .map((l) => (/^[ESP](?:\s*[-+]\s*[ESP])*$/.test(l) ? l.replace(/[ESP]/g, (c) => FOCUS[c]) : l))
    .filter((l) => l.length > 1 && !/^#\d+:?$/.test(l) && !/not indexed|in snippet/i.test(l));
}

// The header may hold decimals ("23.5m") and times ("17:30") but no sentence break.
const STATION_RE = /\b(Tread\/Row|Tread|Row|Floor)\b((?:[^:.;]|\.(?=\d)|(?<=\d):(?=\d\d)){0,80}?):(?!\d\d)/g;
const BLOCK_RE = /\bB(\d)((?:\s*(?:&|-|and)\s*B\d)*)\s*(\([^)]*\))?\s*:?/g;

function stationOf(word: string): Station {
  return word === 'Tread/Row' ? 'tread-row' : word === 'Row' ? 'row' : word === 'Floor' ? 'floor' : 'tread';
}

function blockNumbers(first: string, rest: string): number[] {
  const nums = [Number(first), ...[...rest.matchAll(/B(\d)/g)].map((m) => Number(m[1]))];
  if (/-/.test(rest) && nums.length === 2) {
    const out: number[] = [];
    for (let n = nums[0]; n <= nums[1]; n++) out.push(n);
    return out;
  }
  return nums;
}

/** Split one station's text (or a whole workout without station names) into blocks. */
function splitBlocks(station: Station, header: string, body: string, named: boolean): Block[] {
  const label = STATION_LABEL[station];
  // "Floor B1 (4m): ... B2 (5m): ...": the header's B1 starts the first block.
  if (/\bB\d\b/.test(header)) {
    body = `${header.trim()}: ${body}`;
    header = '';
  }
  const headInner = header.match(/\(([^)]*)\)/)?.[1];
  const headLen = parseLength(headInner);
  const headNote = bracketNote(headInner);
  // "B1 & B3" written inside brackets is a note, not a new block: hide those B's from the split.
  const masked = body.replace(/\([^()]*\)/g, (p) => p.replace(/\bB(?=\d)/g, '\u0001'));
  const unmask = (t: string) => t.replace(/\u0001/g, 'B');
  // A block starts the text or follows a break (". B2", "; B2", ": B1"); "choice of B1 or B2" is not one.
  const marks = [...masked.matchAll(BLOCK_RE)].filter((m) => /(^|[.;:,&])\s*$/.test(masked.slice(0, m.index)));
  if (marks.length === 0) {
    const seconds = headLen.seconds === null ? null : headLen.seconds * headLen.count;
    return [{ name: named ? label : 'Workout', station, seconds, lines: [...lines(headNote), ...lines(unmask(masked))] }];
  }
  const out: { n: number; block: Block }[] = [];
  const pre = unmask(masked.slice(0, marks[0].index)).trim();
  const texts = marks.map((m, i) => unmask(masked.slice(m.index! + m[0].length, i + 1 < marks.length ? marks[i + 1].index : masked.length)));
  // "B1 (4m) & B3 (4.5m) text": B1's own text is just "&", so it shares B3's.
  for (let i = texts.length - 2; i >= 0; i--) if (/^\s*(&|and|,)?\s*$/i.test(texts[i])) texts[i] = texts[i + 1];
  marks.forEach((m, i) => {
    const text = texts[i];
    // Length in brackets, or leading the text ("B1: 12m ...").
    const own = parseLength(m[3]?.slice(1, -1) ?? text.match(/^\s*(\d+(?:\.\d+)?m)\b/)?.[1]);
    const seconds = own.seconds ?? headLen.seconds;
    const note = bracketNote(m[3]?.slice(1, -1));
    for (const n of blockNumbers(m[1], m[2] ?? '')) {
      out.push({ n, block: { name: named ? `${label} · Block ${n}` : `Block ${n}`, station, seconds, lines: [...lines(note), ...lines(text)] } });
    }
  });
  // The same block named twice (lengths first, moves later): one block with both.
  const byN = new Map<number, Block>();
  for (const o of out) {
    const had = byN.get(o.n);
    if (had) {
      had.lines = [...had.lines, ...o.block.lines.filter((l) => !had.lines.includes(l))];
      had.seconds = had.seconds ?? o.block.seconds;
    } else byN.set(o.n, o.block);
  }
  const blocks = [...byN.entries()].sort((a, b) => a[0] - b[0]).map(([, b]) => b);
  const lead = [headNote, pre].filter(Boolean).join('; ');
  if (lead && blocks.length) blocks[0].lines = [...lines(lead), ...blocks[0].lines];
  return blocks;
}

export interface SourceEntry { date: string; status: string; summary: string; tags?: string[] }

/** Why an entry is left out, or null to keep it. */
export function skipReason(e: SourceEntry): string | null {
  if (!['indexed', 'partial'].includes(e.status)) return 'not described';
  const s = e.summary.trim();
  if (!s || /^upcoming$/i.test(s)) return 'not described';
  if (s.length < 90 && /\b(see \d{4}-\d{2}-\d{2}|confirmed repeat of|repeat of \d)/i.test(s)) return 'repeat';
  return null;
}

export function parseWorkout(kind: Kind, e: SourceEntry): Workout {
  let s = e.summary.trim();
  let partial = e.status === 'partial';
  let focus: string | undefined;
  const f = s.match(/^(Upper|Lower|Total Body|Full Body)\b\s*(\([^)]*\))?\s*:\s*/i);
  if (f) {
    focus = f[1][0].toUpperCase() + f[1].slice(1).toLowerCase();
    s = s.slice(f[0].length);
  }
  if (/\bpartial\b|not indexed/i.test(s)) partial = true;
  s = s
    .replace(/^partial:\s*/i, '')
    .replace(/\((?:from|rpt|repeat)[^)]*\)\s*:?\s*/gi, '')
    .replace(/\((?:partial|rest[^)]*not indexed)\)/gi, '')
    .replace(/\(?\s*(?:rest|rest of blocks)\s+not indexed\s*\)?\.?/gi, '')
    .replace(/,?\s*partial\b/gi, '')
    .replace(/\b(?:not a |confirmed )?repeat of [\d/,\s-]+(?:\([^)]*\))?\.?\s*/gi, '');

  const stations = [...s.matchAll(STATION_RE)];
  let blocks: Block[];
  if (kind === 'tread-floor' && stations.length > 0) {
    blocks = stations.flatMap((m, i) => {
      const body = s.slice(m.index! + m[0].length, i + 1 < stations.length ? stations[i + 1].index : s.length);
      return splitBlocks(stationOf(m[1]), m[2], body, true);
    });
  } else {
    blocks = splitBlocks(kind === 'strength' ? 'floor' : 'tread', '', s, false);
  }
  blocks = blocks.filter((b) => b.lines.length > 0);
  return {
    id: `${kind}-${e.date.slice(5)}`,
    kind,
    day: e.date.slice(5),
    ...(focus ? { focus } : {}),
    tags: cleanTags(e.tags ?? []),
    blocks,
    partial,
  };
}

export function workoutSeconds(w: Workout): { seconds: number; allTimed: boolean } {
  return {
    seconds: w.blocks.reduce((t, b) => t + (b.seconds ?? 0), 0),
    allTimed: w.blocks.every((b) => b.seconds !== null),
  };
}

/** Builds the library from the source file: drops repeats and undescribed days. */
export function buildLibrary(source: { workouts: Record<string, SourceEntry[]> }): Workout[] {
  const kinds: Record<string, Kind> = { '2G': 'tread-floor', 'Tread 50': 'tread', 'Strength 50': 'strength' };
  const seen = new Set<string>();
  const out: Workout[] = [];
  for (const [fmt, entries] of Object.entries(source.workouts)) {
    const kind = kinds[fmt];
    if (!kind) continue;
    for (const e of entries) {
      if (skipReason(e)) continue;
      const w = parseWorkout(kind, e);
      const key = kind + JSON.stringify(w.blocks);
      if (w.blocks.length === 0 || seen.has(key)) continue;
      seen.add(key);
      out.push(w);
    }
  }
  return out;
}
