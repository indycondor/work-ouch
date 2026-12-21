// Workout over, in the shared Strength layout: the numbers, what was lifted, then Save (logs it to
// the calendar), Back to the workout (undoes End) or Discard.
import { FinishActions, ModuleHeader, Summary, modStyle, useSession, workoutClock } from '@work-ouch/shell';
import { completionTitle } from '../domain/program';
import { blockDone, loggedExercises, setsDone, steps, type ActiveRun } from '../domain/walk';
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
  const logged = loggedExercises(w, run);
  const list = steps(w, run.week);
  const done = list.filter((s) => blockDone(run, s)).length;
  const anySet = list.some((s) => s.items.some(({ index }) => setsDone(run, index) > 0));
  return (
    <>
      <ModuleHeader module="uap" title={done === list.length ? 'Workout done' : 'Ending early'} />
      <main className="wo-screen" style={modStyle('uap')}>
        <Summary rows={[
          ['Workout', completionTitle(w, run.week).replace(/^UAP · /, '')],
          ['Time', workoutClock(Date.now() - run.startedAt)],
          ['Blocks done', `${done} of ${list.length}`],
        ]} />
        {logged.length > 0 && (
          <ul className="uap-summary">
            {logged.map((e) => (
              <li key={e.name}><strong>{e.name}</strong>: {e.sets.map((s) => (s.weight !== null || s.reps !== null ? `${s.weight ?? '–'}×${s.reps ?? '–'}` : '✓')).join(', ')}</li>
            ))}
          </ul>
        )}
        {run.continueHere && <p className="card">Saving also moves the program to this phase and week, starting today.</p>}
        <FinishActions canSave={anySet || logged.length > 0} hint="Save adds it to your calendar as UAP."
          onSave={() => onSave(groupId, user.uid)} onBack={onUndo} onDiscard={onDiscard} />
      </main>
    </>
  );
}
