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
import { working, state, names, notes, smooth, mats } from "./model";
import { original } from "./source";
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
renderer.toneMappingExposure = 0.87;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-100, 100, 100, -100, 0.1, 2000);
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
scene.environmentIntensity = 0.54;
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
let scope = "whole",
  row = "Planet A front";
const includes = (p) =>
  scope === "whole" || (scope === "train" ? !p.shell : p.row === row);
const viewParts = () => parts.filter(includes);
let built = working(),
  cad = null,
  parts = built,
  src = false;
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
  fitFocus = null,
  low = false,
  slow = 0;
const stages = [0, 0.21, 0.4, 0.62, 0.82, 1],
  titles = [
    "Assembled",
    "Fasteners",
    "Covers",
    "Shafts",
    "Gear train",
    "Bearings",
  ];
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
      ? new V(0, 0, 500)
      : new V(0.65, 0.38, 1).normalize().multiplyScalar(500),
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
function layout() {
  const detail = scope === "bearing",
    core = scope === "train";
  const t = state(fraction, angle);
  let ref;
  if (detail) {
    t.bearing = 3.5 * fraction;
    const cage = parts.find((p) => p.row === row);
    ref = cage.pose({ ...t, bearing: 0 });
  }
  const s = smooth(fraction, 0.1, 0.9),
    a = rect.clientWidth / rect.clientHeight;
  const close = solo !== null;
  if (!userView) {
    const d = new V(0.65 + 0.93 * s, 0.38 + 0.17 * s, 1 - 0.29 * s).normalize();
    if (a < 1 && s > 0) d.y += 0.92 * s;
    camera.position.copy(controls.target).addScaledVector(d, 500);
    camera.lookAt(controls.target);
  }
  const heroScale = close
    ? fitFocus
    : detail
      ? Math.max(1, 1 / a) * (row.startsWith("Planet") ? 15 : 26) +
        Math.max(1, 1 / a) * fraction * 18
      : core
        ? Math.max(101 + 25 * s, (106 + 57 * s) / a)
        : Math.max(
            (src ? 157 : 101) + (src ? 58 : 37) * s,
            ((src ? 158 : 105) + (src ? 139 : 106) * s) / a,
          );
  camera.top = (heroScale / 2) * 1.58;
  camera.bottom = -camera.top;
  camera.right = camera.top * a;
  camera.left = -camera.right;
  camera.updateProjectionMatrix();
  shadow.position.copy(
    new V(0, -camera.top * 0.715, 0).applyQuaternion(camera.quaternion),
  );
  shadow.scale.set(
    detail ? camera.top * 1.94 : 160 + 185 * s,
    detail ? camera.top * 0.26 : 24,
    1,
  );
  shadow.material.opacity = 1 - 0.47 * s;
  shadow.visible = !close && !sel;
  for (const part of parts) {
    const [x, y, z, rz] = part.pose(t);
    part.node.position.set(
      x - (ref?.[0] || 0),
      y - (ref?.[1] || 0),
      z - (ref?.[2] || 0),
    );
    part.node.rotation.z = rz;
    const isolated =
      typeof solo === "number" ? part.cat === solo : part === solo;
    part.node.visible = close
      ? isolated
      : !(
          scope === "whole" &&
          open &&
          part.shell &&
          part.front &&
          part !== sel &&
          part.cat !== category
        );
    if (part === sel) part.node.visible = true;
    if (!includes(part)) part.node.visible = false;
  }
  root.updateMatrixWorld(true);
  camera.updateMatrixWorld();
}
function loop(now) {
  frame = 0;
  if (document.hidden) return;
  const dt = last ? Math.min(0.25, (now - last) / 1000) : 0;
  last = now;
  if (!dirty && !run && !auto) return;
  dirty = false;
  if (run) angle = angle + dt * speed * Math.PI * 0.4;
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
function annotate() {
  const layer = $("labelLayer");
  if (!labels || solo !== null) {
    layer.replaceChildren();
    return;
  }
  const w = rect.clientWidth,
    h = rect.clientHeight;
  const closed = scope === "whole" && !open && fraction < 0.34;
  const ids = sel
    ? [sel]
    : scope === "bearing"
      ? viewParts().slice(0, 3)
      : closed
        ? [
            parts.find((p) => p.name === "Input shaft"),
            parts.find((p) => p.cat === 0 && p.front),
            parts.find((p) => p.cat === 1 && p.front),
            parts.find(
              (p) => p.cat === 8 && p.front && p.name.includes("seal"),
            ),
          ]
            .filter(Boolean)
            .slice(0, w < 550 ? 2 : 4)
        : [3, 2, 4, 5]
            .slice(0, w < 550 ? 2 : fraction < 0.53 ? 3 : 4)
            .map((k, j) =>
              parts.find(
                (p) =>
                  p.cat === k &&
                  p.node.visible &&
                  (src
                    ? [134, 128, 132, 133][j] === p.id - 1
                    : ["Sun gear", "Annulus", "Planet C", "Three-arm"].some(
                        (x) => p.name.startsWith(x),
                      )),
              ),
            )
            .filter(Boolean);
  const sig = ids.map((p) => p.id).join() + src + !!sel + scope;
  if (layer.dataset.sig !== sig || !layer.children.length) {
    layer.dataset.sig = sig;
    layer.innerHTML =
      `<svg width="100%" height="100%">${ids.map(() => '<path stroke="#717c87" stroke-width="1" fill="none"/><circle r="4" fill="#fb6020" stroke="white" stroke-width="1.6"/>').join("")}</svg>` +
      ids
        .map(
          (p) =>
            `<button data-pick="${p.id}">${scope === "bearing" ? p.name.split(" · ")[1] : sel || closed ? p.name : p.cat === 3 ? "Sun gear" : p.cat === 4 ? "Planet gear" : p.cat === 2 ? "Ring gear" : "Carrier"}</button>`,
        )
        .join("");
  }
  for (let [j, p] of ids.entries()) {
    let pos = p.node.position.clone();
    if (src) {
      pos = new T.Box3().setFromObject(p.node).getCenter(pos);
      if (!sel && !closed) {
        if (p.cat === 2) pos.add(new V(60, 65, 4));
        if (p.cat === 3) pos.add(new V(22, -17, 10));
        if (p.cat === 5) pos.add(new V(8, -21, 6));
      }
    }
    if (!src) {
      const offset =
        scope === "bearing"
          ? p.name.includes("ball")
            ? [0, 0, 0]
            : [
                0,
                p.cat === 6
                  ? p.name.includes("outer")
                    ? 8
                    : p.name.includes("inner")
                      ? 4.25
                      : 6.2
                  : p.name.includes("outer")
                    ? 14.2
                    : p.name.includes("inner")
                      ? 9.8
                      : 12,
                0,
              ]
          : closed && p.cat === 0
            ? [30, 20, 3]
            : closed && p.name === "Input shaft"
              ? [0, 0, 24]
              : p.name.startsWith("Sun gear")
                ? [14, -6, 7]
                : p.cat === 2
                  ? [36, 38, 7]
                  : p.name.startsWith("Three-arm")
                    ? [14, -20, 4]
                    : p.cat === 4
                      ? [7, 6, 6]
                      : [0, 0, 0];
      pos.add(new V(...offset));
    }
    pos.project(camera);
    const x = ((1 + pos.x) * w) / 2,
      y = ((1 - pos.y) * h) / 2;
    const el = layer.children[1 + j],
      l = layer.children[0].children[2 * j],
      dot = l.nextElementSibling;
    const right = sel || scope === "bearing" ? x > w / 2 : j === 1 || j === 3;
    let tx = right ? w * 0.86 : w * 0.135,
      ty = (sel ? y < h / 2 : j === 1 || j === 2) ? h * 0.19 : h * 0.8;
    tx = Math.max(
      el.offsetWidth / 2 + 6,
      Math.min(w - el.offsetWidth / 2 - 15, tx),
    );
    if (scope === "bearing" && !sel) {
      ty = h * (j === 2 ? 0.83 : 0.15);
      tx = j === 2 ? w * 0.39 : j === 0 ? w * 0.86 : w * 0.135;
    }
    if (w < 550 && scope !== "bearing") {
      ty = right ? h * 0.12 : h * 0.84;
    }
    {
      const top = Math.max(
        $("title").getBoundingClientRect().bottom,
        $("scope").getBoundingClientRect().bottom,
      );
      const origin = rect.getBoundingClientRect().top;
      ty = Math.max(
        top - origin + 15,
        Math.min(ty, $("dock").getBoundingClientRect().top - origin - 16),
      );
      tx = Math.max(
        el.offsetWidth * 0.5 + 5,
        Math.min(
          tx,
          $("views").getBoundingClientRect().left - el.offsetWidth * 0.5 - 6,
        ),
      );
    }
    const hide = x < 0 || y < 0 || x > w || y > h;
    for (const e of [el, l, dot])
      e.style.visibility = hide ? "hidden" : "visible";
    el.style.left = tx + "px";
    el.style.top = ty + "px";
    l.setAttribute("d", `M${tx} ${ty}L${x} ${y}`);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
  }
}
function cleanTint() {
  if (sel)
    sel.node.children.forEach((o) => {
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
    if (scope === "whole" && fraction < 0.3 && !p.shell) open = true;
    category = p.cat;
    p.node.children.forEach((o) => {
      o.userData.prior = o.material;
      o.material = o.material.clone();
      o.material.emissive.setHex(0xd43800);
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
  fitFocus = null;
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
  fitFocus = 110;
  view();
  layout();
  const box = new T.Box3();
  for (let p of parts) if (p.node.visible) box.expandByObject(p.node);
  const c = box.getCenter(new V()),
    v = box.getSize(new V());
  controls.target.copy(c);
  camera.position.add(c);
  controls.update();
  fitFocus = Math.max(
    v.length() * 0.69,
    (v.length() * 0.69 * rect.clientHeight) / rect.clientWidth,
  );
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
  $("step").textContent =
    scope === "bearing"
      ? row
      : scope === "train"
        ? "Gear train"
        : titles[stageIndex()];
  $("scope").hidden = src;
  for (const el of $("scope").children)
    el.classList.toggle("on", el.id === scope);
  $("cut").hidden = scope !== "whole";
  $("stops").hidden = scope !== "whole";
  [...$("stops").children].forEach((b, i) =>
    b.classList.toggle("on", i === stageIndex()),
  );
  $("drive").hidden = src || scope === "bearing";
  $("run").innerHTML = run ? ico(Pause) + "Pause" : ico(Play) + "Run";
  $("rate").textContent = speed + "×";
  $("rpm").textContent = 12 * speed + " → " + 4 * speed + " rpm";
  $("tags").classList.toggle("on", labels);
  $("full").innerHTML = ico(wide ? Minimize : Maximize);
  $("working").classList.toggle("on", !src);
  $("cad").classList.toggle("on", src);
  $("spec").textContent = src
    ? "T-FLEX CAD   /   Original section"
    : "3 : 1 reduction   /   Fixed ring";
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
function setParts(arr) {
  resetSelection();
  root.clear();
  parts = arr;
  src = arr !== built;
  root.add(...arr.map((p) => p.node));
  reset();
  $("status").textContent = "";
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
    case "train":
    case "bearing": {
      if (sel?.row) row = sel.row;
      resetSelection();
      scope = b.id;
      run = false;
      auto = null;
      open = true;
      view();
      if (scope === "bearing") {
        fraction = 0.83;
        category = parts.find((p) => p.row === row).cat;
      } else fraction = 0;
      ui();
      break;
    }
    case "working":
      setParts(built);
      break;
    case "cad":
      try {
        $("status").textContent = "Opening original CAD…";
        $("cad").disabled = true;
        cad ??= await original();
        setParts(cad);
      } catch (err) {
        console.error(err);
        $("status").textContent =
          "Unable to load the original CAD. Reopen the complete file.";
      } finally {
        $("cad").disabled = false;
      }
      break;
    case "home":
      reset();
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
setParts(built);
