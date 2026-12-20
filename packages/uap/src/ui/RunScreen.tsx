// The guided walkthrough (BRD §5): one step (a letter: superset, circuit or drill) per page.
// Lifts get a weight and reps entry per set; timed holds and drills get a countdown; ticking a
// set starts its rest timer, which beeps and buzzes at the end but never blocks.
import { useEffect, useRef, useState } from 'react';
import { MODULES, useWakeLock } from '@work-ouch/shell';
import { phaseOf } from '../domain/program';
import {
  clearRest, doseLabel, goTo, repCount, restLeft, secLabel, setField, startRest, steps, toggleSet,
  type ActiveRun, type StepItem,
} from '../domain/walk';
import type { Workout } from '../domain/types';
import { Cue, ExerciseLinks } from './ExerciseInfo';
import { useNow } from './hooks';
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
  const color = MODULES.uap.strong;
  const lifting = w.kind === 'lift' || w.kind === 'core';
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

  if (!step) {
    return (
      <main className="uap-run">
        <p>That's every step.</p>
        <button className="btn" onClick={onEnd}>Finish workout</button>
        <button className="btn secondary" onClick={() => onChange(goTo(run, list.length - 1, list.length - 1))}>‹ Back</button>
      </main>
    );
  }

  const last = run.step === list.length - 1;
  const after = step.items.at(-1)?.item.after;
  const next = () => {
    if (last) { onEnd(); return; }
    const moved = goTo(run, run.step + 1, list.length - 1);
    onChange(after ? startRest(moved, after, Date.now()) : moved);
  };

  return (
    <>
      <div className="uap-head" style={{ background: color }}>
        <div className="uap-top">
          <span>{phaseOf(w.id)?.name} · {w.name} · Week {run.week}</span>
          <button onClick={onEnd}>End</button>
        </div>
        <div className="uap-progress"><i style={{ width: `${((run.step + 1) / list.length) * 100}%` }} /></div>
      </div>
      <main className="uap-run">
        <section className="uap-page" key={run.step}>
          <p className="uap-no">Step {run.step + 1} of {list.length}{step.items.length > 1 ? ' · do these together' : ''}</p>
          {step.items.map((si) => (
            <ItemCard key={si.index} si={si} run={run} lifting={lifting} onChange={onChange} />
          ))}
          <div className="uap-nav">
            <button className="btn secondary" disabled={run.step === 0} onClick={() => onChange(goTo(run, run.step - 1, list.length - 1))}>‹ Previous</button>
            {!last && <button className="btn secondary" onClick={() => onChange(goTo(run, run.step + 1, list.length - 1))}>Skip</button>}
            <button className="btn" style={{ background: color, color: '#fff' }} onClick={next}>{last ? 'Finish' : 'Next ›'}</button>
          </div>
          {after && !last && <p className="muted uap-after">Rest {secLabel(after)} before the next step (starts when you tap Next).</p>}
        </section>
      </main>
      {run.rest && (
        <div className={`uap-rest${left === 0 ? ' over' : ''}`} role="timer" aria-label="Rest">
          <span>{left > 0 ? `Rest ${mmss(left)}` : 'Rest over: go!'}</span>
          {left > 0 && <button onClick={() => onChange(startRest(run, Math.ceil(left / 1000) + 15, Date.now()))}>+15 s</button>}
          <button onClick={() => onChange(clearRest(run))}>{left > 0 ? 'Skip rest' : 'OK'}</button>
        </div>
      )}
    </>
  );
}

function ItemCard({ si, run, lifting, onChange }: { si: StepItem; run: ActiveRun; lifting: boolean; onChange: (r: ActiveRun) => void }) {
  const { index, item, dose } = si;
  const sets = run.sets[index] ?? [];
  const tick = (j: number) => onChange(toggleSet(run, index, j, dose.rest, Date.now()));
  const weighted = lifting && !dose.work;
  return (
    <div className="uap-item run">
      <h2 className="uap-name">{item.slot}. {item.name}</h2>
      <p className="uap-dose">{doseLabel(dose)}{item.tempo ? ` · tempo ${item.tempo}` : ''}</p>
      {item.note && <p className="uap-cue">{item.note}</p>}
      <Cue name={item.name} />
      <ExerciseLinks name={item.name} />
      {dose.work && <IntervalTimer key={`${run.step}-${index}`} work={dose.work} rest={dose.repRest ?? 0} reps={dose.repRest ? repCount(dose) : 1}
        onDone={() => { const j = sets.findIndex((e) => !e.done); if (j >= 0) tick(j); }} />}
      <table className="uap-sets">
        <tbody>
          {sets.map((e, j) => (
            <tr key={j} className={e.done ? 'done' : ''}>
              <th scope="row">Set {j + 1}</th>
              {weighted && (
                <>
                  <td><input inputMode="decimal" aria-label={`Set ${j + 1} weight`} placeholder="wt" value={e.weight}
                    onChange={(ev) => onChange(setField(run, index, j, 'weight', ev.target.value))} /></td>
                  <td><input inputMode="numeric" aria-label={`Set ${j + 1} reps`} placeholder="reps" value={e.reps}
                    onChange={(ev) => onChange(setField(run, index, j, 'reps', ev.target.value))} /></td>
                </>
              )}
              <td><button className="uap-tick" aria-pressed={e.done} aria-label={`Set ${j + 1} done`} onClick={() => tick(j)}>{e.done ? '✓' : ''}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
