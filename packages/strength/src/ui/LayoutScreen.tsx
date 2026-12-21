// The whole workout before it starts (BRD §4): every block, its exercises and doses; Shuffle or Begin.
import { LENGTH_MIN, codeOf, nameOf, setupTitle, type Workout } from '../domain/build';
import { BlockCard, BlockRow, PreviewHead, TopBar, modStyle } from '@work-ouch/shell';

interface Props { workout: Workout; onBack: () => void; onShuffle: () => void; onBegin: () => void }

export function LayoutScreen({ workout: w, onBack, onShuffle, onBegin }: Props) {
  return (
    <>
      <TopBar module="strength" title="Strength" subtitle={setupTitle(w.setup)} onBack={onBack} backLabel="Back to setup" />
      <main className="wo-screen" style={modStyle('strength')}>
        <PreviewHead meta={`about ${LENGTH_MIN[w.setup.length]} min · ${w.blocks.length} blocks`} />
        {w.blocks.map((blk, b) => (
          <BlockCard key={b} label={`Block ${b + 1}`} right={`${Math.max(...blk.map((p) => p.sets))} ${blk.length > 1 ? 'rounds' : 'sets'}`}>
            {blk.map((p, i) => <BlockRow key={p.id + i} code={codeOf(b, i, blk.length)} name={nameOf(p.id)} dose={`${p.sets} × ${p.target}`} />)}
          </BlockCard>
        ))}
        <div className="wo-two">
          <button className="wo-outline" onClick={onShuffle}>Shuffle</button>
          <button className="wo-primary" onClick={onBegin}>Begin</button>
        </div>
      </main>
    </>
  );
}
