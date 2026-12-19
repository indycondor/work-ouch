// Photo packs: exercise photos from Paul's own copy of a program, imported into his
// private data (groups/{gid}/ptPhotos). They are never committed or bundled: the repo
// and the hosted app are public, and the photos are someone else's copyrighted work.

export const PACK_FORMAT = 'work-ouch-pt-images';
const MIMES = new Set(['image/webp', 'image/jpeg', 'image/png']);
/** Base64 length that keeps one Firestore document under its 1 MiB limit. */
const MAX_DATA = 900_000;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

export interface PackPhoto { key: string; mime: string; data: string }

export type ParsedPack =
  | { ok: true; photos: PackPhoto[]; skipped: number }
  | { ok: false; error: string };

/** Checks a pack file's text. Only keys the library knows are kept; anything odd is skipped. */
export function parsePack(text: string, allowed: Set<string>): ParsedPack {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: 'That file isn’t a photo pack.' }; }
  const pack = raw as { format?: unknown; images?: unknown };
  if (pack?.format !== PACK_FORMAT || !Array.isArray(pack.images)) return { ok: false, error: 'That file isn’t a photo pack.' };
  const photos: PackPhoto[] = [];
  let skipped = 0;
  for (const item of pack.images as Partial<PackPhoto>[]) {
    const { key, mime, data } = item ?? {};
    if (typeof key === 'string' && allowed.has(key) && typeof mime === 'string' && MIMES.has(mime)
      && typeof data === 'string' && data.length <= MAX_DATA && BASE64.test(data)) {
      photos.push({ key, mime, data });
    } else {
      skipped++;
    }
  }
  if (photos.length === 0) return { ok: false, error: 'No photos in that file match these exercises.' };
  return { ok: true, photos, skipped };
}
