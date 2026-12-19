// Starter home screen shared by modules whose real screens aren't built yet.
// It already logs a workout for today and lists that module's history, so the
// hub's calendar fills in while each module's content is still being written.
import type { ReactNode } from 'react';
import { complete } from '@work-ouch/cloud';
import { localIsoDay, type ModuleId } from '@work-ouch/core';
import { useSession } from './AuthGate';
import { useCompletions } from './useCompletions';
import { useRemoveWithUndo } from './useRemoveWithUndo';
import { MODULES } from './modules';

interface Props {
  module: ModuleId;
  /** Shown inside the hub: returns to the hub's home. Left out in the standalone app. */
  onBack?: () => void;
  /** What this module will do once built. */
  children?: ReactNode;
}

export function ModuleHome({ module, onBack, children }: Props) {
  const { user, groupId } = useSession();
  const items = useCompletions().filter((c) => c.module === module);
  const { remove, toast } = useRemoveWithUndo();
  const meta = MODULES[module];
  const today = localIsoDay(new Date());
  const doneToday = items.some((c) => c.date === today);

  return (
    <>
      <header className="mod-header" style={{ background: meta.strong }}>
        {onBack ? (
          <button className="mod-back" onClick={onBack} aria-label="Back to Work Ouch">‹ Work Ouch</button>
        ) : (
          <p className="mod-kicker">Work Ouch</p>
        )}
        <h1>{meta.label}</h1>
      </header>
      <main>
        <section className="card">{children}</section>
        <button
          className="btn wide"
          style={{ background: meta.strong, marginTop: 16 }}
          disabled={doneToday}
          onClick={() => complete(groupId, user.uid, { module, date: today, title: meta.label })}
        >
          {doneToday ? `${meta.label} logged today ✓` : `Log a ${meta.label} workout today`}
        </button>
        <h2 className="section-label">History</h2>
        {items.length === 0 && <p className="muted">Nothing logged yet.</p>}
        {items.slice(0, 20).map((c) => (
          <div className="row" key={c.id}>
            <div><div className="title">{c.title}</div><div className="sub">{c.date}</div></div>
            <button className="btn secondary" aria-label={`Remove ${c.title} on ${c.date}`} onClick={() => remove(c)}>Remove</button>
          </div>
        ))}
      </main>
      {toast}
    </>
  );
}
