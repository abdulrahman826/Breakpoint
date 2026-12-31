# Learning library for 17 machines

[Download the offline edition](https://github.com/abdulrahman826/Breakpoint/releases/download/v0.5.1-learning/Breakpoint-Learning.zip). Extract the entire folder and open **study.html** in Chrome. The library opens without a server. The original diagnostic workbench remains in index.html. In that workbench, choose Open learning course for the selected machine or browse all courses from Library.

[Library](references/library-home.png) · [Split AC](references/library-ac.png) · [Motor calculation](references/library-worked.png) · [Guided practice](references/library-guided.png) · [Diagnosis](references/library-evidence.png) · [Assessment](references/library-report.png) · [Small screen](references/library-phone.png)

## What changed

The gearbox course was approved for expansion. It keeps its original gear diagrams, tracing, assembly challenge and motion calculations. The other sixteen courses use the same navigation, progression, explanations, attempts and reporting with content specific to each system. There are 17 machines because the motorcycle clutch and four-stroke motorcycle engine have separate courses. Both remain available. The induction motor in the learning library uses the detailed classroom model.

| Family | Courses | Example problems |
| --- | --- | --- |
| Power and drive | Planetary gearbox, induction motor, motorcycle clutch, motorcycle engine, diesel power unit | Speed reduction, slip, torque transfer, crank turns, fuel use |
| Fluids and climate | Centrifugal pump, split air conditioner, hydraulic cylinder, piston compressor | Water delivery, cooling energy, pressure and force, free air |
| Electrical and renewables | Dry-type transformer, solar module, wind turbine, EV battery pack | Turns and voltage, power, generation, stored energy |
| Manufacturing and flight | Centre lathe, CNC milling machine, industrial robot, turbofan engine | Tool travel, feed, positioning and throughput, airflow |

## Walk through a course

1. Pick a machine. Start Learn, open Course and choose Foundation, Engineering or Advanced. Help me choose offers a suggested starting point. There are seven chapters and fifteen pages in each course. The new courses introduce the job, explain a principle, connect four study points, trace their functions, work a numerical example, compare design limits and examine five faults.
2. Change the input on the calculator and predict a consequence. The numerical examples assume fixed rates. They illustrate a relationship and do not drive a physics simulation. Open the word guide for part names and short definitions. Save an explanation in your own words.
3. Open Explore for searchable parts, selection and isolation. The underlying assets vary. Where the model combines components, a lesson can describe an internal function as concept only. Use the named choices for those questions. For example the robot has a single selectable arm group. The gearbox, AC, motor and four-stroke engine have detailed assemblies. Other models retain their existing geometry and supported motion. No new CAD models were authored.
4. In Practice, watch an example, try with help and then try independently. The new courses cover component identification, functions, predictions, calculations and evidence. Practice records are separate from assessment marks. The teaching rationale and studies are in [research](05-research.md) and the [gearbox course](09-gearbox-course.md).
5. In Diagnose, compare recorded readings with healthy references or select Challenge. Collect at least two observations including relevant evidence. Pick a cause, service group and confidence, simulate the repair, verify and reflect. Only one diagnosis can be active per learner. If another machine has an open case, resume it or end it first. The classic workshop keeps the original multi-step pump and clutch repairs. Their introductory course versions use a single service group and recorded evidence.
6. In Assess, answer ten questions. Two checks share credit in the investigation question. Flags, drafts, written reasoning, reports, revision links, optional time limits and section weights follow the gearbox design. The instructor can assign an activity to a local learner, present a component, annotate, ask questions and comment on completed work. Explanations require human review. This is a local classroom tool, without remote accounts or proctoring.

## Implementation and data

- [Build](../build.mjs) prepares the classic and classroom catalogs. [Library packaging](../classroom/academy.mjs) joins the detailed machines with the other assets, validates case IDs and generates study.html, study.css, study-data.js and study.js. Reuse the root models, views, fonts, Credits.txt, studios and classic entry files. The motor and engine preview PNGs were rendered from the classroom geometry.
- [Startup](../src/academy/start.ts) selects a catalog entry by machine ID before loading the course controller. The landing page lists the whole catalog. Only the selected machine is instantiated. The [viewer adapter](../src/academy/viewer.ts) reuses the workbench renderer. Gearbox uses its dedicated scene. Keep the dynamic import order so the exam reads the selected catalog entry.
- [Topics](../src/academy/topics.ts) contains the working principle, components, limits, change prediction and rates. [Examples](../src/academy/examples.ts) supplies opening examples, terms and explanations. [Teaching material](../src/academy/material.ts) maps these and diagnostic evidence to pages, practice and question keys. The controller is shared in [app.ts](../src/gearbox/app.ts) and grading in [exam.ts](../src/gearbox/exam.ts). The first two assessment items preserve the component order for 3D selection. Question nine supports variable numbers of candidate tests.
- [History](../src/history.ts) uses breakpoint.academy.v1 for the complete course collection. Scores, drafts, feedback and assignments are indexed by learner and machine. One profile can hold 150 diagnosis records and ten recent assessment reports per machine. Profiles in older editions keep their own keys and are not automatically imported. Use one tab, the same browser and the same extracted location. Export JSON before moving files. Blocked storage permits session-only work. Changing machines navigates to another page, which requires working local storage to retain results.
- Future maintainers should version the paper format before changing question order or keys. Retained reports reconstruct questions from the stored case and level. Preserve the existing storage validation and case replay checks. Do not interpret automated correctness as measured learning improvement.

## Reproduce and verify

Run npm ci, npm run gearbox, npm run typecheck, npm run lint, npm test, npm run e2e, npm run responsive and npm run test:gearbox. For the classroom suite run node classroom/previews.cjs then npm run test:demo. Use npm run test:academy for the new library. Run browser suites sequentially to avoid several software renderers competing for resources.

[Content checks](../classroom/check-academy.cjs) verify the 85 service paths and 255 case and level combinations, including answer keys, source pages and blank, partial and full marks. [Browser checks](../classroom/academy.cjs) exercise offline use, storage, draft recovery, attempts, machine switching, static fallback, viewports and 3D controls. [Portable checks](../classroom/portable-academy.cjs) accept a folder argument and independently answer an advanced AC paper, verify instructor feedback isolation and open motor exercises.

For release, keep guide.html, study.html, study-data.js, study.css, study.js, index.html, app.js, catalog.js, style.css, gearbox.html, ac.html, Credits.txt, mono.woff2, inter.woff2, models and views together. Exclude generated test bundles and temporary directories. Test the extracted copy. Verify archive digests against the release assets.

## Guide and workflow regression checks

The [offline guide](../guide.html) covers first use, profiles, all five activities, reports, instructors, both studios, the classic workshop and troubleshooting. It opens from How to use in the library, the profile menu or classic help. Keep guide.html beside study.html. The downloadable guide works by itself. Use Ctrl+F for a feature or Ctrl+P for print.

[Workflow regression checks](../classroom/workflows.cjs) cover saved reflection drafts, navigation after edits, reversed completion order, independent assignment isolation, restoring the diagnosis page and selected service group, handling invalid numeric answers, export and switching learner. [Navigation checks](../classroom/navigation.cjs) cover guide links and layout, studio round trips, drawings and prompts, reduced motion after a reload, focus and filtering. Both scripts accept an extracted package folder as an argument. They are part of npm run test:academy. Run node ac/check.cjs and node planetary/check.cjs for classic studio coverage.

The existing profile format is retained. Optional strings reflectionDraft, serviceGroup, casePage and reducedMotion are scoped by learner and machine. Completing or discarding a diagnosis clears its draft choices. Editing a saved reflection preserves the previously submitted explanation for instructor review until Save and compare is clicked again. Invalid numbers are flagged during review and earn no marks. A scheduled assessment no longer preselects its fault on the diagnosis screen. This does not secure a local classroom app against deliberate inspection.

## Remaining validation

Observe beginners and experienced students using the courses without coaching. Have instructors check the subject matter, worked examples and test difficulty. Test real phones and lower-memory hardware. Browser viewport tests and software-rendered WebGL do not establish performance on physical devices. Assessments are for learning and review. All service steps are simulated.
