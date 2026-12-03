# FORGE 0.27.1 audit

Audit date: 3 December 2026. Initial main: ed38e529629496dc4708696359f6eb7df7cf94c7 (0.27.0). Continue the existing local app, storage key and profile data.

## Confirmed findings and corrections

| Finding | Correction |
| --- | --- |
| Any record in each completed week enabled every metric comparison, treating absent strength/cardio records as zero. | Require evidence for each metric domain. Display unknown values and comparisons as a dash. Actual zero reduced/rest check-ins remains zero when normal check-ins exist. |
| Incomplete report records could crash sorting or produce non-finite totals. | Filter invalid dates, sets and non-finite cardio duration before reporting. Existing backup validation still controls restoration. |
| Temporary cardio alternatives could override a shorter tolerance-based steady duration when replacing intervals. | Preserve the shorter duration produced by the recovery-aware planner and keep steady effort. |
| Failed permanent equipment writes left the profile, draft and reset template changed in memory. | Roll back those values and do not announce success. Settings equipment toggles also roll back. |
| Recurring moderate soreness appeared in reports without directly preventing otherwise eligible increases. | Hold load increases for exercises using that primary or secondary muscle, and hold weekly set additions for that muscle. Existing reductions still apply. This is a conservative app policy, not diagnosis or clinical validation. |
| Browser fixtures lacked recovery after full reset, used the same release as an update and expected duplicate cache names. | Supply explicit synthetic check-ins; test a distinct unpublished 0.99.0 shell; require two distinct retained caches. Parameterise the baseline commit to verify both 0.24.0 and 0.27.0 upgrades. |

## Verification

- `FORGE_EVIDENCE=../evidence node tests/run-all.cjs`: 15 test files, including nine new independent regression groups and both seeded year suites.
- `FORGE_CHROME=/tmp/chromium FORGE_EVIDENCE=../evidence node tests/browser-audit.cjs`: 33 workflow checks in real headless Chromium, mobile/touch emulation at 393×852 and width checks at 320×568. Includes rendered weekly report, alternatives, failed storage, check-ins, feedback, planner, backups, reset, sharing and real service workers.
- Repeat with `FORGE_BASELINE_REF=ed38e529629496dc4708696359f6eb7df7cf94c7` and a separate evidence directory for 0.27.0 upgrade preservation.
- `node tests/performance-audit.cjs`: 10,000-record planning/load advice, desktop container only.
- Scheduler/manual cardio suite also executed with `TZ=Europe/London` and `TZ=Pacific/Auckland`.
- Exact results, failed baseline fixture logs, screenshots, hashes and deployment receipt belong to the accompanying return evidence bundle. Deployment requires a successful Pages workflow for the final commit plus served asset verification.

## Release verdict and limitations

Release candidate. Keep the 0.x version until physical iPhone acceptance. Chromium does not verify installed Safari/PWA upgrades, keyboard behaviour, background suspension, OS eviction or real gym performance. Eight synthetic profile-years are simulation, not real longitudinal evidence. The audit does not establish the physiological effectiveness of coaching thresholds or certify every possible interaction.

Device acceptance: export a backup, update through Settings, confirm 0.27.1 and retained history/settings, reopen offline, resume a draft, use cardio alternatives, complete final-set feedback and check the Coach report. Do not reset the real profile for testing.
