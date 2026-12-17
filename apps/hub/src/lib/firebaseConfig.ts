// Public Firebase web config (safe to commit: it identifies the project, it is not a secret).
// TODO(Paul): replace the placeholder values with the config from the Firebase console
// (Project settings → Your apps → Web app → SDK setup and configuration → Config).
export const firebaseConfig = {
  apiKey: 'REPLACE_ME',
  authDomain: 'REPLACE_ME.firebaseapp.com',
  projectId: 'REPLACE_ME',
  storageBucket: 'REPLACE_ME.firebasestorage.app',
  messagingSenderId: 'REPLACE_ME',
  appId: 'REPLACE_ME',
};

/** Project used with local emulators. A "demo-" id needs no real project. */
export const EMULATOR_PROJECT_ID = 'demo-work-ouch';
