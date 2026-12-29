// The exercise animation, the same in every module (Paul, 2026-12-29, "best of both worlds"):
// Show GIF opens it full screen; closing that leaves it below the button, inside the card, where a
// tap opens it full screen again. No Hide GIF (Paul): it stays below until the next exercise.
// GIFs load online unless built in.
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

/** The animation itself, or why it can't show. */
function Frame({ title, url, match, shows, failed, onFail }: GifPanelProps & { failed: boolean; onFail: () => void }) {
  const online = useOnline();
  const local = match === 'drawing';
  return (
    <>
      {!url && <p>No animation yet</p>}
      {url && !local && (!online || failed) && <p>The animation needs a connection.</p>}
      {url && (local || (online && !failed)) && <img src={url} alt={`Animation: ${local ? title : shows ?? title}`} onError={onFail} />}
    </>
  );
}

/** Show GIF: full screen, then kept below the button. */
export function GifPanel(props: GifPanelProps) {
  const { title, url, match = 'same', shows } = props;
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const failed = failedUrl === url;
  const panel = useRef<HTMLDivElement>(null);
  // Back from full screen: scroll just far enough to show the animation below the button.
  useEffect(() => { if (open && !full) panel.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, [open, full]);
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [full]);
  const frame = <Frame {...props} match={match} failed={failed} onFail={() => setFailedUrl(url ?? null)} />;
  const note = match === 'close' && shows ? <p className="wo-gif-note">Close match: shows {shows}.</p> : null;
  return (
    <>
      <button className="wo-outline" onClick={() => { setOpen(true); setFull(true); }}>{play}Show GIF</button>
      {open && (
        <div className="wo-gif-panel" ref={panel}>
          <button className="wo-gif-frame" aria-label={`Show ${title} full screen`} onClick={() => setFull(true)}>{frame}</button>
          {note}
        </div>
      )}
      {full && (
        <div className="wo-gif" role="dialog" aria-modal="true" aria-label={`${title} animation`} onClick={() => setFull(false)}>
          <h2>{title}</h2>
          <div className="wo-gif-frame">{frame}</div>
          {note}
          <button className="wo-gif-close" onClick={() => setFull(false)}>Close</button>
        </div>
      )}
    </>
  );
}
