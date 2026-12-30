import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as T from "three";
import { mats, notes } from "./model";
export async function original() {
  const encoded = window.payload;
  const bytes = new Uint8Array(
    Math.floor((encoded.length * 3) / 4) -
      (encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0),
  );
  for (let j = 0; j < encoded.length; j += 131072) {
    let s = atob(encoded.slice(j, j + 131072));
    for (let k = 0; k < s.length; k++) bytes[j * 0.75 + k] = s.charCodeAt(k);
  }
  const glb = await new GLTFLoader().parseAsync(bytes.buffer, "");
  glb.scene.updateMatrixWorld(true);
  const parts = [];
  const info = (i) => {
    if (i >= 8 && i <= 87) return [6, "Rolling ball " + (i - 7), mats.silver];
    if (i >= 88 && i <= 97)
      return [i < 94 ? 6 : 7, "Bearing row " + (i - 87), mats.steel];
    if (i >= 124 && i <= 126)
      return [5, "Planet pin " + "ACB"[i - 124], mats.machined];
    if (i === 127) return [3, "Input shaft", mats.steel];
    if (i === 129) return [5, "Output shaft", mats.machined];
    if (i === 128) return [2, "Sectioned annulus", mats.edge];
    if (i === 133) return [5, "Three-arm carrier", mats.iron];
    if (i === 134) return [3, "Sun gear", mats.copper];
    if ([130, 131, 132, 138, 139, 140].includes(i))
      return [
        4,
        "Planet " +
          { 130: "A", 131: "B", 132: "C", 138: "C", 139: "A", 140: "B" }[i] +
          (i < 138 ? " · body" : " · detail"),
        mats.steel,
      ];
    if (i === 0 || [1, 2, 136, 137, 141].includes(i))
      return [
        0,
        {
          0: "Mounting feet",
          1: "Housing flange",
          2: "Rear plate",
          136: "Rear hub",
          137: "Front casing",
          141: "Section detail",
        }[i],
        mats.body,
      ];
    if (i >= 118 && i <= 123) return [8, "Retainer " + (i - 117), mats.iron];
    if (i < 8) return [i < 5 ? 8 : 7, "Ring set " + i, mats.iron];
    return [1, "Hardware " + (i - 97), mats.edge];
  };
  glb.scene.traverse((o) => {
    if (!o.isMesh) return;
    const i = glb.parser.associations.get(o).meshes;
    const g = o.geometry
      .clone()
      .applyMatrix4(o.matrixWorld)
      .translate(-0.03623419, -0.00563479, 0.00156897)
      .scale(1000, 1000, 1000);
    g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new T.Vector3());
    let [cat, name, mat] = info(i);
    if (i >= 8 && i <= 87 && Math.hypot(c.x, c.y) < 30) cat = 7;
    const node = new T.Group(),
      obj = new T.Mesh(g, mat);
    node.add(obj);
    const d = Math.sign(c.z) || 1,
      r = Math.hypot(c.x, c.y),
      p = {
        node,
        id: i + 1,
        cat,
        name,
        desc: "Imported CAD object " + i + ". " + notes[cat],
        front: c.z > 0,
        shell: [0, 1, 7, 8].includes(cat),
        pose: (t) => {
          let x = 0,
            y = 0,
            z = 0;
          if (cat === 0) z = (i === 0 ? 0 : d * 100) * t.shell;
          if (i === 0) y = -33 * t.shell;
          if (cat === 1) z = d * 130 * t.fast;
          if (cat === 2) z = -50 * t.ring;
          if (cat === 3) z = i === 134 ? 32 * t.sun : 76 * t.shaft;
          if (cat === 5) z = -(i === 129 ? 70 * t.shaft : 24 * t.carrier);
          if (cat === 4 || (cat === 6 && r > 19 && r < 75)) {
            let a =
              (Math.round(
                ((Math.atan2(c.y, c.x) + Math.PI / 2) * 3) / (2 * Math.PI),
              ) *
                2 *
                Math.PI) /
                3 -
              Math.PI / 2;
            x = Math.cos(a) * 31 * t.fan;
            y = Math.sin(a) * 31 * t.fan;
            z = 12 * t.planet + (cat === 6 ? d * 12 * t.planet : 0);
          } else if (cat === 6 || cat === 7 || cat === 8)
            z = d * (64 * t.shell + 12 * t.bearing);
          return [x, y, z, 0];
        },
      };
    obj.userData.item = p;
    parts[i] = p;
  });
  return parts;
}
