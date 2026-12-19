// PT (physical therapy) module. Runs inside the hub (with onBack) and as its own app (without).
// Starter screen until Paul provides the Bees Knees workouts (BRD §8a).
import { ModuleHome } from '@work-ouch/shell';

export function PtHome({ onBack }: { onBack?: () => void }) {
  return (
    <ModuleHome module="pt" onBack={onBack}>
      <p><strong>Coming next:</strong> your physical therapy routines, starting with the Bees Knees workouts.</p>
      <p className="muted">Waiting on the workout details. Until then, log PT sessions here so they show on your calendar.</p>
    </ModuleHome>
  );
}
