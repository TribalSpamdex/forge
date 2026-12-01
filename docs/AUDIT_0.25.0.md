# Independent audit and fix release: FORGE 0.25.0

Audit date: 1 December 2026. Starting main commit: `16dfc6cd1be3388f34276618e399ccc9de205455` (0.24.0). This is a continuation of the existing app and storage schema, not a rewrite.

## Findings and fixes

| Severity | Finding | Resolution |
| --- | --- | --- |
| High | Explicit quick/custom sessions could fulfil the planned template merely by sharing its date. | Explicit kind/source identity now takes priority. Unknown legacy date inference is retained only when unambiguous. |
| High | Future, foreign-machine or unordered records could supply the recommended baseline load even while the progression guard used different evidence. | Load recommendations now use chronological records before today from the active gym, retaining pain/clearance protection across gyms. |
| High | Independent consecutive-day checks could stop after Sunday/Monday, overlooking the rest of the adjacent run. | Consider the full preceding week of completed work and following prescribed week. Reject added runs longer than the normal programme (minimum allowance two days). This is an app heuristic, not a clinical recovery guarantee. |
| High | Independently refreshed HTML and engine files could mix release versions in offline caches. | Install a complete version-matched shell; runtime reads preserve that shell; keep the current and preceding cache. The update button waits for activation and reports installation failures. |
| Medium | Previously dropped templates disappeared from later scheduling consideration. | Reconsider all unfulfilled original templates, with coverage, ordering, available dates and recovery constraints. Add an availability control without requiring another missed report. |
| Medium | Illness/fatigue miss flags overrode later explicit recovery checks indefinitely on that date. | An explicit subsequent check can reassess the flag. Record recovery-related misses once per date; roll back both records if saving fails. Do not turn work/time misses into fatigue. |
| Medium | A further time-related miss could lose the pending lighter return after an earlier recovery-related miss. | Keep the next return light until a subsequent planned completion supplies return evidence. |
| Medium | Malformed evidence (including impossible RIR or non-finite load/reps) could pass the progression gate. | Require finite, bounded, integer repetition evidence and bounded reserve/load. Uncorroborated live wording no longer recommends an increase. |
| Medium | Restored calendar/identity fields were too loosely checked; corrupt local records could crash rendering. | Validate calendar dates and optional source identity. Preserve unreadable local bytes for recovery export, show Settings and block normal saves. Valid legacy backups remain supported. |
| Low | Adjusted schedules were absent from Coach and the Today week strip did not show planned dates. | Show the adjusted-week panel on Coach, mark scheduled/missed dates accessibly, add a walkthrough chapter and correct the chapter count. |

## Verification

- Eight engine test files pass on the final engine: original athlete/adaptive/body/reliability suites, missed-workout matrix, independent regressions, original year simulation and new missed-session year simulation.
- Independent regressions: 32 named checks; 17 fail against the starting engine, including the absence of the new replan API, and all pass after fixes. These are checks, not 17 distinct production bugs.
- Existing matrix: 240 scheduler scenarios and 1,922 assertions; the same file also runs 33 named checks.
- Original year suite rerun: four profiles, 1,460 days, 21,345 assertions. It assumes repeated successful performance and is not realistic proof of unlimited gains.
- New seeded year suite: four further profiles, 1,460 days, 160 explicit missed reports, 22,028 assertions; 14/90/180/365-day checkpoints; bounded synthetic performance with plateaus, partial logs, custom work, exclusions, changing gyms/equipment, skipped cardio, illness, long gaps and availability changes.
- Browser suite: 28 workflow groups, no uncaught page errors. Real Chromium at 393×852 with touch/mobile emulation and additional width checks at 320×568. Includes custom/quick work, pain, alternatives, gym availability, cardio completion, timer/draft refresh, backups, restore, storage failure, reset and sharing.
- Real worker tests use a localhost origin: 0.24.0 → 0.25.0, interrupted install/offline fallback and another update to a synthetic 0.26.0 fixture. The fixture is never published. Player records persist through upgrades. Both document and engine match after offline reload.
- Calendar regressions run under Europe/London and Pacific/Auckland, including UK DST dates and year rollover. These do not emulate all iOS timezone/background transitions.
- 10,000-record history timing is recorded separately. Container timings are not iPhone performance or low-memory measurements.

The deliverable evidence bundle contains exact results, scripts, fixtures, screenshots, deployment verification and source hashes. Deployment verification belongs to the return handover after publication; local tests alone are not evidence of a live release.

## Research review

The eight user-facing research entries were checked against primary publication records for author/topic correspondence. They cover sports-nutrition reviews/position statements, protein supplementation, athletic weight-loss context, the repetition continuum and failure versus non-failure. The newer Pelland volume meta-regression and RIR-methodology review were also checked. The older volume reference at PMID 27433992 could not be independently retrieved in this audit and remains an explicit source-verification limitation.

Numerical scheduler scores, streak limits, fractional set estimates, the two-session progression threshold and 14-day cardio learning threshold are app policies. Research does not validate those exact thresholds or this app's effectiveness. Meal timing, contest-preparation and elite-athlete results should retain their stated population limitations. No new automatic diet restriction, body-fat inference or clinical diagnosis was added.

## Outstanding acceptance and limitations

Physical iPhone 15/Safari/home-screen acceptance, OS eviction, low-memory behaviour, keyboard interactions and actual background timer behaviour remain unverified. Chromium emulation does not establish those outcomes. Existing weekly schedules select whole templates, do not pool entire missed sessions and expire at Sunday; fixed days are never expanded. Legacy history-only completion has unavoidable source ambiguity when the old data contains no session identity.

Programme scoring still uses heuristic muscle coverage/adjacent-session overlap; it does not optimise individual physiological recovery. Low-memory storage eviction is governed by the browser. Export backups regularly. This release is 0.25.0, not a stable 1.0 certification.

## iPhone acceptance

1. Export your existing backup; record a recognisable history entry. Open Settings → Check for updates while online. Confirm 0.25.0 and unchanged profile/history.
2. On a scheduled day, report a missed workout with Time and fixed days. Confirm remaining strength dates use only your usual days. Change availability to flexible and inspect the revised week in Today, Train and Coach.
3. Preview a future adjusted day. Confirm Start is disabled. On its scheduled day, start and complete a set; save or discard intentionally. Check that a completed moved template is not offered again after returning to the normal schedule.
4. In a disposable test profile/backup, report Ill. Confirm rest/no cardio; explicitly reassess recovery and confirm the current flag clears while the lighter-return guidance remains conservative.
5. Save a custom or quick exercise and verify the planned template is not marked complete solely because it shares the date.
6. Reopen in airplane mode. Confirm 0.25.0, workout access, saved records and a draft survive. Reconnect, save a test session, reopen and confirm persistence.
7. Check walkthrough arrows, do-not-show-again, keyboard entry, timer pause/resume after backgrounding and backup restore using a disposable test profile. Do not full-reset your real profile for testing.
