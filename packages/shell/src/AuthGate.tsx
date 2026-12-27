// Sign-in gate shared by the hub and every standalone module app.
// Renders `children` only once the person is signed in and their group is ready,
// and provides both through useSession().
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ensurePersonalGroup, firebaseConfigured, signIn, watchUser, type User } from '@work-ouch/cloud';
import { useOnline } from './useOnline';
import { useSteadyKeyboard } from './keyboard';
import { BuildFooter } from './BuildFooter';

export interface Session {
  user: User;
  groupId: string;
}

const SessionContext = createContext<Session | null>(null);

/** The signed-in person and their group. Only valid inside <AuthGate>. */
export function useSession(): Session {
  const s = useContext(SessionContext);
  if (!s) throw new Error('useSession() used outside <AuthGate>');
  return s;
}

export function AuthGate(props: { appName: string; children: ReactNode }) {
  useSteadyKeyboard();
  return (
    <>
      <Gate {...props} />
      <BuildFooter />
    </>
  );
}

function Gate({ appName, children }: { appName: string; children: ReactNode }) {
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
    return <div className="center"><h1>{appName}</h1><p className="muted">Firebase isn't configured yet.</p></div>;
  }
  if (user === undefined) return <div className="center muted">Loading…</div>;
  if (user === null) {
    return (
      <div className="center">
        <h1>{appName}</h1>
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
    <SessionContext.Provider value={{ user, groupId }}>
      {!online && <div className="banner">Offline: changes will sync when you're back online.</div>}
      {children}
    </SessionContext.Provider>
  );
}
