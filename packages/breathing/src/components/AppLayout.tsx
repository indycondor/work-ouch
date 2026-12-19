import { Outlet } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { BottomNav } from './BottomNav';

export function AppLayout({ onBack }: { onBack?: () => void }) {
  const ready = useStore((s) => s.ready);

  return (
    <div className="br-app">
      <div className="app-shell">
        {onBack && (
          <div className="br-back">
            <button onClick={onBack} aria-label="Back to Work Ouch">‹ Work Ouch</button>
          </div>
        )}
        <main className="app-main">
          {ready ? <Outlet /> : <div className="loading">Loading…</div>}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
