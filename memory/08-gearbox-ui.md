# Planetary gearbox interface preview

The owner requested a gearbox review before changing other machines. The new interface runs in its own folder. Keep the original library and four-machine classroom paths intact. Start by checking current branches, local modifications, the release and the live screens. Read [the original design](04-interface.md), [classroom implementation](07-classroom.md) and [research](05-research.md) together.

## Reproduce the build

Use Node 24, the lockfile and desktop Chrome. Run these commands in a fresh checkout.

```sh
npm ci
npm run gearbox
npm run typecheck
npm run lint
npm test
node planetary/mechanics.cjs
npm run test:gearbox
```

Open dist/gearbox-preview/index.html. Keep the files together when extracting. For fast iterations after a full build, run node gearbox-preview/build.cjs. Rebuild the full catalogue when case data or the studio changes. The classroom and original builds remain available through npm run demo and npm run build. The gearbox preview includes the standalone bearing and CAD studio. Its return link leads back into Explore.

## Learning design

- [Home](references/gearbox-home.png) combines the machine overview and one primary next action. A saved case takes priority over a local assignment. A returning learner can resume a lesson step. The activity cards stay accessible. The four-machine catalogue does not appear here.
- [Learn](references/gearbox-learn.png) introduces sun, planets, ring and carrier separately. The camera turns to the back for the carrier. Adjacent labels, selection emphasis and a short task reduce visual searching. Students adjust explanation depth without changing machines. [Mayer on pre-training](https://www.cambridge.org/core/books/abs/multimedia-learning/pretraining-principle/01791D57F5D4164251269E6DF56A8BF1), [Richter et al. on signalling](https://www.sciencedirect.com/science/article/pii/S1747938X15000664) and [Ginns on spatial contiguity](https://www.sciencedirect.com/science/article/pii/S0959475206000806) informed these choices. [Cowan on working memory](https://pmc.ncbi.nlm.nih.gov/articles/PMC2864034/) motivates managing complexity. Four parts describe this particular gear train. There is no universal four-control rule.
- [Experiment](references/gearbox-speed.png) follows a prediction. The ring is fixed. Each three turns of the 48-tooth sun produce one turn of the carrier. Blue paths indicate angular travel of the sun and a pin. The speed slider controls input rpm. Normal playback runs at one tenth real speed and quarter speed runs at one fortieth. Changing the tooth count in the comparison calculator leaves the actual model unchanged. A written explanation is compared with an example. It is never automatically graded. [Segmenting review](https://maria-wirzberger.de/wp-content/uploads/2019/01/Rey2019_Article_AMeta-analysisOfTheSegmentingE.pdf) informed the steps.
- [Explore](references/gearbox-explore.png) uses the same 186 items. Exterior, X-ray, section, mechanism and exploded views share one instance. Search numbers and names, filter by group, isolate, reset and open the studio. The slider gives direct control over staged separation. The explosion button animates the same path. Reduce motion in profile settings or via the OS.
- [Practice](references/gearbox-assembly.png) hides labels for retrieval, then lets students fit the carrier with pins, planets, sun and ring to the working positions. It is one simplified exercise. There are no workshop tolerances, fastener sequences or validated service dependencies. The comparison switches a single rendered model between healthy and chipped-tooth conditions. A pulse represents impacts at a fixed ring location. The tooth geometry and sound do not change. [Classroom retrieval review](https://eric.ed.gov/?id=EJ1319572).
- [Diagnosis](references/gearbox-evidence.png) pins the complaint above the test list. The student needs at least two observations, a likely cause, a selected service group and confidence. Recheck and reflect before finishing. Practice allows a hint. Challenge hides healthy references. Assessment removes hints and withholds references until the report. Reports split the test strategy score from retries, confidence and help. The local app does not secure exams or hide instructor tools behind authentication.
- [Instructor](references/gearbox-instructor.png) supports component presentation, a question with a reveal button, frozen freehand annotations and local assignment of one of five cases. Use the profile menu to create learners first. Assign an activity to the chosen local profile, then switch to that profile on this device. An assignment is a starting point and can be overridden. A multi-device roster, server sync and remote grading are outside this preview.
- [Phone](references/gearbox-phone.png) keeps the model above a resizable panel. Tap or drag its grip to expand. The view selector moves to the panel on narrow displays. Full view is available from the canvas tools. Browser emulation cannot measure touch accuracy, thermals or GPU performance on real phones.

## File map and invariants

[Build](../gearbox-preview/build.cjs) filters the generated catalogue to the gearbox, packages local fonts, credits, static fallback and studio, and bundles the new entry point with esbuild. [Markup](../gearbox-preview/index.html) provides a persistent canvas, annotation surface and dialog. [Style](../gearbox-preview/style.css) uses Inter and IBM Plex Mono with navy ink, pale blue surfaces and orange emphasis. [Controller](../src/gearbox/app.ts) owns screen transitions, lessons, challenges, assessments, reports and annotations. [Content](../src/gearbox/content.ts) holds explanatory levels, cues, retrieval prompts and classroom questions. [Scene](../src/gearbox/scene.ts) uses [assembly](../assembly.js) and [procedural geometry](../planetary/model.js). No new external machinery assets were added.

Preserve the key order. The ring is 106, sun 107, carrier 108, planets 109/135/161 and pins 110/136/162. Selection and part fitting depend on these numbers. The case engine uses service groups instead. Re-run both geometry and [offline browser checks](../gearbox-preview/test.cjs) after changing either mapping.

[History](../src/history.ts) reserves breakpoint.gearbox.v1 for a one-gearbox catalogue. Confirm isolation before ever changing catalogue membership. The per-profile gearbox lesson log stores step, level, first completed attempts, later-day retrieval checks, assignment settings and saved explanation. Active diagnostic sessions and completed attempts use the existing validated records. Closing the app loses temporary drawings, camera state, unfinished practice rounds and unsaved explanations. Profiles live in this browser at this file location. Reports are JSON exports. Keep actual learner data out of git.

## Review before propagation

Ask a novice to find the sun, show one carrier turn, fit the core groups, locate a fixed knock and explain how the evidence rules out a moving defect. Observe unaided task success, use of hints and delayed recall. Ask a teacher to assign a case without revealing its title. Review on physical phones, with keyboard and screen reader users, and with an instructor for mechanical accuracy. Research informs the design. Learning gains in Breakpoint remain unmeasured. Wait for owner feedback before adapting any other machine.
