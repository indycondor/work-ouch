import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { useTo } from '../../lib/nav';
import { completeDay } from '../../services/completionService';
import { weeklyPlanAdherence } from '../../domain/metrics';
import { currentWeekDates, mondayIndex } from '../../lib/date';
import type { PlannedDay } from '../../domain/types';
import { dailyBreathing, plannedMinutes } from '../../domain/exercises';
import { BreathingList } from '../dashboard/TodayBreathing';

const FULL_LABEL: Record<number, string> = {
  0: 'Monday',
  1: 'Tuesday',
  2: 'Wednesday',
  3: 'Thursday',
  4: 'Friday',
  5: 'Saturday',
  6: 'Sunday',
};

export function PlanPage() {
  const to = useTo();
  const { plan, dayCompletions, refresh } = useStore();
  const adherence = weeklyPlanAdherence(dayCompletions);
  const weekDates = currentWeekDates();
  const today = mondayIndex();


  // Default to the current day, like the breathing week strip.
  const [selected, setSelected] = useState(today);

  // Map ISO date -> its completion record (source: planned vs OTF).
  const completionByDate = new Map(dayCompletions.map((c) => [c.date, c]));

  const markDone = async (day: PlannedDay, source: 'planned' | 'orange-theory') => {
    await completeDay({
      weekday: day.weekday,
      plannedType: day.type,
      source,
      template: day.template,
      date: weekDates[day.weekday],
    });
    await refresh();
  };

  const day = plan.days.find((d) => d.weekday === selected)!;
  const selectedDate = weekDates[selected];
  const selectedCompletion = completionByDate.get(selectedDate);
  const selectedDone = adherence.completedDates.has(selectedDate);
  const breathing = dailyBreathing(day.type);
  const isRest = day.type === 'rest';

  return (
    <>
      <h1>Weekly Plan</h1>
      <p className="page-sub">
        Breathing is planned every day. Pick a day to see its workout, mark it done, or swap it for
        Orange Theory.
      </p>

      <div className="week-strip" style={{ marginBottom: 18 }}>
        {plan.days.map((d) => {
          const date = weekDates[d.weekday];
          const comp = completionByDate.get(date);
          const done = adherence.completedDates.has(date);
          const cls = [
            'week-day',
            done ? 'done' : '',
            d.weekday === selected ? 'selected' : '',
            d.weekday === today ? 'today' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const status = done
            ? comp?.source === 'orange-theory'
              ? '🔶'
              : '✓'
            : d.type === 'rest'
              ? '·'
              : '';
          return (
            <button key={d.weekday} className={cls} onClick={() => setSelected(d.weekday)}>
              <span>{d.label}</span>
              <span className="day-status">{status}</span>
            </button>
          );
        })}
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: day.template ? 12 : 0,
          }}
        >
          <div>
            <h2 style={{ margin: 0 }}>
              {FULL_LABEL[day.weekday]}
              {day.weekday === today && (
                <span className="pill" style={{ marginLeft: 8 }}>
                  Today
                </span>
              )}
            </h2>
            <span className="page-sub" style={{ margin: 0 }}>
              {day.template?.title ?? (isRest ? 'Rest day' : day.type)}
            </span>
          </div>
          {selectedDone && (
            <span className="pill strong">
              {selectedCompletion?.source === 'orange-theory' ? '🔶 OTF' : '✓ Done'}
            </span>
          )}
        </div>

        {day.template && (
          <div style={{ marginBottom: isRest || selectedDone ? 0 : 12 }}>
            {day.template.exercises.map((ex, i) => (
              <div className="exercise" key={i}>
                <span>{ex.name}</span>
                <span className="meta">
                  {ex.sets ? `${ex.sets}×${ex.reps}` : ex.reps}
                </span>
              </div>
            ))}
          </div>
        )}

        {isRest && (
          <p className="page-sub" style={{ margin: '12px 0 0' }}>
            No workout planned — recovery still counts.
          </p>
        )}

        {!isRest && !selectedDone && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-accent" onClick={() => markDone(day, 'planned')}>
              Complete
            </button>
            <button className="btn" onClick={() => markDone(day, 'orange-theory')}>
              🔶 Went to OTF
            </button>
          </div>
        )}
      </div>

      {/* Daily breathing: the day's planned exercises (5-7 minutes). */}
      <div className="card">
        <h2 style={{ margin: 0 }}>Daily Breathing</h2>
        <span className="page-sub" style={{ margin: 0 }}>
          About {Math.round(plannedMinutes(breathing))} minutes
          {day.type === 'hiit' && ' · Downshift offered after'}
        </span>
        <BreathingList ids={breathing} date={selectedDate} />
        {breathing.includes('imst') && (
          <Link className="btn btn-primary" style={{ marginTop: 12 }} to={to('/imst?start=1')}>
            Start breathing session
          </Link>
        )}
      </div>
    </>
  );
}
