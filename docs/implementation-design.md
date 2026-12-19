# Work Ouch: Implementation design

Status markers: ✅ done · 🔜 next / not started.

## Layout
- `packages/core` ✅: pure shared types and rules: sync-ready records (`SyncedRecord`), `WorkoutCompletion`, `buildCompletion`, soft delete / restore. Unit-tested (`npm test`).
- `apps/hub` ✅ (foundation): Work Ouch hub, following the pattern's layering:
  - `src/data/firebase.ts`: Firebase init, same-origin `authDomain` on `*.web.app`, persistent offline cache, emulator mode with `__devSignIn`.
  - `src/data/repo.ts`: the only storage access: auth, personal group bootstrap, completions (watch, save, soft delete, undo).
  - `src/services/completionService.ts`: the single completion path (HealthKit hook point).
  - `src/ui`: sign-in gate, placeholder home (one-tap Orange Theory, recent workouts with Remove + Undo), offline banner.
- `apps/breathing` ✅ (carried over, local-only, pre-pattern layout; see CLAUDE.md deviation 4).

## Data (Firestore)
```
users/{uid}                     { groupId }
groups/{gid}                    { name, createdBy, memberIds[], members{} }
groups/{gid}/completions/{id}   WorkoutCompletion
invites/{code}                  (pattern; unused in v1)
```
Each person gets a personal group on first sign-in. Rules: `firestore.rules` (pattern §6), tests in `tests/rules.test.ts` ✅ (`npm run test:rules`).

## Hosting
One Firebase project, one Hosting site per app. Hub first: only the `hub` target (site `work-ouch-2978a`) is configured. Each module gets its own site and target when it's ready to share.

## Next
- 🔜 Firebase project created by Paul; web config in `apps/hub/src/lib/firebaseConfig.ts`; `.firebaserc` filled in; OAuth redirect URIs added for each site.
- 🔜 First deploy; install from Safari and sign in on iPhone and iPad.
- 🔜 Commit an e2e smoke test (two users against emulators). A manual run passed on 2026-12-17.
- 🔜 Hub calendar view (replaces the placeholder home).
- 🔜 Content Security Policy for the hub via `firebase.json` headers (must allow Firebase Auth and Firestore hosts).
- 🔜 Breathing: restructure to the pattern and report completions to the hub.
