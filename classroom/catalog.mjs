import fs from "node:fs";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
const exercises = [
  [
    "Fouled spark plug",
    "The starter turns normally but the engine misfires under load.",
    "A conductive deposit diverts the spark away from the gap.",
    0,
    [
      "Ignition trace",
      "Intermittent spark across the gap",
      "Regular spark across the gap",
    ],
    ["Plug image", "Carbon bridges the electrodes", "Clean electrode gap"],
    "spark carbon gap",
  ],
  [
    "Worn piston rings",
    "Power falls and oil consumption rises.",
    "Leakage into the crankcase and poor compression point to the piston seal.",
    1,
    [
      "Compression record",
      "Below the reference band",
      "Within the reference band",
    ],
    [
      "Leak path",
      "Air escapes into the crankcase",
      "No abnormal crankcase flow",
    ],
    "compression crankcase rings",
  ],
  [
    "Restricted injector",
    "The engine hesitates when accelerating despite stable supply pressure.",
    "A restricted nozzle reduces fuel delivery even with a normal command signal.",
    2,
    [
      "Delivery comparison",
      "Low volume at normal pressure",
      "Reference delivery volume",
    ],
    ["Spray image", "Uneven narrow stream", "Uniform spray cone"],
    "spray pressure injector",
  ],
  [
    "Big-end bearing wear",
    "A deep knock follows load changes.",
    "Excess clearance permits impacts when force reverses at the crankpin.",
    3,
    ["Acoustic map", "Knock strongest at crankpin", "No localised knock"],
    [
      "Clearance report",
      "Big-end clearance above limit",
      "Big-end clearance within range",
    ],
    "knock clearance crankpin",
  ],
  [
    "Slipped cam timing",
    "Starting became difficult after a sudden rattle.",
    "The camshaft has shifted relative to the crankshaft. Valve events now occur at the wrong piston positions.",
    4,
    [
      "Cam and crank traces",
      "Cam pulse is late",
      "Pulses align with reference",
    ],
    ["Timing marks", "Cam sprocket one tooth behind", "Both marks align"],
    "cam timing tooth",
  ],
];
export function classroom(result, skills, caseFrom, validate) {
  const demo = ["gearbox", "ac", "motor"].map((id) =>
    structuredClone(result.find((x) => x.id === id)),
  );
  const motor = demo[2];
  delete motor.credit;
  motor.name = "Three-phase induction motor";
  motor.animation = "rotor and rotating field";
  motor.omit = [];
  motor.description =
    "Trace power from three winding phases to a squirrel-cage rotor. The orange marker represents the rotating field. The shaft key gradually falls behind it. Motion is slowed for study.";
  const group = (name, info, i) => ({
    name,
    info,
    key: "group_" + i,
    meshes: [],
  });
  motor.parts[2] = group(
    "Drive-end bearing",
    "Supports the shaft in the front shield.",
    2,
  );
  motor.parts.push(
    group("Stator", "Fixed iron and insulated windings.", 6),
    group("Rotor and shaft", "Cage, shaft and rear support.", 7),
  );
  const engine = {
    id: "engine",
    name: "Four-stroke motorcycle engine",
    domain: "Mechanical",
    animation: "four-stroke cycle",
    view: [0.3, 0.2, 1],
    omit: [],
    description:
      "Follow one 150 cc cylinder through intake, compression, power and exhaust. The cutaway uses ideal valve timing and simplified clearances. Motion shows the mechanism without simulating combustion.",
    parts: [
      ["Ignition", "Starts combustion with a spark."],
      ["Cylinder and seals", "Contain the charge above the piston."],
      ["Fuel delivery", "Meters fuel into incoming air."],
      ["Crank and rod", "Transform reciprocating motion into rotation."],
      ["Valve train", "Times gas exchange once every two revolutions."],
      ["Housing and oil circuit", "Support and lubricate moving parts."],
      [
        "Primary drive",
        "An engaged multi-plate clutch carries power to the transmission.",
      ],
    ].map(([n, d], i) => group(n, d, i)),
  };
  engine.cases = exercises.map(
    ([title, complaint, cause, index, a, b, keywords], i) => {
      const tests = exercises.map((e, j) => [
        e[4][0],
        "Recorded trace",
        3,
        j === i ? a[1] : e[4][2],
        e[4][2],
        j === i,
      ]);
      tests.splice((i + 2) % 5, 0, [b[0], "Inspection", 5, b[1], b[2], true]);
      return caseFrom(
        {
          title,
          complaint,
          cause,
          part: engine.parts[index].name,
          why_keywords: keywords.split(" "),
          tests,
        },
        engine,
        i,
      );
    },
  );
  demo.push(engine);
  fs.mkdirSync("dist/demo/views", { recursive: true });
  buildSync({
    entryPoints: ["assembly.js"],
    bundle: true,
    platform: "node",
    outfile: "dist/count.cjs",
  });
  const { assembly } = createRequire(import.meta.url)("../dist/count.cjs");
  for (const m of demo) {
    const keys = m.parts.map((p) => p.key);
    for (const s of m.cases) validate(s, keys);
    const { entries } = assembly(m.id);
    m.detailCount = entries.length;
    for (const e of entries)
      if (e.info.group && !keys.includes(e.info.group))
        throw Error(e.info.name);
    for (const c of m.cases)
      if (!entries.some((e) => e.info.group === c.inject.node))
        throw Error(c.title);
    if (["gearbox", "ac"].includes(m.id))
      fs.copyFileSync(
        "dist/views/" + m.id + ".png",
        "dist/demo/views/" + m.id + ".png",
      );
  }
  for (const file of [
    "app.js",
    "style.css",
    "index.html",
    "inter.woff2",
    "mono.woff2",
    "ac.html",
    "gearbox.html",
    "Credits.txt",
  ])
    fs.copyFileSync("dist/" + file, "dist/demo/" + file);
  fs.writeFileSync(
    "dist/demo/catalog.js",
    "window.skills=" +
      JSON.stringify(skills) +
      ";window.catalog=" +
      JSON.stringify(demo) +
      ";",
  );
}
