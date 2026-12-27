// Apple Health sync: makes the private address the iPhone Shortcut posts to, and shows what arrived.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createHealthKey, healthUploadUrl, stopHealthKey, watchHealthKeys, watchHealthUploads } from '@work-ouch/cloud';
import type { SyncedRecord } from '@work-ouch/core';
import { useSession } from '@work-ouch/shell';
import { healthSummary, mergeHealthUploads, type HealthWorkout } from '@/domain/health';

export function HealthScreen() {
  const { user, groupId } = useSession();
  const navigate = useNavigate();
  const [keys, setKeys] = useState<SyncedRecord[] | null>(null);
  const [workouts, setWorkouts] = useState<HealthWorkout[]>([]);
  const [note, setNote] = useState('');
  const [confirmStop, setConfirmStop] = useState(false);
  const key = keys?.[0];
  const keyId = key?.id;

  useEffect(() => watchHealthKeys(groupId, setKeys), [groupId]);
  useEffect(() => {
    setWorkouts([]);
    if (!keyId) return;
    return watchHealthUploads(groupId, keyId, (texts) => setWorkouts(mergeHealthUploads(texts)));
  }, [groupId, keyId]);

  const attempt = async (work: () => Promise<void>, done: string) => {
    setNote('');
    try { await work(); setNote(done); } catch { setNote('That did not work. Check your connection and try again.'); }
  };
  const copy = () => attempt(() => navigator.clipboard.writeText(healthUploadUrl(groupId, keyId!)), 'Address copied. Paste it into the Shortcut.');

  return (
    <>
      <header className="bar">
        <button className="btn secondary" onClick={() => navigate('/')} aria-label="Back to Today">‹ Today</button>
        <h1>Apple Health</h1>
        <span style={{ width: 70 }} />
      </header>
      <main>
        <p className="muted">A Shortcut on your iPhone sends your Apple Watch workouts here: type, times, calories and heart rate.</p>
        {keys && !key && (
          <button className="btn wide" onClick={() => attempt(() => createHealthKey(groupId, user.uid, Date.now()), '')}>Create my private address</button>
        )}
        {key && (
          <>
            <button className="btn wide" onClick={copy}>Copy my private address</button>
            <p className="muted">Keep it to yourself: anyone who has it can add workouts here, but not see yours.</p>
          </>
        )}
        <p role="status">{note}</p>

        {key && (
          <>
            <h2 className="section-label">Received</h2>
            {workouts.length === 0 && <p className="muted">Nothing yet. Run the Shortcut once to test it.</p>}
            {workouts.slice(0, 20).map((w) => (
              <div className="row" key={w.start}>
                <div>
                  <div className="title">{w.type}</div>
                  <div className="sub">
                    {new Date(w.start).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                  </div>
                  <div className="sub">{healthSummary(w)}</div>
                </div>
              </div>
            ))}
            {confirmStop ? (
              <div className="card">
                <p>Stop the sync? The Shortcut will no longer work until you give it a new address.</p>
                <button className="btn wide" onClick={() => { setConfirmStop(false); void attempt(() => stopHealthKey(groupId, key, Date.now()), 'Sync stopped.'); }}>Stop sync</button>
                <button className="btn secondary wide" style={{ marginTop: 8 }} onClick={() => setConfirmStop(false)}>Keep it</button>
              </div>
            ) : (
              <button className="btn secondary wide" style={{ marginTop: 18 }} onClick={() => setConfirmStop(true)}>Stop sync</button>
            )}
          </>
        )}
      </main>
    </>
  );
}
