// HIIT module. Runs inside the hub (with onBack) and as its own app (without).
// Starter screen until Paul's exercise library and session format arrive (BRD §6).
import { DownshiftOffer, ModuleHome } from '@work-ouch/shell';

/** onCooldown: opens the optional Downshift (the hub passes it; the standalone app has no Breathing). */
export function HiitHome({ onBack, onCooldown }: { onBack?: () => void; onCooldown?: () => void }) {
  return (
    <ModuleHome module="hiit" onBack={onBack} afterLog={onCooldown && <DownshiftOffer onStart={onCooldown} />}>
      <p><strong>Coming next:</strong> your HIIT workouts with a guided timer (work/rest countdown, next-exercise preview, sound and vibration cues).</p>
      <p className="muted">Waiting on your exercise list and how sessions are put together. Until then, log HIIT workouts here so they show on your calendar.</p>
    </ModuleHome>
  );
}
