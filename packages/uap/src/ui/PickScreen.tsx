// Override (BRD §4): any phase, then any workout in it, for any of its weeks. It's logged like any
// other workout; by default the program stays where it is, or "Continue the program from here".
import { useState } from 'react';
import { ModuleHeader, modStyle } from '@work-ouch/shell';
import { PHASES } from '../data/phases';
import type { ProgramState } from '../domain/program';
import { countLabel } from './UapHome';

const KIND = { lift: 'Lift', core: 'Core', saq: 'SAQ', cond: 'Conditioning' } as const;

interface Props {
  state: ProgramState | null;
  onBack: () => void;
  onOpen: (workoutId: string, week: number, continueHere: boolean) => void;
}

export function PickScreen({ state, onBack, onOpen }: Props) {
  const [phaseIndex, setPhaseIndex] = useState<number | null>(null);
  const phase = phaseIndex === null ? undefined : PHASES[phaseIndex];
  const [week, setWeek] = useState(1);
  const [continueHere, setContinueHere] = useState(false);

  if (!phase) {
    return (
      <>
        <ModuleHeader module="uap" onBack={onBack} backLabel="UAP" title="Pick a phase" />
        <main style={modStyle('uap')}>
          <div className="uap-rows">
            {PHASES.map((p, i) => (
              <button key={p.id} className="uap-row" onClick={() => {
                setPhaseIndex(i);
                setWeek(state && state.phase === i ? state.week : 1);
              }}>
                <span><strong>{p.name}</strong><small>{p.weeks} weeks · {p.workouts.length} workouts{state?.phase === i ? ' · you are here' : ''}</small></span>
                <span aria-hidden>›</span>
              </button>
            ))}
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <ModuleHeader module="uap" onBack={() => setPhaseIndex(null)} backLabel="Phases" title={phase.name} />
      <main style={modStyle('uap')}>
        <h2 className="section-label">Week</h2>
        <div className="uap-chips">
          {Array.from({ length: phase.weeks }, (_, i) => i + 1).map((n) => (
            <button key={n} className={week === n ? 'on' : ''} onClick={() => setWeek(n)}>Week {n}</button>
          ))}
        </div>
        <label className="uap-continue">
          <input type="checkbox" checked={continueHere} onChange={(e) => setContinueHere(e.target.checked)} />
          <span>Continue the program from here ({phase.name}, week {week}) when I save it</span>
        </label>
        <h2 className="section-label">Workouts</h2>
        <div className="uap-rows">
          {phase.workouts.map((w) => (
            <button key={w.id} className="uap-row" onClick={() => onOpen(w.id, week, continueHere)}>
              <span><strong>{w.name}</strong><small>{KIND[w.kind]} · {countLabel(w)}</small></span>
              <span aria-hidden>›</span>
            </button>
          ))}
        </div>
      </main>
    </>
  );
}
