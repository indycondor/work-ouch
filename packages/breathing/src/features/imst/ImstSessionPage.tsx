import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { useTo } from '../../lib/nav';
import { resistanceTarget } from '../../domain/imst/protocol';
import { completeImst } from '../../services/completionService';

type Phase = 'idle' | 'inhale' | 'exhale' | 'done';

// Guided 30-breath session with visual pacing cues (FR-3). Timing only uses
// setInterval — no web-only APIs — so the core loop survives a Capacitor wrap.
const INHALE_MS = 3000;
const EXHALE_MS = 3000;

export function ImstSessionPage() {
  const to = useTo();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const autoStart = searchParams.get('start') === '1';
  const { settings, pimaxTests, refresh } = useStore();
  const latest = pimaxTests[pimaxTests.length - 1];
  const target = latest
    ? resistanceTarget(latest.pimaxCmH2O, settings.imstTargetPercent, settings.device)
    : null;

  const totalBreaths = settings.imstBreathsPerSession;
  const [phase, setPhase] = useState<Phase>('idle');
  const [breath, setBreath] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const runPhase = (nextPhase: Phase, count: number) => {
    if (count > totalBreaths) {
      setPhase('done');
      return;
    }
    setBreath(count);
    setPhase(nextPhase);
    const ms = nextPhase === 'inhale' ? INHALE_MS : EXHALE_MS;
    timer.current = window.setTimeout(() => {
      if (nextPhase === 'inhale') {
        runPhase('exhale', count);
      } else {
        runPhase('inhale', count + 1);
      }
    }, ms);
  };

  const start = () => runPhase('inhale', 1);

  // Auto-start when opened via a "start now" link (e.g. from the planner's
  // breathing section). Re-runs on remount, so the pacing loop survives the
  // dev StrictMode double-mount (the cleanup effect clears the stale timer).
  useEffect(() => {
    if (autoStart) start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const stopEarly = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setPhase('done');
  };

  const logSession = async () => {
    await completeImst({
      breathsCompleted: phase === 'done' ? breath : 0,
      breathsTarget: totalBreaths,
      resistanceValue: target?.deviceValue ?? 0,
      resistanceScale: settings.device?.scale ?? 'pressure',
      targetPercent: settings.imstTargetPercent,
    });
    await refresh();
    navigate(to('/'));
  };

  return (
    <>
      <h1>IMST Session</h1>
      <p className="page-sub">
        {target
          ? target.instruction
          : 'No PImax yet — set your resistance manually, then log a test later.'}
      </p>

      <div className="card" style={{ textAlign: 'center', padding: 28 }}>
        <div
          className="breath-orb"
          style={{
            width: 180,
            height: 180,
            margin: '0 auto 20px',
            borderRadius: '50%',
            background:
              phase === 'inhale'
                ? 'radial-gradient(circle, #4f9cf9, #1c2740)'
                : 'radial-gradient(circle, #37d3a0, #1c2740)',
            transform:
              phase === 'inhale' ? 'scale(1.15)' : phase === 'exhale' ? 'scale(0.85)' : 'scale(1)',
            transition: `transform ${INHALE_MS}ms ease-in-out`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.3rem',
            fontWeight: 700,
          }}
        >
          {phase === 'idle' && 'Ready'}
          {phase === 'inhale' && 'Inhale'}
          {phase === 'exhale' && 'Exhale'}
          {phase === 'done' && '✓ Done'}
        </div>

        <div className="stat-value" style={{ fontSize: '1.4rem' }}>
          {phase === 'idle' ? `0 / ${totalBreaths}` : `${breath} / ${totalBreaths}`}
        </div>
        <div className="stat-label">breaths</div>
      </div>

      {phase === 'idle' && (
        <button className="btn btn-primary" onClick={start}>
          Start
        </button>
      )}
      {(phase === 'inhale' || phase === 'exhale') && (
        <button className="btn" onClick={stopEarly}>
          Stop early
        </button>
      )}
      {phase === 'done' && (
        <button className="btn btn-accent" onClick={logSession}>
          Log session ({breath} breaths)
        </button>
      )}
    </>
  );
}
