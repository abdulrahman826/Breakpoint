import { finish, motorDetails, rollingSet } from "./detail";
import { engine } from "./engine";
import {
  T,
  box,
  cyl,
  ring,
  torus,
  ball,
  pipe,
  rod,
  bolt,
  mesh,
} from "../ac/kit";
import { smooth } from "../planetary/model";
const tau = 2 * Math.PI,
  O = [0, 0, 0],
  radial = (a, r, z = 0) => [r * Math.cos(a), r * Math.sin(a), z];
const spin = (n, a) => (n.rotation.z = -a);
export function teaching(id) {
  const root = new T.Group(),
    entries = [],
    moves = [];
  function part(
    group,
    category,
    name,
    info,
    base,
    delta,
    cover = false,
    move = null,
    stage = 1,
  ) {
    const node = new T.Group();
    node.name = name;
    root.add(node);
    const key = "detail_" + (entries.length + 1);
    entries.push({
      info: {
        key,
        name,
        info,
        meshes: [],
        group: group < 0 ? "" : "group_" + group,
        category,
      },
      cover,
      surfaces: [],
    });
    const offset = new T.Vector3(...delta);
    const rotatingOffset = / ball \d+$|^Cage bar |^Shaft key$/.test(name)
      ? offset.clone()
      : null;
    const zAxis = new T.Vector3(0, 0, 1);
    moves.push((f, a, slip) => {
      node.position.set(...base);
      move?.(node, a, slip);
      node.position.addScaledVector(
        rotatingOffset
          ? rotatingOffset.copy(offset).applyAxisAngle(zAxis, node.rotation.z)
          : offset,
        smooth(f, stage * 0.15, stage * 0.15 + 0.54),
      );
    });
    return node;
  }
  (id === "motor" ? motor : engine)(part);
  entries.forEach(({ surfaces, info }, i) => {
    const finishes = new Map();
    root.children[i].traverse((o) => {
      if (!o.isMesh) return;
      finish(id, o);
      if (!finishes.has(o.material))
        finishes.set(o.material, o.material.clone());
      o.material = finishes.get(o.material);
      o.userData.part = info.key;
      surfaces.push(o);
    });
  });
  function pose(f, a, slip = 0.04) {
    for (const move of moves) move(f, a, slip);
    root.updateMatrixWorld(true);
  }
  pose(0, 0);
  return { root, entries, pose };
}
function motor(part) {
  const turn = (n, a, s) => spin(n, a * (1 - s));
  const housing = part(
    0,
    "Frame",
    "Finned frame",
    "Air from the rear passes along the ribs to remove heat.",
    O,
    [0, 0, -172],
    true,
    null,
    0,
  );
  ring(housing, "blue", O, 80, 86, 145);
  for (let i = 0; i < 48; i++) {
    let a = (tau * i) / 48;
    box(housing, "blue", radial(a, 91), [13, 2.4, 138], 0.7).rotation.z = a;
  }
  for (let s of [-1, 1]) {
    let foot = part(
      0,
      "Frame",
      s > 0 ? "Right foot" : "Left foot",
      "Transfers reaction torque to the base.",
      [s * 61, -91, 0],
      [s * 60, -54, -171],
    );
    box(foot, "blue", O, [46, 12, 134], 3);
    box(foot, "blue", [-s * 11, 17, 0], [13, 30, 115], 2);
    for (let z of [-47, 47]) bolt(foot, [s * 10, 7, z], 6, "y");
    const end = s > 0 ? "Drive" : "Rear";
    let bell = part(
      0,
      "Frame",
      end + " shield",
      "Locates the bearing coaxially with the stator.",
      [0, 0, s * 78],
      [0, 0, s > 0 ? 326 : -243],
      s > 0,
      null,
      0,
    );
    ring(bell, "blue", O, 32, 90, 12);
    ring(bell, "blue", [0, 0, s * 6], 77, 80, 5);
    torus(bell, "steel", [0, 0, s * 6], 86, 0.8);
    ring(bell, "steel", [0, 0, s * 7], 32, 40, 12);
    torus(bell, "silver", O, 90, 1);
    for (let j = 0; j < 8; j++) {
      let a = (j * tau) / 8;
      box(bell, "blue", radial(a, 61, s * 7), [44, 4, 6]).rotation.z = a;
    }
    for (let j = 0; j < 4; j++) {
      let a = (tau * (j + 0.5)) / 4;
      let screw = part(
        3,
        "Hardware",
        end + " tie bolt " + (j + 1),
        "Clamps the end shield against its register.",
        radial(a, 82, s * 85),
        radial(a, 35, s > 0 ? 369 : -285),
        false,
        null,
        0,
      );
      cyl(screw, "steel", [0, 0, -s * 15], 3, 30);
      bolt(screw, O, 5);
      cyl(screw, "dark", [0, 0, s * 2.25], 2.65, 0.3, "z", 6);
      for (let j = 0; j < 7; j++)
        torus(screw, "iron", [0, 0, -s * (20 + j * 1.45)], 3, 0.42);
    }
    let bearing = part(
      s > 0 ? 2 : 7,
      "Bearings",
      end + " bearing",
      "Steel races and rolling elements support the shaft while maintaining the air gap.",
      [0, 0, s * 80],
      [0, 0, s > 0 ? 260 : -86],
      false,
      null,
      2,
    );
    ring(bearing, "steel", O, 29, 32, 15);
    rollingSet(
      part,
      s > 0 ? 2 : 7,
      end + " bearing",
      [0, 0, s * 80],
      s > 0 ? 260 : -86,
      25,
      4,
      14,
      turn,
    );
    let race = part(
      7,
      "Rotor",
      end + " shorting ring",
      "Joins all bar ends to complete the induced current paths.",
      [0, 0, s * 54],
      [0, 0, s > 0 ? 222 : 58],
      false,
      turn,
      2,
    );
    ring(race, "brass", O, 37, 48, 7);
  }
  let core = part(
    6,
    "Stator",
    "Stator laminations",
    "Insulated sheets reduce eddy current loss. Slots locate the copper windings.",
    O,
    [0, 0, -35],
    false,
    null,
    2,
  );
  ring(core, "iron", O, 62, 79, 104);
  for (let i = -50; i <= 50; i += 5) torus(core, "edge", [0, 0, i], 79, 0.65);
  for (let i = 0; i < 18; i++) {
    let a = (i * tau) / 18;
    box(core, "steel", radial(a, 56.7), [11, 7, 104], 0.5).rotation.z = a;
    let c = part(
      6,
      "Stator",
      "Phase " + "ABC"[i % 3] + " coil " + (1 + Math.floor(i / 3)),
      "Alternating currents in three winding sets create a travelling magnetic field. End turns are schematic.",
      O,
      radial(a, 66, -35),
      false,
      null,
      3,
    );
    c.rotation.z = a + tau / 36;
    for (const j of [-3, -1, 1, 3])
      rod(c, "copper", [57, j, -54], [57, j, 54], 0.83);
    for (let k = -1; k <= 1; k++)
      pipe(
        c,
        "copper",
        [
          [55, k * 3, -49],
          [57, k * 3, -59],
          [59, k * 3, -63],
          [60, k * 3, -55],
          [60, k * 3, -40],
          [60, k * 3, 40],
          [60, k * 3, 55],
          [59, k * 3, 63],
          [57, k * 3, 59],
          [55, k * 3, 49],
          [55, k * 3, -49],
        ],
        1.48,
      );
  }
  let sh = part(
    7,
    "Rotor",
    "Output shaft",
    "Delivers mechanical power to a coupling through the key.",
    [0, 0, 13],
    [0, 0, 139],
    false,
    turn,
    2,
  );
  cyl(sh, "chrome", O, 16, 275);
  cyl(sh, "iron", [0, 0, 138], 4, 1);
  ring(sh, "steel", [0, 0, 85], 16, 19, 6);
  box(
    part(
      7,
      "Rotor",
      "Shaft key",
      "Prevents relative rotation of shaft and coupling.",
      O,
      [0, 45, 154],
      false,
      turn,
    ),
    "steel",
    [0, 16, 127],
    [8, 6, 39],
  );
  let rotor = part(
    7,
    "Rotor",
    "Rotor stack",
    "The magnetic field crosses the small clearance to this laminated iron core.",
    O,
    [0, 0, 139],
    false,
    turn,
    2,
  );
  ring(rotor, "iron", O, 16, 46, 102);
  for (let s of [-1, 1]) {
    ring(rotor, "steel", [0, 0, s * 51], 16, 36, 1);
    for (let n = 0; n < 8; n++)
      cyl(rotor, "dark", radial((n * tau) / 8, 30, s * 51.6), 3, 0.4);
  }
  for (let z = -49; z <= 49; z += 5) torus(rotor, "steel", [0, 0, z], 46, 0.45);
  for (let i = 0; i < 24; i++) {
    let a = (tau * i) / 24;
    let bar = part(
      7,
      "Rotor",
      "Cage bar " + (i + 1),
      "Relative motion induces current in this conductor. Interaction with the field produces torque.",
      O,
      radial(a, 27, 139),
      false,
      turn,
      3,
    );
    let pivot = new T.Group();
    bar.add(pivot);
    pivot.rotation.z = a;
    cyl(pivot, "brass", [46, 0, 0], 2.6, 104);
  }
  let fan = part(
    1,
    "Cooling",
    "Cooling fan",
    "The hub must grip the shaft to move air over the frame.",
    [0, 0, -104],
    [0, 0, -289],
    false,
    turn,
  );
  ring(fan, "black", O, 16, 26, 18);
  ring(fan, "dark", O, 25, 73, 3);
  for (let i = 0; i < 12; i++) {
    let a = (tau * i) / 12;
    box(fan, "dark", radial(a, 51, -9), [48, 4, 17]).rotation.z = a + 0.23;
  }
  let guard = part(
    0,
    "Cooling",
    "Ventilated fan cowl",
    "Protects the impeller while admitting cooling air.",
    [0, 0, -114],
    [0, 0, -345],
    true,
    null,
    0,
  );
  ring(guard, "blue", O, 91, 94, 58);
  for (let r = 10; r < 94; r += 8) torus(guard, "blue", [0, 0, -29], r, 1.7);
  for (let i = 0; i < 8; i++)
    rod(guard, "blue", [0, 0, -29], radial((i * tau) / 8, 92, -29), 2);
  let block = part(
    4,
    "Supply",
    "Terminal box",
    "Contains six winding terminals and links.",
    [0, 105, 0],
    [0, 40, -125],
  );
  box(block, "blue", O, [85, 21, 75], 4);
  box(block, "white", [0, 13, 0], [72, 7, 60]);
  for (let i = 0; i < 6; i++)
    bolt(
      part(
        4,
        "Supply",
        "Terminal " + (i + 1),
        "Clamps a winding lead to the connection block.",
        [22 * ((i % 3) - 1), 123, i < 3 ? -14 : 14],
        [0, 57, -125],
      ),
      O,
      5,
      "y",
      "brass",
    );
  box(
    part(
      4,
      "Supply",
      "Terminal lid",
      "Shields connections from contact.",
      [0, 135, 0],
      [0, 84, -125],
      true,
    ),
    "blue",
    O,
    [86, 11, 76],
    4,
  );
  cyl(
    part(
      4,
      "Supply",
      "Cable gland",
      "Grips and seals the cable jacket.",
      [51, 106, 0],
      [62, 36, -125],
    ),
    "black",
    O,
    11,
    23,
    "x",
    8,
  );
  let plate = part(
    5,
    "Frame",
    "Rating plate",
    "Reference example for a four-pole, 50 Hz machine.",
    [98, 0, 0],
    [58, 28, -179],
    true,
  );
  box(plate, "silver", O, [2, 42, 66]);
  for (let y = -12; y <= 12; y += 6)
    for (let j = 0; j < 4; j++)
      box(
        plate,
        "iron",
        [1, y, 16 - j * 11],
        [0.45, 1.3, 5 + ((y + 12 + j) % 4)],
        0,
      );
  for (const y of [-17, 17])
    for (const z of [-29, 29]) cyl(plate, "steel", [1, y, z], 1.4, 1, "x");
  box(plate, "blue", [1.1, 0, -24], [0.45, 32, 5]);
  motorDetails(part);
  let field = part(
    -1,
    "Diagram",
    "Rotating field marker",
    "Orange pointer represents synchronous speed. Watch it gain on the shaft key.",
    O,
    [0, 0, -35],
    false,
    spin,
  );
  cyl(field, "paint", [0, 61, 70], 7, 5, "z", 3);
  box(field, "paint", [0, 50, 70], [4, 14, 4]);
}
