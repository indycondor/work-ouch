// Workout over, in the shared Strength layout: the numbers and each block's time, then Save (logs a
// HIIT workout), Back to the workout (undoes End, or the last block once it's all done) or Discard.
import { FinishActions, ModuleHeader, Summary, modStyle } from '@work-ouch/shell';
import type { Workout } from '../domain/parse';
import { clock, type ActiveRun } from '../domain/run';
import { dayLabel, title } from '../domain/library';
import { blockLabel } from '../domain/moves';

interface Props { workout: Workout; run: ActiveRun; total: number; onSave: () => void; onUndo: () => void; onDiscard: () => void }

export function FinishScreen({ workout: w, run, total, onSave, onUndo, onDiscard }: Props) {
  const done = run.marks.length;
  return (
    <>
      <ModuleHeader module="hiit" title={done === w.blocks.length ? 'Workout done' : 'Ending early'} />
      <main className="wo-screen" style={modStyle('hiit')}>
        <Summary rows={[
          ['Workout', `${dayLabel(w.day)} · ${title(w)}`],
          ['Time', clock(total)],
          ['Blocks done', `${done} of ${w.blocks.length}`],
          ...run.marks.map((m, i): [string, string] => [blockLabel(w, i), clock(m - (run.marks[i - 1] ?? 0))]),
        ]} />
        <FinishActions canSave={done > 0 || total >= 60000} hint="Save adds it to your calendar as HIIT." onSave={onSave} onBack={onUndo} onDiscard={onDiscard} />
      </main>
    </>
  );
}
