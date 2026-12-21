// One workout for one week, laid out like Strength (Paul, 2026-12-21): each block (A1 and A2
// together are block A) as a card with its exercises and doses, then Begin.
import { MODULES, ModuleHeader } from '@work-ouch/shell';
import { phaseOf } from '../domain/program';
import { historyFor, secLabel, steps, type UapLog } from '../domain/walk';
import type { Workout } from '../domain/types';

interface Props { workout: Workout; week: number; logs: UapLog[]; onBack: () => void; onStart: () => void }

export function WorkoutScreen({ workout: w, week, logs, onBack, onStart }: Props) {
  const phase = phaseOf(w.id);
  const list = steps(w, week);
  return (
    <>
      <ModuleHeader module="uap" onBack={onBack} backLabel="UAP" title={w.name} />
      <main className="uap-ready">
        <div className="uap-label-row">
          <h2 className="uap-h2">{phase?.name} · Week {week}</h2>
          <span className="muted">{list.length} {list.length === 1 ? 'block' : 'blocks'}</span>
        </div>
        {w.notes?.map((n) => <p key={n} className="muted uap-note">{n}</p>)}
        {list.map((s) => {
          const rounds = Math.max(...s.items.map((x) => x.dose.sets));
          const after = s.items.at(-1)?.item.after;
          return (
            <section key={s.letter} className="uap-block-card">
              <div className="uap-block-head">
                <span>Block {s.letter}</span>
                <span className="muted">{rounds} {s.items.length > 1 ? (rounds === 1 ? 'round' : 'rounds') : (rounds === 1 ? 'set' : 'sets')}</span>
              </div>
              {s.items.map(({ item, dose }) => {
                const last = historyFor(logs, item.name)[0];
                return (
                  <div key={item.slot + item.name} className="uap-block-ex">
                    <div className="uap-block-ex-row">
                      <span><b>{item.slot}</b> {item.name}</span>
                      <span className="muted">{dose.sets > 1 ? `${dose.sets} × ${dose.reps}` : dose.reps}</span>
                    </div>
                    {last && <small className="muted">Last time: {last.sets.map((x) => `${x.weight ?? '–'}×${x.reps ?? '–'}`).join(', ')}</small>}
                  </div>
                );
              })}
              {after && <small className="muted">Rest {secLabel(after)} after this block</small>}
            </section>
          );
        })}
        {list.length === 0 && <p className="muted">Nothing in this workout for week {week}.</p>}
      </main>
      <div className="uap-start-bar">
        <button className="btn" style={{ background: MODULES.uap.strong, color: '#fff' }} disabled={list.length === 0} onClick={onStart}>Begin</button>
      </div>
    </>
  );
}
