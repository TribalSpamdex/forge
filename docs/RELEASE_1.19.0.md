# FORGE V1.19.0 — Long-Term Coaching Reliability

## Changes

- Preserve balanced coverage within the selected split and time budget, including small direct doses for otherwise overlooked muscles; explain constraints when coverage is impossible.
- Retain a completed, well-tolerated extra-set trial in subsequent allocated weekly targets. Prevent stacked volume escalation.
- Reassess repeated local soreness across weeks; adjust affected direct and secondary loading. Eliminate the heavy-work recovery latch and once-weekly re-entry trap.
- Separate the athlete's overall phase from gym-specific load and volume evidence. Retain previous dose reductions during the layout migration; compact full phase checkpoints without deleting actual sessions.
- Keep established compound lifts stable. Review unproductive isolation slots at mesocycle boundaries, not the whole split. Preserve preferred exercises and retain completed successful cycle variants across later blocks and backup round trips.
- Apply illness and severe-soreness protection to coach, custom and on-day cardio; preserve the ability to record already completed activity with an explicit warning.
- Cap remaining weekly work against actual logged direct sets even when schedule/equipment changes rename an exercise slot.
- Synchronise the document, engine, stretching library, service worker and browser upgrade fixtures. Existing localStorage key and athlete data schema remain unchanged.

## Pre-release evidence

Four 52-week simulations using the actual adaptive weekly planner, logged exercise origins, rolling 90-day recovery history, dose checkpoints and JSON reloads:
| Profile | Sessions | Working sets | Mesocycle reached | Assertions |
|---|---:|---:|---:|---:|
| Four-day full body | 200 | 2255 | 9 | 5150 |
| Five-day manual upper body | 244 | 1262 | 9 | 4206 |
| One-day recovery and gyms | 47 | 917 | 8 | 1504 |
| Three-day holidays and equipment | 148 | 1875 | 8 | 3647 |
| Total | 639 | 6309 | 34 | 14507 |

The four scenarios had no repeated completed origin, no prescription loading a severely sore working muscle, no session exceeding its configured time, 45 missed workouts, six gym switches, 32 JSON reloads and a maximum of one consecutive recovery week. Largest final single-athlete synthetic backup: 556768 characters.

The existing eight-profile annual periodisation, four-profile missed-year and four-profile annual regression suites also passed: 20 annual profiles in total. The 28 long-term reliability assertions and 570 adaptive-week assertions passed. Existing test files were exercised during the candidate cycle; discovered failures were fixed and affected regressions and all annual simulations rerun against corrected engines. The four adaptive annual scenarios and RP-method regression were rerun after the final cycle-variant retention change at 22d47e69. An app-level isolated JavaScript harness checked version matching, daily/calendar plan agreement, coverage rendering, legacy backups, saved workout JSON round trip, and custom cardio/manual warning before that final change; script syntax was rechecked afterwards.

## Limits

Software evidence was produced with an isolated JavaScript runtime and assertion/DOM/storage harnesses, not a native Node/Playwright run. Real browser and installed-device acceptance, actual exercise response, and public Pages propagation must not be inferred from these results. V1.18.0 remains recoverable from Git history.
