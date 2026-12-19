// Breathing (IMST) module: the original Breathing app, now synced through the signed-in
// account. Runs inside the hub at /breathing/* (with onBack) and as its own app at /*.
import { useEffect } from 'react';
import { Route, Routes, useResolvedPath } from 'react-router-dom';
import { useCompletions, useSession } from '@work-ouch/shell';
import { AppLayout } from './components/AppLayout';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { ImstSessionPage } from './features/imst/ImstSessionPage';
import { PimaxPage } from './features/pimax/PimaxPage';
import { PlanPage } from './features/plan/PlanPage';
import { DevicesPage } from './features/devices/DevicesPage';
import { BaseContext } from './lib/nav';
import { useStore } from './store/useStore';
import './styles/global.css';

export function BreathingHome({ onBack }: { onBack?: () => void }) {
  const { user, groupId } = useSession();
  const connect = useStore((s) => s.connect);
  const setLive = useStore((s) => s.setLiveCompletions);
  const completions = useCompletions();
  useEffect(() => connect(groupId, user.uid), [connect, groupId, user.uid]);
  useEffect(() => setLive(new Set(completions.map((c) => c.id))), [completions, setLive]);

  const here = useResolvedPath('').pathname;
  const base = here === '/' ? '' : here.replace(/\/$/, '');

  return (
    <BaseContext.Provider value={base}>
      <Routes>
        <Route element={<AppLayout onBack={onBack} />}>
          <Route index element={<DashboardPage />} />
          <Route path="imst" element={<ImstSessionPage />} />
          <Route path="plan" element={<PlanPage />} />
          <Route path="pimax" element={<PimaxPage />} />
          <Route path="devices" element={<DevicesPage />} />
        </Route>
      </Routes>
    </BaseContext.Provider>
  );
}
