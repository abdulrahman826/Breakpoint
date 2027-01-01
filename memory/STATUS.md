# Main application | v0.6.1

[Download Breakpoint.zip](https://github.com/abdulrahman826/Breakpoint/releases/latest/download/Breakpoint.zip). Extract and open Breakpoint/index.html. Both the main application and study.html now open the same learning library. Keep launch.js beside index.html. The local server uses the synchronized Breakpoint-Learning folder. The separate classroom demo retains its own entry point.

build.mjs assembles the demo before wiring src/launch.js into the main entry. Normal visits use location.replace to open study.html with the existing query and fragment. The Classic workbench link uses index.html?classic, and the earlier #ac and #gearbox links keep their original destinations. No learner data is migrated. Preserve the browser, profile, location and port for saved progress.

Run npm run build and node classroom/portable-academy.cjs against dist or pass the extracted Breakpoint directory. Verify the library, direct engine link, Classic, studio returns, and Skip. Classic test suites must opt in through ?classic. Publish the main archive as Breakpoint.zip for the stable download URL.

## Simpler lessons and updated machines

See [the new checkpoint](11-lessons-and-models.md) for Foundation, Skip, and the induction motor and motorcycle engine. The [learning download](https://github.com/abdulrahman826/Breakpoint/releases/tag/v0.6.0-learning) opens at study.html. Use the existing browser profile and origin to retain local progress.

## Previous workflow fixes and feature guide

Open [the current guide](../guide.html) or [see the preview](references/guide-preview.png). [Release v0.5.1](https://github.com/abdulrahman826/Breakpoint/releases/tag/v0.5.1-learning) keeps the 17 courses and existing storage keys. See [workflow regression notes](10-learning-library.md) before editing.

Reproduced and corrected lost draft explanations, missing navigation after editing, gearbox completion in reverse order, discarded service selection on reload, independent case selection appearing in diagnosis and malformed numbers marked answered. Reduced motion follows a learner on a machine including a return from a studio. Studio links route back to the launching edition. Classic practice also offers Inspect in studio after the test list on AC and gearbox. The classic studio test selectors were updated to follow the guide panel.

Validation covered the build, types, lint, core and history checks, library, standalone gearbox, classic offline, responsive and touch workflows, classroom demo, both studios and the guide. The gearbox studio enumerated 186 assembly, 85 gear train, 11 bearing and 142 source CAD IDs. The library checks include 85 diagnostic paths and 255 combinations of case and difficulty. Browser and software WebGL checks do not replace student trials, physical device tests or instructor review.

Breakpoint-Learning.zip SHA-256 is 4e2d9b51ea575f14daa7974552238bb7d908dd1e4cbf72f40ba027c1923b9f53.

# Learning library for 17 machines

The owner approved rollout across the full library. Read [the current course handover](10-learning-library.md) and open study.html from the [v0.5.0 release](https://github.com/abdulrahman826/Breakpoint/releases/tag/v0.5.0-learning). Earlier checkpoints below are historical. Keep the classic workbench, early classroom demo and standalone gearbox available. All new course records share one local library profile, separate from earlier editions.

This checkpoint covers 17 learning paths, 85 diagnostic cases and 255 case and depth combinations. Build, lint, type checking, core tests, history replay, legacy offline and touch tests, responsive checks, classroom and gearbox regression suites passed. The learning library checks cover course navigation, guided practice, diagnosis, saved drafts, grading, instructor feedback, mobile layouts, static fallback and WebGL controls. The extracted ZIP was checked in Chrome offline. A concurrent graphics run exceeded the original navigation timeout. The graphics checks were rerun with more time. Robot camera fitting now samples posed vertices. Physical phone performance, instructor review and student outcomes remain open.

Breakpoint-Learning.zip SHA-256 is 28335057a776445da0e4be5c2e31711a9cc3d197ef7cbe572688637de401bf45.

# Gearbox learning edition ready for owner review

See the [course guide](09-gearbox-course.md) and [v0.4.0 learning edition](https://github.com/abdulrahman826/Breakpoint/releases/tag/v0.4.0-gearbox). Review with beginners and experienced learners before extending changes to other machines. The checkpoints below describe earlier releases.

Build, type checking, lint, core tests, planetary mechanics and the gearbox browser suite passed. The extracted download also passed the offline smoke test. Phone layouts were emulated. Physical device tests and independent subject review remain open.

Breakpoint-Gearbox-Learning.zip SHA-256 is 99a0db4e9e01c7be215bee62289b49198a4afd4622c10cb576f19630f2f389de.

# Gearbox preview ready for owner review

Start with [the gearbox interface handover](08-gearbox-ui.md). The separate [preview release](https://github.com/abdulrahman826/Breakpoint/releases/tag/v0.3.0-gearbox) is for review. Keep the wider rollout paused. The last four-machine baseline is 5092388.

## Verified in this revision

- npm run gearbox built the offline preview. TypeScript, lint, 39 unit checks, the history suite across 80 original cases and the planetary mechanics checks for all 186 parts passed.
- npm run test:gearbox ran the lesson, learner profiles, local assignment, presentation and drawing, part exploration, staged separation, assembly and recall in offline Chrome. It completed all five cases in both practice and assessment, including a failed service retry, and checked storage after reload. It also exercised a static fallback with WebGL disabled.
- Browser layout checks used 1440 by 900, 1024 by 768, 844 by 390, 768 by 1024, 390 by 844 and 320 by 640. Initial mobile label and control overlap was corrected. These are desktop browser viewports.
- node gearbox-preview/portable.cjs with the extracted ZIP folder checked the static files offline, mesh selection, reduced motion, keyboard controls, the CAD studio return path and deleting a disposable profile. ZIP integrity and extracted bytes were checked. Breakpoint-Gearbox.zip SHA-256 is ef17c5cdb8d9966ed26213ea5312b76628565dd97ef1815504a793bdc48f52b4.

## Next decision

Collect the owner's feedback on the gearbox. Then test real phones and observe learners before any broader rollout. The fault comparison is a visual signal on one model. The fitting exercise has four groups. Instructors use local profiles. These limitations and further evaluation questions are covered in the preview guide below.

---

# Classroom demo checkpoint

Read [the classroom build guide](07-classroom.md) first, then inspect the source. The original baseline is documented in 01 to 06. The classroom edition adds four guided lessons, 20 diagnostic cases across four machines and two new procedural assemblies. Its [release](https://github.com/abdulrahman826/Breakpoint/releases/tag/v0.2.0-demo) is separate from the original lab. First handover snapshot is 47c2b23.

## Tested

- npm run demo, npm run typecheck, npm run lint and npm test. All 39 checks passed. The history suite replayed the 80 original scenarios, tested corrupted data, storage failures and concurrent profiles.
- npm run test:demo passed. Mechanical checks sampled 25 angles at three spreads. The browser tests completed 20 cases through verification, checked first-case records after reload, ran every lesson offline, inspected instructor choice and replayed the engine lesson at 390 by 844. Four static previews and lesson paths also ran with WebGL disabled after ZIP extraction.
- Packaged demo SHA-256 is 90177ff301ec7b4611043e684dd7d50ff92bff7c6334711931b43a79a394f47a. Generated screenshots show disposable test profiles only.

## Open work

1. Observe novice and instructor sessions before the planned UI rearrangement. Test on physical budget phones. Current phone checks use desktop Chrome emulation.
2. Have a mechanical instructor review clearances, idealised timing, service targets and fault evidence. Validate learning gains separately. Current order exercises follow energy transfer. Physical assembly prerequisites remain future work.
3. Decide when to promote the motor and engine into the full library. Retain old profiles and the paused motorcycle scope. No global redesign or hosted instructor accounts were requested for this build.

When work resumes, compare this file against git status, release assets and the owner's latest instructions. Update it with the next verified checkpoint.
