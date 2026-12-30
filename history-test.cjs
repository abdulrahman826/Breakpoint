// Run after generating dist/catalog.js. All persistence is simulated in memory.
const { strict: assert } = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const { buildSync } = require("esbuild");
const window = {};
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "dist/catalog.js"), "utf8"),
  { window },
);
const { catalog } = window;
const src = buildSync({
  stdin: {
    contents: "export * from './src/history'; export * from './src/engine'",
    resolveDir: __dirname,
  },
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
}).outputFiles[0].text;
const DAY = 86400000;
let now = 21000 * DAY;
class Clock extends Date {
  static now() {
    return now;
  }
}
const key = "breakpoint.history.v1";
function store(initial = null) {
  return {
    value: initial,
    getItem(k) {
      assert.equal(k, key);
      return this.value;
    },
    setItem(k, value) {
      assert.equal(k, key);
      this.value = value;
    },
  };
}
function launch(localStorage, crypto = webcrypto) {
  const mod = { exports: {} };
  vm.runInNewContext(src, {
    module: mod,
    window,
    localStorage,
    crypto,
    Date: Clock,
  });
  return mod.exports;
}
function attempt(h, m, s, overrides = {}) {
  return {
    machine: m.id,
    scenario: s.id,
    run: h.start(s),
    practice: true,
    hints: 0,
    notes: "",
    answer: "",
    confidence: "",
    diagnosis: "",
    mistakes: [],
    time: now,
    finished: false,
    ...overrides,
  };
}
function diagnose(h, s, a) {
  for (const id of s.expert_path) a.run = h.test(s, a.run, id);
  a.confidence = "Medium";
  if (s.fix.steps[0].action === "service") a.diagnosis = s.title;
  return a;
}
function repairAll(h, s, a) {
  for (const f of s.fix.steps.slice(a.run.step)) {
    const node = f.node ? h.expand(f.node)[0] : "";
    a.run = h.repair(s, a.run, f.action, node, f.value_nm);
  }
  assert.equal(a.run.verified, true);
  return a;
}
function roundtrip(h, db) {
  assert.equal(h.save(), true);
  const serialized = db.value;
  const fresh = launch(db);
  assert.equal(fresh.ephemeral, false);
  assert.equal(db.value, serialized);
  return fresh;
}
const pump = catalog.find((x) => x.id === "pump"),
  s = pump.cases[0];
const robot = catalog.find((x) => x.id === "robot"),
  r = robot.cases[0];
const db = store();
let h = launch(db);
assert.equal(h.user().name, "Learner");
const id = h.user().id;
const act = attempt(h, pump, s, { notes: "Testing…" });
h.user().current = act;
h = roundtrip(h, db);
assert.equal(h.user().current.notes, act.notes);
let a = diagnose(h, s, h.user().current);
a.run = h.repair(s, a.run, "replace", "pump_impeller");
assert.equal(a.run.wrong.length, 1);
h = roundtrip(h, db);
assert.equal(h.user().current.run.wrong.length, 1);
a = repairAll(h, s, h.user().current);
a.answer = "vacuum";
h = roundtrip(h, db);
assert(h.user().current.run.verified);
h.finish(h.user().current);
assert.equal(h.user().current, undefined);
assert.equal(h.user().records.length, 1);
h.finish(h.user().records[0]);
assert.equal(h.user().records.length, 1);
h = roundtrip(h, db);
assert.equal(h.user().records[0].answer, "vacuum");
const transfer = h
  .schedule(catalog)
  .find((x) => x.skill.id === "trace.power.to.output");
assert(transfer && !transfer.repeat);
assert.notEqual(transfer.next.m.id, "pump");
assert.equal(
  h.schedule([pump]).find((x) => x.skill.id === transfer.skill.id).repeat,
  true,
);
assert.equal(h.schedule([]).length, 0);
const review = h
  .schedule(catalog)
  .find((x) => x.skill.id === "confirm.the.repair");
assert(!review.due);
assert.equal(review.v.half, 7 * 1.6);
now = (review.date - 1) * DAY;
assert(!h.schedule(catalog).find((x) => x.skill === review.skill).due);
now += DAY;
assert(h.schedule(catalog).find((x) => x.skill === review.skill).due);
h.addUser("  Lin  ");
const second = h.user().id;
assert.equal(h.user().name, "Lin");
assert.equal(h.user().records.length, 0);
assert.throws(() => h.addUser("lIn"));
assert.throws(() => h.addUser("  "));
assert.throws(() => h.addUser("x".repeat(31)));
assert.throws(() => h.switchUser("missing"));
const assisted = repairAll(
  h,
  r,
  diagnose(
    h,
    r,
    attempt(h, robot, r, { hints: 1, mistakes: [robot.cases[1].title] }),
  ),
);
h.finish(assisted);
assert.equal(h.user().memory["confirm.the.repair"].half, 7 * 0.7);
assert.equal(h.user().memory["confirm.the.repair"].success, 0);
h.user().current = diagnose(
  h,
  r,
  attempt(h, robot, r, { practice: false, notes: "mine" }),
);
h = roundtrip(h, db);
const loaded = db.value;
h.switchUser(id);
assert.equal(h.user().current, undefined);
assert.equal(h.user().records[0].machine, "pump");
h.switchUser(second);
assert.equal(h.user().current.notes, "mine");
h.removeUser();
assert.equal(h.user().id, id);
h.removeUser();
assert.equal(h.profiles().length, 1);
assert.equal(h.user().records.length, 0);
assert.notEqual(h.user().id, id);
roundtrip(h, db);
function rejected(value) {
  const db = store(value);
  const h = launch(db);
  assert.equal(h.ephemeral, true);
  assert.equal(h.save(), false);
  assert.equal(h.user().name, "Learner");
  assert.equal(h.user().records.length, 0);
  assert.equal(h.user().current, undefined);
  assert.equal(db.value, value);
}
for (const bad of ["", "{", "null", "{}", "[]", '{"profiles":[]}', "false"])
  rejected(bad);
const corrupt = [
  (d) => (d.active = "missing"),
  (d) => (d.profiles[1].name = "  "),
  (d) => (d.profiles[1].id = d.profiles[0].id),
  (d) => (d.profiles[1].name = "learner"),
  (d) => (d.profiles[1].current = null),
  (d, p) => (p.records[0].finished = false),
  (d, p) => (p.memory = []),
  (d, p) => (p.memory["unknown"] = {}),
  (d, p) => (p.memory["confirm.the.repair"].half = 0),
  (d, p) => (p.memory["confirm.the.repair"].success = 100),
  (d, p) => (p.memory["confirm.the.repair"].day = 1e15),
  (d, p) => (p.memory["confirm.the.repair"].machine = "missing"),
  (d, p, a) => a.run.minutes++,
  (d, p, a) => (a.run.state.normal = true),
  (d, p, a) => a.run.log[0].at++,
  (d, p, a) => (a.run.log[0].id = "missing"),
  (d, p, a) => a.run.log.push(a.run.log[0]),
  (d, p, a) => (a.run.step = -1),
  (d, p, a) => (a.run.verified = true),
  (d, p, a) => (a.finished = true),
  (d, p, a) => (a.run.feedback = {}),
  (d, p, a) => (a.time = 1e19),
  (d, p, a) => (a.hints = -2),
  (d, p, a) => (a.practice = "true"),
  (d, p, a) => (a.confidence = "extreme"),
  (d, p, a) => (a.scenario = "unknown"),
  (d, p, a) => (a.mistakes = [false]),
  (d, p, a) => (a.diagnosis = "<x>"),
  (d, p, a, b) => (b.run.actions[0].ok = false),
  (d, p, a, b) => (b.run.actions[0].node = "missing"),
  (d, p, a, b) => (b.run.actions[0].message = "fake"),
  (d, p, a, b) => (b.run.actions[1].action = "service"),
  (d, p, a, b) => (b.run.wrong = ["unknown"]),
  (d, p, a, b) => (b.run.verified = false),
  (d) =>
    d.profiles[0].records[0].run.actions.find((x) => x.action === "torque")
      .value++,
  (d) => (d.profiles[0].records[0].run.actions[0].value = null),
  (d) =>
    (d.profiles[0].records[0].run.actions[0].node = "part.suction_gasket_new"),
  (d) => (d.profiles[0].records[0].run.disorder = true),
];
for (const edit of corrupt) {
  const raw = JSON.parse(loaded),
    p = raw.profiles[1];
  edit(raw, p, p.current, p.records[0]);
  try {
    rejected(JSON.stringify(raw));
  } catch (e) {
    throw Error("Failed corruption test " + edit, { cause: e });
  }
}
assert.equal(
  launch({
    getItem() {
      throw Error("blocked");
    },
  }).ephemeral,
  true,
);
assert.equal(
  launch({
    getItem() {
      return null;
    },
    setItem() {
      throw Error("full");
    },
  }).ephemeral,
  true,
);
const fallback = launch(store(), {
  getRandomValues: webcrypto.getRandomValues.bind(webcrypto),
});
assert.equal(fallback.user().id.length, 32);
const all = store();
h = launch(all);
let count = 0;
for (const m of catalog)
  for (const scenario of m.cases) {
    const complete = repairAll(
      h,
      scenario,
      diagnose(h, scenario, attempt(h, m, scenario)),
    );
    h.finish(complete);
    count++;
  }
h = roundtrip(h, all);
assert.equal(h.user().records.length, count);
for (let i = 0; i < 152; i++)
  h.finish(repairAll(h, r, diagnose(h, r, attempt(h, robot, r))));
h = roundtrip(h, all);
assert.equal(h.user().records.length, 150);
assert(h.user().memory["confirm.the.repair"].count > 150);
assert.equal(h.user().memory["confirm.the.repair"].half, 180);
console.log(
  "History passed. All " +
    count +
    " scenarios replayed, " +
    (corrupt.length + 7) +
    " corrupted snapshots quarantined. Storage failures, profile isolation, record cap, hint penalty and cross-machine scheduling passed.",
);
const shared = store(),
  tabOne = launch(shared),
  tabTwo = launch(shared);
tabOne.addUser("Another learner");
const preserved = shared.value;
tabTwo.addUser("Stale update");
assert.equal(tabTwo.ephemeral, true);
assert.equal(shared.value, preserved);
console.log("Stale concurrent tab cannot overwrite the other learner.");
