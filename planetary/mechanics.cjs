const { buildSync } = require("esbuild"),
  assert = require("node:assert/strict");
const source = buildSync({
  entryPoints: ["planetary/model.js"],
  bundle: true,
  platform: "node",
  write: false,
}).outputFiles[0].text;
const lib = { exports: {} };
new Function("module", "exports", source)(lib, lib.exports);
const { working, state } = lib.exports;
const parts = working();
assert.equal(parts.length, 186);
assert.equal(new Set(parts.map((p) => p.name)).size, 186);
for (const p of parts) {
  assert(p.node.children.length);
  for (let t = 0; t <= 100; t++)
    assert(p.pose(state(t / 100, 2.7)).every(Number.isFinite));
  for (const c of p.node.children)
    assert(c.geometry.attributes.position.array.every(Number.isFinite));
}
const find = (s) => parts.find((x) => x.name.startsWith(s));
const sun = find("Sun gear"),
  ring = find("Annulus"),
  planet = find("Planet A · 24");
const shape = (p) => p.node.children[0].geometry.parameters.shapes;
const outer = (p) => shape(p).getPoints();
const bore = shape(ring).holes[0].getPoints();
const transform = (points, p, t) => {
  const [x, y, z, a] = p.pose(state(0, t));
  return points.map((v) => [
    x + v.x * Math.cos(a) - v.y * Math.sin(a),
    y + v.y * Math.cos(a) + v.x * Math.sin(a),
  ]);
};
function clearance(q, line) {
  let sq = 100;
  for (const [x, y] of q) {
    for (let j = 0; j < line.length; j++) {
      let [a, b] = line[j],
        [c, d] = line[(j + 1) % line.length];
      if (Math.abs(x - a) > 3 || Math.abs(y - b) > 3) continue;
      const u = c - a,
        v = d - b,
        t = Math.max(
          0,
          Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)),
        );
      sq = Math.min(sq, (x - a - t * u) ** 2 + (y - b - t * v) ** 2);
    }
  }
  return Math.sqrt(sq);
}
let min = 1;
const edge = outer(planet),
  drive = outer(sun);
for (let k = 0; k <= 90; k++) {
  const t = (k * Math.PI) / 16 / 90,
    pl = transform(edge, planet, t);
  const s = transform(drive, sun, t),
    r = transform(bore, ring, t);
  min = Math.min(
    min,
    ...[s, r].map((arr) => Math.min(clearance(pl, arr), clearance(arr, pl))),
  );
}
console.log("Minimum sampled tooth profile spacing before bevel", min);
console.log("Validated names, finite geometry and paths for all 186 parts");
