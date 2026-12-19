import type { WorkoutCompletion } from '@work-ouch/core';
import { MODULES } from '@work-ouch/shell';

interface Props {
  date: string;
  today: string;
  items: WorkoutCompletion[];
  onClose: () => void;
  onRemove: (c: WorkoutCompletion) => void;
  onLogOtf: (date: string) => void;
}

/** Bottom sheet for one day: its workouts, plus logging Orange Theory on that day. */
export function DaySheet({ date, today, items, onClose, onRemove, onLogOtf }: Props) {
  const title = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const canLogOtf = date <= today && !items.some((c) => c.module === 'orange-theory');

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <button className="btn secondary" onClick={onClose}>Close</button>
          <h2>{title}</h2>
          <span style={{ width: 60 }} />
        </div>
        {items.length === 0 && <p className="muted">{date > today ? 'Nothing yet: this day is still ahead.' : 'No workouts logged.'}</p>}
        {items.map((c) => (
          <div className="row" key={c.id}>
            <div className="row-main">
              <i className="dot" style={{ background: MODULES[c.module].color }} aria-hidden="true" />
              <div>
                <div className="title">{c.title}</div>
                {c.title !== MODULES[c.module].label && <div className="sub">{MODULES[c.module].label}</div>}
              </div>
            </div>
            <button className="btn secondary" aria-label={`Remove ${c.title}`} onClick={() => onRemove(c)}>Remove</button>
          </div>
        ))}
        {canLogOtf && (
          <button className="btn wide" style={{ marginTop: 16 }} onClick={() => onLogOtf(date)}>
            {date === today ? 'Went to Orange Theory today' : 'Log Orange Theory on this day'}
          </button>
        )}
      </div>
    </div>
  );
}
