// Setup (BRD §3): focus, length slider, level, Start; My maxes and the Home / Gym switch below.
import { useState } from 'react';
import { ModuleHeader, useCompletions, useRemoveWithUndo } from '@work-ouch/shell';
import {
  FOCUSES, FOCUS_LABEL, LENGTH_LABEL, LENGTH_STOP, LEVEL_LABEL, PLACE_LABEL, lengthsFor, levelsFor, normalizeSetup,
  type Setup,
} from '../domain/build';
import type { Length, Level, Place } from '../domain/library';

interface Props {
  setup: Setup;
  onChange: (s: Setup) => void;
  onStart: (s: Setup) => void;
  onMaxes: () => void;
  onBack?: () => void;
}

const LEVEL_HINT: Record<Level, string> = {
  bodyweight: 'No added weight. Pull-up bar, TRX, bench, box and bands are fine.',
  medium: 'Adds dumbbells, kettlebells, cable and plates, mixed with bodyweight. No barbell.',
  heavy: 'Adds the barbell (Smith machine at the gym), opening with the big lift.',
};

export function SetupScreen({ setup, onChange, onStart, onMaxes, onBack }: Props) {
  // Short is the default every time the screen opens (BRD §3).
  const [length, setLength] = useState<Length>('short');
  const lengths = lengthsFor(setup.focus);
  const len = lengths.includes(length) ? length : 'long';
  const full: Setup = { ...setup, length: len };
  const items = useCompletions().filter((c) => c.module === 'strength');
  const { remove, toast } = useRemoveWithUndo();

  const pickFocus = (focus: Setup['focus']) => {
    const next = normalizeSetup({ ...full, focus });
    setLength(next.length);
    onChange(next);
  };

  return (
    <>
      <ModuleHeader module="strength" onBack={onBack} />
      <main className="st-setup">
        <section>
          <h2 className="st-label">Focus</h2>
          <div className="st-grid2">
            {FOCUSES.map((f) => (
              <button key={f} className={`st-pill${f === setup.focus ? ' on' : ''}`} aria-pressed={f === setup.focus} onClick={() => pickFocus(f)}>
                {FOCUS_LABEL[f]}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="st-label-row">
            <label className="st-label" htmlFor="st-len">Length</label>
            <span className="st-len-now">{LENGTH_LABEL[len]} · {LENGTH_STOP[len]}</span>
          </div>
          <div className="st-slider">
            <input
              id="st-len" type="range" min={0} max={lengths.length - 1} step={1} value={lengths.indexOf(len)}
              aria-valuetext={`${LENGTH_LABEL[len]}, ${LENGTH_STOP[len]}`}
              onChange={(e) => setLength(lengths[Number(e.target.value)])}
            />
            <div className="st-stops">{lengths.map((l) => <span key={l}>{LENGTH_STOP[l]}</span>)}</div>
          </div>
          {setup.focus !== 'full' && <p className="st-hint">Extra long (2 hours) is for Full body only.</p>}
        </section>

        <section>
          <h2 className="st-label">Level</h2>
          <div className="st-levels" style={{ gridTemplateColumns: `repeat(${levelsFor(setup.focus).length}, minmax(0, 1fr))` }}>
            {levelsFor(setup.focus).map((l) => (
              <button key={l} className={`st-pill small${l === setup.level ? ' on' : ''}`} aria-pressed={l === setup.level} onClick={() => onChange({ ...full, level: l })}>
                {LEVEL_LABEL[l]}
              </button>
            ))}
          </div>
          <p className="st-hint">{LEVEL_HINT[setup.level]}</p>
        </section>

        <button className="st-primary" onClick={() => onStart(full)}>Start: {FOCUS_LABEL[setup.focus]} · {LENGTH_STOP[len]} · {LEVEL_LABEL[setup.level]}</button>
        <div className="st-under">
          <button className="st-link" onClick={onMaxes}>My maxes</button>
          <div className="st-switch" role="radiogroup" aria-label="Where">
            {(['home', 'gym'] as Place[]).map((p) => (
              <button key={p} role="radio" aria-checked={p === setup.place} className={p === setup.place ? 'on' : ''} onClick={() => onChange({ ...full, place: p })}>
                {PLACE_LABEL[p]}
              </button>
            ))}
          </div>
        </div>
        <p className="st-hint right">{setup.place === 'home' ? 'Uses your home gym equipment' : 'Planet Fitness machines and dumbbells'}</p>

        <h2 className="section-label">History</h2>
        {items.length === 0 && <p className="muted">No Strength workouts yet.</p>}
        {items.slice(0, 20).map((c) => (
          <div className="row" key={c.id}>
            <div><div className="title">{c.title}</div><div className="sub">{c.date}{c.durationSec ? ` · ${Math.round(c.durationSec / 60)} min` : ''}</div></div>
            <button className="btn secondary" aria-label={`Remove ${c.title} on ${c.date}`} onClick={() => remove(c)}>Remove</button>
          </div>
        ))}
      </main>
      {toast}
    </>
  );
}
