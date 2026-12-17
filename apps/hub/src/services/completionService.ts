// THE single completion abstraction for the hub (pattern §4 rule 3).
// Every "workout finished" event flows through complete(). A later Capacitor +
// HealthKit wrap replaces syncToHealth() and nothing else.
import { buildCompletion, type CompletionInput, type WorkoutCompletion } from '@work-ouch/core';
import { saveCompletion } from '@/data/repo';

async function syncToHealth(_c: WorkoutCompletion): Promise<void> {
  // No-op on the web: HealthKit isn't available to PWAs.
}

export function complete(gid: string, ownerId: string, input: CompletionInput): WorkoutCompletion {
  const c = buildCompletion(input, crypto.randomUUID(), Date.now(), ownerId);
  saveCompletion(gid, c);
  void syncToHealth(c);
  return c;
}
