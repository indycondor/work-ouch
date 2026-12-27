# Work Ouch

Personal training app for Paul: a parent app (**Work Ouch**) that plans the week and tracks completed workouts across four modules, each also usable on its own:

| Module | Name | Status |
|---|---|---|
| Breathing (IMST) | **Breathing** | The original `indycondor/trainer` app (dashboard, guided session, PImax, devices, weekly plan), moved into `packages/breathing` and synced; plus EMST, warm-up, Downshift, box breathing and a breath-hold test (BRD §8: 5-7 min a day; Downshift only after HIIT/UAP, never OTF) |
| High-intensity intervals | **HIIT** | Library of block workouts (Tread + Floor, Tread, Strength) from Paul's file, no brand names, run with a block timer; logs as HIIT (BRD §6) |
| Ultimate Frisbee | **UAP** | The Ultimate Athlete Project (2017 edition): 13 phases run in order with weekly day picks, Restart/Pause/Override, guided walkthrough with weights and rest timer (`docs/uap-brd.md`; six open questions built with defaults, §9) |
| Strength training | **Strength** | Pick Upper/Lower/Core/Full body, length (Short/Long/Extra long for Full only), level (Bodyweight/Medium/Heavy) and Home/Gym; the app builds the workout from the approved library (`docs/strength-exercises.md`, built into `src/data/library.json` by `npm run library -w @work-ouch/strength`) and walks through it block by block with sets, rest timer, GIFs (online), Swap and synced current maxes (`docs/strength-brd.md`) |
| Physical therapy | **PT** | Bees knees and Knees over toes sets with guided walkthrough and drawings |
| Challenges | **Challenges** | Timed challenges with a running total clock and splits (PFT first) |

Requirements are being settled by interview in `work-ouch-brd.md` (read it before design decisions). Don't build new modules until their section is settled. `docs/breathing-brd.md` is the original Breathing BRD and is still valid for that module until the interview revisits it.

## Settled so far
- **Platform:** phone and iPad PWA, installable and offline-capable.
- **Sharing:** Paul may share single modules or the whole app, so each module must also build as a standalone app.
- **Sync in v1:** same data on phone and iPad, so Firebase (Variant S) is in v1. Every record follows the sync conventions in `packages/core` (UUID ids, `ownerId`, timestamps, soft deletes).
- **Hub v1 is a tracker** (calendar of completed workouts), not a cross-module planner. Only UAP has a program, chosen by days per week.
- **HIIT has a guided timer; Strength logs sets and suggests progression.** Both reverse old `trainer` out-of-scope items.
- **PT pictures come in two sets with the same file names**: `packages/pt/src/pictures/real/` (the Knee Ability Zero photos, which Paul chose on 2026-12-19 to keep in this public repo) and `packages/pt/src/pictures/cartoon/` (our own drawings, made from scratch by `packages/pt/drawings/make.mjs`; `npm run drawings -w @work-ouch/pt` re-renders them). The one-line switch in `packages/pt/src/pictures/style.ts` picks which set is built into the app; only that set ships. Don't add other third-party photos or text without Paul asking; for exercise text, store names, doses and our own short cues. Never trace, filter or "cartoonize" someone else's photos.
- **Exercise content comes from Paul** for UAP, HIIT, Strength and PT. Don't invent exercises or programs. Exception: Strength's library is Claude's recommendation, approved by Paul exercise by exercise (2026-12-20); any change goes through `docs/strength-exercises.md` and Paul's review.
- **Orange Theory:** one tap marks a day as an OTF workout; counts as complete.
- **Challenges** (people posting their times) are a possible future feature. Not in scope now; just don't design them out.
- **Apple Health:** writing to Health is deferred. Reading Apple Watch workouts in works through an iPhone Shortcut plus the free Actions app (Paul, 2026-12-27; hub page `/health`). All completions go through one completion service per app.
- **Honest framing:** IMST builds respiratory strength; cardio drives VO2max. Never claim to measure VO2max.

## Architecture pattern
Follows the Free-Tier Family PWA pattern (copy of `docs/pattern-free-tier-pwa.md`; source: indycondor/groceries).
- Variant: S (shared via Firebase) from v1, because data must sync between phone and iPad. Each person is a group of one for now.
- Layering: src/domain (pure, unit-tested) → src/data/repo.ts (only storage access) → src/ui. Side effects that may go native go through src/services.
- No paid services. [S] Firebase Spark only (no Cloud Functions); server code, if any, is a free Cloudflare Worker.
- [S] Firestore rules: membership-based; subcollections use match /{sub}/{document=**}; rules tests required.
- [S] iPhone auth: signInWithRedirect + same-origin authDomain on *.web.app; OAuth redirect URI added in Google Cloud Console.
- Deviations from the pattern must be written here with a reason.

## Deviations from the pattern
1. **Monorepo (npm workspaces).** Reason: one parent app plus standalone module apps that share code. Shared layers are packages: `packages/core` (pure domain), `packages/cloud` (the only storage access, i.e. the pattern's `data/repo.ts` + completion service), `packages/shell` (shared UI). Each module is a package (`packages/<module>`) mounted by the hub and wrapped by its standalone app (`apps/<module>`). Keep modules self-contained (no imports from `apps/`) so either way of running them keeps working.
2. **Several Firebase Hosting sites in one project** (hub now; a module's own site only when Paul shares it). Reason: modules are shareable on their own. Steps to share or un-share: `docs/implementation-design.md` → Hosting. Still to verify: same-origin sign-in on a second site.
3. **Public challenge results (future) need non-membership rules:** any signed-in user reads, only the author writes their own result. Reason: challenges are open beyond one group. With no Cloud Functions, results can't be verified server-side; leaderboards work on trust.
4. **`packages/breathing` keeps the original app's layout and look** (`src/features`, a Zustand store, its own dark styles scoped under `.br-app`, nested routes under `/breathing/*`). Reason: Paul likes the original as it is (2026-12-19). Its storage now goes through `@work-ouch/cloud` (`watchBreathing`/`saveBreathing`), and every completion goes through its `services/completionService.ts`, which also logs to the hub with `complete()`.

5. **The Apple Health inbox accepts writes without sign-in** (`healthInbox/{key}/uploads`). Reason: an iPhone Shortcut can't do Google sign-in, and Cloud Functions aren't free. The random key made in the app is the credential: it can only add small text documents, never read, and Paul can stop it in the app. Never commit a key or a full sync address (this repo is public).

## Working agreement
- Commit and push directly to `main` (Paul's go-ahead, 2026-12-17). Since 2026-12-19 every push to `main` deploys the hub automatically, so only push to `main` what builds and passes tests. Use a short-lived branch only for big or risky changes (e.g. the Breathing restructure, experiments), and merge it into `main` once Paul has tried it.
