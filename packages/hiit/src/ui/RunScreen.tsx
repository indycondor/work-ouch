// The workout in progress, in the shared Strength layout (Paul, 2026-12-21): the colored bar with
// End, "Block 1 of 3" with the total clock and a segment per block, then the block's card. HIIT's own
// details stay: each block's countdown (or a count-up for blocks without a set length), Pause, and
// what's next. A guided tread block shows its current part on top (colored by effort, with its own
// clock), every part top to bottom with the current one highlighted, and the block's time at the bottom.
import { useEffect, useRef } from 'react';
import {
  BlockProgress, CompleteBlock, RunHeader, RunLinks, modStyle, useWakeLock,
} from '@work-ouch/shell';
import { STATION_LABEL, type Workout } from '../domain/parse';
import { dayLabel, title } from '../domain/library';
import { active, blockClock, clock, countdown, type ActiveRun } from '../domain/run';
import { EFFORT_LABEL, blockGuide, partNow, stepSize } from '../domain/steps';
import { useNow } from './hooks';
import { beep } from './sound';
import { PartsList, effortClass } from './Parts';
import { MovesList } from './Moves';
import { blockLabel, blockMoves } from '../domain/moves';

interface Props {
  workout: Workout;
  run: ActiveRun;
  onNext: () => void;
  onNextPart: () => void;
  onBack: () => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
}

export function RunScreen({ workout: w, run, onNext, onNextPart, onBack, onPause, onResume, onEnd }: Props) {
  useWakeLock();
  const now = useNow(true);
  const paused = run.pausedAt !== null;
  const { index, elapsed, left } = blockClock(run, w, now);
  const block = w.blocks[index];
  const upNext = w.blocks[index + 1];
  const last = index === w.blocks.length - 1;

  // The current part of a guided block.
  const gNow = block ? blockGuide(block) : null;
  const parts = run.parts ?? { marks: [] };
  const part = gNow ? partNow(gNow, parts) : null;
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

  const moves = blockMoves(block);
  const header = <RunHeader module="hiit" title={`${dayLabel(w.day)} · ${title(w)}`} onEnd={onEnd} />;
  const progress = (
    <BlockProgress
      label={`${blockLabel(w, index)} · ${index + 1} of ${w.blocks.length}`}
      clock={clock(active(run, now))}
      blocks={w.blocks.map((_, k) => (k < index ? 'done' : k === index ? 'now' : ''))}
      how={`${STATION_LABEL[block.station]} · ${block.seconds !== null ? `${countdown(block.seconds * 1000)} block, moves on by itself` : 'self-timed: Complete block when you finish'}${paused ? ' · Paused' : ''}`}
    />
  );
  const links = (
    <RunLinks>
      <button disabled={index === 0} onClick={onBack}>‹ Back a block</button>
      <button onClick={paused ? onResume : onPause}>{paused ? '▶ Resume' : '❚❚ Pause'}</button>
      <button className="danger" onClick={onEnd}>End</button>
    </RunLinks>
  );
  const next = upNext && (
    <p className="hi-upnext">
      Up next: <strong>{blockLabel(w, index + 1)}</strong>
      {upNext.seconds !== null && ` · ${countdown(upNext.seconds * 1000)}`}
      <br /><span className="muted">{upNext.lines[0]}</span>
    </p>
  );

  if (gNow && part) {
    const step = part.step;
    return (
      <>
        {header}
        <main className="wo-screen wo-run hi-guided" style={modStyle('hiit')}>
          {progress}
          <section className="wo-card" key={index}>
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
              <button className="wo-primary hi-part-btn" onClick={onNextPart}>Hit {stepSize(step)} · next part ›</button>
            )}
            <PartsList g={gNow} row={part.row} round={part.round} finished={!step} />
          </section>
          {links}
          {next}
        </main>
        <div className="hi-block-bar" style={modStyle('hiit')}>
          <div className="hi-block-bar-in">
            <div>
              <div className="hi-block-bar-label">Block {index + 1} time</div>
              <div className={`hi-block-bar-clock${paused ? ' paused' : ''}`} aria-label="Block time">
                {left !== null ? countdown(left) : clock(elapsed)}
              </div>
            </div>
            <div className="hi-block-bar-btns">
              <CompleteBlock done last={last} onClick={onNext} />
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      <main className="wo-screen wo-run" style={modStyle('hiit')}>
        {progress}
        <section className="wo-card" key={index}>
          <div className={`hi-block-clock${left !== null && left <= 3000 ? ' soon' : ''}${paused ? ' paused' : ''}`} aria-label="Block time">
            {left !== null ? countdown(left) : clock(elapsed)}
          </div>
          <p className="hi-clock-label">{paused ? 'Paused' : left !== null ? 'left in this block' : 'self-timed'}</p>
          {moves ? <MovesList m={moves} index={index} big /> : <ul className="hi-lines">{block.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>}
        </section>
        <CompleteBlock done last={last} onClick={onNext} />
        {links}
        {next}
      </main>
    </>
  );
}
