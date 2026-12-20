// The workout in progress: total clock the whole time, one page per block with its own
// countdown (or a count-up for blocks without a set length), and what's next.
// A guided tread block shows its current part on top (colored by effort, with its own clock),
// every part top to bottom with the current one highlighted, and the block's time at the bottom.
import { useEffect, useRef, useState } from 'react';
import { MODULES, useWakeLock } from '@work-ouch/shell';
import type { Workout } from '../domain/parse';
import { active, blockClock, clock, countdown, type ActiveRun } from '../domain/run';
import { EFFORT_LABEL, blockGuide, partNow, stepSize } from '../domain/steps';
import { useNow } from './hooks';
import { beep } from './sound';
import { PartsList, effortClass } from './Parts';

interface Props {
  workout: Workout;
  run: ActiveRun;
  onNext: () => void;
  onNextPart: () => void;
  onBack: () => void;
  onPause: () => void;
  onResume: () => void;
  onQuit: () => void;
}

export function RunScreen({ workout: w, run, onNext, onNextPart, onBack, onPause, onResume, onQuit }: Props) {
  useWakeLock();
  const now = useNow(true);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const paused = run.pausedAt !== null;
  const { index, elapsed, left } = blockClock(run, w, now);
  const block = w.blocks[index];
  const upNext = w.blocks[index + 1];
  const last = index === w.blocks.length - 1;
  const color = MODULES.hiit.strong;

  // The current part of a guided block.
  const g = block ? blockGuide(block) : null;
  const parts = run.parts ?? { marks: [] };
  const part = g ? partNow(g, parts) : null;
  const partStart = parts.marks.at(-1) ?? (run.marks.at(-1) ?? 0);
  const partElapsed = Math.max(0, active(run, now) - partStart);
  const partLeft = part?.step?.seconds != null ? Math.max(0, part.step.seconds * 1000 - partElapsed) : null;

  useEffect(() => { window.scrollTo(0, 0); }, [index]);
  useEffect(() => {
    document.querySelector('.hi-part.now')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [index, parts.marks.length]);

  // 3-2-1 beeps before whatever ends next, a tone when a part changes, a longer tone + buzz
  // when a block changes.
  const soonest = partLeft !== null && (left === null || partLeft <= left) ? partLeft : left;
  const lastSecond = useRef<number | null>(null);
  const lastIndex = useRef(index);
  const lastPart = useRef(parts.marks.length);
  useEffect(() => {
    if (index !== lastIndex.current) {
      lastIndex.current = index;
      lastPart.current = 0;
      beep(450, 660);
      navigator.vibrate?.([120, 80, 120]);
      return;
    }
    if (parts.marks.length !== lastPart.current) {
      lastPart.current = parts.marks.length;
      beep(300, 740);
      navigator.vibrate?.(100);
      return;
    }
    if (soonest === null || paused) return;
    const s = Math.ceil(soonest / 1000);
    if (s !== lastSecond.current && s >= 1 && s <= 3) beep();
    lastSecond.current = s;
  }, [index, parts.marks.length, soonest, paused]);

  if (!block) return null;

  const head = (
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
      <div className={`hi-total${g ? ' small' : ''}`} role="timer" aria-label="Total time">{clock(active(run, now))}</div>
      <div className="hi-progress"><i style={{ width: `${(index / w.blocks.length) * 100}%` }} /></div>
    </div>
  );

  if (g && part) {
    const step = part.step;
    return (
      <>
        {head}
        <main className="hi-run hi-guided">
          <section className="hi-page" key={index}>
            <p className="hi-no">Block {index + 1} of {w.blocks.length}{block.name !== `Block ${index + 1}` && ` · ${block.name}`}</p>
            {step ? (
              <div className={`hi-now ${effortClass(step)}${paused ? ' paused' : ''}`} key={parts.marks.length}>
                <div className="hi-now-name">{EFFORT_LABEL[step.effort]}</div>
                <div className="hi-now-clock" role="timer" aria-label="Part time">
                  {partLeft !== null ? countdown(partLeft) : stepSize(step)}
                </div>
                <div className="hi-now-sub">
                  {paused ? 'Paused' : partLeft !== null ? 'left in this part' : `${clock(partElapsed)} · tap when you hit ${stepSize(step)}`}
                  {step.note && <><br />{step.note}</>}
                </div>
              </div>
            ) : (
              <div className="hi-now done">
                <div className="hi-now-name">Parts done</div>
                <div className="hi-now-sub">Keep going until the block ends</div>
              </div>
            )}
            {step && step.seconds === null && (
              <button className="btn hi-big hi-part-btn" onClick={onNextPart}>Hit {stepSize(step)} · next part ›</button>
            )}
            <PartsList g={g} row={part.row} round={part.round} finished={!step} />
          </section>
        </main>
        <div className="hi-block-bar">
          <div className="hi-block-bar-in">
            <div>
              <div className="hi-block-bar-label">Block {index + 1} time</div>
              <div className={`hi-block-bar-clock${paused ? ' paused' : ''}`} aria-label="Block time">
                {left !== null ? countdown(left) : clock(elapsed)}
              </div>
            </div>
            <div className="hi-block-bar-btns">
              {index > 0 && <button className="btn secondary" onClick={onBack}>‹ Back</button>}
              <button className="btn" style={{ background: color, color: '#fff' }} onClick={onNext}>
                {last ? 'Finish' : 'Next block ›'}
              </button>
            </div>
          </div>
          {upNext && <p className="hi-block-bar-next muted">Up next: {upNext.name}{upNext.seconds !== null && ` · ${countdown(upNext.seconds * 1000)}`}</p>}
        </div>
      </>
    );
  }

  return (
    <>
      {head}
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
