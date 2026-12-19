// Challenges module. Runs inside the hub (with onBack) and as its own app (without).
// Starter screen until Paul describes what challenges are (BRD §8b).
import { ModuleHome } from '@work-ouch/shell';

export function ChallengesHome({ onBack }: { onBack?: () => void }) {
  return (
    <ModuleHome module="challenges" onBack={onBack} logText="Log a challenge today" loggedText="Challenge logged today ✓">
      <p><strong>Coming next:</strong> challenges. Details to come.</p>
      <p className="muted">Until then, log a challenge here so it shows on your calendar.</p>
    </ModuleHome>
  );
}
