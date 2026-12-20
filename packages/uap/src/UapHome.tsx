// UAP (Ultimate Frisbee) module. Runs inside the hub (with onBack) and as its own app (without).
// Starter screen until Paul's program content and preset structure arrive (BRD §5).
import { DownshiftOffer, ModuleHome } from '@work-ouch/shell';

/** onCooldown: opens the optional Downshift (the hub passes it; the standalone app has no Breathing). */
export function UapHome({ onBack, onCooldown }: { onBack?: () => void; onCooldown?: () => void }) {
  return (
    <ModuleHome module="uap" onBack={onBack} afterLog={onCooldown && <DownshiftOffer onStart={onCooldown} />}>
      <p><strong>Coming next:</strong> your Ultimate program, set by how many days a week you can train: speed and conditioning, agility and footwork, jumping, strength and injury prevention.</p>
      <p className="muted">Waiting on your program details. Until then, log UAP sessions here so they show on your calendar.</p>
    </ModuleHome>
  );
}
