import { useEffect, useRef, useState } from 'react';
import { beep, unlockAudio } from './sound';

interface Props {
  seconds: number;
  color: string;
  onDone: () => void;
}

const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Countdown for one timed step. Uses the wall clock, so it stays right if the screen sleeps. */
export function Timer({ seconds, color, onDone }: Props) {
  const [left, setLeft] = useState(seconds * 1000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const l = endAt - Date.now();
      if (l > 0) return setLeft(l);
      window.clearInterval(id);
      setLeft(0);
      setEndAt(null);
      beep();
      done.current();
    };
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [endAt]);

  const running = endAt !== null;
  const fresh = left === seconds * 1000;
  return (
    <div className="pt-timer">
      <div className="pt-clock" role="timer" aria-live="off">{clock(left)}</div>
      <button
        className="btn wide pt-big"
        style={{ background: color }}
        onClick={() => {
          if (running) { setLeft(endAt - Date.now()); setEndAt(null); }
          else { unlockAudio(); setEndAt(Date.now() + left); }
        }}
      >
        {running ? 'Pause' : fresh ? 'Start' : 'Resume'}
      </button>
      <button className="btn secondary" onClick={() => done.current()}>Done early</button>
    </div>
  );
}
