# Architecture | From files to a running lesson

The app uses TypeScript and DOM templates. Three.js renders the main WebGL 2 canvas. esbuild bundles JavaScript. A downloaded folder works from a file URL.

```text
assets/*.glb + content/v2 + content/base.mjs + content/content.json
              | build.mjs validates assets and scenarios
              v
catalog.js + models/*.js + fonts + views + Credits.txt
              | window.catalog and window.skills
              v
index.html -> app.js
              |-- main.ts and ui.ts  (DOM, navigation, forms)
              |-- viewer.ts -> GLTFLoader or assembly.js -> Three.js
              |-- engine.ts           (tests, repair, verification, score)
              |-- history.ts          (profiles, attempts, scheduled review)
              +-- ac.html / gearbox.html (specialist studios)
```

## Source map

- [build.mjs](../build.mjs) bundles the validation code for Node, checks GLB headers and rejects external buffers, unknown meshes and duplicate keys. It emits scripts, local fonts, previews and licences, then runs studio packers. Edit source, not generated dist files.
- [content/base.mjs](../content/base.mjs) and [content/v2](../content/v2) supply the original pump and clutch workshops, two ordered repairs and skill map. [content/content.json](../content/content.json) describes fourteen more machines. A standard case has a complaint, group, cause, keywords and test tuples (label, tool, minutes, faulty reading, normal reading, informative flag). caseFrom builds a reference path and a verification test with a changed reading.
- [src/main.ts](../src/main.ts) coordinates tabs, navigation, selection and active attempts. data-do routes commands through dispatch. Use the escaping utilities in [ui.ts](../src/ui.ts) for all learner content. Preserve the security policy in index.html.
- [viewer.ts](../src/viewer.ts) owns OrbitControls, raycasting, labels, disposal, camera fitting and a load ticket to reject stale responses. Ordinary models come from local scripts carrying base64 GLB bytes. Detailed machines use [assembly.js](../assembly.js). Keep IDs for machines, selectable parts and service groups distinct.
- [engine.ts](../src/engine.ts) checks test prerequisites, time budgets, repair order and verification. Observations are authored, not sensor calculations. [history.ts](../src/history.ts) replays records during validation. Preserve the baseline breakpoint.history.v1 format or isolate a new demo store. Up to 150 completed sessions per local profile. Export is a readable copy, with no import or cloud sync.

## Trace a click

The annulus is part 106, detail_106 on the mesh and group_2 in the gearbox case. A ray hit updates the precise selection and repair form. Service checks the group. Verify checks the restored teaching state. The AC maps detail_60 to group_1, its fan guard to group_2 and its connecting lines to no service group. Keep this mapping testable and avoid awarding credit just for clicking a nearby mesh.
