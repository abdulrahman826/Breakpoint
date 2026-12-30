import { T, part, mesh, box, cyl, ring, pipe, rod, bolt } from "./kit.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const satin = (color, metalness, roughness) =>
  new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
  });
const fin = satin(0x5684a1, 0.66, 0.3),
  navy = satin(0x234461, 0.36, 0.36),
  pcb = satin(0x0a6256, 0.22, 0.36),
  pearl = satin(0xefefec, 0.07, 0.26),
  grille = satin(0xacc5cf, 0.21, 0.48);
const led = new T.MeshStandardMaterial({
  color: 0xc6faff,
  emissive: 0x42e4ff,
  emissiveIntensity: 1.5,
});
// Section points run in the depth / height plane. Sweep the moulding along X.
function profile(p, mat, length, pts, r = 1) {
  const shape = new T.Shape(pts.map(([z, y]) => new T.Vector2(-z, y)));
  const g = new T.ExtrudeGeometry(shape, {
    depth: length - 2 * r,
    bevelSize: r,
    bevelThickness: r,
    bevelSegments: 3,
  });
  g.translate(0, 0, -length / 2 + r);
  g.rotateY(Math.PI / 2);
  return mesh(p, mat, g);
}
function grid(p, mat, rows) {
  const geometries = rows.map(([x, y, z, w, h, d, a = 0]) =>
    new T.BoxGeometry(w, h, d).rotateX(a).translate(x, y, z),
  );
  const g = mergeGeometries(geometries);
  geometries.forEach((g) => g.dispose());
  return mesh(p, mat, g);
}
function shell(p) {
  p.userData.cover = true;
  return p;
}
export function indoor() {
  let p = part(
    0,
    "Wall mounting rail",
    [0, 0, -112],
    [0, 0, -204],
    5,
    "Supports the rear chassis and locates the indoor unit against the wall.",
  );
  box(p, "steel", [0, 91, 0], [732, 44, 4]);
  box(p, "steel", [0, -102, 0], [662, 26, 4]);
  for (const i of [-1, 1]) {
    box(p, "steel", [280 * i, 0, 0], [46, 213, 4]);
    box(p, "silver", [280 * i, 110, 5], [60, 5, 12]);
    for (const y of [-102, 85]) bolt(p, [280 * i, y, 3], 6);
  }
  p = part(
    0,
    "Air scroll and backplate",
    [0, 0, -99],
    [0, 0, -107],
    4,
    "The moulded scroll guides air from the tangential fan to the outlet.",
  );
  box(p, "body", [0, 0, 0], [830, 237, 13], 6);
  const scroll = profile(p, "iron", 726, [
    [6, -16],
    [11, -43],
    [24, -68],
    [59, -94],
    [111, -114],
    [166, -124],
    [166, -118],
    [112, -108],
    [61, -88],
    [30, -62],
    [17, -41],
    [12, -16],
  ]);
  scroll.position.x = -37;
  for (const s of [-1, 1]) {
    p = shell(
      part(
        0,
        (s === 1 ? "Right" : "Left") + " end cap",
        [s * 418, 0, 0],
        [s * 202, 18, 15],
        1,
        "Encloses the service cavity and shields the moving components.",
      ),
    );
    profile(
      p,
      pearl,
      14,
      [
        [-108, 128],
        [-88, 134],
        [64, 134],
        [93, 128],
        [104, 111],
        [110, 45],
        [104, -55],
        [84, -102],
        [49, -127],
        [5, -136],
        [-73, -136],
        [-103, -120],
      ],
      3,
    );
    for (const y of [-95, 98]) {
      const b = shell(
        part(
          0,
          (s === 1 ? "Right" : "Left") +
            (y > 0 ? " upper" : " lower") +
            " case screw",
          [425 * s, y, -51],
          [s * 248, 18, 15],
          1,
          "Secures the removable side panel to the chassis.",
        ),
      );
      bolt(b, [0, 0, 0], 4, [s, 0, 0]);
      cyl(b, "steel", [-9 * s, 0, 0], 2.1, 18, "x");
    }
  }
  p = shell(
    part(
      0,
      "Intake grille",
      [0, 130, -10],
      [0, 167, -15],
      1,
      "Returns room air to the filter section.",
    ),
  );
  box(p, "white", [0, 0, -88], [821, 10, 19], 4);
  box(p, "white", [0, 0, 84], [821, 10, 21], 4);
  for (const s of [-1, 1]) box(p, "white", [s * 392, 0, 0], [38, 10, 160], 4);
  grid(
    p,
    pearl,
    Array.from({ length: 80 }, (_, i) => [-370 + i * 9.37, 0, 0, 3.7, 9, 163]),
  );
  p = shell(
    part(
      0,
      "Front service panel",
      [0, 0, 100],
      [-65, -94, 623],
      1,
      "Covers the washable filters and indoor service connections.",
    ),
  );
  profile(
    p,
    pearl,
    817,
    [
      [-34, 130],
      [-16, 130],
      [-5, 126],
      [4, 114],
      [9, 92],
      [13, 24],
      [12, -20],
      [8, -50],
      [3, -63],
      [-4, -68],
      [-16, -68],
      [-7, -56],
      [2, -21],
      [3, 20],
      [0, 80],
      [-4, 105],
      [-15, 116],
      [-34, 119],
    ],
    3,
  );
  box(p, "steel", [0, -64, 5], [803, 3, 4], 1.2);
  for (const s of [-1, 1]) {
    const badge = box(
      p,
      "paint",
      [-360 + s * 5, 12 + s * 6, 16.4],
      [24, 7, 2],
      0.8,
    );
    badge.rotation.z = 0.09;
  }
  box(p, "black", [322, 23, 16], [98, 42, 3], 1.3);
  for (const [x, d] of [
    [308, "abged"],
    [327, "fgbc"],
  ]) {
    for (const c of d) {
      const [u, v, w, h] = {
        a: [0, 12, 10, 2],
        b: [6, 6, 2, 10],
        c: [6, -6, 2, 10],
        d: [0, -12, 10, 2],
        e: [-6, -6, 2, 10],
        f: [-6, 6, 2, 10],
        g: [0, 0, 10, 2],
      }[c];
      box(p, led, [x + u, 23 + v, 18], [w, h, 1], 0.25);
    }
  }
  ring(p, led, [342, 34, 18], 1.3, 2.6, 1);
  cyl(p, "paint", [359, 23, 18], 2, 1);
  p = part(
    0,
    "Lower sill",
    [0, -130, -14],
    [0, -129, 24],
    2,
    "Forms the lower edge of the outlet and conceals the drain run.",
  );
  box(p, "body", [0, 0, 0], [823, 13, 159], 6);
  box(p, "white", [0, 3, 78], [816, 18, 22], 8);
  for (const s of [-1, 1]) {
    p = shell(
      part(
        1,
        (s < 0 ? "Left" : "Right") + " inlet filter",
        [-36 + s * 177, 31, 84],
        [s * 54, 142, 306],
        2,
        "Washable mesh traps airborne dust before it reaches the evaporator fins.",
      ),
    );
    p.rotation.x = -0.134;
    const lines = [];
    for (let i = 0; i <= 70; i++)
      lines.push([i * 4.89 - 171, 0, 0, 0.64, 165, 1]);
    for (let i = 0; i <= 33; i++)
      lines.push([0, i * 5 - 82.5, 0, 344, 0.64, 1]);
    grid(p, grille, lines);
    for (let i = -2; i <= 2; i++)
      box(p, "edge", [i * 86, 0, 0], [i % 2 === 0 ? 6 : 3, 171, 5]);
    for (let i = -1; i <= 1; i++) box(p, "edge", [0, i * 83, 0], [348, 5, 5]);
    box(p, "body", [0, -79, 7], [48, 10, 12], 3);
    p = shell(
      part(
        1,
        (s < 0 ? "Left" : "Right") + " top filter",
        [-36 + s * 177, 114, -15],
        [s * 55, 224, 74],
        2,
        "Catches particles entering through the upper return grille.",
      ),
    );
    const strips = [];
    for (let i = 0; i < 69; i++) strips.push([i * 5 - 170, 0, 0, 0.68, 1, 144]);
    for (let i = 0; i <= 27; i++)
      strips.push([0, 0, i * 5 - 67.5, 344, 1, 0.68]);
    grid(p, grille, strips);
    for (const j of [-1, 1]) {
      box(p, "edge", [0, 0, j * 70], [348, 4, 5]);
      box(p, "edge", [j * 171, 0, 0], [5, 4, 144]);
    }
  }
  for (let bank = 0; bank < 2; bank++) {
    const pos = bank ? [-38, 72, -29] : [-38, 26, 45];
    const shift = bank ? [0, 146, -78] : [0, 78, 126];
    const tilt = bank ? 1.108 : -0.22;
    p = part(
      2,
      bank ? "Upper evaporator fins" : "Evaporator fin bank",
      pos,
      shift,
      3,
      "Thin aluminium fins increase the area available to transfer heat from room air into the cold refrigerant.",
    );
    p.rotation.x = tilt;
    grid(
      p,
      fin,
      Array.from({ length: 205 }, (_, i) => [
        -342 + i * 3.35,
        0,
        0,
        1.22,
        146,
        26,
      ]),
    );
    for (const i of [-1, 1]) box(p, "silver", [i * 346, 0, 0], [3, 148, 26]);
    p = part(
      2,
      (bank ? "Upper" : "Front") + " copper circuit",
      pos,
      [shift[0] - 46, shift[1] - 22, shift[2] + 56],
      4,
      "Refrigerant boils through the tubing during cooling. The return bends connect adjacent passes.",
    );
    p.rotation.x = tilt;
    for (let j = 0; j < 10; j++) {
      const v = -63 + j * 14;
      cyl(p, "copper", [0, v, 1], 4.7, 702, "x", 20);
      if (j < 9) {
        const d = j % 2 === 0 ? -1 : 1;
        pipe(
          p,
          "copper",
          [
            [351 * d, v, 1],
            [359 * d, v + 1, 1],
            [363 * d, v + 7, 1],
            [359 * d, v + 13, 1],
            [351 * d, v + 14, 1],
          ],
          4.7,
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const size = s < 0 ? 4.8 : 7.2;
    p = part(
      2,
      s < 0 ? "Refrigerant feed" : "Suction return",
      [0, 0, 0],
      [s * 18, -50 * s, -80],
      4,
      s < 0
        ? "Supplies low-pressure refrigerant to the evaporator in this cooling layout."
        : "Carries low-pressure vapour back toward the outdoor compressor.",
    );
    const y = s < 0 ? -15 : 18;
    const inlet =
      s < 0
        ? [
            [313, -35.3, 59.7],
            [323, -35.3, 59.7],
            [339, -39, 27],
            [360, y, -15],
          ]
        : [
            [313, 43, -85],
            [329, 43, -85],
            [349, 35, -74],
          ];
    pipe(p, "copper", [...inlet, [360, y, -70], [360, y, -128]], size);
    ring(p, "brass", [360, y, -108], size, size + 4, 24);
    ring(p, "seal", [360, y, -72], size, size + 5, 44);
  }
  p = part(
    2,
    "Coil crossover bend",
    [313, 87.7, 32.2],
    [56, 155, 75],
    4,
    "Joins the front and upper banks into a continuous refrigerant path.",
  );
  pipe(
    p,
    "copper",
    [
      [0, 0, 0],
      [9, 0, 0],
      [14, 5, -1.8],
      [9, 11.5, -4.4],
      [0, 11.5, -4.4],
    ],
    4.7,
  );
  p = part(
    3,
    "Cross-flow blower",
    [-38, -15, -26],
    [0, -12, 5],
    5,
    "The motor spins a long cage of swept blades, drawing air through the coil and feeding the outlet.",
  );
  const blades = [];
  for (let j = 0; j < 35; j++) {
    const a = (2 * Math.PI * j) / 35;
    blades.push([
      0,
      44 * Math.cos(a),
      44 * Math.sin(a),
      697,
      10,
      1.25,
      a + 0.58,
    ]);
  }
  grid(p, navy, blades);
  for (let i = -4; i <= 4; i++) ring(p, navy, [i * 87, 0, 0], 35, 49.5, 3, "x");
  for (const i of [-1, 1]) {
    cyl(p, "iron", [i * 348, 0, 0], 40, 5, "x");
    cyl(p, "steel", [i * 360, 0, 0], 5, 25, "x");
  }

  const rotor = p;
  rotor.userData.motion = (a) => {
    rotor.rotation.x = a;
  };
  p = part(
    3,
    "Left support bushing",
    [-401, -15, -26],
    [-143, -16, 2],
    5,
    "Supports the free end of the blower shaft and damps vibration.",
  );
  ring(p, "rubber", [0, 0, 0], 8, 21, 14, "x");
  ring(p, "brass", [0, 0, 0], 5, 9, 16, "x");
  p = part(
    3,
    "Blower motor",
    [361, -15, -26],
    [214, -32, 12],
    5,
    "Drives the fan shaft independently of the outdoor fan.",
  );
  cyl(p, "silver", [0, 0, 0], 40, 62, "x");
  for (const s of [-1, 1]) {
    cyl(p, "iron", [s * 32, 0, 0], 37, 6, "x");
    cyl(p, "edge", [s * 37, 0, 0], 20, 6, "x");
    ring(p, "black", [s * 25, 0, 0], 38, 41, 4, "x");
  }
  cyl(p, "chrome", [-48, 0, 0], 6, 17, "x");
  for (let j = 0; j < 4; j++)
    bolt(
      p,
      [36, 27 * Math.cos((j * Math.PI) / 2), 27 * Math.sin((j * Math.PI) / 2)],
      3,
      "x",
    );
  p = part(
    4,
    "Condensate trough",
    [-38, -60, 48],
    [0, -89, 121],
    4,
    "Water condensed on the cold fins collects here and flows toward the drain connection.",
  );
  box(p, "body", [0, -8, 0], [725, 4, 60]);
  for (const z of [-27, 27]) box(p, "body", [0, 1, z], [725, 19, 4]);
  for (const x of [-360, 360]) box(p, "body", [x, 0, 0], [5, 20, 58]);
  p = part(
    4,
    "Drain elbow",
    [308, -80, -130],
    [105, -127, -83],
    4,
    "Leads collected water through the wall to the drain hose.",
  );
  pipe(
    p,
    "edge",
    [
      [0, 0, 0],
      [0, 0, 166],
      [0, 12, 185],
      [0, 19, 185],
    ],
    9,
  );
  ring(p, "rubber", [0, 0, 8], 8, 12, 18);
  p = part(
    4,
    "Swing vane",
    [-38, -109, 82],
    [0, -138, 288],
    2,
    "Rotates across the discharge opening to set the vertical direction of supply air.",
  );
  p.rotation.x = -0.26;
  box(p, "white", [0, 0, 0], [710, 6, 64], 2.8);
  cyl(p, "edge", [0, 0, -21], 3.7, 728, "x");
  const vane = p;
  vane.userData.motion = (a) => {
    vane.rotation.x = -0.26 + 0.19 * Math.sin(a * 0.13);
  };
  for (let i = 0; i < 15; i++) {
    const x = -365 + i * 46.6;
    p = part(
      4,
      "Direction fin " + String(i + 1).padStart(2, "0"),
      [x, -87, 58],
      [(i - 7) * 6, -76, 207],
      3,
      "This small vertical blade guides the exiting air to the left or right.",
    );
    box(p, "iron", [0, 0, 0], [2.6, 29, 36]);
    cyl(p, "steel", [0, 0, 0], 1.9, 36, "y", 12);
    p.rotation.y = 0.14;
  }
  p = part(
    4,
    "Vane actuator",
    [339, -100, 63],
    [140, -119, 262],
    3,
    "The geared actuator sets the angle of the horizontal swing vane.",
  );
  cyl(p, "silver", [0, 0, 0], 16, 22, "x");
  cyl(p, "edge", [-14, 0, 0], 8, 10, "x");
  box(p, "black", [7, 9, -13], [17, 14, 11]);
  p = shell(
    part(
      5,
      "Electronics shield",
      [367, 36, 87],
      [197, 78, 222],
      2,
      "Isolates the control board from the airflow and condensate.",
    ),
  );
  box(p, "body", [0, 0, 0], [91, 164, 9], 4);
  for (let j = 0; j < 8; j++)
    box(p, "edge", [0, 46 - j * 5, 4.8], [56, 2, 1], 0.3);
  p = part(
    5,
    "Indoor controller",
    [366, 38, 49],
    [156, 77, 100],
    3,
    "Receives room temperature and remote input and regulates the blower and vane motors.",
  );
  box(p, pcb, [0, 0, 0], [82, 149, 3]);
  box(p, "black", [-10, 14, 5], [31, 32, 6]);
  grid(
    p,
    "silver",
    Array.from({ length: 22 }, (_, i) => [
      i % 2 ? 7 : -27,
      (i % 11) * 2.65 + 1,
      4,
      7,
      1,
      1,
    ]),
  );
  for (let i = 0; i < 3; i++) {
    cyl(p, "iron", [-25 + 24 * i, 49, 11], 10, 20);
    cyl(p, "silver", [-25 + 24 * i, 49, 21], 8, 0.7);
    box(p, "white", [-26 + i * 25, -53, 9], [20, 20, 14]);
  }
  box(p, "blue", [22, -11, 9], [20, 43, 13]);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) bolt(p, [s * 35, t * 69, 2], 3);
  p = part(
    5,
    "Room thermistor",
    [295, 95, 75],
    [88, 150, 136],
    3,
    "Senses return air temperature before it reaches the evaporator.",
  );
  cyl(p, "seal", [0, 0, 0], 3, 28, "x");
  pipe(
    p,
    "black",
    [
      [14, 0, 0],
      [26, 2, 0],
      [48, -9, -10],
      [62, -33, -18],
    ],
    1.3,
  );
  p = part(
    5,
    "Evaporator thermistor",
    [307, 19, 51],
    [90, 5, 110],
    4,
    "Monitors coil temperature to help prevent icing during cooling.",
  );
  cyl(p, "brass", [0, 0, 0], 3, 29, "y");
  pipe(
    p,
    "black",
    [
      [0, 14, 0],
      [9, 32, 8],
      [28, 34, 6],
      [54, 32, 5],
    ],
    1.4,
  );
}
