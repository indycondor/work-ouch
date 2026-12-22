// The workout screens' shared layout, taken from Strength (Paul, 2026-12-21): Strength, UAP and HIIT
// all use these pieces, so they look and work the same; what's inside each block stays each module's own.
// Colors come from the module: every piece sets --mod, --mod-strong and --mod-soft for what it holds.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { MODULES } from './modules';
import './workout.css';

type ModuleId = keyof typeof MODULES;

/** CSS variables for a module's colors (and --accent, so plain .btn.secondary links match too); put them on a screen's <main>. */
export function modStyle(m: ModuleId): CSSProperties {
  const { color, strong, ink } = MODULES[m];
  const text = ink ?? color;
  return {
    '--mod': text, '--mod-strong': strong, '--mod-soft': `color-mix(in srgb, ${color} 14%, transparent)`, '--accent': text,
  } as CSSProperties;
}

/** Workout clock: m:ss, or h:mm:ss past an hour. */
export function workoutClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Inner screens (a workout's preview, lists): back arrow, title, small subtitle. */
export function TopBar({ module, title, subtitle, onBack, backLabel }: { module: ModuleId; title: string; subtitle?: string; onBack: () => void; backLabel: string }) {
  return (
    <header className="wo-topbar" style={modStyle(module)}>
      <button className="wo-back" onClick={onBack} aria-label={backLabel}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    </header>
  );
}

/** "Today's workout" and what it adds up to, above the block cards. */
export function PreviewHead({ title = "Today's workout", meta }: { title?: string; meta: ReactNode }) {
  return (
    <div className="wo-label-row">
      <h2 className="wo-h2">{title}</h2>
      <span className="muted">{meta}</span>
    </div>
  );
}

/** One block in a preview: "BLOCK A" and its rounds or time on top, then the module's rows. */
export function BlockCard({ label, right, children }: { label: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="wo-block-card">
      <div className="wo-block-head"><span>{label}</span>{right != null && <span className="muted">{right}</span>}</div>
      {children}
    </section>
  );
}

/** A row in a block card: code and name on the left, the dose on the right. */
export function BlockRow({ code, name, dose }: { code?: string; name: ReactNode; dose?: ReactNode }) {
  return (
    <div className="wo-block-ex">
      <span>{code && <b>{code}</b>} {name}</span>
      {dose != null && <span className="muted">{dose}</span>}
    </div>
  );
}

/** The colored bar on top while a workout runs: what it is, and End. */
export function RunHeader({ module, title, onEnd }: { module: ModuleId; title: ReactNode; onEnd: () => void }) {
  return (
    <div className="wo-run-head" style={modStyle(module)}>
      <div className="wo-run-top">
        <span>{title}</span>
        <button onClick={onEnd}>End</button>
      </div>
    </div>
  );
}

/** "Block 1 of 4" and the total clock, a segment per block, and how to go through this one. */
export function BlockProgress({ label, clock, blocks, how }: { label: ReactNode; clock: string; blocks: ('done' | 'now' | '')[]; how?: ReactNode }) {
  return (
    <>
      <div className="wo-label-row">
        <span className="wo-blockno">{label}</span>
        <span className="wo-clock" role="timer" aria-label="Total time">{clock}</span>
      </div>
      <div className="wo-bar" aria-hidden="true">{blocks.map((c, k) => <i key={k} className={c} />)}</div>
      {how && <p className="wo-how">{how}</p>}
    </>
  );
}

/** Complete block (solid once everything in it is done; never blocks), or Complete workout on the last. */
export function CompleteBlock({ done, last, onClick, label }: { done: boolean; last: boolean; onClick: () => void; label?: string }) {
  return (
    <button className={done ? 'wo-primary' : 'wo-outline big'} onClick={onClick}>
      {label ?? (last ? 'Complete workout' : 'Complete block')}
    </button>
  );
}

/** The small links under a running workout: ‹ Back a block, the module's own, End. */
export function RunLinks({ children }: { children: ReactNode }) {
  return <div className="wo-run-links">{children}</div>;
}

/** The rest countdown fixed at the bottom; never blocks. */
export function RestBar({ module, left, next, label, onSkip, extra }: {
  module: ModuleId; left: number; next?: string; label?: string; onSkip: () => void; extra?: ReactNode;
}) {
  return (
    <div className={`wo-rest${left === 0 ? ' over' : ''}`} role="timer" aria-label="Rest" style={modStyle(module)}>
      <span>{left > 0 ? `${label ?? 'Rest'} ${workoutClock(left + 999)}` : 'Rest over: go!'}{next ? `, then ${next}` : ''}</span>
      {left > 0 && extra}
      <button onClick={onSkip}>{left > 0 ? 'Skip' : 'OK'}</button>
    </div>
  );
}

/** The finish screen's numbers: Workout, Time, Blocks done… */
export function Summary({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div className="wo-summary">
      {rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
    </div>
  );
}

/** Save (logs it), ‹ Back to the workout (undoes End), and Discard with a confirm. */
export function FinishActions({ canSave, hint, onSave, onBack, onDiscard, backLabel = '‹ Back to the workout' }: {
  canSave: boolean; hint: string; onSave: () => void; onBack: () => void; onDiscard: () => void; backLabel?: string;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <p className="wo-hint wo-center">{canSave ? hint : 'Nothing done yet, so there is nothing to save.'}</p>
      <button className="wo-primary" disabled={!canSave} onClick={onSave}>Save</button>
      <button className="wo-outline" onClick={onBack}>{backLabel}</button>
      {confirm ? (
        <p className="wo-confirm">Discard this workout?
          <button className="wo-link danger" onClick={onDiscard}>Discard</button>
          <button className="wo-link" onClick={() => setConfirm(false)}>Keep</button>
        </p>
      ) : (
        <button className="wo-link muted-btn" onClick={() => setConfirm(true)}>Discard</button>
      )}
    </>
  );
}
