// The full-screen exercise animation, the same in every module (Paul, 2026-12-29: open it in the app,
// not in a new window). GIFs load online unless built in; tap anywhere, Close or Escape to close.
import { useEffect, useState } from 'react';
import { useOnline } from './useOnline';

export interface GifViewerProps {
  title: string;
  url?: string;
  /** 'drawing': built into the app, works offline. 'close': a close variant, named in `shows`. */
  match?: 'same' | 'close' | 'drawing';
  shows?: string;
  onClose: () => void;
}

export function GifViewer({ title, url, match = 'same', shows, onClose }: GifViewerProps) {
  const online = useOnline();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const local = match === 'drawing';
  return (
    <div className="wo-gif" role="dialog" aria-modal="true" aria-label={`${title} animation`} onClick={onClose}>
      <h2>{title}</h2>
      <div className="wo-gif-frame">
        {!url && <p>No animation yet</p>}
        {url && !local && (!online || failed) && <p>The animation needs a connection.</p>}
        {url && (local || (online && !failed)) && <img src={url} alt={`Animation: ${local ? title : shows ?? title}`} onError={() => setFailed(true)} />}
      </div>
      {match === 'close' && shows && <p className="wo-gif-note">Close match: shows {shows}.</p>}
      <button className="wo-gif-close" onClick={onClose}>Close</button>
    </div>
  );
}
