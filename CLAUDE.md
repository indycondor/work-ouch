# Work Ouch

Personal training app for Paul: a parent app (**Work Ouch**) that plans the week and tracks completed workouts across four modules, each also usable on its own:

| Module | Name | Status |
|---|---|---|
| Breathing (IMST) | **Breathing** | Carried over from `indycondor/trainer` (`apps/breathing`) |
| High-intensity intervals | **HIIT** | Not started; large exercise library |
| Ultimate Frisbee | **UAP** | Not started |
| Strength training | **Strength** | Not started |

Requirements are not settled yet: a requirements interview comes next and produces `work-ouch-brd.md` plus a BRD per module. Don't build new modules before that. `docs/breathing-brd.md` is the original Breathing BRD and is still valid for that module until the interview revisits it.

## Settled so far
- **Platform:** phone and iPad PWA, installable and offline-capable.
- **Sharing:** Paul may share single modules or the whole app, so each module must also build as a standalone app.
- **Backend later:** start local-only, but every record follows the sync conventions in `packages/core` (UUID ids, `ownerId`, timestamps, soft deletes) so Firebase can be added without rewriting apps.
- **Challenges** (people posting their times) are a possible future feature. Not in scope now; just don't design them out.
- **Apple Health:** deferred. All completions go through one completion service per app.
- **Honest framing:** IMST builds respiratory strength; cardio drives VO2max. Never claim to measure VO2max.

## Architecture pattern
Follows the Free-Tier Family PWA pattern (copy of `docs/pattern-free-tier-pwa.md`; source: indycondor/groceries).
- Variant: L (local-only) for now, designed to move to S (shared via Firebase).
- Layering: src/domain (pure, unit-tested) → src/data/repo.ts (only storage access) → src/ui. Side effects that may go native go through src/services.
- No paid services. [S] Firebase Spark only (no Cloud Functions); server code, if any, is a free Cloudflare Worker.
- [S] Firestore rules: membership-based; subcollections use match /{sub}/{document=**}; rules tests required.
- [S] iPhone auth: signInWithRedirect + same-origin authDomain on *.web.app; OAuth redirect URI added in Google Cloud Console.
- Deviations from the pattern must be written here with a reason.

## Deviations from the pattern
1. **Monorepo (npm workspaces).** Reason: one parent app plus four standalone module apps that share code. Layout: `packages/core` (shared pure types), `apps/<module>` (each app). The pattern's layering applies inside each app.
2. **Hosting on Firebase from day one, even in Variant L.** Reason: Variant S's iPhone sign-in needs a same-origin `*.web.app` domain, so starting there avoids a URL change. Each app is its own Firebase Hosting site in one project. Still to verify: sign-in works on every site.
3. **Public challenge results (future) need non-membership rules:** any signed-in user reads, only the author writes their own result. Reason: challenges are open beyond one group. With no Cloud Functions, results can't be verified server-side; leaderboards work on trust.
4. **Temporary: `apps/breathing` predates the pattern** (it uses `src/lib/db.ts` and `src/features` rather than `src/data/repo.ts` and `src/ui`, and its records lack the sync fields). Reason: carried over as-is so it keeps working. Bring it in line during the restructure step.

## Working agreement
- Commit and push directly to `main` (Paul's go-ahead, 2026-12-17). Use a short-lived branch only for big or risky changes (e.g. the Breathing restructure, experiments), and merge it into `main` once Paul has tried it.
