import { useMemo } from 'react';
import type { WorkoutCompletion } from '@work-ouch/core';
import { activeDaysInMonth, addMonths, byDate, monthGrid, type YearMonth } from '@/domain/calendar';
import { MODULES, MODULE_ORDER } from '@work-ouch/shell';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MAX_DOTS = 4;

interface Props {
  month: YearMonth;
  today: string;
  items: WorkoutCompletion[];
  onMonthChange: (m: YearMonth) => void;
  onSelectDay: (date: string) => void;
}

export function Calendar({ month, today, items, onMonthChange, onSelectDay }: Props) {
  const weeks = useMemo(() => monthGrid(month), [month]);
  const days = useMemo(() => byDate(items), [items]);
  const title = new Date(month.year, month.month - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const active = activeDaysInMonth(items, month);
  const used = MODULE_ORDER.filter((m) => items.some((c) => c.module === m));

  return (
    <section className="cal" aria-label="Workout calendar">
      <div className="cal-head">
        <button className="icon-btn" aria-label="Previous month" onClick={() => onMonthChange(addMonths(month, -1))}>‹</button>
        <h2>{title}</h2>
        <button className="icon-btn" aria-label="Next month" onClick={() => onMonthChange(addMonths(month, 1))}>›</button>
      </div>

      <div className="cal-grid" role="grid">
        {WEEKDAYS.map((d, i) => <div key={i} className="cal-wd" aria-hidden="true">{d}</div>)}
        {weeks.flat().map((cell) => {
          const list = days.get(cell.date) ?? [];
          const label = `${cell.date}: ${list.length ? list.map((c) => c.title).join(', ') : 'no workouts'}`;
          return (
            <button
              key={cell.date}
              role="gridcell"
              aria-label={label}
              className={['cal-day', cell.inMonth ? '' : 'out', cell.date === today ? 'today' : '', list.length ? 'has' : '']
                .filter(Boolean).join(' ')}
              onClick={() => onSelectDay(cell.date)}
            >
              <span className="num">{cell.day}</span>
              <span className="dots" aria-hidden="true">
                {list.slice(0, MAX_DOTS).map((c) => <i key={c.id} style={{ background: MODULES[c.module].color }} />)}
                {list.length > MAX_DOTS && <b>+{list.length - MAX_DOTS}</b>}
              </span>
            </button>
          );
        })}
      </div>

      <p className="cal-sum muted">
        {active === 0 ? 'No workouts this month yet.' : `${active} active ${active === 1 ? 'day' : 'days'} this month`}
      </p>
      {used.length > 0 && (
        <ul className="legend">
          {used.map((m) => (
            <li key={m}><i style={{ background: MODULES[m].color }} />{MODULES[m].label}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
