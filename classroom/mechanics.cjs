const assert = require("node:assert/strict"),
  { assembly } = require("../dist/count.cjs");
function near(x, y) {
  assert.ok(Math.abs(x - y) < 1e-5, x + " != " + y);
}
for (let id of ["motor", "engine", "gearbox", "ac"]) {
  const { entries, root, pose } = assembly(id);
  assert.equal(new Set(entries.map((e) => e.info.key)).size, entries.length);
  for (const e of entries) {
    assert.ok(e.surfaces.length);
    for (const o of e.surfaces) assert.equal(o.userData.part, e.info.key);
  }
  const get = (name) => root.getObjectByName(name);
  for (let i = 0; i <= 24; i++) {
    const a = (i * Math.PI) / 6;
    for (let f of [1, 0.5, 0]) {
      pose(f, a);
      root.traverse((o) =>
        assert(o.matrixWorld.elements.every(Number.isFinite)),
      );
    }
    if (id === "engine") {
      const rod = get("Connecting rod"),
        pin = get("Wrist pin"),
        piston = get("Piston");
      near(pin.position.distanceTo(rod.position), 104);
      near(pin.position.y, piston.position.y);
      near(rod.position.x - 104 * Math.sin(rod.rotation.z), 0);
      near(get("Camshaft").rotation.z, -a / 2);
      near(get("Clutch basket").rotation.z, a / 2);
      const inlet = get("Intake valve").position.y,
        outlet = get("Exhaust valve").position.y;
      assert(inlet === 163 || outlet === 163);
      if (i === 3) near(inlet, 155);
      if (i === 21) near(outlet, 155);
      if (i === 0) near(piston.position.y, 133.9);
      if (i === 6) near(piston.position.y, 74.1);
    }
    if (id === "motor") {
      near(get("Rotating field marker").rotation.z, -a);
      near(get("Output shaft").rotation.z, -a * 0.96);
      pose(0, a, 0.1);
      near(get("Cage bar 1").rotation.z, -a * 0.9);
    }
    if (id === "ac") {
      pose(0, a, 0);
      near(get("Axial fan").rotation.z, 0);
    }
  }
  console.log(id, entries.length, "items passed");
}
