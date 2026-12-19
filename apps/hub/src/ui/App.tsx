// The Work Ouch hub: Today view, month calendar, and every module mounted at its own path.
// Each module is the same package its standalone app uses (apps/<module>), so sharing
// a module on its own later needs no changes here.
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthGate, ModuleHome } from '@work-ouch/shell';
import { HiitHome } from '@work-ouch/hiit';
import { UapHome } from '@work-ouch/uap';
import { StrengthHome } from '@work-ouch/strength';
import { PtHome } from '@work-ouch/pt';
import { ChallengesHome } from '@work-ouch/challenges';
import { TodayHome } from './TodayHome';
import { CalendarScreen } from './CalendarScreen';

function Modules() {
  const navigate = useNavigate();
  const back = () => navigate('/');
  return (
    <Routes>
      <Route path="/" element={<TodayHome />} />
      <Route path="/calendar" element={<CalendarScreen />} />
      <Route path="/hiit" element={<HiitHome onBack={back} />} />
      <Route path="/uap" element={<UapHome onBack={back} />} />
      <Route path="/strength" element={<StrengthHome onBack={back} />} />
      <Route path="/pt" element={<PtHome onBack={back} />} />
      <Route path="/challenges" element={<ChallengesHome onBack={back} />} />
      <Route
        path="/breathing"
        element={
          <ModuleHome module="breathing" onBack={back}>
            <p><strong>Coming next:</strong> the Breathing app (IMST sessions, PImax retests and history) moves into Work Ouch.</p>
            <p className="muted">Until then, log your daily breathing session here so it shows on your calendar.</p>
          </ModuleHome>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <AuthGate appName="Work Ouch">
      <BrowserRouter>
        <Modules />
      </BrowserRouter>
    </AuthGate>
  );
}
