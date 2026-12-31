import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { assembly } from "../../assembly.js";
import { el, esc } from "../ui";
const V = T.Vector3,
  tau = 2 * Math.PI;
export const model = assembly("gearbox"),
  parts = model.entries.map((e) => e.info);
export const keyParts = [107, 109, 106, 108];
export const views = ["Exterior", "X-ray", "Section", "Mechanism", "Exploded"];
const stage = el("stage"),
  canvas = el("model") as HTMLCanvasElement;
const cam = new T.OrthographicCamera(-100, 100, 100, -100, 0.1, 4000),
  world = new T.Scene(),
  orbit = new OrbitControls(cam, canvas);
world.add(model.root);
let renderer: T.WebGLRenderer | undefined;
const low =
  ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
try {
  if (canvas.getContext("webgl2", { alpha: true, antialias: !low })) {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !low });
    renderer.localClippingEnabled = true;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    const env = new RoomEnvironment(),
      gen = new T.PMREMGenerator(renderer);
    world.environment = gen.fromScene(env, 0.04).texture;
    gen.dispose();
    env.dispose();
    const light = new T.DirectionalLight(0xfff7eb, 2.1),
      rim = new T.DirectionalLight(0xd5e4ff, 2.2);
    light.position.set(4, 6, 4);
    rim.position.set(-4, 3, -5);
    world.add(light, rim, new T.HemisphereLight(0xffffff, 0xa2b3cc, 0.82));
  }
} catch {
  renderer = undefined;
}
export const live = !!renderer;
if (!live) {
  el("static").hidden = false;
  canvas.hidden = true;
}
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  pause();
  el("static").hidden = false;
  canvas.hidden = true;
  el("tag").textContent = "Graphics paused · static view";
});
canvas.addEventListener("webglcontextrestored", () => location.reload());
orbit.enablePan = false;
orbit.minZoom = 0.55;
orbit.maxZoom = 8;
export const scene = {
  view: 2,
  amount: 0,
  id: 0,
  solo: false,
  label: "",
  caption: "",
  flow: false,
  playing: false,
  angle: 0,
  rpm: 300,
  slow: false,
  build: -1,
  fault: false,
  compare: false,
  guide: false,
  rear: false,
  pick: (_id: number) => {
    void _id;
  },
  tick: () => {},
  end: Infinity,
};
let width = 1,
  height = 1,
  extent = new V(150, 150, 0),
  frame = 0,
  last = 0;
const clip = new T.Plane(new V(-1, 0, 0), 0);
const refs = model.entries.map(({ surfaces }) =>
  surfaces.map((o) => o.material.color.clone()),
);
function isPlanet(n: number) {
  return [109, 135, 161].includes(n);
}
export function update(fit = false) {
  model.pose(scene.amount, scene.angle);
  model.entries.forEach(({ surfaces, cover }, j) => {
    const n = j + 1,
      selected =
        n === scene.id || (scene.guide && scene.id === 109 && isPlanet(n));
    const core = [106, 107, 108, 109, 110, 135, 136, 161, 162].includes(n);
    const previouslyPlaced =
      (scene.build >= 1 && [108, 110, 136, 162].includes(n)) ||
      (scene.build >= 2 && isPlanet(n)) ||
      (scene.build >= 3 && n === 107) ||
      (scene.build >= 4 && n === 106);
    if (scene.build >= 0 && core && !previouslyPlaced) {
      // Keep the train at the centre, with loose groups arranged either side.
      const node = model.root.children[j];
      if (isPlanet(n)) node.position.add(new V(117, -36, 0));
      else if (n === 106) node.position.x = -138;
      else if (n === 107) node.position.add(new V(117, 48, 0));
      else node.position.add(new V(-34, 110, 0));
      node.updateMatrixWorld(true);
    }
    const visible =
      scene.build >= 0
        ? core
        : scene.solo
          ? n === scene.id
          : selected ||
            (scene.view === 3 ? core : scene.view === 2 ? !cover : true);
    const ghost = scene.view === 1 && !core && !selected && !scene.solo;
    surfaces.forEach((o, k) => {
      o.visible = visible;
      const m = o.material;
      const plane = scene.view === 2 && n === 53 && !selected && !scene.solo;
      m.clippingPlanes = plane ? [clip] : null;
      m.color.copy(refs[j][k]);
      if (scene.guide && scene.id && !selected)
        m.color.lerp(new T.Color(0x9aa7b7), 0.53);
      m.emissive.setHex(
        selected
          ? 0xfe5108
          : scene.build >= 0 && previouslyPlaced
            ? 0x00604b
            : 0,
      );
      m.emissiveIntensity = scene.solo ? 0.12 : 0.47;
      if (ghost !== m.transparent) {
        m.transparent = ghost;
        m.depthWrite = !ghost;
        m.needsUpdate = true;
      }
      m.opacity = ghost ? 0.095 : 1;
    });
  });
  if (fit) home();
  draw();
}
function viewport() {
  const ar = width / height;
  const compact = height < 505 && !document.body.classList.contains("landing");
  const reserve = compact ? Math.min(height * 0.38, 100) : 0;
  const d =
    Math.max(
      extent.x / (ar * (compact ? 0.73 : 0.81)),
      extent.y / (compact ? 1 - reserve / height : 0.76),
    ) / 2;
  cam.left = -d * ar;
  cam.right = d * ar;
  cam.top = d;
  cam.bottom = -d;
  cam.updateProjectionMatrix();
  draw();
}
export function home() {
  const dir =
    scene.build >= 0
      ? new V(0.15, 0.13, 1)
      : scene.rear
        ? new V(-0.28, 0.22, -1)
        : scene.view === 4
          ? new V(
              0.65 + 0.93 * scene.amount,
              0.38 + 0.17 * scene.amount,
              1 - 0.29 * scene.amount,
            )
          : scene.guide
            ? new V(0.28, 0.19, 1)
            : new V(0.64, 0.38, 1);
  const box = new T.Box3();
  for (const e of model.entries)
    for (const o of e.surfaces) if (o.visible) box.expandByObject(o);
  const center = box.getCenter(new V());
  if (scene.build >= 0) center.set(-16, 30, 0);
  cam.position.copy(center).addScaledVector(dir.normalize(), 1400);
  orbit.target.copy(center);
  cam.zoom = 1;
  orbit.update();
  cam.updateMatrixWorld();
  const bounds = new T.Box3();
  for (const e of model.entries)
    for (const o of e.surfaces)
      if (o.visible) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        bounds.union(
          o.geometry
            .boundingBox!.clone()
            .applyMatrix4(
              new T.Matrix4().multiplyMatrices(
                cam.matrixWorldInverse,
                o.matrixWorld,
              ),
            ),
        );
      }
  extent = bounds.getSize(new V());
  if (scene.build >= 0) extent.set(395, 280, 0);
  else if (!extent.length()) extent.set(150, 150, 0);
  else {
    const shift = bounds.getCenter(new V());
    shift.z = 0;
    shift.applyQuaternion(cam.quaternion);
    orbit.target.add(shift);
    cam.position.add(shift);
    orbit.update();
  }
  viewport();
}
export function zoom(v: number) {
  cam.zoom = T.MathUtils.clamp(cam.zoom * v, 0.55, 8);
  cam.updateProjectionMatrix();
  draw();
}
function draw() {
  if (!frame) frame = requestAnimationFrame(render);
}
function point(x: number, y: number, z: number) {
  const p = new V(x, y, z).project(cam);
  return [((1 + p.x) * width) / 2, ((1 - p.y) * height) / 2];
}
function overlay() {
  let svg =
    '<defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path fill="#0466cd" d="M0 0L6 3L0 6Z"/></marker></defs>';
  const tag = el("tag");
  tag.hidden =
    !scene.label ||
    !scene.id ||
    !live ||
    !!document.querySelector(".prompt") ||
    document.body.classList.contains("expanded");
  if (!tag.hidden) {
    const e = model.entries[scene.id - 1],
      box = new T.Box3();
    for (const o of e.surfaces) box.expandByObject(o);
    const v = box.getCenter(new V());
    if (scene.id === 106) v.add(new V(-43, 32, 8));
    if (scene.id === 107) v.add(new V(14, 10, 8));
    if (scene.id === 108)
      v.copy(
        new V(0, -29, scene.rear ? -3 : 3).applyMatrix4(
          model.root.children[107].matrixWorld,
        ),
      );
    const [x, y] = point(v.x, v.y, v.z);
    const html =
      "<b>" +
      esc(scene.label) +
      "</b>" +
      (scene.caption ? "<small>" + esc(scene.caption) + "</small>" : "");
    if (tag.innerHTML !== html) tag.innerHTML = html;
    const left =
      x > width * 0.52
        ? Math.max(8, width * 0.07)
        : Math.max(8, width * 0.93 - tag.offsetWidth);
    const top = width < 580 || height < 500 ? 7 : height * 0.13;
    tag.style.left = left + "px";
    tag.style.top = top + "px";
    const start = left + tag.offsetWidth / 2;
    svg +=
      '<path d="M' +
      start +
      " " +
      (top + tag.offsetHeight) +
      " L" +
      x +
      " " +
      y +
      '" stroke="#9b4a26" stroke-width="1.4"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="5" fill="#f45519" stroke="white" stroke-width="2"/>';
  }
  if (scene.flow && live && !scene.solo && scene.view !== 4) {
    for (const [r, phase, sweep] of [
      [18, scene.angle, 1.9],
      [36, scene.angle / 3 - 1.6, 1.35],
    ]) {
      const pts = Array.from({ length: 30 }, (_, i) =>
        point(
          r * Math.cos(phase + (sweep * i) / 29),
          r * Math.sin(phase + (sweep * i) / 29),
          10,
        ).join(","),
      ).join(" ");
      svg +=
        '<polyline points="' +
        pts +
        '" fill="none" stroke="white" stroke-width="6"/><polyline points="' +
        pts +
        '" fill="none" stroke="#0466cd" stroke-width="3.5" marker-end="url(#arrow)"/>';
    }
  }
  if (scene.build >= 0 && live) {
    const pts = Array.from({ length: 65 }, (_, i) =>
      point(
        60 * Math.cos((i * tau) / 64),
        60 * Math.sin((i * tau) / 64),
        0,
      ).join(","),
    ).join(" ");
    svg +=
      '<polyline points="' +
      pts +
      '" stroke="#246fc1" stroke-width="2" stroke-dasharray="5 5" fill="none"/>';
  }
  if (scene.compare && live) {
    const [x, y] = point(0, -48, 8),
      hit = Math.cos(scene.angle) > 0.95;
    svg +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (scene.fault && hit ? 19 : 10) +
      '" stroke="' +
      (scene.fault ? "#bd2916" : "#007550") +
      '" stroke-width="4" fill="white" fill-opacity=".5"/>';
  }
  el("overlay").innerHTML = svg;
}
function render(now: number) {
  frame = 0;
  if (scene.playing) {
    const delta = last ? Math.min(60, now - last) : 0;
    last = now;
    scene.angle = Math.min(
      scene.end,
      scene.angle +
        ((delta * 0.001 * tau * scene.rpm) / 60 / 10) * (scene.slow ? 0.25 : 1),
    );
    if (scene.angle >= scene.end) pause();
    else draw();
    model.pose(scene.amount, scene.angle);
    scene.tick();
  }
  cam.updateMatrixWorld();
  renderer?.render(world, cam);
  overlay();
}
export function pause() {
  scene.playing = false;
  last = 0;
  scene.end = Infinity;
}
export function play(end = Infinity) {
  scene.end = end;
  scene.playing = true;
  last = 0;
  draw();
}
export function spin(n: number) {
  cam.position
    .sub(orbit.target)
    .applyAxisAngle(new V(0, 1, 0), n)
    .add(orbit.target);
  orbit.update();
}
orbit.addEventListener("change", draw);
new ResizeObserver(() => {
  width = Math.max(1, stage.clientWidth);
  height = Math.max(1, stage.clientHeight);
  renderer?.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.65));
  renderer?.setSize(width, height, false);
  viewport();
}).observe(stage);
let down = [0, 0];
canvas.onpointerdown = (e) => (down = [e.clientX, e.clientY]);
canvas.onclick = (e) => {
  if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const ray = new T.Raycaster(),
    r = canvas.getBoundingClientRect();
  ray.setFromCamera(
    new T.Vector2(
      ((e.clientX - r.left) * 2) / width - 1,
      1 - ((e.clientY - r.top) * 2) / height,
    ),
    cam,
  );
  const first = ray
    .intersectObjects(
      model.entries.flatMap((e) =>
        e.surfaces.filter((o) => o.visible && !o.material.transparent),
      ),
      false,
    )
    .find(
      (hit) =>
        !(
          hit.object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
        ).material.clippingPlanes?.some(
          (p) => p.distanceToPoint(hit.point) < 0,
        ),
    );
  if (first) scene.pick(Number(first.object.userData.part.slice(7)));
};
canvas.onkeydown = (e) => {
  if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    spin(["ArrowLeft", "ArrowDown"].includes(e.key) ? -0.2 : 0.2);
  }
  if (["+", "=", "-"].includes(e.key)) zoom(e.key === "-" ? 0.83 : 1.2);
};
