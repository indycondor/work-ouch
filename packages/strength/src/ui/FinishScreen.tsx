// Workout over (BRD §6): summary, then Save (logs it as Strength), Back to the workout (undoes End), or Discard.
import { useState } from 'react';
import { ModuleHeader } from '@work-ouch/shell';
import { setupTitle } from '../domain/build';
import { blocksCompleted, canSave, type ActiveRun } from '../domain/run';
import { clock } from './BlockScreen';

interface Props { run: ActiveRun; onSave: () => void; onBackToWorkout: () => void; onDiscard: () => void }

export function FinishScreen({ run, onSave, onBackToWorkout, onDiscard }: Props) {
  const [confirm, setConfirm] = useState(false);
  const total = run.workout.blocks.length;
  const done = blocksCompleted(run);
  const ok = canSave(run);
  return (
    <>
      <ModuleHeader module="strength" title={done === total ? 'Workout done' : 'Ending early'} />
      <main className="st-finish">
        <div className="st-summary">
          <div><span>Workout</span><b>{setupTitle(run.workout.setup)}</b></div>
          <div><span>Time</span><b>{clock(Date.now() - (run.startedAt ?? Date.now()))}</b></div>
          <div><span>Blocks done</span><b>{done} of {total}</b></div>
        </div>
        <p className="st-hint center">{ok ? 'Save adds it to your calendar as Strength.' : 'Nothing done yet, so there is nothing to save.'}</p>
        <button className="st-primary" disabled={!ok} onClick={onSave}>Save</button>
        <button className="st-outline" onClick={onBackToWorkout}>‹ Back to the workout</button>
        {confirm ? (
          <p className="st-confirm">Discard this workout?
            <button className="st-link danger" onClick={onDiscard}>Discard</button>
            <button className="st-link" onClick={() => setConfirm(false)}>Keep</button>
          </p>
        ) : (
          <button className="st-link muted-btn" onClick={() => setConfirm(true)}>Discard</button>
        )}
      </main>
    </>
  );
}
