// Independent acceptance checks against the original, read-only machine content.
// Run with node review.cjs [path-to-v2]. No browser or network is required.
const { test: check } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const { join, resolve, basename } = require("node:path");
const { buildSync } = require("esbuild");

const source = resolve(
  process.argv[2] ||
    process.env.BREAKPOINT_V2 ||
    [
      join(__dirname, "content", "v2"),
      join(
        process.env.USERPROFILE || "",
        "OneDrive",
        "Desktop",
        "Breakpoint",
        "v2",
      ),
    ].find((dir) => existsSync(join(dir, "scenario-pump-air-leak.json"))) ||
    "v2",
);
buildSync({
  absWorkingDir: __dirname,
  entryPoints: ["src/engine.ts"],
  bundle: true,
  platform: "node",
  outfile: "review-engine.cjs",
});
const {
  start,
  expand,
  validate,
  test,
  repair,
  score,
  normalize,
  recall,
  nextMemory,
} = require("./review-engine.cjs");

function fixture(name, budget) {
  const scenario = JSON.parse(
    readFileSync(join(source, "scenario-" + name + ".json"), "utf8"),
  );
  scenario.budget_minutes ??= budget;
  assert.equal(scenario.budget_minutes, budget);
  const model = join(source, scenario.model);
  const bytes = readFileSync(
    existsSync(model) ? model : join(source, basename(scenario.model)),
  );
  assert.equal(bytes.toString("ascii", 0, 4), "glTF");
  assert.equal(bytes.toString("ascii", 16, 20), "JSON");
  const document = JSON.parse(
    bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)),
  );
  return { scenario, nodes: document.nodes.map((node) => node.name) };
}
const { scenario: pump, nodes: pumpNodes } = fixture("pump-air-leak", 90);
const { scenario: bike, nodes: bikeNodes } = fixture("clutch-slipping", 40);
const slowPath = [
  "t_prime_level",
  "t_discharge_pressure",
  "t_motor_current",
  "t_coupling_align",
  "t_open_casing",
  "t_impeller_clearance",
  "t_suction_vacuum",
];

function investigate(scenario, ids = scenario.expert_path) {
  let run = start(scenario);
  let used = 0;
  for (const id of ids) {
    run = test(scenario, run, id);
    const entry = run.log.at(-1);
    const minutes = scenario.tests.find((t) => t.id === id).minutes;
    assert.equal(entry.id, id);
    assert.equal(entry.minutes, minutes);
    assert.equal(
      entry.at,
      used + minutes,
      "record the time of completion in simulated minutes",
    );
    assert.equal(run.feedback, scenario.tests.find((t) => t.id === id).faulty);
    used += minutes;
    assert.equal(run.minutes, used);
  }
  assert.deepEqual(
    run.log.map((entry) => entry.id),
    ids,
  );
  return run;
}

function finish(scenario, run) {
  const minutes = run.minutes;
  const log = structuredClone(run.log);
  for (const [index, step] of scenario.fix.steps.entries()) {
    assert.equal(run.verified, false);
    assert.equal(run.step, index);
    // Select the fourth fastener or plate rather than the first to test range handling.
    const node = step.node?.replace(/01\.\.04$/, "04") ?? "";
    run = repair(scenario, run, step.action, node, step.value_nm);
  }
  assert.equal(run.verified, true);
  assert.equal(
    run.feedback,
    scenario.tests.find((t) => t.id === scenario.fix.steps.at(-1).test).healthy,
  );
  assert.equal(
    run.minutes,
    minutes,
    "verification must not charge a diagnostic test",
  );
  assert.deepEqual(run.log, log, "verification must not change score inputs");
  for (const [key, value] of Object.entries(scenario.healthy_state)) {
    if (key !== "_comment") assert.equal(run.state[key], value, key);
  }
  return run;
}

function marks(scenario, run, components, total) {
  const snapshot = structuredClone(run);
  const report = score(scenario, run);
  assert.deepEqual(
    report.components.map((n) => Number(n.toFixed(1))),
    components,
  );
  assert.equal(Number(report.total.toFixed(1)), total);
  assert.deepEqual(run, snapshot, "score should be side-effect free");
}

check("ranges preserve lower-bound padding and plain names", () => {
  assert.deepEqual(expand("part.friction_plate_new"), [
    "part.friction_plate_new",
  ]);
  assert.deepEqual(expand("bolt_1..3"), ["bolt_1", "bolt_2", "bolt_3"]);
  assert.deepEqual(expand("bolt_09..11"), ["bolt_09", "bolt_10", "bolt_11"]);
  assert.deepEqual(
    expand("clutch_friction_plate_01..04"),
    [1, 2, 3, 4].map((i) => "clutch_friction_plate_0" + i),
  );
});
check("real GLB references resolve, including dotted spare names", () => {
  assert.equal(pumpNodes.length, 28);
  assert.equal(bikeNodes.length, 68);
  assert.ok(pumpNodes.includes("part.suction_gasket_new"));
  assert.ok(bikeNodes.includes("part.friction_plate_new"));
  validate(pump, pumpNodes);
  validate(bike, bikeNodes);
});
for (const [description, change] of [
  [
    "unsupported schema",
    (s) => {
      s.schema = 2;
    },
  ],
  [
    "missing complaint",
    (s) => {
      delete s.complaint;
    },
  ],
  [
    "wrong fault state type",
    (s) => {
      s.inject.set["pump.flow_lpm"] = "85";
    },
  ],
  [
    "state outside healthy schema",
    (s) => {
      s.inject.set.invented = 1;
    },
  ],
  [
    "empty keyword list",
    (s) => {
      s.why_keywords = [];
    },
  ],
  [
    "missing budget",
    (s) => {
      delete s.budget_minutes;
    },
  ],
  [
    "nonpositive test cost",
    (s) => {
      s.tests[0].minutes = 0;
    },
  ],
  [
    "missing reading",
    (s) => {
      delete s.tests[1].faulty;
    },
  ],
  [
    "duplicate test identifier",
    (s) => {
      s.tests.push({ ...s.tests[0] });
    },
  ],
  [
    "unresolved prerequisite",
    (s) => {
      s.tests[0].requires = ["unknown"];
    },
  ],
  [
    "cycle in optional tests",
    (s) => {
      s.tests.at(-2).requires = [s.tests.at(-1).id];
    },
  ],
  [
    "expert attempts locked test",
    (s) => {
      s.expert_path.reverse();
    },
  ],
  [
    "unaffordable expert path",
    (s) => {
      s.budget_minutes = 20;
    },
  ],
  [
    "incorrect expert total",
    (s) => {
      s.expert_minutes++;
    },
  ],
  [
    "unknown injection part",
    (s) => {
      s.inject.node = "missing";
    },
  ],
  [
    "part missing inside range",
    (s) => {
      s.fix.steps[0].node = "pump_suction_bolt_01..05";
    },
  ],
  [
    "missing replacement",
    (s) => {
      s.fix.steps[2].with = "part.unknown";
    },
  ],
  [
    "missing wrong-repair part",
    (s) => {
      s.fix.wrong_fixes[0].node = "unknown";
    },
  ],
  [
    "invalid torque",
    (s) => {
      s.fix.steps[4].value_nm = 0;
    },
  ],
  [
    "verification with identical readings",
    (s) => {
      s.fix.steps.at(-1).test = "t_strainer";
    },
  ],
  [
    "unresolved verification test",
    (s) => {
      s.fix.steps.at(-1).test = "unknown";
    },
  ],
]) {
  check("invalid content rejected: " + description, () => {
    const invalid = structuredClone(pump);
    change(invalid);
    assert.throws(() => validate(invalid, pumpNodes));
  });
}
check(
  "start overlays fault values without contaminating healthy truth or future runs",
  () => {
    const original = structuredClone(pump);
    const run = start(pump);
    assert.equal(run.minutes, 0);
    assert.equal(run.state["pump.flow_lpm"], 85);
    assert.equal(run.state["pump.wear_ring_clearance_mm"], 0.33);
    assert.equal(start(bike).state["clutch.friction_plate_mm"], 2.1);
    assert.equal(start(bike).state["road_test.speed_follows_rpm"], false);
    finish(pump, investigate(pump));
    assert.deepEqual(pump, original);
    assert.equal(start(pump).state["pump.flow_lpm"], 85);
    assert.ok(Number.isFinite(score(pump, run).total));
  },
);
check("unknown and gated tests cannot alter the run", () => {
  for (const [scenario, id] of [
    [pump, "bad_test"],
    [pump, "t_suction_joint_soap"],
    [pump, "t_impeller_clearance"],
    [bike, "t_open_clutch_cover"],
    [bike, "t_measure_plates"],
  ]) {
    const run = start(scenario);
    const before = structuredClone(run);
    assert.throws(() => test(scenario, run, id));
    assert.deepEqual(run, before);
  }
});
check(
  "exact 90 minute path allowed, last 6 minute test denied without deduction",
  () => {
    const run = investigate(
      pump,
      pump.tests.map((t) => t.id).filter((id) => id !== "t_flow_rate"),
    );
    assert.equal(run.minutes, 90);
    const before = structuredClone(run);
    assert.throws(() => test(pump, run, "t_flow_rate"));
    assert.deepEqual(run, before);
  },
);
check(
  "pump reference, 21 min, remove flange, replace gasket, 22 Nm, prime, verify 330",
  () => {
    const run = finish(pump, investigate(pump));
    assert.equal(run.minutes, 21);
    assert.equal(run.state["pump.flow_lpm"], 330);
    marks(pump, run, [32, 25, 15, 10, 10], 92);
  },
);
check(
  "student reference, 77 minutes, premature teardown and two distractors",
  () => {
    const run = finish(pump, investigate(pump, slowPath));
    assert.equal(run.minutes, 77);
    marks(pump, run, [22.9, 6.8, 5, 0, 10], 44.7);
  },
);
check("clutch expert path, 23 min, 10 Nm, verify healthy", () => {
  const run = finish(bike, investigate(bike));
  assert.equal(run.minutes, 23);
  assert.equal(run.state["clutch.friction_plate_mm"], 3);
  marks(bike, run, [16, 25, 15, 10, 10], 76);
});
check(
  "teardown after every cheap informative check preserves sequence credit",
  () => {
    const run = investigate(pump, [
      ...pump.expert_path,
      "t_flow_rate",
      "t_open_casing",
    ]);
    assert.equal(score(pump, run).components[3], 10);
  },
);
check("wrong replacement records authored feedback and allows recovery", () => {
  const run = repair(pump, investigate(pump), "replace", "pump_impeller");
  assert.equal(run.wrong.length, 1);
  assert.match(run.feedback, /0\.33.*0\.70/);
  assert.equal(run.step, 0);
  assert.equal(score(pump, run).components[4], 0);
  finish(pump, run);
});
check("premature verification cannot restore the machine", () => {
  const run = repair(pump, investigate(pump), "verify", "");
  assert.equal(run.step, 0);
  assert.equal(run.verified, false);
  assert.equal(run.state["pump.flow_lpm"], 85);
  assert.ok(run.feedback.length > 0);
  assert.equal(run.disorder, true);
  assert.equal(score(pump, finish(pump, run)).components[4], 5);
});
check("incorrect torque cannot advance the repair", () => {
  let run = investigate(bike);
  run = repair(bike, run, "remove", "clutch_cover");
  run = repair(bike, run, "replace", "clutch_friction_plate_03");
  run = repair(bike, run, "torque", "clutch_spring_bolt_02", 22);
  assert.equal(run.step, 2);
  assert.ok(run.feedback.length > 0);
  run = repair(bike, run, "torque", "clutch_spring_bolt_02", 10);
  assert.equal(run.step, 3);
});
check("reject invalid or runaway ranges", () => {
  for (const value of ["bolt_09..02", "bolt_01..", "bolt_01..9999999999", ""]) {
    assert.throws(() => expand(value));
  }
});
check(
  "repeating a test, starting repair without evidence and changing a completed run are blocked",
  () => {
    assert.throws(() =>
      repair(pump, start(pump), "remove", "pump_suction_bolt_01"),
    );
    const run = investigate(pump);
    assert.throws(() => test(pump, run, run.log.at(-1).id));
    const begun = repair(pump, run, "remove", "pump_suction_bolt_02");
    assert.throws(() => test(pump, begun, "t_flow_rate"));
    const done = finish(pump, run);
    assert.throws(() => test(pump, done, "t_flow_rate"));
    assert.throws(() => repair(pump, done, "verify"));
  },
);
check("verification refuses a corrupt machine state", () => {
  let run = investigate(bike);
  for (const step of bike.fix.steps.slice(0, -1)) {
    run = repair(
      bike,
      run,
      step.action,
      step.node.replace("01..04", "01"),
      step.value_nm,
    );
  }
  run.state["road_test.speed_follows_rpm"] = false;
  assert.throws(() => repair(bike, run, "verify"));
});
check(
  "all three authored clutch distractors reduce dead-end marks to zero",
  () => {
    const run = investigate(
      bike,
      bike.tests.map((t) => t.id),
    );
    assert.equal(run.minutes, 37);
    assert.equal(score(bike, run).components[2], 0);
  },
);
check(
  "legacy translations preserve generic IDs and drop deliberately local skills",
  () => {
    const skills = JSON.parse(
      readFileSync(join(source, "skills.json"), "utf8"),
    );
    const ids = skills.skills.map((s) => s.id);
    const tags = (xs) => normalize(xs, ids, skills.legacy_map);
    assert.deepEqual(tags(pump.skills), pump.skills);
    assert.deepEqual(tags(["clutch.function"]), []);
    assert.deepEqual(tags(["slip_test", "trace.power.to.output"]), [
      "trace.power.to.output",
      "test.that.discriminates",
    ]);
    assert.deepEqual(tags(bike.skills).sort(), [
      "cheap.checks.first",
      "measure.against.spec",
      "test.that.discriminates",
      "trace.power.to.output",
      "wear.versus.adjustment",
    ]);
  },
);
check(
  "retention curve starts at one, hits 0.5 at seven days and respects memory bounds",
  () => {
    assert.equal(recall(2, 7, 2), 1);
    assert.equal(recall(2, 7, 9), 0.5);
    assert.ok(recall(2, 7, 10) < 0.5);
    assert.equal(recall(2, 7, 16), 0.25);
    assert.equal(nextMemory(1, false), 1);
    assert.equal(nextMemory(170, true), 180);
    assert.ok(Math.abs(nextMemory(7, true) - 11.2) < 1e-8);
    assert.ok(Math.abs(nextMemory(7, false) - 4.9) < 1e-8);
  },
);
