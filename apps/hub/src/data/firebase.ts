// Firebase init (pattern §8). Only src/data imports this file.
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator, getAuth, GoogleAuthProvider, signInWithCredential,
} from 'firebase/auth';
import {
  connectFirestoreEmulator, initializeFirestore, memoryLocalCache,
  persistentLocalCache, persistentMultipleTabManager,
} from 'firebase/firestore';
import { EMULATOR_PROJECT_ID, firebaseConfig } from '@/lib/firebaseConfig';

const useEmulators = import.meta.env.VITE_USE_EMULATORS === '1';

// iPhone sign-in needs a same-origin auth domain on *.web.app / *.firebaseapp.com (pattern §7).
const host = typeof location !== 'undefined' ? location.hostname : '';
const sameOriginAuth = host.endsWith('.web.app') || host.endsWith('.firebaseapp.com');

export const firebaseConfigured = useEmulators || firebaseConfig.projectId !== 'REPLACE_ME';

export const app = initializeApp(
  useEmulators
    ? { ...firebaseConfig, apiKey: 'demo-key', projectId: EMULATOR_PROJECT_ID, authDomain: '127.0.0.1' }
    : { ...firebaseConfig, authDomain: sameOriginAuth ? host : firebaseConfig.authDomain },
);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  localCache: useEmulators
    ? memoryLocalCache()
    : persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

if (useEmulators) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  // Test-only sign-in without the Google UI.
  (window as unknown as { __devSignIn: (sub: string, name: string) => unknown }).__devSignIn = (sub, name) =>
    signInWithCredential(auth, GoogleAuthProvider.credential(
      JSON.stringify({ sub, email: `${sub}@example.com`, name, email_verified: true }),
    ));
}
