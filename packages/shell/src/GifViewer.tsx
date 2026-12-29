// The exercise animation, the same in every module. Show GIF opens it right below the button, inside
// the card, and the button becomes Hide GIF (Paul, 2026-12-29). GIFs load online unless built in.
import { useEffect, useRef, useState } from 'react';
import { useOnline } from './useOnline';

export interface GifPanelProps {
  title: string;
  url?: string;
  /** 'drawing': built into the app, works offline. 'close': a close variant, named in `shows`. */
  match?: 'same' | 'close' | 'drawing';
  shows?: string;
}

const play = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;

/** The Show GIF / Hide GIF button with the animation opening below it. */
export function GifPanel({ title, url, match = 'same', shows }: GifPanelProps) {
  const [open, setOpen] = useState(false);
  const online = useOnline();
  const [failed, setFailed] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Opening scrolls just far enough to show the whole animation.
  useEffect(() => { if (open) panel.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, [open]);
  const local = match === 'drawing';
  const broken = failed === url;
  return (
    <>
      <button className="wo-outline" aria-expanded={open} onClick={() => setOpen(!open)}>{play}{open ? 'Hide GIF' : 'Show GIF'}</button>
      {open && (
        <div className="wo-gif-panel" ref={panel}>
          <div className="wo-gif-frame">
            {!url && <p>No animation yet</p>}
            {url && !local && (!online || broken) && <p>The animation needs a connection.</p>}
            {url && (local || (online && !broken)) && <img src={url} alt={`Animation: ${local ? title : shows ?? title}`} onError={() => setFailed(url)} />}
          </div>
          {match === 'close' && shows && <p className="wo-gif-note">Close match: shows {shows}.</p>}
        </div>
      )}
    </>
  );
}
