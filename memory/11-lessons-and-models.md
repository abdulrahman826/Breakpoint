# Simpler lessons and two detailed assemblies

Read the current code and git status first. Preserve existing student records. Run npm ci and npm run gearbox. Open dist/study.html?machine=engine or dist/study.html?machine=motor. A learner partway through a course can use Course to return to the first page.

## What a learner sees

Foundation starts with the machine's job. Select a stage, look at the highlighted part and read the short explanation. The motor goes from coils to a turning shaft. The engine shows four strokes over two crank turns. The planetary gearbox keeps its dedicated drive demonstration. The chapter markers, depth selector, glossary and higher levels remain available. Practice, diagnosis and exam scoring are unchanged.

Skip advances one Learn page, including predictions and written explanations. Skipping the last page opens Practice. A collapsed list in Progress and Course links to skipped pages. Next removes a reading page from the list. Solve the prediction or save the explanation to clear those items. Skipping alone never earns completion. The existing completion rule still depends on prediction and explanation, so reading reminders can remain after completion.

## Implementation

- src/academy/basics.ts holds the opening stages. Each points to a study group, with named part overrides on the motor and engine. Keep names in sync with classroom/models.js and classroom/engine.js. Other machines can use a grouped or conceptual view.
- src/gearbox/app.ts owns both lesson paths and stores skipped page indices as an optional comma-separated string on the existing learner and machine log. Preserve page order or migrate these indices. src/academy/runtime.ts and viewer.ts sample the moving models at a chosen angle.
- classroom/detail.js adds materials, rolling bearings and machine hardware. The induction motor has 140 selectable entries including the field indicator. The engine has 120. Entries include assemblies. These are teaching models with idealised motion and illustrative clearances. They are not manufacturing drawings. The cylinder sections extrude along positive Y from the bottom edge. The side casting encloses both drive axes. Keep rotating explosion offsets aligned with the shaft.
- Regenerate images with npm run demo. Copy dist/demo/views/motor.png to views/study-motor.png and dist/demo/views/engine.png to views/engine.png. Preserve the classic motor thumbnail. Rebuild before packaging.

## Verification

Run npm run typecheck, npm run lint, npm test, npm run test:academy, npm run test:gearbox and npm run test:demo. Build the demo before testing it. classroom/lesson-flow.cjs uses offline Chrome, revisits skipped items after reload, checks the two required activities, then skips every page on a 320 px screen. Pass an extracted app directory as the first argument to test a ZIP after extraction. Check the actual hosted copy separately.

[Motor lesson](references/learn-motor.png) · [Motor exploded](references/learn-motor-open.png) · [Engine lesson](references/learn-engine.png) · [Engine exploded](references/learn-engine-open.png)
