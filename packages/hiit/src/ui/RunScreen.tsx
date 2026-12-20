// The workout in progress: total clock the whole time, one page per block with its own
// countdown (or a count-up for blocks without a set length), and what's next.
import { useEffect, useRef, useState } from 'react';
import { MODULES, useWakeLock } from '@work-ouch/shell';
import type { Workout } from '../domain/parse';
import { active, blockClock, clock, countdown, type ActiveRun } from '../domain/run';
import { useNow } from './hooks';
import { beep } from './sound';

interface Props {
  workout: Workout;
  run: ActiveRun;
  onNext: () => void;
  onBack: () => void;
  onPause: () => void;
  onResume: () => void;
  onQuit: () => void;
}

export function RunScreen({ workout: w, run, onNext, onBack, onPause, onResume, onQuit }: Props) {
  useWakeLock();
  const now = useNow(true);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const paused = run.pausedAt !== null;
  const { index, elapsed, left } = blockClock(run, w, now);
  const block = w.blocks[index];
  const upNext = w.blocks[index + 1];
  const last = index === w.blocks.length - 1;
  const color = MODULES.hiit.strong;
  useEffect(() => { window.scrollTo(0, 0); }, [index]);

  // 3-2-1 beeps, and a long tone + buzz when a block changes.
  const lastSecond = useRef<number | null>(null);
  const lastIndex = useRef(index);
  useEffect(() => {
    if (index !== lastIndex.current) {
      lastIndex.current = index;
      beep(450, 660);
      navigator.vibrate?.([120, 80, 120]);
      return;
    }
    if (left === null || paused) return;
    const s = Math.ceil(left / 1000);
    if (s !== lastSecond.current && s >= 1 && s <= 3) beep();
    lastSecond.current = s;
  }, [index, left, paused]);

  if (!block) return null;
  return (
    <>
      <div className="hi-head" style={{ background: color }}>
        <div className="hi-top">
          {confirmQuit ? (
            <span className="hi-quit">
              Quit this workout?
              <button onClick={onQuit}>Quit</button>
              <button onClick={() => setConfirmQuit(false)}>Keep going</button>
            </span>
          ) : (
            <>
              <button className="mod-back" onClick={() => setConfirmQuit(true)}>Quit</button>
              <span className="hi-quit">
                <button onClick={paused ? onResume : onPause}>{paused ? '▶ Resume' : '❚❚ Pause'}</button>
              </span>
            </>
          )}
        </div>
        <div className="hi-total" role="timer" aria-label="Total time">{clock(active(run, now))}</div>
        <div className="hi-progress"><i style={{ width: `${(index / w.blocks.length) * 100}%` }} /></div>
      </div>
      <main className="hi-run">
        <section className="hi-page" key={index}>
          <p className="hi-no">Block {index + 1} of {w.blocks.length}</p>
          <h2 className="hi-name">{block.name}</h2>
          <div className={`hi-block-clock${left !== null && left <= 3000 ? ' soon' : ''}${paused ? ' paused' : ''}`} aria-label="Block time">
            {left !== null ? countdown(left) : clock(elapsed)}
          </div>
          <p className="hi-clock-label">{paused ? 'Paused' : left !== null ? 'left in this block' : 'self-timed: tap Next when done'}</p>
          <ul className="hi-lines">{block.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>
          <button className="btn hi-big" style={{ background: color, color: '#fff' }} onClick={onNext}>
            {last ? 'Finish workout' : 'Next block ›'}
          </button>
          {index > 0 && <button className="btn secondary" onClick={onBack}>‹ Back a block</button>}
          {upNext && (
            <p className="hi-upnext">
              Up next: <strong>{upNext.name}</strong>
              {upNext.seconds !== null && ` · ${countdown(upNext.seconds * 1000)}`}
              <br /><span className="muted">{upNext.lines[0]}</span>
            </p>
          )}
        </section>
      </main>
    </>
  );
}
