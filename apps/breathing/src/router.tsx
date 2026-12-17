import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { ImstSessionPage } from '@/features/imst/ImstSessionPage';
import { PimaxPage } from '@/features/pimax/PimaxPage';
import { PlanPage } from '@/features/plan/PlanPage';
import { DevicesPage } from '@/features/devices/DevicesPage';

// import.meta.env.BASE_URL mirrors Vite's `base` ('/' locally, '/<repo>/' on
// Pages), so routing stays in sync with the deploy path automatically.
const base = import.meta.env.BASE_URL;

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppLayout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'imst', element: <ImstSessionPage /> },
        { path: 'plan', element: <PlanPage /> },
        { path: 'pimax', element: <PimaxPage /> },
        { path: 'devices', element: <DevicesPage /> },
      ],
    },
  ],
  { basename: base === '/' ? undefined : base.replace(/\/$/, '') },
);
