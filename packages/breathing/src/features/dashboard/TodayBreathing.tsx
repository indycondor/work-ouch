// "Today's breathing": the day's planned exercises (domain/exercises dailyBreathing),
// each with its target and done state, plus the Downshift offer after HIIT or UAP.
import { Link } from 'react-router-dom';
import { useCompletions } from '@work-ouch/shell';
import { useStore, isImst } from '../../store/useStore';
import { useTo } from '../../lib/nav';
import { exhaleTarget, resistanceTarget } from '../../domain/imst/protocol';
import { EMST, EXERCISES, WARMUP, dailyBreathing, plannedMinutes, type ExerciseId } from '../../domain/exercises';
import type { PlannedDayType } from '../../domain/types';
import { exercisePath } from '../breathe/BreathePage';

/** Done on `date`? Sessions by kind; the hold test by a saved result. */
export function useDoneOn(date: string): (id: ExerciseId) => boolean {
  const { allSessions, tests } = useStore();
  return (id) =>
    id === 'hold'
      ? tests.some((t) => t.kind === 'hold' && t.date === date)
      : allSessions.some((s) => s.date === date && (id === 'imst' ? isImst(s) : s.kind === id));
}

export function useExerciseDetail(): (id: ExerciseId) => string {
  const { settings, pimaxTests, tests } = useStore();
  const pimax = pimaxTests[pimaxTests.length - 1];
  const pemax = [...tests].reverse().find((t) => t.kind === 'pemax');
  return (id) => {
    if (id === 'imst') {
      return pimax
        ? `${resistanceTarget(pimax.pimaxCmH2O, settings.imstTargetPercent, settings.device).instruction} ${settings.imstBreathsPerSession} breaths.`
        : 'Log a PImax test first to set your resistance target.';
    }
    if (id === 'emst') return pemax ? `${exhaleTarget(pemax.value, EMST.percent, settings.device).instruction} 5 × 5.` : 'Log a PEmax test to set your exhale target.';
    if (id === 'warmup') return pimax ? `${resistanceTarget(pimax.pimaxCmH2O, WARMUP.percent, settings.device).instruction} Before HIIT.` : EXERCISES.warmup.dose;
    return EXERCISES[id].dose;
  };
}

export function BreathingList({ ids, date }: { ids: ExerciseId[]; date: string }) {
  const to = useTo();
  const doneOn = useDoneOn(date);
  const detail = useExerciseDetail();
  return (
    <div className="br-list">
      {ids.map((id) => {
        const e = EXERCISES[id];
        const done = doneOn(id);
        return (
          <Link key={id} to={to(exercisePath(id))} className="br-row" aria-label={`${e.name}${done ? ', done' : ''}`}>
            <span className="br-ex-icon" aria-hidden>{e.emoji}</span>
            <span className="br-row-t">
              <strong>{e.name}</strong>
              <span className="br-ex-why">{detail(id)}</span>
            </span>
            <span className={`pill${done ? ' strong' : ''}`}>{done ? '✓ Done' : `~${Math.ceil(e.minutes)} min`}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function TodayBreathing({ type, date }: { type: PlannedDayType; date: string }) {
  const to = useTo();
  const ids = dailyBreathing(type);
  const doneOn = useDoneOn(date);
  // Downshift: offered only after a HIIT or UAP completion today. Never for Orange Theory.
  const hardToday = useCompletions().find((c) => c.date === date && (c.module === 'hiit' || c.module === 'uap'));
  const offer = hardToday && !doneOn('downshift');

  return (
    <>
      {offer && (
        <div className="card br-nudge">
          <h2 style={{ margin: '0 0 4px' }}>🌬️ Nice work on today's {hardToday.module === 'uap' ? 'UAP' : 'HIIT'}</h2>
          <p className="page-sub" style={{ margin: 0 }}>Optional: bring it down with a 5-minute downshift.</p>
          <Link className="btn btn-accent" style={{ marginTop: 12 }} to={to('/do/downshift')}>Start downshift</Link>
        </div>
      )}
      <div className="card">
        <h2 style={{ marginBottom: 2 }}>Today's breathing</h2>
        <p className="page-sub" style={{ margin: '0 0 6px' }}>About {Math.round(plannedMinutes(ids))} minutes</p>
        <BreathingList ids={ids} date={date} />
      </div>
    </>
  );
}
