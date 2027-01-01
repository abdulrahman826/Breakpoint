import { engineDetails, rollingSet } from "./detail";
import { T, box, cyl, ring, torus, pipe, rod, bolt, mesh } from "../ac/kit";
const tau = 2 * Math.PI,
  O = [0, 0, 0];
function section(p, m, r, R, h, y = 0) {
  const s = new T.Shape();
  s.absarc(0, 0, R, 0, Math.PI, false);
  s.absarc(0, 0, r, Math.PI, 0, true);
  s.closePath();
  mesh(
    p,
    m,
    new T.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 32,
    }),
    [0, y - h / 2, 0],
  ).rotation.x = -Math.PI / 2;
}
export function engine(part) {
  const r = 29.9,
    L = 104,
    spin = (n, a) => (n.rotation.z = -a);
  const lift = (a) =>
    r * Math.cos(a) + Math.sqrt(L * L - (r * Math.sin(a)) ** 2);
  const slide = (n, a) => (n.position.y += lift(a));
  let piston = part(
    1,
    "Compression",
    "Piston",
    "Gas pressure on the crown pushes the pin and rod down.",
    O,
    [80, 47, 0],
    false,
    slide,
    2,
  );
  ring(piston, "silver", O, 23, 27.9, 36, "y");
  cyl(piston, "steel", [0, 18, 0], 28, 4, "y");
  for (let i = 0; i < 3; i++) {
    let seal = part(
      1,
      "Compression",
      ["Top compression ring", "Second compression ring", "Oil control ring"][
        i
      ],
      i === 2
        ? "Wipes excess oil from the bore."
        : "Limits gas leakage past the piston.",
      [0, 13 - i * 5, 0],
      [80, 88 - i * 12, 0],
      false,
      slide,
      3,
    );
    ring(seal, "iron", O, 27.6, 28.25, 2, "y");
  }
  cyl(
    part(
      3,
      "Bottom end",
      "Wrist pin",
      "Forms a moving hinge between piston and small end.",
      O,
      [80, 47, 66],
      false,
      slide,
      2,
    ),
    "chrome",
    O,
    6,
    54,
  );
  let link = part(
    3,
    "Bottom end",
    "Connecting rod",
    "Maintains a constant distance between the crankpin and wrist pin.",
    O,
    [0, 0, 96],
    false,
    (n, a) => {
      n.position.set(r * Math.sin(a), r * Math.cos(a), 0);
      n.rotation.z = Math.asin((r * Math.sin(a)) / L);
    },
    2,
  );
  ring(link, "steel", O, 9, 15, 15);
  ring(link, "silver", [0, L, 0], 6, 11, 14);
  box(link, "steel", [0, 53, 0], [11, 81, 9], 2);
  for (let x of [-5, 5]) box(link, "silver", [x, 53, 0], [3, 84, 13]);
  cyl(
    part(
      3,
      "Bottom end",
      "Crankpin",
      "Offsets the big end from the shaft axis to generate torque.",
      O,
      [0, 0, 46],
      false,
      spin,
    ),
    "brass",
    [0, r, 0],
    9,
    34,
  );
  for (let s of [-1, 1]) {
    const side = s > 0 ? "Front" : "Rear";
    let web = part(
      3,
      "Bottom end",
      side + " crank web",
      "Counterweight balances part of the reciprocating mass.",
      [0, 0, s * 18],
      [0, 0, s > 0 ? 131 : -60],
      s > 0,
      spin,
    );
    cyl(web, "iron", [0, -12, 0], 34, 15);
    box(web, "iron", [0, 17, 0], [36, 48, 15], 7);
    cyl(web, "chrome", [0, r, 0], 9, 16);
    cyl(
      part(
        3,
        "Bottom end",
        side + " main journal",
        "Carries torque on the crank axis.",
        [0, 0, s * 49],
        [0, 0, s > 0 ? 150 : -86],
        s > 0,
        spin,
      ),
      "steel",
      O,
      12,
      47,
    );
    let bearing = part(
      3,
      "Bottom end",
      side + " main bearing",
      "Locates the rotating journal in the crankcase.",
      [0, 0, s * 37],
      [0, 0, s > 0 ? 201 : -129],
      s > 0,
    );
    ring(bearing, "silver", O, 20.5, 23, 12);
    rollingSet(
      part,
      3,
      side + " main bearing",
      [0, 0, s * 37],
      s > 0 ? 201 : -129,
      17.5,
      3,
      12,
      spin,
      s > 0,
    );
    let cover = part(
      5,
      "Housing",
      side + " crankcase half",
      "Encloses the rotating assembly and retains lubricant.",
      [0, 0, s * 34],
      [0, 0, s > 0 ? 242 : -175],
      s > 0,
      null,
      0,
    );
    ring(cover, "edge", O, 23, 61, 10);
    ring(cover, "steel", [0, 0, -s * 12], 55, 62, 19);
    for (let j = 0; j < 8; j++) {
      let a = (j * tau) / 8;
      let b = part(
        5,
        "Housing",
        side + " case screw " + (j + 1),
        "Clamps the split case joint.",
        [56 * Math.cos(a), 56 * Math.sin(a), s * 41],
        [16 * Math.cos(a), 16 * Math.sin(a), s > 0 ? 267 : -202],
        s > 0,
        null,
        0,
      );
      bolt(b, O, 4);
      cyl(b, "steel", [0, 0, -s * 10], 2, 19);
    }
  }
  let barrel = part(
    1,
    "Compression",
    "Cylinder liner",
    "The 56.5 mm bore guides the piston through 59.8 mm of travel.",
    [0, 105, 0],
    [-85, 15, 0],
  );
  section(barrel, "steel", 29, 35, 103);
  section(barrel, "chrome", 28.25, 29, 103);
  for (let i = 0; i < 10; i++) section(barrel, "edge", 35, 48, 3, i * 10 - 46);
  let skin = part(
    1,
    "Compression",
    "Cylinder front section",
    "Remove this teaching section to see the rings and piston.",
    [0, 105, 0],
    [-86, 15, 87],
    true,
    null,
    0,
  );
  section(skin, "steel", 28.25, 35, 103);
  skin.rotation.y = Math.PI;
  for (let i = 0; i < 10; i++) section(skin, "edge", 35, 48, 3, i * 10 - 46);
  ring(
    part(
      1,
      "Compression",
      "Head gasket",
      "Seals the joint around the combustion chamber.",
      [0, 157, 0],
      [0, 44, 0],
    ),
    "copper",
    O,
    28.25,
    39,
    1,
    "y",
  );
  let head = part(
    4,
    "Valve train",
    "Cylinder head",
    "Houses the combustion chamber, valves and ports.",
    [0, 181, 0],
    [0, 105, -74],
  );
  section(head, "silver", 26, 42, 47);
  for (let i = 0; i < 4; i++) section(head, "steel", 42, 49, 3, i * 10 - 17);
  box(
    part(
      4,
      "Valve train",
      "Valve cover",
      "Keeps oil inside the cam area.",
      [0, 222, 0],
      [0, 150, 0],
      true,
      null,
      0,
    ),
    "iron",
    O,
    [91, 20, 75],
    7,
  );
  for (let s of [-1, 1]) {
    let intake = s < 0,
      side = intake ? "Intake" : "Exhaust";
    const travel = (a) => {
      let t = (a % (2 * tau)) - (intake ? 0 : 3 * Math.PI);
      return t >= 0 && t <= Math.PI ? 8 * Math.sin(t) ** 2 : 0;
    };
    let valve = part(
      4,
      "Valve train",
      side + " valve",
      intake
        ? "Opens on the intake stroke to admit the charge."
        : "Opens on the exhaust stroke to let spent gases escape.",
      [s * 15, 163, 0],
      [s * 48, 81, 47],
      false,
      (n, a) => (n.position.y -= travel(a)),
      2,
    );
    cyl(valve, "chrome", O, 10, 3, "y");
    cyl(valve, "silver", [0, 19, 0], 2.5, 38, "y");
    cyl(valve, "steel", [0, 36, 0], 7, 3, "y");
    let spring = part(
      4,
      "Valve train",
      side + " spring",
      "Returns the valve to its seat.",
      [s * 15, 176, 0],
      [s * 48, 105, 47],
      false,
      (n, a) => (n.scale.y = 1 - travel(a) / 22),
      2,
    );
    pipe(
      spring,
      "iron",
      Array.from({ length: 85 }, (_, i) => [
        5 * Math.cos((i * tau) / 14),
        (22 * i) / 84,
        5 * Math.sin((i * tau) / 14),
      ]),
      1,
    );
    let port = part(
      s < 0 ? 2 : 4,
      "Gas exchange",
      side + " port",
      intake
        ? "Conducts air towards the inlet valve."
        : "Carries hot gas to the exhaust.",
      [s * 55, 170, 0],
      [s * 99, 55, 0],
    );
    ring(port, "iron", O, 10, 13, 49, "x");
    ring(port, "steel", [s * 20, 0, 0], 13, 18, 5, "x");
  }
  let plug = part(
    0,
    "Ignition",
    "Spark plug",
    "Ignites the compressed charge near the end of compression.",
    [0, 185, 12],
    [0, 132, 75],
  );
  cyl(plug, "white", O, 4, 21, "y");
  bolt(plug, [0, -10, 0], 6, "y");
  cyl(plug, "chrome", [0, -18, 0], 3, 15, "y");
  for (let i = 0; i < 10; i++)
    torus(plug, "steel", [0, -12 - i, 0], 3, 0.49, "y");
  for (let i = 0; i < 6; i++)
    torus(plug, "white", [0, i * 2 - 3, 0], 4, 0.8, "y");
  let inj = part(
    2,
    "Gas exchange",
    "Fuel injector",
    "Meters fuel into the intake port.",
    [-60, 194, 0],
    [-110, 86, 0],
  );
  cyl(inj, "dark", O, 7, 23, "y");
  cyl(inj, "brass", [0, -13, 0], 4, 9, "y");
  torus(inj, "red", [0, 8, 0], 7, 1, "y");
  let cam = part(
    4,
    "Valve train",
    "Camshaft",
    "Turns once per two crank revolutions. Valve lift is idealised.",
    [0, 209, 0],
    [0, 104, 0],
    false,
    (n, a) => spin(n, a / 2),
  );
  cyl(cam, "steel", [0, 0, -8], 7, 90);
  cyl(cam, "iron", [-3, -3, 0], 9, 16);
  cyl(cam, "chrome", [0, 0, 36], 3, 3);
  for (let i = 0; i < 2; i++) {
    let gear = part(
      4,
      "Valve train",
      i ? "Cam sprocket" : "Crank sprocket",
      "A two-to-one tooth ratio sets the valve cycle.",
      [0, 209 * i, -50],
      [-66, 57 * i, -65],
      false,
      (n, a) => spin(n, a / (i + 1)),
    );
    let R = 13 * (1 + i);
    ring(gear, "brass", O, 7, R, 6);
    for (let j = 0; j < 16 * (1 + i); j++) {
      let t = (tau * j) / (16 * (1 + i));
      box(
        gear,
        "steel",
        [R * Math.cos(t), R * Math.sin(t), 0],
        [3, 2, 6],
        0.3,
      ).rotation.z = t;
    }
  }
  let chain = part(
    4,
    "Valve train",
    "Timing chain",
    "Synchronises the crankshaft and camshaft.",
    [0, 0, -50],
    [-66, 0, -104],
  );
  for (let s of [-1, 1])
    rod(chain, "iron", [13 * s, 0, 0], [26 * s, 209, 0], 2.4);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j <= 12 * (i + 1); j++) {
      let t = ((Math.PI * j) / (12 * (i + 1))) * (i ? 1 : -1);
      cyl(
        chain,
        "iron",
        [13 * (1 + i) * Math.cos(t), 209 * i + 13 * (1 + i) * Math.sin(t), 0],
        2.4,
        6,
      );
    }
  // Primary drive. An engaged pack is shown so all plates turn together.
  const clutch = (n, a) => spin(n, -a / 2);
  for (let i = 0; i < 2; i++) {
    const g = part(
      6,
      "Primary drive",
      i ? "Clutch basket" : "Primary pinion",
      i
        ? "The driven gear turns at half crank speed. Basket fingers drive the friction plates."
        : "The crank drives a larger gear in the opposite direction.",
      [84 * i, 0, 57],
      [68 * i, 0, i ? 0 : 174],
      !i,
      i ? clutch : spin,
    );
    const R = i ? 56 : 28;
    ring(g, "iron", O, 12, R - 1, 8);
    for (let j = 0; j < 20 * (i + 1); j++) {
      const t = (tau * (j + 0.5 * i)) / (20 * (i + 1));
      box(
        g,
        "steel",
        [R * Math.cos(t), R * Math.sin(t), 0],
        [4, 4, 8],
        0.5,
      ).rotation.z = t;
    }
    if (i)
      for (let j = 0; j < 8; j++) {
        const t = (j * tau) / 8;
        box(
          g,
          "iron",
          [46 * Math.cos(t), 46 * Math.sin(t), 15],
          [6, 9, 31],
        ).rotation.z = t;
      }
  }
  const hub = part(
    6,
    "Primary drive",
    "Clutch hub",
    "The inner hub transmits torque to the transmission input.",
    [84, 0, 67],
    [68, 0, 40],
    false,
    clutch,
  );
  cyl(hub, "chrome", O, 12, 53);
  ring(hub, "steel", O, 12, 21, 34);
  for (let i = 0; i < 7; i++) {
    const p = part(
      6,
      "Primary drive",
      (i % 2 ? "Steel plate " : "Friction disc ") + (1 + Math.floor(i / 2)),
      i % 2
        ? "Splines transfer torque to the hub."
        : "Friction transfers load to adjacent steel plates.",
      [84, 0, 63 + i * 3],
      [68, 0, 68 + i * 14],
      false,
      clutch,
      2,
    );
    ring(p, i % 2 ? "silver" : "copper", O, i % 2 ? 21 : 24, 42, 3);
    if (!(i % 2))
      for (let j = 0; j < 8; j++) {
        const t = (tau * (j + 0.5)) / 8;
        box(
          p,
          "brass",
          [43 * Math.cos(t), 43 * Math.sin(t), 0],
          [6, 10, 3],
        ).rotation.z = t;
      }
  }
  const pressure = part(
    6,
    "Primary drive",
    "Pressure plate",
    "Spring load clamps the engaged clutch pack.",
    [84, 0, 86],
    [68, 0, 176],
    false,
    clutch,
  );
  ring(pressure, "steel", O, 12, 40, 6);
  for (let r of [14, 16, 34, 37, 39])
    torus(pressure, "chrome", [0, 0, 3], r, 0.32);
  for (let i = 0; i < 5; i++) {
    const t = (tau * i) / 5;
    box(
      pressure,
      "silver",
      [26 * Math.cos(t), 26 * Math.sin(t), 3],
      [24, 11, 3],
      1,
    ).rotation.z = t;
  }
  for (let j = 0; j < 5; j++) {
    const t = (tau * j) / 5;
    const p = part(
      6,
      "Primary drive",
      "Clutch spring " + (j + 1),
      "Maintains clamping pressure on the plate.",
      [84, 0, 90],
      [68, 0, 207],
      false,
      clutch,
    );
    pipe(
      p,
      "iron",
      Array.from({ length: 50 }, (_, k) => [
        26 * Math.cos(t) + 4 * Math.cos(k * 0.64),
        26 * Math.sin(t) + 4 * Math.sin(k * 0.64),
        k * 0.27,
      ]),
      1,
    );
    bolt(p, [26 * Math.cos(t), 26 * Math.sin(t), 15], 5);
  }
  engineDetails(part, slide, spin);
  let oil = part(
    5,
    "Lubrication",
    "Oil feed",
    "Schematic route from the lower case to the valve train.",
    [0, 0, -22],
    [123, 0, -28],
  );
  pipe(
    oil,
    "copper",
    [
      [0, -48, 0],
      [51, -42, 0],
      [54, 41, 0],
      [49, 151, 0],
      [33, 196, 0],
    ],
    2,
  );
}
