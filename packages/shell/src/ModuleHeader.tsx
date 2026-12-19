// Colored header used by every module screen.
import type { ModuleId } from '@work-ouch/core';
import { MODULES } from './modules';

interface Props {
  module: ModuleId;
  /** Back button target. Left out in a standalone app's top screen. */
  onBack?: () => void;
  backLabel?: string;
  /** Defaults to the module's name. */
  title?: string;
}

export function ModuleHeader({ module, onBack, backLabel = 'Work Ouch', title }: Props) {
  const meta = MODULES[module];
  return (
    <header className="mod-header" style={{ background: meta.strong }}>
      {onBack ? (
        <button className="mod-back" onClick={onBack} aria-label={`Back to ${backLabel}`}>‹ {backLabel}</button>
      ) : (
        <p className="mod-kicker">Work Ouch</p>
      )}
      <h1>{title ?? meta.label}</h1>
    </header>
  );
}
