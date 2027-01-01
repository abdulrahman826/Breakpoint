import { T, ring, box, bolt, cyl, torus, ball, pipe, mesh } from "../ac/kit";
const tau = 2 * Math.PI,
  O = [0, 0, 0];
const polar = (a, r, z) => [r * Math.cos(a), r * Math.sin(a), z];
function stock(color, metalness, roughness) {
  return new T.MeshStandardMaterial({ color, metalness, roughness });
}
const enamel = stock(0x255779, 0.52, 0.39),
  alloy = stock(0x89929a, 0.76, 0.37),
  copper = stock(0xcc6228, 0.79, 0.25),
  graphite = stock(0x313942, 0.73, 0.33);

// Rolled edges and material contrast make the working faces legible even at low resolution.
export function finish(id, o) {
  const color = o.material.color.getHex();
  if (color === 0x4482bc) o.material = enamel;
  if (color === 0xe48746) o.material = copper;
  if (id === "engine" && color === 0x627284) o.material = alloy;
  if (color === 0x495665) o.material = graphite;
}
export function rollingSet(
  part,
  group,
  label,
  base,
  travel,
  radius,
  ballRadius,
  count,
  spin,
  cover = false,
) {
  const [x, y, z] = base,
    s = Math.sign(z);
  const track = radius - ballRadius;
  const inner = part(
    group,
    "Bearings",
    label + " inner race",
    "The shaft turns this hardened ring inside a stationary outer race.",
    base,
    [0, 0, travel - 17 * s],
    cover,
    spin,
    2,
  );
  ring(
    inner,
    "chrome",
    O,
    track - (radius === 25 ? 5 : 2.5),
    track,
    ballRadius * 3.6,
  );
  torus(inner, "steel", [0, 0, s * ballRadius * 1.8], track - 1, 0.36);
  const roll = (n, a, slip) => {
    spin(n, a, slip);
    n.rotation.z *= track / (2 * radius);
  };
  const cage = part(
    group,
    "Bearings",
    label + " cage",
    "The cage spaces the balls so they can roll freely.",
    base,
    [0, 0, travel + 16 * s],
    cover,
    roll,
    2,
  );
  for (const side of [-1, 1])
    ring(
      cage,
      "brass",
      [0, 0, side * ballRadius * 0.75],
      radius - 1,
      radius + 1,
      0.75,
    );
  for (let j = 0; j < count; j++) {
    const a = (tau * j) / count;
    const b = part(
      group,
      "Bearings",
      label + " ball " + (j + 1),
      "Transfers load between the two raceways through rolling contact.",
      [x, y, z],
      polar(a, ballRadius * 2.8, travel),
      cover,
      roll,
      3,
    );
    ball(b, "chrome", polar(a, radius, 0), [
      ballRadius,
      ballRadius,
      ballRadius,
    ]);
    cyl(
      cage,
      "brass",
      polar(a + Math.PI / count, radius, 0),
      0.78,
      ballRadius * 1.9,
      "z",
      10,
    );
  }
}
function stamp(group, x, z) {
  ring(group, "steel", [x, 0, z], 2, 4, 0.9, "y");
  bolt(group, [x, 2, z], 3, "y");
  cyl(group, "black", [x, 3.35, z], 1.55, 0.2, "y", 6);
}
export function motorDetails(part) {
  for (const s of [-1, 1]) {
    const end = s > 0 ? "Drive" : "Rear";
    for (let j = 0; j < 4; j++) {
      let a = (tau * (j + 0.5)) / 4;
      const w = part(
        3,
        "Hardware",
        end + " lock washer " + (j + 1),
        "Spreads clamping force around a shield bolt.",
        polar(a, 82, s * 84.4),
        polar(a, 24, s > 0 ? 350 : -267),
        s > 0,
        null,
        1,
      );
      ring(w, "chrome", O, 3.1, 6.2, 0.8);
    }
    const seal = part(
      s > 0 ? 2 : 7,
      "Bearings",
      end + " shaft seal",
      "A flexible lip keeps dirt away from the bearing.",
      [0, 0, s * 89],
      [0, 0, s > 0 ? 284 : -111],
      false,
      null,
      2,
    );
    ring(seal, "rubber", O, 16.2, 31, 2.4);
    torus(seal, "black", [0, 0, s * 1.2], 20, 1);
    torus(seal, "chrome", [0, 0, s * 1.26], 28, 0.52);
    for (let j = 0; j < 3; j++) {
      const hoop = part(
        6,
        "Stator",
        end + " winding tie " + (j + 1),
        "Insulating bands brace the copper winding ends against vibration.",
        [0, 0, s * (54 + j * 3.5)],
        [0, 0, -35 + s * (10 + j * 5)],
        false,
        null,
        2,
      );
      torus(hoop, "rubber", O, 61.9 - j * 0.56, 1.05);
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 22;
    const bridge = part(
      4,
      "Supply",
      "Terminal link " + (j + 1),
      "A conductive strap joins two terminal posts in this example.",
      [x, 122, 0],
      [0, 74, -125],
    );
    box(bridge, "brass", O, [10, 1.2, 36], 0.5);
    for (const s of [-1, 1]) {
      const lug = part(
        4,
        "Supply",
        "Winding lead " + (j + 1) + (s === 1 ? " B" : " A"),
        "An insulated lead connects the winding to its terminal.",
        [x, 118, s * 14],
        [0, 44, -125],
      );
      ring(lug, "copper", O, 2, 5, 1.2, "y");
      pipe(
        lug,
        ["red", "black", "gold"][j],
        [
          [0, 0, s * 4],
          [0, -2, s * 10],
          [0, -12, s * 12],
          [0, -25, s * 11],
        ],
        1.8,
      );
      cyl(lug, "chrome", O, 2, 17, "y");
    }
  }
  const lip = part(
    4,
    "Supply",
    "Terminal box gasket",
    "Seals the joint between the wiring box and its lid.",
    [0, 129, 0],
    [0, 76, -125],
    true,
  );
  for (const s of [-1, 1]) {
    box(lip, "seal", [41 * s, 0, 0], [2, 2, 72]);
    box(lip, "seal", [0, 0, 36 * s], [82, 2, 2]);
    box(lip, "blue", [41 * s, -7.5, 0], [3, 13, 72]);
    box(lip, "blue", [0, -7.5, 36 * s], [82, 13, 3]);
    for (const t of [-1, 1])
      stamp(
        part(
          3,
          "Hardware",
          "Lid screw " + (s > 0 ? "R" : "L") + (t > 0 ? "1" : "2"),
          "Holds the lid against its gasket.",
          [s * 35, 141, t * 30],
          [s * 12, 105, -125],
          true,
        ),
        0,
        0,
      );
  }
  const cable = part(
    4,
    "Supply",
    "Supply cable",
    "The outer jacket protects the conductors at the entry gland.",
    [61, 106, 0],
    [82, 24, -125],
  );
  pipe(
    cable,
    "rubber",
    [
      [0, 0, 0],
      [20, 0, 0],
      [42, -7, 0],
      [55, -25, 0],
      [61, -52, 0],
    ],
    6,
  );
  for (let j = 0; j < 5; j++) torus(cable, "black", [j * 3, 0, 0], 6.3, 1, "x");
  const eye = part(
    0,
    "Frame",
    "Lifting eye",
    "An eye bolts into a reinforced boss on the frame.",
    [0, 101, -55],
    [0, 62, -201],
    true,
  );
  torus(eye, "steel", [0, 12, 0], 11, 3.2);
  cyl(eye, "steel", [0, -5, 0], 8, 10, "y");
  bolt(eye, [0, -1, 0], 10, "y");
}
export function engineDetails(part, slide, spin) {
  const face = part(
    4,
    "Valve train",
    "Head front casting",
    "The front wall closes the valve chamber. Open the model to see inside.",
    [0, 182, 0],
    [0, 97, 124],
    true,
    null,
    0,
  );
  box(face, alloy, [0, 0, 23], [81, 48, 33], 7);
  for (let j = 0; j < 4; j++)
    box(face, "edge", [0, j * 10 - 17, 23], [96, 3, 42], 1.2);
  for (let x of [-32, 32])
    for (let z of [-27, 27]) {
      const tag = (x > 0 ? "right" : "left") + (z > 0 ? " front" : " rear");
      const stud = part(
        5,
        "Hardware",
        "Cylinder stud " + tag,
        "Clamps the head, gasket and barrel together.",
        [x, 130, z],
        [Math.sign(x) * 62, 42, Math.sign(z) * 56],
        z > 0,
        null,
        1,
      );
      cyl(stud, "chrome", O, 2.5, 156, "y");
      for (let i = 0; i < 7; i++)
        torus(stud, "steel", [0, 72 + i, 0], 2.6, 0.32, "y");
      stamp(
        part(
          5,
          "Hardware",
          "Cover fastener " + tag,
          "Retains the valve cover.",
          [x, 232, z],
          [Math.sign(x) * 22, 175, Math.sign(z) * 32],
          true,
          null,
          0,
        ),
        0,
        0,
      );
    }
  const lead = part(
    0,
    "Ignition",
    "Spark plug boot and lead",
    "Insulates the terminal carrying the ignition pulse.",
    [0, 197, 12],
    [0, 139, 91],
    true,
  );
  cyl(lead, "rubber", O, 6, 16, "y");
  pipe(
    lead,
    "black",
    [
      [0, 7, 0],
      [0, 11, 17],
      [0, 12, 39],
      [27, 8, 54],
      [53, -22, 47],
    ],
    3,
  );
  const intake = part(
    2,
    "Gas exchange",
    "Intake bell",
    "A rounded entry guides air into the inlet passage.",
    [-88, 170, 0],
    [-143, 56, 0],
  );
  ring(intake, "rubber", O, 11, 15, 23, "x");
  torus(intake, "chrome", [-10, 0, 0], 14, 2.2, "x");
  const exhaust = part(
    4,
    "Gas exchange",
    "Exhaust header",
    "Carries spent gas away from the exhaust valve.",
    [78, 170, 0],
    [106, 5, -30],
  );
  pipe(
    exhaust,
    "steel",
    [
      [0, 0, 0],
      [24, 0, 0],
      [44, -9, -5],
      [61, -38, -16],
      [66, -81, -24],
    ],
    12,
  );
  for (let j = 0; j < 4; j++)
    torus(
      exhaust,
      j === 0 ? "copper" : "iron",
      [4 + j * 3, 0, 0],
      12,
      0.8,
      "x",
    );
  for (const s of [-1, 1]) {
    const clip = part(
      3,
      "Bottom end",
      "Wrist pin clip " + (s > 0 ? "front" : "rear"),
      "A retaining clip keeps the wrist pin centred in the piston.",
      [0, 0, s * 27],
      [80, 47, s * 92],
      false,
      slide,
      3,
    );
    mesh(clip, "iron", new T.TorusGeometry(5.8, 0.5, 6, 32, 5.7));
    const guide = part(
      4,
      "Valve train",
      (s > 0 ? "Exhaust" : "Intake") + " valve guide",
      "Keeps the valve stem aligned as it slides.",
      [s * 15, 172, 0],
      [s * 49, 76, 19],
    );
    ring(guide, "brass", O, 2.6, 4, 9, "y");
  }
  const caseCover = part(
    5,
    "Housing",
    "Primary drive cover",
    "Covers the gears and wet clutch on the side of the engine.",
    [84, 0, 104],
    [68, 0, 285],
    true,
    null,
    0,
  );
  // The casting spans both axes, leaving room for the meshing gears.
  function profile(inset) {
    const outline = new T.Shape(),
      a = Math.acos(-22 / 84);
    outline.absarc(0, 0, 63 - inset, -a, a, false);
    outline.absarc(-84, 0, 41 - inset, a, tau - a, false);
    outline.closePath();
    return outline;
  }
  const wall = profile(0);
  wall.holes.push(profile(4));
  mesh(
    caseCover,
    alloy,
    new T.ExtrudeGeometry(wall, { depth: 64, bevelEnabled: false }),
    [0, 0, -53],
  );
  mesh(
    caseCover,
    alloy,
    new T.ExtrudeGeometry(profile(0), {
      depth: 3,
      bevelThickness: 1.5,
      bevelSize: 1.5,
      bevelSegments: 3,
    }),
    [0, 0, 12.5],
  );
  cyl(caseCover, "steel", [-84, 0, 18], 23, 4);
  torus(caseCover, "chrome", [-84, 0, 20], 21, 1);
  cyl(caseCover, "steel", [0, 0, 18], 49, 5);
  torus(caseCover, "chrome", [0, 0, 21], 46, 1.1);
  for (let j = 0; j < 9; j++) {
    const a = (tau * j) / 9;
    const screw = part(
      5,
      "Hardware",
      "Primary cover screw " + (j + 1),
      "Holds the clutch cover against the crankcase.",
      polar(a, 59, 123).map((v, i) => (i ? v : v + 84)),
      [68 + 18 * Math.cos(a), 18 * Math.sin(a), 309],
      true,
      null,
      0,
    );
    bolt(screw, O, 3.8);
    cyl(screw, "black", [0, 0, 1.7], 2, 0.2, "z", 6);
  }
  const fly = part(
    3,
    "Bottom end",
    "Flywheel",
    "Stores rotational energy between power strokes.",
    [0, 0, -66],
    [0, 0, -213],
    false,
    spin,
  );
  ring(fly, "iron", O, 12, 54, 15);
  ring(fly, "steel", [0, 0, -8], 16, 47, 2);
  for (let j = 0; j < 8; j++)
    cyl(fly, "dark", polar((tau * j) / 8, 37, -9.2), 5, 0.6);
}
