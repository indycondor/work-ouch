// One workout: its blocks in order, then Start.
import { MODULES, ModuleHeader } from '@work-ouch/shell';
import { STATION_LABEL, type Workout } from '../domain/parse';
import { blocksLabel, dayLabel, minutesLabel, title } from '../domain/library';
import { countdown } from '../domain/run';
import { blockGuide } from '../domain/steps';
import { PartsList } from './Parts';

export function WorkoutScreen({ workout: w, onBack, onStart }: { workout: Workout; onBack: () => void; onStart: () => void }) {
  return (
    <>
      <ModuleHeader module="hiit" onBack={onBack} backLabel="HIIT" title={title(w)} />
      <main className="hi-ready">
        <p className="hi-meta">{dayLabel(w.day)} · {minutesLabel(w)} · {blocksLabel(w)}</p>
        {w.tags.length > 0 && <p className="hi-tags">{w.tags.map((t) => <span key={t}>{t}</span>)}</p>}
        {w.partial && <p className="muted hi-note">Some blocks weren't written down in full; what's here is what there is.</p>}
        <ol className="hi-blocks">
          {w.blocks.map((b, i) => {
            const g = blockGuide(b);
            return (
              <li key={i}>
                <div className="hi-block-head">
                  <strong>{b.name}</strong>
                  <span>{b.seconds !== null ? countdown(b.seconds * 1000) : 'self-timed'}</span>
                </div>
                {g ? <PartsList g={g} /> : <ul>{b.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>}
                <small className="muted">{STATION_LABEL[b.station]}{g ? ' · guided' : ''}</small>
              </li>
            );
          })}
        </ol>
      </main>
      <div className="hi-start-bar">
        <button className="btn" style={{ background: MODULES.hiit.strong, color: '#fff' }} onClick={onStart}>Start workout</button>
      </div>
    </>
  );
}
