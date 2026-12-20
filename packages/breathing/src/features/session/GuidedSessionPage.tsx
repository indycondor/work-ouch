// Guided screen for EMST, the warm-up set, Downshift and Box breathing. Plays the
// exercise's script (domain/exercises.ts) against the clock: the position comes from
// the start time, so a dropped timer tick never skews it.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWakeLock } from '@work-ouch/shell';
import { useStore } from '../../store/useStore';
import { useTo } from '../../lib/nav';
import { exhaleTarget, resistanceTarget } from '../../domain/imst/protocol';
import {
  BOX, EMST, EXERCISES, WARMUP, breathsDone, script, scriptMs, stepAt, type GuidedId, type Orb,
} from '../../domain/exercises';
import { completeExercise } from '../../services/completionService';

const GUIDED: GuidedId[] = ['emst', 'warmup', 'downshift', 'box'];
const ORB_BG: Record<Orb, string> = {
  in: 'radial-gradient(circle, #4f9cf9, #1c2740)',
  out: 'radial-gradient(circle, #37d3a0, #1c2740)',
  hold: 'radial-gradient(circle, #f5a623, #1c2740)',
  rest: 'radial-gradient(circle, #3a4a66, #1c2740)',
};
const ORB_SCALE: Record<Orb, number> = { in: 1.15, out: 0.85, hold: 1, rest: 0.9 };

function KeepAwake() {
  useWakeLock();
  return null;
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function GuidedSessionPage() {
  const { kind } = useParams();
  const id = (GUIDED as string[]).includes(kind ?? '') ? (kind as GuidedId) : 'downshift';
  const info = EXERCISES[id];
  const to = useTo();
  const navigate = useNavigate();
  const { settings, pimaxTests, tests } = useStore();

  const steps = useMemo(() => script(id), [id]);
  const total = scriptMs(steps);
  const totalBreaths = steps.reduce((m, s) => Math.max(m, s.breath ?? 0), 0);
  const counted = id === 'emst' || id === 'warmup';

  const [startAt, setStartAt] = useState<number | null>(null);
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (startAt === null || stoppedAt !== null) return;
    const t = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(t);
  }, [startAt, stoppedAt]);

  const elapsed = startAt === null ? 0 : Math.min(total, (stoppedAt ?? now) - startAt);
  const pos = stepAt(steps, elapsed);
  const running = startAt !== null && stoppedAt === null && pos.step !== null;
  const done = startAt !== null && !running;
  const breaths = done && pos.step === null ? totalBreaths : breathsDone(steps, pos.index);

  // Resistance for the two trainer exercises.
  const latestPimax = pimaxTests[pimaxTests.length - 1];
  const latestPemax = [...tests].reverse().find((t) => t.kind === 'pemax');
  const target =
    id === 'emst'
      ? latestPemax ? exhaleTarget(latestPemax.value, EMST.percent, settings.device) : null
      : id === 'warmup' && latestPimax
        ? resistanceTarget(latestPimax.pimaxCmH2O, WARMUP.percent, settings.device)
        : null;
  const sub =
    id === 'emst'
      ? target?.instruction ?? 'No PEmax yet: set a hard but doable exhale resistance, and log a PEmax test later.'
      : id === 'warmup'
        ? target?.instruction ?? 'No PImax yet: set a light resistance.'
        : info.dose;

  const orb: Orb = pos.step?.orb ?? 'rest';
  const label = !startAt ? 'Ready' : pos.step ? pos.step.label : '✓ Done';
  const count = counted
    ? id === 'emst'
      ? `Set ${Math.min(EMST.sets, pos.step?.set ?? EMST.sets)} · ${breaths} / ${totalBreaths}`
      : `${breaths} / ${totalBreaths}`
    : clock(total - elapsed);

  const log = () => {
    completeExercise({
      kind: id,
      breathsCompleted: breaths,
      breathsTarget: totalBreaths,
      durationSec: Math.round(elapsed / 1000),
      resistanceValue: target?.deviceValue,
      resistanceScale: settings.device?.scale,
      targetPercent: id === 'emst' ? EMST.percent : id === 'warmup' ? WARMUP.percent : undefined,
    });
    navigate(to('/'));
  };

  // Box: a dot travels the square, one side per phase.
  const boxDot = (() => {
    if (id !== 'box' || !pos.step) return { left: -11, top: -11 };
    const side = pos.index % 4;
    const f = pos.intoStep / BOX.sideMs;
    const s = 180;
    const [x, y] = [[f * s, 0], [s, f * s], [s - f * s, s], [0, s - f * s]][side];
    return { left: x - 11, top: y - 11 };
  })();

  return (
    <>
      {running && <KeepAwake />}
      <h1>{info.emoji} {info.name}</h1>
      <p className="page-sub">{sub}</p>

      <div className="card" style={{ textAlign: 'center', padding: 28 }}>
        {id === 'box' ? (
          <div className="box-track" aria-hidden>
            <div className="box-dot" style={boxDot} />
            <div className="box-label">{label}</div>
          </div>
        ) : (
          <div
            className="breath-orb"
            style={{
              width: 180, height: 180, margin: '0 auto 20px', borderRadius: '50%',
              background: ORB_BG[orb],
              transform: `scale(${startAt && pos.step ? ORB_SCALE[orb] : 1})`,
              transition: `transform ${Math.min(pos.step?.ms ?? 600, 3000)}ms ease-in-out`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', fontWeight: 700,
            }}
          >
            {label}
          </div>
        )}
        <div className="stat-value" style={{ fontSize: '1.4rem' }} role="timer">{count}</div>
        <div className="stat-label">{counted ? 'breaths' : 'left'}</div>
        <div className="br-prog"><i style={{ width: `${(elapsed / total) * 100}%` }} /></div>
      </div>

      {!startAt && (
        <button className="btn btn-primary" onClick={() => { setNow(Date.now()); setStartAt(Date.now()); }}>
          Start
        </button>
      )}
      {running && (
        <button className="btn" onClick={() => setStoppedAt(Date.now())}>
          Stop early
        </button>
      )}
      {done && (
        <button className="btn btn-accent" onClick={log} disabled={elapsed < 1000}>
          Log {info.name} ({counted ? `${breaths} breaths` : clock(elapsed)})
        </button>
      )}

      <Cues id={id} />
    </>
  );
}

function Cues({ id }: { id: GuidedId }) {
  const cues: Record<GuidedId, string[]> = {
    emst: [
      'Lips sealed around the mouthpiece; nose clip if you have one.',
      'Big breath in, then blow out hard and fast, like blowing out candles.',
      'Rest during the 25-second breaks between sets.',
    ],
    warmup: ['Same pacing as IMST, just lighter.', "Doesn't count toward your IMST streak."],
    downshift: [
      'Inhale through the nose; at the top, sneak in a second short inhale.',
      'Then a long, slow exhale through the mouth, longer than both inhales.',
      "Easy pace; there's no need to force it.",
    ],
    box: ['Follow the dot: in, hold, out, hold, 4 seconds each.', 'Breathe through the nose, relaxed shoulders.'],
  };
  return (
    <ul className="br-cues">
      {cues[id].map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}
