// After the last station: total, splits (against your best), then save or discard.
import { useState } from 'react';
import type { ChallengeRun } from '@work-ouch/cloud';
import { MODULES, ModuleHeader, useWakeLock } from '@work-ouch/shell';
import type { Challenge } from '../domain/library';
import { elapsed, formatDiff, formatTime, splits, type ActiveRun } from '../domain/run';
import { MEDAL_EMOJI, ordinal, placeOf, type Medal } from '../domain/rank';

interface Props {
  challenge: Challenge;
  run: ActiveRun;
  /** Earlier saved attempts at this challenge. */
  past: ChallengeRun[];
  onSave: () => void;
  onUndo: () => void;
  onDiscard: () => void;
}

export function FinishScreen({ challenge, run, past, onSave, onUndo, onDiscard }: Props) {
  useWakeLock();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const n = challenge.stations.length;
  const total = elapsed(run, n, 0);
  const sp = splits(run);
  const best = past.length ? Math.min(...past.map((r) => r.totalMs)) : null;
  const place = placeOf(total, past.map((r) => r.totalMs), challenge.scoring);
  const medal = (['gold', 'silver', 'bronze'] as Medal[])[place - 1];
  const bestSplit = (k: number) => {
    const xs = past.map((r) => r.splitsMs[k]).filter((x): x is number => typeof x === 'number');
    return xs.length ? Math.min(...xs) : null;
  };

  return (
    <>
      <ModuleHeader module="challenges" title={`${challenge.title} done`} />
      <main>
        <div className="ch-final">
          <p className="muted">Total time</p>
          <p className="ch-final-time">{formatTime(total, true)}</p>
          <p className="ch-final-place">{medal ? `${MEDAL_EMOJI[medal]} ` : ''}{ordinal(place)} of {past.length + 1}</p>
          {best === null ? (
            <p className="ch-final-cmp">Your first {challenge.title}: this is the time to beat.</p>
          ) : total < best ? (
            <p className="ch-final-cmp best">New best, by {formatTime(best - total)}!</p>
          ) : (
            <p className="ch-final-cmp">{formatDiff(total - best)} vs your best ({formatTime(best)})</p>
          )}
        </div>

        <h2 className="section-label">Splits</h2>
        <ol className="ch-stations">
          {challenge.stations.map((s, k) => {
            const b = bestSplit(k);
            return (
              <li key={k} className="done">
                <span className="ch-n">{k + 1}</span>
                <span className="ch-name">{s.name}{b !== null && <small>Best {formatTime(b)} · {formatDiff(sp[k] - b)}</small>}</span>
                <span className="ch-time">{formatTime(sp[k])}</span>
              </li>
            );
          })}
        </ol>

        <div className="ch-actions">
          <button className="btn wide" style={{ background: MODULES.challenges.strong }} onClick={onSave}>Save result</button>
          <button className="btn secondary" onClick={onUndo}>Not finished yet: undo the last station</button>
          {confirmDiscard ? (
            <span className="ch-quit dark">
              Discard this attempt?
              <button onClick={onDiscard}>Discard</button>
              <button onClick={() => setConfirmDiscard(false)}>Keep it</button>
            </span>
          ) : (
            <button className="btn secondary" onClick={() => setConfirmDiscard(true)}>Discard</button>
          )}
        </div>
      </main>
    </>
  );
}
