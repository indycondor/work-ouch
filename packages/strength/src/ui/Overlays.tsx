// Small shared pieces: the top bar for inner screens, the full-screen GIF, and the max editor.
import { useEffect, useRef, useState } from 'react';
import { useOnline } from '@work-ouch/shell';
import { nameOf } from '../domain/build';
import { exerciseById, gifFor } from '../domain/library';
import { parseLb } from '../domain/maxes';

export function TopBar({ title, subtitle, onBack, backLabel }: { title: string; subtitle?: string; onBack: () => void; backLabel: string }) {
  return (
    <header className="st-topbar">
      <button className="st-back" onClick={onBack} aria-label={backLabel}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    </header>
  );
}

/** The exercise's animated GIF, loaded online (not built into the app: BRD §8, Q7). Tap to close. */
export function GifOverlay({ exerciseId, onClose }: { exerciseId: string; onClose: () => void }) {
  const gif = gifFor(exerciseId);
  const online = useOnline();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="st-gif" role="dialog" aria-modal="true" aria-label={`${nameOf(exerciseId)} animation`} onClick={onClose}>
      <h2>{nameOf(exerciseId)}</h2>
      <div className="st-gif-frame">
        {!gif && <p>No animation yet</p>}
        {gif && gif.match !== 'drawing' && (!online || failed) && <p>The animation needs a connection.</p>}
        {gif && (gif.match === 'drawing' || (online && !failed)) && <img src={gif.url} alt={gif.match === 'drawing' ? `Animation: ${nameOf(exerciseId)}` : `Animation: ${gif.shows}`} onError={() => setFailed(true)} />}
      </div>
      {gif?.match === 'close' && <p className="st-gif-note">Close match: shows {gif.shows}.</p>}
      <button className="st-gif-close" onClick={onClose}>Close</button>
    </div>
  );
}

/** Edit one current max (BRD §5a). Saves right away; an empty box clears it. */
export function MaxSheet({ exerciseId, current, onSave, onClose }: { exerciseId: string; current?: number; onSave: (lb: number | null) => void; onClose: () => void }) {
  const [text, setText] = useState(current != null ? String(current) : '');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <form className="sheet st-max-sheet" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSave(parseLb(text)); }}>
        <p className="muted">Current max</p>
        <h2>{nameOf(exerciseId)}</h2>
        <label htmlFor="st-max-in" className="muted">Heaviest weight at the normal reps (lb). {/cable|pulley/i.test(exerciseById(exerciseId)?.equipment ?? '') ? 'The weight on the stack.' : 'One dumbbell or kettlebell.'}</label>
        <input id="st-max-in" ref={input} type="number" inputMode="decimal" min="0" step="0.5" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="st-two">
          <button type="button" className="st-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="st-primary">Save</button>
        </div>
        {current != null && <button type="button" className="st-link danger" onClick={() => onSave(null)}>Clear max</button>}
      </form>
    </div>
  );
}
