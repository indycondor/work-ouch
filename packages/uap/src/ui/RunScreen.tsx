// The guided walkthrough (BRD §5), laid out like Strength (Paul, 2026-12-21): one screen per
// block (A1 and A2 together are block A), a total clock and block progress bar, tabs between the
// block's exercises with their set counts, "Set 2 of 3" with Complete set, and a rest timer that
// moves to the next exercise (A1 → A2 → A1) and never blocks. Lifts keep a weight and reps entry
// per set; timed holds and drills keep their countdown. Lifts with a max track weight as in Strength
// (Paul, 2026-12-29): "Weight (lb) · Max · Edit" over UAP's weight and reps boxes (kept side by
// side, Paul's pick); the weight starts from the max or the set before, reps come from last time.
import { useEffect, useRef, useState } from 'react';
import {
  BlockProgress, CompleteBlock, NewMax, NumberBox, RestBar, RunHeader, RunLinks, modStyle, useWakeLock, workoutClock, type NewMaxNews,
} from '@work-ouch/shell';
import { beatsMax } from '@work-ouch/core';
import { phaseOf } from '../domain/program';
import { hasMax, isCable, maxKey, parseLb } from '../domain/maxes';
import {
  blockDone, blockHow, clearRest, completeSet, goTo, repCount, restLeft, secLabel, setField, setReps, setWeight, setsDone, showItem,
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

export function RunScreen({ workout: w, run, onChange, onEnd }: Props) {
  useWakeLock();
  const list = steps(w, run.week);
  const step = list[run.step];
  const now = useNow(true);
  const left = restLeft(run, now);
  const lifting = w.kind === 'lift' || w.kind === 'core';
  const [maxes, setMax] = useMaxes();
  const [editing, setEditing] = useState<string | null>(null);
  const [news, setNews] = useState<NewMaxNews | null>(null);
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
      <main className="wo-screen" style={modStyle('uap')}>
        <p>That's every block.</p>
        <button className="wo-primary" onClick={onEnd}>Complete workout</button>
        <button className="wo-outline" onClick={() => onChange(goTo(run, list.length - 1, list.length - 1))}>‹ Back a block</button>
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
      <RunHeader module="uap" title={`${phaseOf(w.id)?.name} · ${w.name} · Week ${run.week}`} onEnd={onEnd} />
      <main className="wo-screen wo-run uap-run" style={modStyle('uap')}>
        <BlockProgress
          label={`Block ${step.letter} · ${run.step + 1} of ${list.length}`}
          clock={workoutClock(now - run.startedAt)}
          blocks={list.map((s, k) => (k < run.step || blockDone(run, s) ? 'done' : k === run.step ? 'now' : ''))}
          how={blockHow(step)}
        />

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
          <ExerciseCard step={step} i={i} run={run} lifting={lifting} onChange={onChange} onEditMax={setEditing} max={maxes[maxKey(step.items[i].item.name)]?.lb}
            onNewMax={(name, lb, was) => { setMax(name, lb); setNews({ name, lb, was }); }} />
        </section>

        <CompleteBlock done={done} last={last} onClick={completeBlock} />
        <RunLinks>
          <button disabled={run.step === 0} onClick={() => onChange(goTo(run, run.step - 1, list.length - 1))}>‹ Back a block</button>
          <button className="danger" onClick={onEnd}>End</button>
        </RunLinks>
      </main>
      {run.rest && (
        <RestBar module="uap" left={left} next={run.rest.next} onSkip={() => onChange(clearRest(run))}
          extra={<button onClick={() => onChange(startRest(run, Math.ceil(left / 1000) + 15, Date.now(), run.rest?.next))}>+15 s</button>} />
      )}
      {news && <NewMax module="uap" news={news} onDone={() => setNews(null)} onUndo={() => { setMax(news.name, news.was); setNews(null); }} />}
      {editing && (
        <MaxSheet name={editing} current={maxes[maxKey(editing)]?.lb} onClose={() => setEditing(null)}
          onSave={(lb) => { setMax(editing, lb); setEditing(null); }} />
      )}
    </>
  );
}

/** Edit one current max. Saves right away; an empty box clears it. */
export function MaxSheet({ name, current, onSave, onClose }: { name: string; current?: number; onSave: (lb: number | null) => void; onClose: () => void }) {
  const [text, setText] = useState(current != null ? String(current) : '');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  return (
    <div className="sheet-backdrop top" onClick={onClose}>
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
  onNewMax: (name: string, lb: number, was: number) => void;
}

function ExerciseCard({ step, i, run, lifting, max, onChange, onEditMax, onNewMax }: CardProps) {
  const { index, item, dose } = step.items[i];
  const sets = run.sets[index] ?? [];
  const nDone = sets.filter((e) => e.done).length;
  const all = nDone >= sets.length;
  const current = all ? sets.length - 1 : sets.findIndex((e) => !e.done);
  const weighted = lifting && !dose.work;
  const rest = dose.rest ? secLabel(dose.rest) : dose.repRest ? `${secLabel(dose.repRest)} / rep` : '–';
  const doneSets = sets.filter((e) => e.done && (e.weight.trim() || e.reps.trim()));
  const maxed = weighted && hasMax(item.name);
  const defaultLb = maxed && current >= 0 ? setWeight(run, index, current, max) : null;
  const maxOf = (name: string) => (name === item.name && hasMax(name) ? max ?? null : undefined);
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
          onDone={() => { if (!all) onChange(completeSet(showItem(run, i), step, Date.now(), maxOf)); }} />
      )}
      {maxed && (
        <div className="uap-weights-head">
          <span>Weight (lb)</span>
          <button onClick={() => onEditMax(item.name)}>{max != null ? `Max ${max} · Edit` : 'Set your max'}</button>
        </div>
      )}
      {weighted && current >= 0 && (
        <div className="uap-entry">
          <label>
            <span>Weight</span>
            <NumberBox key={`${index}-${current}`} label={`Set ${current + 1} weight`} hint={maxed && defaultLb !== null ? String(defaultLb) : 'wt'}
              value={sets[current].weight || (maxed && defaultLb !== null ? String(defaultLb) : '')}
              onType={(text) => onChange(setField(run, index, current, 'weight', text))} />
          </label>
          <label>
            <span>Reps</span>
            <NumberBox key={`${index}-${current}`} inputMode="numeric" label={`Set ${current + 1} reps`} hint={setReps(run, index, current) || 'reps'} value={sets[current].reps || setReps(run, index, current)}
              onType={(text) => onChange(setField(run, index, current, 'reps', text))} />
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
        <button className={all ? 'uap-undo' : 'uap-set-btn'} onClick={() => {
          if (!all && maxed && max != null) {
            const lb = beatsMax(max, setWeight(run, index, current, max), Number.parseInt(setReps(run, index, current), 10) || null, dose.reps);
            if (lb !== null) onNewMax(item.name, lb, max);
          }
          onChange(completeSet(showItem(run, i), step, Date.now(), maxOf));
        }}>
          {all ? 'Undo set' : 'Complete set'}
        </button>
      </div>
      {doneSets.length > 0 && weighted && (
        <p className="muted uap-done-sets">Done: {doneSets.map((e) => `${e.weight || '–'}×${e.reps || '–'}`).join(' · ')}</p>
      )}
      <Cue name={item.name} />
      {hasMax(item.name) && !maxed && (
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
