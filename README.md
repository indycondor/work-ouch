# Work Ouch

A parent training app that plans your week and tracks workouts across four modules: **Breathing**, **HIIT**, **UAP** (Ultimate Frisbee) and **Strength**. Each module also works as a standalone app.

See [`CLAUDE.md`](./CLAUDE.md) for settled decisions and [`docs/pattern-free-tier-pwa.md`](./docs/pattern-free-tier-pwa.md) for the architecture pattern.

## Layout

```
packages/core/     shared, storage-agnostic types (sync-ready records, workout completions)
apps/breathing/    Breathing (IMST) app
docs/              pattern + requirements
```

## Getting started

```bash
npm install
npm run dev:breathing   # Breathing app dev server
npm run build           # build every app
```
