# FORGE V1.18.0

## Changes
- Adaptive daily exercise selection and weekly redistribution using severe local soreness, primary/secondary loading, availability, recovery and time limits.
- Safe temporary same-primary substitutions where a sore assisting muscle prevents the planned movement.
- Outstanding original-slot identities tracked in logged work, including swaps and reset templates, to prevent repeated work. Legacy backups remain compatible.
- At most one additional working set per week, after introduction and only when recovery, matched training evidence and low existing direct/equivalent workload support it. No stacked volume trials or escalation in deload/re-entry/systemic fatigue.
- The engine, document, stretching library and worker use matching version markers. The localStorage key and schema are unchanged.

## Evidence before publication
- Candidate 4843b27d: all 27 existing and new test files exercised via isolated JavaScript test harnesses, including multi-year and missed-workout simulations (not a native Node run).
- Candidate b8d9fb92: 570 new adaptive checks passed across 180 varied profile/soreness scenarios, including 274 temporary moved/substituted exercises and a positive extra-set fixture.
- Application-script integration harness: daily/calendar prescriptions matched; legacy backup and new metadata validated; eight synthetic workout records saved and passed backup validation after JSON round trip. Invalid origin rejected.
- These are synthetic software checks. A real Playwright/Chromium run and installed-iPhone update/reopen/partner workflow remain unverified in this environment. This publication is not a claim of full device acceptance or physiological efficacy. The prior V1.17.1 release remains recoverable from Git history.
