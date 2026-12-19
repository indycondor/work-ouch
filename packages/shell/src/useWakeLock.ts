import { useEffect } from 'react';

/** Keeps the screen on during a walkthrough or timed challenge, where the browser supports it. */
export function useWakeLock(): void {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let active = true;
    const request = async () => {
      try {
        if (active && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen');
      } catch {
        // Not allowed right now (e.g. low battery): the screen just sleeps as usual.
      }
    };
    const onVisible = () => { if (document.visibilityState === 'visible') void request(); };
    void request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release();
    };
  }, []);
}
