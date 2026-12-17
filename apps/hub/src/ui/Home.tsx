// Placeholder home until the calendar view is built: one-tap Orange Theory and
// a list of recent completions, to prove sign-in, sync and offline work end to end.
import { useEffect, useRef, useState } from 'react';
import type { WorkoutCompletion } from '@work-ouch/core';
import { deleteCompletion, signOut, undoDeleteCompletion, watchCompletions, type User } from '@/data/repo';
import { complete } from '@/services/completionService';
import { localIsoDay } from '@/lib/date';

const MODULE_LABEL: Record<WorkoutCompletion['module'], string> = {
  breathing: 'Breathing', hiit: 'HIIT', uap: 'UAP', strength: 'Strength', 'orange-theory': 'Orange Theory',
};

export function Home({ user, groupId }: { user: User; groupId: string }) {
  const [items, setItems] = useState<WorkoutCompletion[]>([]);
  const [removed, setRemoved] = useState<WorkoutCompletion | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => watchCompletions(groupId, setItems), [groupId]);

  const today = localIsoDay();
  const otfToday = items.some((c) => c.module === 'orange-theory' && c.date === today);

  function remove(c: WorkoutCompletion) {
    deleteCompletion(groupId, c, Date.now());
    setRemoved(c);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRemoved(null), 5000);
  }

  return (
    <>
      <header className="bar">
        <h1>Work Ouch</h1>
        <button className="btn secondary" onClick={() => void signOut()}>Sign out</button>
      </header>
      <main>
        <button
          className="btn wide"
          disabled={otfToday}
          onClick={() => complete(groupId, user.uid, { module: 'orange-theory', date: today, title: 'Orange Theory' })}
        >
          {otfToday ? 'Orange Theory logged today ✓' : 'Went to Orange Theory today'}
        </button>

        <h2 style={{ fontSize: 17, marginTop: 24 }}>Recent workouts</h2>
        {items.length === 0 && <p className="muted">Nothing logged yet.</p>}
        {items.map((c) => (
          <div className="row" key={c.id}>
            <div>
              <div className="title">{c.title}</div>
              <div className="sub">{MODULE_LABEL[c.module]} · {c.date}</div>
            </div>
            <button className="btn secondary" aria-label={`Remove ${c.title}`} onClick={() => remove(c)}>Remove</button>
          </div>
        ))}
      </main>
      {removed && (
        <div className="toast" role="status">
          <span>Removed {removed.title}</span>
          <button onClick={() => { undoDeleteCompletion(groupId, removed, Date.now()); setRemoved(null); }}>Undo</button>
        </div>
      )}
    </>
  );
}
