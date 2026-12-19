// Exercise pictures, one PNG per picture key (kot-tib-1.png …). Which set (photos or
// cartoons) is decided by the one-line switch in style.ts.
import { files } from './style';

/** Which set the switch picked: 'real' or 'cartoon'. */
export const PICTURE_STYLE = Object.keys(files)[0]?.split('/')[1] ?? 'none';

/** Picture key → URL of its PNG in the chosen set. */
export const PICTURES: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -4), url]),
);
