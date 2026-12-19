import type { DeviceProfile } from '../../domain/types';
import { resistanceTarget } from '../../domain/imst/protocol';
import {
  calibrationToRows,
  rowsToCalibration,
  defaultDialCalibration,
  type CalibrationRow,
} from '../../domain/imst/calibration';

interface Props {
  draft: DeviceProfile;
  onChange: (d: DeviceProfile) => void;
  onSave: () => void;
  /** Latest PImax (cmH₂O) for the live target preview; null if none yet. */
  latestPimax: number | null;
  targetPercent: number;
  saved: boolean;
}

export function DeviceSetup({
  draft,
  onChange,
  onSave,
  latestPimax,
  targetPercent,
  saved,
}: Props) {
  const rows = calibrationToRows(draft.dialCalibration);

  const setScale = (scale: DeviceProfile['scale']) => {
    if (scale === draft.scale) return;
    if (scale === 'dial') {
      const dialSteps = draft.dialSteps ?? 10;
      onChange({
        ...draft,
        scale,
        dialSteps,
        dialCalibration: draft.dialCalibration ?? defaultDialCalibration(dialSteps),
      });
    } else {
      onChange({ ...draft, scale });
    }
  };

  const setSteps = (steps: number) => {
    onChange({ ...draft, dialSteps: steps });
  };

  const updateRows = (next: CalibrationRow[]) => {
    onChange({ ...draft, dialCalibration: rowsToCalibration(next) });
  };

  const editRow = (i: number, patch: Partial<CalibrationRow>) => {
    updateRows(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  };
  const removeRow = (i: number) => updateRows(rows.filter((_, idx) => idx !== i));
  const addRow = () => {
    const maxStep = rows.length ? Math.max(...rows.map((r) => r.step)) : 0;
    updateRows([...rows, { step: Math.min(maxStep + 1, draft.dialSteps ?? 10), pct: 50 }]);
  };

  // Live preview: what the app will tell you to set for today's session.
  const preview = latestPimax
    ? resistanceTarget(latestPimax, targetPercent, draft)
    : null;

  return (
    <div className="card">
      <h2>Your device</h2>

      <div className="field">
        <label>Name</label>
        <input
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
          placeholder="e.g. POWERbreathe Classic"
        />
      </div>

      <div className="field">
        <label>Resistance scale</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn${draft.scale === 'pressure' ? ' btn-primary' : ''}`}
            onClick={() => setScale('pressure')}
          >
            Pressure (cmH₂O)
          </button>
          <button
            className={`btn${draft.scale === 'dial' ? ' btn-primary' : ''}`}
            onClick={() => setScale('dial')}
          >
            Numbered dial
          </button>
        </div>
      </div>

      {draft.scale === 'pressure' && (
        <div className="field">
          <label>Device max (cmH₂O, optional)</label>
          <input
            type="number"
            inputMode="numeric"
            value={draft.maxPressureCmH2O ?? ''}
            onChange={(e) =>
              onChange({
                ...draft,
                maxPressureCmH2O: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            placeholder="e.g. 200"
          />
        </div>
      )}

      {draft.scale === 'dial' && (
        <>
          <div className="field">
            <label>Number of dial steps</label>
            <input
              type="number"
              inputMode="numeric"
              value={draft.dialSteps ?? ''}
              onChange={(e) => setSteps(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label>Calibration — dial step ↔ % of your PImax</label>
            <p className="page-sub" style={{ margin: '0 0 10px', fontSize: '0.82rem' }}>
              Tip: find the highest dial you can just complete one full breath
              against — that's near 100%. The app interpolates the rest.
            </p>
            {rows.map((r, i) => (
              <div
                key={i}
                style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}
              >
                <input
                  type="number"
                  inputMode="numeric"
                  value={r.step}
                  onChange={(e) => editRow(i, { step: Number(e.target.value) })}
                  style={{ flex: 1 }}
                  aria-label="dial step"
                />
                <span className="page-sub" style={{ margin: 0 }}>
                  →
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={r.pct}
                  onChange={(e) => editRow(i, { pct: Number(e.target.value) })}
                  style={{ flex: 1 }}
                  aria-label="percent of max"
                />
                <span className="page-sub" style={{ margin: 0 }}>
                  %
                </span>
                <button
                  className="btn"
                  onClick={() => removeRow(i)}
                  style={{ width: 'auto', padding: '8px 12px' }}
                  aria-label="remove row"
                >
                  ✕
                </button>
              </div>
            ))}
            <button className="btn" onClick={addRow} style={{ marginTop: 4 }}>
              + Add calibration point
            </button>
          </div>
        </>
      )}

      <div className="stat" style={{ margin: '4px 0 14px' }}>
        <div className="stat-label">Today's target preview</div>
        {preview ? (
          <div className="stat-value" style={{ fontSize: '1.2rem', marginTop: 4 }}>
            {preview.instruction}
          </div>
        ) : (
          <div className="page-sub" style={{ margin: '6px 0 0' }}>
            Record a PImax test to preview your resistance target.
          </div>
        )}
      </div>

      <button className="btn btn-accent" onClick={onSave}>
        {saved ? '✓ Saved' : 'Save device'}
      </button>
    </div>
  );
}
