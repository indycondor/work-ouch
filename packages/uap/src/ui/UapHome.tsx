// UAP module: The Ultimate Athlete Project (2017 edition) as one program of 13 phases (BRD §3-5).
// Runs inside the hub (with onBack) and as its own app (without).
import { useEffect, useMemo, useRef, useState } from 'react';
import { localIsoDay } from '@work-ouch/core';
import {
  DownshiftOffer, MODULES, ModuleHeader, modStyle, useCompletions, useRemoveWithUndo,
} from '@work-ouch/shell';
import { PHASES } from '../data/phases';
import {
  DAY_CHOICES, currentPlan, dayOfWeek, isFinished, nextDay, pause, phaseAt, pickDays, restart, resume, skip,
  slotState, start, unskip, workoutById, type PlanDayView, type ProgramState, type RestartScope,
} from '../domain/program';
import { prefillFrom, startRun } from '../domain/walk';
import { hasMax, maxKey } from '../domain/maxes';
import { saveRun } from '../services/completionService';
import type { Workout } from '../domain/types';
import { useActiveRun, useLogs, useMaxes, useProgram } from './hooks';
import { unlockSound } from './sound';
import { WorkoutScreen } from './WorkoutScreen';
import { MaxSheet, RunScreen } from './RunScreen';
import { MaxesScreen } from './MaxesScreen';
import { FinishScreen } from './FinishScreen';
import { PickScreen } from './PickScreen';
import './uap.css';

interface Props {
  onBack?: () => void;
  /** Opens the optional Downshift after a workout (the hub passes it; the standalone app has no Breathing). */
  onCooldown?: () => void;
}

/** What's open: a workout's preview (from the plan or picked), or the phase → workout picker. */
type Open =
  | { kind: 'workout'; workoutId: string; week: number; slotId: string | null; continueHere?: boolean }
  | { kind: 'pick' }
  | { kind: 'maxes' }
  | null;

export function UapHome({ onBack, onCooldown }: Props) {
  const [state, saveState] = useProgram();
  const logs = useLogs();
  const [run, setRun] = useActiveRun();
  const [finishing, setFinishing] = useState(false);
  const [open, setOpen] = useState<Open>(null);
  const workout = run ? workoutById(run.workoutId) : undefined;
  useEffect(() => { if (run && !workout) setRun(null); }, [run, workout, setRun]);

  if (run && workout) {
    if (finishing) {
      return (
        <FinishScreen
          workout={workout}
          run={run}
          onSave={(groupId, uid) => {
            saveState(saveRun(groupId, uid, workout, run, state ?? null, localIsoDay(new Date())));
            setRun(null);
            setFinishing(false);
            setOpen(null);
          }}
          onUndo={() => setFinishing(false)}
          onDiscard={() => { setRun(null); setFinishing(false); }}
        />
      );
    }
    return <RunScreen workout={workout} run={run} onChange={setRun} onEnd={() => setFinishing(true)} />;
  }

  if (open?.kind === 'workout') {
    const w = workoutById(open.workoutId);
    if (w) {
      return (
        <WorkoutScreen
          workout={w}
          week={open.week}
          logs={logs}
          onBack={() => setOpen(null)}
          onStart={() => {
            unlockSound();
            setRun({ ...startRun(w, open.week, open.slotId, Date.now(), prefillFrom(logs), hasMax), ...(open.continueHere ? { continueHere: true } : {}) });
          }}
        />
      );
    }
  }
  if (open?.kind === 'maxes') return <MaxesPage onBack={() => setOpen(null)} />;
  if (open?.kind === 'pick') {
    return (
      <PickScreen
        state={state ?? null}
        onBack={() => setOpen(null)}
        onOpen={(workoutId, week, continueHere) => setOpen({ kind: 'workout', workoutId, week, slotId: null, continueHere })}
      />
    );
  }

  return (
    <Home
      state={state}
      onSave={saveState}
      onBack={onBack}
      onCooldown={onCooldown}
      onOpen={(workoutId, slotId) => state && setOpen({ kind: 'workout', workoutId, week: state.week, slotId })}
      onPick={() => setOpen({ kind: 'pick' })}
      onMaxes={() => setOpen({ kind: 'maxes' })}
    />
  );
}

function MaxesPage({ onBack }: { onBack: () => void }) {
  const [maxes, setMax] = useMaxes();
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div style={modStyle('uap')}>
      <MaxesScreen maxes={maxes} onBack={onBack} onEdit={setEditing} />
      {editing && (
        <MaxSheet name={editing} current={maxes[maxKey(editing)]?.lb} onClose={() => setEditing(null)}
          onSave={(lb) => { setMax(editing, lb); setEditing(null); }} />
      )}
    </div>
  );
}

interface HomeProps {
  state: ProgramState | null | undefined;
  onSave: (s: ProgramState | null) => void;
  onBack?: () => void;
  onCooldown?: () => void;
  onOpen: (workoutId: string, slotId: string) => void;
  onPick: () => void;
  onMaxes: () => void;
}

function Home({ state, onSave, onBack, onCooldown, onOpen, onPick, onMaxes }: HomeProps) {
  const items = useCompletions().filter((c) => c.module === 'uap');
  const { remove, toast } = useRemoveWithUndo();
  const today = localIsoDay(new Date());
  const doneToday = items.some((c) => c.date === today);
  const [undo, setUndo] = useState<{ label: string; prev: ProgramState | null } | null>(null);
  const undoTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(undoTimer.current), []);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  /** Big moves (restart, pause, resume) can be undone for a few seconds (BRD §4). */
  const change = (next: ProgramState | null, label: string) => {
    setUndo({ label, prev: state ?? null });
    onSave(next);
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 8000);
  };

  return (
    <>
      <ModuleHeader module="uap" onBack={onBack} />
      <main style={modStyle('uap')}>
        {doneToday && onCooldown && <DownshiftOffer onStart={onCooldown} />}
        {state === undefined && <p className="muted">Loading…</p>}
        {state === null && <NotStarted onStart={() => onSave(start(today))} />}
        {state && isFinished(state) && (
          <section className="card">
            <h2 style={{ margin: '0 0 6px' }}>Program complete 🎉</h2>
            <p className="muted">All 13 phases done. Restart from Preparation whenever you're ready.</p>
            <button className="btn" onClick={() => change(restart(state, 'program', today), 'Program restarted')}>Restart the program</button>
          </section>
        )}
        {state && !isFinished(state) && (
          <Week state={state} today={today} onSave={onSave} change={change} onOpen={onOpen} />
        )}

        <button className="btn secondary uap-pick" onClick={onPick}>Pick any phase and workout…</button>
        <button className="btn secondary uap-pick" onClick={onMaxes}>My maxes</button>

        <h2 className="section-label">History</h2>
        {items.length === 0 && <p className="muted">Nothing logged yet.</p>}
        {items.slice(0, 20).map((c) => (
          <div className="row" key={c.id}>
            <div><div className="title">{c.title}</div><div className="sub">{c.date}</div></div>
            <button className="btn secondary" aria-label={`Remove ${c.title} on ${c.date}`} onClick={() => remove(c)}>Remove</button>
          </div>
        ))}
      </main>
      {toast}
      {undo && !toast && (
        <div className="toast" role="status">
          <span>{undo.label}</span>
          <button onClick={() => { onSave(undo.prev); setUndo(null); }}>Undo</button>
        </div>
      )}
    </>
  );
}

function NotStarted({ onStart }: { onStart: () => void }) {
  const weeks = PHASES.reduce((n, p) => n + p.weeks, 0);
  return (
    <section className="card">
      <h2 style={{ margin: '0 0 6px' }}>The Ultimate Athlete Project</h2>
      <p>13 phases, {weeks} weeks: Preparation, Off-season 1-6, Pre-season 1-3 and In-season 1-3, in order.</p>
      <p className="muted">At the start of each week you pick how many days you'll train (2 to 7) and the app lays out that week. Phases move on by themselves.</p>
      <button className="btn wide" style={{ background: MODULES.uap.strong, color: '#fff' }} onClick={onStart}>Start the program</button>
    </section>
  );
}

interface WeekProps {
  state: ProgramState;
  today: string;
  onSave: (s: ProgramState) => void;
  change: (s: ProgramState | null, label: string) => void;
  onOpen: (workoutId: string, slotId: string) => void;
}

function Week({ state, today, onSave, change, onOpen }: WeekProps) {
  const phase = phaseAt(state.phase)!;
  const plan = useMemo(() => currentPlan(state), [state]);
  const next = nextDay(state);
  const [menu, setMenu] = useState<'none' | 'restart' | 'days'>('none');
  const [confirm, setConfirm] = useState<RestartScope | null>(null);

  return (
    <>
      <section className="uap-where" style={{ borderColor: MODULES.uap.strong }}>
        <p className="uap-phase">{phase.name} · Week {state.week} of {phase.weeks}</p>
        <p className="muted">
          {state.pausedOn ? `Paused since ${state.pausedOn}` : `Day ${dayOfWeek(state, today)} of this week`}
          {state.days && !state.pausedOn ? ` · ${state.days} training days` : ''}
        </p>
        {phase.notes?.[0] && <p className="uap-phase-note">{phase.notes[0]}</p>}
      </section>

      {state.pausedOn ? (
        <section className="card">
          <p>The program is holding its place. Resume picks up this same week, laid out again from that day.</p>
          <button className="btn wide" onClick={() => change(resume(state, today), 'Week resumed')}>Resume</button>
        </section>
      ) : !state.days || menu === 'days' ? (
        <section className="card">
          <h2 style={{ margin: '0 0 8px', fontSize: 19 }}>How many days will you train this week?</h2>
          <div className="uap-chips">
            {DAY_CHOICES.map((n) => (
              <button key={n} className={state.days === n ? 'on' : ''} onClick={() => { onSave(pickDays(state, n)); setMenu('none'); }}>{n}</button>
            ))}
          </div>
          {menu === 'days' && <button className="btn secondary" onClick={() => setMenu('none')}>Cancel</button>}
        </section>
      ) : (
        <>
          <h2 className="section-label">Today{next ? ` · Day ${next.index + 1} of ${plan.length}` : ''}</h2>
          {next ? <DayCard day={next} state={state} onSave={onSave} onOpen={onOpen} big /> : (
            <p className="card">Every day of this week is done or skipped. The next week starts on {addLabel(state)}.</p>
          )}
          <h2 className="section-label">This week</h2>
          <div className="uap-days">
            {plan.map((d) => <DayCard key={d.index} day={d} state={state} onSave={onSave} onOpen={onOpen} />)}
          </div>
        </>
      )}

      <div className="uap-actions">
        {state.days && !state.pausedOn && <button className="btn secondary" onClick={() => setMenu(menu === 'days' ? 'none' : 'days')}>Change days</button>}
        {!state.pausedOn && <button className="btn secondary" onClick={() => change(pause(state, today), 'Week paused')}>Pause week</button>}
        <button className="btn secondary" onClick={() => { setMenu(menu === 'restart' ? 'none' : 'restart'); setConfirm(null); }}>Restart…</button>
      </div>
      {menu === 'restart' && (
        <section className="card uap-restart">
          {confirm ? (
            <>
              <p>{confirm === 'program' ? 'Restart the whole program from Preparation week 1?' : confirm === 'phase' ? `Restart ${phase.name} from week 1?` : `Restart week ${state.week} from today?`} Past workouts stay on your calendar.</p>
              <button className="btn" onClick={() => { change(restart(state, confirm, today), 'Restarted'); setMenu('none'); }}>Restart</button>
              <button className="btn secondary" onClick={() => setConfirm(null)}>Cancel</button>
            </>
          ) : (
            <>
              <button className="btn secondary" onClick={() => setConfirm('week')}>Restart this week</button>
              <button className="btn secondary" onClick={() => setConfirm('phase')}>Restart {phase.name}</button>
              <button className="btn secondary" onClick={() => setConfirm('program')}>Restart the whole program</button>
            </>
          )}
        </section>
      )}
    </>
  );
}

/** "3 exercises" or "1 drill". */
export function countLabel(w: Workout): string {
  const n = w.items.length;
  const noun = w.kind === 'lift' || w.kind === 'core' ? 'exercise' : 'drill';
  return `${n} ${noun}${n === 1 ? '' : 's'}`;
}

function addLabel(s: ProgramState): string {
  const [y, m, d] = s.weekStart.split('-').map(Number);
  const t = new Date(y, m - 1, d + 7);
  return t.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

interface DayCardProps {
  day: PlanDayView;
  state: ProgramState;
  onSave: (s: ProgramState) => void;
  onOpen: (workoutId: string, slotId: string) => void;
  big?: boolean;
}

function DayCard({ day, state, onSave, onOpen, big }: DayCardProps) {
  return (
    <section className={`uap-day${big ? ' big' : ''}`}>
      <p className="uap-day-head">Day {day.index + 1}{day.label ? ` · ${day.label}` : ''}</p>
      {day.slots.map((s) => {
        const st = slotState(state, s.id);
        return (
          <div key={s.id} className={`uap-slot ${st}`}>
            <button className="uap-slot-main" onClick={() => onOpen(s.workout.id, s.id)}>
              <span className="uap-check" aria-hidden>{st === 'done' ? '✓' : st === 'skipped' ? '–' : ''}</span>
              <span>
                <strong>{s.workout.name}</strong>
                {s.note && <small> · {s.note}</small>}
                <small className="uap-slot-sub">{st === 'done' ? 'Done' : st === 'skipped' ? 'Skipped' : countLabel(s.workout)}</small>
              </span>
            </button>
            {st === 'todo' && <button className="btn secondary" onClick={() => onSave(skip(state, s.id))}>Skip</button>}
            {st === 'skipped' && <button className="btn secondary" onClick={() => onSave(unskip(state, s.id))}>Unskip</button>}
          </div>
        );
      })}
    </section>
  );
}
