// The whole workout before it starts (BRD §4): every block, its exercises and doses; Shuffle or Begin.
import { LENGTH_MIN, codeOf, nameOf, setupTitle, type Workout } from '../domain/build';
import { TopBar } from './Overlays';

interface Props { workout: Workout; onBack: () => void; onShuffle: () => void; onBegin: () => void }

export function LayoutScreen({ workout: w, onBack, onShuffle, onBegin }: Props) {
  return (
    <>
      <TopBar title="Strength" subtitle={setupTitle(w.setup)} onBack={onBack} backLabel="Back to setup" />
      <main className="st-layout">
        <div className="st-label-row">
          <h2 className="st-h2">Today's workout</h2>
          <span className="muted">about {LENGTH_MIN[w.setup.length]} min · {w.blocks.length} blocks</span>
        </div>
        {w.blocks.map((blk, b) => (
          <section key={b} className="st-block-card">
            <div className="st-block-head">
              <span>Block {b + 1}</span>
              <span className="muted">{Math.max(...blk.map((p) => p.sets))} {blk.length > 1 ? 'rounds' : 'sets'}</span>
            </div>
            {blk.map((p, i) => (
              <div key={p.id + i} className="st-block-ex">
                <span><b>{codeOf(b, i, blk.length)}</b> {nameOf(p.id)}</span>
                <span className="muted">{p.sets} × {p.target}</span>
              </div>
            ))}
          </section>
        ))}
        <div className="st-two st-bottom-pad">
          <button className="st-outline" onClick={onShuffle}>Shuffle</button>
          <button className="st-primary" onClick={onBegin}>Begin</button>
        </div>
      </main>
    </>
  );
}
