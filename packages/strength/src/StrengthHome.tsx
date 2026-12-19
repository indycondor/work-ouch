// Strength module. Runs inside the hub (with onBack) and as its own app (without).
// Starter screen until Paul's lifts, routines and progression rules arrive (BRD §7).
import { ModuleHome } from '@work-ouch/shell';

export function StrengthHome({ onBack }: { onBack?: () => void }) {
  return (
    <ModuleHome module="strength" onBack={onBack}>
      <p><strong>Coming next:</strong> your routines, with weight and reps logged per set and the next session's weights suggested.</p>
      <p className="muted">Waiting on your lifts, routines and progression rules. Until then, log strength workouts here so they show on your calendar.</p>
    </ModuleHome>
  );
}
