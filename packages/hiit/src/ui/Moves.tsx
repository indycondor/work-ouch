// A floor block's moves as A1, A2… rows (Paul, 2026-12-26), with its format notes underneath.
// A block of two groups shows a divider between them; the codes carry on (A1–A3, then A4–A6).
import { Fragment } from 'react';
import { BlockRow } from '@work-ouch/shell';
import { blockLetter, type Moves } from '../domain/moves';

export function MovesList({ m, index, big }: { m: Moves; index: number; big?: boolean }) {
  const letter = blockLetter(index);
  return (
    <div className={big ? 'hi-moves big' : 'hi-moves'}>
      {m.moves.map((x, j) => (
        <Fragment key={j}>
          {j > 0 && m.groups.includes(j) && <div className="hi-group-break" role="separator" />}
          <BlockRow code={`${letter}${j + 1}`} name={x.name} dose={x.dose || undefined} />
        </Fragment>
      ))}
      {m.notes.length > 0 && <p className="hi-move-notes">{m.notes.join(' · ')}</p>}
    </div>
  );
}
