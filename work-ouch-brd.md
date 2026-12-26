# Work Ouch: Requirements (BRD)

**Status:** draft, interview in progress (started 2026-12-17). Sections marked **TBD** are still open.

## 1. Overview
Work Ouch is Paul's personal training app: a parent app (the **hub**) plus six modules that each also work as standalone apps.

| Module | What it is | Status |
|---|---|---|
| **Breathing** | IMST breathing protocol (see `docs/breathing-brd.md`) | Exists; carried over from `trainer` |
| **HIIT** | High-intensity interval workouts with a large exercise library | TBD |
| **UAP** | Ultimate Frisbee training program | Partly settled (§5) |
| **Strength** | Strength training | TBD |
| **PT** | Physical therapy: pick exercises from a set, guided walkthrough | Bees knees and Knees over toes built (§8a) |
| **Challenges** | Timed challenges with splits, starting with the PFT | Built (§8b) |

## 2. Platform and data
- Phone and iPad PWA, installable and offline-capable.
- **Same data on phone and iPad.** Plans and history sync between devices, so v1 uses the pattern's **Variant S**: Firebase (Spark) with Google sign-in and Firestore's offline cache.
- Each person's data is private to them (a group of one). No data is shared between people in v1.

## 3. Hub
- **v1 is a tracker, not a planner.** It records completed workouts from every module. There is no cross-module weekly planner for now; only UAP comes with a program (§5).
- **Home view: a calendar.** A month view marking each completed workout, by module.
- **Orange Theory:** same as today. Any day can be marked "went to Orange Theory" with one tap and it counts as a completed workout. No OTF data integration.

- **One workout layout (Paul, 2026-12-21):** Strength, UAP and HIIT share Strength's format, built once in the shell (`packages/shell/src/Workout.tsx`), while each keeps what's specific to it:
  - **Preview:** a slim back bar with the workout's name, "Today's workout" with what it adds up to, a card per block, then **Begin**.
  - **Running:** a colored bar with the workout and **End**; "Block 1 of 4" with the total clock; a segment per block; one line on how to do the block; the block's card; **Complete block** (Complete workout on the last); small links for ‹ Back a block, the module's own (Strength: Swap exercise; HIIT: Pause), and End; a rest bar fixed at the bottom where there's rest.
  - **Finish:** "Workout done" or "Ending early", a summary card (Workout, Time, Blocks done), then Save, ‹ Back to the workout, and Discard (confirmed). Save stays off when nothing was done.
  - Links and buttons use the module's own color.

## 4. Sharing and challenges
- **v1:** sharing means someone installs their own copy (the whole app or one module) with their own private data.
- **Later:** share specific challenges that people can post their times to. Not in v1, but the data model must not rule it out.

## 5. UAP (Ultimate Frisbee)
- **Settled (2026-12-20); full requirements in `docs/uap-brd.md`.** The Ultimate Athlete Project, 2017 edition ("UAP - New" in Drive) only: 13 phases in order (Preparation 3 weeks, Off-season 1-6, Pre-season 1-3, In-season 1-3, 4 weeks each), one Start, auto-advance; Paul picks 2-7 days at the start of each week; Restart (week, phase, program), Pause week, and Override (any phase, then any workout).
- **Trains:** speed and conditioning; agility and footwork; jumping, strength and injury prevention.
- **Where:** home gym (treadmill, dumbbells, adjustable bench, cage with barbell and pulley, open floor space).

## 6. HIIT
- **Guided timer in v1:** work/rest countdown, next-exercise preview, sound and vibration cues. (This reverses the old `trainer` decision that left guided timers out of scope.)
- **Workouts are blocks** (Paul, 2026-12-20): a library of block workouts from Paul's own file (a mixed collection he found), treated as plain blocks and raw workouts: **no brand or class names**, **full blocks only (no sick-day, recovery or express versions)**. Three kinds: Tread + Floor, Tread, Strength. Each workout is a list of blocks (Tread, Row, Tread/Row, Floor), each with its length when the source gives one and its instructions.
- **Timer:** in the shared layout (§3): total clock the whole time (Pause stops it), one card per block with a big countdown that ends the block by itself (3-2-1 beeps, a tone and a buzz when the block changes), count-up with Complete block for blocks without a length, up-next preview, back a block. End opens the finish screen early (2026-12-21; it used to be Quit, which threw the workout away). Finish shows each block's time; Save logs **a HIIT workout** ("HIIT · Tread + Floor · 40 min"), then the optional Downshift is offered.
- **Library in the repo:** `packages/hiit/src/data/workouts.json` (Paul: "This way we can also save all of it to the repo"), built from his file by `packages/hiit/scripts/build-library.ts`; his original file stays out of the repo. Home shows today's workout of each kind (matched by month and day) and the full library by kind.
- **Library filter (2026-12-20):** only complete workouts show by default (every block timed, 35+ min, not partial, real instructions, Tread + Floor has both parts); "Show incomplete workouts" brings back the rest, labelled, while Paul fills in the gaps. Today's cards use the same list.
- **Guided tread blocks (2026-12-20):** a tread block whose text reads cleanly is split into parts, shown top to bottom with the current one highlighted: part clock on top, block time at the bottom. Colors (Paul): walk recovery blue, base green, push orange, all out red; base→push and push→all out blend their two colors; tread at your own pace / for distance is purple. Timed parts must add up exactly to the block's length; distance parts ("0.2 mi push / 0.1 mi base") are tapped when reached and repeat until the block ends, with timed closing parts ("+ 1m all out") starting when that much block time is left. Anything that doesn't read exactly stays one block countdown with its text, so the timer never guesses. Paul's rules for parts that don't add up (2026-12-20): drop the final walk recovery, or the last base, when that makes the parts fit exactly; a lone pattern with no count repeats in whole rounds when that, less its last walk recovery or base, fills the block; back-to-back all outs get an even walk recovery between them when that fills the block. Block-by-block answers live in `packages/hiit/src/data/fixes.ts`; Sep 11 stays unguided by his choice. A tread block with no length whose parts are all timed takes their total as its length when that's under 30 minutes (Paul, 2026-12-20).
- **Blocks as A1, A2… (Paul, 2026-12-26):** blocks are lettered by position ("Block A · Floor", "Block B · Tread"). A floor block whose text reads cleanly shows one move per row, coded by its letter (A1 Goblet squat · 8), with a count carried forward through a list; row buy-ins, finishers and format lines ("mid-band circuit") show as a small note underneath. A run-on that joins two lists with "&" is two groups in the same block under one clock, with a divider and the codes carrying on (A1–A3, then A4–A6), like the gym screen's "complete 2 rounds" then "repeat until time is up"; two single moves joined by "&" stay one group. Anything that doesn't read cleanly (choices, round-by-round add-ons, drop sets) keeps its original text. Built in `packages/hiit/src/domain/moves.ts`.
- **Order (Paul, 2026-12-21):** Tread + Floor workouts run floor first, then tread. Row-only blocks go with the floor, Tread/Row blocks with the tread; each group keeps its own order.
- Logging a HIIT workout without the timer stays available.

## 7. Strength
- **Log and progression:** record weight and reps for each set, see history per lift, and the app suggests next session's weights. (This reverses the old `trainer` decision that had no per-lift progression.)
- **Progression rules:** TBD.
- **Exercise library and routines:** Paul provides them.

## 8a. PT (physical therapy)
- Added 2026-12-19 at Paul's request: a home for physical therapy routines, starting with the **Bees Knees** workouts.
- **Flow:** pick a set → tick the exercises for today (last pick is remembered per set, same on phone and iPad) → guided walkthrough, one exercise at a time → log the session.
- **Walkthrough:** timed doses get a countdown with a beep (per side when the dose is per side); rep doses get a "Set N done" tap. Previous / Skip / End (End can be undone). Screen stays on where supported. No rest timer: the source gives no rest times.
- **Logged as** one PT completion titled e.g. "Bees knees: Daily · 6 exercises", with the session length.
- **Sets (content from Paul, doses copied as given, none invented):**
  - *Bees knees: Daily* (8, all picked by default), *Strength* (25 in 5 groups, pick 4–6), *Advanced* (7, review first, nothing picked by default). Source: `Bees knees — combined knee exercise set for review` (Paul's saved reels, 2026-12-15). Its "Parked" items are left out.
  - *Knees over toes* (9, all picked, in program order): Knee Ability Zero by Ben Patrick (ATG), from Paul's copy, read 2026-12-19. 3×/week, every other day: tibialis raise 25, FHL calf raise 25, tibialis raise again 25, KOT calf raise 25, Patrick step 25 each side (weaker side first), ATG split squat 5×5 each side (up to 30 sec rest between sides), elephant walk 30 each side, L-sit 60 sec (3 levels), couch stretch 60 sec each side. How-to cues are short paraphrases.
- **Pictures:** each Knees over toes exercise has pictures of its positions (28 in all, one for each picture in the book), with captions, a swipeable row and a full-screen view, built into the app. Two sets with the same names, switched by one line in code (`packages/pt/src/pictures/style.ts`): the book's photos (Paul's choice, 2026-12-19, currently on; about 10 MB) or our own cartoon drawings (lightweight, about 2 MB). Only the chosen set ships.
- **Rest:** where the source gives a rest (ATG split squat), an "up to N sec" countdown runs between sides and beeps; it doesn't block.
- Not a medical prescription; the app says so.

## 8b. Challenges
- Added 2026-12-19 at Paul's request as its own module.
- A challenge is a fixed list of stations done in order for one total time. First one: the **PFT** (Performance Fitness Test), from the Orangetheory event card Paul photographed: 0.65 mile tread at 2% incline; 50 burpee broad jumps over a floor mat; 100 alternating forward lunges; 1000 m row; 30 hand-release push-ups; 100 dumbbell neutral-grip thrusters.
- **Start challenge** starts a total clock that runs the whole time. Tap when each station is done: the split shows large for a few seconds while the next station comes up. Undo for a mis-tap; Quit (confirmed). The clock is wall-clock based and the attempt is kept on the device, so a sleeping phone or a reload doesn't lose it.
- At the end: total, splits, comparison with your best; Save (logs it to the calendar and keeps the splits) or Discard.
- Each saved attempt records the person's **first name from their login**.
- **Medals:** gold, silver and bronze go to the three best attempts at each challenge: lowest time for a timed challenge, highest reps or distance for one that counts them. Ties share a place (1, 1, 3). Shown on a leaderboard per challenge, on the finish screen (where this attempt places) and in the history. Entering reps or distance after a count challenge gets built with the first such challenge.
- Still possible without timing: log a challenge so it counts on the calendar.
- Related, from §4: sharing specific challenges that people post their times to is a later goal.

## 8. Breathing
- The original app, unchanged in what it does and how it looks (Paul, 2026-12-19: "The original is great"): dashboard (streak, weekly IMST, PImax trend), guided 30-breath session, PImax retests, device guide and setup, and the weekly plan (strength, cardio, HIIT, rest; Complete or Went to OTF; daily breathing with auto-start). The weekly plan comes along inside Breathing as it was.
- Now part of Work Ouch: runs in the hub at /breathing and as its own app, signed in, synced between phone and iPad.
- Calendar: a breathing session logs as Breathing; a planned day logs as its kind (Strength, HIIT, Cardio) or Orange Theory. Removing an entry from the calendar removes it from Breathing too.
- Old history from the original app is not brought over (Paul doesn't need it).
- **Six exercises** (Paul, 2026-12-19/20: "Keep all six, those are fine"; reviewed as a clickable prototype first). Doses as approved:
  - IMST: 30 breaths at ~75% of PImax, 6 days/week (unchanged).
  - EMST (breathe-out strength): 25 breaths (5 × 5) at ~75% of PEmax, 5 days/week; 25-second rests between sets. Needs a trainer that resists breathing out; the device guide marks "Inhale + exhale" vs "Inhale only".
  - Warm-up set: 15 breaths at ~40% of PImax, before HIIT. Doesn't count toward the IMST streak.
  - Downshift (cyclic sighing): 5 minutes. **Offered only right after a HIIT or UAP workout is completed** (on the HIIT/UAP page and Breathing's Home), planned or not. **Never for Orange Theory.**
  - Box breathing: 4-4-4-4 for 4 minutes.
  - Breath-hold test: weekly, seconds to the first urge to breathe; a comfort marker, never a fitness or VO2max score. Safety note shown (no water, driving or standing).
- **Daily budget 5-7 minutes** (Paul: "5-7 minutes is better"). Planned breathing per day: workout days IMST + EMST (~7 min); HIIT days warm-up + IMST (~4.5 min, Downshift offered after); rest days box + breath-hold test (~6 min). Downshift is optional and not counted.
- Tests tab: PImax, PEmax (retest every 2 weeks; sets EMST resistance) and breath-hold, each with a trend.

## 9. Out of scope (v1)
- Cross-module weekly planner in the hub.
- Sharing data between people; public challenges.
- Orange Theory data integration.
- Apple Health (deferred; completions go through one completion service per app).
- Claiming to measure VO2max.
- Claude-invented exercise content: all UAP, HIIT, Strength and PT exercises come from Paul.

## 10. Open questions
- UAP: the six open questions in `docs/uap-brd.md` §9 (built with a default).
- HIIT: how sessions are put together (Paul to provide), plus exercise library.
- Strength: progression rules, plus exercise library and routines (Paul to provide).
- PT: doses for the Bees knees items the source left blank.
- Challenges: more challenges beyond the PFT (Paul to provide).
- Whether hub calendar entries open into details, and any other hub views.
