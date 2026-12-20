import { useState } from 'react';
import { DEVICE_GUIDE } from '../../domain/imst/devices';
import { profileFromGuide } from '../../domain/imst/calibration';
import { useStore } from '../../store/useStore';
import type { DeviceProfile } from '../../domain/types';
import { DeviceSetup } from './DeviceSetup';

const FIT_LABEL: Record<string, string> = {
  strong: 'Great IMST fit',
  workable: 'Workable',
  weak: 'Limited',
};

const CUSTOM_DEFAULT: DeviceProfile = {
  id: 'custom',
  name: 'My device',
  scale: 'pressure',
};

export function DevicesPage() {
  const { settings, pimaxTests, saveSettings } = useStore();
  const [draft, setDraft] = useState<DeviceProfile>(settings.device ?? CUSTOM_DEFAULT);
  const [saved, setSaved] = useState(false);

  const latestPimax = pimaxTests.length
    ? pimaxTests[pimaxTests.length - 1].pimaxCmH2O
    : null;

  const update = (d: DeviceProfile) => {
    setDraft(d);
    setSaved(false);
  };

  const useGuideDevice = (entry: (typeof DEVICE_GUIDE)[number]) => {
    update(profileFromGuide(entry));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async () => {
    await saveSettings({ device: draft });
    setSaved(true);
  };

  return (
    <>
      <h1>Device</h1>
      <p className="page-sub">
        Set up your IMST device so the app can express your ~{settings.imstTargetPercent}%
        target in its own scale — pressure or a calibrated dial.
      </p>

      <DeviceSetup
        draft={draft}
        onChange={update}
        onSave={save}
        latestPimax={latestPimax}
        targetPercent={settings.imstTargetPercent}
        saved={saved}
      />

      <h2 style={{ margin: '24px 0 4px' }}>Compare devices</h2>
      <p className="page-sub">
        Don't own one yet? The high-resistance protocol needs a trainer that can
        reach ~75% of your PImax. For EMST it must also resist breathing out:
        look for "Inhale + exhale". Prices are indicative.
      </p>

      {DEVICE_GUIDE.map((d) => (
        <div key={d.id} className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <h2 style={{ margin: 0 }}>{d.name}</h2>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <span className={`pill ${d.imstFit}`}>{FIT_LABEL[d.imstFit]}</span>
              <span className={`pill${d.resists === 'both' ? ' strong' : ''}`}>{d.resists === 'both' ? 'Inhale + exhale' : 'Inhale only'}</span>
            </span>
          </div>
          <p className="page-sub" style={{ margin: '0 0 8px' }}>
            {d.resistanceMechanism} · {d.approxPriceUsd} ·{' '}
            {d.scale === 'pressure' ? 'reads cmH₂O' : 'numbered dial (needs calibration)'}
          </p>
          <ul style={{ margin: '8px 0', paddingLeft: 18, fontSize: '0.9rem' }}>
            {d.pros.map((p) => (
              <li key={p} style={{ color: 'var(--accent-2)' }}>
                {p}
              </li>
            ))}
            {d.cons.map((c) => (
              <li key={c} style={{ color: 'var(--muted)' }}>
                {c}
              </li>
            ))}
          </ul>
          {d.note && (
            <p className="page-sub" style={{ margin: '0 0 12px', fontStyle: 'italic' }}>
              {d.note}
            </p>
          )}
          <button className="btn" onClick={() => useGuideDevice(d)}>
            Use this device
          </button>
        </div>
      ))}
    </>
  );
}
