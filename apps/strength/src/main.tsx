// Standalone Strength: the module package, wrapped in the shared sign-in gate.
// Same account and data as the hub, so workouts logged here show on the hub's calendar.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthGate } from '@work-ouch/shell';
import { StrengthHome } from '@work-ouch/strength';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate appName="Strength">
      <StrengthHome />
    </AuthGate>
  </StrictMode>,
);
