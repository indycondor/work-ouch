// One workout for one week, in the shared Strength layout (Paul, 2026-12-21): each block (A1 and A2
// together are block A) as a card with its exercises and doses, then Begin. UAP's own details stay:
// the phase notes, what you lifted last time, and the rest after each block.
import { BlockCard, BlockRow, PreviewHead, TopBar, modStyle } from '@work-ouch/shell';
import { phaseOf } from '../domain/program';
import { historyFor, secLabel, steps, type UapLog } from '../domain/walk';
import type { Workout } from '../domain/types';

interface Props { workout: Workout; week: number; logs: UapLog[]; onBack: () => void; onStart: () => void }

export function WorkoutScreen({ workout: w, week, logs, onBack, onStart }: Props) {
  const phase = phaseOf(w.id);
  const list = steps(w, week);
  return (
    <>
      <TopBar module="uap" title={w.name} subtitle={`${phase?.name ?? 'UAP'} · Week ${week}`} onBack={onBack} backLabel="Back to UAP" />
      <main className="wo-screen" style={modStyle('uap')}>
        <PreviewHead meta={`${list.length} ${list.length === 1 ? 'block' : 'blocks'}`} />
        {w.notes?.map((n) => <p key={n} className="muted uap-note">{n}</p>)}
        {list.map((s) => {
          const rounds = Math.max(...s.items.map((x) => x.dose.sets));
          const after = s.items.at(-1)?.item.after;
          return (
            <BlockCard key={s.letter} label={`Block ${s.letter}`}
              right={`${rounds} ${s.items.length > 1 ? (rounds === 1 ? 'round' : 'rounds') : (rounds === 1 ? 'set' : 'sets')}`}>
              {s.items.map(({ item, dose }) => {
                const last = historyFor(logs, item.name)[0];
                return (
                  <div key={item.slot + item.name}>
                    <BlockRow code={item.slot} name={item.name} dose={dose.sets > 1 ? `${dose.sets} × ${dose.reps}` : dose.reps} />
                    {last && <small className="muted">Last time: {last.sets.map((x) => `${x.weight ?? '–'}×${x.reps ?? '–'}`).join(', ')}</small>}
                  </div>
                );
              })}
              {after && <small className="muted">Rest {secLabel(after)} after this block</small>}
            </BlockCard>
          );
        })}
        {list.length === 0 && <p className="muted">Nothing in this workout for week {week}.</p>}
        <button className="wo-primary" disabled={list.length === 0} onClick={onStart}>Begin</button>
      </main>
    </>
  );
}
