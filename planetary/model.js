import * as T from "three";
const PI = Math.PI,
  TAU = 2 * PI,
  { cos, sin } = Math;
const cache = new Map();
function memo(k, fn) {
  if (!cache.has(k)) cache.set(k, fn());
  return cache.get(k);
}
export const smooth = (x, lo, hi) => {
  let t = Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};
export const names = [
  "Housing & covers",
  "Fasteners",
  "Ring gear",
  "Sun & input",
  "Planet gears",
  "Carrier & output",
  "Planet bearings",
  "Shaft bearings",
  "Seals & retainers",
];
export const notes = [
  "Keeps the shaft supports concentric. Remove the covers to expose the gear train.",
  "Clamp the two flanges to the ring. Each screw and washer can be inspected separately.",
  "Internal teeth react the torque from the planets. The ring is fixed in this reduction.",
  "The central driver transfers torque from the input shaft into all three planets.",
  "Each planet spins on a pin and orbits the sun. Together the three wheels share the transmitted load.",
  "The carrier holds the three pins at equal spacing and delivers reduced speed to the output shaft.",
  "Two rows per planet allow the gear to turn independently of the carrier pin.",
  "Two bearings at each end locate the shafts in the housing while allowing rotation.",
  "Retaining rings control axial movement. Lip seals help retain lubricant at the shafts.",
];
export function finish(color, metal = 0.82, roughness = 0.29) {
  const mat = new T.MeshStandardMaterial({
    color,
    metalness: metal,
    roughness,
    side: T.DoubleSide,
  });
  return mat;
}
export const mats = {
  steel: finish(0x8896a4, 0.88, 0.27),
  silver: finish(0xe4e7e6, 0.91, 0.21),
  machined: finish(0x8998a4, 0.92, 0.205),
  body: finish(0x283343, 0.69, 0.36),
  edge: finish(0x616f80, 0.83, 0.27),
  iron: finish(0x485566, 0.91, 0.26),
  black: finish(0x202831, 0.75, 0.34),
  copper: finish(0xe46822, 0.77, 0.28),
  brass: finish(0xeab468, 0.85, 0.26),
  seal: finish(0x1b1e23, 0.13, 0.53),
  red: finish(0xcf4419, 0.57, 0.35),
};
// Revolve a radius / axial cross-section about +Z. Keep tool edges crisp.
function turned(points, n = 96, span = TAU, start = 0) {
  return memo(JSON.stringify([points, n, span, start]), () => {
    let v = [],
      ix = [];
    for (let j = 0; j < points.length; j++) {
      const [r, z] = points[j],
        [s, w] = points[(j + 1) % points.length];
      const h = v.length / 3;
      for (let i = 0; i <= n; i++) {
        const a = start + (span * i) / n,
          c = cos(a),
          d = sin(a);
        v.push(r * c, r * d, z, s * c, s * d, w);
        const k = h + 2 * i;
        if (i < n) ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  });
}
function tube(r, R, w, b = 0.12, n = 96) {
  let h = w / 2;
  b = Math.min(b, h * 0.8, (R - r) * 0.36);
  return turned(
    [
      [R - b, -h],
      [R, -h + b],
      [R, h - b],
      [R - b, h],
      [r + b, h],
      [r, h - b],
      [r, -h + b],
      [r + b, -h],
    ],
    n,
  );
}
function circle(rad, n = 96, x = 0, y = 0, a = 0) {
  return Array.from(
    { length: n },
    (_, i) =>
      new T.Vector2(
        x + rad * cos(a + (i * TAU) / n),
        y + rad * sin(a + (i * TAU) / n),
      ),
  );
}
function flat(outer, holes, w, b = 0.085) {
  const sh = new T.Shape(outer);
  sh.holes = holes.map((h) => new T.Path(h));
  const g = new T.ExtrudeGeometry(sh, {
    depth: w - b * 2,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    steps: 1,
  });
  g.translate(0, 0, -w / 2 + b);
  return g;
}
// Standard 20-degree involute flanks with small clearance at the pitch circle.
function teeth(n, inside = false) {
  const R = n / 2,
    base = R * cos(PI / 9),
    low = R - (inside ? 1 : 1.22),
    high = R + (inside ? 1.22 : 1);
  const inv = (r) => {
    let q = Math.acos(Math.min(1, base / r));
    return Math.tan(q) - q;
  };
  const alpha = (r) =>
    PI / (2 * n) + inv(R) - inv(r) + (inside ? 0.047 : -0.047) / R;
  let pts = [];
  for (let i = 0; i < n; i++) {
    const phi = (TAU * i) / n,
      add = (r, a) =>
        pts.push(new T.Vector2(r * cos(phi + a), r * sin(phi + a)));
    for (let side of [-1, 1]) {
      for (let k = 0; k <= 6; k++) {
        let j = side === -1 ? k : 6 - k;
        let r =
          j === 0
            ? low
            : Math.max(low, base) + ((high - Math.max(low, base)) * j) / 6;
        add(r, side * alpha(r));
      }
      if (side === -1) add(high, 0);
    }
    add(low, PI / n);
  }
  return pts;
}
function array(n, fn) {
  return Array.from({ length: n }, (_, i) => fn((i * TAU) / n, i));
}
function mesh(part, geometry, mat, z = 0, x = 0, y = 0) {
  const o = new T.Mesh(geometry, mat);
  o.position.set(x, y, z);
  part.node.add(o);
  o.userData.item = part;
  return o;
}
function ring(p, mat, r, R, w, z, b = 0.12, n = 96) {
  return mesh(p, tube(r, R, w, b, n), mat, z);
}
function makeItem(parts, cat, name, desc, pose, extra = {}) {
  const node = new T.Group(),
    id = parts.length + 1;
  const p = { id, node, cat, name, desc: desc || notes[cat], pose, ...extra };
  node.name = name;
  parts.push(p);
  return p;
}
export function working() {
  const parts = [],
    {
      steel,
      silver,
      machined,
      body,
      edge,
      iron,
      black,
      copper,
      brass,
      seal,
      red,
    } = mats;
  function item(...args) {
    return makeItem(parts, ...args);
  }
  const axis =
    (z, dz = 0, key = "shaft", spin = 0) =>
    (t) => [0, 0, z + dz * t[key], spin * t.angle];
  const holes = (R, n, r, off = 0) =>
    array(n, (a) => circle(r, 22, R * cos(a + off), R * sin(a + off)));
  const boltRadius = 54.5;
  for (const side of [1, -1]) {
    const front = side === 1,
      end = front ? "Input" : "Output",
      rot = front ? 1 : 1 / 3;
    const extra = front ? 0 : 10;
    const shift = (z, a) => axis(side * (z + extra), side * a, "shell");
    const shell = { shell: true, front };
    if (!front) {
      const spacer = item(
        0,
        "Carrier housing",
        "Annular extension for the rotating carrier and the rear support.",
        axis(-12.65, -47, "shell"),
        shell,
      );
      mesh(
        spacer,
        flat(
          circle(60, 160),
          [circle(49.3, 144), ...holes(boltRadius, 12, 2.12)],
          9.66,
          0.17,
        ),
        body,
      );
      for (let i = 0; i < 3; i++)
        ring(spacer, edge, 59.98, 60.45, 0.95, 2.65 * (i - 1));
    }
    const cover = item(0, end + " cover", null, shift(10.5, 78), shell);
    mesh(
      cover,
      memo("cover", () =>
        flat(
          circle(60, 160),
          [circle(20), ...holes(boltRadius, 12, 2.12)],
          5,
          0.18,
        ),
      ),
      body,
    );
    ring(cover, steel, 58.6, 60.1, 1.7, side * 1.45, 0.16);
    ring(cover, edge, 49.3, 50.25, 0.6, side * 2.7);
    ring(cover, iron, 20, 24, 1, side * 2.9);
    ring(cover, body, 15, 20, 23, side * 12.5, 0.5);
    ring(cover, steel, 14.7, 20.2, 1.6, side * 24, 0.2);
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * TAU) / 12;
      const shape = memo("web", () =>
        flat(
          [
            new T.Vector2(19, -1.6),
            new T.Vector2(47, -0.9),
            new T.Vector2(47, 0.9),
            new T.Vector2(19, 1.6),
          ],
          [],
          6,
          0.22,
        ),
      );
      let o = mesh(cover, shape, edge, side * 5.35);
      o.rotation.z = a;
    }
    const gasket = item(
      8,
      end + " flange gasket",
      "Thin static seal at the housing joint.",
      shift(7.76, 64),
      shell,
    );
    mesh(
      gasket,
      memo("gasket", () =>
        flat(
          circle(59.55, 144),
          [circle(50), ...holes(boltRadius, 12, 2.25)],
          0.44,
          0.025,
        ),
      ),
      red,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6,
        x = boltRadius * cos(a),
        y = boltRadius * sin(a);
      const pos = (z, d) => (t) => [
        x,
        y,
        side * (z + extra + d * t.fast),
        side * t.fast * Math.PI * 3 + a,
      ];
      const screw = item(
        1,
        end + " socket screw " + (i + 1),
        "Socket-head fastener on the " + end.toLowerCase() + " flange.",
        pos(16.15, 107),
        shell,
      );
      mesh(
        screw,
        memo("head", () =>
          flat(circle(3.55, 36), [circle(1.85, 6)], 4.5, 0.14),
        ),
        iron,
      );
      ring(screw, black, 0, 2.55, 1, -side * 1.4, 0.08, 28);
      ring(
        screw,
        steel,
        0,
        1.87,
        12.95 + extra,
        -side * (8.65 + extra * 0.5),
        0.12,
        28,
      );
      for (let k = 0; k < 8; k++)
        ring(
          screw,
          iron,
          1.86,
          2.01,
          0.29,
          -side * (9.6 + extra + k * 0.68),
          0.05,
          22,
        );
      const washer = item(
        1,
        end + " washer " + (i + 1),
        "Spreads the screw preload over the flange face.",
        pos(13.44, 94),
        shell,
      );
      ring(washer, machined, 2.04, 4.15, 0.85, 0, 0.08, 36);
    }
    const lip = item(
      8,
      end + " lip seal",
      "Flexible seal around the rotating shaft.",
      shift(34.1, 87),
      shell,
    );
    ring(lip, seal, 8.8, 14.7, 2.1, 0);
    ring(lip, black, 10.2, 12.5, 0.5, side * 1.1);
    const clip = item(8, end + " retaining ring", null, shift(32.2, 82), shell);
    mesh(
      clip,
      turned(
        [
          [15.1, -0.6],
          [15.1, 0.6],
          [13.6, 0.6],
          [13.6, -0.6],
        ],
        80,
        TAU - 0.28,
        0.14,
      ),
      iron,
    );
    const shaft = item(
      front ? 3 : 5,
      end + " shaft",
      front
        ? "The input spindle drives the sun at the selected speed."
        : "The output turns with the carrier at one third of the input speed.",
      axis(side * (29 + extra / 2), side * 45, "shaft", rot),
      { core: true },
    );
    mesh(
      shaft,
      turned(
        [
          [8.7, -27],
          [9, -26.7],
          [9, 20],
          [8.7, 20.4],
          [7.4, 20.4],
          [7.4, 24.4],
          [6.9, 25],
          [2.4, 25],
          [1.8, 24],
          [1.8, 21],
          [0, 21],
          [0, -27],
        ].map(([r, z]) => [r, side * (z + (Math.sign(z) * extra) / 2)]),
      ),
      machined,
    );
    ring(shaft, iron, 8.98, 9.15, 0.7, side * (18 + extra * 0.5));
    ring(shaft, silver, 9, 10.15, 1, side * (-14 + extra * 0.5));
    const key = item(
      front ? 3 : 5,
      end + " shaft key",
      "Locates the shaft in its mating hub.",
      (t) => {
        let r = 9.25 + 8 * t.shaft,
          a = t.angle * rot;
        return [r * cos(a), r * sin(a), side * (42 + extra + 45 * t.shaft), a];
      },
      { core: true },
    );
    mesh(
      key,
      memo("key", () =>
        flat(
          [
            [-1, -1.5],
            [1, -1.5],
            [1, 1.5],
            [-1, 1.5],
          ].map((x) => new T.Vector2(...x)),
          [],
          11,
          0.16,
        ),
      ),
      steel,
    );
    for (let j = 0; j < 2; j++) {
      const bearingLoc = (t) => [
        0,
        0,
        side * (20.5 + extra + 7 * j + (20 + 16 * j) * t.shell),
        0,
      ];
      bearing(
        end + " " + (j ? "outer" : "inner"),
        7,
        bearingLoc,
        9,
        15,
        6,
        rot,
        0,
        side,
        shell,
      );
    }
  }
  // Ten individually inspectable deep-groove bearing sets.
  function bearing(label, cat, loc, ri, ro, w, inside, outside, side, extra) {
    const rad = (ri + ro) / 2,
      ball = (ro - ri) * 0.295;
    extra = { ...extra, row: label };
    function race(sign) {
      const edge = rad + sign * ball * 0.78,
        back = sign < 0 ? ri : ro;
      const groove = Array.from({ length: 15 }, (_, i) => {
        const z = (i / 7 - 1) * ball * 0.64;
        return [rad + sign * Math.sqrt((ball * 1.012) ** 2 - z * z), z];
      });
      return turned(
        [
          [edge, -w / 2 + 0.12],
          ...groove,
          [edge, w / 2 - 0.12],
          [edge + sign * 0.12, w / 2],
          [back - sign * 0.12, w / 2],
          [back, w / 2 - 0.12],
          [back, -w / 2 + 0.12],
          [back - sign * 0.12, -w / 2],
          [edge + sign * 0.12, -w / 2],
        ],
        56,
      );
    }
    function place(kind, k = 0) {
      return (t) => {
        let [x, y, z, a] = loc(t);
        let q =
          t.angle *
          (kind === "inner"
            ? inside
            : kind === "outer"
              ? outside
              : (inside + outside) * 0.5 +
                ((outside - inside) * ball) / (2 * rad));
        let r = kind === "ball" ? rad : 0;
        let u = t.bearing;
        return [
          x + r * cos(a + q + k),
          y + r * sin(a + q + k),
          z +
            side *
              u *
              (kind === "outer"
                ? w * 0.92
                : kind === "inner"
                  ? -w * 0.92
                  : kind === "cage"
                    ? w * 0.33
                    : 0),
          a + q + k,
        ];
      };
    }
    let p = item(
      cat,
      label + " · inner race",
      "Inner rolling track. Its bore locates the bearing on the shaft or pin.",
      place("inner"),
      extra,
    );
    mesh(p, race(-1), silver);
    p = item(
      cat,
      label + " · outer race",
      "Outer rolling track seated in the surrounding bore.",
      place("outer"),
      extra,
    );
    mesh(p, race(1), steel);
    p = item(
      cat,
      label + " · cage",
      "A perforated retainer spaces the rolling elements.",
      place("cage"),
      extra,
    );
    mesh(
      p,
      memo("cage" + ri, () =>
        flat(
          circle(rad + ball * 0.758, 64),
          [circle(rad - ball * 0.758, 64), ...holes(rad, 8, ball * 0.68)],
          0.35,
          0.025,
        ),
      ),
      brass,
      ball * 0.88 * side,
    );
    array(8, (a, i) => {
      const b = item(
        cat,
        label + " · ball " + (i + 1),
        "One of eight rolling elements in this row.",
        place("ball", a),
        extra,
      );
      mesh(
        b,
        memo("ball" + ri, () => new T.SphereGeometry(ball, 22, 14)),
        silver,
      );
    });
  }
  const ringgear = item(
    2,
    "Annulus · 96 teeth",
    "Fixed internal gear. It reacts the torque of the three orbiting planet gears.",
    axis(0, -48, "ring"),
    { core: true },
  );
  mesh(
    ringgear,
    flat(
      circle(59.9, 180),
      [
        teeth(96, true).map((p) => p.rotateAround(new T.Vector2(), PI / 96)),
        ...holes(boltRadius, 12, 2.08),
      ],
      15,
      0.032,
    ),
    edge,
  );
  for (const s of [-1, 1]) {
    ring(ringgear, machined, 49.7, 51.4, 0.14, 7.52 * s, 0.04, 192);
    ring(ringgear, silver, 57.8, 59.62, 0.13, 7.52 * s, 0.04, 192);
    ring(ringgear, black, 59.88, 60, 0.8, 4.6 * s, 0.04, 192);
  }
  const sun = item(
    3,
    "Sun gear · 48 teeth",
    "Central driver. Its 48 teeth mesh with all three 24-tooth planets.",
    axis(0, 30, "sun", 1),
    { core: true },
  );
  mesh(
    sun,
    flat(teeth(48), [circle(9), ...holes(16.7, 8, 3.25, PI / 8)], 13, 0.032),
    copper,
  );
  ring(sun, brass, 20.92, 22.05, 13.15, 0, 0.08, 144);
  ring(sun, iron, 9, 12, 16, 0, 0.35);
  ring(sun, silver, 9.4, 10.7, 0.3, 8, 0.07);
  const carrier = item(
    5,
    "Three-arm carrier",
    "Collects the orbital motion of the planet pins and turns the output shaft.",
    axis(-11.55, -16, "carrier", 1 / 3),
    { core: true },
  );
  const hull = [];
  for (let j = 0; j < 3; j++) {
    const u = (j * TAU) / 3 - PI / 2;
    for (let i = 0; i <= 16; i++) {
      const a = u - PI / 3 + (i * TAU) / 48;
      hull.push(
        new T.Vector2(36 * cos(u) + 9 * cos(a), 36 * sin(u) + 9 * sin(a)),
      );
    }
  }
  mesh(
    carrier,
    flat(
      hull,
      [circle(9), ...holes(36, 3, 4, -PI / 2), ...holes(20, 3, 6, -PI / 2)],
      6.7,
      0.29,
    ),
    iron,
  );
  ring(carrier, edge, 9, 12, 7.7, 0, 0.25);
  for (let i = 0; i < 3; i++) {
    const phi = (i * TAU) / 3 - PI / 2,
      letter = "ABC"[i];
    const planetLoc =
      (z, d, r, spin = 0, phase = 0) =>
      (t) => {
        const a = phi + t.angle / 3,
          rad = 36 + r * t.fan;
        return [
          rad * cos(a),
          rad * sin(a),
          z + d * t.planet,
          t.angle * spin + phase,
        ];
      };
    const planet = item(
      4,
      "Planet " + letter + " · 24 teeth",
      "Rolls between the input sun and the fixed internal ring. The pin moves with the carrier.",
      planetLoc(0, 12, 25, -1, PI / 24),
      { core: true },
    );
    mesh(
      planet,
      memo("planet", () => flat(teeth(24), [circle(8.4)], 13, 0.032)),
      steel,
    );
    ring(planet, machined, 8.52, 10.16, 13.14, 0, 0.14);
    const pin = item(
      5,
      "Planet pin " + letter,
      "The planet spins about this journal while the carrier moves it around the sun.",
      (t) => {
        const v = planetLoc(-3, 0, 0, 1 / 3)(t);
        v[2] -= 16 * t.carrier;
        return v;
      },
      { core: true },
    );
    ring(pin, machined, 0.9, 4, 23, 0, 0.25);
    ring(pin, black, 0.9, 2.1, 0.36, 11.45);
    ring(pin, steel, 1.9, 3.8, 0.34, 11.58);
    for (const s of [1, -1]) {
      const cap = item(
        8,
        "Planet " + letter + (s === 1 ? " · front circlip" : " · rear spacer"),
        "Locates the planet bearing pair axially.",
        planetLoc(s * 7, 12 + s * 23, 25, 1 / 3),
        { core: true },
      );
      if (s === 1)
        mesh(
          cap,
          turned(
            [
              [5.33, -0.36],
              [5.33, 0.36],
              [3.9, 0.36],
              [3.9, -0.36],
            ],
            48,
            TAU - 0.46,
            0.2,
          ),
          iron,
        );
      else ring(cap, iron, 4, 5.6, 0.8, 0);
      bearing(
        "Planet " + letter + (s === 1 ? " front" : " rear"),
        6,
        planetLoc(s * 3.12, 12 + s * 13, 25),
        4,
        8.4,
        5.96,
        1 / 3,
        -1,
        s,
        { core: true },
      );
    }
  }
  return parts;
}
export function state(x, angle) {
  return {
    angle,
    fast: smooth(x, 0, 0.22),
    shell: smooth(x, 0.13, 0.42),
    shaft: smooth(x, 0.32, 0.65),
    ring: smooth(x, 0.44, 0.76),
    carrier: smooth(x, 0.6, 0.78),
    sun: smooth(x, 0.6, 0.83),
    planet: smooth(x, 0.68, 0.9),
    fan: smooth(x, 0.74, 0.96),
    bearing: smooth(x, 0.9, 1),
  };
}
