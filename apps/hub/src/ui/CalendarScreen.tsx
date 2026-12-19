// Month calendar, opened from the Today view. ?day=YYYY-MM-DD opens that day's sheet.
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { complete } from '@work-ouch/cloud';
import { localIsoDay } from '@work-ouch/core';
import { useCompletions, useRemoveWithUndo, useSession } from '@work-ouch/shell';
import { yearMonthOf, type YearMonth } from '@/domain/calendar';
import { Calendar } from './Calendar';
import { DaySheet } from './DaySheet';

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function CalendarScreen() {
  const { user, groupId } = useSession();
  const items = useCompletions();
  const { remove, toast } = useRemoveWithUndo();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const today = localIsoDay(new Date());
  const requested = params.get('day');
  const selected = requested && ISO.test(requested) ? requested : null;
  const [month, setMonth] = useState<YearMonth>(() => yearMonthOf(selected ?? today));

  const select = (d: string | null) => setParams(d ? { day: d } : {}, { replace: true });

  return (
    <>
      <header className="bar">
        <button className="btn secondary" onClick={() => navigate('/')} aria-label="Back to Today">‹ Today</button>
        <h1>Calendar</h1>
        <span style={{ width: 70 }} />
      </header>
      <main>
        <Calendar month={month} today={today} items={items} onMonthChange={setMonth} onSelectDay={select} />
      </main>
      {selected && (
        <DaySheet
          date={selected}
          today={today}
          items={items.filter((c) => c.date === selected)}
          onClose={() => select(null)}
          onRemove={remove}
          onLogOtf={(date) => complete(groupId, user.uid, { module: 'orange-theory', date, title: 'Orange Theory' })}
        />
      )}
      {toast}
    </>
  );
}
