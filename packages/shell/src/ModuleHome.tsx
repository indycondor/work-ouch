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
import { ModuleHeader } from './ModuleHeader';

interface Props {
  /** Shown under the log button once today's workout is logged (e.g. the Downshift offer). */
  afterLog?: ReactNode;
  module: ModuleId;
  /** Shown inside the hub: returns to the hub's home. Left out in the standalone app. */
  onBack?: () => void;
  /** What this module will do once built. */
  children?: ReactNode;
  /** Log button wording; defaults to "Log a <Module> workout today" / "<Module> logged today ✓". */
  logText?: string;
  loggedText?: string;
}

export function ModuleHome({ module, onBack, children, logText, loggedText, afterLog }: Props) {
  const { user, groupId } = useSession();
  const items = useCompletions().filter((c) => c.module === module);
  const { remove, toast } = useRemoveWithUndo();
  const meta = MODULES[module];
  const today = localIsoDay(new Date());
  const doneToday = items.some((c) => c.date === today);

  return (
    <>
      <ModuleHeader module={module} onBack={onBack} />
      <main>
        <section className="card">{children}</section>
        <button
          className="btn wide"
          style={{ background: meta.strong, marginTop: 16 }}
          disabled={doneToday}
          onClick={() => complete(groupId, user.uid, { module, date: today, title: meta.label })}
        >
          {doneToday ? (loggedText ?? `${meta.label} logged today ✓`) : (logText ?? `Log a ${meta.label} workout today`)}
        </button>
        {doneToday && afterLog}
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
