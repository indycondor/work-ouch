// Standalone Challenges: the module package, wrapped in the shared sign-in gate.
// Same account and data as the hub, so challenges logged here show on the hub's calendar.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthGate } from '@work-ouch/shell';
import { ChallengesHome } from '@work-ouch/challenges';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate appName="Challenges">
      <ChallengesHome />
    </AuthGate>
  </StrictMode>,
);
