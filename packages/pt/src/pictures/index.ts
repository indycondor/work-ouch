// Our own cartoon drawings as PNG files, one per picture key (kot-tib-1.png …).
// Made by drawings/make.mjs; never third-party photos (this repo and the site are public).
const files = import.meta.glob('./*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Picture key → URL of its PNG. */
export const PICTURES: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(2, -4), url]),
);
