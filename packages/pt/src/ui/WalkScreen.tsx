import { useState } from 'react';
import { complete } from '@work-ouch/cloud';
import { localIsoDay } from '@work-ouch/core';
import { ModuleHeader, MODULES, useSession } from '@work-ouch/shell';
import { formatDose, picked, type ExerciseSet } from '../domain/library';
import { completeStep, current, endWalk, isFinished, previousExercise, skipExercise, startWalk, stepLabel, type Walk } from '../domain/walk';
import { Timer } from './Timer';
import { useWakeLock } from './useWakeLock';

interface Props {
  set: ExerciseSet;
  ids: string[];
  onExit: () => void;
}

const color = MODULES.pt.strong;

export function WalkScreen({ set, ids, onExit }: Props) {
  const [walk, setWalk] = useState<Walk>(() => startWalk(picked(set, ids), Date.now()));
  // The walk as it was before "End", so an accidental tap can be undone.
  const [beforeEnd, setBeforeEnd] = useState<Walk | null>(null);
  useWakeLock();

  if (isFinished(walk)) {
    return <Finish set={set} walk={walk} onResume={beforeEnd ? () => { setWalk(beforeEnd); setBeforeEnd(null); } : undefined} onExit={onExit} />;
  }

  const c = current(walk)!;
  const total = walk.exercises.length;
  const next = walk.exercises[walk.at + 1];
  const label = stepLabel(c.step);
  const advance = () => setWalk((w) => completeStep(w));

  return (
    <>
      <div className="pt-walk-top" style={{ background: color }}>
        <button className="mod-back" onClick={() => { setBeforeEnd(walk); setWalk(endWalk(walk)); }}>End</button>
        <span>{walk.at + 1} of {total}</span>
      </div>
      <div className="pt-progress"><i style={{ width: `${(walk.at / total) * 100}%`, background: color }} /></div>
      <main className="pt-walk">
        {c.exercise.group && <p className="pt-group">{c.exercise.group}</p>}
        <h1 className="pt-title">{c.exercise.name}</h1>
        <p className="pt-dose">{formatDose(c.exercise.dose)}</p>
        {c.exercise.note && <p className="muted">{c.exercise.note}</p>}

        <section className="card pt-step">
          {label && <p className="pt-step-label">{label}</p>}
          {c.step.timeSec ? (
            <Timer key={`${walk.at}-${walk.step}`} seconds={c.step.timeSec} color={color} onDone={advance} />
          ) : (
            <button className="btn wide pt-big" style={{ background: color }} onClick={advance}>
              {c.step.sets > 1 ? `Set ${c.step.set} done` : 'Done'}
            </button>
          )}
        </section>

        <p className="muted pt-next">{next ? `Up next: ${next.name}` : 'Last one'}</p>
        <div className="pt-nav">
          <button className="btn secondary" disabled={walk.at === 0} onClick={() => setWalk(previousExercise(walk))}>‹ Previous</button>
          <button className="btn secondary" onClick={() => setWalk(skipExercise(walk))}>Skip exercise ›</button>
        </div>
      </main>
    </>
  );
}

function Finish({ set, walk, onResume, onExit }: { set: ExerciseSet; walk: Walk; onResume?: () => void; onExit: () => void }) {
  const { user, groupId } = useSession();
  const mins = Math.max(1, Math.round((Date.now() - walk.startedAt) / 60000));
  const n = walk.done.length;

  function log() {
    complete(groupId, user.uid, {
      module: 'pt',
      date: localIsoDay(new Date()),
      title: `${set.logTitle} · ${n} exercise${n === 1 ? '' : 's'}`,
      durationSec: Math.round((Date.now() - walk.startedAt) / 1000),
    });
    onExit();
  }

  return (
    <>
      <ModuleHeader module="pt" title={n > 0 ? 'Nice work' : 'Session ended'} />
      <main>
        <p className="pt-summary">{n} of {walk.exercises.length} done · about {mins} min</p>
        <div className="pt-list">
          {walk.exercises.map((e) => (
            <div className="row" key={e.id}>
              <span className="title">{e.name}</span>
              <span className="sub">{walk.done.includes(e.id) ? '✓ Done' : 'Skipped'}</span>
            </div>
          ))}
        </div>
        <div className="pt-finish">
          {n > 0 && <button className="btn wide" style={{ background: color }} onClick={log}>Log PT session</button>}
          {onResume && <button className="btn secondary wide" onClick={onResume}>Back to the workout</button>}
          <button className="btn secondary wide" onClick={onExit}>{n > 0 ? "Don't log it" : 'Close'}</button>
        </div>
      </main>
    </>
  );
}
