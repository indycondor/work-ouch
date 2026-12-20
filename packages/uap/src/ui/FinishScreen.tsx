// Workout over: what was done, then Save (logs it to the calendar), Back (undoes End) or Discard.
import { useState } from 'react';
import { MODULES, ModuleHeader, useSession } from '@work-ouch/shell';
import { completionTitle } from '../domain/program';
import { loggedExercises, type ActiveRun } from '../domain/walk';
import type { Workout } from '../domain/types';

interface Props {
  workout: Workout;
  run: ActiveRun;
  onSave: (groupId: string, uid: string) => void;
  onUndo: () => void;
  onDiscard: () => void;
}

export function FinishScreen({ workout: w, run, onSave, onUndo, onDiscard }: Props) {
  const { user, groupId } = useSession();
  const [confirm, setConfirm] = useState(false);
  const logged = loggedExercises(w, run);
  const min = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return (
    <>
      <ModuleHeader module="uap" title="Workout done 💪🏽" />
      <main>
        <p className="uap-meta">{completionTitle(w, run.week)} · {min} min</p>
        {run.continueHere && <p className="card">Saving also moves the program to this phase and week, starting today.</p>}
        {logged.length > 0 && (
          <ul className="uap-summary">
            {logged.map((e) => (
              <li key={e.name}><strong>{e.name}</strong>: {e.sets.map((s) => (s.weight !== null || s.reps !== null ? `${s.weight ?? '–'}×${s.reps ?? '–'}` : '✓')).join(', ')}</li>
            ))}
          </ul>
        )}
        <div className="uap-final-actions">
          <button className="btn" style={{ background: MODULES.uap.strong, color: '#fff' }} onClick={() => onSave(groupId, user.uid)}>Save workout</button>
          <button className="btn secondary" onClick={onUndo}>‹ Back to the workout</button>
          {confirm ? (
            <span className="uap-confirm">Discard this workout? <button className="btn secondary" onClick={onDiscard}>Discard</button>
              <button className="btn secondary" onClick={() => setConfirm(false)}>Keep</button></span>
          ) : (
            <button className="btn secondary" onClick={() => setConfirm(true)}>Discard</button>
          )}
        </div>
      </main>
    </>
  );
}
