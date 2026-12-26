// Floor blocks as exercise rows, like Strength's A1/A2 (Paul, 2026-12-26): a block's text such as
// "12 recip. shoulder press, recip. rows, 4 each swing lunge, 12 deadbug" becomes A1 Recip. shoulder
// press · 12, A2 Recip. rows · 12, A3 Swing lunge · 4 each, A4 Deadbug · 12. A rep count carries
// forward to the moves after it until another one is given. Format lines ("circuit", "supersets") and
// extras ("+ 200m row buy-in", "30s squat hold finisher") stay as notes. Anything that doesn't read
// cleanly returns null and the block keeps its text, so the app never guesses.
import type { Block } from './parse';

export interface Move { name: string; dose: string }
/** `groups` lists where each group of moves starts (always 0 first): one block, one clock, two or more
 * groups done in turn, like the gym screen's "complete 2 rounds" then "repeat until time is up". */
export interface Moves { moves: Move[]; notes: string[]; groups: number[] }

/** Words that mean a piece is about how the block runs, not a move. */
const NOT_A_MOVE = /\b(then|rounds?|sets?|reps|rest|amrap|total|buy-?ins?|buy-?outs?|finisher|circuits?|supersets?|parts?|blocks?|drop|cluster|ending|includes|starting|choice|or|OR|ladder|each side|minutes?|work|recovery|rec|optional|opt|track|strokes|spm|build|repeat|remaining|until|per|caps|load|burn|xplode|construct|combos?|complex|versions?|challenge|warm-up|choice|member|take-away|anchor)\b|[:;=→]|\bB\d\b|\bR\d/i;
/** An extra that rides along with the moves: a row, a buy-in or buy-out, a finisher. */
const EXTRA = /\b\d+(?:\.\d+)?m\b[^,]*\brow\b|\bbuy-?(?:in|out)\b|\bfinisher\b|-stroke row|^opt\b/i;
/** A line about how the block runs: "circuit", "2 rounds back-to-back, repeat or row", "load & xplode". */
const FORMAT = /\b(rounds?|back-to-back|repeat|circuits?|supersets?|parts?|each|add-on|ladder|tabata|emom|amrap)\b/i;
/** A piece that's only a describing word from a slash ("one-knee/tall-kneeling press"). */
const MODIFIER = /^[\w]+-(knee|arm|leg|grip|kneeling|stance|bench|band|loaded)$|^(kneeling|tall-kneeling|standing|seated|alternating|single|double|heavy|light|slow|regular|normal|front|lateral|side|reverse|upright|TRX|BOSU|DB|KB|BW|band|mini-band)$/i;
const DOSE = /^(\d+(?:-\d+)?(?:\/\d+)*(?:\s+each)?|\d+(?:\.\d+)?s(?:\s+each)?|\d+(?:\.\d+)?m(?!\w)|:\d\d)\s+/i;
const NAME = /^[A-Za-z][A-Za-z0-9 '.\-&()/\u2215]*$/;

/** Splits on a separator outside parentheses. */
function splitTop(s: string, sep: RegExp): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (depth < 0) return [];
    const rest = s.slice(i);
    const m = depth === 0 ? rest.match(sep) : null;
    if (m && m.index === 0) { out.push(cur); cur = ''; i += m[0].length - 1; continue; }
    cur += ch;
  }
  if (depth !== 0) return [];
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const doseLabel = (d: string) => d.replace(/^(\d+(?:\.\d+)?)s\b/i, '$1 s').replace(/^(\d+(?:\.\d+)?)m$/i, '$1 min').replace(/^:(\d\d)$/, '$1 s');

/** A short line with no list in it: how the block runs ("circuit", "supersets", "360 core"). */
function isFormat(line: string): boolean {
  if (!/[,/+]/.test(line) && words(line) <= 4 && (!DOSE.test(line + ' ') || /^360\b/.test(line))) return true;
  return words(line) <= 7 && FORMAT.test(line) && !/,\s*\d/.test(line) && !/\d+\s+each\b/.test(line);
}

/** One list of moves ("12 A, B, 4 each C"), or null if any piece isn't a clean move. */
function readList(seg: string, carry: { dose: string }): Move[] | null {
  // Keep one-letter pairs together: "S/L hold" (single-leg), "(L/R)".
  seg = seg.replace(/\b([A-Za-z])\/([A-Za-z])\b/g, '$1\u2215$2');
  const items = splitTop(seg, /^\s*(,|\s\/\s|\s&\s|\/(?=[A-Za-z]))\s*/);
  if (items.length === 0) return null;
  const out: Move[] = [];
  for (const raw of items) {
    let item = raw.replace(/^&\s*/, '').trim();
    const d = item.match(DOSE);
    if (d) { carry.dose = doseLabel(d[1].trim()); item = item.slice(d[0].length).trim(); }
    if (!item || !NAME.test(item) || NOT_A_MOVE.test(item) || words(item) > 7) return null;
    if (/^x\d/i.test(item) || /\b\d+(?:\.\d+)?s\b/.test(item) || /\([^)]*\d+[sm]\b[^)]*\)/.test(item)) return null;
    // "400m row": metres, not minutes.
    if (/\brow\b/i.test(item) && /^\d+(?:\.\d+)? min$/.test(carry.dose)) carry.dose = carry.dose.replace(' min', 'm');
    if (/^(each|left|right|in|out|up|down|L|R)$/i.test(item) || /^each\b/i.test(item) || MODIFIER.test(item) || /^add\b/i.test(item)) return null;
    out.push({ name: cap(item.replace(/\u2215/g, '/')), dose: carry.dose });
  }
  return out;
}

export function readMoves(lines: string[]): Moves | null {
  const moves: Move[] = [];
  const notes: string[] = [];
  const groups = [0];
  // A run-on joining two lists with "&" is two groups (Paul, 2026-12-26):
  // "shoulder press/sit-to-stand/bird dog row & curls/lateral lunge/single-arm deadlift".
  // A pair of single moves ("press to stand & lateral lunge to curl") stays one group.
  const expanded: { text: string; newGroup: boolean }[] = [];
  for (const line of lines) {
    const l = line.trim().replace(/\s+/g, ' ');
    const parts = isFormat(l) ? [l] : splitTop(l, /^\s&\s/);
    const grouped = parts.length > 1 && parts.every((p) => /[/,]/.test(p.replace(DOSE, '').replace(/\([^)]*\)/g, '')));
    (grouped ? parts : [l]).forEach((text, k) => expanded.push({ text, newGroup: grouped && k > 0 }));
  }
  for (const { text: l, newGroup } of expanded) {
    if (!l) continue;
    if (newGroup && moves.length > 0) groups.push(moves.length);
    if (isFormat(l)) { notes.push(l); continue; }
    const carry = { dose: '' };
    // "core burnout (thumbs-up Y, side planks, double crunch)": the name is a note, the list is the moves.
    const wrapped = l.match(/^([^(),]+?)\s*\(([^()]*,[^()]*)\)$/);
    if (wrapped) notes.push(wrapped[1].trim());
    const segs = splitTop(wrapped ? wrapped[2] : l, /^\s\+\s/);
    if (segs.length === 0) return null;
    let got = 0;
    for (const seg of segs) {
      if (EXTRA.test(seg) && /\d/.test(seg) && words(seg) <= 6) { notes.push(`+ ${seg}`); continue; }
      if (/\bfinisher\b/i.test(seg) && words(seg) <= 6) { notes.push(seg); continue; }
      const list = readList(seg, carry);
      if (!list) return null;
      moves.push(...list);
      got += list.length;
    }
  }
  if (moves.length === 0) return null;
  return { moves, notes, groups: groups.filter((g, k) => k === 0 || g < moves.length) };
}

const cache = new WeakMap<Block, Moves | null>();

/** The block's moves, for floor blocks that read cleanly; null keeps the text. */
export function blockMoves(b: Block): Moves | null {
  if (b.station !== 'floor') return null;
  if (!cache.has(b)) cache.set(b, readMoves(b.lines));
  return cache.get(b) ?? null;
}

/** Block letter by its place in the workout: A, B, C… */
export const blockLetter = (i: number) => String.fromCharCode(65 + i);

/** "Block A · Floor" for a workout with stations, "Block A" for one without. */
export function blockLabel(w: { blocks: Block[] }, i: number): string {
  const b = w.blocks[i];
  const first = b.name.split(' · ')[0];
  const station = /^(Floor|Tread|Row|Tread\/Row)$/.test(first) ? first : '';
  return `Block ${blockLetter(i)}${station ? ` · ${station}` : ''}`;
}

