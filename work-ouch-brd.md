# Work Ouch: Requirements (BRD)

**Status:** draft, interview in progress (started 2026-12-17). Sections marked **TBD** are still open.

## 1. Overview
Work Ouch is Paul's personal training app: a parent app (the **hub**) plus five modules that each also work as standalone apps.

| Module | What it is | Status |
|---|---|---|
| **Breathing** | IMST breathing protocol (see `docs/breathing-brd.md`) | Exists; carried over from `trainer` |
| **HIIT** | High-intensity interval workouts with a large exercise library | TBD |
| **UAP** | Ultimate Frisbee training program | Partly settled (§5) |
| **Strength** | Strength training | TBD |
| **PT** | Physical therapy routines, starting with the Bees Knees workouts | TBD (§8a) |

## 2. Platform and data
- Phone and iPad PWA, installable and offline-capable.
- **Same data on phone and iPad.** Plans and history sync between devices, so v1 uses the pattern's **Variant S**: Firebase (Spark) with Google sign-in and Firestore's offline cache.
- Each person's data is private to them (a group of one). No data is shared between people in v1.

## 3. Hub
- **v1 is a tracker, not a planner.** It records completed workouts from every module. There is no cross-module weekly planner for now; only UAP comes with a program (§5).
- **Home view: a calendar.** A month view marking each completed workout, by module.
- **Orange Theory:** same as today. Any day can be marked "went to Orange Theory" with one tap and it counts as a completed workout. No OTF data integration.

## 4. Sharing and challenges
- **v1:** sharing means someone installs their own copy (the whole app or one module) with their own private data.
- **Later:** share specific challenges that people can post their times to. Not in v1, but the data model must not rule it out.

## 5. UAP (Ultimate Frisbee)
- **Trains:** speed and conditioning; agility and footwork; jumping, strength and injury prevention. Paul will provide the specific content.
- **Program shape:** presets where Paul chooses how many days a week he can train. Preset length/structure: **TBD** (Paul will provide).
- **Where:** home gym (treadmill, dumbbells, adjustable bench, cage with barbell and pulley, open floor space).

## 6. HIIT
- **Guided timer in v1:** work/rest countdown, next-exercise preview, sound and vibration cues. (This reverses the old `trainer` decision that left guided timers out of scope.)
- **How sessions come together:** TBD (Paul will provide).
- **Exercise library:** Paul provides it.

## 7. Strength
- **Log and progression:** record weight and reps for each set, see history per lift, and the app suggests next session's weights. (This reverses the old `trainer` decision that had no per-lift progression.)
- **Progression rules:** TBD.
- **Exercise library and routines:** Paul provides them.

## 8a. PT (physical therapy)
- Added 2026-12-19 at Paul's request: a home for physical therapy routines, starting with the **Bees Knees** workouts.
- For now: log a PT session so it counts on the calendar.
- **Workout content (exercises, sets/reps or holds, how often):** Paul provides it.

## 8. Breathing
Carried over as-is. Whether anything changes inside Work Ouch: TBD.

## 9. Out of scope (v1)
- Cross-module weekly planner in the hub.
- Sharing data between people; public challenges.
- Orange Theory data integration.
- Apple Health (deferred; completions go through one completion service per app).
- Claiming to measure VO2max.
- Claude-invented exercise content: all UAP, HIIT, Strength and PT exercises come from Paul.

## 10. Open questions
- UAP program content and preset structure (Paul to provide).
- HIIT: how sessions are put together (Paul to provide), plus exercise library.
- Strength: progression rules, plus exercise library and routines (Paul to provide).
- PT: the Bees Knees workouts and any other routines (Paul to provide).
- Whether hub calendar entries open into details, and any other hub views.
