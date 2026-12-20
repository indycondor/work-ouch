// Workout over: total time and each block's time, then Save (logs a HIIT workout) or Discard.
import { useState } from 'react';
import { MODULES, ModuleHeader } from '@work-ouch/shell';
import type { Workout } from '../domain/parse';
import { clock, type ActiveRun } from '../domain/run';
import { title } from '../domain/library';

interface Props { workout: Workout; run: ActiveRun; onSave: () => void; onUndo: () => void; onDiscard: () => void }

export function FinishScreen({ workout: w, run, onSave, onUndo, onDiscard }: Props) {
  const [confirm, setConfirm] = useState(false);
  const total = run.marks.at(-1) ?? 0;
  return (
    <>
      <ModuleHeader module="hiit" title="Workout done 💪🏽" />
      <main>
        <div className="hi-final">
          <p className="muted">{title(w)}</p>
          <p className="hi-final-time">{clock(total)}</p>
        </div>
        <ol className="hi-blocks compact">
          {w.blocks.map((b, i) => (
            <li key={i}>
              <div className="hi-block-head"><span>{b.name}</span><span>{clock(run.marks[i] - (run.marks[i - 1] ?? 0))}</span></div>
            </li>
          ))}
        </ol>
        <div className="hi-actions">
          <button className="btn" style={{ background: MODULES.hiit.strong, color: '#fff' }} onClick={onSave}>Save workout</button>
          <button className="btn secondary" onClick={onUndo}>‹ Back to the last block</button>
          {confirm ? (
            <span className="hi-confirm">Discard this workout? <button className="btn secondary" onClick={onDiscard}>Discard</button>
              <button className="btn secondary" onClick={() => setConfirm(false)}>Keep</button></span>
          ) : (
            <button className="btn secondary" onClick={() => setConfirm(true)}>Discard</button>
          )}
        </div>
      </main>
    </>
  );
}
