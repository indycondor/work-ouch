// Public Firebase web config (safe to commit: it identifies the project, it is not a secret).
// From the Firebase console: Project settings → Your apps → Work Ouch (web).
export const firebaseConfig = {
  apiKey: 'AIzaSyALSSza9EBHBsw5xMajp_Mkj1LMiswi6AY',
  authDomain: 'work-ouch-2978a.firebaseapp.com',
  projectId: 'work-ouch-2978a',
  storageBucket: 'work-ouch-2978a.firebasestorage.app',
  messagingSenderId: '336070251345',
  appId: '1:336070251345:web:e1bda1cce5b4b818be3970',
};

/** Where the Apple Health Shortcut posts (Firestore REST). The key in the path is the only secret. */
export function healthUploadUrl(gid: string, key: string): string {
  return `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/groups/${gid}/healthInbox/${key}/uploads`;
}

/** Project used with local emulators. A "demo-" id needs no real project. */
export const EMULATOR_PROJECT_ID = 'demo-work-ouch';
