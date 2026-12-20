// Exercise library (BRD §7): one entry per exercise with its GIF or page link and a video link.
// src/data/library.json is built from the BRD by scripts/build-library.py; cues are our own (data/cues.ts).
import data from '../data/library.json';
import { CUES } from '../data/cues';
import { norm } from './norm';

export { norm };

export interface Media {
  /** gif: the animation itself; page: a page that has it. */
  kind: 'gif' | 'page';
  url: string;
  /** same exercise, or a close variant (what it shows is in `shows`). */
  match: 'same' | 'close';
  shows: string;
}

export interface LibraryEntry {
  name: string;
  group: 'lower' | 'upper' | 'core' | 'plyometric' | 'saq';
  aliases?: string[];
  media?: Media;
  video?: { url: string; confirmed: boolean };
}

export const LIBRARY = data as LibraryEntry[];

const INDEX = new Map<string, LibraryEntry>();
for (const e of LIBRARY) {
  for (const n of [e.name, ...(e.aliases ?? [])]) INDEX.set(norm(n), e);
}

export function lookup(name: string): LibraryEntry | undefined {
  return INDEX.get(norm(name));
}

/** Our short cue for an exercise, if we have one. */
const CUE_INDEX = new Map(CUES.map(([n, cue]) => [norm(n), cue]));

export function cueFor(name: string): string | undefined {
  const entry = lookup(name);
  return CUE_INDEX.get(norm(name)) ?? (entry ? CUE_INDEX.get(norm(entry.name)) : undefined);
}

/** The library's video link, or a YouTube search for the name. */
export function videoFor(name: string): { url: string; confirmed: boolean } {
  return lookup(name)?.video ?? {
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} exercise`).replace(/%20/g, '+')}`,
    confirmed: false,
  };
}
