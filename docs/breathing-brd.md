# Business Requirements Document: Personal Breathing & Training Planner

**Status:** Confirmed via interview (2026-07-04)
**Date:** 2026-07-04

## 1. Executive Summary
A personal, phone-friendly app that delivers a full weekly training plan — daily IMST breathing sessions plus planned cardio and strength workouts built around a home basement gym — with measurable breathing progression (PImax tracking) as the core differentiator. Any planned workout day can be substituted with "went to Orange Theory." Single user, local data, honest framing: IMST builds respiratory strength; cardio drives VO2max.

## 2. Background & Problem Statement
The user already trains consistently (Orange Theory ~2x/week max, runs, strength training) but heard that breathing work is a strong complement to HIIT/cardio and wants a **measurable, accountable** way to add it — numbers and streaks, not vibes. Existing tools either overstate what breathing alone does for VO2max or ignore respiratory training entirely, and none combine a breathing protocol with a full weekly plan for a home gym.

## 3. Confirmed Intent (from interview)
- **Outcome:** A phone-friendly app with a full weekly plan — daily IMST + planned cardio/strength workouts using basement gym equipment — with an "I went to Orange Theory" substitution for any workout day.
- **User:** Just Paul, for the foreseeable future. No accounts, no onboarding, no adoption metrics.
- **Why now:** Commentary that breathing work complements HIIT/cardio; wants measurable accountability.
- **Success:** Plan adherence visible at a glance (streaks) and PImax trend climbing over weeks.
- **Constraint:** No IMST device owned yet — app should help pick one, and protocol math must adapt to the device's resistance scale (numbered dials vs. actual pressure units).
- **Out of scope:** Orange Theory data integration, wearable/HR sync, guided cardio timers, accounts/cloud sync, direct VO2max measurement claims.

## 4. Goals
- Deliver a structured, adherence-friendly IMST program (high-resistance/low-repetition protocol: 30 breaths/day, 6 days/week, ~75% PImax, biweekly retest).
- Track respiratory strength progress (PImax) over time.
- Generate a full weekly workout plan (cardio + strength) matched to available home equipment.
- Allow any planned workout day to be checked off as "went to Orange Theory" instead.
- Show adherence + progression in one dashboard.

### Success Metrics (personal, not adoption)
- IMST completed ≥5 of 6 target days per week.
- PImax trend visibly improving after 4–6 weeks.
- Weekly plan days completed (own workout or OTF substitution) at a glance.

## 5. Available Equipment (plan generator inputs)
- Treadmill (Zone 2 runs, intervals)
- Dumbbells
- Adjustable bench (also usable for back extensions and sit-ups)
- Lifting cage with barbell, free weights, and pulley system
- Open floor space for HIIT movements (skater hops, burpees, etc.)

## 6. Scope

### In Scope (v1)
- **IMST Module (core)**
  - Guided daily session: 30 breaths, resistance set from user's current PImax.
  - Session pacing cues (visual/audio) per breath.
  - Biweekly PImax retest flow that updates the resistance target automatically.
  - Device-agnostic resistance handling: support both pressure-unit devices (cmH2O) and arbitrary-dial devices via a calibration mapping (dial level ↔ estimated % of max).
  - Device selection helper: short guide comparing common IMST devices (e.g., POWERbreathe, THE BREATHER, AirPhysio-class) to inform the purchase.
  - PImax history chart; streak/adherence tracking against the 6-day/week target.
- **Weekly Plan Module**
  - Full weekly plan: which days are cardio (treadmill Zone 2 / HIIT circuits), which are strength (template workouts: exercises, sets, reps using available equipment), which are rest.
  - Strength at template level — planned exercises/sets/reps, simple completion check-off. No per-lift progressive-overload engine in v1.
  - HIIT circuit templates using floor space + equipment (e.g., skater hops, burpees, dumbbell complexes).
  - **Orange Theory substitution:** any planned workout day can be marked "went to OTF" and counts as complete.
  - Day completion check-off; missed days visible.
- **Dashboard**
  - Single view: IMST streak + PImax trend + weekly plan completion.
- **Reminders**
  - Daily IMST reminder; biweekly retest reminder.

### Out of Scope (v1)
- Orange Theory data/API integration (OTF app already tracks those workouts).
- Wearable/HR strap integration.
- Guided cardio interval timers duplicating OTF-style coaching.
- Accounts, cloud sync, multi-user, social features.
- Automatic VO2max estimation or measurement claims.
- Per-lift strength progression tracking / adaptive coaching engine.
- Expiratory muscle training (EMST) module.
- **Apple Health integration (deferred, not dropped):** writing completed sessions to Apple Health requires a native iOS wrapper (HealthKit is unavailable to web apps). v1 stays a PWA, but must be architected so a Capacitor wrap + HealthKit plugin can be added later — see NFR below.

## 7. Functional Requirements (Summary)
| ID | Requirement |
|----|-------------|
| FR-1 | User can record PImax via guided biweekly retest flow (device-agnostic: pressure units or calibrated dial level). |
| FR-2 | App calculates and displays recommended resistance (~75% of latest PImax, expressed in the user's device's scale). |
| FR-3 | User can run a guided 30-breath IMST session with pacing cues. |
| FR-4 | App logs each completed IMST session (date, resistance used, breaths completed). |
| FR-5 | App presents a full weekly plan: IMST daily + cardio/strength/rest days with template workouts built from available equipment. |
| FR-6 | User can mark any planned workout day as "went to Orange Theory" and it counts as complete. |
| FR-7 | User can check off completed workout days; missed days are visible. |
| FR-8 | Dashboard shows PImax trend chart, IMST streak, and weekly plan completion together. |
| FR-9 | App sends daily IMST reminder and biweekly retest reminder. |
| FR-10 | App provides a device selection guide for purchasing an IMST device. |

## 8. Non-Functional Requirements
- **Platform:** Phone-first PWA (React stack, installable from home screen) — used in the basement gym and during breathing sessions.
- **Data storage:** Local persistence (single user); no accounts or cloud sync.
- **Offline support:** All core flows (IMST session, plan check-off) work offline.
- **Privacy:** All data stays on-device.
- **Future-proofing for Apple Health:** session/workout completion events must flow through a single completion-service abstraction (not scattered direct writes to storage), so a later Capacitor + HealthKit integration only adds a plugin call in one place. Avoid web-only APIs in core session logic that would block a Capacitor wrap.

## 9. Assumptions & Constraints
- User will purchase an IMST device; app guides the choice but does not control hardware.
- PImax retest is self-administered following in-app guidance, not clinically validated equipment.
- App does not claim to measure VO2max directly; framing is "respiratory training that complements your cardio."
- Orange Theory attendance is self-reported with one tap; no external data.

## 10. Resolved Questions (interview, 2026-07-04)
1. ~~Platform choice~~ → Phone-first PWA.
2. ~~Standalone or alongside Reference Data Management~~ → Standalone personal project (location TBD at build time).
3. ~~HR/wearable integration~~ → Out of scope.
4. ~~Notification mechanism~~ → PWA notifications for reminders.
5. ~~Accounts/cloud sync~~ → Local-only, single user.
