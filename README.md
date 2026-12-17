# Work Ouch

A parent training app that plans your week and tracks workouts across four modules: **Breathing**, **HIIT**, **UAP** (Ultimate Frisbee) and **Strength**. Each module also works as a standalone app.

See [`CLAUDE.md`](./CLAUDE.md) for settled decisions and [`docs/pattern-free-tier-pwa.md`](./docs/pattern-free-tier-pwa.md) for the architecture pattern.

## Layout

```
packages/core/     shared, storage-agnostic types (sync-ready records, workout completions)
apps/hub/          Work Ouch hub (Firebase sign-in + sync)
apps/breathing/    Breathing (IMST) app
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
