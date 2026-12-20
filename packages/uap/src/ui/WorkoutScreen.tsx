// One workout for one week: every step with its dose, then Start.
import { MODULES, ModuleHeader } from '@work-ouch/shell';
import { phaseOf } from '../domain/program';
import { doseLabel, historyFor, steps, type UapLog } from '../domain/walk';
import type { Workout } from '../domain/types';
import { Cue, ExerciseLinks } from './ExerciseInfo';

interface Props { workout: Workout; week: number; logs: UapLog[]; onBack: () => void; onStart: () => void }

export function WorkoutScreen({ workout: w, week, logs, onBack, onStart }: Props) {
  const phase = phaseOf(w.id);
  const list = steps(w, week);
  return (
    <>
      <ModuleHeader module="uap" onBack={onBack} backLabel="UAP" title={w.name} />
      <main className="uap-ready">
        <p className="uap-meta">{phase?.name} · Week {week}</p>
        {w.notes?.map((n) => <p key={n} className="muted uap-note">{n}</p>)}
        <ol className="uap-steps">
          {list.map((s) => (
            <li key={s.letter}>
              {s.items.map(({ item, dose }) => {
                const last = historyFor(logs, item.name)[0];
                return (
                  <div key={item.slot + item.name} className="uap-item">
                    <div className="uap-item-head"><strong>{item.slot}. {item.name}</strong></div>
                    <p className="uap-dose">{doseLabel(dose)}{item.tempo ? ` · tempo ${item.tempo}` : ''}</p>
                    {item.note && <p className="uap-cue">{item.note}</p>}
                    <Cue name={item.name} />
                    {last && <p className="muted uap-last">Last time ({last.date}): {last.sets.map((x) => `${x.weight ?? '–'}×${x.reps ?? '–'}`).join(', ')}</p>}
                    <ExerciseLinks name={item.name} />
                  </div>
                );
              })}
            </li>
          ))}
        </ol>
        {list.length === 0 && <p className="muted">Nothing in this workout for week {week}.</p>}
      </main>
      <div className="uap-start-bar">
        <button className="btn" style={{ background: MODULES.uap.strong, color: '#fff' }} disabled={list.length === 0} onClick={onStart}>Start workout</button>
      </div>
    </>
  );
}
