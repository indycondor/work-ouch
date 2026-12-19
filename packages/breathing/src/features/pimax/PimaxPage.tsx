import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { pimaxSeries } from '../../domain/metrics';
import { resistanceTarget } from '../../domain/imst/protocol';
import { daysSince, todayIso } from '../../lib/date';
import { nanoId } from '../../lib/id';
import { PimaxChart } from './PimaxChart';

export function PimaxPage() {
  const { settings, pimaxTests, addPimaxTest } = useStore();
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');

  const series = pimaxSeries(pimaxTests);
  const latest = pimaxTests[pimaxTests.length - 1];
  const target = latest
    ? resistanceTarget(latest.pimaxCmH2O, settings.imstTargetPercent, settings.device)
    : null;
  const retestDue =
    latest && daysSince(latest.date) >= settings.retestIntervalDays;

  const onSave = async () => {
    const pimax = Number(value);
    if (!pimax || pimax <= 0) return;
    await addPimaxTest({
      id: nanoId(),
      date: todayIso(),
      pimaxCmH2O: pimax,
      note: note.trim() || undefined,
    });
    setValue('');
    setNote('');
  };

  return (
    <>
      <h1>PImax</h1>
      <p className="page-sub">
        Biweekly retest drives your resistance target (~{settings.imstTargetPercent}% of max).
      </p>

      {latest && (
        <div className="card">
          <div className="stat-row">
            <div className="stat">
              <div className="stat-value">{latest.pimaxCmH2O}</div>
              <div className="stat-label">Latest cmH₂O</div>
            </div>
            <div className="stat">
              <div className="stat-value">{target?.deviceValue}</div>
              <div className="stat-label">
                Set to ({target?.unit === 'dial' ? 'dial' : 'cmH₂O'})
              </div>
            </div>
          </div>
          {retestDue && (
            <p className="page-sub" style={{ color: 'var(--warn)', margin: '12px 0 0' }}>
              ⏰ Retest due — last test was {daysSince(latest.date)} days ago.
            </p>
          )}
        </div>
      )}

      <div className="card">
        <h2>Record a retest</h2>
        <div className="field">
          <label>PImax (cmH₂O)</label>
          <input
            type="number"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 90"
          />
        </div>
        <div className="field">
          <label>Note (optional)</label>
          <input value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <button className="btn btn-accent" onClick={onSave} disabled={!value}>
          Save PImax test
        </button>
      </div>

      {series.length > 0 && (
        <div className="card">
          <h2>Trend</h2>
          <PimaxChart data={series} />
        </div>
      )}
    </>
  );
}
