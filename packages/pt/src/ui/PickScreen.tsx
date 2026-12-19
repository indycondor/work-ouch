import { useState } from 'react';
import { ModuleHeader, MODULES } from '@work-ouch/shell';
import { formatDose, type ExerciseSet } from '../domain/library';
import { PhotoImport } from './PhotoImport';

interface Props {
  set: ExerciseSet;
  initial: string[];
  photos: Record<string, string>;
  onBack: () => void;
  onStart: (ids: string[]) => void;
}

export function PickScreen({ set, initial, photos, onBack, onStart }: Props) {
  const [ids, setIds] = useState<string[]>(initial);
  const on = new Set(ids);
  const toggle = (id: string) => setIds(on.has(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  const count = set.exercises.filter((e) => on.has(e.id)).length;

  // Group headings in the order they first appear.
  const groups: { name?: string; items: typeof set.exercises }[] = [];
  for (const e of set.exercises) {
    const last = groups[groups.length - 1];
    if (last && last.name === e.group) last.items.push(e);
    else groups.push({ name: e.group, items: [e] });
  }

  return (
    <>
      <ModuleHeader module="pt" onBack={onBack} backLabel="PT" title={set.title} />
      <main className="pt-pick">
        <p className="muted">{set.guidance}</p>
        {set.source && <p className="muted pt-source">From {set.source}</p>}
        {set.caution && <p className="pt-caution">{set.caution}</p>}
        <PhotoImport set={set} have={photos} />
        <div className="pt-tools">
          <span>{count} picked</span>
          <span>
            <button className="btn secondary" onClick={() => setIds(set.exercises.map((e) => e.id))}>All</button>
            <button className="btn secondary" onClick={() => setIds([])}>None</button>
          </span>
        </div>
        {groups.map((g, i) => (
          <section key={g.name ?? i}>
            {g.name && <h2 className="section-label">{g.name}</h2>}
            <div className="pt-list">
              {g.items.map((e) => (
                <label className="pt-ex" key={e.id}>
                  <input type="checkbox" checked={on.has(e.id)} onChange={() => toggle(e.id)} />
                  <span>
                    <span className="pt-ex-name">{e.name}</span>
                    <span className="pt-ex-dose">{formatDose(e.dose)}</span>
                    {e.note && <span className="pt-ex-note">{e.note}</span>}
                  </span>
                  {e.photos?.[0] && photos[e.photos[0].key] && <img className="pt-thumb" src={photos[e.photos[0].key]} alt="" />}
                </label>
              ))}
            </div>
          </section>
        ))}
      </main>
      <div className="pt-start-bar">
        <button
          className="btn wide"
          style={{ background: MODULES.pt.strong }}
          disabled={count === 0}
          onClick={() => onStart(set.exercises.filter((e) => on.has(e.id)).map((e) => e.id))}
        >
          {count === 0 ? 'Pick at least one' : `Start · ${count} exercise${count === 1 ? '' : 's'}`}
        </button>
      </div>
    </>
  );
}
