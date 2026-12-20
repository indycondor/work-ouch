// A guided tread block's parts, top to bottom, colored by effort.
import { EFFORT_LABEL, stepSize, type Guide, type Step } from '../domain/steps';
import { countdown } from '../domain/run';

export function effortClass(s: Step): string {
  return `ef-${s.effort}`;
}

function Row({ s, state }: { s: Step; state?: 'done' | 'now' }) {
  return (
    <li className={`hi-part ${effortClass(s)}${state ? ` ${state}` : ''}`} aria-current={state === 'now' ? 'step' : undefined}>
      <i aria-hidden />
      <span className="hi-part-name">
        {EFFORT_LABEL[s.effort]}
        {s.note && <small>{s.note}</small>}
      </span>
      <span className="hi-part-size">{state === 'done' ? '✓' : stepSize(s)}</span>
    </li>
  );
}

/** row: the current row (-1 when none); round: the time through a repeating pattern. */
export function PartsList({ g, row = -1, round = 1, finished = false }: { g: Guide; row?: number; round?: number; finished?: boolean }) {
  const n = g.steps.length;
  const tailLen = g.tail.reduce((t, s) => t + (s.seconds ?? 0), 0);
  const state = (i: number): 'done' | 'now' | undefined =>
    finished || (row >= 0 && i < row) ? 'done' : i === row ? 'now' : undefined;
  return (
    <>
      {g.loop && <p className="hi-loop">↻ Repeat{round > 1 ? ` · round ${round}` : ''} until {tailLen ? `${countdown(tailLen * 1000)} is left` : 'the block ends'}</p>}
      <ol className="hi-parts">
        {g.steps.map((s, i) => <Row key={i} s={s} state={state(i)} />)}
      </ol>
      {g.tail.length > 0 && (
        <>
          <p className="hi-loop">Then to finish the block</p>
          <ol className="hi-parts">
            {g.tail.map((s, i) => <Row key={i} s={s} state={state(n + i)} />)}
          </ol>
        </>
      )}
      {g.notes.length > 0 && <p className="muted hi-note">{g.notes.join(' · ')}</p>}
    </>
  );
}
