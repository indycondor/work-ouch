# Strength module: Requirements (BRD)

**Status:** draft, 2026-12-20. Screens approved by Paul as a clickable mockup (https://claude.ai/artifact/ASUsus4hqnF2pNuCKKCtnB). Written from Paul's request of 2026-12-20. Equipment (§7) is from Paul's list. Open questions are in §10, each with a proposed default.

## 1. Purpose
Strength is the general strength training module of Work Ouch. Paul picks what to train and how long he has, taps Start, and the app lays out a workout in blocks and walks him through it one block at a time. A finished workout logs to the hub calendar as Strength. Like every module, it also works as its own app.

## 2. Flow at a glance
1. **Pick a focus:** Upper, Lower, Core or Full body.
2. **Pick a length** on a slider: Short (30 min, the default), Long (1 hour), Extra long (2 hours, Full body only).
3. **Pick a level:** Bodyweight, Medium or Heavy.
4. **Start.** The app lays out the whole workout as a list of blocks.
5. **Do block 1.** If the block has more than one exercise, toggle between them. Each exercise has a button that shows its animated GIF.
6. **Complete block** brings up the next block.
7. On the last block, the button reads **Complete workout**, which finishes and logs the workout.

## 3. Setup screen
- **Focus:** four large buttons (Upper, Lower, Core, Full body). One must be picked before Start is enabled. The last focus used is remembered (same on phone and iPad).
- **Length slider** with fixed stops, not a free range:
  - Short: 30 min (default every time the screen opens)
  - Long: 1 hour
  - Extra long: 2 hours, **only when Full body is picked**. For other focuses this stop is hidden.
  - If Paul picks Full body + Extra long and then switches to another focus, the slider moves back to Long.
- **Level** (Paul, 2026-12-20): three buttons, **Bodyweight**, **Medium**, **Heavy**. **Only Heavy includes the barbell with weights.** **Core offers only Bodyweight and Medium**; switching to Core while Heavy is picked moves it to Medium.
  - Bodyweight: no added weight. Proposed: the pull-up bar, TRX, bench, step, plyo box, half ball and push-up board are allowed, since they don't add load (Q12).
  - Medium: adds dumbbells, kettlebells, cable pulley, bands and plates. Proposed: also mixes in bodyweight exercises.
  - Heavy: adds the barbell. Proposed: also mixes in Medium and bodyweight exercises, with the barbell lift as the first block.
  - Proposed default: the last level used is remembered (Q12).
- **Start** button, showing what will be built, e.g. "Start: Upper · 30 min · Medium".
- **Home / Gym switch** (Paul, 2026-12-20) at the bottom of the setup screen, next to My maxes, replacing the Equipment link. **Home** builds only from Paul's home equipment (§7). **Gym** includes machines he doesn't have at home, with **Planet Fitness as the baseline** (Paul); there's no free barbell, so Heavy uses the Smith machine. Each exercise is tagged Home, Gym or Both (`strength-exercises.md`). The last choice is remembered.

## 4. Workout layout (after Start)
- The app fills each block from the block plan for the chosen focus and length (`strength-exercises.md`, Block plans), picking exercises by group, level and available equipment.
- A first screen shows the **whole workout**: each block's number, its exercises, and sets × reps (or time), plus the estimated total time. One button: **Begin**.
- Proposed: a **Shuffle** button on this screen that builds a different workout with the same focus and length (Q4).
- The layout stays the same once begun: no exercise changes mid-workout except Swap (Q6).

## 5. Doing a block
- One screen per block, with "Block 2 of 5" at the top and a total clock that runs for the whole workout.
- **One exercise:** name, sets × reps (or time), rest, and one short cue line in our own words.
- **More than one exercise** (a superset or circuit): a toggle (segmented tabs, also swipeable) moves between them, e.g. "A1 Goblet squat | A2 Plank". The block's instruction says how to go through them, e.g. "3 rounds, A1 then A2, rest 60 s after each round".
- **Set tracking** (Paul, 2026-12-20): sets are tracked **per exercise** (A1 and A2 separately). Each exercise shows "Set 2 of 3" over a segmented progress bar like the block progress bar, with a **Complete set** button to its right. After a tap the rest shows, and in a block with more than one exercise the view moves to the next exercise (A1 → A2 → A1), since supersets alternate (approved by Paul in the mockup, 2026-12-20: "Looks great"). The tabs show each exercise's count (e.g. "A1 Bench Press 1/3"). When all sets are done the button becomes **Undo set**. Complete block turns solid once every exercise's sets are done, but it never blocks. Sets done are saved with the workout.
- **GIF button** on each exercise opens its animated GIF full screen; closing that leaves the GIF below the button, inside the card, where a tap opens it full screen again (Paul, 2026-12-29, "best of both worlds"). No Hide GIF button. The same in UAP. Exercises without a GIF show "No animation yet" (see §8).
- **Current max** (Paul, 2026-12-20): every exercise that uses dumbbells, kettlebells, plates (barbell exercises load plates, so they count too) or a cable machine (Paul, 2026-12-21: the weight on the stack) shows Paul's saved current max for it, with an edit button. If none is saved yet, it shows "Set your max". Editing it here saves right away.
- **Weight per set** (Paul, 2026-12-27): the same exercises show one weight box per set, already filled with the current max, so doing nothing logs the max. Typing another weight carries to the later sets of that exercise; clearing the box goes back to the default. Completed sets can still be corrected, and changing the max doesn't rewrite them. With no max saved the boxes start empty. Tapping a box shows it empty with the current weight as a hint; the page only scrolls as far as needed to keep the box above the keyboard. The max and its edit button sit above the boxes. **Weight and reps together (Paul, 2026-12-29, from UAP):** the per-set row became UAP's Weight and Reps boxes for the current set, side by side, with "Done: 35×10" for finished sets. Reps carry forward from the set before (the target is the hint until one is typed) and are saved with each set beside its weight. Reps from last session aren't filled in yet: Strength saves its logs but doesn't read them back. **New max (Paul, 2026-12-29):** when a completed set is heavier than the saved max and its reps (if typed) reach the bottom of the target, the max updates to that weight by itself and a "New max!" banner celebrates it (confetti, a buzz, the old weight, Undo). With no max saved there is nothing to beat, so the first max is still set by hand.
- **Complete block** moves to the next block. **Back** returns to the previous block. **End workout** stops early (confirmed, and can be undone for a few seconds like UAP).
- On the last block the button is **Complete workout**.
- Screen stays on where supported. Progress is kept on the device, so a sleeping phone or a reload picks up at the same block (as Challenges does).

## 5a. Current maxes
- Saved **per person, per exercise**, synced between phone and iPad (a record per exercise with the usual `ownerId`, timestamps and soft delete), and **editable** at any time.
- Editable from two places: on the exercise during a workout (§5), and on a **My maxes** screen listing every dumbbell, kettlebell, plate and cable exercise with its max and the date it was last changed. Clearing a max removes it.
- **Max = the heaviest weight Paul uses for that exercise at its normal reps**, not a one-rep max (Paul, 2026-12-20).
- Weight in pounds (proposed default, Q13). For dumbbell and kettlebell exercises it's the weight of one bell.
- The app only stores and shows the max for now. Using it to suggest the day's weight is part of Q5.

## 6. Finishing

- Strength's preview, block and finish screens are now built from the shell's shared workout pieces (`packages/shell/src/Workout.tsx`), which UAP and HIIT use too (Paul, 2026-12-21). Nothing changes on screen.
- A summary shows the focus, length, actual time, and blocks done (e.g. "5 of 5").
- **Save** logs one completion through the module's completion service, titled e.g. "Strength · Upper · 30 min · Medium", and it shows on the hub calendar. **Discard** throws it away.
- Ending early still lets him save it as a completed workout, with the blocks done shown (Q8).
- Breathing's Downshift is **not** offered after Strength (Breathing BRD: only after HIIT or UAP). Change only if Paul asks.

## 7. Equipment (from Paul, 2026-12-20)
Paul's home gym. Every exercise in the library is tagged with what it needs, and the app only builds workouts from exercises whose equipment is here. A small Equipment screen lets Paul mark an item unavailable for today.

| Equipment | Notes |
|---|---|
| Lifting cage | With a pulley (cable) system and a pull-up bar |
| Barbell and free-weight plates | Paul wrote "bell bar"; read as barbell |
| Bowflex adjustable dumbbells | Up to about 52.5 lb each ("50 some pounds") |
| Kettlebells | 5, 10 and 15 lb |
| TRX suspension trainer | Attached to the cage |
| Resistance bands | Light PT bands, and heavier large loop bands |
| Battle ropes | |
| Half balance ball (BOSU type) | |
| Push-up board | Grip positions can be changed |
| Plyo box | 18, 24 and 32 in |
| Adjustable aerobic step | |
| Finer Form adjustable FID bench and Roman chair | Flat, incline and decline; Roman chair for back extensions, hip extensions and sit-ups |
| Open floor space | From the main BRD |

What this means for building workouts:
- Dumbbells top out around 52.5 lb, and the kettlebells at 15 lb. Heavy lower-body work (squats, deadlifts, hip thrusts) uses the barbell in the cage.
- Kettlebells are light, so they suit swings, carries and core work for Core and Full body rather than main lifts.
- The pull-up bar, cable pulley and TRX cover pulling work for Upper.
- Battle ropes and the plyo box suit finisher or power blocks.
- Cardio machines (e.g. the treadmill from the UAP list) aren't part of Strength.

## 8. Exercises and GIFs
- **Exercises are Claude's recommendations, reviewed by Paul** (Paul, 2026-12-20: "Let's ignore the UAP program. Build your own recommendations on exercise. Review them with me here."). This is an exception to CLAUDE.md's "exercise content comes from Paul" rule for this module only, with Paul approving every exercise and dose before it ships. UAP is not used or changed.
- **The library, doses and block plans live in a separate file, `strength-exercises.md`** (Paul's request), approved as the starting list on 2026-12-20. Each exercise carries an ID and six keys that map to this BRD: Focus (§3), Group (§4 block plans), Level (§3), Where (§3 Home / Gym), Equipment (§7), Dose (§5).
- **GIF licensing:** same as UAP. The GIFs found so far mostly come from Gym visual's set; linking to them is fine, but building them into the app (and so working offline) needs a license. Proposed default: the GIF button opens the animation online, as UAP does today (Q7).

## 9. Data
- Follows the sync rules in `packages/core` (UUID ids, `ownerId`, timestamps, soft deletes), through `@work-ouch/cloud`.
- Current maxes: per person, per exercise (§5a). Saved per workout: focus, length and level picked, date, start/end time, the blocks and exercises as laid out, which blocks were completed, sets done per exercise, and the weight of each completed set (`weightsLb`, pounds).
- Main BRD §7 asked for weights and reps per set with suggested progression. This flow doesn't need them; Q5 asks whether they stay in v1.

## 10. Open questions (each with a proposed default)
1. **Where do workouts come from?** **Settled (Paul, 2026-12-20): "The app can build them."** The app assembles each workout from an exercise library Paul approves (Claude's recommended list, approved by Paul, filtered by focus, level and equipment), following block templates Paul approves. Every Start builds a fresh workout.
2. **How many blocks per length?** **Settled (Paul, 2026-12-20):** Short 4 blocks, Long 7, Extra long 12-14; each block 1-3 exercises, 3 sets, rest 60-90 s.
3. **Warm-up and cool-down blocks?** Proposed default: a warm-up block at the start of every workout and none at the end; content from Paul.
4. **Shuffle on the layout screen** (new workout, same focus and length)? Proposed default: yes.
5. **Weights and reps per set, with suggested progression** (main BRD §7)? **Weights settled (Paul, 2026-12-27):** weight per set, defaulted to the max (§5). Suggested progression is still open. Original proposed default: optional weight entry per exercise, prefilled from last time, no automatic progression in v1 until Paul gives the rules.
6. **Swap an exercise** mid-workout (e.g. station busy, knee sore)? Proposed default: a Swap button that offers another exercise from the same group and equipment.
7. **GIFs:** link out online (no license needed) or buy a license and ship them for offline use? Proposed default: link out.
8. **Ending early:** does a partial workout count on the calendar? Proposed default: yes, if at least one block is done, with "3 of 5 blocks" shown.
9. **Rest timer** between sets or rounds (like UAP's, never blocking)? Proposed default: yes, from the block's rest value.
10. **Core focus at Long (1 hour)?** An hour of core only is long. Proposed default: keep it, as asked; Paul may prefer Core to be Short only.
11. **Relation to UAP:** **Settled (Paul, 2026-12-20): "Do not change the UAP."** UAP's program, exercise list and history stay exactly as they are. Strength doesn't use UAP's exercises at all (Paul: "Let's ignore the UAP program"); UAP will be discussed later.

12. **Levels:** what counts as Bodyweight (are TRX, pull-up bar, bands OK?), whether Medium and Heavy also mix in easier exercises, and the starting level. Proposed defaults are in §3.

13. **Current max details:** **Settled (Paul, 2026-12-20):** max is the heaviest weight he uses for the normal reps; kettlebell exercises get a max too. Units: pounds only (default; not yet confirmed).

14. **Gym mode:** **Settled (Paul, 2026-12-20):** Planet Fitness baseline, gym machines added. Still open: separate maxes for home and gym (default: one max per exercise; machine exercises are gym-only anyway).

## 11. Out of scope (v1)
- Exercises or programs invented by Claude.
- Calorie or VO2max claims.
- A weekly strength plan or schedule (hub v1 is a tracker).

## 12. First build (2026-12-20)
Built in `packages/strength` from this BRD, the approved mockup and `strength-exercises.md`. Open questions run on their defaults:
- **Q3 warm-up:** not built yet; waiting on warm-up content from Paul.
- **Q4 Shuffle:** yes, on the layout screen.
- **Q5 weights per set:** not in the first build; added 2026-12-27 (§5).
- **Q6 Swap:** yes; offers another exercise from the same group at the chosen level and place, not already in the workout.
- **Q7 GIFs:** loaded online in a full-screen view (not built into the app). 104 of 105 exercises have one (same exercise or a close match, labeled; Paul OK'd close matches, 2026-12-20); Bird dog uses our own animated drawing (`packages/strength/src/drawings/bird-dog.svg`, built in, works offline; Paul, 2026-12-20).
- **Q8 ending early:** saves if any set or block is done; the calendar title says e.g. "(3 of 5 blocks)".
- **Q9 rest timer:** yes, starts on Complete set, beeps at the end, never blocks.
- **Q12 levels:** Medium and Heavy mix in easier exercises (exercises at the chosen level come up twice as often); Heavy opens block 1 with the barbell lift (Smith machine at the gym), 4 × 5-6, rest 2-3 min.
- **Q13 units:** pounds.
- **§7 Equipment screen** (mark an item unavailable today): not built; the Home / Gym switch covers where you train. Swap covers a busy or missing item.
- Small pools (e.g. Bodyweight at the gym, where pulling gear is home-only) borrow from other groups of the same focus and may repeat an exercise, never twice in one block.
