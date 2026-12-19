// Challenges module. Runs inside the hub (with onBack) and as its own app (without).
// Screens: challenges → one challenge (stations, your times) → run (total clock + splits) → finish.
import { useEffect, useMemo, useState } from 'react';
import { complete, saveChallengeRun, watchChallengeRuns, type ChallengeRun } from '@work-ouch/cloud';
import { localIsoDay } from '@work-ouch/core';
import { MODULES, ModuleHeader, useCompletions, useRemoveWithUndo, useSession } from '@work-ouch/shell';
import { CHALLENGES, challengeById, type Challenge } from '../domain/library';
import { elapsed, formatTime, isDone, markStation, splits, startRun, undoMark } from '../domain/run';
import { MEDAL_EMOJI, firstName, ordinal, rank, type Ranked } from '../domain/rank';
import { useActiveRun } from './hooks';
import { RunScreen } from './RunScreen';
import { FinishScreen } from './FinishScreen';
import './challenges.css';

export function ChallengesHome({ onBack }: { onBack?: () => void }) {
  const { user, groupId } = useSession();
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useActiveRun();
  const [allRuns, setAllRuns] = useState<ChallengeRun[]>([]);
  useEffect(() => watchChallengeRuns(groupId, setAllRuns), [groupId]);
  useEffect(() => { window.scrollTo(0, 0); }, [open, active === null, active && isDone(active, challengeById(active.challengeId)?.stations.length ?? 0)]);

  // Newest first, including several on the same day.
  const items = useCompletions()
    .filter((c) => c.module === 'challenges')
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const { remove, toast } = useRemoveWithUndo();
  // Only attempts whose log entry still exists (removing it from history removes the attempt).
  const liveIds = useMemo(() => new Set(items.map((c) => c.id)), [items]);
  const runs = allRuns.filter((r) => liveIds.has(r.completionId));
  const runsFor = (id: string) => runs.filter((r) => r.challengeId === id);
  const board = (c: Challenge) => rank(runsFor(c.id), c.scoring, (r) => scoreOf(c, r));
  // Medal per saved attempt, for the history list.
  const medalOf = new Map(CHALLENGES.flatMap((c) => board(c).map((x) => [x.item.completionId, x] as const)));
  const runByCompletion = new Map(runs.map((r) => [r.completionId, r]));

  const running = active ? challengeById(active.challengeId) : undefined;
  if (active && running) {
    const n = running.stations.length;
    if (!isDone(active, n)) {
      return (
        <RunScreen
          challenge={running}
          run={active}
          onMark={() => setActive(markStation(active, n, Date.now()))}
          onUndo={() => setActive(undoMark(active))}
          onQuit={() => setActive(null)}
        />
      );
    }
    const save = () => {
      const totalMs = elapsed(active, n, 0);
      const id = crypto.randomUUID();
      const c = complete(groupId, user.uid, {
        module: 'challenges',
        date: localIsoDay(new Date(active.startAt)),
        title: `${running.title} · ${formatTime(totalMs)}`,
        durationSec: Math.round(totalMs / 1000),
        detailRecordId: id,
      });
      saveChallengeRun(groupId, {
        id, challengeId: running.id, name: firstName(user.displayName, user.email), uid: user.uid, startedAt: active.startAt, totalMs, splitsMs: splits(active), completionId: c.id, updatedAt: Date.now(),
      });
      setActive(null);
      setOpen(running.id);
    };
    return (
      <FinishScreen
        challenge={running}
        run={active}
        past={runsFor(running.id)}
        onSave={save}
        onUndo={() => setActive(undoMark(active))}
        onDiscard={() => setActive(null)}
      />
    );
  }

  const ch = open ? challengeById(open) : undefined;
  if (ch) return <ChallengeScreen challenge={ch} board={board(ch)} onBack={() => setOpen(null)} onStart={() => setActive(startRun(ch.id, Date.now()))} />;

  return (
    <>
      <ModuleHeader module="challenges" onBack={onBack} />
      <main>
        <div className="ch-list">
          {CHALLENGES.map((c) => {
            const b = board(c);
            const top = b[0];
            return (
              <button className="ch-card" key={c.id} onClick={() => setOpen(c.id)}>
                <span className="ch-card-title">{c.title} <small>{c.subtitle}</small></span>
                <span className="ch-card-sub">
                  {c.stations.length} stations{top ? ` · 🥇 ${top.item.name ?? '—'} ${showScore(c, top.item)} · ${b.length} ${b.length === 1 ? 'attempt' : 'attempts'}` : ''}
                </span>
              </button>
            );
          })}
        </div>

        <h2 className="section-label">History</h2>
        {items.length === 0 && <p className="muted">Nothing logged yet.</p>}
        {items.slice(0, 30).map((c) => {
          const r = runByCompletion.get(c.id);
          const m = medalOf.get(c.id)?.medal;
          return (
            <div className="row" key={c.id}>
              <div>
                <div className="title">{m ? `${MEDAL_EMOJI[m]} ` : ''}{c.title}{r?.name ? ` · ${r.name}` : ''}</div>
                <div className="sub">{c.date}{r ? ` · splits ${r.splitsMs.map((s) => formatTime(s)).join(' / ')}` : ''}</div>
              </div>
              <button className="btn secondary" aria-label={`Remove ${c.title} on ${c.date}`} onClick={() => remove(c)}>Remove</button>
            </div>
          );
        })}
        <button
          className="btn secondary wide"
          style={{ marginTop: 12 }}
          onClick={() => complete(groupId, user.uid, { module: 'challenges', date: localIsoDay(new Date()), title: 'Challenge' })}
        >
          Log a challenge without timing
        </button>
      </main>
      {toast}
    </>
  );
}

/** The number a result is ranked by: total ms (lower wins) or the count (higher wins). */
function scoreOf(c: Challenge, r: ChallengeRun): number {
  return c.scoring.kind === 'time' ? r.totalMs : r.count ?? 0;
}

function showScore(c: Challenge, r: ChallengeRun): string {
  return c.scoring.kind === 'time' ? formatTime(r.totalMs) : `${r.count ?? 0} ${c.scoring.unit}`;
}

function ChallengeScreen({ challenge, board, onBack, onStart }: { challenge: Challenge; board: Ranked<ChallengeRun>[]; onBack: () => void; onStart: () => void }) {
  const best = board[0]?.item ?? null;
  return (
    <>
      <ModuleHeader module="challenges" onBack={onBack} backLabel="Challenges" title={challenge.title} />
      <main className="ch-ready">
        <p className="ch-sub">{challenge.subtitle}</p>
        <p>{challenge.guidance}</p>
        <p className="muted ch-source">From the {challenge.source}</p>

        {board.length > 0 && (
          <>
            <h2 className="section-label">Leaderboard · {challenge.scoring.kind === 'time' ? 'fastest' : 'most'} first</h2>
            <ol className="ch-board">
              {board.slice(0, 20).map(({ item: r, place, medal }) => (
                <li key={r.id} className={medal ?? ''}>
                  <span className="ch-medal" aria-label={medal ? `${medal}, ${ordinal(place)}` : ordinal(place)}>{medal ? MEDAL_EMOJI[medal] : place}</span>
                  <span className="ch-name">{r.name ?? '—'}<small>{localIsoDay(new Date(r.startedAt))}{r.splitsMs.length ? ` · ${r.splitsMs.map((s) => formatTime(s)).join(' / ')}` : ''}</small></span>
                  <span className="ch-time">{showScore(challenge, r)}</span>
                </li>
              ))}
            </ol>
          </>
        )}

        <h2 className="section-label">Stations</h2>
        <ol className="ch-stations">
          {challenge.stations.map((s, k) => (
            <li key={k}>
              <span className="ch-n">{k + 1}</span>
              <span className="ch-name">{s.name}<small>{s.dose}</small>
                <details className="ch-details"><summary>How to</summary><ul className="ch-how">{s.how.map((h) => <li key={h}>{h}</li>)}</ul></details>
              </span>
              <span className="ch-time">{best && challenge.scoring.kind === 'time' ? formatTime(best.splitsMs[k] ?? 0) : ''}</span>
            </li>
          ))}
        </ol>
        {best && challenge.scoring.kind === 'time' && <p className="muted ch-note">Station times are from the gold attempt ({best.name ?? '—'}, {formatTime(best.totalMs)}).</p>}
      </main>
      <div className="ch-start-bar">
        <button className="btn" style={{ background: MODULES.challenges.strong }} onClick={onStart}>Start challenge</button>
      </div>
    </>
  );
}
