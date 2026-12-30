import {
  T,
  part,
  mesh,
  box,
  cyl,
  ring,
  torus,
  pipe,
  rod,
  bolt,
  ball,
} from "./kit.js";
const tau = Math.PI * 2;
const fanX = -112;
function cover(...args) {
  const g = part(...args);
  g.userData.cover = true;
  return g;
}
function sheet(w, h, r) {
  const s = new T.Shape();
  const x = w / 2,
    y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}
function blade() {
  // The leading edge is pitched more strongly at the blade root.
  const P = [],
    I = [],
    U = 19,
    V = 12;
  for (let i = 0; i <= U; i++) {
    let s = i / U;
    for (let j = 0; j <= V; j++) {
      let q = j / V - 0.5;
      let a = s * s * 0.66 - 0.12 * s + q * (0.82 + 0.48 * s - 0.12 * s * s);
      let r = 38 + 175 * s - 39 * s * q * q - 10 * s * s * q;
      let z = 46 * q * (1 - 0.23 * s) + 11 * Math.cos(Math.PI * q) + 5 * s * s;
      P.push(r * Math.cos(a), r * Math.sin(a), z);
      const k = i * (V + 1) + j;
      if (i * j) I.push(k - V - 2, k - 1, k, k - V - 2, k, k - V - 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  geo.setIndex(I);
  geo.computeVertexNormals();
  return geo;
}
function cabinet() {
  let p = part(
    6,
    "Condensing unit base",
    [0, -260, 0],
    [0, -110, 0],
    3,
    "Supports the compressor and fan compartment. A folded rim stiffens the sheet.",
  );
  box(p, "edge", [0, 0, 0], [774, 10, 314], 4);
  for (const k of [-1, 1]) {
    box(p, "body", [0, 4, k * 155], [773, 19, 7], 2);
    box(p, "body", [k * 384, 4, 0], [7, 19, 305], 2);
    box(p, "steel", [0, 5, k * 85], [742, 8, 16], 2);
    const f = part(
      6,
      k < 0 ? "Left mounting rail" : "Right mounting rail",
      [k * 254, -271, 0],
      [k * 90, -171, 0],
      1,
      "Spreads the unit weight across the support brackets.",
    );
    box(f, "steel", [0, 0, 0], [69, 11, 337], 4);
    for (const z of [-142, 142]) {
      cyl(f, "rubber", [0, -10, z], 24, 12, "y");
      bolt(f, [0, 6, z], 7, "y");
    }
  }
  p = cover(
    6,
    "Top service lid",
    [0, 265, 0],
    [0, 317, -12],
    1,
    "Shields the electronics and separates the intake from the discharge air.",
  );
  box(p, "body", [0, 0, 0], [786, 17, 329], 7);
  for (let z of [-86, 0, 86]) box(p, "white", [0, 8, z], [673, 4, 17], 2);
  for (let x of [-367, -115, 140, 366])
    for (let z of [-136, 136]) bolt(p, [x, 9, z], 4.8, "y");
  p = cover(
    6,
    "Fan shroud",
    [fanX, 0, 151],
    [-110, 0, 436],
    2,
    "The shaped inlet around the blade tips limits recirculation across the fan.",
  );
  const s = sheet(552, 509, 11),
    h = new T.Path();
  h.absarc(0, 0, 221, 0, tau, true);
  s.holes.push(h);
  mesh(
    p,
    "body",
    new T.ExtrudeGeometry(s, {
      depth: 4,
      bevelThickness: 2,
      bevelSize: 2,
      bevelSegments: 3,
      curveSegments: 64,
    }),
    [0, 0, -2],
  );
  ring(p, "body", [0, 0, -15], 220, 225, 33);
  torus(p, "white", [0, 0, 4], 226, 3);
  torus(p, "edge", [0, 0, 3], 236, 1.4);
  for (let x of [-252, 250]) for (let y of [-228, 227]) bolt(p, [x, y, 5], 5);
  p = cover(
    6,
    "Fan guard",
    [fanX, 0, 168],
    [-132, 0, 678],
    1,
    "A concentric wire grille guards the spinning propeller while allowing hot air to leave.",
  );
  for (let i = 0; i < 15; i++)
    torus(p, "iron", [0, 0, 12 - 12 * (i / 14) ** 2], 45 + i * 12.9, 1.65);
  for (let i = 0; i < 12; i++) {
    const x = Math.cos((tau * i) / 12),
      y = Math.sin((tau * i) / 12);
    pipe(
      p,
      "iron",
      [
        [x * 30, y * 30, 9],
        [x * 136, y * 136, 5],
        [x * 224, y * 224, -2],
        [x * 232, y * 232, -10],
      ],
      2,
    );
    if (i % 3 === 0) {
      box(p, "iron", [x * 232, y * 232, -9], [14, 14, 4], 2);
      bolt(p, [x * 232, y * 232, -5], 4);
    }
  }
  cyl(p, "iron", [0, 0, 12], 36, 8);
  torus(p, "silver", [0, 0, 16], 34, 1.3);
  for (let i = -1; i <= 1; i++)
    box(p, "paint", [i * 10, 0, 17], [6, 23, 2], 0.8).rotation.z = -0.42;
  p = cover(
    6,
    "Electrical access panel",
    [276, 0, 151],
    [370, 0, 203],
    2,
    "The removable cover shields the compressor controls and service wiring.",
  );
  box(p, "body", [0, 0, 0], [219, 509, 9], 4);
  box(p, "edge", [-109, 0, -3], [3, 491, 4]);
  for (let y of [-215, 215]) for (let x of [-90, 90]) bolt(p, [x, y, 6], 4);
  box(p, "dark", [0, 146, 6], [141, 34, 4], 2);
  for (let i = 0; i < 3; i++)
    box(p, "paint", [-49 + i * 7, 146, 9], [4, 18, 3]).rotation.z = -0.38;
  for (let i = 0; i < 7; i++)
    box(p, "steel", [12, 154 - i * 2.5, 9], [i === 6 ? 55 : 82, 1, 1], 0);
  for (let i = 0; i < 10; i++) {
    box(p, "edge", [0, -70 - i * 13, 5], [152, 5, 3], 1);
    box(p, "white", [0, -68 - i * 13, 7], [154, 5, 6], 2);
  }
  p = cover(
    6,
    "Right side panel",
    [384, 0, 0],
    [295, 0, 0],
    2,
    "The side panel protects the compressor bay. The lower service opening provides clearance for the pipes.",
  );
  box(p, "body", [0, 87, 0], [8, 335, 307], 3);
  box(p, "body", [0, -167, 116], [8, 175, 75], 3);
  box(p, "body", [0, -167, -130], [8, 175, 47], 3);
  for (let j = 0; j < 6; j++)
    box(p, "edge", [4, 52 + j * 17, -20], [3, 6, 177], 1);
  for (let z of [-115, 115]) bolt(p, [5, 220, z], 4, "x");
  p = part(
    6,
    "Air compartment partition",
    [146, 0, 5],
    [94, -23, -30],
    4,
    "Divides the fan path from the compressor and control compartment.",
  );
  box(p, "edge", [0, 0, 0], [5, 503, 258], 1);
  for (let z of [-121, 121]) box(p, "steel", [10, 0, z], [20, 500, 4]);
  p = cover(
    6,
    "Rear service sheet",
    [266, 0, -151],
    [90, 0, -220],
    2,
    "Protects the back of the compressor compartment.",
  );
  box(p, "body", [0, 0, 0], [239, 507, 7], 3);
  p = cover(
    6,
    "Intake side rail",
    [-383, 0, 0],
    [-206, 0, -50],
    2,
    "Protects the exposed end of the condenser while keeping the side intake open.",
  );
  for (const z of [-119, 115]) box(p, "body", [0, 0, z], [10, 507, 69], 4);
  for (let i = -4; i <= 4; i++) box(p, "body", [0, i * 58, 0], [8, 13, 184], 3);
}
function fan() {
  let p = part(
    7,
    "Axial fan",
    [fanX, 0, 85],
    [0, 0, 202],
    3,
    "Three swept blades draw air through the condenser and discharge warm air through the front grille.",
  );
  const geo = blade();
  for (let i = 0; i < 3; i++)
    mesh(p, "dark", geo).rotation.z = (tau * i) / 3 + 0.4;
  cyl(p, "black", [0, 0, 0], 51, 44);
  ball(p, "dark", [0, 0, 22], [51, 51, 16]);
  ring(p, "edge", [0, 0, -22], 34, 51, 4);
  p.userData.motion = (a) => (p.rotation.z = -a);
  p = part(
    7,
    "Fan locknut",
    [fanX, 0, 128],
    [0, 0, 192],
    2,
    "Locates the fan hub on the motor shaft.",
  );
  bolt(p, [0, 0, 0], 12);
  cyl(p, "silver", [0, 0, -4], 18, 4);
  p = part(
    7,
    "Outdoor fan motor",
    [fanX, 0, -20],
    [0, 0, 0],
    5,
    "The electromagnetic field turns the rotor and the attached fan shaft.",
  );
  cyl(p, "iron", [0, 0, 0], 62, 83);
  for (let i = -3; i <= 3; i++) ring(p, "steel", [0, 0, i * 10], 61, 66, 4);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    ball(p, "copper", [44 * Math.cos(a), 44 * Math.sin(a), 43], [10, 10, 9]);
  }
  p = part(
    7,
    "Fan motor shaft",
    [fanX, 0, 65],
    [0, 0, 52],
    4,
    "Transmits torque to the fan through its central hub.",
  );
  cyl(p, "chrome", [0, 0, 0], 8, 121);
  p = part(
    7,
    "Motor end shield",
    [fanX, 0, 34],
    [0, 0, 39],
    4,
    "Supports the forward bearing and closes the motor housing.",
  );
  ring(p, "silver", [0, 0, 0], 12, 62, 9);
  ring(p, "iron", [0, 0, 8], 9, 23, 12);
  for (let i = 0; i < 4; i++)
    bolt(p, [52 * Math.cos((i * tau) / 4), 52 * Math.sin((i * tau) / 4), 6], 4);
  p = part(
    7,
    "Motor mounting frame",
    [fanX, 0, -78],
    [0, 0, -59],
    5,
    "Secures the fan motor between the base and the upper rails.",
  );
  for (let x of [-48, 48]) {
    box(p, "steel", [x, 0, 0], [22, 505, 9], 3);
    box(p, "edge", [x, 0, -5], [8, 495, 8], 2);
    for (let y of [-34, 34, -230, 230]) bolt(p, [x, y, 7], 5);
  }
  box(p, "iron", [0, 0, 10], [140, 103, 13], 4);
  pipe(
    p,
    "seal",
    [
      [36, 0, 20],
      [62, 0, 21],
      [64, 201, 24],
      [82, 235, 26],
      [236, 235, 28],
    ],
    4,
  );
}
function condenser() {
  const circuit = part(
    8,
    "Condenser circuit",
    [-113, 0, -130],
    [-49, 0, -294],
    5,
    "Hot refrigerant rejects heat as it passes through the copper turns. The surrounding fin pack increases the heat transfer area.",
  );
  const fins = part(
    8,
    "Rear condenser fins",
    [-113, 0, -130],
    [0, 0, -172],
    4,
    "Parallel metal fins expose a large area to the air entering the back of the unit.",
  );
  const fold = part(
    8,
    "Side condenser fins",
    [-348, 0, -8],
    [-155, 0, -60],
    4,
    "The coil wraps around the side intake to use more of the cabinet surface.",
  );
  for (let i = 0; i < 101; i++)
    box(fins, "blue", [-184 + i * 4.09, 0, 0], [1.3, 486, 36], 0);
  for (let i = 0; i < 38; i++)
    box(fold, "blue", [0, 0, -72 + i * 4.1], [36, 486, 1.3], 0);
  for (let i = 0; i < 20; i++) {
    const y = 228 - 24 * i;
    rod(
      circuit,
      "copper",
      [-195, y, 0],
      [i === 0 || i === 19 ? 255 : 238, y, 0],
      5,
    );
    pipe(
      circuit,
      "copper",
      [
        [-195, y, 0],
        [-210, y, 3],
        [-224, y, 12],
        [-233, y, 26],
        [-235, y, 43],
      ],
      5,
    );
    rod(circuit, "copper", [-235, y, 43], [-235, y, 208], 5);
    if (i % 2 === 0)
      pipe(
        circuit,
        "copper",
        [
          [-235, y, 208],
          [-235, y - 3.5, 216.5],
          [-235, y - 12, 220],
          [-235, y - 20.5, 216.5],
          [-235, y - 24, 208],
        ],
        5,
      );
    else if (i < 19)
      pipe(
        circuit,
        "copper",
        [
          [238, y, 0],
          [246.5, y - 3.5, 0],
          [250, y - 12, 0],
          [246.5, y - 20.5, 0],
          [238, y - 24, 0],
        ],
        5,
      );
  }
  for (const y of [-245, 245]) {
    const support = part(
      8,
      y < 0 ? "Lower coil rail" : "Upper coil rail",
      [-91, y, -130],
      [0, Math.sign(y) * 68, -172],
      3,
      "Keeps the fins aligned and protects the exposed coil edges.",
    );
    box(support, "steel", [0, 0, 0], [432, 6, 42]);
  }
}
function inverter() {
  let p = part(
    9,
    "Inverter tray",
    [266, 183, 0],
    [0, 114, 0],
    4,
    "Supports and separates the controller from the compressor compartment.",
  );
  box(p, "steel", [0, 0, 0], [218, 6, 276], 2);
  for (let x of [-96, 96])
    for (let z of [-119, 119]) cyl(p, "brass", [x, 14, z], 5, 23, "y");
  p = part(
    9,
    "Inverter board",
    [266, 209, 0],
    [0, 161, 0],
    4,
    "The power electronics regulate compressor motor speed for variable cooling demand.",
  );
  const pcb = new T.MeshStandardMaterial({ color: 0x175653, roughness: 0.51 });
  box(p, pcb, [0, 0, 0], [205, 4, 259], 1);
  for (let x of [-96, 96])
    for (let z of [-119, 119]) bolt(p, [x, 4, z], 4, "y");
  for (let x of [-72, -41, -10, 21]) {
    box(p, "black", [x, 8, 73], [22, 11, 28], 1);
    for (let i = -2; i <= 2; i++)
      for (let side of [-1, 1])
        box(p, "silver", [x + i * 4, 4, 73 + side * 16], [2, 3, 6], 0);
  }
  box(p, "white", [0, 12, 109], [110, 20, 15], 1);
  for (let i = -4; i <= 4; i++)
    cyl(p, "brass", [i * 11, 24, 109], 3, 6, "y", 12);
  p = part(
    9,
    "Power module heat sink",
    [321, 226, -2],
    [77, 207, 0],
    3,
    "Aluminium ribs dissipate heat from the switching electronics.",
  );
  box(p, "steel", [0, -9, 0], [61, 7, 174], 1);
  for (let x = -28; x <= 28; x += 7)
    box(p, "silver", [x, 6, 0], [2.1, 27, 170], 0);
  for (let i = 0; i < 2; i++) {
    p = part(
      9,
      "DC link capacitor " + (i + 1),
      [204 + i * 46, 232, -73],
      [-54 + i * 48, 224, 0],
      3,
      "Smooths the DC supply to the inverter.",
    );
    cyl(p, "dark", [0, 0, 0], 19, 42, "y");
    cyl(p, "silver", [0, 21, 0], 17, 2, "y");
    for (let z of [-6, 6]) cyl(p, "silver", [0, -24, z], 1, 8, "y");
  }
  p = part(
    9,
    "Filter choke",
    [226, 227, 10],
    [-77, 195, 65],
    3,
    "The wound core helps suppress electrical noise in the power circuit.",
  );
  torus(p, "black", [0, 0, 0], 24, 12, "y");
  for (let i = 0; i < 23; i++) {
    const a = (i * tau) / 23;
    torus(p, "copper", [24 * Math.cos(a), 0, 24 * Math.sin(a)], 13, 1.6, [
      -Math.sin(a),
      0,
      Math.cos(a),
    ]);
  }
}
export function outdoor() {
  cabinet();
  fan();
  condenser();
  inverter();
}
