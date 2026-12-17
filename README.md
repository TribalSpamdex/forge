# FORGE 1.39.0

**Settings → Check for updates** now updates the entire app, including FUEL. The fork and knife opens the built-in planner. Close it with the cross to return to the same workout. FUEL keeps its existing meal history, preferences, shopping list, weigh-ins and backup format.

## Maintaining the combined release

Make meal planner changes in this repository under `fuel/`. FORGE owns the only update check, manifest, worker and offline cache for this installation. It installs the meal planner before first use. The internal frame isolates the controls while it shares the app origin. The planner uses `fuel.state.v1` and the training app uses `forge.local.v1`. Their backups and resets remain independent.

For each release, use the same FORGE version in `index.html`, `engine.js`, `stretches.js`, `forge.css`, `sw.js` and the four files under `fuel/`. Include any new offline assets in the worker. Run `node tests/fuel-offline.test.cjs`, `node tests/fuel-plan.test.cjs` and `node tests/fuel-nutrition.test.cjs`. A failed or mixed-version meal download must leave the previous installation usable.

## Training and settings

Settings opens with all sections closed. Tap a row to see its controls. The active section stays open when you change a preference. **Check for updates** is at the top, and **Backups & reset** contains export, restore and reset options.

The adjusted week in Today, Train and Coach shows upcoming workouts in date order. Tap a workout to view it in the calendar. Use **Can’t train** to report a missed session. Under **Replan week**, choose your availability and rest days, then tap **Replan remaining workouts** to apply both together.

The panels beneath the workout photo on Today and Train now share a near-black glass finish.

Today now previews each day of the training week. Resume a session from the dashboard, switch between focused and full workout views, and explore weekly volume, sets and reps in Progress. The new photos and typefaces are bundled for offline use.

Update through **Settings → Check for updates** in your existing installation. **Export backup** first if you want an extra copy. The app keeps the same install address, local storage key and backup format. Leave the installed app and its website data in place.

Run `node tests/in-place-upgrade.cjs` from a full checkout to test saved profiles, history and an unfinished session from 1.37.3. A shallow checkout can set `FORGE_PREVIOUS_DIR` to the earlier release directory.

## Training and scheduling

The Coach calendar carries the next workout through booked time away. Moving a session preserves other workouts hidden by a holiday, and a session completed early counts once across the week boundary.

In Coach plans, **Next workout** shows the next strength session and date. **Train a different workout** brings the selected workout forward and moves the original to the end of the remaining workouts for the week. For example, Legs, Push, Pull becomes Push, Pull, Legs. In **Adjusted training week**, **Restore a postponed workout** lets you put a missing workout back on a chosen training date. Later workouts carry forward. A missed session carries to the next training date, including across weeks. A missed-day replan can reserve two days off weights in each rolling seven-day window.

Coach keeps at least one day off weights in every rolling seven days. When all remaining workouts can fit with two days off, it favours that schedule. In an already adjusted week, use **Replan remaining workouts** to apply the new rule.

Use Steps beside Stretching to enter a daily total, correct an earlier day and see the Monday–Sunday total for each week. Step history is saved locally with the selected athlete and included in backups.

Pause and resume the weights clock from an active session. In Progress, set lift goals for your gym, edit a saved cardio entry, or copy a logged weights session into My Workouts. Coach plans now have a weekly muscle balance table alongside the training week.

In Progress, choose a calendar date to add a weights workout or correct its sets, reps and loads. The four-week training calendar accepts a recurring weekday weights target, a one-date override and planned time away. My Workouts shows planned, completed and remaining direct sets by muscle for the selected week.

Saving a routine preserves its original exercises after a scheduled substitution. Weights-time feedback checks the exercises in the session before adjusting a revised routine. The calendar shows saved partial workouts and their set counts. Short on time can trim untouched sets within an exercise while keeping logged and entered work.

The first week uses the same starting set targets across Coach and My workouts. Changing programme refreshes upcoming calendar entries while preserving individual edits and completed sessions. Day-specific alternatives move with their workout. Saved manual weights are checked against the active gym. When a fixed week is full, the Coach can move up to two short blocks of missed work into remaining sessions and explains what waits. Single-sided lifts include time for both sides and show how to log reps.

Weights planning balances compatible accessory work across the week, with visible ramp-up sets, per-side repetitions and prescribed rests where these fit the selected time. Saved workouts can start with the eligible exercises. Their cardio choice and provisional sets and reps appear in the calendar. The session review records editable weights minutes from workout start to the last logged working set. Comparable weights-time feedback can trim, retain or restore sets, or add one accessory set when time and recovery allow. Progress shows actual and planned weights time.

Independent, local fitness coaching app. Open `index.html` through a web server; GitHub Pages serves the installable app at https://tribalspamdex.github.io/forge/.

The audited V0.27.1 baseline fixes weekly metric comparisons, malformed report records, cardio equipment rollback after failed saves and shorter-duration safeguards when switching cardio. Recurring muscle soreness now holds load increases for the primary and secondary muscles and weekly set additions for the affected muscle. It retains the recovery check-in, final-set feedback, custom planner and cardio alternatives. Existing `forge.local.v1` records remain on the device. The coach uses transparent heuristics; automated checks do not establish physiological effectiveness or establish real-world training outcomes. The owner reported all nine installed-iPhone acceptance checks passed on V0.27.1. V1.0.0 changes version identifiers only, not coaching behavior.

Run the complete engine suite with `node tests/run-all.cjs`. It writes new timestamped results when `FORGE_EVIDENCE` is set. The original yearly simulation still assumes repeated successful performance; the missed-session simulation adds four seeded trajectories, bounded performance, plateaus, fixed/flexible misses, recovery, exclusions, equipment changes and custom work, with 14/90/180/365-day checkpoints.

For the browser suite, install Playwright and Chromium (`npm install --no-save playwright` and `npx playwright install chromium`), then run `node tests/browser-audit.cjs`. Set `FORGE_CHROME` for an existing Chromium binary, `FORGE_PLAYWRIGHT` for an external Playwright package, and `FORGE_EVIDENCE` for the output folder. It creates synthetic profiles only, builds the V0.24.0 fixture from Git history, and tests actual worker upgrades on localhost. The V0.99.0 shell in this test is a synthetic fixture, not a published release. Headless Chromium tests do not verify Safari, iOS home-screen installation or OS background behaviour.

Set `FORGE_BASELINE_REF=ed38e529629496dc4708696359f6eb7df7cf94c7` to repeat browser upgrade checks from V0.27.0. The default is V0.24.0. Each browser run covers 33 workflow groups, including metric-level reporting and failed permanent cardio availability writes. See `docs/AUDIT_0.27.1.md` for findings and limits.

For the immediate stable-release upgrade path, set `FORGE_BASELINE_REF=d4e496be95a2458ab323fe7b31516da966500594`. The synthetic future release in the browser fixture is 1.99.0, not a published version.

V1.0.1 adds optional target-muscle pump and burn ratings to automatic exercise feedback. Ratings are observation-only for the first 14 calendar days from the first logged strength day, and until three distinct rated exercise days. Sensation is a weak exercise-selection signal only, never a direct load/volume trigger. Existing safety and progression rules retain priority.

V1.2.0 adds optional partner workouts, two isolated athlete profiles, per-person manual share/import previews, dual-profile backups and stale-tab write protection. See [Partner workouts](docs/PARTNER_WORKOUTS.md). Coaching prescriptions remain individual. Run `node tests/partner-browser-audit.cjs` with the same Playwright/Chromium environment as the existing browser audit.

V1.2.1 keeps shared exercise identities while reducing the affected athlete's own loads and sets for soreness across all muscle groups. See [Soreness and partner sessions](docs/RELEASE_1.2.1.md).

V1.2.2 requires both two calendar weeks and six completed strength sessions for introduction, with separate progress per partner. The compact ten-page walkthrough covers introduction and all partner workflows. See [Introduction and walkthrough](docs/RELEASE_1.2.2.md).

V1.3.0 adds Stretching beside Settings: 28 illustrated stretches/mobility options across all 11 training muscle groups plus neck, hip flexors and inner thighs. Browse groups, choose a movement and view offline instructions and position diagrams. See [Stretching library](docs/RELEASE_1.3.0.md).

V1.4.0 expands Stretching to ten choices in every group, including the extras: 138 illustrated stretches, supported variations and mobility options, with 140 group listings. [Release details](docs/RELEASE_1.4.0.md).

V1.5.0 adds a post-introduction programme setup and persistent Coach or Custom cardio. Review goals and muscle priorities; save custom machine durations independently of coach adjustments. [Release notes](docs/RELEASE_1.5.0.md).

V1.5.1 makes session-only cardio switching visible and places Live Coach directly below the rest timer.

V1.6.0 uses one introduction week without a session-count minimum and adds a compact four-week dated calendar with changing workout previews. See [release details](docs/RELEASE_1.6.0.md).

V1.7.0 starts normal coach work at three sets, with evidence-based increases/reductions retained. Five-day support work uses whole exercise blocks. The weekly cardio count is labelled as recorded activity rather than a seven-day target. [Release details](docs/RELEASE_1.7.0.md).

V1.7.1 reviews goals, training days/time, muscles, experience, rep preference and cardio for each new programme. [Release details](docs/RELEASE_1.7.1.md).

V1.7.2 brings the four-week calendar to Train and lets users prepare the next programme before its start date. [Release details](docs/RELEASE_1.7.2.md).

V1.8.0 fixes uneven five-day distribution that could leave sparse donor sessions. All five days use normal strength rules before recovery adjustments, with unchanged weekly muscle doses. [Release details](docs/RELEASE_1.8.0.md).

Public RP principles, audited differences and primary sources are recorded in the [RP method audit](docs/RP_METHOD_AUDIT.md).

V1.8.1 adds exercise alternatives and gym availability controls to dated workout previews. Alternatives are saved for the selected date and gym. Weighted floor lifts are retired from new exercise selection while historical records keep their original names and IDs.

V1.8.2 ties the calendar screen to matching coaching and stretching files. Older saved routines use eligible substitutes for retired floor lifts when available.

V1.9.0 rebuilds the Coach split around the main lifts and treats direct arm and forearm work as accessories unless prioritised. Rows and vertical pulls get space when equipment permits. Older weekly defaults move to the new layout while previously reduced doses and block progress carry forward.

V1.10.0 gives the five-day Coach plan separate push and pull sessions. The middle session covers legs or shoulders and core, with additional leg work placed around the week when selected. Training dose and recovery still adapt within those sessions.

V1.11.0 adds Choose on the day for cardio. Workout previews reserve the saved minutes and you select the activity and record actual effort when you train.

V1.12.0 keeps a partial introduction from lowering the weekly starting dose. On comparable, well-recovered lifts with spare reps, the coach can show a same-load rep goal for each set. Rear-delt and calf isolation exercises use accessory rep and rest defaults.

V1.13.0 keeps exercise selection evidence fixed at the start of the training block. Daily feedback still changes the prescription, and weekly spacing adjustments preserve the main lifts in their sessions.

V1.14.0 starts a new block after completed deload work. Isolated arm exercises can get an optional swap after four stalled sessions with consistently absent pump or burn. Main lifts need six comparable stalled sessions spanning at least three weeks, consistently low sensation, and suitable effort and rest. After a deload, two sessions in the new block must confirm any stall carried over. The coach prioritises increases in weight or repetitions at comparable effort, including on later sets. A suggested main-lift replacement uses the same movement pattern. Suggested swaps apply to the current workout.

V1.14.1 also preserves exercise selection when a higher-scoring isolation movement would otherwise displace a main lift at the next block.

V1.15.0 shows the reasons for today’s coaching adjustments in Train. Complete two optional swap trials to keep a replacement for that gym and training slot. The 365-day cohort stress test runs with `node tests/thousand-athletes-stress.cjs`.

Saved workouts retain their results. FORGE stores the two most recent coaching checkpoint dates per gym and programme configuration to keep local storage and two-profile backups manageable. The annual storage browser audit checks recovery from a full year of legacy checkpoints.

V1.16.0 uses distinct exercise variations across the coach-planned week wherever compatible gym equipment allows. The same weekly structure repeats to support progression, with planned working sets and muscle coverage preserved.

V1.16.1 labels the primary muscle group beside each exercise in the daily plan, calendar preview and active workout.

V1.17.0 opens the published FUEL meal planner inside FORGE from the header. FUEL keeps its existing recipes and its own saved meal plan.

V1.17.1 applies same-day pain and return decisions immediately when recommending a starting load. Partner imports remember both athletes’ latest accepted updates after the 40-receipt history rolls over. Restricted training splits redistribute existing exercises across empty days, and single-day mixed plans include lower-body work.

V1.18.0 adds adaptive weekly recovery: safely move or substitute exercises when a working muscle is severely sore; recheck postponed work on subsequent training days; keep logged origin identities to avoid repeat work; allow one bounded extra set per week for a consistently recovered, underrepresented muscle with positive training evidence. Local and systemic recovery remain distinct. [Release checks and limitations](docs/RELEASE_1.18.0.md).

V1.19.0 improves long-term coaching reliability: coverage-aware weekly programming, retained successful extra-set trials, persistent local-soreness dose review, safe cardio in every prescribed mode, stable compound lifts with selective isolation review at block boundaries, and global athlete periodisation across equipment and gym changes. Existing records and deliberate dose reductions remain compatible. [Release checks](docs/RELEASE_1.19.0.md).

V1.20.0 adds gym-specific weight lists and custom exercises, block-long substitutions, shoulder coverage, seven ready-made programmes and 25 exercise videos. It corrects assisted-load coaching and Quick Workout recovery restrictions, and saves valid set entries as you type. [Release details](docs/RELEASE_1.20.0.md).

V1.21.0 compares all working sets when reviewing progress. Exercise records are grouped by gym, the active workout shows the last sets logged there, and Do later moves a busy machine to the end of today’s workout. [Release details](docs/RELEASE_1.21.0.md).

V1.21.1 gives bounded same-setting rep targets when the rack tops out or the next assisted-machine setting is unavailable or too large a change. Manual rep targets are retained.

V1.21.2 preserves the original rep range and manual rep targets across a workout reset. Weight progression settings show the same rep fallback as the workout.

### V1.33.0 — training additions from the RP material

Temporary maintenance is available in Train and Coach for 1–4 weeks. It retains the existing split, days and exercises, halves new-session sets (rounding up, capped at two), keeps at least three reps in reserve and allows recovery to reduce work further. Reduced sessions are marked as support/adapted work, so they cannot establish productive volume or count as a completed deload. Existing drafts must finish before changing mode. The saved programme and history are preserved; normal return guidance applies after a gap.

The muscle-volume panel now reports productive weeks, recovery-concern weeks and matched performance pairs in its existing eight-week observation window. These remain performance/recovery observations, not measured MV/MEV/MAV/MRV thresholds. Low soreness alone does not justify added volume. The requested session duration guides scheduling; recovery still governs dose.

Meal and training records remain independent. No food targets, nutrition phases, weigh-ins or FUEL check-ins are passed to the training coach. Source principles: the user-supplied *How Much Should I Train?*, particularly personal volume observations and maintenance volume. Numeric maintenance settings are FORGE policies.

Validation: `node tests/maintenance.test.cjs`, the existing regression suite, and `tests/rp-additions-browser.cjs` (requires Playwright and Chromium).

### V1.34.0 — flexible days with protected rest

Train → Coach plan → Move a workout offers Monday–Sunday for this week and the next three weeks. Move or swap unfinished sessions without changing the usual days, split or completed logs. Explicitly leaving a session out is available when a move needs more room for rest; this does not silently delete progress or change the recurring programme.

Every moved date is checked against logged strength days and surrounding planned weeks: no more than five strength days in any rolling seven-day window. This also prevents a sixth consecutive day across Sunday/Monday. My workouts moves/assignments and new strength-session starts enforce the same limit. Cardio entries do not count as strength days, and the rule does not change custom cardio preferences. Existing drafts can be resumed. Recovery checks can still require additional rest.

Missed-workout replanning defaults to Monday–Sunday availability, with explicit Monday–Friday and usual-days-only options; it retains the rest limit and leaves out work that cannot fit safely. Existing saved schedules and backups remain compatible.

Validation: flexible-rest-days.test.cjs, rest-days-browser.cjs, scheduler/cardio regression assertions, and the existing full unit and 48-check update/browser audits.

### V1.35.0 — start a training week on any day

Train → Coach plan → Start my training week today starts with the current week's unfinished workout templates. With no completed workouts, a Saturday start gives workouts 1–5 on Saturday–Wednesday followed by Thursday/Friday rest. Calendar Monday does not reset the sequence. Subsequent training weeks use the chosen start day on a seven-day cycle, with the normal saved split, days and training-block progress retained. A partially completed first cycle schedules only its remaining templates; it does not repeat completed work.

The persisted rolling start generates future calendar views indefinitely and is included in existing backups. Explicit week moves override its generated dates; a deliberate new start replans future dates and clears future date-only exercise swaps. Historical sessions, ongoing block settings and recurring exercise choices remain. One to five workouts are supported; the rolling rest guard checks logged strength days and the next two cycles before accepting a start. Existing drafts and already-trained dates cannot be restarted.

Validated with rolling-start.test.cjs (all seven start days, 52-week rest checks and partial cycles), rolling-start-browser.cjs (Saturday start, usable workout, reload, backup and Monday continuity), scheduler/recovery/maintenance/periodisation regressions and the 48-check installed-update/browser audit.

### V1.35.1 — scheduling, recovery and saved workouts

- The time-away preview, exercise substitutions and catch-up suggestions follow the dates in the rolling calendar. Missed workouts take account of the actual next week and booked time away. Workouts explicitly left out remain out when the rest of that week is replanned.
- After five strength days in seven, cardio remains available. You cannot add weights to bypass a rest day. Extra weights added to standalone cardio count as a quick workout and leave Coach templates unfinished.
- A failed save rolls back newly started sessions and added or removed exercises. Older fractional time budgets round to the nearest whole minute on load and backup restore. New duration fields require whole minutes.
- Train follows local date changes and preserves active drafts. Reopening FUEL from FORGE selects today. The update check times out if the download stalls.

The release passed 38 Node test files, 16 Chromium browser suites and the upgrade from 1.35.0. Screens at 320, 375 and 393 CSS pixels covered British clock changes, New Year and leap day. Separate runs covered 100,000 generated weekly plans, 10,000 simulated logged weeks and 150 simulated training years. All profiles were synthetic. Physical iPhone behaviour remains unverified.

Run `node tests/run-all.cjs` for the unit suite. Set `FORGE_CHROME` to a Chromium executable and `FORGE_BASELINE_REF=4435cbc747c52dff2f22e9fb481ff797d02ab39d` for the preceding installed version. New scripts include `tests/cross-week.test.cjs`, `tests/schedule-interactions-browser.cjs` and `tests/screen-dates-browser.cjs`.
