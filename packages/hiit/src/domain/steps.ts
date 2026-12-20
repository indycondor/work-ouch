// A tread block's parts, in order: "2x (3m push / 1m walk recovery) + 2m base" becomes
// push 3:00, walk recovery 1:00, push 3:00, walk recovery 1:00, base 2:00.
//
// The parts come only from the block's own text, and only when the whole text reads cleanly:
// - all parts timed: they must add up exactly to the block's length;
// - "2m push / 2m base repeat": the pattern repeats a whole number of times to fill the block;
// - distance parts ("0.2 mi push / 0.1 mi base"): you tap when you hit the distance, and the
//   pattern repeats until the block's time is up. Timed parts after it ("+ 1m all out") close
//   the block: they start when that much block time is left.
// Anything else returns null and the block runs as one countdown with its text shown, so the
// timer never guesses.
import type { Block } from './parse';

export type Effort = 'walk' | 'base' | 'base-push' | 'push' | 'push-allout' | 'allout' | 'tread';

export const EFFORT_LABEL: Record<Effort, string> = {
  walk: 'Walk recovery',
  base: 'Base',
  'base-push': 'Base → push',
  push: 'Push',
  'push-allout': 'Push → all out',
  allout: 'All out',
  tread: 'Tread',
};

export interface Step {
  effort: Effort;
  /** Planned time; null for a distance part. */
  seconds: number | null;
  miles?: number;
  /** e.g. "for distance", "@ 4%", "power walkers 7%+". */
  note?: string;
}

export interface Guide {
  steps: Step[];
  /** Repeat the parts until the block's time is up (or until the closing parts start). */
  loop: boolean;
  /** Timed parts that close a repeating block, e.g. "+ 1m all out". */
  tail: Step[];
  /** Notes for the whole block, e.g. "+1% incline/round". */
  notes: string[];
}

/** Words for each effort, longest first so "push-all out" wins over "push". */
const EFFORTS: [RegExp, Effort, string?][] = [
  [/^walk(?:ing)? recovery|^recovery walk|^walk/, 'walk'],
  [/^push[- ]?(?:to[- ])?all[- ]?outs?/, 'push-allout'],
  [/^base[- ]?(?:to[- ])?push/, 'base-push'],
  [/^all[- ]?outs?|^sprints?/, 'allout'],
  [/^push(?:es)?/, 'push'],
  [/^bases?/, 'base'],
  [/^(?:tread|run) for distance|^tfd\b|^rfd\b/, 'tread', 'for distance'],
  [/^tread\b/, 'tread'],
];

/** Words that add nothing to the parts. */
const FILLER = /^(finisher)\b/;

type Tok =
  | { t: 'dur'; s: number }
  | { t: 'dist'; mi: number }
  | { t: 'rep'; n: number }
  | { t: 'effort'; e: Effort; note?: string }
  | { t: 'note'; v: string }
  | { t: 'blocknote'; v: string }
  | { t: 'each' }
  | { t: 'repeat' }
  | { t: 'alt' } // "/" or "→": parts of one phrase
  | { t: 'seq' } // "," "+" ";" "then": next phrase
  | { t: '(' }
  | { t: ')' };

function tokenize(text: string): Tok[] | null {
  let s = text.toLowerCase().replace(/[–—]/g, '-').trim();
  const out: Tok[] = [];
  const take = (n: number) => { s = s.slice(n).trimStart(); };
  while (s.length) {
    let m: RegExpMatchArray | null;
    if ((m = s.match(/^(\d+):(\d\d)\b/))) { out.push({ t: 'dur', s: +m[1] * 60 + +m[2] }); take(m[0].length); continue; }
    if ((m = s.match(/^(\d*\.\d+|\d+)\s*(?:mi|miles?)\b/))) { out.push({ t: 'dist', mi: +m[1] }); take(m[0].length); continue; }
    // A bare decimal ("0.1 base") is miles, as in "0.2 mi push / 0.1 base".
    if ((m = s.match(/^(\d*\.\d+)(?=\s+[a-z])/)) && !/^\d*\.\d+\s*m\b/.test(s)) { out.push({ t: 'dist', mi: +m[1] }); take(m[0].length); continue; }
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(m|mins?|minutes?)\b/))) { out.push({ t: 'dur', s: Math.round(+m[1] * 60) }); take(m[0].length); continue; }
    if ((m = s.match(/^(\d+)\s*(s|secs?|seconds?)\b/))) { out.push({ t: 'dur', s: +m[1] }); take(m[0].length); continue; }
    if ((m = s.match(/^(\d+)\s*(?:x\b|rounds? of\b|rounds?\b)/))) { out.push({ t: 'rep', n: +m[1] }); take(m[0].length); continue; }
    if ((m = s.match(/^@\s*[^/,;+()→]*/))) { out.push({ t: 'note', v: m[0].trim() }); take(m[0].length); continue; }
    if ((m = s.match(/^\((power walkers[^)]*|@[^)]*)\)/))) { out.push({ t: 'note', v: m[1].trim() }); take(m[0].length); continue; }
    if ((m = s.match(/^\(((?:goal|match)[^)]*)\)/))) { out.push({ t: 'note', v: m[1].trim() }); take(m[0].length); continue; }
    if ((m = s.match(/^(?:on )?repeat\b/))) { out.push({ t: 'repeat' }); take(m[0].length); continue; }
    if ((m = s.match(/^\((\+[^)]*)\)/))) { out.push({ t: 'blocknote', v: m[1].trim() }); take(m[0].length); continue; }
    if ((m = s.match(FILLER))) { take(m[0].length); continue; }
    if ((m = s.match(/^each\b/))) { out.push({ t: 'each' }); take(m[0].length); continue; }
    if ((m = s.match(/^(\/|→|->)/))) { out.push({ t: 'alt' }); take(m[0].length); continue; }
    if ((m = s.match(/^(,|\+|;|then\b)/))) { if (out.length && out.at(-1)!.t !== 'seq') out.push({ t: 'seq' }); take(m[0].length); continue; }
    if (s[0] === '(' || s[0] === ')') { out.push({ t: s[0] }); take(1); continue; }
    const e = EFFORTS.find(([re]) => re.test(s));
    if (e) { out.push({ t: 'effort', e: e[1], note: e[2] }); take(s.match(e[0])![0].length); continue; }
    return null; // a word we can't read: don't guess
  }
  // Trailing separators ("… all out +") add nothing.
  while (out.length && (out.at(-1)!.t === 'seq')) out.pop();
  return out;
}

/** Recursive descent over the tokens. Each rule returns steps, or null when it can't read them. */
class Reader {
  i = 0;
  reps = false;
  repeat = false;
  notes: string[] = [];
  constructor(private toks: Tok[]) {}
  peek(k = 0): Tok | undefined { return this.toks[this.i + k]; }
  done(): boolean { return this.i >= this.toks.length; }

  /** phrase (seq phrase)*, as a list of phrases */
  phrases(): Step[][] | null {
    const out: Step[][] = [];
    for (;;) {
      this.blockNotes();
      const p = this.phrase();
      if (!p) return null;
      out.push(p);
      this.blockNotes();
      if (this.peek()?.t === 'repeat') { this.repeat = true; this.i++; if (out.length > 1) return null; }
      this.blockNotes();
      if (this.peek()?.t !== 'seq') return out;
      this.i++;
    }
  }

  sequence(): Step[] | null {
    return this.phrases()?.flat() ?? null;
  }

  blockNotes(): void {
    for (let t = this.peek(); t?.t === 'blocknote'; t = this.peek()) { this.notes.push(t.v); this.i++; }
  }

  /** [N x] ( "(" sequence ")" | parts ) */
  phrase(): Step[] | null {
    let reps = 1;
    const r = this.peek();
    if (r?.t === 'rep') { reps = r.n; this.reps = true; this.i++; }
    let body: Step[] | null;
    if (this.peek()?.t === '(') {
      this.i++;
      body = this.sequence();
      if (!body || this.peek()?.t !== ')') return null;
      this.i++;
    } else {
      body = this.parts();
    }
    if (!body) return null;
    return Array.from({ length: reps }, () => body!.map((s) => ({ ...s }))).flat();
  }

  /**
   * One or more parts joined by "/" or "→". A part is [time | distance] effort [note].
   * "1m each base / push" gives every part 1m; in "2x 1m all out / walk recovery" a part without
   * its own time or distance takes the one before it.
   */
  parts(): Step[] | null {
    type Size = { seconds: number | null; miles?: number };
    let shared: Size | null = null;
    let last: Size | null = null;
    const size = (t: Tok | undefined): Size | null =>
      t?.t === 'dur' ? { seconds: t.s } : t?.t === 'dist' ? { seconds: null, miles: t.mi } : null;
    const first = size(this.peek());
    if (first && this.peek(1)?.t === 'each') { shared = first; this.i += 2; }
    const steps: Step[] = [];
    for (;;) {
      let own = size(this.peek());
      if (own) this.i++;
      const e = this.peek();
      if (e?.t !== 'effort') return null;
      this.i++;
      if (!own && size(this.peek())) { own = size(this.peek()); this.i++; } // "push 2m"
      const sz: Size = own ?? shared ?? last ?? { seconds: null }; // no size: only allowed for a lone part
      last = own ?? shared ?? last;
      const step: Step = { effort: e.e, seconds: sz.seconds, ...(sz.miles !== undefined && { miles: sz.miles }) };
      const notes = [e.note];
      for (let n = this.peek(); n?.t === 'note'; n = this.peek()) { notes.push(n.v); this.i++; }
      if (notes.some(Boolean)) step.note = notes.filter(Boolean).join(' · ');
      steps.push(step);
      if (this.peek()?.t !== 'alt') return steps;
      this.i++;
    }
  }
}

interface Read { phrases: Step[][]; reps: boolean; repeat: boolean; notes: string[] }

export function readSteps(text: string): Read | null {
  const toks = tokenize(text);
  if (!toks || toks.length === 0) return null;
  const r = new Reader(toks);
  const phrases = r.phrases();
  return phrases && r.done() ? { phrases, reps: r.reps, repeat: r.repeat, notes: r.notes } : null;
}

const secs = (steps: Step[]) => steps.reduce((t, s) => t + (s.seconds ?? 0), 0);
const timed = (steps: Step[]) => steps.every((s) => s.seconds !== null);

const isOpen = (s: Step) => s.seconds === null && s.miles === undefined;

/** The block's parts, or null when they can't be read exactly. Only tread blocks have parts. */
const cache = new WeakMap<Block, Guide | null>();

export function blockGuide(b: Block): Guide | null {
  if (!cache.has(b)) cache.set(b, readGuide(b));
  return cache.get(b)!;
}

function readGuide(b: Block): Guide | null {
  if (b.station !== 'tread' || b.seconds === null) return null;
  // A stray "each" line is left over from a header like "B1/B2 (15:30 each)".
  const read = readSteps(b.lines.filter((l) => !/^each$/i.test(l.trim())).join(' + '));
  if (!read) return null;
  const { phrases, reps, repeat, notes } = read;
  const steps = phrases.flat();
  // A lone part with no time ("TFD") is the whole block.
  if (steps.length === 1 && isOpen(steps[0])) {
    return { steps: [{ ...steps[0], seconds: b.seconds }], loop: false, tail: [], notes };
  }
  if (steps.some(isOpen)) return null;
  const [pattern, ...rest] = phrases;
  const tail = rest.flat();
  if (repeat && timed(steps)) {
    // "2m push / 2m base repeat": a whole number of rounds, then the closing parts.
    const room = b.seconds - secs(tail);
    const one = secs(pattern);
    if (one <= 0 || room <= 0 || room % one !== 0) return null;
    const rounds = Array.from({ length: room / one }, () => pattern.map((s) => ({ ...s }))).flat();
    return { steps: [...rounds, ...tail], loop: false, tail: [], notes };
  }
  if (timed(steps)) {
    if (secs(steps) === b.seconds) return { steps, loop: false, tail: [], notes };
    // Paul (2026-12-20), rules for parts that run over the block:
    // - "Anything where removing the last walking recovery fixes it, do it": drop the final walk
    //   recovery, so the block ends on the effort.
    // - "Drop last base, as a rule": drop the last base (e.g. the 4th push goes straight into
    //   the closing all out).
    // - "Make it a rule" (all outs written back to back, "3x 1m all out"): when the block is
    //   short by a time that splits evenly between them, put that walk recovery between each.
    const spaced = recoverBetween(steps, b.seconds);
    if (spaced) return { steps: spaced, loop: false, tail: [], notes };
    const fixed = dropToFit(steps, b.seconds);
    if (fixed) return { steps: fixed, loop: false, tail: [], notes };
    // A lone pattern with no count ("30s push / 30s all out / 30s walk recovery") repeats in
    // whole rounds when that, less the last walk recovery or base, fills the block exactly.
    const one = secs(pattern);
    if (phrases.length === 1 && !reps && one > 0) {
      for (let rounds = 2; rounds * one <= b.seconds + one; rounds++) {
        const all = Array.from({ length: rounds }, () => pattern.map((s) => ({ ...s }))).flat();
        const fit = dropToFit(all, b.seconds);
        if (fit) return { steps: fit, loop: false, tail: [], notes };
      }
    }
    return null;
  }
  // Distance parts. With a count ("3x (0.4 mi push / …)") they run as written; otherwise the
  // first phrase repeats to fill the block and timed parts after it close the block.
  if (reps && !repeat) return { steps, loop: false, tail: [], notes };
  if (!timed(tail) || secs(tail) >= b.seconds) return null;
  return { steps: pattern, loop: true, tail, notes };
}

/** Puts an even walk recovery between back-to-back all outs when that fills the block exactly. */
function recoverBetween(steps: Step[], seconds: number): Step[] | null {
  const short = seconds - secs(steps);
  if (short <= 0) return null;
  // The one run of 2+ all outs in a row.
  const runs: [number, number][] = [];
  for (let i = 0; i < steps.length; i++) {
    let j = i;
    while (j + 1 < steps.length && steps[j + 1].effort === 'allout' && steps[i].effort === 'allout') j++;
    if (j > i) runs.push([i, j]);
    i = j;
  }
  if (runs.length !== 1) return null;
  const [from, to] = runs[0];
  const gaps = to - from;
  if (short % gaps !== 0) return null;
  const out: Step[] = [];
  steps.forEach((s, i) => {
    out.push(s);
    if (i >= from && i < to) out.push({ effort: 'walk', seconds: short / gaps });
  });
  return out;
}

/** Drops the final walk recovery, or else the last base, when that makes the parts fit exactly. */
function dropToFit(steps: Step[], seconds: number): Step[] | null {
  const over = secs(steps) - seconds;
  if (over <= 0) return null;
  const last = steps.at(-1)!;
  if (last.effort === 'walk' && last.seconds === over) return steps.slice(0, -1);
  const i = steps.map((s) => s.effort).lastIndexOf('base');
  if (i >= 0 && steps[i].seconds === over) return [...steps.slice(0, i), ...steps.slice(i + 1)];
  return null;
}

// ---- Running a guided block -------------------------------------------------------------

/** Progress through the current block's parts: when each finished part ended (active ms). */
export interface PartsRun {
  marks: number[];
  /** Index into marks at which the closing parts began. */
  tailFrom?: number;
}

export interface PartNow {
  /** Index in the list shown (parts, then closing parts); -1 when the parts are all done. */
  row: number;
  step: Step | null;
  /** Which time through the repeating parts, from 1. */
  round: number;
  inTail: boolean;
}

export function partNow(g: Guide, pr: PartsRun): PartNow {
  const k = pr.marks.length;
  const n = g.steps.length;
  if (pr.tailFrom !== undefined) {
    const j = k - pr.tailFrom;
    return j < g.tail.length
      ? { row: n + j, step: g.tail[j], round: 0, inTail: true }
      : { row: -1, step: null, round: 0, inTail: true };
  }
  if (g.loop) return { row: k % n, step: g.steps[k % n], round: Math.floor(k / n) + 1, inTail: false };
  return k < n ? { row: k, step: g.steps[k], round: 1, inTail: false } : { row: -1, step: null, round: 1, inTail: false };
}

/**
 * Move the parts along to active time t: timed parts end by themselves, and the closing parts
 * start when that much block time is left (cutting the current repeating part short).
 * blockStart and blockSeconds are the block's start (active ms) and length.
 */
export function advanceParts(g: Guide, pr: PartsRun, blockStart: number, blockSeconds: number, t: number): PartsRun {
  let cur = pr;
  const tailStart = blockStart + (blockSeconds - secs(g.tail)) * 1000;
  for (let guard = 0; guard < 500; guard++) {
    const now = partNow(g, cur);
    const start = cur.marks.at(-1) ?? blockStart;
    const partEnd = now.step?.seconds != null ? start + now.step.seconds * 1000 : Infinity;
    const enterTail = g.tail.length && cur.tailFrom === undefined ? tailStart : Infinity;
    const at = Math.min(partEnd, enterTail);
    if (at > t || at === Infinity) break;
    cur = at === enterTail && enterTail <= partEnd
      ? { marks: [...cur.marks, at], tailFrom: cur.marks.length + 1 }
      : { ...cur, marks: [...cur.marks, at] };
  }
  return cur;
}

export function guideRows(g: Guide): Step[] {
  return [...g.steps, ...g.tail];
}

export function stepSize(s: Step): string {
  if (s.miles !== undefined) return `${s.miles} mi`;
  const t = s.seconds ?? 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
