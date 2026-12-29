// The new-max celebration (Paul, 2026-12-29), shared by Strength and UAP: a banner with a short
// confetti burst and a buzz, the old and new weight, and Undo. Goes away by itself.
import { useEffect } from 'react';
import type { MODULES } from './modules';

type ModuleId = keyof typeof MODULES;
import { modStyle } from './Workout';

export interface NewMaxNews { name: string; lb: number; was: number }

export function NewMax({ module, news, onUndo, onDone }: { module: ModuleId; news: NewMaxNews; onUndo: () => void; onDone: () => void }) {
  useEffect(() => {
    navigator.vibrate?.([60, 40, 60, 40, 160]);
    const t = window.setTimeout(onDone, 6000);
    return () => window.clearTimeout(t);
  }, [news, onDone]);
  return (
    <div className="wo-newmax" role="status" aria-live="polite" style={modStyle(module)}>
      <div className="wo-confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, k) => <i key={k} style={{ ['--k' as string]: k }} />)}</div>
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
      </svg>
      <div className="wo-newmax-text">
        <b>New max! {news.lb} lb</b>
        <span>{news.name} · was {news.was} lb</span>
      </div>
      <button onClick={onUndo}>Undo</button>
    </div>
  );
}
