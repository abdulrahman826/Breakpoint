import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export { T };
const V = T.Vector3;
export const parts = [],
  mats = {};
for (let [name, color, m, r] of [
  ["white", 0xffffff, 0.1, 0.31],
  ["body", 0xdbe1e5, 0.29, 0.34],
  ["steel", 0x8998a9, 0.83, 0.28],
  ["silver", 0xd2dae0, 0.87, 0.23],
  ["chrome", 0xdce5f1, 0.95, 0.16],
  ["black", 0x171d26, 0.43, 0.36],
  ["dark", 0x253446, 0.43, 0.34],
  ["iron", 0x495665, 0.78, 0.32],
  ["edge", 0x627284, 0.68, 0.28],
  ["copper", 0xe48746, 0.82, 0.26],
  ["brass", 0xeeb461, 0.85, 0.27],
  ["gold", 0xe49b23, 0.83, 0.24],
  ["paint", 0xfa5619, 0.48, 0.25],
  ["seal", 0x1b2026, 0.08, 0.58],
  ["rubber", 0x303237, 0.04, 0.65],
  ["blue", 0x4482bc, 0.58, 0.32],
  ["red", 0xcc3515, 0.35, 0.34],
])
  mats[name] = new T.MeshStandardMaterial({
    color,
    metalness: m,
    roughness: r,
    side: T.DoubleSide,
  });
export function part(cat, name, pos, delta, stage, desc) {
  const node = new T.Group(),
    p = { id: parts.length + 1, node, cat, name, desc, pos, delta, stage };
  node.name = name;
  node.position.set(...pos);
  parts.push(p);
  return node;
}
const cache = new Map();
function geo(key, fn) {
  let k = key.join("/");
  if (!cache.has(k)) cache.set(k, fn());
  return cache.get(k);
}
export function mesh(p, m, g, pos = [0, 0, 0]) {
  let material = typeof m === "string" ? mats[m] : m;
  if (!material) throw Error("Unknown material " + m);
  let obj = new T.Mesh(g, material);
  obj.position.set(...pos);
  p.add(obj);
  return obj;
}
const orient = (o, a, base = "z") => {
  let v = (k) =>
    new V(
      ...(typeof k === "string"
        ? { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[k]
        : k),
    ).normalize();
  o.quaternion.setFromUnitVectors(v(base), v(a));
  return o;
};
export function box(p, m, pos, d, b = 1) {
  return mesh(
    p,
    m,
    geo(["b", ...d, b], () =>
      b > 0
        ? new RoundedBoxGeometry(
            ...d,
            2,
            Math.min(...d.map((x) => x * 0.45), b),
          )
        : new T.BoxGeometry(...d),
    ),
    pos,
  );
}
export function cyl(p, m, pos, r, h, a = "z", n = 40) {
  return orient(
    mesh(
      p,
      m,
      geo(["c", r, h, n], () => new T.CylinderGeometry(r, r, h, n)),
      pos,
    ),
    a,
    "y",
  );
}
export function ring(p, m, pos, r, R, h, a = "z") {
  return orient(
    mesh(
      p,
      m,
      geo(["r", r, R, h], () => {
        let b = Math.min(0.65, h * 0.22, (R - r) * 0.25),
          q = h / 2;
        return new T.LatheGeometry(
          [
            [r, -q + b],
            [r + b, -q],
            [R - b, -q],
            [R, -q + b],
            [R, q - b],
            [R - b, q],
            [r + b, q],
            [r, q - b],
            [r, -q + b],
          ].map((v) => new T.Vector2(...v)),
          64,
        );
      }),
      pos,
    ),
    a,
    "y",
  );
}
export function torus(p, m, pos, r, b, a = "z") {
  return orient(
    mesh(
      p,
      m,
      geo(["t", r, b], () => new T.TorusGeometry(r, b, 10, 72)),
      pos,
    ),
    a,
  );
}
export function ball(p, m, pos, s) {
  let o = mesh(
    p,
    m,
    geo(["s"], () => new T.SphereGeometry(1, 36, 22)),
    pos,
  );
  o.scale.set(...s);
  return o;
}
export function rod(p, m, A, B, r) {
  let d = new V(...B).sub(new V(...A));
  return cyl(
    p,
    m,
    new V(...A).lerp(new V(...B), 0.5).toArray(),
    r,
    d.length(),
    d.toArray(),
    16,
  );
}
export function pipe(p, m, pts, r) {
  return mesh(
    p,
    m,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((a) => new V(...a))),
      pts.length * 7,
      r,
      12,
      false,
    ),
  );
}
export function bolt(p, pos, r = 4, a = "z", m = "steel") {
  return cyl(p, m, pos, r, r * 0.88, a, 6);
}
