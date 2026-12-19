import { useState } from 'react';
import { complete } from '@work-ouch/cloud';
import { localIsoDay } from '@work-ouch/core';
import { ModuleHeader, MODULES, useSession } from '@work-ouch/shell';
import { formatDose, picked, type ExerciseSet } from '../domain/library';
import { completeStep, current, endWalk, isFinished, previousExercise, skipExercise, startWalk, stepLabel, type Step, type Walk } from '../domain/walk';
import { PhotoStrip } from './Photos';
import { RestCountdown } from './RestCountdown';
import { Timer } from './Timer';
import { useWakeLock } from './useWakeLock';

interface Props {
  set: ExerciseSet;
  ids: string[];
  photos: Record<string, string>;
  onExit: () => void;
}

const color = MODULES.pt.strong;

function tapLabel(s: Step): string {
  const side = s.side ? `${s.side.toLowerCase()} side` : '';
  if (s.sets > 1) return side ? `Set ${s.set}, ${side} done` : `Set ${s.set} done`;
  return side ? `${s.side} side done` : 'Done';
}

export function WalkScreen({ set, ids, photos, onExit }: Props) {
  const [walk, setWalk] = useState<Walk>(() => startWalk(picked(set, ids), Date.now()));
  // The walk as it was before "End", so an accidental tap can be undone.
  const [beforeEnd, setBeforeEnd] = useState<Walk | null>(null);
  // When the last step ended, if the exercise allows a rest before the next one.
  const [restFrom, setRestFrom] = useState<number | null>(null);
  useWakeLock();

  if (isFinished(walk)) {
    return <Finish set={set} walk={walk} onResume={beforeEnd ? () => { setWalk(beforeEnd); setBeforeEnd(null); } : undefined} onExit={onExit} />;
  }

  const c = current(walk)!;
  const total = walk.exercises.length;
  const next = walk.exercises[walk.at + 1];
  const label = stepLabel(c.step);
  const advance = () => {
    const more = walk.step + 1 < c.steps.length;
    setRestFrom(more && c.exercise.dose.restSec ? Date.now() : null);
    setWalk((w) => completeStep(w));
  };
  const jump = (w: Walk) => { setRestFrom(null); setWalk(w); };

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
        {c.exercise.photos && <PhotoStrip photos={c.exercise.photos} data={photos} />}

        <section className="card pt-step">
          {label && <p className="pt-step-label">{label}</p>}
          {restFrom !== null && c.exercise.dose.restSec && (
            <RestCountdown key={restFrom} from={restFrom} seconds={c.exercise.dose.restSec} />
          )}
          {c.step.timeSec ? (
            <Timer key={`${walk.at}-${walk.step}`} seconds={c.step.timeSec} color={color} onDone={advance} />
          ) : (
            <button className="btn wide pt-big" style={{ background: color }} onClick={advance}>
              {tapLabel(c.step)}
            </button>
          )}
        </section>

        {c.exercise.how && (
          <ul className="pt-how">{c.exercise.how.map((h) => <li key={h}>{h}</li>)}</ul>
        )}
        {c.exercise.note && <p className="muted">{c.exercise.note}</p>}

        <p className="muted pt-next">{next ? `Up next: ${next.name}` : 'Last one'}</p>
        <div className="pt-nav">
          <button className="btn secondary" disabled={walk.at === 0} onClick={() => jump(previousExercise(walk))}>‹ Previous</button>
          <button className="btn secondary" onClick={() => jump(skipExercise(walk))}>Skip exercise ›</button>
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
