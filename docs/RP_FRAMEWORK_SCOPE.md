# FORGE: complete RP-informed training framework

Product direction recorded 3 December 2026 from Ben's request: retain FORGE's current black/deep-red design and implement a coherent coaching approach covering RP's publicly documented hypertrophy framework.

This document expands the development scope. It does not mark the features below as implemented, tested or live. The existing V1.1.0 candidate remains a foundation, not an RP-equivalent finished product. All runtime tests previously recorded apply to the audited source commit d9e655615915d523c6d895fa28013a5cd838cdb3; this change is documentation only.

## Implementation update — familiarisation and complete blocks

The runtime now includes a two-week familiarisation phase, day-15 build entry, planned lighter weeks, early recovery and extension controls, multi-signal volume trials, bounded rep fallback, learned same-volume frequency redistribution, matched block outcomes and next-block starting-dose previews. All remain subject to explicit safety, user constraints and uncertainty. The original scope rows below document the starting gaps; final verification and deployment claims belong to the exact release return, not this planning file. No claim of identical proprietary RP calculations is made.

## Product requirements

Keep the independent local/offline engine, zero running costs, iPhone-first controls, saved player data, custom workouts, exercise availability, missed-day handling and cardio. Preserve the first 14-day observation gate requested by Ben. Build original FORGE rules informed by public training explanations and primary research. Exact equivalence to unpublished internal RP algorithms cannot be verified.

| Area | Required behaviour | Current candidate and remaining work |
| --- | --- | --- |
| Specificity and individualisation | Build around the selected goal, experience, priorities, excluded muscles, schedule, equipment and time. A hypertrophy emphasis must still honour the owner's other constraints. | Existing profile/planning foundation. Audit all constraints across the expanded workflow. |
| Programme and block creation | Offer coach-built structure and user-created routines; show the block's objective, starting dose, planned review and expected lighter phase. Allow deliberate repetition of a successful block. | Existing generated/custom workouts and phase engine. Explicit block setup, preview, completion and repeat workflow remains. |
| Productive starting dose and landmarks | Start from a conservative or previously tolerated dose. Learn contextual observations per muscle; distinguish maintenance from growth proxies. Unknown physiological MV/MEV/MAV/MRV stays unknown. | Observed ranges and provisional recovery concerns exist. Further context-conditioned reasoning remains. Never invent a physiological threshold to fill a field. |
| Progressive overload | Coordinate repetitions, smallest feasible load increments, set count and effort. Use rep progression when the next equipment increment is impractical. Show the next prescription and its reason. | Existing conservative load guidance. Review rep-based fallback and all progression paths as one policy. |
| Feedback-driven set progression | After the baseline, consider a small dose trial when comparable performance and recovery support it and repeated workload/stimulus evidence suggests unused capacity. Retain productive volume when appropriate. Reduce work when recovery/performance deteriorate. | Candidate additions require repeated plateau. This is stricter than RP's published approach and must be revisited with tests; low pump alone must never mandate extra work. |
| Effort across a mesocycle | Begin with appropriate reserve, consider closer-to-failure work when experience, exercise suitability, reliable effort logging and recovery support it, then reduce effort for recovery. | Candidate uses conservative 3–4 / 2–3 / 4+ RIR phases. Further individual effort progression is planned; failure is never compulsory. |
| Local and systemic fatigue | Track muscle-specific readiness and wider recovery context. Use local reductions when appropriate and a whole-body lighter phase when warranted. Account for manual work and cardio. | Existing safeguards and recovery phases. Extend coverage without counting each fatigue signal as a separate reduction. |
| Frequency and stimulus/recovery timing | Learn response to actual gaps between exposures; redistribute tolerated weekly volume across feasible chosen days before adding workload. Explain infeasible allocations. | Matched spacing observations and advice exist. Automatic constrained redistribution remains a major implementation item. |
| Exercise selection, order and SFR | Prioritise the chosen muscles and suitable movements. Retain repeatable, progressing, tolerable exercises. Review setup, range of motion, rest and effort before replacing a stalled movement; pain overrides preference. | Existing selection, alternatives and weak sensation evidence. Broader exercise-quality and ordering audit remains; no fabricated numerical SFR. |
| Deload and return | Make recovery a visible part of a block with a reviewable planned endpoint, allow an earlier lighter phase when needed, and permit evidence-supported extension. Coordinate sets, effort and loads. Preserve usable history. | Candidate recovery is evidence-triggered. Planned block-end deload workflow and policy choices require implementation and research review. Do not deliberately pursue excessive fatigue to discover MRV. |
| Variation, repeat blocks and specialisation | Preserve successful movements across blocks; change exercises, rep ranges or emphasis for a reason. Carry useful performance data into the next block; build priority phases without abandoning maintenance work. | Existing history/preferences and rolling advice. Real block-to-block outcome-led programming and approved specialisation remain. |
| Long-term planning and adherence | Use multiple block outcomes to recommend the next phase, including maintenance or lower-demand periods when appropriate. Adapt to missed sessions, available time, gym changes and recovery. | Durable phase/outcome checkpoints exist; the multi-block planner is presently advisory. More personalised decisions and realistic long-run acceptance are required. |

## Decision policies needing explicit implementation

1. Keep baseline observation, safety, user constraints and missing-data handling above all new adaptations.
2. Replace the plateau-only eligibility assumption with a tested multi-signal capacity decision after baseline; avoid automatic set ladders.
3. Learn muscle-specific tolerated exposure patterns and attempt feasible redistribution before testing a higher dose.
4. Add a complete mesocycle lifecycle: setup, preview, execution, review, recovery, outcome and next-block choice.
5. Integrate rep/load/effort/dose changes so they cannot independently escalate the same prescription.
6. Carry forward successful exercises and starting doses across blocks while allowing justified rep-range, frequency or priority changes.
7. Show a concise explanation: what to do today, what changed, why, and what the next review needs. Use the current visual design.
8. Record evidence and uncertainty internally. Keep physiological measurements separate from software policy estimates.

## Public RP references inspected on 3 December 2026

- Progressions: https://help.rpstrength.com/hc/en-us/articles/43864744488599-Hypertrophy-App-Progressions
- Feedback and autoregulated volume rationale: https://rpstrength.com/blogs/articles/in-defense-of-set-increases-within-the-hypertrophy-mesocycle
- Deload workflow: https://help.rpstrength.com/hc/en-us/articles/45081499825175-Deload-Week
- Building a mesocycle: https://hypertrophy.zendesk.com/hc/en-us/articles/43746811808023-Building-a-Mesocycle
- Completing/repeating a block: https://help.rpstrength.com/hc/en-us/articles/44019834219543-Finished-Mesocycle
- Changing block length: https://help.rpstrength.com/hc/en-us/articles/43549555189399-Change-the-Length-of-Your-Mesocycle
- Exercise order: https://help.rpstrength.com/hc/en-us/articles/43549578923415-Exercise-Order
- Exercise review: https://rpstrength.com/blogs/articles/when-should-you-switch-exercises
- Training hub: https://rpstrength.com/blogs/articles/complete-hypertrophy-training-guide

These pages document RP's published approach, not proof that every claim or implementation rule is scientifically mandatory. Numeric prescriptions, confidence gates and adaptations must identify their research support or be labelled FORGE design choices. Consult primary research before changing physiological claims or training policy.

## Acceptance before claiming a complete framework

For every row above, retain a traceable implementation and tests covering beginners/experienced lifters, four/five days, custom/fixed/flexible schedules, excluded legs, two gyms, manual work, absences, illness and mixed cardio. Demonstrate the prescription through the actual UI, not only a report label.

Include the first 14-day gate, matched performance with low sensation, under-recovery despite high pump, new exercise calibration, oversized equipment increments, feasible/infeasible redistribution, planned/early/extended block endings, lighter-work load/effort/volume agreement, repeated blocks, retained preferences, and realistic multi-year outcomes.

Preserve legacy backups, active drafts, offline updates and player data. Publish only after the expanded software gates pass and the exact deployed commit and assets are verified. Physical iPhone acceptance remains separate.
