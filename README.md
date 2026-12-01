# FORGE 0.25.0

Independent, local fitness coaching app. Open `index.html` through a web server; GitHub Pages serves the installable app at https://tribalspamdex.github.io/forge/.

This release corrects missed-session identity, changing availability, cross-week consecutive-day checks, recovery reassessment, source records for load guidance, backup validation and interrupted PWA updates. Existing `forge.local.v1` records remain on the device. The coach uses transparent heuristics; automated checks do not establish physiological effectiveness or replace physical iPhone acceptance.

Run the complete engine suite with `node tests/run-all.cjs`. It writes new timestamped results when `FORGE_EVIDENCE` is set. The original yearly simulation still assumes repeated successful performance; the missed-session simulation adds four seeded trajectories, bounded performance, plateaus, fixed/flexible misses, recovery, exclusions, equipment changes and custom work, with 14/90/180/365-day checkpoints.

For the browser suite, install Playwright and Chromium (`npm install --no-save playwright` and `npx playwright install chromium`), then run `node tests/browser-audit.cjs`. Set `FORGE_CHROME` for an existing Chromium binary, `FORGE_PLAYWRIGHT` for an external Playwright package, and `FORGE_EVIDENCE` for the output folder. It creates synthetic profiles only, builds the V0.24.0 fixture from Git history, and tests actual worker upgrades on localhost. The V0.26.0 shell in this test is a synthetic fixture, not a published release. Headless Chromium tests do not verify Safari, iOS home-screen installation or OS background behaviour.
