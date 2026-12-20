// HIIT module: a library of block workouts (tread, row, floor) run with a block timer.
// Runs inside the hub (with onBack) and as its own app (without).
import { useEffect, useMemo, useState } from 'react';
import { complete } from '@work-ouch/cloud';
import { localIsoDay } from '@work-ouch/core';
import {
  DownshiftOffer, MODULES, ModuleHeader, useCompletions, useRemoveWithUndo, useSession,
} from '@work-ouch/shell';
import { KIND_LABEL, type Kind, type Workout } from '../domain/parse';
import { KINDS, LIBRARY, blocksLabel, byId, dayLabel, forDay, minutesLabel, mmdd, title } from '../domain/library';
import { active, back, isDone, next, pause, resume, settle, startRun } from '../domain/run';
import { useActiveRun, useNow } from './hooks';
import { unlockSound } from './sound';
import { WorkoutScreen } from './WorkoutScreen';
import { RunScreen } from './RunScreen';
import { FinishScreen } from './FinishScreen';
import './hiit.css';

interface Props {
  onBack?: () => void;
  /** Opens the optional Downshift after a workout (the hub passes it; the standalone app has no Breathing). */
  onCooldown?: () => void;
}

export function HiitHome({ onBack, onCooldown }: Props) {
  const { user, groupId } = useSession();
  const [run, setRun] = useActiveRun();
  const [openId, setOpenId] = useState<string | null>(null);
  const workout = run ? byId(run.workoutId) : undefined;
  const now = useNow(!!run && run.pausedAt === null, 250);

  // Timed blocks end by themselves, even if the phone slept through them.
  useEffect(() => {
    if (!run || !workout) return;
    const settled = settle(run, workout, now);
    if (settled !== run) setRun(settled);
  }, [run, workout, now, setRun]);
  useEffect(() => { if (run && !workout) setRun(null); }, [run, workout, setRun]);

  if (run && workout) {
    if (!isDone(run, workout)) {
      return (
        <RunScreen
          workout={workout}
          run={run}
          onNext={() => setRun(next(run, Date.now()))}
          onBack={() => setRun(back(run))}
          onPause={() => setRun(pause(run, Date.now()))}
          onResume={() => setRun(resume(run, Date.now()))}
          onQuit={() => setRun(null)}
        />
      );
    }
    const save = () => {
      const min = Math.max(1, Math.round((run.marks.at(-1) ?? active(run, Date.now())) / 60000));
      complete(groupId, user.uid, {
        module: 'hiit', date: localIsoDay(new Date()), title: `HIIT · ${title(workout)} · ${min} min`, detailRecordId: workout.id,
      });
      setRun(null);
      setOpenId(null);
    };
    return <FinishScreen workout={workout} run={run} onSave={save} onUndo={() => setRun(back(run))} onDiscard={() => setRun(null)} />;
  }

  const open = openId ? byId(openId) : undefined;
  if (open) {
    return (
      <WorkoutScreen
        workout={open}
        onBack={() => setOpenId(null)}
        onStart={() => { unlockSound(); setRun(startRun(open.id, Date.now())); }}
      />
    );
  }
  return <Library onBack={onBack} onCooldown={onCooldown} onOpen={setOpenId} />;
}

const PAGE = 40;

function Library({ onBack, onCooldown, onOpen }: { onBack?: () => void; onCooldown?: () => void; onOpen: (id: string) => void }) {
  const { user, groupId } = useSession();
  const items = useCompletions().filter((c) => c.module === 'hiit');
  const { remove, toast } = useRemoveWithUndo();
  const today = localIsoDay(new Date());
  const doneToday = items.some((c) => c.date === today);
  const day = mmdd(new Date());
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const list = useMemo(() => {
    const l = LIBRARY.filter((w) => kind === 'all' || w.kind === kind);
    // From today onward through the year, then wrap around.
    return [...l.filter((w) => w.day >= day), ...l.filter((w) => w.day < day)]
      .sort((a, b) => (a.day >= day) === (b.day >= day) ? a.day.localeCompare(b.day) || a.kind.localeCompare(b.kind) : a.day >= day ? -1 : 1);
  }, [kind, day]);

  return (
    <>
      <ModuleHeader module="hiit" onBack={onBack} />
      <main>
        {doneToday && onCooldown && <DownshiftOffer onStart={onCooldown} />}
        <h2 className="section-label">Today · {dayLabel(day)}</h2>
        <div className="hi-list">
          {KINDS.map((k) => forDay(k, day)).filter((w): w is Workout => !!w).map((w) => (
            <Card key={w.id} w={w} onOpen={onOpen} />
          ))}
        </div>

        <h2 className="section-label">Library · {LIBRARY.length} workouts</h2>
        <div className="hi-chips" role="tablist">
          {(['all', ...KINDS] as const).map((k) => (
            <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''}
              onClick={() => { setKind(k); setShown(PAGE); }}>
              {k === 'all' ? 'All' : KIND_LABEL[k]}
            </button>
          ))}
        </div>
        <div className="hi-rows">
          {list.slice(0, shown).map((w) => (
            <button key={w.id} className="hi-row" onClick={() => onOpen(w.id)}>
              <span className="hi-row-day">{dayLabel(w.day)}</span>
              <span className="hi-row-main">
                <strong>{title(w)}</strong>
                <small>{minutesLabel(w)} · {blocksLabel(w)}{w.tags.length ? ` · ${w.tags.join(', ')}` : ''}</small>
              </span>
              <span aria-hidden>›</span>
            </button>
          ))}
        </div>
        {shown < list.length && (
          <button className="btn secondary" onClick={() => setShown(shown + PAGE)}>Show more ({list.length - shown} left)</button>
        )}

        <h2 className="section-label">History</h2>
        {items.length === 0 && <p className="muted">Nothing logged yet.</p>}
        {items.slice(0, 20).map((c) => (
          <div className="row" key={c.id}>
            <div><div className="title">{c.title}</div><div className="sub">{c.date}</div></div>
            <button className="btn secondary" aria-label={`Remove ${c.title} on ${c.date}`} onClick={() => remove(c)}>Remove</button>
          </div>
        ))}
        <button className="btn secondary" disabled={doneToday}
          onClick={() => complete(groupId, user.uid, { module: 'hiit', date: today, title: MODULES.hiit.label })}>
          {doneToday ? 'HIIT logged today ✓' : 'Log a HIIT workout without the timer'}
        </button>
      </main>
      {toast}
    </>
  );
}

function Card({ w, onOpen }: { w: Workout; onOpen: (id: string) => void }) {
  return (
    <button className="hi-card" onClick={() => onOpen(w.id)}>
      <span className="hi-card-title">{title(w)}</span>
      <span className="hi-card-sub">{dayLabel(w.day)} · {minutesLabel(w)} · {blocksLabel(w)}</span>
      <span className="hi-card-sub">{w.blocks.map((b) => b.name.replace(' · Block ', ' ')).join(' → ')}</span>
    </button>
  );
}
