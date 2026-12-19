// The challenge in progress: total clock running the whole time, one big button per station.
// Each tap logs a split, which shows large for a few seconds while the next station comes up.
import { useEffect, useState } from 'react';
import { MODULES, useWakeLock } from '@work-ouch/shell';
import type { Challenge } from '../domain/library';
import { elapsed, formatTime, splits, type ActiveRun } from '../domain/run';
import { useNow } from './hooks';

interface Props {
  challenge: Challenge;
  run: ActiveRun;
  onMark: () => void;
  onUndo: () => void;
  onQuit: () => void;
}

const FLASH_MS = 4000;

export function RunScreen({ challenge, run, onMark, onUndo, onQuit }: Props) {
  useWakeLock();
  const n = challenge.stations.length;
  const now = useNow(true);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [flash, setFlash] = useState<number | null>(null); // index of the station just finished
  useEffect(() => { window.scrollTo(0, 0); }, [run.marks.length]);
  useEffect(() => {
    if (flash === null) return;
    const t = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(t);
  }, [flash, run.marks.length]);

  const i = run.marks.length; // current station
  const done = splits(run);
  const stationStart = run.marks.at(-1) ?? run.startAt;
  const station = challenge.stations[i];
  const color = MODULES.challenges.strong;

  const mark = () => {
    navigator.vibrate?.(80);
    setFlash(i);
    onMark();
  };
  const undo = () => {
    setFlash(null);
    onUndo();
  };

  return (
    <>
      <div className="ch-head" style={{ background: color }}>
        <div className="ch-top">
          {confirmQuit ? (
            <span className="ch-quit">
              Quit and lose this attempt?
              <button onClick={onQuit}>Quit</button>
              <button onClick={() => setConfirmQuit(false)}>Keep going</button>
            </span>
          ) : (
            <>
              <button className="mod-back" onClick={() => setConfirmQuit(true)}>Quit</button>
              <span>{challenge.title} · Station {i + 1} of {n}</span>
            </>
          )}
        </div>
        <div className="ch-total" role="timer" aria-label="Total time">{formatTime(elapsed(run, n, now), true)}</div>
        <div className="ch-progress"><i style={{ width: `${(i / n) * 100}%` }} /></div>
      </div>

      <main className="ch-run">
        <section className="ch-page" key={i} aria-live="polite">
          <p className="ch-station-no">Station {i + 1} of {n}</p>
          <h2 className="ch-station-name">{station.name}</h2>
          <p className="ch-station-dose">{station.dose}</p>
          <p className="ch-split-now">This station <strong>{formatTime(now - stationStart)}</strong></p>
          <button className="btn wide ch-big" style={{ background: color }} onClick={mark}>
            {i === n - 1 ? 'Finish' : `Station ${i + 1} done`}
          </button>
          <h3 className="section-label">How to</h3>
          <ul className="ch-how">
            {station.how.map((h) => <li key={h}>{h}</li>)}
          </ul>
          {i < n - 1 && <p className="ch-up-next">Up next: <strong>{challenge.stations[i + 1].name}</strong> · {challenge.stations[i + 1].dose}</p>}
        </section>

        {i > 0 && (
          <div className="ch-sofar">
            <span className="muted">Splits</span>
            {done.map((d, k) => <span key={k} className="ch-chip"><b>{k + 1}</b> {formatTime(d)}</span>)}
          </div>
        )}
        {flash !== null && flash < done.length && (
          <div className="ch-flash" role="status" style={{ borderColor: color }} onClick={() => setFlash(null)}>
            <p className="ch-flash-label">Station {flash + 1} done · {challenge.stations[flash].name}</p>
            <p className="ch-flash-time">{formatTime(done[flash], true)}</p>
            {station && <p className="ch-flash-next">Now: {station.name}</p>}
          </div>
        )}
        {i > 0 && (
          <button className="btn secondary" onClick={undo}>Undo station {i} (tapped by mistake)</button>
        )}
      </main>
    </>
  );
}
