// One workout, in the shared Strength layout (Paul, 2026-12-21): each block as a card with its time,
// then Begin. HIIT's own details stay: the tags, the station, and a guided tread block's parts.
import { BlockCard, PreviewHead, TopBar, modStyle } from '@work-ouch/shell';
import type { Workout } from '../domain/parse';
import { blocksLabel, dayLabel, minutesLabel, title } from '../domain/library';
import { countdown } from '../domain/run';
import { blockGuide } from '../domain/steps';
import { blockLabel, blockMoves } from '../domain/moves';
import { PartsList } from './Parts';
import { MovesList } from './Moves';

export function WorkoutScreen({ workout: w, onBack, onStart }: { workout: Workout; onBack: () => void; onStart: () => void }) {
  return (
    <>
      <TopBar module="hiit" title={title(w)} subtitle={dayLabel(w.day)} onBack={onBack} backLabel="Back to HIIT" />
      <main className="wo-screen" style={modStyle('hiit')}>
        <PreviewHead meta={`${minutesLabel(w)} · ${blocksLabel(w)}`} />
        {w.tags.length > 0 && <p className="hi-tags">{w.tags.map((t) => <span key={t}>{t}</span>)}</p>}
        {w.partial && <p className="muted hi-note">Some blocks weren't written down in full; what's here is what there is.</p>}
        {w.blocks.map((b, i) => {
          const g = blockGuide(b);
          const m = blockMoves(b);
          return (
            <BlockCard key={i} label={blockLabel(w, i)} right={b.seconds !== null ? countdown(b.seconds * 1000) : 'self-timed'}>
              {g ? <PartsList g={g} /> : m ? <MovesList m={m} index={i} /> : <ul className="hi-card-lines">{b.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>}
            </BlockCard>
          );
        })}
        <button className="wo-primary" onClick={onStart}>Begin</button>
      </main>
    </>
  );
}
