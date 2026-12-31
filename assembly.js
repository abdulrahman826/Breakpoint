import * as T from "three";
import { working, state, smooth, names as gearNames } from "./planetary/model";
import { parts } from "./ac/kit";
import { indoor } from "./ac/indoor";
import { outdoor } from "./ac/outdoor";
import { compressor, connections, names as acNames } from "./ac/system";

// The case engine addresses service groups. Keep a second ID for precise picking.
function serviceGroup(p, ac) {
  if (!ac) {
    if (p.cat === 3) return p.name.startsWith("Sun gear") ? 4 : 0;
    if (p.cat === 5) return p.name.startsWith("Output shaft") ? 0 : 3;
    return [6, 7, 2, 0, 1, 3, 5, 5, 7][p.cat];
  }
  if (p.name === "Fan guard") return 2;
  if (p.cat === 6 && p.name.includes("mounting rail")) return 3;
  if (p.cat === 7) return 1;
  if (p.cat === 4 && /^(Swing vane|Direction fin|Vane actuator)/.test(p.name))
    return 5;
  if (p.cat === 13) return null;
  return p.cat <= 5 ? 4 : 0;
}
import { teaching } from "./classroom/models";
export function assembly(id) {
  if (id === "motor" || id === "engine") return teaching(id);
  const ac = id === "ac";
  if (ac) {
    parts.length = 0;
    indoor();
    outdoor();
    compressor();
    connections();
  }
  const elements = ac ? parts.splice(0) : working();
  const root = new T.Group();
  const entries = elements.map((p) => {
    const group = serviceGroup(p, ac);
    const key = "detail_" + p.id;
    const info = {
      key,
      name: p.name,
      info: p.desc,
      meshes: [],
      group: group === null ? "" : "group_" + group,
      category: (ac ? acNames : gearNames)[p.cat],
    };
    const cover = ac ? !!p.node.userData.cover : !!(p.shell && p.front);
    root.add(p.node);
    const surfaces = [];
    const finishes = new Map();
    p.node.traverse((o) => {
      if (!o.isMesh) return;
      if (!finishes.has(o.material))
        finishes.set(o.material, o.material.clone());
      o.material = finishes.get(o.material);
      o.userData.part = key;
      surfaces.push(o);
    });
    return { info, cover, surfaces };
  });
  function pose(f, angle, fan = 1) {
    const t = state(f, angle),
      s = smooth(f, 0.04, 0.95);
    for (const p of elements) {
      const node = p.node;
      if (!ac) {
        const [x, y, z, rz] = p.pose(t);
        node.position.set(x, y, z);
        node.rotation.z = rz;
        continue;
      }
      const start = (p.stage - 1) * 0.162;
      const d =
        p.cat === 10 || p.cat === 11
          ? 0
          : 0.85 * smooth(f, start, start + 0.35);
      node.position.set(...p.pos).addScaledVector(new T.Vector3(...p.delta), d);
      if (p.cat <= 5)
        node.position.add(new T.Vector3(-225 - 70 * s, 460 + 180 * s, 0));
      else if (p.cat !== 13)
        node.position.add(new T.Vector3(190 + 55 * s, -135 - 130 * s, 0));
      else node.position.x += 240 * s;
      node.userData.motion?.(p.name === "Axial fan" ? angle * fan : angle);
    }
    root.updateMatrixWorld(true);
  }
  return { root, entries, pose };
}
