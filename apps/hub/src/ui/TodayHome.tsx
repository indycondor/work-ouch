// Hub home, design B ("Today first"): this week at a glance, what's done today,
// a tile per module, and one-tap Orange Theory. The month calendar is one tap away.
import { Link } from 'react-router-dom';
import { complete, signOut } from '@work-ouch/cloud';
import { localIsoDay, type ModuleId } from '@work-ouch/core';
import { MODULES, useCompletions, useRemoveWithUndo, useSession } from '@work-ouch/shell';
import { byDate } from '@/domain/calendar';
import { lastDone, lastDoneLabel, weekOf } from '@/domain/today';
import { formatLastDone, longDay } from './format';

const TILES: { id: ModuleId; path: string }[] = [
  { id: 'breathing', path: '/breathing' },
  { id: 'hiit', path: '/hiit' },
  { id: 'uap', path: '/uap' },
  { id: 'strength', path: '/strength' },
  { id: 'pt', path: '/pt' },
  { id: 'challenges', path: '/challenges' },
];
const WD = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function TodayHome() {
  const { user, groupId } = useSession();
  const items = useCompletions();
  const { remove, toast } = useRemoveWithUndo();
  const today = localIsoDay(new Date());
  const days = byDate(items);
  const doneToday = days.get(today) ?? [];
  const otfToday = doneToday.some((c) => c.module === 'orange-theory');
  const initial = (user.displayName ?? 'Me').trim().charAt(0).toUpperCase() || 'M';

  return (
    <>
      <header className="today-head">
        <div>
          <p className="muted">{longDay(today)}</p>
          <h1>Today</h1>
        </div>
        <button className="avatar" aria-label="Sign out" title="Sign out" onClick={() => void signOut()}>{initial}</button>
      </header>
      <main>
        <section className="card week" aria-label="This week">
          <div className="week-row">
            {weekOf(today).map((d, i) => {
              const list = days.get(d) ?? [];
              return (
                <Link key={d} to={`/calendar?day=${d}`} className="week-day" aria-label={`${longDay(d)}: ${list.length ? list.map((c) => c.title).join(', ') : 'no workouts'}`}>
                  <span className="wd">{WD[i]}</span>
                  <span className={`n${d === today ? ' today' : ''}${d > today ? ' future' : ''}`}>{Number(d.slice(8))}</span>
                  <span className="dots" aria-hidden="true">
                    {list.slice(0, 3).map((c) => <i key={c.id} style={{ background: MODULES[c.module].color }} />)}
                  </span>
                </Link>
              );
            })}
          </div>
          <Link to="/calendar" className="week-link">Open month calendar</Link>
        </section>

        <h2 className="section-label">Done today</h2>
        {doneToday.length === 0 && <p className="muted">Nothing yet today.</p>}
        {doneToday.map((c) => (
          <div className="row" key={c.id}>
            <div className="row-main">
              <i className="dot" style={{ background: MODULES[c.module].color }} aria-hidden="true" />
              <div><div className="title">{c.title}</div>{c.title !== MODULES[c.module].label && <div className="sub">{MODULES[c.module].label}</div>}</div>
            </div>
            <button className="btn secondary" aria-label={`Remove ${c.title}`} onClick={() => remove(c)}>Remove</button>
          </div>
        ))}

        <h2 className="section-label">Start a workout</h2>
        <div className="tiles">
          {TILES.map(({ id, path }) => (
            <Link key={id} to={path} className="tile">
              <span className="swatch" style={{ background: MODULES[id].strong }} aria-hidden="true" />
              <span>
                <span className="tile-name">{MODULES[id].label}</span>
                <span className="tile-sub">{formatLastDone(lastDoneLabel(lastDone(items, id), today))}</span>
              </span>
            </Link>
          ))}
        </div>

        <button
          className="btn wide"
          style={{ marginTop: 18 }}
          disabled={otfToday}
          onClick={() => complete(groupId, user.uid, { module: 'orange-theory', date: today, title: 'Orange Theory' })}
        >
          {otfToday ? 'Orange Theory logged today ✓' : 'Went to Orange Theory today'}
        </button>
        <Link to="/health" className="week-link">Apple Health sync</Link>
      </main>
      {toast}
    </>
  );
}
