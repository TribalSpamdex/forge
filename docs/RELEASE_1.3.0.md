# FORGE V1.3.0 — illustrated stretching library

A Stretching button now sits at the top right immediately before Settings. The browser follows muscle group → stretch/mobility list → illustrated how-to, with back controls and Return to workout when a draft exists. All 11 training muscle groups are covered, plus neck, hip flexors and inner thighs: 28 distinct options across 14 groups. Groups excluded from weights remain available here.

Each entry contains an original schematic position illustration, three concise steps, a gentle hold/repetition example, equipment and a form cue. Source links are visible in Guidance & source. Instructions are independently worded from the reviewed references below. Illustrations were drawn for FORGE, not copied from clinical publications. These simple setup guides are not anatomical measurements, a universal ranking of the best stretches or a personalised rehabilitation programme. Mobility options are labelled separately from static holds. Seated variants and unspecified hold times are conservative presentation choices, not source-prescribed treatment schedules.

The library encourages warming up, mild tension, normal breathing and no bouncing, with stopping for pain or neurological symptoms. It makes no claim to cure soreness, guarantee injury prevention or accelerate muscle growth. People following a rehabilitation plan should follow their clinician's instructions. Source links need internet; the entire local library and vector illustrations work offline.

Browsing is read-only: no training, cardio, introduction or recovery credit is added, and drafts/timers and both partner profiles remain intact. The storage key/schema and coaching algorithms are unchanged. The compact walkthrough mentions the new header control without adding another page.

A new versioned stretches.js asset joins the atomic offline shell. The worker verifies its version before activation. Browser tests cover both a missing asset and a wrong-version asset retaining the old offline release, followed by a successful upgrade from 1.2.2 and offline illustration/instruction rendering. Baseline browser fixtures now include the optional module when the selected baseline contains it. Two source-extraction test harnesses now find the inline application script independently of the external-script order.

Validation includes the complete regression suite; every group, entry, image, source and back path through rendered controls; 320/393px layouts; excluded groups; draft/timer preservation; original illustration review; and existing partner/upgrade/offline workflows. Tests use synthetic data in Linux Chromium. Physical Safari and expert clinical review of the authored illustrations remain separate checks.

## Reviewed source register

Reviewed 4 December 2026. Linked material informs individual movements, not wholesale adoption of rehabilitation programmes. NHS and AAOS treatment frequencies are not applied as general workout prescriptions.

- [NHS · Sitting exercises](https://www.nhs.uk/live-well/exercise/sitting-exercises/)
- [NHS · Flexibility exercises](https://www.nhs.uk/live-well/exercise/flexibility-exercises/)
- [NHS · Stretching after exercise](https://www.nhs.uk/live-well/exercise/how-to-stretch-after-exercising/)
- [ACE · Standing chest stretch](https://www.acefitness.org/resources/everyone/exercise-library/209/standing-chest-stretch/)
- [ACE · Kneeling lat stretch](https://www.acefitness.org/resources/everyone/exercise-library/141/kneeling-lat-stretch-w-bench/)
- [ACE · Overhead triceps stretch](https://www.acefitness.org/resources/everyone/exercise-library/174/overhead-triceps-stretch/)
- [ACE · Seated biceps stretch](https://www.acefitness.org/resources/everyone/exercise-library/208/seated-bent-knee-biceps-stretch/)
- [ColumbiaDoctors · Biceps stretch](https://www.columbiadoctors.org/health-library/multimedia/biceps-stretch/)
- [AAOS · Shoulder conditioning](https://www.orthoinfo.org/bodypart/shoulder/rotator-cuff-and-shoulder-conditioning-program/)
- [AAOS · Wrist stretches](https://www.orthoinfo.org/globalassets/pdfs/2022-therapeutic-exercise-program-for-epicondylitis.pdf)
- [AAOS · Spine conditioning](https://www.orthoinfo.org/bodypart/back/spine-conditioning-program/)
- [AAOS · Hip conditioning](https://www.orthoinfo.org/bodypart/hip-thigh/hip-conditioning-program/)
- [Cambridge University Hospitals · Hip stretches](https://www.cuh.nhs.uk/patient-information/stretches-for-the-hip/)
- [Torbay and South Devon NHS · Gentle stretches](https://www.torbayandsouthdevon.nhs.uk/uploads/stretches.pdf)
- [Royal Orthopaedic Hospital · Calf stretching](https://roh.nhs.uk/services-information/foot-and-ankle/calf-stretching)
- [South Tees NHS · Half-kneeling hip stretch](https://www.southtees.nhs.uk/resources/hip-stretch-in-half-kneeling/)
