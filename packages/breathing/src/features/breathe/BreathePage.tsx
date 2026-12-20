// Breathe: all six exercises, grouped. Each one logs to Work Ouch.
import { Link } from 'react-router-dom';
import { useTo } from '../../lib/nav';
import { EXERCISES, EXERCISE_ORDER, type ExerciseId } from '../../domain/exercises';

const GROUPS = [
  { id: 'trainer', label: 'Training · on your trainer' },
  { id: 'calm', label: 'Calm & recovery · no device' },
  { id: 'test', label: 'Test · tracked like PImax' },
] as const;

export function exercisePath(id: ExerciseId): string {
  if (id === 'imst') return '/imst';
  if (id === 'hold') return '/tests?t=hold';
  return `/do/${id}`;
}

export function BreathePage() {
  const to = useTo();
  return (
    <>
      <h1>Breathe</h1>
      <p className="page-sub">Pick an exercise. Each one logs to Work Ouch.</p>
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2 className="br-group">{g.label}</h2>
          {EXERCISE_ORDER.filter((id) => EXERCISES[id].group === g.id).map((id) => {
            const e = EXERCISES[id];
            return (
              <Link key={id} to={to(exercisePath(id))} className="card br-ex">
                <span className="br-ex-icon" aria-hidden>{e.emoji}</span>
                <span>
                  <strong>{e.name}</strong>
                  <span className="br-ex-why">{e.why}</span>
                  <span className="br-ex-dose">{e.dose}</span>
                  {e.needsExhaleTrainer && <span className="pill workable" style={{ marginTop: 6, display: 'inline-block' }}>Needs a trainer that resists breathing out</span>}
                </span>
              </Link>
            );
          })}
        </section>
      ))}
    </>
  );
}
