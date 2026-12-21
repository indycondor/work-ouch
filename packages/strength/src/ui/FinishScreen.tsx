// Workout over (BRD §6): summary, then Save (logs it as Strength), Back to the workout (undoes End), or Discard.
import { FinishActions, ModuleHeader, Summary, modStyle, workoutClock } from '@work-ouch/shell';
import { setupTitle } from '../domain/build';
import { blocksCompleted, canSave, type ActiveRun } from '../domain/run';

interface Props { run: ActiveRun; onSave: () => void; onBackToWorkout: () => void; onDiscard: () => void }

export function FinishScreen({ run, onSave, onBackToWorkout, onDiscard }: Props) {
  const total = run.workout.blocks.length;
  const done = blocksCompleted(run);
  return (
    <>
      <ModuleHeader module="strength" title={done === total ? 'Workout done' : 'Ending early'} />
      <main className="wo-screen" style={modStyle('strength')}>
        <Summary rows={[
          ['Workout', setupTitle(run.workout.setup)],
          ['Time', workoutClock(Date.now() - (run.startedAt ?? Date.now()))],
          ['Blocks done', `${done} of ${total}`],
        ]} />
        <FinishActions canSave={canSave(run)} hint="Save adds it to your calendar as Strength." onSave={onSave} onBack={onBackToWorkout} onDiscard={onDiscard} />
      </main>
    </>
  );
}
