import { Link } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { useTo } from '../../lib/nav';
import {
  imstStreak,
  weeklyImstAdherence,
  weeklyPlanAdherence,
  pimaxSeries,
} from '../../domain/metrics';
import { resistanceTarget } from '../../domain/imst/protocol';
import { WEEKDAY_LABELS, mondayIndex, currentWeekDates } from '../../lib/date';
import { PimaxChart } from '../pimax/PimaxChart';

export function DashboardPage() {
  const to = useTo();
  const { settings, plan, pimaxTests, imstSessions, dayCompletions } = useStore();

  const streak = imstStreak(imstSessions);
  const imstWeek = weeklyImstAdherence(imstSessions, settings.imstTargetDaysPerWeek);
  const planWeek = weeklyPlanAdherence(dayCompletions);
  const series = pimaxSeries(pimaxTests);
  const latest = pimaxTests[pimaxTests.length - 1];
  const target = latest
    ? resistanceTarget(latest.pimaxCmH2O, settings.imstTargetPercent, settings.device)
    : null;

  const today = mondayIndex();
  const weekDates = currentWeekDates();
  const imstDoneDays = new Set(imstWeek.daysWithSession);

  return (
    <>
      <h1>Today</h1>
      <p className="page-sub">IMST + your weekly plan, at a glance.</p>

      <div className="stat-row" style={{ marginBottom: 14 }}>
        <div className="stat">
          <div className="stat-value">{streak}🔥</div>
          <div className="stat-label">IMST streak</div>
        </div>
        <div className="stat">
          <div className="stat-value">
            {imstWeek.completed}/{imstWeek.target}
          </div>
          <div className="stat-label">IMST this week</div>
        </div>
        <div className="stat">
          <div className="stat-value">
            {planWeek.completedDates.size}/{plan.days.filter((d) => d.type !== 'rest').length}
          </div>
          <div className="stat-label">Workouts</div>
        </div>
      </div>

      <div className="card">
        <h2>Today's IMST</h2>
        {target ? (
          <p className="page-sub" style={{ margin: '0 0 12px' }}>
            {target.instruction} — {settings.imstBreathsPerSession} breaths.
          </p>
        ) : (
          <p className="page-sub" style={{ margin: '0 0 12px' }}>
            Log a PImax test first to set your resistance target.
          </p>
        )}
        <Link className="btn btn-primary" to={to('/imst')}>
          Start breathing session
        </Link>
      </div>

      <div className="card">
        <h2>This week's IMST</h2>
        <div className="week-strip">
          {WEEKDAY_LABELS.map((label, i) => {
            const done = imstDoneDays.has(weekDates[i]);
            return (
              <div
                key={label}
                className={`week-day${done ? ' done' : ''}${i === today ? ' today' : ''}`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2>PImax trend</h2>
        {series.length ? (
          <PimaxChart data={series} />
        ) : (
          <p className="page-sub" style={{ margin: 0 }}>
            No tests yet. <Link to={to('/pimax')}>Record your first PImax →</Link>
          </p>
        )}
      </div>
    </>
  );
}
