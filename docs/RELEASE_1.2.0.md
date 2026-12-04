# FORGE V1.2.0 — optional partner workouts

Partner workout in Settings enables two separate athlete profiles on one device. Add a new partner and configure their profile, or import an existing FORGE user's update. The person selector switches the entire coaching context, including equipment, recovery, history, cardio, draft workout and timer. Solo mode remains the default. Turning partner mode off preserves the second profile.

Share between partners exports only the selected athlete's completed records/settings as a named JSON update. On supported devices it offers native file sharing; otherwise it downloads the update to send manually. Unsaved workouts and routine builders remain local. Both people can exchange their own updates between two phones, and training logged for a partner can be sent back to that person's phone.

Import requires a preview, a named target and explicit confirmation. Matching uses stable athlete IDs, not names. The app rejects invalid, nested, previously imported and older received transfers; it blocks replacement while the target has a workout or routine draft. A different identity requires explicit replacement of the saved partner. Independent edits are not merged. Export backups of both phones and choose which snapshot to retain if both were changed. Full backup/restore covers both profiles and drafts. Full reset explicitly warns that it deletes both people.

The existing storage key/schema and single-person backups remain supported. Paired changes use one atomic local-storage write and retain the original state on failure. Every storage write now checks for a stale tab before saving. This detects changes since that tab's last successful read/write, not simultaneous collaborative editing. Use one open FORGE tab per device.

Validation on Linux Chromium, with synthetic data only:

- 19 engine/regression test files passed.
- 38 existing browser workflow checks passed, including upgrade from V1.1.2, failed/interrupted updates, cache retention and a new two-profile installed-offline reload/switch check.
- 16 partner browser checks passed across isolated phone contexts: real download/file input, two-phone profile exchange, separate drafts/loads/feedback/timers, returning a partner workout to its owner, import preview/confirmation/cancel, older/repeated/malformed transfers, write failures, both-person backup round trip, new-person setup, stale-tab rejection and 320/393-pixel layout.
- Inline script syntax and git whitespace checks passed. Version markers in document, engine and service worker all read 1.2.0. No additional offline asset or runtime dependency.

Physical iPhone/Safari share-sheet behavior remains an owner acceptance check. Chromium does not establish iOS OS-level file handling or background suspension. Coaching algorithms were not changed; each person retains individual prescriptions. No backend, account, paid API or recurring service was added.
