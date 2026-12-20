// PEmax: breathe-out strength, the EMST counterpart of PImax.
import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { exhaleTarget } from '../../domain/imst/protocol';
import { EMST } from '../../domain/exercises';
import { daysSince, todayIso } from '../../lib/date';
import { nanoId } from '../../lib/id';
import { PimaxChart } from '../pimax/PimaxChart';

export function PemaxPage() {
  const { settings, tests, addTest } = useStore();
  const [value, setValue] = useState('');
  const list = tests.filter((t) => t.kind === 'pemax');
  const latest = list[list.length - 1];
  const target = latest ? exhaleTarget(latest.value, EMST.percent, settings.device) : null;
  const retestDue = latest && daysSince(latest.date) >= settings.retestIntervalDays;

  const onSave = () => {
    const v = Number(value);
    if (!v || v <= 0) return;
    addTest({ id: nanoId(), date: todayIso(), kind: 'pemax', value: v });
    setValue('');
  };

  return (
    <>
      <h1>PEmax</h1>
      <p className="page-sub">Breathe-out strength. Retest every 2 weeks; it sets your EMST resistance (~{EMST.percent}% of max).</p>
      {latest && (
        <div className="card">
          <div className="stat-row">
            <div className="stat"><div className="stat-value">{latest.value}</div><div className="stat-label">Latest cmH₂O</div></div>
            <div className="stat"><div className="stat-value">{target?.deviceValue}</div>
              <div className="stat-label">Exhale set to ({target?.unit === 'dial' ? 'dial' : 'cmH₂O'})</div></div>
          </div>
          {retestDue && (
            <p className="page-sub" style={{ color: 'var(--warn)', margin: '12px 0 0' }}>
              ⏰ Retest due — last test was {daysSince(latest.date)} days ago.
            </p>
          )}
        </div>
      )}
      <div className="card">
        <h2>Record a test</h2>
        <div className="field">
          <label>PEmax (cmH₂O)</label>
          <input type="number" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 120" />
        </div>
        <button className="btn btn-accent" onClick={onSave} disabled={!value}>Save PEmax test</button>
      </div>
      {list.length > 0 && (
        <div className="card">
          <h2>Trend</h2>
          <PimaxChart data={list.map((t) => ({ date: t.date, pimax: t.value }))} />
        </div>
      )}
    </>
  );
}
