// Hub home: one-tap Orange Theory for today, and a month calendar of every completed workout.
import { useEffect, useRef, useState } from 'react';
import type { WorkoutCompletion } from '@work-ouch/core';
import { deleteCompletion, signOut, undoDeleteCompletion, watchCompletions, type User } from '@/data/repo';
import { complete } from '@/services/completionService';
import { localIsoDay } from '@/lib/date';
import { yearMonthOf, type YearMonth } from '@/domain/calendar';
import { Calendar } from './Calendar';
import { DaySheet } from './DaySheet';

export function Home({ user, groupId }: { user: User; groupId: string }) {
  const [items, setItems] = useState<WorkoutCompletion[]>([]);
  const today = localIsoDay();
  const [month, setMonth] = useState<YearMonth>(() => yearMonthOf(today));
  const [selected, setSelected] = useState<string | null>(null);
  const [removed, setRemoved] = useState<WorkoutCompletion | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => watchCompletions(groupId, setItems), [groupId]);

  const otfToday = items.some((c) => c.module === 'orange-theory' && c.date === today);

  function logOtf(date: string) {
    complete(groupId, user.uid, { module: 'orange-theory', date, title: 'Orange Theory' });
  }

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
        <button className="btn wide" disabled={otfToday} onClick={() => logOtf(today)}>
          {otfToday ? 'Orange Theory logged today ✓' : 'Went to Orange Theory today'}
        </button>
        <Calendar month={month} today={today} items={items} onMonthChange={setMonth} onSelectDay={setSelected} />
      </main>
      {selected && (
        <DaySheet
          date={selected}
          today={today}
          items={items.filter((c) => c.date === selected)}
          onClose={() => setSelected(null)}
          onRemove={remove}
          onLogOtf={logOtf}
        />
      )}
      {removed && (
        <div className="toast" role="status">
          <span>Removed {removed.title}</span>
          <button onClick={() => { undoDeleteCompletion(groupId, removed, Date.now()); setRemoved(null); }}>Undo</button>
        </div>
      )}
    </>
  );
}
