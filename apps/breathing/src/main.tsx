// Standalone Breathing: the module package, wrapped in the shared sign-in gate.
// Same account and data as the hub, so sessions logged here show on the hub's calendar.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthGate } from '@work-ouch/shell';
import { BreathingHome } from '@work-ouch/breathing';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate appName="Breathing">
      <BrowserRouter>
        <Routes>
          <Route path="/*" element={<BreathingHome />} />
        </Routes>
      </BrowserRouter>
    </AuthGate>
  </StrictMode>,
);
