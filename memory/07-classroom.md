# Classroom edition | Reproduction notes

Run npm ci and npm run demo from the fresh repository root with Node 24, npm and Chrome installed. Open dist/demo/index.html. The generated files run from disk. For classroom distribution, copy only dist/demo into a folder named Breakpoint-Demo and archive that folder. Use the same path and browser to retain local profiles. A new agent should run npm run test:demo before edits.

## How the variants fit together

- [build.mjs](../build.mjs) generates the full library first. Its 16 machines and 80 cases log belongs to that step. With --demo, [catalog.mjs](../classroom/catalog.mjs) clones gearbox, AC and motor, then introduces engine. This step reuses caseFrom and validate, verifies every case has a visible service mapping and calculates detailCount from the assemblies. The two studios are standalone HTML bundles. No external GLBs are required in the classroom folder.
- [previews.cjs](../classroom/previews.cjs) opens the local demo offline in headless Chrome and captures the new previews from the live canvas. Use [motor](references/motor-open.png), [engine](references/engine-open.png), [lesson](references/engine-lesson.png) and [phone](references/mobile-lesson.png) for visual comparison.
- [src/main.ts](../src/main.ts) recognises the demo by the engine entry in the catalogue. The demo exposes Guide, Learn and Parts. The original library uses Guide and Parts. Deep links are #gearbox, #ac, #motor and #engine. Active diagnostic sessions take precedence on reload. If engine is ever promoted into the full library, introduce an explicit edition flag first. Preserve both storage namespaces and provide migration tests.
- [src/history.ts](../src/history.ts) uses breakpoint.classroom.v1 for this demo and breakpoint.history.v1 for the baseline. The guided lesson records the first completed result on each check and the latest saved reflection per machine. Learner export includes these entries. Progress shows them separately from diagnostic records. Intermediate lesson steps and unsaved text are temporary.

## Teaching assemblies

The new geometry is original procedural Three.js code. No third-party motor or engine meshes are redistributed as the new models. See [model references and formulae](03-models.md). The old motor and clutch remain only in the full library. The current engine includes primary drive and an engaged clutch. The full motorcycle remains paused.

[models.js](../classroom/models.js) owns the shared part factory and motor geometry. Each part has a base position, displacement vector, stage, motion callback and optional cover flag. Do not reorder entries casually. The index determines the picking key. Group keys are the durable diagnostic targets. Check for multiple surfaces with the same picking ID. All transforms are recomputed from the phase and normalised separation on every update. Different materials on a part are cloned once so tinting does not affect neighbours.

| Assembly | Selectable items | Meaning of the motion |
|---|---:|---|
| Planetary gearbox | 186 | Fixed ring, sun input, carrier follows at one third speed |
| Split AC | 111 | Normalised outdoor fan speed relative to the other mechanisms |
| Induction motor | 76 | 75 physical items or groups and an orange field marker. Shaft speed equals field speed times one minus slip |
| Motorcycle engine | 65 | Crank drives the slider, valves follow a simplified 720° cycle, cam and driven clutch each rotate at half speed |

The motor uses 18 illustrative coils and 24 cage bars. Coil routes, field marker, clearances, fasteners and bearing details are schematic. The [engine](../classroom/engine.js) uses a vertical cylinder with the crank along Z. A split liner opens the chamber. A projection of the rod onto Y gives the wrist height. Springs compress with valve travel. The timing chain is a stationary representation of the path. The primary gears use simplified teeth. The clutch stays engaged. Combustion, oil pressure, airflow and heat transfer are not solved. A service action updates a group and a simulated test result. It does not physically repair geometry.

## Learning journey and checks

[learn.ts](../src/learn.ts) contains the route names, questions, reference explanations, display calculations and lesson panel. Coordinate any mesh rename with this file and viewer label prefixes. The state transitions in main.ts restore normal labels and model controls on exit. Viewer.sample supports manual scrubbing while the playback callback updates the angle readout. Machine-specific experiments allow comparison of angles, slip or fan speeds. Browser fallback uses text choices and numerical readouts.

1. Highlight one component at a time and follow the transfer of energy.
2. Predict a result before seeing the explanation. An incorrect response permits a retry.
3. Scrub the motion or change the variable. Compare the response with the prediction.
4. Identify an unlabelled component on the model or use a list of names.
5. Connect four functional stages. Each correct choice returns the explosion by one quarter. This exercise tests causal order, not physical workshop assembly order.
6. Compare a worked observation with the healthy reference and choose a second test for Case 01.
7. Explain the cause in writing. Save it to see the reference and start a different diagnosis. Case 02 is preselected. An instructor can change case and mode. After diagnosis use Progress for cross-machine review.

[Mechanics](../classroom/mechanics.cjs) samples poses and ratios. [Static](../classroom/static.cjs) exercises all four machines without WebGL. [Learning](../classroom/learn.cjs) covers retries, playback, teacher case choice and saved reflections. [Diagnosis](../classroom/diagnose.cjs) runs all twenty cases through verification with service groups selected via detailed parts. These tests use fresh local browser contexts. Never run destructive profile tests in a learner's own browser.

## Next iteration

Ask learners to perform one unfamiliar transfer task before rearranging the UI. Observe whether they find Learn, understand the model highlight, notice the healthy reference and locate Progress without coaching. Measure phone usability on actual low-end hardware. Compare an independent delayed check with a baseline. Discuss whether to add a real assembly-order exercise with instructor-validated dependencies, and decide how to integrate detailed machines into the wider catalogue. Keep the RB26 interaction reference and the owner's approved gearbox as visual benchmarks. Current models need expert review before practical training.
