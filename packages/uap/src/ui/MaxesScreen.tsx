// My maxes, like Strength's (Paul, 2026-12-29): every UAP lift that loads a weight, with its max and
// when it changed. The same maxes the walkthrough shows and edits.
import { useState } from 'react';
import { TopBar } from '@work-ouch/shell';
import { LIBRARY, type LibraryEntry } from '../domain/library';
import { hasMax, maxKey, type UapMax } from '../domain/maxes';

const GROUPS: [string, LibraryEntry['group']][] = [['Upper body', 'upper'], ['Lower body', 'lower'], ['Core', 'core'], ['Plyometric', 'plyometric'], ['Speed and agility', 'saq']];
const MAX_EXERCISES = LIBRARY.filter((e) => hasMax(e.name));

function changed(ms: number): string {
  const d = new Date(ms);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Changed today';
  return `Changed ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' })}`;
}

export function MaxesScreen({ maxes, onBack, onEdit }: { maxes: Record<string, UapMax>; onBack: () => void; onEdit: (name: string) => void }) {
  const [only, setOnly] = useState<'all' | 'set'>('all');
  const list = MAX_EXERCISES.filter((e) => only === 'all' || maxes[maxKey(e.name)]);
  return (
    <>
      <TopBar module="uap" title="My maxes" subtitle="Saved per exercise" onBack={onBack} backLabel="Back to UAP" />
      <main className="uap-maxes">
        <p className="wo-hint">Heaviest weight you use at the normal reps, in pounds. For dumbbells and kettlebells, one bell; for a cable machine, the weight on the stack.</p>
        <div className="uap-filter">
          <select aria-label="Show" value={only} onChange={(e) => setOnly(e.target.value as 'all' | 'set')}>
            <option value="all">All exercises</option>
            <option value="set">Only ones with a max</option>
          </select>
        </div>
        {GROUPS.map(([label, group]) => {
          const rows = list.filter((e) => e.group === group);
          if (!rows.length) return null;
          return (
            <section key={group}>
              <h2 className="section-label">{label}</h2>
              {rows.map((e) => {
                const m = maxes[maxKey(e.name)];
                return (
                  <div className="uap-max-row" key={e.name}>
                    <div><b>{e.name}</b><span>{m ? changed(m.updatedAt) : 'Not set'}</span></div>
                    <button onClick={() => onEdit(e.name)} aria-label={`${m ? 'Edit' : 'Set'} max for ${e.name}`}>{m ? `${m.lb} lb` : 'Set'}</button>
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
