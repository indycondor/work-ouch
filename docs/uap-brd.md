# UAP module: Requirements (BRD)

**Status:** settled by Paul on 2026-12-20 ("The doc is settled. Start building") and built. The open questions in §9 were never answered; the app takes the simplest choice for each, listed there as **Default**, until Paul decides otherwise.

## 1. Purpose
UAP is the Ultimate Frisbee training module of Work Ouch. It runs **The Ultimate Athlete Project** (Ulty Results) program as Paul has it: shows what to do today, walks him through each workout, records weights, and logs each finished workout to the hub calendar. Like every module, it also works as its own app.

## 2. Source content
- **Edition:** only the Drive folder "UAP - New" (the 2017 edition). Nothing else is used (Paul's decision, 2026-12-20).
- **All exercises, doses and schedules come from those PDFs.** Nothing is invented. Typos in the source are corrected in display only (e.g. "Ovehead Pallov" shows as "Overhead Pallof").
- The PDFs are copyrighted program material bought by Paul. The app stores exercise names, doses and **our own short cues**, not the PDF text or pictures (same rule as PT).

## 3. Program structure
The program is a sequence of **13 phases**, done in order:

| # | Phase | Weeks | Workouts in the phase |
|---|---|---|---|
| 0 | Preparation | 3 | Strength 1, Strength 2, Core 1, Core 2, Linear conditioning, Lateral conditioning, SAQ 1 (linear and vertical), SAQ 2 (lateral) |
| 1 | Off-season 1 | 4 | Lower, Upper, Full body, Core (circuits 1 and 2), Conditioning 1-2, SAQ 1-2 |
| 2 | Off-season 2 | 4 | Lower 1, Lower 2, Upper 1, Upper 2, Core 1, Core 2, Conditioning, SAQ (weeks 1-2 and 3-4 differ) |
| 3 | Off-season 3 | 4 | Lower 1, Lower 2, Upper 1, Upper 2, Core 1, Core 2, Conditioning (multidirectional, linear recovery), SAQ |
| 4 | Off-season 4 | 4 | Lower 1, Lower 2, Upper 1, Upper 2, Core 1, Core 2, Conditioning 1-2, SAQ 1-2 |
| 5 | Off-season 5 | 4 | Lower 1, Lower 2, Upper 1, Upper 2, Core 1, Core 2, Conditioning, SAQ |
| 6 | Off-season 6 | 4 | Lower 1, Lower 2, Upper 1, Upper 2, Core 1, Core 2, Conditioning, SAQ |
| 7 | Pre-season 1 | 4 | Lower, Upper, Full body, Core 1, Core 2, Conditioning, SAQ |
| 8 | Pre-season 2 | 4 | Power circuit, Strength circuit, Core 1, Core 2, Conditioning (with SAQ blocks), SAQ |
| 9 | Pre-season 3 | 4 | Lower, Upper, Core 1, Core 2, Tabata conditioning, SAQ |
| 10 | In-season 1 | 4 | Lower, Upper, Core A, Core B, Conditioning 1-2, SAQ 1-2 |
| 11 | In-season 2 | 4 | Lower, Upper, Core 1, Core 2, Conditioning, SAQ |
| 12 | In-season 3 | 4 | Lower, Upper, Core 1, Core 2, Conditioning, SAQ |

The app has only these 13 phases. There is no Taper or Post-season phase in "UAP - New", so there isn't one in the app.

### Workout content model
- A **strength or core workout** is a list of exercises grouped as the PDFs label them: A1/A2/A3 are done as a superset or circuit, then B, C, D.
- Each exercise has a **tempo** (E-Is-C-IC: eccentric, isometric, concentric, isometric at the top, in seconds; "x" means as fast as possible) and, **for each week**, sets, reps (a range, a fixed number, AMRAP, a time or a distance, sometimes per side) and rest in seconds. A few rows vary by week in structure (e.g. 5,3,5,3,5 ramps; exercises that alternate by week).
- **SAQ and conditioning** workouts are drill tables per week and day: drill, reps or distance, sets, rest between reps and between sets, intensity ("80% sprint speed"), plus notes ("do these as a circuit"). Tabata blocks are work/rest intervals.
- Every exercise links to one entry in the **exercise library** (§7).

## 4. Choosing a schedule
- **One Start for the whole program** (Paul, 2026-12-20). Paul taps Start once and the app guides him through all 13 phases in order, each for the weeks it lists (Preparation 3 weeks, every other phase 4). When a phase's last week ends, the next phase begins on its own. Today and the phase screen show "Off-season 3 · Week 2 of 4".
- **At the start of each week**, Paul picks **how many days** he'll train that week (2 to 7). The app lays out that week's days from the current phase and that number. A different number can be picked every week.
- **Phases with their own schedule page** (Preparation, Off-season 1, 3, 4, In-season 1): the app uses that page's preset for the chosen number of days. Each day lists its workouts (e.g. "Day 2: Core Circuit 2 + Strength Day 1"). Preparation's 4- and 5-day presets alternate between two versions week by week. Trims the page gives ("skip the Cs", "1/3 of SAQ 2", "Conditioning, if time") show on the day.
- **Phases without one** (Off-season 2, 5, 6, Pre-season 1-3, In-season 2-3): the app uses (Paul OK'd, 2026-12-20) the preset of the phase whose workouts line up best, swapping in this phase's workouts slot by slot:
  - Off-season 2, 5, 6 (Lower 1-2, Upper 1-2, Core 1-2, Conditioning, SAQ) use **Off-season 4**. Where Off-season 4 has a "1" and a "2" (SAQ, Conditioning), both become the phase's single one.
  - Pre-season 1 and 2 (Lower or Power, Upper or Strength, Full body, Core 1-2, Conditioning, SAQ) use **Off-season 1**.
  - Pre-season 3 and In-season 2, 3 (Lower, Upper, Core 1-2, Conditioning, SAQ) use **In-season 1**.
- These borrowed weeks still follow the program's own rules from the "Scheduling Suggestions" page: two days between legs and SAQ, SAQ before lifting, lifting before conditioning, conditioning may follow a leg day.
- 6 and 7 days use the phase's "good schedule" (7 includes its active rest day).
- Paul can move a workout to another day or skip it. The plan doesn't block him.
- **Restart** (Paul, 2026-12-20): Paul can restart the current week, the current phase, or the whole program from Preparation week 1. It asks once to confirm and can be undone. Past completions stay on the calendar.
- **Pause week** (Paul, 2026-12-20): Paul can pause the current week (illness, travel). The program holds its place, nothing is laid out while paused, and Resume picks up the same week where he left it, with that week's days laid out again from the resume date. Undoable.
- **Override** (Paul, 2026-12-20): Paul can pick **any phase, then any workout** in it, and do it now. It's logged like any other workout. By default the program stays where it was; a "Continue the program from here" option moves the program to that phase and week instead.

## 5. Doing a workout
- **Today** shows the day's workouts. Paul can also open any workout from the phase.
- **Guided walkthrough**, one exercise (or superset) at a time: name, this week's sets × reps, tempo, a cue line, the GIF (or our drawing) and the video link.
- **Weights:** a weight and reps entry per set, prefilled from the last time he did that exercise, with history per exercise. (The PDFs have blank weight/reps columns for this.) No automatic progression: the program sets reps by week. Tapping a box shows it empty with the current value as a hint, as in Strength (Paul, 2026-12-27).
- **Rest timer** from the PDF's rest value, with a beep and vibration. It never blocks.
- SAQ and conditioning show drill by drill with a countdown wherever the PDF gives a time, and a "rep done" tap otherwise.
- **Layout like Strength (Paul, 2026-12-21):** the preview shows each block as a card (A1, A2, A3 together are block A) with its exercises and doses, then **Begin**. The walkthrough is one screen per block: "Block A · 1 of 3", the total clock, a block progress bar, and how to go through it ("3 rounds: A1 then A2, rest 30 s after each"). Tabs move between the block's exercises with their set counts (swipe works too). Each exercise shows Sets / Reps / Rest, tempo, the weight and reps for the current set, and "Set 2 of 3" with **Complete set**, which starts the rest and moves to the next exercise (A1 → A2 → A1); with all sets done it becomes **Undo set**. **Complete block** (solid once every set is done, never blocking) starts the PDF's rest before the next block; the last one reads **Complete workout**.
- **Current max** (Paul, 2026-12-21), like Strength's: lifts that use dumbbells, kettlebells, a barbell, plates or a cable machine show "Your max" with Set max / Edit. Max = the heaviest weight at the normal reps, in pounds (for cables, the weight on the stack). Saved right away and synced; an empty box clears it. **Tracked the same way as Strength (Paul, 2026-12-29):** "Weight (lb)" with "Max 40 · Edit" over UAP's Weight and Reps boxes for the current set, kept side by side (Paul's pick); the weight starts from the max, or from the weight of the set before, and Complete set records it. Reps still come from last time, and within a workout a set with none takes the reps of the set before; a heavier set raises the max with a celebration, as in Strength (2026-12-29); a lift with a max no longer takes its weight from last time. **My maxes** on the UAP home lists every lift that can have one, by group, with when it changed and an "Only ones with a max" filter.
- ‹ Back a block / End (End can be undone). Screen stays on where supported.
- **Shared layout (Paul, 2026-12-21):** the preview, walkthrough and finish screens use the layout Strength, UAP and HIIT share (main BRD §3). End opens the finish screen ("Workout done" or "Ending early", with Workout, Time and Blocks done, then what was lifted); Save stays off until a set is done. Show GIF opens the animation full screen and, once closed, keeps it below the button, the same as Strength (Paul, 2026-12-29: not in a new window); the few entries that point to a web page rather than an image keep a "See it on the web" link, since a page can't show inside the app.
- Finishing logs **one completion per workout** through the module's completion service, titled e.g. "UAP · Off-season 3 · Lower 1 · Week 2", and it shows on the hub calendar.

## 6. GIFs, pictures and videos
Paul asked for a GIF of every exercise (2026-12-20), and a YouTube link where possible.
- **GIF:** every library entry has a GIF field, shown looping on the walkthrough. §7 has a GIF for **134 of 185** exercises: **48 "same"** (the same exercise) and **86 "close"** (a near variant, e.g. standing instead of kneeling, or a plain lunge for a 45° lunge; the column says what the GIF actually shows). **51 have none**, mostly SAQ drills (shuttles, starts, agility patterns) and UAP-specific moves.
- **Sources:** most GIFs come from the open [exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) (1,324 animated exercises, © Gym visual, gymvisual.com, shared there with permission). The rest are pages on workoutlabs.com, planfit.ai (looping video), fitnessprogramer.com and fitbod.me. "GIF" links open the animation itself; "Page" links open the exercise page that has it.
- **Licensing:** linking for Paul's review is fine. Before GIFs are **built into the app**, we need a license for them (Gym visual sells one) or the app only links out. The app also needs a connection to load linked GIFs; to work offline it must ship them, which again needs the license.
- **Drawing:** where there's no GIF, the app shows **our own drawing**, made from scratch the same way as PT's cartoons (`packages/pt/drawings/make.mjs`). No tracing or copying of anyone's images.
- **Video link:** a field for one YouTube link, opened in YouTube. The program's demo videos are on the YouTube channel [The Ultimate Athlete Project](https://www.youtube.com/user/UltimateAP), which can't be listed from here, so §7 has a confirmed link for 2 exercises and a ready YouTube search link for the rest.

## 7. Exercise library (from the 2017 edition)
185 exercises. "Used in" lists the phases (Prep, Off 1-6, Pre 1-3, In 1-3). SAQ and conditioning drill names are listed as they appear in the drill tables, and the list will be checked against every table when the content is entered. "GIF" says how well it matches: **same** or **close**, then what the GIF shows.

### Lower

| Exercise | Used in | GIF | Video |
|---|---|---|---|
| 1 & 1/4 RFESS | Off 2, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0410-qx4fgX7.gif) close: dumbbell single leg split squat | [Search YouTube](https://www.youtube.com/results?search_query=1+%26+1%2F4+RFESS+exercise) |
| 45 Degree Walking Bodyweight Lunge | Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1460-IZVHb27.gif) close: walking lunge | [Search YouTube](https://www.youtube.com/results?search_query=45+Degree+Walking+Bodyweight+Lunge+exercise) |
| 45 Degree Walking DB Lunge | Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0336-RRWFUcw.gif) close: dumbbell lunge | [Search YouTube](https://www.youtube.com/results?search_query=45+Degree+Walking+DB+Lunge+exercise) |
| Accentuated Barbell RDL | Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0085-wQ2c4XD.gif) close: barbell romanian deadlift | [Search YouTube](https://www.youtube.com/results?search_query=Accentuated+Barbell+RDL+exercise) |
| Accentuated DB RDL | Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1459-rR0LJzx.gif) close: dumbbell romanian deadlift | [Search YouTube](https://www.youtube.com/results?search_query=Accentuated+DB+RDL+exercise) |
| Backward DB Lunge | Off 4, Off 5, Pre 1, Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0381-SSsBDwB.gif) same: dumbbell rear lunge | [Search YouTube](https://www.youtube.com/results?search_query=Backward+DB+Lunge+exercise) |
| Backward Lunge to SLDL | In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1757-gKozT8X.gif) close: dumbbell single leg deadlift | [Search YouTube](https://www.youtube.com/results?search_query=Backward+Lunge+to+SLDL+exercise) |
| Barbell Paused RFESS | Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0099-gGNQmVt.gif) close: barbell single leg split squat | [Search YouTube](https://www.youtube.com/results?search_query=Barbell+Paused+RFESS+exercise) |
| Barbell RDL (also "Barbell Romanian Deadlift") | Off 1, Off 4, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0085-wQ2c4XD.gif) same: barbell romanian deadlift | [Search YouTube](https://www.youtube.com/results?search_query=Barbell+RDL+exercise) |
| Barbell Single Leg SLDL | Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1756-gEyURal.gif) same: barbell single leg deadlift | [Search YouTube](https://www.youtube.com/results?search_query=Barbell+Single+Leg+SLDL+exercise) |
| Bodyweight Squat | Pre 2 | [Page](https://workoutlabs.com/exercise-guide/bodyweight-squats/) same: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Bodyweight+Squat+exercise) |
| Bosu Plantar Flexion Paused Hip Ups | Off 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Bosu+Plantar+Flexion+Paused+Hip+Ups+exercise) |
| Cable Pull Through | Prep, Pre 1, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0196-OM46QHm.gif) same: cable pull through (with rope) | [Search YouTube](https://www.youtube.com/results?search_query=Cable+Pull+Through+exercise) |
| Cook Hip Lift | Prep | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3645-rmEukuS.gif) close: single leg bridge with outstretched leg | [Search YouTube](https://www.youtube.com/results?search_query=Cook+Hip+Lift+exercise) |
| DB King Squat | Off 5 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=DB+King+Squat+exercise) |
| DB Single Leg Deadlift (SLDL) (also "DB Single Leg SLDL") | Prep, Off 2, Off 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1757-gKozT8X.gif) same: dumbbell single leg deadlift | [Watch](https://www.youtube.com/watch?v=rp6ooo6z5Us) · UAP channel: "Single Leg SLDL Form" |
| DB Split Squat | Prep | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0410-qx4fgX7.gif) same: dumbbell single leg split squat | [Search YouTube](https://www.youtube.com/results?search_query=DB+Split+Squat+exercise) |
| Deadlift | Off 3, Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0032-ila4NZS.gif) same: barbell deadlift | [Search YouTube](https://www.youtube.com/results?search_query=Deadlift+exercise) |
| Front DB Squat with Ankle Extension | Off 1, Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0413-HsvHqgf.gif) close: dumbbell squat | [Search YouTube](https://www.youtube.com/results?search_query=Front+DB+Squat+with+Ankle+Extension+exercise) |
| Front foot Elevated Paused Split Squat | Off 1, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/2368-9E25EOx.gif) close: split squats | [Search YouTube](https://www.youtube.com/results?search_query=Front+foot+Elevated+Paused+Split+Squat+exercise) |
| Front Squat | In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0042-zG0zs85.gif) same: barbell front squat | [Search YouTube](https://www.youtube.com/results?search_query=Front+Squat+exercise) |
| Goblet Squat | In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1760-yn8yg1r.gif) same: dumbbell goblet squat | [Search YouTube](https://www.youtube.com/results?search_query=Goblet+Squat+exercise) |
| Heel Elevated Back Squat | Off 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1461-DhMl549.gif) close: barbell full squat (back pov) | [Search YouTube](https://www.youtube.com/results?search_query=Heel+Elevated+Back+Squat+exercise) |
| Heel Elevated Hip Lift | Off 4, Off 6, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1409-qKBpF7I.gif) close: barbell glute bridge | [Search YouTube](https://www.youtube.com/results?search_query=Heel+Elevated+Hip+Lift+exercise) |
| Lateral DB Lunge | Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1410-py1HSzx.gif) close: barbell lateral lunge | [Search YouTube](https://www.youtube.com/results?search_query=Lateral+DB+Lunge+exercise) |
| Lateral Heel Touches | Off 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0006-qaZVsGk.gif) close: alternate heel touchers | [Search YouTube](https://www.youtube.com/results?search_query=Lateral+Heel+Touches+exercise) |
| Paused Heel Elevated Back Squat | Off 6, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1461-DhMl549.gif) close: barbell full squat (back pov) | [Search YouTube](https://www.youtube.com/results?search_query=Paused+Heel+Elevated+Back+Squat+exercise) |
| Romanian Rhythm Squat | Off 5, In 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Romanian+Rhythm+Squat+exercise) |
| Russian Step-ups | Off 2, Off 5, Pre 1, Pre 2, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0431-aXtJhlg.gif) close: dumbbell step-up | [Search YouTube](https://www.youtube.com/results?search_query=Russian+Step-ups+exercise) |
| Sandbag Squat | Prep | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0413-HsvHqgf.gif) close: dumbbell squat | [Search YouTube](https://www.youtube.com/results?search_query=Sandbag+Squat+exercise) |
| Single Leg Hip Raise | Off 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3645-rmEukuS.gif) same: single leg bridge with outstretched leg | [Search YouTube](https://www.youtube.com/results?search_query=Single+Leg+Hip+Raise+exercise) |
| Single Leg Stability Ball Table Tops | Pre 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Single+Leg+Stability+Ball+Table+Tops+exercise) |
| Squat | Off 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1461-DhMl549.gif) same: barbell full squat (back pov) | [Search YouTube](https://www.youtube.com/results?search_query=Squat+exercise) |
| Stability Ball Hip Ext. with Lying Leg Curl (also "Stability Ball Hip Extensions/Lying Curl") | Off 3, Off 5, In 1 | [Page](https://workoutlabs.com/exercise-guide/swiss-ball-leg-curl-hip-raise/) same: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Stability+Ball+Hip+Ext.+with+Lying+Leg+Curl+exercise) |
| Stability Ball Hip Raise to Bridge | Prep | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Stability+Ball+Hip+Raise+to+Bridge+exercise) |
| Standing Calf Raises | Off 1, Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1373-bJYHBIN.gif) same: bodyweight standing calf raise | [Search YouTube](https://www.youtube.com/results?search_query=Standing+Calf+Raises+exercise) |
| Standing Hip Flexion | Off 1, Off 6, In 2 | [Page](https://planfit.ai/en/exercise/hip-flexion) same: planfit (looping video) | [Search YouTube](https://www.youtube.com/results?search_query=Standing+Hip+Flexion+exercise) |
| Supine Band Hip Flexion | Off 2, Off 3, Pre 3 | [Page](https://planfit.ai/en/exercise/cable-hip-flexion) close: planfit (looping video, standing cable) | [Search YouTube](https://www.youtube.com/results?search_query=Supine+Band+Hip+Flexion+exercise) |
| Walking Lunges | Off 3, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1460-IZVHb27.gif) same: walking lunge | [Search YouTube](https://www.youtube.com/results?search_query=Walking+Lunges+exercise) |
| Walking Side Lunges | Off 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1410-py1HSzx.gif) close: barbell lateral lunge | [Search YouTube](https://www.youtube.com/results?search_query=Walking+Side+Lunges+exercise) |
| Wall Overhead ISO Squat | Pre 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Wall+Overhead+ISO+Squat+exercise) |
| Weighted Hip Thrusts | Off 2, Pre 3, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1409-qKBpF7I.gif) close: barbell glute bridge | [Search YouTube](https://www.youtube.com/results?search_query=Weighted+Hip+Thrusts+exercise) |

### Upper

| Exercise | Used in | GIF | Video |
|---|---|---|---|
| 1 & 1/4 Inverse Row | Off 6, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0499-bZGHsAZ.gif) close: inverted row | [Search YouTube](https://www.youtube.com/results?search_query=1+%26+1%2F4+Inverse+Row+exercise) |
| 1 & 1/4 Semi-supinated grip Chin-up | Off 1, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0651-0V2YQjW.gif) close: pull up (neutral grip) | [Search YouTube](https://www.youtube.com/results?search_query=1+%26+1%2F4+Semi-supinated+grip+Chin-up+exercise) |
| 1 & 1/4 Supine Grip Inverse Rows | Off 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/2300-VPPtusI.gif) close: inverted row bent knees | [Search YouTube](https://www.youtube.com/results?search_query=1+%26+1%2F4+Supine+Grip+Inverse+Rows+exercise) |
| 1 & 1/4 Supine grip Seated Row | Off 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0861-fUBheHs.gif) close: cable seated row | [Search YouTube](https://www.youtube.com/results?search_query=1+%26+1%2F4+Supine+grip+Seated+Row+exercise) |
| 1-Arm Semi-sup' Grip Incline DB Bench | Off 4, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1619-LL1UiTX.gif) close: dumbbell incline one arm hammer press | [Search YouTube](https://www.youtube.com/results?search_query=1-Arm+Semi-sup%27+Grip+Incline+DB+Bench+exercise) |
| 1/2 Cubans | Prep | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0299-QfAKy1G.gif) close: dumbbell cuban press | [Search YouTube](https://www.youtube.com/results?search_query=1%2F2+Cubans+exercise) |
| 1/2 Typewriter Chin-up | Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0720-isAAZWA.gif) close: side-to-side chin | [Search YouTube](https://www.youtube.com/results?search_query=1%2F2+Typewriter+Chin-up+exercise) |
| Alternating Iso Hold DB Bench | Prep | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0289-SpYC0Kp.gif) close: dumbbell bench press | [Search YouTube](https://www.youtube.com/results?search_query=Alternating+Iso+Hold+DB+Bench+exercise) |
| Band Internal Rotations | Off 1, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0216-YPoVrBi.gif) close: cable seated shoulder internal rotation | [Search YouTube](https://www.youtube.com/results?search_query=Band+Internal+Rotations+exercise) |
| Barbell Bench Press | Prep, Off 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0025-EIeI8Vf.gif) same: barbell bench press | [Search YouTube](https://www.youtube.com/results?search_query=Barbell+Bench+Press+exercise) |
| Bench Dip | Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0129-RrLske5.gif) same: bench dip (knees bent) | [Search YouTube](https://www.youtube.com/results?search_query=Bench+Dip+exercise) |
| Bow and Arrow | Prep, Off 4, Pre 1, In 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Bow+and+Arrow+exercise) |
| Cuban to Press | Off 3, Off 4 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0299-QfAKy1G.gif) same: dumbbell cuban press | [Search YouTube](https://www.youtube.com/results?search_query=Cuban+to+Press+exercise) |
| Curl to Press | In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3547-OeL23VY.gif) close: dumbbell seated biceps curl to shoulder press | [Search YouTube](https://www.youtube.com/results?search_query=Curl+to+Press+exercise) |
| DB California Press (also "Cali Press") | Off 2, Off 4, In 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=DB+California+Press+exercise) |
| DB Row | Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0293-BJ0Hz5L.gif) same: dumbbell bent over row | [Search YouTube](https://www.youtube.com/results?search_query=DB+Row+exercise) |
| Feet Elevated Push-Ups | Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0279-i5cEhka.gif) same: decline push-up | [Search YouTube](https://www.youtube.com/results?search_query=Feet+Elevated+Push-Ups+exercise) |
| Flat Barbell Bench | Off 2, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0025-EIeI8Vf.gif) same: barbell bench press | [Search YouTube](https://www.youtube.com/results?search_query=Flat+Barbell+Bench+exercise) |
| Flat DB Bench with Iso Hold | Off 6, Pre 1, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0289-SpYC0Kp.gif) close: dumbbell bench press | [Search YouTube](https://www.youtube.com/results?search_query=Flat+DB+Bench+with+Iso+Hold+exercise) |
| Incline Barbell Bench Press | Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0047-3TZduzM.gif) same: barbell incline bench press | [Search YouTube](https://www.youtube.com/results?search_query=Incline+Barbell+Bench+Press+exercise) |
| Incline Y to T Raise | Off 1, Off 6, Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3541-PbzNu7c.gif) close: dumbbell incline y-raise | [Search YouTube](https://www.youtube.com/results?search_query=Incline+Y+to+T+Raise+exercise) |
| Low Incline Prone Paused DB Row | Off 1, Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0327-7vG5o25.gif) close: dumbbell incline row | [Search YouTube](https://www.youtube.com/results?search_query=Low+Incline+Prone+Paused+DB+Row+exercise) |
| Lying Medicine ball Toss | Off 2, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1750-Al3tP0D.gif) same: medicine ball supine chest throw | [Search YouTube](https://www.youtube.com/results?search_query=Lying+Medicine+ball+Toss+exercise) |
| Omni Seated Low Cable Row | Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0180-hvV79Si.gif) close: cable low seated row | [Search YouTube](https://www.youtube.com/results?search_query=Omni+Seated+Low+Cable+Row+exercise) |
| Paused DB Row | Off 2, Off 3, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0293-BJ0Hz5L.gif) close: dumbbell bent over row | [Search YouTube](https://www.youtube.com/results?search_query=Paused+DB+Row+exercise) |
| Paused High-Incline Semi-Sup'd DB Press | Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0321-PG1kcIb.gif) close: dumbbell incline hammer press | [Search YouTube](https://www.youtube.com/results?search_query=Paused+High-Incline+Semi-Sup%27d+DB+Press+exercise) |
| Paused Incline DB Bench Press | Off 1, Off 5, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0314-ns0SIbU.gif) close: dumbbell incline bench press | [Search YouTube](https://www.youtube.com/results?search_query=Paused+Incline+DB+Bench+Press+exercise) |
| Plate Drop | Off 2, Off 5, In 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Plate+Drop+exercise) |
| Prone Flat Elbow Out DB Row | Off 4 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1328-XUUD0Fs.gif) close: dumbbell lying rear delt row | [Search YouTube](https://www.youtube.com/results?search_query=Prone+Flat+Elbow+Out+DB+Row+exercise) |
| Prone Grip Inverse Row | Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0499-bZGHsAZ.gif) same: inverted row | [Search YouTube](https://www.youtube.com/results?search_query=Prone+Grip+Inverse+Row+exercise) |
| Prone Incline Row/Iso DB Row | Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0327-7vG5o25.gif) close: dumbbell incline row | [Search YouTube](https://www.youtube.com/results?search_query=Prone+Incline+Row%2FIso+DB+Row+exercise) |
| Prone Inertia Flat Elbow Out Row | Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1328-XUUD0Fs.gif) close: dumbbell lying rear delt row | [Search YouTube](https://www.youtube.com/results?search_query=Prone+Inertia+Flat+Elbow+Out+Row+exercise) |
| Pullover | Off 1, Off 3, Off 6, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0375-9XjtHvS.gif) same: dumbbell pullover | [Search YouTube](https://www.youtube.com/results?search_query=Pullover+exercise) |
| Push Press | Off 2, Off 4, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1700-FS63wTN.gif) close: dumbbell push press | [Search YouTube](https://www.youtube.com/results?search_query=Push+Press+exercise) |
| Rotational Push-up | Off 1, Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0664-KhHJ338.gif) same: push-up to side plank | [Search YouTube](https://www.youtube.com/results?search_query=Rotational+Push-up+exercise) |
| RRR Press | Off 2, Pre 3, In 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=RRR+Press+exercise) |
| Semi-supinated grip Chin-up (also "Semi Supinated Chin Up") | Prep, Off 3, Off 4 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0651-0V2YQjW.gif) same: pull up (neutral grip) | [Watch](https://www.youtube.com/watch?v=ZB3GmD4-1hE) · "Semisupinated Chinup" (uploader not checked) |
| Side Plank Row | In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3664-X6ytgYZ.gif) close: dumbbell side plank with rear fly | [Search YouTube](https://www.youtube.com/results?search_query=Side+Plank+Row+exercise) |
| Single Arm DB Bench Press | Off 3, Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0289-SpYC0Kp.gif) close: dumbbell bench press | [Search YouTube](https://www.youtube.com/results?search_query=Single+Arm+DB+Bench+Press+exercise) |
| Single Arm Standing Cable Row | Off 3, Off 6, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0234-4f8RXP8.gif) close: cable standing row (v-bar) | [Search YouTube](https://www.youtube.com/results?search_query=Single+Arm+Standing+Cable+Row+exercise) |
| Speed / Clap Push-ups | Off 1, Off 4, Off 5, Pre 2, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1273-wigSg76.gif) same: clap push up | [Search YouTube](https://www.youtube.com/results?search_query=Speed+%2F+Clap+Push-ups+exercise) |
| Split Squat to Cable Row | Prep, Off 4 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Split+Squat+to+Cable+Row+exercise) |
| Stability Ball Incline DB Fly | Off 2, Off 4, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1278-HYe1ZqR.gif) same: dumbbell incline fly on exercise ball | [Search YouTube](https://www.youtube.com/results?search_query=Stability+Ball+Incline+DB+Fly+exercise) |
| Supine Grip Chin-up | Off 2, Pre 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1326-T2mxWqc.gif) same: chin-up | [Search YouTube](https://www.youtube.com/results?search_query=Supine+Grip+Chin-up+exercise) |
| W Raise | Prep, Off 3 | [Page](https://planfit.ai/en/exercise/incline-dumbbell-prone-w-raise) same: planfit (looping video) | [Search YouTube](https://www.youtube.com/results?search_query=W+Raise+exercise) |
| Wide Grip Chin-up | In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1429-Qqi7bko.gif) close: wide grip pull-up | [Search YouTube](https://www.youtube.com/results?search_query=Wide+Grip+Chin-up+exercise) |

### Core

| Exercise | Used in | GIF | Video |
|---|---|---|---|
| 1 & 1/4 Wood Chop | Prep, Pre 1 | [Page](https://planfit.ai/en/exercise/cable-woodchopper) close: planfit (looping video) | [Search YouTube](https://www.youtube.com/results?search_query=1+%26+1%2F4+Wood+Chop+exercise) |
| Alt Leg Stability Ball Pull In | Off 4 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0650-UQr48Oi.gif) close: pull-in (on stability ball) | [Search YouTube](https://www.youtube.com/results?search_query=Alt+Leg+Stability+Ball+Pull+In+exercise) |
| Barbell to Body Weight Crunch | Off 5, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0832-s8nrDXF.gif) close: weighted crunch | [Search YouTube](https://www.youtube.com/results?search_query=Barbell+to+Body+Weight+Crunch+exercise) |
| Crunch and Reach | Off 6, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0267-kjJ3VoQ.gif) close: crunch (hands overhead) | [Search YouTube](https://www.youtube.com/results?search_query=Crunch+and+Reach+exercise) |
| Deadbug | Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0276-iny3m5y.gif) same: dead bug | [Search YouTube](https://www.youtube.com/results?search_query=Deadbug+exercise) |
| Deadbug Leg-only | Off 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0276-iny3m5y.gif) close: dead bug | [Search YouTube](https://www.youtube.com/results?search_query=Deadbug+Leg-only+exercise) |
| Diagonal Plate Raise | Off 2, Off 6, Pre 2, In 3 | [Page](https://planfit.ai/en/exercise/plate-front-raise) close: planfit (looping video, straight not diagonal) | [Search YouTube](https://www.youtube.com/results?search_query=Diagonal+Plate+Raise+exercise) |
| Flat Lateral Flexion | Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Flat+Lateral+Flexion+exercise) |
| Inchworm | Off 1, Off 6, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1471-ZgsNQ6d.gif) same: inchworm | [Search YouTube](https://www.youtube.com/results?search_query=Inchworm+exercise) |
| Kneeling Ovehead Pallov Press | Off 2, Pre 1, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1015-G7PXMlT.gif) close: band vertical pallof press | [Search YouTube](https://www.youtube.com/results?search_query=Kneeling+Ovehead+Pallov+Press+exercise) |
| Kneeling Reverse Half Chop | Off 2, Pre 2, In 2 | [Page](https://workoutlabs.com/exercise-guide/upward-cable-wood-chops/) close: workoutlabs (standing, not kneeling) | [Search YouTube](https://www.youtube.com/results?search_query=Kneeling+Reverse+Half+Chop+exercise) |
| Leg Lowering | Off 2, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0620-WhuFnR7.gif) close: lying leg raise flat bench | [Search YouTube](https://www.youtube.com/results?search_query=Leg+Lowering+exercise) |
| Low Cable Chop | Off 5 | [Page](https://workoutlabs.com/exercise-guide/upward-cable-wood-chops/) same: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Low+Cable+Chop+exercise) |
| Oblique Bridge | Prep, Off 5, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0705-RKjH6Lt.gif) close: side bridge v. 2 | [Search YouTube](https://www.youtube.com/results?search_query=Oblique+Bridge+exercise) |
| One Arm Carry | Off 4, Off 6, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/2133-qPEzJjA.gif) close: farmers walk | [Search YouTube](https://www.youtube.com/results?search_query=One+Arm+Carry+exercise) |
| One Arm One Leg Row | Off 2, Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=One+Arm+One+Leg+Row+exercise) |
| Overhead Medicine Ball Carry | Off 4 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3548-mWBtgmb.gif) close: dumbbell single arm overhead carry | [Search YouTube](https://www.youtube.com/results?search_query=Overhead+Medicine+Ball+Carry+exercise) |
| Pallof Press and Hold | Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0979-9pa4H5m.gif) same: band horizontal pallof press | [Search YouTube](https://www.youtube.com/results?search_query=Pallof+Press+and+Hold+exercise) |
| Paused Rotation Plank | Off 2, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0464-CosupLu.gif) close: front plank with twist | [Search YouTube](https://www.youtube.com/results?search_query=Paused+Rotation+Plank+exercise) |
| Plank | Prep, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/2135-VBAWRPG.gif) close: weighted front plank | [Search YouTube](https://www.youtube.com/results?search_query=Plank+exercise) |
| Plank Row | Prep | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3239-h1ezqSu.gif) close: kneeling plank tap shoulder (male) | [Search YouTube](https://www.youtube.com/results?search_query=Plank+Row+exercise) |
| Plank Step-up | Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Plank+Step-up+exercise) |
| Plank Walk | Off 3, Pre 1, In 3 | [Page](https://workoutlabs.com/exercise-guide/plank-to-push-up-pushups-walking-plank/) close: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Plank+Walk+exercise) |
| Pre-stretch Crunch | Off 3, Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0271-MCUhf1F.gif) close: crunch (on stability ball) | [Search YouTube](https://www.youtube.com/results?search_query=Pre-stretch+Crunch+exercise) |
| Prone Quadruped Bent Leg Lift | Off 4 | [Page](https://workoutlabs.com/exercise-guide/bird-dogs/) close: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Prone+Quadruped+Bent+Leg+Lift+exercise) |
| Prone Same-Side Quadrupled Stability | Off 5, Pre 3 | [Page](https://workoutlabs.com/exercise-guide/bird-dogs/) close: workoutlabs (opposite arm/leg) | [Search YouTube](https://www.youtube.com/results?search_query=Prone+Same-Side+Quadrupled+Stability+exercise) |
| Reverse Crunch | Off 1, Off 6, Pre 3, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0872-nCU1Ekp.gif) same: reverse crunch | [Search YouTube](https://www.youtube.com/results?search_query=Reverse+Crunch+exercise) |
| Rowboat | Prep, Off 5, In 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Rowboat+exercise) |
| Side Medicine Ball Toss | Pre 3 | [Page](https://workoutlabs.com/exercise-guide/side-lateral-medicine-ball-throw-slam/) close: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Side+Medicine+Ball+Toss+exercise) |
| Side plank | Off 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3544-5VXmnV5.gif) close: bodyweight incline side plank | [Search YouTube](https://www.youtube.com/results?search_query=Side+plank+exercise) |
| Side Plank with Hip Abduction | Off 3, Pre 3, In 2, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1774-WL4EmxJ.gif) same: side bridge hip abduction | [Search YouTube](https://www.youtube.com/results?search_query=Side+Plank+with+Hip+Abduction+exercise) |
| Side Plank with Leg Raise | Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/1774-WL4EmxJ.gif) close: side bridge hip abduction | [Search YouTube](https://www.youtube.com/results?search_query=Side+Plank+with+Leg+Raise+exercise) |
| Single Leg Bosu Hip Extension | Off 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3645-rmEukuS.gif) close: single leg bridge with outstretched leg | [Search YouTube](https://www.youtube.com/results?search_query=Single+Leg+Bosu+Hip+Extension+exercise) |
| Stability Ball DB Paused Russian Twist | Off 1, Off 4, Pre 1, In 1 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0211-d9Xaxq6.gif) close: cable russian twists (on stability ball) | [Search YouTube](https://www.youtube.com/results?search_query=Stability+Ball+DB+Paused+Russian+Twist+exercise) |
| Stability Ball Pike | Off 1, Pre 1, In 1, In 3 | [Page](https://planfit.ai/en/exercise/stability-ball-pike) same: planfit (looping video) | [Search YouTube](https://www.youtube.com/results?search_query=Stability+Ball+Pike+exercise) |
| Stability ball pull-in | Prep | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0650-UQr48Oi.gif) same: pull-in (on stability ball) | [Search YouTube](https://www.youtube.com/results?search_query=Stability+ball+pull-in+exercise) |
| Stir the pot | Off 1, Off 4, Pre 1, In 1 | [Page](https://fitbod.me/exercises/stir-the-pot) same: fitbod (video) | [Search YouTube](https://www.youtube.com/results?search_query=Stir+the+pot+exercise) |
| Up and Down Bosu Plank | Off 3 | [Page](https://workoutlabs.com/exercise-guide/bosu-ball-plank-to-push-up-walking-plank-up-downs/) same: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Up+and+Down+Bosu+Plank+exercise) |
| V-ups | Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0969-ztAa1RK.gif) close: band alternating v-up | [Search YouTube](https://www.youtube.com/results?search_query=V-ups+exercise) |

### Plyometric and power

| Exercise | Used in | GIF | Video |
|---|---|---|---|
| 1 Leg Medicine Ball Toss | Off 6 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=1+Leg+Medicine+Ball+Toss+exercise) |
| 3 step approach jump | Off 6, Pre 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=3+step+approach+jump+exercise) |
| Backward Medicine Ball Toss | Off 6 | [Page](https://fitnessprogramer.com/exercise/backward-medicine-ball-throw/) same: fitnessprogramer GIF | [Search YouTube](https://www.youtube.com/results?search_query=Backward+Medicine+Ball+Toss+exercise) |
| Box jumps | Off 2, Off 4, Off 6 | [Page](https://workoutlabs.com/exercise-guide/bench-hops-box-jumps/) same: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=box+jumps+exercise) |
| DB High Pull to Press | Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=DB+High+Pull+to+Press+exercise) |
| Forward Frog Jumps (also "Frog Jumps") | Off 3, Off 4, Pre 2 | [Page](https://workoutlabs.com/exercise-guide/frog-jumps/) close: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Forward+Frog+Jumps+exercise) |
| High Pull from Hang | Off 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0548-8ARQ9Hw.gif) close: kettlebell sumo high pull | [Search YouTube](https://www.youtube.com/results?search_query=High+Pull+from+Hang+exercise) |
| High Pull from the Floor | Off 4, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0548-8ARQ9Hw.gif) close: kettlebell sumo high pull | [Search YouTube](https://www.youtube.com/results?search_query=High+Pull+from+the+Floor+exercise) |
| Lateral Bound and Stick | Off 3 | [Page](https://workoutlabs.com/exercise-guide/skaters/) close: workoutlabs (skaters, no hold) | [Search YouTube](https://www.youtube.com/results?search_query=Lateral+Bound+and+Stick+exercise) |
| Low Squat Jumps | Off 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0514-LIlE5Tn.gif) close: jump squat | [Search YouTube](https://www.youtube.com/results?search_query=Low+Squat+Jumps+exercise) |
| Low Squat to Scissor Jumps | Off 2, Off 5 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3219-Eh2v5Iu.gif) close: scissor jumps (male) | [Search YouTube](https://www.youtube.com/results?search_query=Low+Squat+to+Scissor+Jumps+exercise) |
| Penta Jump | In 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Penta+Jump+exercise) |
| Power Skips for Distance | Off 3, Pre 2 | [Page](https://workoutlabs.com/exercise-guide/power-skips/) same: workoutlabs | [Search YouTube](https://www.youtube.com/results?search_query=Power+Skips+for+Distance+exercise) |
| Power Snatch from Floor | Off 6 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0776-dG5Smob.gif) close: snatch pull | [Search YouTube](https://www.youtube.com/results?search_query=Power+Snatch+from+Floor+exercise) |
| Reactive Squat | Off 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Reactive+Squat+exercise) |
| Rotational Scoop Toss | Off 4 | [Page](https://fitnessprogramer.com/exercise/medicine-ball-rotational-throw/) close: fitnessprogramer GIF | [Search YouTube](https://www.youtube.com/results?search_query=Rotational+Scoop+Toss+exercise) |
| Scissor Jumps | Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3219-Eh2v5Iu.gif) same: scissor jumps (male) | [Search YouTube](https://www.youtube.com/results?search_query=Scissor+Jumps+exercise) |
| Single Arm DB High Pull | Pre 2 | [Page](https://planfit.ai/en/exercise/one-arm-dumbbell-snatch) close: planfit (snatch, goes overhead) | [Search YouTube](https://www.youtube.com/results?search_query=Single+Arm+DB+High+Pull+exercise) |
| Single Leg Bench Hops | Off 5 | [Page](https://fitnessprogramer.com/exercise/single-leg-box-jump/) close: fitnessprogramer GIF | [Search YouTube](https://www.youtube.com/results?search_query=Single+Leg+Bench+Hops+exercise) |
| Snatch Grip Jumps | Off 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Snatch+Grip+Jumps+exercise) |
| Snatch Progression | Off 4 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0776-dG5Smob.gif) close: snatch pull | [Search YouTube](https://www.youtube.com/results?search_query=Snatch+Progression+exercise) |
| Split Squat Jump for Height | Off 5, In 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3582-PM1PZjg.gif) close: lunge with jump | [Search YouTube](https://www.youtube.com/results?search_query=Split+Squat+Jump+for+Height+exercise) |
| Squat Jumps | Off 2, Off 4, Pre 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/0514-LIlE5Tn.gif) same: jump squat | [Search YouTube](https://www.youtube.com/results?search_query=Squat+Jumps+exercise) |
| Squat to Press | Off 5, Pre 2, In 3 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3305-f7Y9eDZ.gif) close: barbell thruster | [Search YouTube](https://www.youtube.com/results?search_query=Squat+to+Press+exercise) |
| Triple Jump | Off 6 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Triple+Jump+exercise) |
| Tuck Jump | Off 3, In 1 | [GIF](https://workoutlabs.com/train/wp-content/uploads/2023/05/Tuck_Jumps-1_anim-c.gif) same: workoutlabs GIF | [Search YouTube](https://www.youtube.com/results?search_query=Tuck+Jump+exercise) |

### SAQ and conditioning

| Exercise | Used in | GIF | Video |
|---|---|---|---|
| 5-10-5 lateral drill (also "5-10-5 Drill") | Off 2, Off 4, Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=5-10-5+lateral+drill+exercise) |
| Agility waltz | Off 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=agility+waltz+exercise) |
| Backward run | Off 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Backward+run+exercise) |
| Backward skip | Off 3 | [Page](https://fitnessprogramer.com/exercise/high-knee-skips/) close: fitnessprogramer GIF (forward skip) | [Search YouTube](https://www.youtube.com/results?search_query=Backward+skip+exercise) |
| Countermovement Lateral Hops | Off 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Countermovement+Lateral+Hops+exercise) |
| Figure eight sprints | Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=figure+eight+sprints+exercise) |
| Galloping | Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=galloping+exercise) |
| Heiden hops | Pre 2 | [GIF](https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/videos/3361-zfNHMN9.gif) close: skater hops | [Search YouTube](https://www.youtube.com/results?search_query=heiden+hops+exercise) |
| Jab step agility | Off 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=jab+step+agility+exercise) |
| Jab step agility to cut | Off 5 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=jab+step+agility+to+cut+exercise) |
| Kill Drill | Pre 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Kill+Drill+exercise) |
| Lateral bound and return | Off 4, Pre 2 | [Page](https://workoutlabs.com/exercise-guide/skaters/) close: workoutlabs (skaters) | [Search YouTube](https://www.youtube.com/results?search_query=lateral+bound+and+return+exercise) |
| Lateral skips | Off 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=lateral+skips+exercise) |
| Lateral starts to sprint | Off 1 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=lateral+starts+to+sprint+exercise) |
| Lean/fall/run | Off 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=lean%2Ffall%2Frun+exercise) |
| Low intensity shuffles | Off 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Low+intensity+shuffles+exercise) |
| Low run to sprint | Off 5 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=low+run+to+sprint+exercise) |
| Marking and pivoting | Pre 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Marking+and+pivoting+exercise) |
| Pull and sprint 70 yards | Pre 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=pull+and+sprint+70+yards+exercise) |
| Scissor and sprint 15 | In 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=scissor+and+sprint+15+exercise) |
| Scissor and sprint 20 | In 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=scissor+and+sprint+20+exercise) |
| Scissor jump and sprint landing forward | Pre 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=scissor+jump+and+sprint+landing+forward+exercise) |
| Shuffle to Sprint | Off 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Shuffle+to+Sprint+exercise) |
| Shuffle to sprint 15 yards | Off 6 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=shuffle+to+sprint+15+yards+exercise) |
| Shuffle to sprint 20 yards | Off 6 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=shuffle+to+sprint+20+yards+exercise) |
| Shuffle to sprint 25 yards | Off 6 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=shuffle+to+sprint+25+yards+exercise) |
| Single Leg Bench Pushoffs | Off 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Single+Leg+Bench+Pushoffs+exercise) |
| Single leg lateral line hops | Off 5 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=single+leg+lateral+line+hops+exercise) |
| Three Point Start | Off 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=Three+Point+Start+exercise) |
| Waltz agility to cut | Off 5 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=waltz+agility+to+cut+exercise) |
| Wide fast foot | Off 3 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=wide+fast+foot+exercise) |
| Zig zag sprints | Pre 2, In 2 | None found (our drawing) | [Search YouTube](https://www.youtube.com/results?search_query=zig+zag+sprints+exercise) |

## 8. Known problems in the 2017 PDFs
- **Pre-season 2:** the Strength circuit page is cut off at the top, so its heading and first exercise (A1) are missing. **Open:** leave A1 out, or does Paul know what it is?
- Preparation conditioning is titled "Conditioning Phase 4", and In-season 3 conditioning is titled "Conditioning In Season 2". The app uses the right names.

## 9. Open questions (built with a default until Paul answers)
1. **Pre-season 2 missing A1 (§8).** Default: left out; the Strength circuit says so in a note.
2. **GIFs: "close" matches, and licensing (§6).** Default: both "same" and "close" are offered, labelled "close: what it shows"; nothing is built into the app: a GIF is loaded from its source when opened, full screen and then below the Show GIF button, as in Strength (2026-12-29), and a web page opens in a new tab (so no license is needed yet, and pictures need a connection).
3. **Videos.** Default: the 2 confirmed UAP-channel links, a YouTube search link for the rest ("Find a video").
4. **Drawings.** Default: none yet. Exercises without a GIF show only the video link until Paul says which ones get drawings.
5. **UAP lifts and the Strength module.** Default: separate. UAP keeps its own per-exercise history (prefill and "last time").
6. **Linear and lateral warm-ups.** Default: left out; workouts whose PDF asks for a warm-up say "Do your linear (or lateral) warm-up first".

### Other choices made while building
- **A week's days are an ordered list, not dates.** Today shows the first day with something left; any workout can be opened, done or skipped in any order, and a day is finished when each workout is done or skipped. A new week (7 days after the last one began) asks for the number of days again.
- **Borrowed schedules:** where a phase's PDF has two SAQ or two conditioning days, they keep their own "1" and "2"; only a single one stands in for both. Pre-season 2 puts its Power circuit in Lower's and Full body's slots and the Strength circuit in Upper's. Pre-season 3 puts Tabata in Conditioning 1's slot and Conditioning with disc in Conditioning 2's; its Linear recovery day can be opened from the phase. In-season 1's practice and tournament days show as days without a workout.
- **6 days** = the phase's good schedule without its active rest day; **7** = with it (In-season 1: its two tournament/practice days count).
- **Restart, Pause and Resume** can be undone for 8 seconds from a toast. Restart asks once to confirm.
- **Override week:** the picker opens a workout for any week of its phase (default: the current week if it's the current phase, else week 1).
- **Cues** are our own one-liners (`packages/uap/src/data/cues.ts`); exercises we couldn't describe with confidence from the PDFs' own notes have none.
