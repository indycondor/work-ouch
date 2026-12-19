import { useState } from 'react';
import type { Photo } from '../domain/library';

interface Props {
  photos: Photo[];
  /** Imported photo data, by key. Photos not imported yet are left out. */
  data: Record<string, string>;
}

/** A swipeable row of exercise photos; tap one to see it full screen. */
export function PhotoStrip({ photos, data }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const shown = photos.filter((p) => data[p.key]);
  if (shown.length === 0) return null;
  const big = open === null ? null : shown[open];

  return (
    <>
      <div className="pt-photos">
        {shown.map((p, i) => (
          <button className="pt-photo" key={p.key + i} onClick={() => setOpen(i)} aria-label={`Show larger: ${p.caption}`}>
            <img src={data[p.key]} alt={p.caption} />
            <span>{p.caption}</span>
          </button>
        ))}
      </div>
      {big && (
        <div className="pt-lightbox" role="dialog" aria-label={big.caption} onClick={() => setOpen(null)}>
          <img src={data[big.key]} alt={big.caption} />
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
