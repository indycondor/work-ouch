# Work Ouch

A parent training app that plans your week and tracks workouts across six modules: **Breathing**, **HIIT**, **UAP** (Ultimate Frisbee), **Strength**, **PT** (physical therapy) and **Challenges**. Each module also works as a standalone app.

See [`CLAUDE.md`](./CLAUDE.md) for settled decisions and [`docs/pattern-free-tier-pwa.md`](./docs/pattern-free-tier-pwa.md) for the architecture pattern.

## Layout

```
packages/core/     shared pure types and rules (sync-ready records, workout completions)
packages/cloud/    Firebase sign-in + sync: the only storage access
packages/shell/    shared React pieces (sign-in gate, styles, module colors)
packages/hiit|uap|strength|pt|challenges/  each module, written once
apps/hub/          Work Ouch hub: Today view, calendar, every module inside
apps/hiit|uap|strength|pt|challenges/      each module as its own app (for sharing later)
packages/breathing/ Breathing (IMST) module (the original app); apps/breathing/ is its standalone shell
docs/              pattern, requirements, implementation design
firestore.rules    security rules (tests in tests/)
```

## Getting started

```bash
npm install
npm run dev:breathing   # Breathing app dev server
npm run emulators       # local Firebase (auth + Firestore), needs Java
npm run dev:hub:emu     # hub against the emulators (sign in from the console: __devSignIn('paul','Paul'))
npm test                # unit tests
npm run test:rules      # security rules tests (starts the Firestore emulator)
npm run build           # build every app
npm run deploy          # build + deploy (needs `firebase login`)
```

## Deploy

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): unit tests, rules tests, build, then deploy of the hub and Firestore rules to https://work-ouch-2978a.web.app. It needs the repo secret `FIREBASE_SERVICE_ACCOUNT` (a service account JSON key); without it the deploy step is skipped.
