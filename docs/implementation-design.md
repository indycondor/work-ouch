# Work Ouch: Implementation design

Status markers: ✅ done · 🔜 next / not started.

## Layout
- `packages/core` ✅: pure shared types and rules: sync-ready records (`SyncedRecord`), `WorkoutCompletion`, `buildCompletion`, soft delete / restore. Unit-tested (`npm test`).
- `apps/hub` ✅ (foundation): Work Ouch hub, following the pattern's layering:
  - `src/data/firebase.ts`: Firebase init, same-origin `authDomain` on `*.web.app`, persistent offline cache, emulator mode with `__devSignIn`.
  - `src/data/repo.ts`: the only storage access: auth, personal group bootstrap, completions (watch, save, soft delete, undo).
  - `src/services/completionService.ts`: the single completion path (HealthKit hook point).
  - `src/domain/calendar.ts` ✅: pure month-grid (Monday first) and grouping helpers, unit-tested.
  - `src/ui` ✅: sign-in gate, offline banner, home = one-tap Orange Theory + month calendar (colored dot per workout by module, legend, active-day count). Tapping a day opens a bottom sheet listing its workouts (Remove + Undo) and logging Orange Theory on a past day.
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
- ✅ Firebase project `work-ouch-2978a`, OAuth redirects, deploy-on-push via GitHub Actions; signed in on iPhone (2026-12-19).
- 🔜 Commit an e2e smoke test (two users against emulators). A manual run passed on 2026-12-17.
- 🔜 Content Security Policy for the hub via `firebase.json` headers (must allow Firebase Auth and Firestore hosts).
- 🔜 Breathing: restructure to the pattern and report completions to the hub.
