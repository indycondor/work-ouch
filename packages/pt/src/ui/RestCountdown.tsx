import { useEffect, useRef, useState } from 'react';
import { beep } from './sound';

/** Optional rest between steps ("up to N sec"): counts down and beeps once. Doesn't block. */
export function RestCountdown({ from, seconds }: { from: number; seconds: number }) {
  const left = () => Math.max(0, Math.ceil((from + seconds * 1000 - Date.now()) / 1000));
  const [s, setS] = useState(left);
  const beeped = useRef(false);
  useEffect(() => {
    const id = window.setInterval(() => {
      const l = left();
      setS(l);
      if (l === 0) {
        window.clearInterval(id);
        if (!beeped.current) { beeped.current = true; beep(); }
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [from, seconds]); // eslint-disable-line react-hooks/exhaustive-deps
  return <p className="pt-rest" role="status">{s > 0 ? `Rest up to ${seconds} sec · ${s}` : 'Rest done: go when ready'}</p>;
}
