import { studioPass } from "./ao";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Plus,
  Minus,
  RotateCcw,
  Maximize,
  Minimize,
  Tags,
  Focus,
  Play,
  Pause,
  Layers,
  Combine,
  ChevronDown,
  ChevronRight,
  X,
  Box,
  ArrowRight,
  PanelRight,
  ScanLine,
} from "lucide";
import { parts, mats } from "./kit";
import { indoor } from "./indoor";
import { outdoor } from "./outdoor";
import { compressor, connections, names, notes } from "./system";
const $ = (id) => document.getElementById(id);
const ico = (icon, w = 17) =>
  `<svg width="${w}" height="${w}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon
    .map(
      ([tag, attrs]) =>
        "<" +
        tag +
        " " +
        Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("")}</svg>`;
const num = (i) => String(i).padStart(3, "0");
const V = T.Vector3,
  pi = Math.PI,
  canvas = document.querySelector("canvas");
const rect = $("scene");
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.01;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-100, 100, 100, -100, 1, 14000);
const controls = new OrbitControls(camera, canvas);
controls.enablePan = true;
controls.minZoom = 0.38;
controls.maxZoom = 12;
controls.rotateSpeed = 0.62;
controls.zoomSpeed = 0.85;
const env = new RoomEnvironment();
function softbox(pos, w, h, power, color) {
  const light = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
  );
  light.material.color.multiplyScalar(power);
  light.position.set(...pos);
  light.lookAt(0, 0, 0);
  env.add(light);
}
softbox([1, 4, 1], 8, 1.6, 12, 0xfff6e6);
softbox([3, 1, -2], 1.8, 8, 8, 0xcddfff);
softbox([-3, -0.3, 2], 1, 6, 7, 0xffeee2);
const gen = new T.PMREMGenerator(renderer);
scene.environment = gen.fromScene(env, 0.015).texture;
scene.environmentIntensity = 0.77;
env.dispose();
gen.dispose();
const ambient = renderer.extensions.has("EXT_color_buffer_float")
  ? studioPass(renderer, scene, camera)
  : null;
const key = new T.DirectionalLight(0xfff4e0, 2.3);
key.position.set(100, 200, 140);
const rim = new T.DirectionalLight(0xcde3ff, 2.8);
rim.position.set(-75, 100, -120);
scene.add(key, rim, new T.HemisphereLight(0xf6f8ff, 0xac9981, 0.65));
const ground = document.createElement("canvas");
ground.width = 512;
ground.height = 128;
const ctx = ground.getContext("2d");
ctx.scale(4, 1);
const grad = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
grad.addColorStop(0, "rgba(17,24,35,.34)");
grad.addColorStop(0.55, "rgba(26,30,39,.13)");
grad.addColorStop(1, "rgba(42,50,56,0)");
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
const shadow = new T.Sprite(
  new T.SpriteMaterial({
    map: new T.CanvasTexture(ground),
    depthWrite: false,
    transparent: true,
  }),
);
scene.add(shadow);
// Small variations in metal finish follow the local machining radius.
for (const [key, mat] of Object.entries(mats)) {
  if (["seal", "black"].includes(key)) continue;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 vTool;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vTool=position;",
      );
    shader.fragmentShader =
      "varying vec3 vTool;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
 float groove=length(vTool.xy)*19.+vTool.z*8.;
 float fine=sin(groove)*0.5+sin(groove*.38)*0.5;
 float brush=sin(vTool.z*3.7+length(vTool.xy)*3.5);
 roughnessFactor=clamp(roughnessFactor+.038*fine+.016*brush,.14,.65);
 diffuseColor.rgb*=1.+.043*fine+.022*brush;`,
      );
  };
}
const root = new T.Group();
scene.add(root);
indoor();
outdoor();
compressor();
connections();
for (let p of parts) {
  p.shell = p.node.userData.cover;
  p.node.position.set(0, 0, 0);
  p.node.updateMatrixWorld(true);
  p.bounds = new T.Box3().setFromObject(p.node);
  p.node.traverse((o) => {
    if (o.isMesh) o.userData.item = p;
  });
}
let scope = "whole",
  src = false;
const includes = (p) =>
  scope === "whole" ||
  (scope === "indoor"
    ? p.cat <= 5
    : scope === "outdoor"
      ? p.cat >= 6 && p.cat <= 12
      : scope === "compressor"
        ? p.cat === 10 || p.cat === 11
        : p.cat === 8 || p.cat === 2 || p.cat === 10 || p.cat === 11);
const viewParts = () => parts.filter(includes);
let fraction = 0,
  angle = 0,
  speed = 1,
  run = false,
  auto = null,
  open = true,
  labels = true,
  wide = false,
  sel = null,
  solo = null,
  category = -1,
  dirty = true,
  last = 0,
  frame = 0,
  userView = false,
  low = false,
  slow = 0;
const stages = [0, 0.21, 0.4, 0.62, 0.82, 1],
  titles = ["Together", "Panels", "Supports", "Coils", "Motors", "Core"];
function stageIndex() {
  let i = 0;
  while (i < 5 && fraction >= (stages[i + 1] + stages[i]) * 0.5) i++;
  return i;
}
function draw() {
  dirty = true;
  if (!frame && !document.hidden) frame = requestAnimationFrame(loop);
}
function view(front = false) {
  userView = front;
  camera.zoom = 1;
  controls.target.set(0, 0, 0);
  camera.position.copy(
    front
      ? new V(0, 0, 5000)
      : new V(0.65, 0.38, 1).normalize().multiplyScalar(5000),
  );
  controls.update();
  draw();
}
controls.addEventListener("start", () => {
  userView = true;
});
controls.addEventListener("change", draw);
function resize() {
  const { clientWidth: w, clientHeight: h } = rect;
  if (w && h) {
    renderer.setPixelRatio(
      Math.min(
        Math.max(1.25, window.devicePixelRatio),
        2,
        Math.sqrt((low ? 920000 : 2200000) / (w * h)),
      ),
    );
    renderer.setSize(w, h, false);
    draw();
  }
}
new ResizeObserver(resize).observe(rect);

const smooth = (x, a, b) => {
  let u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const flow = new T.Group();
scene.add(flow);
const streams = [];
function path(color, pts) {
  const curve = new T.CatmullRomCurve3(pts.map((v) => new V(...v)));
  const mat = new T.MeshBasicMaterial({ color });
  flow.add(new T.Mesh(new T.TubeGeometry(curve, 96, 6, 10, false), mat));
  for (let i = 0; i < 7; i++) {
    const dot = new T.Mesh(
      new T.SphereGeometry(10, 12, 8),
      new T.MeshBasicMaterial({ color: 0xffffff }),
    );
    flow.add(dot);
    streams.push({ curve, dot, i });
  }
}
path(0xee481e, [
  [390, -75, 5],
  [395, 60, 0],
  [140, 60, 0],
  [19, 64, -20],
]);
path(0xe18d0c, [
  [19, -392, -20],
  [-445, -392, -20],
  [-610, -295, 0],
  [-610, 285, 0],
  [-445, 299, 0],
]);
path(0x08a1bb, [
  [-445, 305, 0],
  [-434, 470, 0],
  [-310, 444, 0],
]);
path(0x2459cd, [
  [380, 424, -128],
  [580, 404, 0],
  [580, -215, 0],
  [430, -278, 5],
]);
function layout() {
  const w = rect.clientWidth,
    h = rect.clientHeight,
    aspect = w / h,
    cycle = scope === "cycle",
    s = smooth(fraction, 0.04, 0.95);
  const box = new T.Box3(),
    scratch = new T.Box3();
  for (let p of parts) {
    let { node, cat, pos, delta, stage } = p;
    const d = smooth(fraction, (stage - 1) * 0.162, (stage - 1) * 0.162 + 0.35);
    let amount = scope === "whole" ? d * 0.85 : d;
    if (
      (scope === "whole" || scope === "outdoor") &&
      (cat === 10 || cat === 11)
    )
      amount = 0;
    node.position.set(...pos).addScaledVector(new V(...delta), amount);
    if (scope === "whole") {
      if (cat <= 5) node.position.add(new V(-225 - 70 * s, 460 + 180 * s, 0));
      else if (cat !== 13)
        node.position.add(new V(190 + 55 * s, -135 - 130 * s, 0));
      if (cat === 13) node.position.x += s * 240;
    }
    if (cycle) {
      if (cat === 10 || cat === 11) node.position.add(new V(135, -122, 0));
      if (cat === 8) node.position.add(new V(-123, -164, 110));
      if (cat === 2)
        node.position.add(
          p.name === "Expansion valve"
            ? new V(-805, 314, 110)
            : new V(20, 406, 0),
        );
    }
    node.visible =
      includes(p) &&
      (solo !== null
        ? typeof solo === "number"
          ? cat === solo
          : p === solo
        : !(open && p.shell && sel !== p && category !== cat));
    if (!node.visible) continue;
    node.userData.motion?.(angle);
    node.updateMatrixWorld(true);
    box.union(scratch.copy(p.bounds).translate(node.position));
  }
  flow.visible = cycle && solo === null;
  if (flow.visible) {
    for (let { curve, dot, i } of streams)
      dot.position.copy(curve.getPointAt((angle * 0.06 + i / 7) % 1));
    box.expandByPoint(new V(620, 500, 0));
    box.expandByPoint(new V(-650, -410, 0));
  }
  if (box.isEmpty()) return;
  const center = box.getCenter(new V());
  root.position.copy(center).negate();
  flow.position.copy(root.position);
  if (!userView) {
    const d = cycle
      ? new V(0.08, 0.13, 1)
      : scope === "compressor"
        ? new V(0.67, 0.39, 1)
        : new V(0.43 + 0.92 * s, 0.245 + 0.17 * s, 1);
    camera.position.copy(controls.target).addScaledVector(d.normalize(), 5000);
    camera.lookAt(controls.target);
  }
  camera.updateMatrixWorld();
  const ext = new T.Box3();
  for (const p of parts)
    if (p.node.visible) {
      scratch
        .copy(p.bounds)
        .translate(p.node.position)
        .translate(root.position)
        .applyMatrix4(camera.matrixWorldInverse);
      ext.union(scratch);
    }
  if (flow.visible)
    ext.union(
      box.translate(root.position).applyMatrix4(camera.matrixWorldInverse),
    );
  const size = ext.getSize(new V());
  const top = Math.max(
    size.y * 0.595,
    (size.x * (w < 530 ? 0.57 : 0.615)) / aspect,
    2,
  );
  camera.top = top;
  camera.bottom = -top;
  camera.left = -top * aspect;
  camera.right = top * aspect;
  camera.updateProjectionMatrix();
  root.updateMatrixWorld(true);
  shadow.visible = solo === null && !cycle;
  shadow.position.set(0, -size.y * 0.5, 0).applyQuaternion(camera.quaternion);
  shadow.scale.set(size.x * 1.08, size.y * 0.18, 1);
  shadow.material.opacity = 0.56;
}
function annotate() {
  const layer = $("labelLayer");
  if (!labels || solo !== null) {
    layer.replaceChildren();
    return;
  }
  const w = rect.clientWidth,
    h = rect.clientHeight;
  let groups = {
    whole: [2, 5, 7, 10],
    indoor: [2, 5, 3, 4],
    outdoor: [8, 9, 7, 10],
    compressor: [11, 10],
    cycle: [2, 2, 8, 10],
  }[scope];
  if (!open && !fraction && scope !== "cycle")
    groups = {
      whole: [0, 13, 6, 12],
      indoor: [0, 4],
      outdoor: [6, 12],
      compressor: [10],
    }[scope];
  if (w < 500 && scope === "whole" && open) groups = [2, 7];
  const list = sel
    ? [sel]
    : groups
        .slice(0, w < 500 ? 2 : 4)
        .map((c, j) => {
          let options = parts.filter((p) => p.node.visible && p.cat === c);
          return (
            options.find((p) =>
              scope === "cycle" && j === 0
                ? p.name === "Expansion valve"
                : /^(Axial fan|Compressor shell|Stator core|Front service panel|Indoor controller|Evaporator fin bank|Cross-flow blower|Inverter board|Fan guard|Swing vane|Condenser circuit)$/.test(
                    p.name,
                  ),
            ) || options[0]
          );
        })
        .filter(Boolean);
  const sig = list.map((p) => p.id).join() + scope;
  if (layer.dataset.sig !== sig || !layer.childElementCount) {
    layer.dataset.sig = sig;
    layer.innerHTML =
      '<svg width="100%" height="100%">' +
      list
        .map(
          () =>
            '<path fill="none" stroke="#76828a"/><circle r="4" fill="#ff6026" stroke="white" stroke-width="1.6"/>',
        )
        .join("") +
      "</svg>" +
      list
        .map((p) => '<button data-pick="' + p.id + '">' + p.name + "</button>")
        .join("");
  }
  for (let [i, p] of list.entries()) {
    const v = p.bounds
      .getCenter(new V())
      .add(p.node.position)
      .add(root.position)
      .project(camera);
    const x = ((1 + v.x) * w) / 2,
      y = ((1 - v.y) * h) / 2;
    const el = layer.children[i + 1],
      l = layer.firstChild.children[i * 2],
      dot = l.nextElementSibling;
    const right = i % 2 === 1,
      tx = right
        ? w - el.offsetWidth / 2 - (w < 500 ? 24 : 62)
        : el.offsetWidth / 2 + 10;
    const ty = h * (w < 500 ? (i ? 0.79 : scope === "whole" ? 0.04 : 0.19) : i < 2 ? 0.22 : 0.8);
    el.style.left = tx + "px";
    el.style.top = ty + "px";
    l.setAttribute("d", "M" + tx + " " + ty + " L" + x + " " + y);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
  }
}

function loop(now) {
  frame = 0;
  if (document.hidden) return;
  const dt = last ? Math.min(0.25, (now - last) / 1000) : 0;
  last = now;
  if (!dirty && !run && !auto) return;
  dirty = false;
  if (run) angle = angle + dt * speed * Math.PI * 1.65;
  if (auto) {
    auto.t += dt;
    const f = Math.min(1, auto.t / auto.time);
    fraction = auto.start + (auto.end - auto.start) * f * f * (3 - 2 * f);
    if (f >= 1) auto = null;
    sync();
  }
  layout();
  if (ambient && (!low || (!auto && !run))) ambient();
  else renderer.render(scene, camera);
  annotate();
  if (auto || run) {
    if (dt > 0.053 && ++slow >= 4 && !low) {
      low = true;
      resize();
    }
    draw();
  } else last = 0;
}
function cleanTint() {
  if (sel)
    sel.node.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.prior) {
        o.material.dispose();
        o.material = o.userData.prior;
        delete o.userData.prior;
      }
    });
  sel = null;
}
function pick(p, scroll = true) {
  if (p && solo !== null && p !== solo && p.cat !== solo) unfocus();
  cleanTint();
  sel = p;
  if (p) {
    if (fraction < 0.3 && !p.shell) open = true;
    category = p.cat;
    p.node.traverse((o) => {
      if (!o.isMesh) return;
      o.userData.prior = o.material;
      o.material = o.material.clone();
      o.material.emissive?.setHex(0xd43800);
      o.material.emissiveIntensity = solo === p ? 0 : 0.45;
    });
  }
  ui();
  draw();
  if (scroll && sel)
    $("list").querySelector(".part.on")?.scrollIntoView({ block: "nearest" });
}
function unfocus() {
  solo = null;

  view();
}
function isolate(what) {
  if (solo === what) {
    unfocus();
    pick(sel, false);
    return;
  }
  auto = null;
  run = false;
  solo = what;
  view();
  pick(sel, false);
}
function sync() {
  $("spread").value = Math.round(fraction * 1000);
  $("pct").textContent = Math.round(fraction * 100) + "%";
  $("spread").style.setProperty("--pc", fraction * 100 + "%");
  $("auto").innerHTML = auto
    ? ico(Pause) + "Pause"
    : fraction > 0.995
      ? ico(Combine) + "Assemble"
      : ico(Layers) + "Explode";
  $("cut").classList.toggle("on", open);
  $("cut").innerHTML = ico(ScanLine) + (open ? "Close case" : "Open case");
  $("step").textContent = titles[stageIndex()];
  for (const b of $("scope").children) b.classList.toggle("on", b.id === scope);
  $("dock").hidden = scope === "cycle";
  $("flowkey").hidden = scope !== "cycle";
  $("run").innerHTML = run ? ico(Pause) + "Pause" : ico(Play) + "Run";
  $("rate").textContent = speed + "×";
  $("tags").classList.toggle("on", labels);
  $("full").innerHTML = ico(wide ? Minimize : Maximize);
  $("spec").textContent = {
    whole: "Two-unit system",
    indoor: "Indoor unit",
    outdoor: "Outdoor unit",
    compressor: "Rotary compressor",
    cycle: "Cooling cycle",
  }[scope];
}
function list() {
  const q = $("find").value.trim().toLowerCase();
  $("list").innerHTML =
    names
      .map((name, i) => {
        const matches = viewParts().filter(
          (p) =>
            p.cat === i &&
            (!q ||
              (name + " " + p.name + " " + num(p.id))
                .toLowerCase()
                .includes(q)),
        );
        if (!matches.length) return "";
        let show = q || category === i;
        return (
          `<button class="group" data-cat="${i}" aria-expanded="${!!show}">${ico(show ? ChevronDown : ChevronRight, 15)}${name}<b>${matches.length}</b></button>` +
          (show
            ? matches
                .map(
                  (p) =>
                    `<button class="part ${p === sel ? "on" : ""}" data-pick="${p.id}"><span class="num">${num(p.id)}</span>${p.name}</button>`,
                )
                .join("")
            : "")
        );
      })
      .join("") || "<p>No matching parts.</p>";
}
function ui() {
  sync();
  list();
  $("count").textContent = viewParts().length + (src ? " meshes" : " parts");
  $("detail").innerHTML =
    sel || category >= 0
      ? `<div class="row"><small>${sel ? "PART " + num(sel.id) : "ASSEMBLY"}</small><button data-action="clear" aria-label="Clear selection">${ico(X, 16)}</button></div><h3>${sel ? sel.name : names[category]}</h3><p>${sel ? sel.desc : notes[category]}</p><button data-action="solo">${ico(Focus, 16)}${solo === (sel ?? category) ? "Restore view" : sel ? "Isolate part" : "Isolate group"}</button>`
      : "";
}
function resetSelection() {
  cleanTint();
  category = -1;
  $("find").value = "";
  if (solo !== null) unfocus();
}
function reset() {
  scope = "whole";
  resetSelection();
  auto = null;
  run = false;
  angle = 0;
  fraction = 0;
  open = true;
  view();
  ui();
}
function moveTo(v) {
  resetSelection();
  run = false;
  open = false;
  view();
  auto = {
    t: 0,
    start: fraction,
    end: v,
    time: Math.max(0.48, Math.abs(v - fraction) * 6.6),
  };
  ui();
  draw();
}
let down = [0, 0];
canvas.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
function hit(e) {
  if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const b = canvas.getBoundingClientRect(),
    ray = new T.Raycaster();
  ray.setFromCamera(
    new T.Vector2(
      ((e.clientX - b.left) * 2) / b.width - 1,
      1 - ((e.clientY - b.top) * 2) / b.height,
    ),
    camera,
  );
  return ray.intersectObjects(
    parts.filter((p) => p.node.visible).map((p) => p.node),
    true,
  )[0]?.object.userData.item;
}
canvas.onclick = (e) => {
  const p = hit(e);
  if (p) {
    auto = null;
    run = false;
    $("find").value = "";
    pick(p);
  }
};
canvas.ondblclick = (e) => {
  let p = hit(e);
  if (p) isolate(p);
};
$("find").oninput = list;
$("spread").oninput = (e) => {
  const target = +e.target.value / 1000;
  if (auto || solo !== null || sel || category >= 0 || open) {
    resetSelection();
    open = false;
    ui();
  }
  run = false;
  auto = null;
  fraction = target;
  sync();
  draw();
};
$("stops").innerHTML = titles
  .map((t, i) => `<button data-stop="${i}">${t}</button>`)
  .join("");
for (const [id, icon] of Object.entries({
  home: RotateCcw,
  in: Plus,
  out: Minus,
  face: Focus,
  tags: Tags,
}))
  $(id).innerHTML = ico(icon, 18);
document.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.pick) {
    auto = null;
    run = false;
    pick(parts[+b.dataset.pick - 1]);
    return;
  }
  if (b.dataset.stop !== undefined) {
    moveTo(stages[+b.dataset.stop]);
    return;
  }
  if (b.dataset.cat !== undefined) {
    const id = +b.dataset.cat,
      prev = category;
    resetSelection();
    category = id === prev ? -1 : id;
    auto = null;
    run = false;
    ui();
    if (category >= 0)
      $("list")
        .querySelector(`[data-cat="${id}"]`)
        .scrollIntoView({ block: "nearest" });
  }
  switch (b.dataset.action || b.id) {
    case "whole":
    case "indoor":
    case "outdoor":
    case "compressor":
    case "cycle":
      resetSelection();
      scope = b.id;
      run = scope === "cycle";
      auto = null;
      fraction = 0;
      open = true;
      view();
      ui();
      break;
    case "home":
      resetSelection();
      fraction = 0;
      angle = 0;
      open = true;
      run = false;
      auto = null;
      view();
      ui();
      break;
    case "face":
      if (solo !== null) unfocus();
      view(true);
      ui();
      break;
    case "in":
    case "out":
      camera.zoom = T.MathUtils.clamp(
        camera.zoom * (b.id === "in" ? 1.2 : 1 / 1.2),
        0.38,
        12,
      );
      camera.updateProjectionMatrix();
      break;
    case "tags":
      labels = !labels;
      break;
    case "full":
      document.body.classList.toggle("wide", (wide = !wide));
      break;
    case "cut":
      resetSelection();
      open = !open;
      ui();
      break;
    case "auto":
      if (auto) auto = null;
      else moveTo(fraction > 0.995 ? 0 : 1);
      break;
    case "run":
      if (!run) {
        auto = null;
        resetSelection();
        if (fraction > 0) {
          fraction = 0;
          view();
        }
        open = true;
        ui();
      }
      run = !run;
      break;
    case "rate":
      speed = speed === 1 ? 0.25 : speed === 0.25 ? 0.5 : 1;
      break;
    case "all":
      scope = "whole";
      fraction = 0;
      resetSelection();
      open = false;
      auto = null;
      run = false;
      view();
      ui();
      break;
    case "clear":
      resetSelection();
      ui();
      break;
    case "solo":
      isolate(sel ?? category);
      break;
    case "help":
      document.querySelector("dialog").showModal();
      break;
    case "close":
      document.querySelector("dialog").close();
      break;
  }
  sync();
  draw();
};
document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog").open || e.target === $("find")) return;
  if (e.key === "Escape") {
    if (wide) document.body.classList.toggle("wide", (wide = false));
    else resetSelection();
    ui();
    draw();
  }
  if (e.target === canvas && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    userView = true;
    camera.position
      .sub(controls.target)
      .applyAxisAngle(new V(0, 1, 0), e.key === "ArrowLeft" ? -0.12 : 0.12)
      .add(controls.target);
    controls.update();
  }
});
document.addEventListener("visibilitychange", () => {
  last = 0;
  draw();
});
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  $("status").textContent = "Graphics interrupted. Waiting for recovery…";
});
canvas.addEventListener("webglcontextrestored", () => {
  $("status").textContent = "";
  draw();
});
resize();
root.add(...parts.map((p) => p.node));
reset();
$("status").textContent = "";
