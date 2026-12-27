# Work Ouch: Implementation design

Status markers: ✅ done · 🔜 next / not started.

## Layout
Every module is written once, as a package, and shown in two places: inside the hub (at `/<module>`) and as its own standalone app. Both use the same sign-in and data, so a workout logged in either shows on the hub's calendar.

```
packages/core       ✅ pure shared types and rules (records, completions, soft delete, local day)
packages/cloud      ✅ the only storage access: Firebase init, sign-in, personal group, completions, completion service
packages/shell      ✅ shared React: AuthGate + useSession, useCompletions, remove-with-undo, base styles, module colors, ModuleHome starter screen
packages/hiit       ✅ block-workout library (src/data/workouts.json, built by scripts/build-library.ts from domain/parse.ts) + block timer (domain/run.ts) + library/run/finish screens
packages/uap        ✅ program: data/phases (13 phases), domain (program, walk, library), services/completionService, ui
packages/strength   ✅ starter: StrengthHome
packages/challenges ✅ domain/library.ts (challenges, from Paul) + run.ts (pure timing and splits), tested; ui/ list → challenge → run (total clock, split banner) → finish/save. The attempt in progress is kept in localStorage
packages/pt         ✅ domain/library.ts (sets, from Paul) + walk.ts (pure walkthrough state) all tested; pictures in src/pictures/{real,cartoon}/<key>.png, one switched in by src/pictures/style.ts (drawings/make.mjs makes the cartoons); ui/ sets → pick → walkthrough → log
apps/hub            ✅ Work Ouch hub: Today view (design B), month calendar, routes to every module
apps/hiit|uap|strength|pt|challenges ✅ standalone apps: AuthGate + the module package, nothing else
packages/breathing  ✅ the original Breathing app (features/, Zustand store, scoped dark CSS) on synced storage; domain tests; mounted at /breathing/* in the hub
apps/breathing      ✅ standalone shell
```

Hub (`apps/hub`):
- `src/domain/calendar.ts`, `src/domain/today.ts` ✅: pure, unit-tested (month grid, week of a day, last done per module).
- `src/ui/TodayHome.tsx` ✅: week strip (tap a day → its sheet in the calendar), Done today (remove + undo), a tile per module with when it was last done, one-tap Orange Theory.
- `src/ui/CalendarScreen.tsx` ✅: month calendar; `?day=` opens a day's sheet (list, remove, log Orange Theory on a past day).
- Breathing tile opens the Breathing module (its own bottom tabs) with a back link to the hub.

## Data (Firestore)
```
users/{uid}                     { groupId }
groups/{gid}                    { name, createdBy, memberIds[], members{} }
groups/{gid}/completions/{id}   WorkoutCompletion
groups/{gid}/ptPicks/{setId}    { exerciseIds[], updatedAt }  last PT pick per set
groups/{gid}/challengeRuns/{id} { challengeId, name, uid, startedAt, totalMs, splitsMs[], count?, completionId, updatedAt }  saved challenge attempt; its completion has detailRecordId = id
groups/{gid}/breathingSessions|breathingPimax|breathingDays|breathingTests/{id}  Breathing records (sessions carry kind: imst/emst/warmup/downshift/box, missing = imst; tests are PEmax and breath-hold; sessions and plan days carry completionId)
groups/{gid}/breathing/settings  Breathing settings (device, targets)
groups/{gid}/healthKeys/{key}   Apple Health sync address: SyncedRecord whose id is the secret (48 hex); deletedAt = stopped
groups/{gid}/healthInbox/{key}/uploads/{id} { text }  posted by the iPhone Shortcut without sign-in (create only, needs a live key); first line = time sent, then one workout per line, `start|end|type|kcal|avgHR|maxHR|source`; the same workout can arrive many times, so merge by start time (apps/hub/src/domain/health.ts)
groups/{gid}/ptPhotos/{key}     retired: held photos imported by an earlier version; no longer read or written
invites/{code}                  (pattern; unused in v1)
```
Each person gets a personal group on first sign-in. Rules: `firestore.rules` (pattern §6), tests in `tests/rules.test.ts` ✅ (`npm run test:rules`).

## Hosting and sharing a module (two-way door)
One Firebase project. Only the hub is deployed (target `hub`, site `work-ouch-2978a`). Every standalone app is built in CI on every push, so it's always ready to share.

**To share a module on its own** (e.g. HIIT):
1. Firebase console → Hosting → Add another site (e.g. `work-ouch-hiit`).
2. `.firebaserc`: add `"hiit": ["work-ouch-hiit"]` under the hosting targets.
3. `firebase.json`: add a hosting entry with `"target": "hiit"`, `"public": "apps/hiit/dist"`, the same rewrites and `sw.js` header as the hub.
4. Deploy step: `--only hosting:hub,hosting:hiit,firestore`.
5. Google Cloud → Google Auth Platform → Clients → Web client: add `https://work-ouch-hiit.web.app` as an origin and `https://work-ouch-hiit.web.app/__/auth/handler` as a redirect URI.

**To stop sharing:** remove the target from `firebase.json`, `.firebaserc` and the deploy step, then disable or delete the site in the Firebase console. No app code changes either way. People who used it keep their data (it's in their own account) and still see it in Work Ouch if they use the hub.

## Next
- ✅ Firebase project `work-ouch-2978a`, OAuth redirects, deploy-on-push via GitHub Actions; signed in on iPhone (2026-12-19).
- 🔜 Commit an e2e smoke test (two users against emulators). A manual run passed on 2026-12-17.
- 🔜 Content Security Policy for the hub via `firebase.json` headers (must allow Firebase Auth and Firestore hosts).
- ✅ Breathing: moved in, synced, reports completions to the hub.
- ✅ HIIT: block workouts and timer; to rebuild the library: `npx vite-node packages/hiit/scripts/build-library.ts -- <source.json>` (the build fails if a brand name is left in).
- ✅ Breathing: six exercises (domain/exercises.ts: catalog, guided scripts, dailyBreathing budget), Tests tab, Downshift offer after HIIT/UAP (shell DownshiftOffer via ModuleHome afterLog; the hub passes onCooldown).
- ✅ UAP: the 2017 program as data (`packages/uap/src/data/phases/*.ts`, one file per phase, typed in from the PDFs with the `x()`/`d()` builders in `domain/build.ts`); exercise library `data/library.json` from `docs/uap-brd.md` §7 via `python3 packages/uap/scripts/build-library.py docs/uap-brd.md`. Synced state: `groups/{gid}/uap/program` (where Paul is) and `groups/{gid}/uapLogs/{id}` (sets lifted). The workout in progress stays on the device (localStorage), like HIIT.

