// One block at a time (BRD §5): total clock, block progress, tabs between exercises in a superset,
// weight per set (the current max unless changed), Complete set and a rest timer that never blocks, GIF, Swap.
import { useEffect, useRef, useState } from 'react';
import {
  BlockProgress, CompleteBlock, NewMax, NumberBox, RestBar, RunHeader, RunLinks, modStyle, useWakeLock, workoutClock, type NewMaxNews,
} from '@work-ouch/shell';
import { beatsMax } from '@work-ouch/core';
import { blockHow, codeOf, nameOf, setupTitle } from '../domain/build';
import { cueFor, exerciseById, hasMax } from '../domain/library';
import type { StrengthMax } from '../domain/maxes';
import {
  blockDone, completeBlock, completeSet, exerciseDone, goToBlock, isLastBlock, restLeft, setWeight, showExercise, skipRest,
  setReps, swapInRun, typeReps, typeWeight, type ActiveRun,
} from '../domain/run';
import { swapOptions } from '../domain/build';
import { GifOverlay } from './Overlays';
import { useNow } from './hooks';
import { beep } from './sound';

interface Props {
  run: ActiveRun;
  maxes: Record<string, StrengthMax>;
  onChange: (r: ActiveRun) => void;
  onEditMax: (exerciseId: string) => void;
  /** Saves a max (the new-max celebration sets it, and its Undo puts the old one back). */
  onSetMax: (exerciseId: string, lb: number) => void;
  onFinish: () => void;
}


export function BlockScreen({ run, maxes, onChange, onEditMax, onSetMax, onFinish }: Props) {
  const [news, setNews] = useState<(NewMaxNews & { id: string }) | null>(null);
  useWakeLock();
  const now = useNow(true);
  const [gif, setGif] = useState(false);
  const b = run.block ?? 0;
  const blk = run.workout.blocks[b];
  const i = Math.min(run.ex, blk.length - 1);
  const p = blk[i];
  const e = exerciseById(p.id);
  const done = run.sets[b][i];
  const allSets = exerciseDone(run, b, i);
  const code = (j: number) => codeOf(b, j, blk.length);
  const left = restLeft(run, now);
  const last = isLastBlock(run);
  const max = maxes[p.id];
  const maxOf = (id: string) => maxes[id]?.lb;
  const canSwap = swapOptions(run.workout, b, i).length > 0;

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
  const onTouchEnd = (x: number) => {
    if (touchX.current === null || blk.length < 2) return;
    const dx = x - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    onChange(showExercise(run, (i + (dx < 0 ? 1 : blk.length - 1)) % blk.length));
  };

  return (
    <>
      <RunHeader module="strength" title={setupTitle(run.workout.setup)} onEnd={onFinish} />
      <main className="wo-screen wo-run" style={modStyle('strength')}>
        <BlockProgress
          label={`Block ${b + 1} of ${run.workout.blocks.length}`}
          clock={workoutClock(now - (run.startedAt ?? now))}
          blocks={run.workout.blocks.map((_, k) => (k < b || run.completed[k] ? 'done' : k === b ? 'now' : ''))}
          how={blockHow(blk, b)}
        />

        {blk.length > 1 && (
          <div className="st-tabs" role="tablist" style={{ gridTemplateColumns: `repeat(${blk.length}, minmax(0, 1fr))` }}>
            {blk.map((q, j) => (
              <button key={j} role="tab" aria-selected={j === i} className={j === i ? 'on' : ''} onClick={() => onChange(showExercise(run, j))}>
                <span className="st-tab-code">{code(j)}</span> {nameOf(q.id)} <span className="st-tab-count">{run.sets[b][j]}/{q.sets}</span>
              </button>
            ))}
          </div>
        )}

        <section
          className="st-ex" key={`${b}-${i}-${p.id}`}
          onTouchStart={(ev) => { touchX.current = ev.touches[0].clientX; }}
          onTouchEnd={(ev) => onTouchEnd(ev.changedTouches[0].clientX)}
        >
          <p className="st-code">{code(i)}</p>
          <h2 className="st-name">{nameOf(p.id)}</h2>
          <div className="st-stats">
            <div><span>Sets</span><b>{p.sets}</b></div>
            <div><span>Reps</span><b>{p.target}</b></div>
            <div><span>Rest</span><b>{p.restLabel}</b></div>
          </div>
          {e && hasMax(e) && (() => {
            // Weight and reps together for the current set, as in UAP (Paul, 2026-12-29).
            const k = Math.min(done, p.sets - 1);
            const lb = setWeight(run, b, i, k, maxOf);
            const row = run.weights?.[b]?.[i] ?? [];
            const doneSets = Array.from({ length: done }, (_, j) => `${setWeight(run, b, i, j, maxOf) ?? '–'}×${setReps(run, b, i, j) ?? '–'}`);
            const reps = setReps(run, b, i, k);
            return (
              <div className="st-weights">
                <div className="st-weights-head">
                  <span>Weight (lb)</span>
                  <button onClick={() => onEditMax(p.id)}>{max ? `Max ${max.lb} · Edit` : 'Set your max'}</button>
                </div>
                <div className="st-entry">
                  <label>
                    <span>Weight</span>
                    <NumberBox key={`w-${b}-${i}-${k}`} label={`Set ${k + 1} weight in pounds`} hint={lb !== null ? String(lb) : 'wt'}
                      value={row[k]?.typed || (lb !== null ? String(lb) : '')} onType={(text) => onChange(typeWeight(run, k, text))} />
                  </label>
                  <label>
                    <span>Reps</span>
                    <NumberBox key={`r-${b}-${i}-${k}`} inputMode="numeric" label={`Set ${k + 1} reps`} hint={reps !== null ? String(reps) : String(p.target)}
                      value={row[k]?.reps || (reps !== null ? String(reps) : '')} onType={(text) => onChange(typeReps(run, k, text))} />
                  </label>
                </div>
                {doneSets.length > 0 && <p className="muted st-done-sets">Done: {doneSets.join(' · ')}</p>}
              </div>
            );
          })()}
          <div className="st-sets">
            <div className="st-sets-main">
              <b>{allSets ? `All ${p.sets} sets done` : `Set ${done + 1} of ${p.sets}`}</b>
              <div className="st-bar small" aria-hidden="true">
                {Array.from({ length: p.sets }, (_, k) => <i key={k} className={k < done ? 'done' : ''} />)}
              </div>
            </div>
            <button className={allSets ? 'st-undo' : 'st-set-btn'} onClick={() => {
              if (!allSets && e && hasMax(e)) {
                const lb = beatsMax(max?.lb, setWeight(run, b, i, done, maxOf), setReps(run, b, i, done), p.target);
                if (lb !== null && max) { onSetMax(p.id, lb); setNews({ id: p.id, name: nameOf(p.id), lb, was: max.lb }); }
              }
              onChange(completeSet(run, Date.now(), code, maxOf));
            }}>
              {allSets ? 'Undo set' : 'Complete set'}
            </button>
          </div>
          <p className="st-cue">{cueFor(p.id)}</p>
          {e && <p className="st-equip">{e.equipment}</p>}
          <button className="st-outline" onClick={() => setGif(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            Show GIF
          </button>
        </section>

        <CompleteBlock
          done={blockDone(run, b)} last={last}
          onClick={() => {
            if (last) { onChange(completeBlock(run)); onFinish(); } else onChange(completeBlock(run));
          }}
        />
        <RunLinks>
          <button disabled={b === 0} onClick={() => onChange(goToBlock(run, b - 1))}>‹ Back a block</button>
          <button disabled={!canSwap} onClick={() => onChange(swapInRun(run, Math.random))}>Swap exercise</button>
          <button className="danger" onClick={onFinish}>End</button>
        </RunLinks>
      </main>
      {run.rest && <RestBar module="strength" left={left} next={run.rest.next ?? undefined} onSkip={() => onChange(skipRest(run))} />}
      {gif && <GifOverlay exerciseId={p.id} onClose={() => setGif(false)} />}
      {news && <NewMax module="strength" news={news} onDone={() => setNews(null)} onUndo={() => { onSetMax(news.id, news.was); setNews(null); }} />}
    </>
  );
}
