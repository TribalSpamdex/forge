# Optional partner workouts

Settings → Partner workout enables a second independent athlete on this device. Add a new person, or import their partner update. Switch people above the normal screens, including while either person has a saved workout draft. Each athlete keeps their own programme, recovery, loads, goals, equipment, history, cardio and timer. Training together does not force identical prescriptions.

For two existing phones, each owner enables partner mode and shares their own update. Each imports the other's file. Do not create a duplicate new profile for somebody already using FORGE. If you log your partner's training on your phone, share that person's update back to their phone.

Updates contain one named athlete's completed records and settings. They exclude unsaved workouts and routine builders. There is no server, automatic sync or background sharing. File sharing uses the device share sheet when available, with a JSON download fallback. Files contain personal training information; choose the recipient yourself.

Import always previews the named athlete and the target profile. It replaces that person's completed records/settings only after explicit acceptance; it never combines two people's histories or silently resolves concurrent edits. Keep local data or cancel if both phones were edited. Finish/discard that person's draft before replacing their records. Repeated and older imported transfers are rejected; timestamps are ordering hints, not proof of which independent edits are correct. Names are never used as identity keys.

Turning partner mode off hides the second athlete and preserves their data. Re-enable to resume. Backups include both athletes, drafts and transfer receipts. Full reset explicitly deletes both; old single-person backups remain supported. A partner update is not a full backup.

Storage remains a single atomic local record under the existing key. Profile changes swap the active athlete with one isolated inactive snapshot. Failed writes leave the original record intact. Writes check for changes since the tab last read or saved its record and reject stale saves. This is not simultaneous collaborative editing; use one open FORGE tab per device. Existing single-person users get no partner UI until they opt in.

V1.2.1: Use partner's exercises starts an explicit custom session from today's partner draft or completed-session IDs. Movements stay aligned, with each athlete's own loads, sets and recovery. Moderate soreness lowers workload; severe soreness, pain or exclusions skip a named movement without substitution. Existing drafts offer Make remaining work lighter without changing completed sets.
