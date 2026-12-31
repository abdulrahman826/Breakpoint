# Interface and motion reference

Use the actual [workbench stylesheet](../src/style.css), [DOM skeleton](../src/index.html), [icon utilities](../src/ui.ts) and [controller](../src/main.ts). Compare [gearbox](references/gearbox.png), [AC](references/ac.png), [gearbox explosion](references/expanded.png) and [AC diagnosis](references/service.png) at 1440 × 900.

## Components and behaviour

- A 68 px desktop header contains the wordmark, Workbench, Library and Progress navigation, offline help and profile controls. The left side has the heading, dotted worktop, canvas, projected labels, vertical tools, transport and machine rail. The right panel has a fixed header and footer around a scrollable body. The desktop width is clamped to 340–440 px near 27vw.
- Base text is 14 px Inter, line height 1.5. IBM Plex Mono is for counts and small labels. Colours are ink #19232e, muted #586675, border #dfe3e8, orange #ff6529 and paper #f5f7f9. Use the existing Lucide buttons, consistent spacing and a single clear next action. Keep machine geometry central. Defer the broader UI redesign.
- Guide shows groups and studio entry. Parts searches names and IDs. A selected item shows its purpose, isolation and restore. Setup supports surprise cases or instructor choice, Practice with hints or Assessment without them. Tests → Notes → confidence → service → verification → reflection → review. Progress shows sessions and skills. Do not expose the answer as a highlighted fault in assessment.
- Preserve keyboard rotation and zoom, focus return, readable labels, pointer drag threshold and tap targets. Check CSS at 1100, 850, 460 and 380 px plus short landscape and portrait rules. On narrow screens keep the stage above the panel and controls away from labels.

## Motion, lighting and speed

- The main renderer uses an orthographic camera, ACES tone mapping, RoomEnvironment reflections, warm key, cool rim and hemisphere light. Orbit speed 0.7 and zoom speed 0.8. Respect pan and zoom unless resetting or isolating. Avoid running frames continuously while idle.
- The main explosion uses a cosine ease across 3.2 seconds for full travel. Studio travel is 6.6 seconds with a 0.48 second minimum. Gearbox thresholds 0, .21, .40, .62, .82 and 1 separate fasteners, covers and drivetrain in stages. AC uses overlapping smooth steps. Manual scrubbing should pause animation. Whole-machine play and inspection are different states.
- Labels project actual visible geometry, hide on isolation and avoid overlapping. Selection uses orange tint and verified groups use green. Support a non-colour cue. The camera fits the transformed bounds after an explosion. Check whether tiny parts remain discoverable.
- Cap pixel ratio by area, about 1.7 million pixels normally and 650,000 on the lower tier. Device memory at or below 4 GB and repeated slow frames trigger conservative rendering. Test context loss, offline launch and static fallback. A software-rendered browser check does not benchmark a low-end phone.

## References

[Original gearbox study](references/gearbox.png) and [split AC study](references/ac.png) show the intended spacing. The [studio](references/ac-studio.png) illustrates the separate specialist scope. Redraw controls using the existing UI code. Never use screenshots as the interactive machine.
