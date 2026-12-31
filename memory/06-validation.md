# Test, deliver and hand off

## Baseline checks

Run in a clean working copy with the lockfile. Chrome is required for the browser scripts.

```sh
npm ci
npm run build
npm run typecheck
npm run lint
npm test
node planetary/mechanics.cjs
node bench.cjs dist
node bench-cases.cjs dist
```

The historical npm run check additionally runs offline, responsive and graphics suites. Read failures carefully. The separate ac/check.cjs and planetary/check.cjs were written around an earlier launch button. Some regression scripts assume the 16-machine catalog. Exercise a curated build with its own assertions. Never silently drop a failing test. Prefer a clean profile so a saved active case does not override a hash.

## Acceptance checklist

- Extract the archive elsewhere, disconnect and load index.html. Test navigation, fallback when WebGL is unavailable and restoration. Confirm no network requests are needed.
- Compare assembled, cutaway, 25/50/75/100% spread and isolated states. Check group IDs, mobile portrait, short landscape, drag, wheel, focus, labels and reset. Spot-check the geometry behind every diagnostic target.
- Run Practice and Assessment through confidence, service, verification, explanation, Progress and review. Check a wrong choice, an early step, blocked storage and reload. No answer leak from practice into assessment.
- Validate the model count, stable unique part IDs, non-empty meshes, finite coordinates, pivots, expected speeds and scale. Recreate preview images from running geometry. Compare exported assets and licence notices to the source set.
- Package a portable ZIP with the complete dist contents and separate source with lockfile. Exclude node_modules, personal data, private audio assets, browser profiles and signing credentials. Test ZIP integrity. Inspect the exact staged Git diff and verify the pushed commit against origin. Keep earlier releases available.
- For a video use disposable profiles, captions, clear click highlights and a legible timeline. Keep the classroom walkthrough grounded in the actual local instructor tools. An uploaded recording must have distribution rights. Remove private metadata.

## Known limits

The baseline contains 16 machines and 80 scenarios. Only two baseline scenarios have long ordered repairs. The remaining 78 use authored service and verification exercises. GLB totals predate procedural reconstruction. A visual simulation is not an engineering solver. Validate dimensions, tolerances and service procedures with qualified instructors before teaching practical safety.
