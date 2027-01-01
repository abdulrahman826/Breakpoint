# Breakpoint | Start here

Open the [student and instructor guide](../guide.html) for feature instructions. Read [simpler lessons and model changes](11-lessons-and-models.md). Start with the [17-machine learning library](10-learning-library.md) and [current checkpoint](STATUS.md). Build with npm run build after npm ci. Open dist/index.html and verify with npm run test:academy. The [single-machine course](09-gearbox-course.md) documents the original teaching design.

Read the live repository before editing. These notes preserve decisions, not a replacement for current owner instructions. A new maintainer should first reproduce the app and understand what already works.

1. Inspect git status, remotes, branches, recent commits and repository guidance. Preserve local edits. Compare [current checkpoint](STATUS.md), [README](../README.md), [package scripts](../package.json) and the running build. The public historical baseline is [ce99637](https://github.com/abdulrahman826/Breakpoint/tree/ce99637).
2. From the root with Node 24, npm and desktop Chrome, run npm ci, npm run demo, npm run test:demo, npm run typecheck, npm run lint and npm test. Open dist/demo/index.html and dist/index.html offline in a fresh browser profile. Keep sibling files together.
3. Inspect the four detailed demo machines in the workbench, diagnosis and both specialist studios. Compare the [reference images](references/). Reproduce a case before changing code. Source and current test results outrank old counts and plans.
4. Read the guides below. Keep changes scoped, test offline and record remaining risks in STATUS. The owner wants local delivery plus GitHub sync. The repo is public. Keep learner data, private paths, authentication data, chat history and unlicensed downloads out. Use the configured owner author identity. Preserve credits and licence files.
5. Get the [whole repository](https://github.com/abdulrahman826/Breakpoint), including assets and the lockfile. This folder links to the implementation so another agent can work from exactly the same files.

For an offline copy, put the folder back at memory/ inside the matching source tree. Relative source links resolve there. The [asset credits](sources.txt) are included here too.

## Reading order

- [Earlier gearbox UI preview and screenshots](08-gearbox-ui.md)

- [Current classroom implementation and tests](07-classroom.md)

- [Purpose, decisions and demo script](01-product.md)
- [Architecture and build pipeline](02-architecture.md)
- [Modelling recipe and motion](03-models.md) and [Blender inventory and licences](inventory.md)
- [Interface components and camera behaviour](04-interface.md)
- [Research mapped to features](05-research.md)
- [Verification and release](06-validation.md)
- [Latest checkpoint and outstanding work](STATUS.md)
