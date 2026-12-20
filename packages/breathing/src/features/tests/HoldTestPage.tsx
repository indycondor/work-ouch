// Breath-hold test: seconds from a normal exhale to the FIRST urge to breathe. Weekly.
// A rough comfort marker only; never presented as a fitness or VO2max score.
import { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';
import { todayIso } from '../../lib/date';
import { nanoId } from '../../lib/id';
import { PimaxChart } from '../pimax/PimaxChart';

export function HoldTestPage() {
  const { tests, addTest } = useStore();
  const list = tests.filter((t) => t.kind === 'hold');
  const [startAt, setStartAt] = useState<number | null>(null);
  const [result, setResult] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (startAt === null) return;
    const t = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(t);
  }, [startAt]);

  const tap = () => {
    if (startAt === null) {
      setResult(null);
      setNow(Date.now());
      setStartAt(Date.now());
    } else {
      setResult(Math.round((Date.now() - startAt) / 1000));
      setStartAt(null);
    }
  };
  const save = () => {
    if (!result) return;
    addTest({ id: nanoId(), date: todayIso(), kind: 'hold', value: result });
    setResult(null);
  };
  const best = list.reduce((m, t) => Math.max(m, t.value), 0);

  return (
    <>
      <h1>Breath-hold</h1>
      <p className="page-sub">Once a week, seated and relaxed. A comfort marker, not a fitness score.</p>
      <ul className="br-cues" style={{ marginTop: 0 }}>
        <li>Breathe normally through your nose for a minute.</li>
        <li>After a normal (not big) exhale, pinch your nose and tap Start.</li>
        <li>Tap Stop at the <b>first</b> urge to breathe, not your max.</li>
      </ul>
      <div className="card" style={{ textAlign: 'center' }}>
        <button className="hold-btn" onClick={tap} aria-label={startAt ? 'Stop' : 'Start breath-hold'}>
          {startAt !== null ? `${((now - startAt) / 1000).toFixed(1)}s` : result !== null ? `${result}s` : 'Start'}
          <small>{startAt !== null ? 'Tap at first urge' : result !== null ? 'Tap to retry' : ''}</small>
        </button>
        {result !== null && (
          <button className="btn btn-accent" style={{ marginTop: 16 }} onClick={save}>Save {result}s</button>
        )}
      </div>
      <div className="br-safety">⚠️ Never do breath-holds in or near water, while driving, or standing. Stop if you feel dizzy.</div>
      {list.length > 0 && (
        <div className="card" style={{ marginTop: 14 }}>
          <h2>Trend · best {best}s</h2>
          <PimaxChart data={list.map((t) => ({ date: t.date, pimax: t.value }))} />
        </div>
      )}
    </>
  );
}
