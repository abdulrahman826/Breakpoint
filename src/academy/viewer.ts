import { Viewer } from "../viewer";
import type { Machine } from "../types";
import { topicsByMachine } from "./topics";
import { el } from "../ui";
import { runtime } from "./runtime";

export async function createScene(m: Machine): Promise<typeof runtime.scene> {
  const scene = {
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
  el("stage").classList.add("study-stage");
  const viewer = new Viewer((key) => {
    const i = parts.findIndex((p) => p.key === key);
    if (i >= 0) scene.pick(i + 1);
  });
  viewer.showLabels(false);
  await viewer.load(m);
  runtime.preview = (a) => {
    if (viewer.available) viewer.sample(a);
  };
  if (m.id === "motor")
    (el("fallbackImage") as HTMLImageElement).src = "views/study-motor.png";
  const parts = viewer.details.length
    ? viewer.details
    : m.parts.map((p) => ({ ...p, group: p.key, category: m.domain }));
  const path = topicsByMachine[m.id].path;
  const keyParts = path.map(([index, name]) => {
    if (index === null) return 0;
    const group = m.parts.find((p) => p.name === name);
    if (!group) throw Error(m.id + " missing " + name);
    return parts.findIndex((p) => p.group === group.key) + 1;
  });
  let distance = 0,
    opened = true;
  const update = (fit = false) => {
    if (!viewer.available) return;
    const p = parts[scene.id - 1];
    const i = keyParts.indexOf(scene.id);
    const group = i >= 0 && scene.guide && !scene.solo ? p?.group : p?.key;
    if (opened !== (scene.view !== 0)) {
      opened = !opened;
      viewer.casing(opened);
    }
    if (distance !== scene.amount) {
      distance = scene.amount;
      viewer.explode(distance);
    }
    viewer.select(group || "", scene.solo);
    viewer.setSlow(scene.slow);
    if (fit) home();
    const tag = el("tag");
    tag.hidden = !scene.label;
    tag.textContent = scene.label;
  };
  const home = () => {
    viewer.home();
    if (m.id === "robot" && !scene.solo) viewer.zoom(0.85);
    else if (m.detailCount && !scene.solo) viewer.zoom(0.84);
  };
  const pause = () => {
    scene.playing = false;
    viewer.pause();
  };
  const play = () => {
    scene.playing = true;
    viewer.setSlow(scene.slow);
    viewer.play(true);
  };
  el("model").addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight")
      viewer.rotate(e.key === "ArrowLeft" ? -0.15 : 0.15);
    if (["+", "=", "-"].includes(e.key))
      viewer.zoom(e.key === "-" ? 1 / 1.2 : 1.2);
  });
  document.addEventListener("graphicsback", () => location.reload());
  return {
    scene,
    parts,
    keyParts,
    live: viewer.available,
    views: ["Exterior", "Assembly", "Assembly", "Study", "Exploded"],
    home,
    zoom: (v) => viewer.zoom(v),
    update,
    play,
    pause,
  };
}
