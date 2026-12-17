import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { BottomNav } from './BottomNav';

export function AppLayout() {
  const ready = useStore((s) => s.ready);
  const init = useStore((s) => s.init);

  useEffect(() => {
    void init();
  }, [init]);

  return (
    <div className="app-shell">
      <main className="app-main">
        {ready ? <Outlet /> : <div className="loading">Loading…</div>}
      </main>
      <BottomNav />
    </div>
  );
}
