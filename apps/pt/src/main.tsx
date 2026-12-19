// Standalone PT: the module package, wrapped in the shared sign-in gate.
// Same account and data as the hub, so sessions logged here show on the hub's calendar.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthGate } from '@work-ouch/shell';
import { PtHome } from '@work-ouch/pt';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate appName="PT">
      <PtHome />
    </AuthGate>
  </StrictMode>,
);
