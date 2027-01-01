# Breakpoint engineering lab

**[Download Breakpoint Learning for all 17 machines](https://github.com/abdulrahman826/Breakpoint/releases/download/v0.6.0-learning/Breakpoint-Learning.zip)** · [Guide and screenshots](memory/11-lessons-and-models.md)

Extract the whole ZIP and open **Breakpoint-Learning/study.html** in Chrome. Choose How to use for the [step-by-step guide](https://github.com/abdulrahman826/Breakpoint/releases/download/v0.6.0-learning/guide.html) or open guide.html offline. Pick a machine to learn, explore, practise, diagnose or take an assessment. The classic workbench remains in index.html with a direct course button. Each edition has local profiles. To build from source run npm ci and npm run build, open dist/study.html and run npm run test:academy.

## Earlier editions

[Download the gearbox learning edition](https://github.com/abdulrahman826/Breakpoint/releases/download/v0.4.0-gearbox/Breakpoint-Gearbox-Learning.zip) or [see the course guide and screenshots](memory/09-gearbox-course.md). Extract the ZIP and open Breakpoint-Gearbox-Learning/index.html in Chrome. Start with Learn. Use npm run gearbox and npm run test:gearbox to build and verify this edition.

[Download the planetary gearbox UI preview](https://github.com/abdulrahman826/Breakpoint/releases/download/v0.3.0-gearbox/Breakpoint-Gearbox.zip) or [see screenshots and implementation notes](memory/08-gearbox-ui.md). Extract the ZIP, then open Breakpoint-Gearbox/index.html. Build with npm ci and npm run gearbox. Run npm run test:gearbox in desktop Chrome. The preview has its own learner profiles.

[Download the four-machine classroom demo](https://github.com/abdulrahman826/Breakpoint/releases/download/v0.2.0-demo/Breakpoint-Demo.zip) or [read the handover](memory/README.md). Extract the ZIP, open Breakpoint-Demo/index.html and choose Guided lesson. The demo adds a teaching motor, four-stroke motorcycle engine and guided lessons across all four machines. Build it with npm ci then npm run demo using desktop Chrome. Run npm run test:demo after building.

## Full library

An offline prototype with 16 machines and 80 diagnostic cases. The workbench includes 186 selectable parts in the planetary gearbox and 111 in the split air conditioner.

[Download the runnable lab](https://github.com/abdulrahman826/Breakpoint/releases/latest/download/Breakpoint.zip)

## Running the lab

Extract all of Breakpoint.zip into one folder, then open Breakpoint/index.html in current desktop Chrome. Keep the models, views, fonts and scripts together. No installer, login or internet connection is required. This repository contains the source for the lab.

Use Library to select a machine. Drag to rotate, zoom with the wheel, click a labelled group or use Parts to search. Use Isolate part for an unobstructed view. Explode separates available groups. Motion, section views and disassembly depend on the asset.

Start diagnosis opens case selection. Practice offers optional hints and step prompts. Assessment hides these prompts. The instructor disclosure intentionally allows selection by name. This is a local study tool and has no exam security. Run at least two tests. Compare results in Notes, rate your confidence, complete the simulated service and verify the result. Review your evidence, reference path and suggested practice in Progress.

Learner profiles are local to this browser and location. Use a nickname. Use one tab at a time. Export JSON saves a readable copy of the active profile including notes. It cannot be imported through the app. Clearing browser data, moving the folder, or using private browsing may lose access to saved work. Session only means changes are not being persisted. Export before closing.

## Instructor walkthrough

Choose Centrifugal pump and Case 01. Follow prime level, discharge pressure, strainer, suction vacuum and the joint soap test. The final check unlocks after the vacuum test. The reference path takes 21 of 90 simulated minutes. In Practice, Show next step explains each repair action. Selecting one item in a matching bolt or plate set applies to that set. Verification should show a steady 330 litres per minute and a score of 92.0. The corresponding Motorcycle clutch Case 01 reference scores 76.0. Use the itemised breakdown to explain why a reference path need not earn every point.

These exercises use authored readings and qualitative outcomes. They are not instructions for working on real machinery. Use approved procedures and supervision. Obtain technical and classroom review before using results for formal evaluation.

## Developer archive

Use Node.js 24 and npm. Run npm ci in the source folder to restore pinned packages, then npm run build to generate dist. Chrome is required for the Playwright scripts. Run npm run check for the full build, strict type check, lint, unit and persistence tests, offline browser suites and viewport checks. Screenshots and intermediate test bundles are generated in the current directory. Runtime files contain no npm dependency.

- src/engine.ts defines validation, prerequisites, state transitions, scoring and recall arithmetic.
- src/history.ts handles local persistence, replay validation and practice scheduling.
- src/viewer.ts handles WebGL, local GLB decoding, camera, model controls, labels and resource disposal.
- src/main.ts coordinates the interface. src/ui.ts contains common controls and HTML escaping.
- content/v2 contains the two supplied workshops, models and skill map. content/base.mjs adds metadata and eight exercises. content/content.json describes the other fourteen models and seventy exercises. Mesh indices are local to each asset.
- build.mjs validates and compiles cases and wraps GLB bytes as local scripts for file-based launch. Rebuild after changing content. Use only trusted assets and source files. The model and dependency notices are in Credits.txt.

For expansion, add a licensed self-contained GLB under assets, describe the groups and cases in content/content.json, render a matching preview under views, and update the presentation order in src/main.ts. Check group coverage, credit metadata and cases before running the full suite. The current acceptance scripts check a fixed 16-machine, 80-case release. Update them when expanding the catalog.

See the [maintainer handover](memory/README.md) for architecture, learning research, model sources, reference screens and current priorities.
