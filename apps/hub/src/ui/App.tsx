import { useEffect, useState } from 'react';
import { firebaseConfigured } from '@/data/firebase';
import { ensurePersonalGroup, signIn, watchUser, type User } from '@/data/repo';
import { Home } from './Home';
import { useOnline } from './useOnline';

export function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const online = useOnline();

  useEffect(() => watchUser(setUser), []);

  useEffect(() => {
    setGroupId(null);
    if (!user) return;
    ensurePersonalGroup(user, () => crypto.randomUUID())
      .then(setGroupId)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, [user]);

  if (!firebaseConfigured) {
    return <div className="center"><h1>Work Ouch</h1><p className="muted">Firebase isn't configured yet.</p></div>;
  }
  if (user === undefined) return <div className="center muted">Loading…</div>;
  if (user === null) {
    return (
      <div className="center">
        <h1>Work Ouch</h1>
        <p className="muted">Sign in so your workouts sync between your phone and iPad.</p>
        <button className="btn" onClick={() => void signIn()}>Sign in with Google</button>
        <p className="muted" style={{ fontSize: 14 }}>
          On iPhone or iPad, sign in from the app on your Home Screen, not from Safari.
        </p>
      </div>
    );
  }
  if (error) return <div className="center"><p>Couldn't set up your account: {error}</p></div>;
  if (!groupId) return <div className="center muted">Setting up…</div>;

  return (
    <>
      {!online && <div className="banner">Offline: changes will sync when you're back online.</div>}
      <Home user={user} groupId={groupId} />
    </>
  );
}
