import { NavLink } from 'react-router-dom';
import { useTo } from '../lib/nav';

const TABS = [
  { to: '/', label: 'Home', icon: '🏠', end: true },
  { to: '/breathe', label: 'Breathe', icon: '🫁' },
  { to: '/plan', label: 'Plan', icon: '📋' },
  { to: '/tests', label: 'Tests', icon: '📈' },
  { to: '/devices', label: 'Devices', icon: '🛒' },
];

export function BottomNav() {
  const to = useTo();
  return (
    <nav className="bottom-nav">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={to(t.to)}
          end={t.end}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <span className="nav-icon" aria-hidden>
            {t.icon}
          </span>
          <span className="nav-label">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
