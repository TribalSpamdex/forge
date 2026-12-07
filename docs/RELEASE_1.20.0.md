# FORGE V1.20.0

## Using the update

| Where | What changed |
| --- | --- |
| Train | Choose an exercise alternative for one workout or keep it for that slot until the end of the current block. Review or remove saved choices in Train. |
| Train → Ready-made programmes | Preview seven programmes covering two to five days. Each preview honours your gym equipment, muscle exclusions and weights-session time. Applying it adds reusable routines to My Workouts and sets your weekly schedule. Previously saved routines and individually scheduled weeks are retained. |
| Settings | Enter the actual dumbbells, barbell totals or stack settings available at each gym. Individual exercises can override the equipment list in Weight progression settings. |
| Settings → Exercise library | Create a named exercise from a matching movement. Choose the equipment and how you log resistance. Each custom exercise has its own load history at its gym. |
| Exercise library → Technique videos | Play any of 25 demonstrations. Matching movement guides also include a player. Use Save videos offline before a gym session with poor reception. The complete download is approximately 4.5 MB. |
| Progress and Weekly report | See direct and assisting sets for the front, side and rear delts. Counts use completed working sets. |

## Coaching and reliability

- Assisted pull-ups, dips and other counterweighted lifts progress toward less assistance. Recovery recommendations use more assistance. Personal bests, progress trends and load-volume reports recognise what the machine setting means. Reps and working sets still count.
- Quick Workout honours a rest or illness check-in with every cardio preference.
- A valid weight, rep count or RIR entry is saved as you type. A set remains incomplete until you mark it done.
- A partner can share a custom movement while keeping independent weight recommendations and equipment settings.
- An upgrade keeps completed records. Recheck prefilled assisted-machine weights if you reopen an unfinished workout from an older release.

## Verification

The automated checks cover exact machine settings, progression and recovery in both loading directions, gym switches, equipment replacement, 52 weeks of changing conditions, programme selection, recurring swaps and their expiry, backup restore for two athletes, and upgrading from V1.19.0. Mobile Chromium and WebKit cover returning from Fuel, reopening with the origin disconnected and partial video requests. Chromium also covers freezing, resuming and cached video playback. Use the FORGE_BROWSER=webkit environment setting to repeat the WebKit equipment and programme browser audit. The checked-in browser and population simulations use synthetic athletes. Installed iPhone behaviour needs a physical device.

The 365-day simulation covered 1,000 synthetic athletes, 179,862 strength sessions, 8,205 missed workouts and 7,538 completed deloads. It passed 2,614,154 assertions. The two-athlete legacy backup test retained all 501 session summaries and coaching history after exceeding the test device’s original storage quota.

[Demonstration credits and usage terms](../assets/technique/README.md)
