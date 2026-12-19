import { useEffect, useRef, useState } from 'react';
import type { WorkoutCompletion } from '@work-ouch/core';
import { deleteCompletion, undoDeleteCompletion } from '@work-ouch/cloud';
import { useSession } from './AuthGate';

/** Remove a completion with a 5-second Undo (pattern §5: destructive actions are reversible). */
export function useRemoveWithUndo() {
  const { groupId } = useSession();
  const [removed, setRemoved] = useState<WorkoutCompletion | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function remove(c: WorkoutCompletion) {
    deleteCompletion(groupId, c, Date.now());
    setRemoved(c);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRemoved(null), 5000);
  }

  const toast = removed && (
    <div className="toast" role="status">
      <span>Removed {removed.title}</span>
      <button onClick={() => { undoDeleteCompletion(groupId, removed, Date.now()); setRemoved(null); }}>Undo</button>
    </div>
  );
  return { remove, toast };
}
