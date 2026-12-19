import { useState } from 'react';
import type { Picture } from '../domain/library';
import { PICTURES } from '../pictures';

/** URL of one of our drawings (a PNG in src/pictures, cached for offline use). */
export function pictureUrl(key: string): string | undefined {
  return PICTURES[key];
}

/** A swipeable row of exercise drawings; tap one to see it full screen. */
export function PictureStrip({ pictures }: { pictures: Picture[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const shown = pictures.filter((p) => PICTURES[p.key]);
  if (shown.length === 0) return null;
  const big = open === null ? null : shown[open];

  return (
    <>
      <div className="pt-photos">
        {shown.map((p, i) => (
          <button className="pt-photo" key={p.key + i} onClick={() => setOpen(i)} aria-label={`Show larger: ${p.caption}`}>
            <img src={pictureUrl(p.key)} alt={p.caption} />
            <span>{p.caption}</span>
          </button>
        ))}
      </div>
      {big && (
        <div className="pt-lightbox" role="dialog" aria-label={big.caption} onClick={() => setOpen(null)}>
          <img src={pictureUrl(big.key)} alt={big.caption} />
          <p>{big.caption}</p>
          <div className="pt-lightbox-nav" onClick={(e) => e.stopPropagation()}>
            <button className="btn secondary" disabled={open === 0} onClick={() => setOpen(open! - 1)}>‹ Prev</button>
            <button className="btn secondary" onClick={() => setOpen(null)}>Close</button>
            <button className="btn secondary" disabled={open === shown.length - 1} onClick={() => setOpen(open! + 1)}>Next ›</button>
          </div>
        </div>
      )}
    </>
  );
}
