import { assembly, type Detail } from "../assembly.js";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Machine, Part } from "./types";
const V = T.Vector3;
type Item = {
  mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  part: Part;
  group?: string;
  cover?: boolean;
  index: number;
  position: T.Vector3;
  q: T.Quaternion;
  offset: T.Vector3;
  center: T.Vector3;
};
const size = (b: T.Box3) => b.getSize(new V());
const middle = (b: T.Box3) => b.getCenter(new V());
function dispose(root: T.Object3D) {
  const textures = new Set<T.Texture>();
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
      o.geometry.dispose();
      for (const m of [o.material].flat()) {
        for (const prop of Object.values(m))
          if (prop instanceof T.Texture) textures.add(prop);
        m.dispose();
      }
    }
    if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
  });
  for (const t of textures) {
    t.dispose();
    t.source?.data?.close?.();
  }
  root.removeFromParent();
}
async function asset(id: string) {
  const script = document.createElement("script");
  script.src = "./models/" + id + ".js";
  try {
    await new Promise<void>((ok, bad) => {
      script.onload = () => ok();
      script.onerror = () =>
        bad(
          Error(
            "Missing model file. Keep the models folder beside index.html.",
          ),
        );
      document.head.append(script);
    });
    if (!window.payload) throw Error("Empty model data");
    const encoded = window.payload;
    const bytes = new Uint8Array(
      Math.floor((encoded.length * 3) / 4) -
        (encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0),
    );
    for (let j = 0; j < encoded.length; j += 131072) {
      const piece = atob(encoded.slice(j, j + 131072));
      for (let i = 0; i < piece.length; i++)
        bytes[j * 0.75 + i] = piece.charCodeAt(i);
    }
    return bytes.buffer;
  } finally {
    script.remove();
    delete window.payload;
  }
}
export class Viewer {
  private scene = new T.Scene();
  private cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 100);
  private render?: T.WebGLRenderer;
  private controls?: OrbitControls;
  private root?: T.Group;
  private detailed?: ReturnType<typeof assembly>;
  get details(): Detail[] {
    return this.detailed?.entries.map((e) => e.info) ?? [];
  }
  get currentDetail() {
    return this.details.find((d) => d.key === this.picked);
  }
  private items: Item[] = [];
  private mixer?: T.AnimationMixer;
  private ticket = 0;
  private tasks = Promise.resolve();
  private active?: Machine;
  private frame = 0;
  private radius = 1;
  private clips: T.Plane[] = [];
  private projected = new V(1, 1, 1);
  private onScreen = true;
  private dirty = true;
  private last = 0;
  private angle = 0;
  onAngle?: (angle: number) => void;
  private slip?: number;
  sample(angle: number, slip?: number) {
    this.angle = angle;
    this.slip = slip;
    this.detailed?.pose(this.distance, angle, slip);
    this.draw();
  }
  private picked = "";
  private isolated = false;
  private open = true;
  private distance = 0;
  private hidden = new Set<string>();
  private repaired = new Set<string>();
  private fault = new Set<string>();
  private labels = true;
  private playing = false;
  private slow = false;
  private low = false;
  private perf = 0;
  private width = 1;
  private height = 1;
  private startPoint = [0, 0];
  private markers: HTMLButtonElement[] = [];
  private canvas = document.querySelector("canvas")!;
  private labelsEl = document.getElementById("markers")!;
  private viewport = document.getElementById("stage")!;
  private notice = document.getElementById("renderMsg")!;
  constructor(private pick: (id: string) => void) {
    try {
      const memory = (navigator as Navigator & { deviceMemory?: number })
        .deviceMemory;
      this.low = !!memory && memory <= 4;
      if (
        !this.canvas.getContext("webgl2", {
          alpha: true,
          antialias: !this.low,
          powerPreference: "low-power",
        })
      )
        return;
      const r = (this.render = new T.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: !this.low,
        powerPreference: "low-power",
      }));
      r.localClippingEnabled = true;
      r.toneMapping = T.ACESFilmicToneMapping;
      r.toneMappingExposure = 0.84;
      const gen = new T.PMREMGenerator(r),
        env = new RoomEnvironment();
      this.scene.environment = gen.fromScene(env, 0.04).texture;
      env.dispose();
      gen.dispose();
      this.scene.environmentIntensity = 0.93;
      const key = new T.DirectionalLight(0xfff7eb, 2.1);
      key.position.set(4, 6, 4);
      const rim = new T.DirectionalLight(0xd5e4ff, 2.2);
      rim.position.set(-4, 3, -5);
      this.scene.add(key, rim, new T.HemisphereLight(0xffffff, 0xa2b3cc, 0.82));
      const c = (this.controls = new OrbitControls(this.cam, this.canvas));
      c.enablePan = true;
      c.minZoom = 0.55;
      c.maxZoom = 8;
      c.zoomSpeed = 0.8;
      c.rotateSpeed = 0.7;
      c.addEventListener("change", () => this.draw());
      this.canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        this.fallback("Graphics interrupted. Use the part list or retry.");
        document.dispatchEvent(new Event("graphicslost"));
      });
      this.canvas.addEventListener("webglcontextrestored", () => {
        if (this.active) document.dispatchEvent(new Event("graphicsback"));
      });
      new ResizeObserver(() => this.resize()).observe(this.viewport);
      this.canvas.onpointerdown = (e) => {
        this.startPoint = [e.clientX, e.clientY];
      };
      this.canvas.onclick = (e) => {
        if (
          Math.hypot(
            e.clientX - this.startPoint[0],
            e.clientY - this.startPoint[1],
          ) > 5
        )
          return;
        const rect = this.canvas.getBoundingClientRect(),
          ray = new T.Raycaster();
        ray.setFromCamera(
          new T.Vector2(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            1 - ((e.clientY - rect.top) / rect.height) * 2,
          ),
          this.cam,
        );
        const hit = ray
          .intersectObjects(
            this.items.filter((i) => i.mesh.visible).map((i) => i.mesh),
            false,
          )
          .find(
            (h) =>
              !(h.object as Item["mesh"]).material.clippingPlanes?.some(
                (p) => p.distanceToPoint(h.point) < 0,
              ),
          );
        if (hit) this.pick(hit.object.userData.part);
      };
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) this.draw();
      });
    } catch {
      this.render = undefined;
    }
  }
  isRemoved(id: string) {
    return this.hidden.has(id);
  }
  get available() {
    return (
      !!this.render &&
      !!this.root &&
      !this.viewport.classList.contains("fallback")
    );
  }
  private fallback(text: string) {
    this.viewport.classList.add("fallback");
    this.notice.textContent = text;
    this.labelsEl.replaceChildren();
    this.playing = false;
  }
  load(m: Machine) {
    const k = ++this.ticket;
    this.active = m;
    this.detailed = undefined;
    this.pause();
    this.isolated = false;
    this.picked = "";
    this.distance = 0;
    this.open = true;
    this.slow = false;
    this.hidden.clear();
    this.fault.clear();
    this.repaired.clear();
    this.viewport.classList.remove("fallback");
    this.labelsEl.replaceChildren();
    this.markers = [];
    this.notice.textContent = "Loading " + m.name + "…";
    const preview = document.querySelector<HTMLImageElement>("#fallbackImage")!;
    preview.src = "./views/" + m.id + ".png";
    preview.alt = m.name;
    this.tasks = this.tasks
      .then(async () => {
        if (k !== this.ticket) return;
        this.items = [];
        if (this.root) {
          this.mixer?.stopAllAction();
          this.mixer = undefined;
          dispose(this.root);
          this.root = undefined;
          this.render?.renderLists.dispose();
          this.render?.clear();
        }
        if (!this.render || this.render.getContext().isContextLost()) {
          this.fallback("Static view · 3D requires WebGL 2");
          return;
        }
        if (m.detailCount || m.id === "gearbox" || m.id === "ac") {
          const model = (this.detailed = assembly(m.id));
          this.root = model.root;
          this.scene.add(model.root);
          for (const { info, cover, surfaces } of model.entries) {
            for (const mesh of surfaces)
              this.items.push({
                mesh,
                part: info,
                group: info.group,
                cover,
                index: -1,
                position: mesh.position.clone(),
                q: mesh.quaternion.clone(),
                offset: new V(),
                center: new V(),
              });
          }
          this.angle = 0;
          this.slip = undefined;
          model.pose(0, 0);
          this.radius = size(new T.Box3().setFromObject(model.root)).length();
          this.notice.textContent = "";
          this.update();
          this.resize();
          this.home();
          return;
        }
        const buf = await asset(m.id);
        if (k !== this.ticket) return;
        const loader = new GLTFLoader();
        const g = await loader.parseAsync(buf, "");
        if (k !== this.ticket) {
          dispose(g.scene);
          return;
        }
        this.root = g.scene;
        this.scene.add(g.scene);
        g.scene.updateMatrixWorld(true);
        const box = new T.Box3();
        g.scene.traverse((o) => {
          if (
            o instanceof T.Light ||
            o instanceof T.Camera ||
            o instanceof T.Line ||
            o instanceof T.Points
          ) {
            o.visible = false;
            return;
          }
          if (!(o instanceof T.Mesh)) return;
          const idx = g.parser.associations.get(o)?.meshes;
          const part = m.parts.find((p) => p.meshes.includes(idx!));
          if (idx === undefined || !part || part.hidden) {
            o.visible = false;
            return;
          }
          const mesh = o as Item["mesh"];
          const original = mesh.material;
          const mat = original.clone();
          mat.emissiveMap = null;
          if (!mat.isMeshStandardMaterial) throw Error("Unsupported surface");
          mesh.material = mat;
          original.dispose();
          if (m.skin?.[idx]) {
            mat.color.set(m.skin[idx]);
            mat.metalness = 0.72;
            mat.roughness = 0.32;
            mat.side = T.DoubleSide;
          } else if (!mat.map) {
            mat.metalness = Math.max(0.3, Math.min(0.78, mat.metalness));
            mat.roughness = Math.min(0.53, Math.max(0.27, mat.roughness));
            if (mat.color.getHex() === 0xffffff) mat.color.set("#a8b3bf");
          }
          mesh.userData.part = part.key;
          const bounds = new T.Box3().setFromObject(mesh);
          box.union(bounds);
          this.items.push({
            mesh,
            position: mesh.position.clone(),
            q: mesh.quaternion.clone(),
            index: idx,
            offset: new V(),
            center: middle(bounds),
            part,
          });
        });
        const missing = m.parts.filter(
          (p) => !p.hidden && !this.items.some((i) => i.part.key === p.key),
        );
        if (missing.length || box.isEmpty())
          throw Error(
            "Missing geometry: " + missing.map((x) => x.name).join(", "),
          );
        const center = middle(box);
        this.radius = size(box).length() / 2;
        this.clips = [
          new T.Plane().setFromNormalAndCoplanarPoint(
            new V(0, -0.38, -1).normalize(),
            center,
          ),
        ];
        for (const part of m.parts) {
          const members = this.items.filter((i) => i.part === part);
          const groupBox = new T.Box3();
          for (const i of members) groupBox.expandByObject(i.mesh);
          for (const i of members) i.center.copy(middle(groupBox));
        }
        for (const item of this.items) {
          const world = item.center.clone().sub(center);
          if (world.length() < this.radius * 0.04)
            world.set(0, this.radius * 0.22, 0);
          const inv = item.mesh.parent!.matrixWorld.clone().invert();
          item.offset
            .copy(world)
            .applyMatrix4(inv)
            .sub(new V().applyMatrix4(inv));
        }
        if (g.animations.length && m.animation) {
          this.mixer = new T.AnimationMixer(g.scene);
          this.mixer.clipAction(g.animations[0]).play();
        }
        this.notice.textContent = "";
        this.angle = 0;
        this.update();
        this.resize();
        this.home();
      })
      .catch((e) => {
        if (k === this.ticket) {
          console.error(e);
          this.fallback("3D unavailable · " + e.message);
        }
      });
    return this.tasks;
  }
  private resize() {
    if (!this.render) return;
    const { clientWidth: w, clientHeight: h } = this.viewport;
    if (!h || !w) return;
    this.width = w;
    this.height = h;
    this.render.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt((this.low ? 650000 : 1700000) / (w * h)),
      ),
    );
    this.render.setSize(w, h, false);
    this.fit();
  }
  private fit() {
    const aspect = this.width / this.height;
    const d = this.detailed
      ? Math.max(this.projected.y / 0.9, this.projected.x / (aspect * 0.89)) / 2
      : ((this.distance * 0.62 + 1) *
          Math.max(
            this.projected.y / 0.72,
            this.projected.x / (aspect * 0.81),
          )) /
        2;
    this.cam.left = -d * aspect;
    this.cam.right = d * aspect;
    this.cam.top = d;
    this.cam.bottom = -d;
    this.cam.updateProjectionMatrix();
    this.draw();
  }
  home() {
    if (!this.items.length || !this.active || !this.controls) return;
    const b = new T.Box3();
    for (const i of this.items) {
      if (this.detailed ? i.mesh.visible : !this.isolated || i.mesh.visible)
        b.expandByObject(i.mesh);
    }
    if (b.isEmpty()) return;
    const target = middle(b);
    this.controls.target.copy(target);
    this.cam.near = this.radius * 0.001;
    this.cam.far = this.radius * 25;
    const f = this.distance;
    const direction = this.detailed
      ? this.active.id === "ac"
        ? new V(0.43 + 0.92 * f, 0.245 + 0.17 * f, 1)
        : this.active.id === "engine"
          ? new V(0.31 + 0.55 * f, 0.16, 1)
          : this.active.id === "motor"
            ? new V(1.15 + 1.1 * f, 0.55, 1)
            : new V(0.65 + 0.93 * f, 0.38 + 0.17 * f, 1 - 0.29 * f)
      : new V(...this.active.view);
    this.cam.position
      .copy(target)
      .addScaledVector(direction.normalize(), this.radius * 6);
    this.cam.zoom = 1;
    this.cam.lookAt(target);
    this.controls.update();
    this.cam.updateMatrixWorld();
    const ext = new T.Box3(),
      pt = new V();
    for (const i of this.items) {
      if ((this.detailed || this.isolated) && !i.mesh.visible) continue;
      const m = new T.Matrix4().multiplyMatrices(
        this.cam.matrixWorldInverse,
        i.mesh.matrixWorld,
      );
      if (this.detailed) {
        const g = i.mesh.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        ext.union(g.boundingBox!.clone().applyMatrix4(m));
        continue;
      }
      const points = i.mesh.geometry.attributes.position;
      for (
        let k = 0;
        k < points.count;
        k += Math.max(1, Math.floor(points.count / 3000))
      )
        // Skinned vertices can be far from their stored bind pose.
        ext.expandByPoint(i.mesh.getVertexPosition(k, pt).applyMatrix4(m));
    }
    const shift = middle(ext);
    shift.z = 0;
    shift.applyQuaternion(this.cam.quaternion);
    this.cam.position.add(shift);
    this.controls.target.add(shift);
    this.controls.update();
    this.projected
      .copy(size(ext))
      .multiplyScalar(this.detailed ? 1 : 1 / (1 + 0.6 * this.distance));
    this.fit();
  }
  zoom(k: number) {
    this.cam.zoom = T.MathUtils.clamp(this.cam.zoom * k, 0.55, 8);
    this.cam.updateProjectionMatrix();
    this.draw();
  }
  rotate(k: number) {
    if (!this.controls) return;
    const p = this.controls.target;
    this.cam.position
      .sub(p)
      .applyAxisAngle(new V(0, 1, 0), k)
      .add(p);
    this.controls.update();
  }
  select(id: string, solo = false) {
    const was = this.isolated;
    this.picked = id;
    this.isolated = solo && !!id && !this.hidden.has(id);
    this.update();
    if (this.isolated || was) this.home();
  }
  explode(n: number) {
    if (n && this.mixer) this.mixer.setTime(0);
    this.distance = n;
    if (this.detailed) this.detailed.pose(n, this.angle, this.slip);
    this.update();
    if (this.detailed) {
      this.home();
      return;
    }
    this.fit();
  }
  casing(v: boolean) {
    this.open = v;
    this.update();
    if (this.detailed) this.home();
  }
  mark(hidden: string[], repaired: string[], fault: string[]) {
    this.hidden = new Set(hidden);
    this.repaired = new Set(repaired);
    this.fault = new Set(fault);
    const restore = this.isolated;
    this.isolated = false;
    this.update();
    if (restore && this.detailed) this.home();
  }
  showLabels(v: boolean) {
    this.labels = v;
    this.update();
  }
  setSlow(v: boolean) {
    this.slow = v;
  }
  pause() {
    this.playing = false;
    this.last = 0;
  }
  play(v: boolean) {
    this.playing = v;
    this.last = 0;
    this.draw();
  }
  visible(v: boolean) {
    this.onScreen = v;
    if (v) {
      this.resize();
      this.draw();
    }
  }
  private update() {
    if (!this.active) return;
    for (const i of this.items) {
      const { mesh, part } = i,
        key = i.group ?? part.key;
      const selected =
        !!this.picked && (key === this.picked || part.key === this.picked);
      mesh.visible =
        !this.hidden.has(key) &&
        (!this.isolated || selected) &&
        !(
          i.cover &&
          this.open &&
          !this.distance &&
          !selected &&
          !this.fault.has(key) &&
          !this.repaired.has(key)
        );
      mesh.material.clippingPlanes =
        this.open &&
        !this.isolated &&
        key !== this.picked &&
        this.active.omit.includes(i.index)
          ? this.clips
          : null;
      if (!this.detailed && !i.part.spin && (!this.mixer || !this.mixer.time))
        mesh.position
          .copy(i.position)
          .addScaledVector(i.offset, this.distance * 0.88);

      mesh.material.emissive.setHex(
        this.repaired.has(key)
          ? 0x087558
          : this.fault.has(key)
            ? 0xc52804
            : selected
              ? 0xfe5a0c
              : 0,
      );
      mesh.material.emissiveIntensity = this.isolated
        ? 0
        : selected
          ? 0.52
          : 0.65;
    }
    this.labelsEl.replaceChildren();
    this.markers = [];
    if (this.labels && !this.isolated) {
      const visible: Part[] = this.active.parts.filter((p) =>
        this.items.some(
          (i) => (i.part === p || i.group === p.key) && i.mesh.visible,
        ),
      );
      if (this.detailed) {
        const targets =
          this.active.id === "ac"
            ? [
                "Evaporator fin bank",
                "Axial fan",
                "Indoor controller",
                "Discharge dome",
              ]
            : this.active.id === "engine"
              ? ["Piston", "Connecting rod", "Intake valve", "Crankpin"]
              : this.active.id === "motor"
                ? [
                    "Stator laminations",
                    "Output shaft",
                    "Cooling fan",
                    "Terminal box",
                  ]
                : ["Sun gear", "Annulus", "Planet C · 24", "Three-arm"];
        const shown = this.detailed.entries
          .filter((e) => e.surfaces.some((o) => o.visible))
          .map((e) => e.info);
        if (this.currentDetail) visible.unshift(this.currentDetail);
        else if (!this.picked) {
          visible.length = 0;
          for (const target of targets) {
            const match = shown.find((p) => p.name.startsWith(target));
            if (match) visible.push(match);
          }
        }
      }
      const count = Math.min(visible.length, this.width < 580 ? 2 : 4);
      for (let j = 0; j < (this.picked ? 1 : count); j++) {
        const part =
          visible.find((p) => p.key === this.picked) ||
          visible[
            Math.floor((j * (visible.length - 1)) / Math.max(1, count - 1))
          ];
        if (!part || (this.picked !== "" && this.picked !== part.key)) continue;
        const el = document.createElement("button");
        const caption = document.createElement("span");
        caption.textContent = part.name;
        el.append(caption);
        el.dataset.key = part.key;
        el.onclick = () => this.pick(part.key);
        el.tabIndex = -1;
        this.labelsEl.append(el);
        this.markers.push(el);
      }
    }
    this.draw();
  }
  private positionLabels() {
    const boxes: { x: number; y: number; w: number }[] = [];
    for (const [j, el] of this.markers.entries()) {
      const items = this.items.filter(
        (i) =>
          (i.part.key === el.dataset.key || i.group === el.dataset.key) &&
          i.mesh.visible,
      );
      if (!items.length) continue;
      const b = new T.Box3();
      for (const i of items) b.expandByObject(i.mesh);
      const p = middle(b).project(this.cam),
        x = ((1 + p.x) * this.width) / 2,
        y = ((1 - p.y) * this.height) / 2;
      const w = el.offsetWidth;
      let left = Math.max(
        10,
        Math.min(this.width - w - 12, x + (x < this.width / 2 ? -w - 55 : 55)),
      );
      let top = j % 2 ? this.height * 0.82 : this.height * 0.095;
      if (this.detailed && this.width >= 580) {
        if (!this.picked)
          left = j < 2 ? this.width * 0.055 : this.width * 0.945 - w;
        top =
          j % 2
            ? Math.min(this.height * 0.86, this.height - 34)
            : this.height * 0.08;
      }
      const hits = () =>
        boxes.some(
          (a) =>
            Math.abs(top - a.y) < 35 &&
            left < a.x + a.w + 10 &&
            left + w + 10 > a.x,
        );
      if (hits()) top = top + (j % 2 ? -41 : 41);
      const hide =
        hits() ||
        x < 0 ||
        x > this.width ||
        y < 0 ||
        y > this.height ||
        (this.width < 460 && !this.picked && j > 1);
      el.style.visibility = hide ? "hidden" : "visible";
      if (hide) continue;
      boxes.push({ x: left, y: top, w });
      const dx = x - left - w / 2,
        dy = y - top - 13;
      el.style.transform = "translate(" + left + "px," + top + "px)";
      el.style.setProperty("--len", Math.hypot(dx, dy) + "px");
      el.style.setProperty("--ang", Math.atan2(dy, dx) + "rad");
    }
  }
  private draw() {
    this.dirty = true;
    if (!this.frame && this.onScreen && !document.hidden)
      this.frame = requestAnimationFrame(this.paint);
  }
  private paint = (now: number) => {
    this.frame = 0;
    if (!this.onScreen || !this.render || !this.root || !this.dirty) return;
    this.dirty = false;
    if (this.playing) {
      const delta = this.last ? now - this.last : 0;
      if (delta > 46 && ++this.perf > 12 && !this.low) {
        this.low = true;
        this.resize();
      }
      this.last = now;
      const dt = Math.min(0.06, delta / 1000) * (this.slow ? 0.25 : 1);
      this.angle += dt * 2.8;
      this.onAngle?.(this.angle);
      if (this.mixer) this.mixer.update(dt);
      this.detailed?.pose(this.distance, this.angle, this.slip);
      this.draw();
    }
    for (const i of this.items)
      if (i.part.spin) {
        const axis = new V(...i.part.spin).transformDirection(
          i.mesh.parent!.matrixWorld.clone().invert(),
        );
        const rot = new T.Quaternion().setFromAxisAngle(axis, this.angle);
        const c = i.mesh.parent!.worldToLocal(i.center.clone());
        i.mesh.position
          .copy(i.position)
          .sub(c)
          .applyQuaternion(rot)
          .add(c)
          .addScaledVector(i.offset, this.distance * 0.88);
        i.mesh.quaternion.copy(rot).multiply(i.q);
      }
    this.render.render(this.scene, this.cam);
    this.positionLabels();
  };
}
