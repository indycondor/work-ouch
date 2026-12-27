// The Work Ouch hub: Today view, month calendar, and every module mounted at its own path.
// Each module is the same package its standalone app uses (apps/<module>), so sharing
// a module on its own later needs no changes here.
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthGate } from '@work-ouch/shell';
import { BreathingHome } from '@work-ouch/breathing';
import { HiitHome } from '@work-ouch/hiit';
import { UapHome } from '@work-ouch/uap';
import { StrengthHome } from '@work-ouch/strength';
import { PtHome } from '@work-ouch/pt';
import { ChallengesHome } from '@work-ouch/challenges';
import { TodayHome } from './TodayHome';
import { HealthScreen } from './HealthScreen';
import { CalendarScreen } from './CalendarScreen';

function Modules() {
  const navigate = useNavigate();
  const back = () => navigate('/');
  // The optional Downshift after a HIIT or UAP workout lives in Breathing.
  const cooldown = () => navigate('/breathing/do/downshift');
  return (
    <Routes>
      <Route path="/" element={<TodayHome />} />
      <Route path="/calendar" element={<CalendarScreen />} />
      <Route path="/health" element={<HealthScreen />} />
      <Route path="/hiit" element={<HiitHome onBack={back} onCooldown={cooldown} />} />
      <Route path="/uap" element={<UapHome onBack={back} onCooldown={cooldown} />} />
      <Route path="/strength" element={<StrengthHome onBack={back} />} />
      <Route path="/pt" element={<PtHome onBack={back} />} />
      <Route path="/challenges" element={<ChallengesHome onBack={back} />} />
      <Route path="/breathing/*" element={<BreathingHome onBack={back} />} />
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
