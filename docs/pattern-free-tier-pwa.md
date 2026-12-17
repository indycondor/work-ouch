# Pattern: Free-Tier Family PWA

> Copy of the shared pattern (source: indycondor/groceries, `docs/pattern-free-tier-pwa.md`), with app-specific examples removed. Work Ouch's deviations are listed in `CLAUDE.md`.

A reusable blueprint for small personal or family apps. It is phone-first, installable on iPhone, offline-capable and $0 to run.

Use it as the default for every new app of this kind. Deviate only with a written reason in that repo's `CLAUDE.md`.

---

## 1. When this pattern fits

| Fits | Doesn't fit |
|---|---|
| A handful of known users (one person or a family) | Public sign-up, many tenants, or anonymous users |
| iPhone-first, with no App Store distribution | Needs HealthKit, background location, widgets, NFC or other native-only APIs (use Capacitor or native instead) |
| Data is small (thousands of docs, not millions) | Heavy server compute, large files, payments |
| Must work with poor or no signal | Strict real-time guarantees beyond "syncs in seconds" |

## 2. Pick a variant first

| | **Variant L: Local-only** | **Variant S: Shared** |
|---|---|---|
| Users | One person, one device | A group (e.g. a family or team) across devices |
| Storage | IndexedDB on the device | Cloud Firestore + offline cache |
| Accounts | None | Google sign-in (Firebase Auth) |
| Hosting | Any static host (Firebase Hosting by default) | Firebase Hosting (required for same-origin auth) |
| Security | Device only | Firestore security rules (membership-based) |
| Cost | $0 | $0 (Firebase Spark + Cloudflare Workers free tier) |

Everything below applies to both variants unless it is marked **[S]**, which means Shared only.

## 3. Standard stack

| Concern | Default |
|---|---|
| Language / UI | TypeScript (strict), React 18, Vite 6 |
| PWA | `vite-plugin-pwa` (Workbox `generateSW`, `registerType: "autoUpdate"`, `display: "standalone"`) |
| Local storage [L] | IndexedDB via a thin wrapper (e.g. `idb`); `localStorage` only for UI preferences |
| Backend [S] | Firebase Spark: Auth (Google), Firestore (`persistentLocalCache`), Hosting. **No Cloud Functions** (they need the paid Blaze plan) |
| Server-side code [S] | A Cloudflare Worker on the free tier, only when unavoidable (e.g. sending Web Push). It verifies Firebase ID tokens |
| Tests | Vitest (domain), `@firebase/rules-unit-testing` [S], Playwright e2e with Firebase emulators [S] |
| Icons | One SVG plus generated 192/512 PNGs and a 180×180 `apple-touch-icon` (full-bleed square) |

## 4. Repository layout

```
<repo>/
  CLAUDE.md                 decisions + "follows docs/pattern-free-tier-pwa.md"
  <app>-brd.md              requirements (settled via interview before building)
  docs/implementation-design.md   app-specific design; status markers ✅ / 🔜
  src/
    domain/                 PURE TypeScript: no React, Firebase, DOM, fetch, Date.now() in logic
      *.ts, *.test.ts       business rules + unit tests
    data/                   the ONLY layer that touches storage
      firebase.ts | db.ts   init (Firebase [S] or IndexedDB [L])
      model.ts              document/record types
      repo.ts               every read/write; UI never builds paths or queries
    services/               one-place abstractions for side effects (completion, push, location)
    ui/                     React components, hooks, sheets
    lib/firebaseConfig.ts   [S] public web config (committed)
    App.tsx, main.tsx, styles.css
  public/                   icons
  firestore.rules           [S]
  tests/                    rules tests [S], e2e smoke test
  firebase.json, .firebaserc
```

### Layering rules (non-negotiable)
1. **`domain/` is pure.** Inputs in, outputs out. Pass the current time and IDs in as arguments. This keeps it unit-testable in Node and portable to a native wrapper later.
2. **`data/repo.ts` owns storage.** Components call `repo.*`; they never import Firestore or IndexedDB directly. Swapping the backend touches one folder.
3. **Side effects that may later go native go through one service.** Examples: a single completion-service for workout events (so HealthKit can be wired in later), a single push service, a single location service.
4. **UI is thin.** It renders domain output and calls repo or service functions.

## 5. Data conventions

- **Group-scoped tree [S]:** `groups/{gid}/…`, plus top-level `users/{uid}` (pointer to the group) and `invites/{code}`. Name the group concept for the app (e.g. team, family). Keep membership in `groups/{gid}.memberIds[]` plus a `members{uid:{name,…}}` map.
- **Design for N from day one** (e.g. multiple plans), even if v1's UI shows one.
- **Timestamps:** epoch milliseconds from the client (offline-friendly). Use a Firestore `Timestamp` only where rules compare against `request.time`.
- **Stable keys:** derive a normalized key for user-typed names (lowercase, strip punctuation). Use it for dedupe and as the document ID for per-name settings.
- **Writes are fire-and-forget** (`void setDoc(...)`): the offline cache applies them instantly and syncs later. Await only flows that must confirm with the server (create group, join).
- **Destructive actions are reversible:** write a history/tombstone record in the same batch, and show an Undo toast for about 5 seconds.
- **Retention:** prune time-based history client-side where it isn't needed long-term, to stay small.

## 6. Security rules template [S]

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function uid() { return request.auth.uid; }
    function group(gid) { return get(/databases/$(database)/documents/groups/$(gid)).data; }
    function isMember(gid) { return signedIn() && uid() in group(gid).memberIds; }

    match /users/{userId} { allow read, write: if signedIn() && uid() == userId; }

    match /invites/{code} {
      allow get: if signedIn();
      allow list, update, delete: if false;
      allow create: if isMember(request.resource.data.groupId)
        && request.resource.data.createdBy == uid()
        && request.resource.data.expiresAt <= request.time + duration.value(8, 'd');
    }

    match /groups/{gid} {
      allow read: if isMember(gid);
      allow create: if signedIn() && request.resource.data.createdBy == uid()
        && request.resource.data.memberIds == [uid()];
      // Members: membership unchanged, OR creator removes others, OR you remove yourself.
      allow update: if isMember(gid)
        && request.resource.data.createdBy == resource.data.createdBy
        && ( request.resource.data.memberIds.toSet() == resource.data.memberIds.toSet()
          || (uid() == resource.data.createdBy
              && resource.data.memberIds.toSet().hasAll(request.resource.data.memberIds.toSet()))
          || request.resource.data.memberIds.toSet()
               == resource.data.memberIds.toSet().difference([uid()].toSet()) );
      // Join: a non-member adds only themselves with a valid, unexpired invite.
      allow update: if signedIn() && !(uid() in resource.data.memberIds)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['memberIds','members','joinCode'])
        && request.resource.data.memberIds.toSet() == resource.data.memberIds.toSet().union([uid()].toSet())
        && get(/databases/$(database)/documents/invites/$(request.resource.data.joinCode)).data.groupId == gid
        && get(/databases/$(database)/documents/invites/$(request.resource.data.joinCode)).data.expiresAt > request.time;
      allow delete: if false;

      // Subcollections only. NEVER bare {document=**}: in v2 it also matches the group doc itself.
      match /{sub}/{document=**} { allow read, write: if isMember(gid); }
    }
  }
}
```

**Required rules tests:**
- Members read and write subcollections.
- Strangers and signed-out users can't read or write.
- Members can't add others or change `createdBy`.
- Only the creator removes others; anyone can leave.
- Join works with a valid invite and fails when expired, made up, or adding a second person.
- User docs are private.

## 7. Auth on iPhone [S]

1. Use `signInWithRedirect` with `GoogleAuthProvider`.
2. **Same-origin auth domain:** on `*.web.app` or `*.firebaseapp.com`, set `authDomain: location.hostname`. Otherwise iOS Safari's third-party storage blocking breaks the redirect.
3. **Then, in Google Cloud Console → APIs & Services → Credentials → "Web client (auto created by Google Service)",** add the following. Skipping this causes `Error 400: redirect_uri_mismatch`:
   - Redirect URI `https://<project>.web.app/__/auth/handler`
   - JavaScript origin `https://<project>.web.app`
4. **Exclude `/__/` from the service worker's navigate fallback** (`workbox.navigateFallbackDenylist: [/^\/__\//]`).
5. Tell users to **sign in from the installed home-screen app**, not Safari or an in-app browser. Their storage is separate.
6. **Invite links** (`?invite=CODE`): stash the code in `sessionStorage` before the redirect, then consume it after sign-in.
7. After create or join, keep the new group ID in local state as a fallback in case a listener briefly re-delivers stale "no group" data.

## 8. Standard snippets

**`src/data/firebase.ts` [S]**
```ts
const host = typeof location !== "undefined" ? location.hostname : "";
const sameOriginAuth = host.endsWith(".web.app") || host.endsWith(".firebaseapp.com");
export const app = initializeApp({ ...firebaseConfig, authDomain: sameOriginAuth ? host : firebaseConfig.authDomain });
export const auth = getAuth(app);
const useEmulators = import.meta.env.VITE_USE_EMULATORS === "1";
export const db = initializeFirestore(app, {
  localCache: useEmulators ? memoryLocalCache()
    : persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
if (useEmulators) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  // Test-only sign-in without the Google UI
  (window as any).__devSignIn = (sub: string, name: string) => signInWithCredential(auth,
    GoogleAuthProvider.credential(JSON.stringify({ sub, email: `${sub}@example.com`, name, email_verified: true })));
}
```

**`package.json` scripts**
```json
"dev": "vite",
"build": "tsc -b && vite build",
"test": "vitest run src",
"test:rules": "vitest run tests",
"emulators": "firebase emulators:start --only auth,firestore --project <project-id>",
"dev:emu": "VITE_USE_EMULATORS=1 vite --port 5173",
"deploy": "npm run build && firebase deploy --only hosting,firestore"
```

**`firebase.json`**: SPA rewrite `** → /index.html`; header `Cache-Control: no-cache` on `/sw.js`; emulators auth 9099, firestore 8080, `ui.enabled: false`.

**`index.html`**: `viewport-fit=cover`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-title`, `theme-color`, and `apple-touch-icon`.

## 9. UI conventions (phone-first)

- **Sticky top toolbar:** an icon-button row with the primary action as a large centered button. Account settings go behind a ⚙ in a slim title bar.
- **Bottom sheets** for add, edit and secondary panels, with Cancel on the left and the primary action on the right.
- **Rows** at least 60 px tall with large text: tap the row for the primary action, a trailing button to edit, swipe left to delete.
- **Colors** are CSS variables on `:root`, redefined under `@media (prefers-color-scheme: dark)`. Dark mode always follows the phone setting.
- **Safe areas:** `env(safe-area-inset-top|bottom)` on the toolbar, sheets and toasts. Use `100dvh`.
- **Offline banner** only while `navigator.onLine === false`.
- **No silent automation:** anything the app infers (suggestions, auto-adjustments) is proposed with Accept / Not now / Never.

## 10. Platform workarounds (iPhone PWA limits)

| Need | Workaround |
|---|---|
| Background location / geofence | iOS Shortcuts "Arrive" automation opening `https://<app>/?<param>=<id>`, plus a location check when the app opens, plus a manual picker. Ship an in-app setup guide |
| Push notifications | Web Push (iOS 16.4+, home-screen installed, per-device opt-in). Send from a Cloudflare Worker that verifies the Firebase ID token and group membership; VAPID private key in `wrangler secret` |
| Shake gesture | `devicemotion` with a one-time `DeviceMotionEvent.requestPermission()` from a user tap; always confirm before acting |
| Voice / quick add | Shortcuts "Ask for input → Open URL `?add=<text>`" |
| Health data | Not available on the web. Route events through one completion service so a later Capacitor + HealthKit wrapper touches one place |

## 11. Process (how each app gets built)

1. **Interview → BRD.** Settle the platform, users, data sharing (pick a variant), and out-of-scope items. Record confirmed decisions in `CLAUDE.md` and don't re-litigate them.
2. **Accounts.** [S] Create a Firebase project (Spark; Analytics off), register a web app, enable Firestore (production mode, nearest multi-region), enable Google sign-in, and add the OAuth redirect URI and origin. Create a Cloudflare account only when a Worker is needed.
3. **Build in thin vertical slices.** Domain + tests first, then repo, then UI. Status markers in `docs/implementation-design.md`.
4. **Verify before shipping:** unit tests, rules tests, and an e2e smoke test with two users against emulators, plus screenshots in light and dark mode at 390×844.
5. **Deploy** from a machine with `firebase login`: `npm run deploy`. For updates: `git pull && npm install && npm run deploy`.
6. **Commit** the BRD, design and pattern changes with the code. Never commit secrets (VAPID private keys, service accounts, tokens). The Firebase web config is public and fine to commit.

## 12. New-repo checklist

- [ ] Variant chosen (L or S) and noted in `CLAUDE.md`
- [ ] BRD written from an interview; out-of-scope list explicit
- [ ] `src/domain`, `src/data/repo.ts`, `src/services`, `src/ui` layout created
- [ ] PWA manifest, icons, `apple-touch-icon`, iOS meta tags
- [ ] [S] Firebase project, web config committed, `.firebaserc`
- [ ] [S] Rules from §6 and the rules test suite passing
- [ ] [S] Same-origin `authDomain`, OAuth redirect URI and origin added, `/__/` excluded from the service worker
- [ ] [S] Emulator scripts plus `__devSignIn`; e2e smoke test with two users
- [ ] Dark mode tokens, safe areas, offline banner
- [ ] `docs/implementation-design.md` with ✅ / 🔜 status
- [ ] First deploy done; installed from Safari and signed in on a real iPhone

## 13. `CLAUDE.md` snippet for new repos

```markdown
## Architecture pattern
Follows the Free-Tier Family PWA pattern (copy of `docs/pattern-free-tier-pwa.md`; source: indycondor/groceries).
- Variant: <L: local-only | S: shared via Firebase>
- Layering: src/domain (pure, unit-tested) → src/data/repo.ts (only storage access) → src/ui. Side effects that may go native go through src/services.
- No paid services. [S] Firebase Spark only (no Cloud Functions); server code, if any, is a free Cloudflare Worker.
- [S] Firestore rules: membership-based; subcollections use match /{sub}/{document=**}; rules tests required.
- [S] iPhone auth: signInWithRedirect + same-origin authDomain on *.web.app; OAuth redirect URI added in Google Cloud Console.
- Deviations from the pattern must be written here with a reason.
```
