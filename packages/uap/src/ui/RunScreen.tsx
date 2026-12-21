// The guided walkthrough (BRD §5), laid out like Strength (Paul, 2026-12-21): one screen per
// block (A1 and A2 together are block A), a total clock and block progress bar, tabs between the
// block's exercises with their set counts, "Set 2 of 3" with Complete set, and a rest timer that
// moves to the next exercise (A1 → A2 → A1) and never blocks. Lifts keep a weight and reps entry
// per set, prefilled from last time; timed holds and drills keep their countdown.
import { useEffect, useRef, useState } from 'react';
import { MODULES, useWakeLock } from '@work-ouch/shell';
import { phaseOf } from '../domain/program';
import { hasMax, isCable, maxKey, parseLb } from '../domain/maxes';
import {
  blockDone, blockHow, clearRest, completeSet, goTo, repCount, restLeft, secLabel, setField, setsDone, showItem,
  startRest, steps, type ActiveRun, type Step,
} from '../domain/walk';
import type { Workout } from '../domain/types';
import { Cue, ExerciseLinks } from './ExerciseInfo';
import { useMaxes, useNow } from './hooks';
import { beep } from './sound';

interface Props { workout: Workout; run: ActiveRun; onChange: (r: ActiveRun) => void; onEnd: () => void }

const mmss = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};

export function RunScreen({ workout: w, run, onChange, onEnd }: Props) {
  useWakeLock();
  const list = steps(w, run.week);
  const step = list[run.step];
  const now = useNow(true);
  const left = restLeft(run, now);
  const color = MODULES.uap.strong;
  const lifting = w.kind === 'lift' || w.kind === 'core';
  const [maxes, setMax] = useMaxes();
  const [editing, setEditing] = useState<string | null>(null);
  useEffect(() => { window.scrollTo(0, 0); }, [run.step]);

  // Rest countdown: 3-2-1 beeps, then a long tone and a buzz.
  const lastSec = useRef<number | null>(null);
  useEffect(() => {
    if (!run.rest) { lastSec.current = null; return; }
    const s = Math.ceil(left / 1000);
    if (s !== lastSec.current) {
      if (s >= 1 && s <= 3) beep();
      if (s === 0 && lastSec.current !== null && lastSec.current > 0) { beep(450, 660); navigator.vibrate?.([200, 100, 200]); }
      lastSec.current = s;
    }
  }, [left, run.rest]);

  // Swipe left/right on the exercise card moves between A1 and A2.
  const touchX = useRef<number | null>(null);

  if (!step) {
    return (
      <main className="uap-run">
        <p>That's every block.</p>
        <button className="btn" onClick={onEnd}>Finish workout</button>
        <button className="btn secondary" onClick={() => onChange(goTo(run, list.length - 1, list.length - 1))}>‹ Back</button>
      </main>
    );
  }

  const last = run.step === list.length - 1;
  const i = Math.min(run.ex ?? 0, step.items.length - 1);
  const after = step.items.at(-1)?.item.after;
  const done = blockDone(run, step);
  const completeBlock = () => {
    if (last) { onEnd(); return; }
    const moved = goTo(run, run.step + 1, list.length - 1);
    onChange(after ? startRest(moved, after, Date.now()) : moved);
  };
  const onTouchEnd = (x: number) => {
    if (touchX.current === null || step.items.length < 2) return;
    const dx = x - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    const n = step.items.length;
    onChange(showItem(run, (i + (dx < 0 ? 1 : n - 1)) % n));
  };

  return (
    <>
      <div className="uap-head" style={{ background: color }}>
        <div className="uap-top">
          <span>{phaseOf(w.id)?.name} · {w.name} · Week {run.week}</span>
          <button onClick={onEnd}>End</button>
        </div>
      </div>
      <main className="uap-run">
        <div className="uap-label-row">
          <span className="uap-blockno">Block {step.letter} · {run.step + 1} of {list.length}</span>
          <span className="uap-clock" role="timer" aria-label="Total time">{clock(now - run.startedAt)}</span>
        </div>
        <div className="uap-bar" aria-hidden="true">
          {list.map((s, k) => <i key={k} className={k < run.step || blockDone(run, s) ? 'done' : k === run.step ? 'now' : ''} />)}
        </div>
        <p className="uap-how">{blockHow(step)}</p>

        {step.items.length > 1 && (
          <div className="uap-tabs" role="tablist" style={{ gridTemplateColumns: `repeat(${step.items.length}, minmax(0, 1fr))` }}>
            {step.items.map((si, j) => (
              <button key={si.index} role="tab" aria-selected={j === i} className={j === i ? 'on' : ''} onClick={() => onChange(showItem(run, j))}>
                <span className="uap-tab-code">{si.item.slot}</span> {si.item.name}{' '}
                <span className="uap-tab-count">{setsDone(run, si.index)}/{(run.sets[si.index] ?? []).length}</span>
              </button>
            ))}
          </div>
        )}

        <section
          className="uap-ex" key={`${run.step}-${i}`}
          onTouchStart={(ev) => { touchX.current = ev.touches[0].clientX; }}
          onTouchEnd={(ev) => onTouchEnd(ev.changedTouches[0].clientX)}
        >
          <ExerciseCard step={step} i={i} run={run} lifting={lifting} onChange={onChange} onEditMax={setEditing} max={maxes[maxKey(step.items[i].item.name)]?.lb} />
        </section>

        <button className={`btn uap-complete${done ? '' : ' outline'}`} style={done ? { background: color, color: '#fff' } : undefined} onClick={completeBlock}>
          {last ? 'Complete workout' : 'Complete block'}
        </button>
        <div className="uap-run-links">
          <button disabled={run.step === 0} onClick={() => onChange(goTo(run, run.step - 1, list.length - 1))}>‹ Back a block</button>
          <button className="danger" onClick={onEnd}>End</button>
        </div>
      </main>
      {run.rest && (
        <div className={`uap-rest${left === 0 ? ' over' : ''}`} role="timer" aria-label="Rest">
          <span>{left > 0 ? `Rest ${mmss(left)}` : 'Rest over: go!'}{run.rest.next ? `, then ${run.rest.next}` : ''}</span>
          {left > 0 && <button onClick={() => onChange(startRest(run, Math.ceil(left / 1000) + 15, Date.now(), run.rest?.next))}>+15 s</button>}
          <button onClick={() => onChange(clearRest(run))}>{left > 0 ? 'Skip' : 'OK'}</button>
        </div>
      )}
      {editing && (
        <MaxSheet name={editing} current={maxes[maxKey(editing)]?.lb} onClose={() => setEditing(null)}
          onSave={(lb) => { setMax(editing, lb); setEditing(null); }} />
      )}
    </>
  );
}

/** Edit one current max. Saves right away; an empty box clears it. */
function MaxSheet({ name, current, onSave, onClose }: { name: string; current?: number; onSave: (lb: number | null) => void; onClose: () => void }) {
  const [text, setText] = useState(current != null ? String(current) : '');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <form className="sheet uap-max-sheet" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSave(parseLb(text)); }}>
        <p className="muted">Current max</p>
        <h2>{name}</h2>
        <label htmlFor="uap-max-in" className="muted">
          Heaviest weight at the normal reps (lb). {isCable(name) ? 'The weight on the stack.' : 'One dumbbell or kettlebell, or the whole bar.'}
        </label>
        <input id="uap-max-in" ref={input} type="number" inputMode="decimal" min="0" step="0.5" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="uap-two">
          <button type="button" className="btn secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn">Save</button>
        </div>
        {current != null && <button type="button" className="uap-link danger" onClick={() => onSave(null)}>Clear max</button>}
      </form>
    </div>
  );
}

interface CardProps {
  step: Step; i: number; run: ActiveRun; lifting: boolean; max?: number;
  onChange: (r: ActiveRun) => void; onEditMax: (name: string) => void;
}

function ExerciseCard({ step, i, run, lifting, max, onChange, onEditMax }: CardProps) {
  const { index, item, dose } = step.items[i];
  const sets = run.sets[index] ?? [];
  const nDone = sets.filter((e) => e.done).length;
  const all = nDone >= sets.length;
  const current = all ? sets.length - 1 : sets.findIndex((e) => !e.done);
  const weighted = lifting && !dose.work;
  const rest = dose.rest ? secLabel(dose.rest) : dose.repRest ? `${secLabel(dose.repRest)} / rep` : '–';
  const doneSets = sets.filter((e) => e.done && (e.weight.trim() || e.reps.trim()));
  return (
    <>
      <p className="uap-code">{item.slot}</p>
      <h2 className="uap-name">{item.name}</h2>
      <div className="uap-stats">
        <div><span>Sets</span><b>{dose.sets}</b></div>
        <div><span>Reps</span><b>{dose.reps}</b></div>
        <div><span>Rest</span><b>{rest}</b></div>
      </div>
      {item.tempo && <p className="uap-tempo">Tempo {item.tempo}</p>}
      {item.note && <p className="uap-cue">{item.note}</p>}
      {dose.work && (
        <IntervalTimer key={`${run.step}-${index}-${nDone}`} work={dose.work} rest={dose.repRest ?? 0} reps={dose.repRest ? repCount(dose) : 1}
          onDone={() => { if (!all) onChange(completeSet(showItem(run, i), step, Date.now())); }} />
      )}
      {weighted && current >= 0 && (
        <div className="uap-entry">
          <label>
            <span>Weight</span>
            <input inputMode="decimal" aria-label={`Set ${current + 1} weight`} placeholder="wt" value={sets[current].weight}
              onChange={(ev) => onChange(setField(run, index, current, 'weight', ev.target.value))} />
          </label>
          <label>
            <span>Reps</span>
            <input inputMode="numeric" aria-label={`Set ${current + 1} reps`} placeholder="reps" value={sets[current].reps}
              onChange={(ev) => onChange(setField(run, index, current, 'reps', ev.target.value))} />
          </label>
        </div>
      )}
      <div className="uap-setrow">
        <div className="uap-setrow-main">
          <b>{all ? `All ${sets.length} sets done` : `Set ${nDone + 1} of ${sets.length}`}</b>
          <div className="uap-bar small" aria-hidden="true">
            {sets.map((e, k) => <i key={k} className={e.done ? 'done' : ''} />)}
          </div>
        </div>
        <button className={all ? 'uap-undo' : 'uap-set-btn'} onClick={() => onChange(completeSet(showItem(run, i), step, Date.now()))}>
          {all ? 'Undo set' : 'Complete set'}
        </button>
      </div>
      {doneSets.length > 0 && weighted && (
        <p className="muted uap-done-sets">Done: {doneSets.map((e) => `${e.weight || '–'}×${e.reps || '–'}`).join(' · ')}</p>
      )}
      <Cue name={item.name} />
      {hasMax(item.name) && (
        <div className="uap-max">
          <div><span>Your max</span><b>{max != null ? `${max} lb` : 'Set your max'}</b></div>
          <button onClick={() => onEditMax(item.name)}>{max != null ? 'Edit' : 'Set max'}</button>
        </div>
      )}
      <ExerciseLinks name={item.name} />
    </>
  );
}

/** Work/rest countdown for timed holds and drills: `reps` rounds of `work` s, `rest` s between. */
function IntervalTimer({ work, rest, reps, onDone }: { work: number; rest: number; reps: number; onDone: () => void }) {
  const [startAt, setStartAt] = useState<number | null>(null);
  const now = useNow(startAt !== null, 200);
  const cycle = (work + rest) * 1000;
  const total = reps * work * 1000 + (reps - 1) * rest * 1000;
  const t = startAt === null ? 0 : now - startAt;
  const finished = startAt !== null && t >= total;
  const rep = Math.min(reps, Math.floor(t / cycle) + 1);
  const inRep = t - (rep - 1) * cycle;
  const working = inRep < work * 1000;
  const left = working ? work * 1000 - inRep : cycle - inRep;
  const phaseKey = `${rep}-${working}`;
  const lastKey = useRef(phaseKey);
  const lastSec = useRef(0);
  const fired = useRef(false);

  useEffect(() => {
    if (startAt === null) return;
    if (finished) {
      if (!fired.current) { fired.current = true; beep(450, 660); navigator.vibrate?.([200, 100, 200]); onDone(); }
      return;
    }
    if (phaseKey !== lastKey.current) { lastKey.current = phaseKey; beep(300, working ? 880 : 520); navigator.vibrate?.(120); }
    const s = Math.ceil(left / 1000);
    if (s !== lastSec.current && s >= 1 && s <= 3) beep();
    lastSec.current = s;
  }, [startAt, finished, phaseKey, working, left, onDone]);

  if (startAt === null) {
    return (
      <button className="btn uap-timer-start" onClick={() => { fired.current = false; setStartAt(Date.now()); }}>
        ▶ Start {reps > 1 ? `${reps} × ${work} s on / ${rest} s off` : `${work} s`}
      </button>
    );
  }
  return (
    <div className={`uap-timer${working ? ' work' : ' rest'}`} role="timer">
      <span className="uap-timer-clock">{finished ? 'Done' : mmss(left)}</span>
      <span>{finished ? `${reps > 1 ? `${reps} reps` : 'Set'} done` : `${working ? 'Work' : 'Rest'}${reps > 1 ? ` · rep ${rep} of ${reps}` : ''}`}</span>
      <button className="btn secondary" onClick={() => setStartAt(null)}>{finished ? 'Again' : 'Stop'}</button>
    </div>
  );
}
