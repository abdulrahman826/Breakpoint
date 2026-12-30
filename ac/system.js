import { T, part, box, cyl, ring, torus, pipe, rod, ball, bolt } from "./kit";
export const names = [
  "Indoor housing",
  "Inlet filters",
  "Evaporator",
  "Cross-flow blower",
  "Air outlet & drain",
  "Indoor electronics",
  "Outdoor housing",
  "Axial fan",
  "Condenser",
  "Outdoor electronics",
  "Rotary compressor",
  "Motor & pump",
  "Valves & pipework",
  "Connecting lines",
];
export const notes = [
  "The housing directs return air through the filters.",
  "Removes dust from the inlet stream.",
  "Cold refrigerant absorbs heat from room air.",
  "Pushes conditioned air along the wide outlet.",
  "Steers air and collects condensed water.",
  "Reads temperature and commands the blower.",
  "Supports and protects the outdoor assemblies.",
  "Moves outdoor air through the condenser.",
  "Rejects heat to the outdoor air.",
  "Regulates the compressor and fan.",
  "A sealed shell houses the motor and pump.",
  "An eccentric shaft turns a roller in the compression chamber.",
  "Copper tubes connect the high and low sides.",
  "The line set joins the indoor and outdoor units.",
];
const X = 256,
  Z = 5;
export function compressor() {
  const make = (name, y, delta, stage, desc, cat = 11) =>
    part(cat, name, [X, y, Z], delta, stage, desc);
  let p = make(
    "Compressor shell",
    -94,
    [225, 0, 70],
    1,
    "Welded steel vessel enclosing the rotary pump and electric motor.",
    10,
  );
  ring(p, "black", [0, 0, 0], 72, 77, 237, "y");
  for (const y of [-116, 104]) torus(p, "edge", [0, y, 0], 76, 2.3, "y");
  box(p, "silver", [0, 35, 76], [64, 49, 1], 0);
  for (let k = 0; k < 6; k++)
    box(p, "iron", [-3, 49 - k * 6, 77], [k === 0 ? 44 : 52, 2, 1], 0);
  p.userData.cover = true;
  p = make(
    "Discharge dome",
    24,
    [0, 224, 0],
    1,
    "The discharge line carries hot gas to the outdoor coil.",
    10,
  );
  ball(p, "black", [0, 0, 0], [77, 24, 77]);
  torus(p, "iron", [0, 0, 0], 76, 3, "y");
  p = make(
    "Terminal block",
    52,
    [0, 274, 0],
    1,
    "Insulated feedthrough for the compressor windings.",
    10,
  );
  cyl(p, "rubber", [0, 0, 0], 28, 18, "y");
  for (let i = -1; i < 2; i++) cyl(p, "brass", [i * 14, 12, 0], 3, 20, "y");
  p = make(
    "Mounting foot",
    -220,
    [0, -186, 0],
    2,
    "The base transfers load into the vibration isolators.",
    10,
  );
  cyl(p, "iron", [0, 0, 0], 82, 10, "y");
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    const b = part(
      10,
      "Isolation mount " + (i + 1),
      [X + 69 * Math.cos(a), -241, Z + 69 * Math.sin(a)],
      [65 * Math.cos(a), -220, 65 * Math.sin(a)],
      2,
      "Rubber reduces vibration transmitted into the chassis.",
    );
    cyl(b, "rubber", [0, 0, 0], 16, 32, "y");
    bolt(b, [0, 30, 0], 8, "y");
  }
  p = make(
    "Stator core",
    -48,
    [-136, 102, 0],
    3,
    "Laminated electrical steel carries the motor’s magnetic flux.",
  );
  ring(p, "iron", [0, 0, 0], 45, 71, 94, "y");
  for (let i = -5; i <= 5; i++) torus(p, "edge", [0, i * 8, 0], 70.7, 0.8, "y");
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6,
      q = part(
        11,
        "Copper winding " + (j + 1),
        [X + 54 * Math.cos(a), -48, Z + 54 * Math.sin(a)],
        [-136 + 45 * Math.cos(a), 102, 45 * Math.sin(a)],
        4,
        "The inverter energises these coils to produce a rotating field.",
      );
    q.rotation.y = -a;
    box(q, "copper", [0, 0, 0], [20, 114, 18], 8);
    for (let i = -3; i <= 3; i++)
      torus(q, "copper", [i * 2, 51, 0], 8, 1.4, "x");
  }
  p = make(
    "Motor rotor",
    -48,
    [0, 68, 0],
    4,
    "Turns inside the stator and drives the eccentric shaft.",
  );
  ring(p, "steel", [0, 0, 0], 13, 41, 89, "y");
  for (let i = 0; i < 10; i++) {
    let a = (i * Math.PI) / 5;
    box(
      p,
      "iron",
      [40 * Math.cos(a), 0, 40 * Math.sin(a)],
      [3, 81, 4],
      0,
    ).rotation.y = -a;
  }
  p.userData.motion = (t) => (pRotor.rotation.y = t);
  const pRotor = p;
  p = make(
    "Eccentric shaft",
    -95,
    [0, 0, 0],
    5,
    "An offset journal moves the roller around the cylinder.",
  );
  cyl(p, "chrome", [0, 0, 0], 13, 184, "y");
  cyl(p, "steel", [9, -61, 0], 20, 38, "y");
  const shaft = p;
  p.userData.motion = (t) => (shaft.rotation.y = t);
  p = make(
    "Upper bearing",
    -116,
    [0, -15, 0],
    4,
    "Supports the shaft at the top of the cylinder.",
  );
  ring(p, "brass", [0, 0, 0], 13, 51, 14, "y");
  p = make(
    "Pump cylinder",
    -156,
    [-142, -60, 0],
    3,
    "The vane divides the inlet pocket from the shrinking discharge pocket.",
  );
  ring(p, "iron", [0, 0, 0], 48, 68, 50, "y");
  p.userData.cover = true;
  p = make(
    "Rolling piston",
    -156,
    [0, -64, 0],
    4,
    "The roller follows the offset journal inside the stationary cylinder.",
  );
  const roller = ring(p, "silver", [9, 0, 0], 20, 39, 48, "y");
  p.userData.motion = (t) =>
    roller.position.set(9 * Math.cos(t), 0, -9 * Math.sin(t));
  p = make(
    "Sliding vane",
    -156,
    [78, -64, 0],
    4,
    "Maintains a moving boundary between suction and compression.",
  );
  const vane = box(p, "brass", [51, 0, 0], [26, 45, 5]);
  p.userData.motion = (t) =>
    (vane.position.x =
      13 + 9 * Math.cos(t) + Math.sqrt(39 ** 2 - (9 * Math.sin(t)) ** 2));
  p = make(
    "Lower bearing plate",
    -194,
    [0, -108, 0],
    3,
    "Closes the compression chamber and locates the lower shaft.",
  );
  ring(p, "steel", [0, 0, 0], 13, 68, 17, "y");
  for (let i = 0; i < 6; i++) {
    let a = (i * Math.PI) / 3;
    bolt(p, [56 * Math.cos(a), -10, 56 * Math.sin(a)], 5, "y");
  }
  const tube = (name, pts, r, delta, d) =>
    pipe(part(12, name, [0, 0, 0], delta, 3, d), "copper", pts, r);
  tube(
    "Discharge tube",
    [
      [288, 43, 0],
      [289, 103, 0],
      [255, 130, -54],
      [185, 139, -87],
      [168, 221, -130],
      [142, 228, -130],
    ],
    7,
    [80, 130, -50],
    "Hot compressed vapour enters the condenser.",
  );
  tube(
    "Liquid return bend",
    [
      [142, -228, -130],
      [195, -228, -126],
      [288, -193, -111],
      [340, -128, -98],
      [390, -95, -38],
    ],
    5,
    [145, -62, -46],
    "Carries condensed refrigerant to the small service valve.",
  );
  tube(
    "Suction tube",
    [
      [390, -166, -38],
      [346, -166, -40],
      [334, -155, -20],
      [315, -156, 0],
    ],
    10,
    [163, -105, 24],
    "Low-pressure vapour returns from the indoor coil.",
  );
  for (const [i, y] of [-95, -166].entries()) {
    p = part(
      12,
      i ? "Gas service valve" : "Liquid service valve",
      [399, y, -38],
      [210, -i * 85, 20],
      2,
      "Provides a connection for the refrigerant line set.",
    );
    cyl(p, "brass", [0, 0, 0], 15, 44, "x", 6);
    cyl(p, "brass", [0, 0, 12], 13, 31);
    bolt(p, [0, 0, 32], 15, "z", "brass");
  }
}
export const lines = [
  [
    [611, -230, -38],
    [699, -230, -38],
    [737, -167, -85],
    [737, 356, -170],
    [690, 445, -170],
    [135, 445, -128],
  ],
  [
    [611, -301, -38],
    [725, -301, -38],
    [779, -235, -85],
    [779, 404, -170],
    [718, 478, -170],
    [135, 478, -128],
  ],
];
export function connections() {
  lines.forEach((points, i) =>
    pipe(
      part(
        13,
        i ? "Vapour line" : "Liquid line",
        [0, 0, 0],
        [0, 0, 0],
        2,
        i
          ? "Returns vapour to the compressor."
          : "Feeds the indoor expansion device in this cooling layout.",
      ),
      i ? "rubber" : "copper",
      points,
      i ? 13 : 6,
    ),
  );
  let p = part(
    2,
    "Expansion valve",
    [360, -15, -110],
    [125, -38, -50],
    3,
    "Meters refrigerant into the evaporator and lowers its pressure.",
  );
  cyl(p, "brass", [0, 0, 0], 11, 38, "z", 6);
  cyl(p, "black", [0, 10, 0], 10, 19, "y");
}
