import { useEffect, useState } from 'react';
import type { WorkoutCompletion } from '@work-ouch/core';
import { watchCompletions } from '@work-ouch/cloud';
import { useSession } from './AuthGate';

/** Live list of the signed-in person's completions, newest day first. */
export function useCompletions(): WorkoutCompletion[] {
  const { groupId } = useSession();
  const [items, setItems] = useState<WorkoutCompletion[]>([]);
  useEffect(() => watchCompletions(groupId, setItems), [groupId]);
  return items;
}
