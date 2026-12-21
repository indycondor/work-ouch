// My maxes (BRD §5a): every dumbbell, kettlebell, plate and cable exercise with its max and when it changed.
import { useState } from 'react';
import { FOCUS_LABEL } from '../domain/build';
import { MAX_EXERCISES, type Place } from '../domain/library';
import type { StrengthMax } from '../domain/maxes';
import { TopBar } from '@work-ouch/shell';

const GROUPS: [string, 'U' | 'L' | 'C' | 'F'][] = [[FOCUS_LABEL.upper, 'U'], [FOCUS_LABEL.lower, 'L'], [FOCUS_LABEL.core, 'C']];

function changed(ms: number): string {
  const d = new Date(ms);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Changed today';
  return `Changed ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' })}`;
}

export function MaxesScreen({ maxes, onBack, onEdit }: { maxes: Record<string, StrengthMax>; onBack: () => void; onEdit: (id: string) => void }) {
  const [only, setOnly] = useState<'all' | 'set'>('all');
  const [place, setPlace] = useState<Place | 'all'>('all');
  const list = MAX_EXERCISES.filter((e) => (only === 'all' || maxes[e.id]) && (place === 'all' || e.where === 'both' || e.where === place));
  return (
    <>
      <TopBar module="strength" title="My maxes" subtitle="Saved per exercise" onBack={onBack} backLabel="Back to setup" />
      <main className="st-maxes">
        <p className="st-hint">Heaviest weight you use at the normal reps, in pounds. For dumbbells and kettlebells, one bell.</p>
        <div className="st-filter">
          <select aria-label="Show" value={only} onChange={(e) => setOnly(e.target.value as 'all' | 'set')}>
            <option value="all">All exercises</option>
            <option value="set">Only ones with a max</option>
          </select>
          <select aria-label="Where" value={place} onChange={(e) => setPlace(e.target.value as Place | 'all')}>
            <option value="all">Home and gym</option>
            <option value="home">Home</option>
            <option value="gym">Gym</option>
          </select>
        </div>
        {GROUPS.map(([label, letter]) => {
          const rows = list.filter((e) => e.focus === letter);
          if (!rows.length) return null;
          return (
            <section key={letter}>
              <h2 className="section-label">{label}</h2>
              {rows.map((e) => {
                const m = maxes[e.id];
                return (
                  <div className="st-max-row" key={e.id}>
                    <div><b>{e.name}</b><span>{m ? changed(m.updatedAt) : 'Not set'}</span></div>
                    <button onClick={() => onEdit(e.id)} aria-label={`${m ? 'Edit' : 'Set'} max for ${e.name}`}>{m ? `${m.lb} lb` : 'Set'}</button>
                  </div>
                );
              })}
            </section>
          );
        })}
        {list.length === 0 && <p className="muted">No maxes saved yet.</p>}
      </main>
    </>
  );
}
