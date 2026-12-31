# Gearbox learning edition

The owner approved the interface and asked for a course that teaches from first principles, alongside deeper engineering study. Preserve the distinction between guided learning, rehearsal, investigation and independent assessment. This release changes only the standalone gearbox edition.

## First run

Start in a fresh browser profile. Run npm ci, npm run gearbox, npm run typecheck, npm run lint, npm test, node planetary/mechanics.cjs and npm run test:gearbox. Open dist/gearbox-preview/index.html. The source directory name is retained for existing build scripts. The [v0.4.0 release](https://github.com/abdulrahman826/Breakpoint/releases/tag/v0.4.0-gearbox) packages the folder as Breakpoint-Gearbox-Learning. Extract first. Saved data belongs to one browser and file location. The previous version remains available separately.

## Teach before asking

[Course content](../src/gearbox/course.ts) defines seven chapters across fifteen pages. [Controller](../src/gearbox/app.ts) handles scene changes, lesson navigation, practice, diagnosis, reports and instructor tools. [Scene](../src/gearbox/scene.ts) and the original 186-part geometry are retained. The interactive diagrams are original SVG illustrations.

| Sequence | Demonstration | What learners do next |
|---|---|---|
| Purpose | Compare motor and drum with direct drive and ideal reduction. Change the lever length under a fixed perpendicular force. | Explain torque in everyday words. |
| Two gears | Turn a 10-tooth gear against a 30-tooth gear with fixed axes. | Compare revolutions and opposite directions. |
| Four parts | Locate sun, planets, fixed ring and carrier on the working model. | Identify parts without labels. |
| Motion | Trace input shaft, sun, planets, ring constraint, pins, carrier and output shaft. | Predict the direction and speed of the carrier. |
| Mathematics | Derive the fixed-ring 3 to 1 ratio, work through 900 rpm and ideal torque, then experiment. | Answer a prediction after seeing the relationship. |
| Construction | Select nine examples including pin, shafts, bearing race, circlip, gasket and shaft seal. | Connect parts with their jobs. |
| Failures | Compare five patterns and their confirming inspections. | Explain a cause and investigate simulated faults. |

Course opens the index, pathway selection and optional self-placement prompt. Foundation starts with everyday language. Engineering adds mechanical relationships. Advanced adds frame-relative motion, the Willis relation and losses. Term links open definitions without leaving the current screen. The diagrams illustrate ideal relationships. The two-gear demonstration is separate from the planetary calculation. Moving the alternate tooth-count calculator never changes the actual 48/24/96 model.

[First lesson](references/course-purpose.png) · [Simple gears](references/course-gears.png) · [Worked example](references/course-calculation.png)

## Practice and diagnosis

Practice offers Watch, Try with help and Try alone for identification, movement, group fitting and numerical work. Previous checks remain reviewable. The independent exercise records first completed results and later-day checks separately. The four-group fitting sequence is pedagogical. Real workshop assembly requires separate validation. Healthy versus faulty comparison uses a visual impact signal.

Diagnose starts with a worked bearing investigation and a case selector. Every check has a plain-language purpose. Guided mode gives a healthy reference and interpretation. Challenge mode hides those references. Require at least two checks and some relevant evidence before accepting a service action. Keep the test strategy score separate from repair attempts and the new assessment result. All service outcomes are simulated.

## Independent assessment

[Assessment logic](../src/gearbox/exam.ts) defines ten questions across five sections on parts, concepts, motion, calculations and investigation. The default weights are 15, 20, 20, 20 and 25. Each section splits its marks evenly. Each correct inspection earns half that item's marks. Numeric responses require the correct value in the specified units. Written reasoning is saved for instructor feedback without automatic marks. The five faults rotate on independent retries. An instructor can choose the investigation, weights and optional timer. The learner selects question depth.

[Question](references/course-question.png) · [Review screen](references/course-review.png) · [Results](references/course-results.png) · [Phone](references/course-mobile.png)

Use Instructor to assign an independent assessment to a local profile. Expand timing and marks before assigning. A zero-minute limit means untimed. The clock uses an absolute deadline. Time away counts. An expired attempt submits when the active screen next checks the deadline or the learner reopens the attempt. This is local self-study, without proctoring or authentication. Instructor feedback is entered in a learner's assessment report. Settings apply to the next assigned attempt. Reports store up to ten recent submissions per profile. An existing assignment does not replace an active paper.

The gearbox lesson record in breakpoint.gearbox.v1 keeps a compact draft, optional separate text, section weights, flags and recent results. Each stored field has an 800-character cap from the shared history validator. Preserve that boundary. A report reconstructs questions from case number and level, so future edits to question banks, case order or marking rules require versioning or a migration before release. Older diagnostic records remain separate. Export JSON is a readable local copy and includes learner responses.

## Research and evaluation

See [research links](05-research.md) and [UI evidence](08-gearbox-ui.md). Component pre-training and segmentation motivate the first chapters. Worked-example fading motivates the three practice stages. Retrieval begins with hidden labels. Explanations and reference readings support corrective feedback. Progress separates practice and test performance. The learning benefits of this implementation remain unmeasured.

[Course checks](../gearbox-preview/check-course.cjs) verify chapter structure, question source pages, inspection mappings, answer keys, numerical grading and partial credit for all five faults at three levels. [Browser checks](../gearbox-preview/test.cjs) cover learning and diagnosis. [Assessment checks](../gearbox-preview/assessment.cjs) exercise saved responses, flags, feedback, timing and reports. [Portable checks](../gearbox-preview/portable.cjs) cover keyboard, mesh picking, reduced motion and studio return. These checks cannot establish teaching quality. Before scaling, observe a novice attempting the course without coaching, compare a delayed transfer question and have a mechanical instructor review the content.
