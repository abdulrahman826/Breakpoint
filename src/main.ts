import { freshLesson, lesson, lessons, readout, steps, summary } from "./learn";
import { Viewer } from "./viewer";
import type { Machine, Part } from "./types";
import { btn, ib, icon, modal, esc, dialog, el, pad, toast, date } from "./ui";
import {
  lock,
  start,
  test,
  repair,
  score,
  expand,
  type Scenario,
} from "./engine";
import {
  type Attempt,
  user,
  save,
  ephemeral,
  profiles,
  addUser,
  switchUser,
  removeUser,
  schedule,
  finish,
  day,
  observed,
} from "./history";
const all = window.catalog;
const demo = all.some((x) => x.id === "engine");
const order = demo
  ? ["gearbox", "ac", "motor", "engine"]
  : [
      "jet",
      "pump",
      "bike",
      "gearbox",
      "robot",
      "wind",
      "motor",
      "diesel",
      "lathe",
      "ac",
      "cnc",
      "transformer",
      "ev",
      "hydraulics",
      "solar",
      "compressor",
    ];
const machines = all
  .slice()
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
const machine = (id: string) => all.find((x) => x.id === id)!;
let a = user().current;
let m = a
    ? machine(a.machine)
    : location.hash === "#ac"
      ? machine("ac")
      : location.hash === "#gearbox"
        ? machine("gearbox")
        : (demo && machine(location.hash.slice(1))) || machines[0],
  selected = "",
  solo = false,
  open = true,
  showNames = true,
  playing = false,
  slow = false,
  amount = 0,
  focused = false;
let page = "bench",
  phase = a?.run.step ? "repair" : "tests",
  testTab = "tests",
  panelTab = "guide",
  index = 0,
  practice = true,
  filter = "",
  domain = "",
  search = "",
  selection = "",
  tip = "",
  loading = true;
const viewer = new Viewer(pick);
const detailed = () => demo || m.id === "gearbox" || m.id === "ac";
const motion = () =>
  detailed()
    ? m.id === "ac"
      ? "fan and compressor motion"
      : m.id === "gearbox"
        ? "gear train"
        : m.animation
    : m.animation;
let transition = 0;
function stopTransition() {
  cancelAnimationFrame(transition);
  transition = 0;
}
function animateAssembly() {
  if (transition) {
    stopTransition();
    tools();
    return;
  }
  const from = amount,
    to = from >= 100 ? 0 : 100,
    start = performance.now();
  if (playing) {
    viewer.pause();
    playing = false;
  }
  const tick = (now: number) => {
    const t = Math.min(
      1,
      Math.max(0, (now - start) / (Math.abs(to - from) * 32)),
    );
    spread(
      Math.round(from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * t))),
    );
    if (t < 1) transition = requestAnimationFrame(tick);
    else {
      transition = 0;
      tools();
    }
  };
  transition = requestAnimationFrame(tick);
  tools();
}
const panel = el("panel");
const scenario = () => m.cases.find((c) => c.id === a!.scenario)!;
const parts = () => m.parts.filter((x) => !x.hidden);
const part = (key: string) => m.parts.find((p) => p.key === key);
const partName = (k: string) => esc(part(k)?.name ?? k);
const action = (id: string, txt: string, disabled = false) =>
  btn(id, txt + icon("ArrowRight"), "primary", "", disabled ? "disabled" : "");
const image = (x: Machine) => `<img alt="" src="views/${x.id}.png">`;
const active = (b: boolean) => (b ? "active" : "");
const tag = (text: string) => `<span class="mono">${esc(text)}</span>`;
function persist() {
  if (!save()) {
    header();
    toast(
      "Session only. Storage was blocked or changed in another tab. Export before closing.",
    );
  }
}
function header() {
  el("header").innerHTML =
    `<div class="wordmark"><svg width="34" height="34" viewBox="0 0 36 36" fill="#fa571c" aria-hidden="true"><path d="M2 16 10 3h23l-7 11H16l3-5h-5l-4 7zM34 20 26 33H3l7-11h10l-3 5h5l4-7z"/><path d="M12 16h12l-2 4H10z"/></svg>BREAKPOINT</div>
 <nav>${btn("bench", icon("Box") + "Workbench", active(page === "bench"))}${btn("library", icon("Grid2X2") + "Library", active(page === "library"))}${btn("progress", icon("ChartNoAxesCombined") + "Progress", active(page === "progress"))}</nav>
 <div class="user">${btn("help", '<i class="dot"></i>' + (ephemeral ? "Session only" : "Offline") + icon("CircleHelp", 16), "offline", "Lab help and credits")}${btn("profile", '<span class="avatar">' + esc(user().name[0].toUpperCase()) + '</span><span class="uname">' + esc(user().name) + "</span>" + icon("ChevronDown", 15), "profile", "Learner profiles")}</div>`;
}
function heading() {
  el("heading").innerHTML =
    `<div class="caption"><i></i>${esc(m.domain)} <span>/</span> ${a ? (a.practice ? "Practice" : "Assessment") : "3D study"}</div>
 <h1>${esc(m.name)}${!a ? ib("library", "ChevronsUpDown", "Switch machine") : ""}</h1>`;
}
function rail() {
  el("rail").innerHTML =
    `<div class="row"><h3>Machines</h3>${tag(pad(machines.length))}<span class="fill"></span>${btn("library", "View library " + icon("ArrowUpRight", 15), "text")}${ib("prev", "ChevronLeft", "Previous machines")}${ib("next", "ChevronRight", "Next machines")}</div><div id="strip">${machines.map((x) => btn("machine:" + x.id, image(x) + "<span>" + esc(x.name) + "</span>", "thumb " + active(x === m), x.name, 'aria-pressed="' + (m === x) + '"')).join("")}</div>`;
  el("strip").scrollLeft =
    el("strip").querySelector<HTMLElement>(".active")!.offsetLeft;
}
function tools() {
  const on = !loading && viewer.available;
  const v = el("tools");
  v.innerHTML = on
    ? `<div class="toolstack">${ib("zoomIn", "Plus", "Zoom in")}${ib("zoomOut", "Minus", "Zoom out")}${ib("home", "RotateCcw", "Reset camera")}</div><div class="toolstack">${ib("labels", "Tags", "Part labels", showNames)}${m.omit.length || detailed() ? ib("cut", "ScanLine", "Cutaway", open) : ""}${ib("focus", focused ? "Minimize" : "Maximize", focused ? "Exit full view" : "Full view", focused)}</div>`
    : "";
  el("transport").innerHTML = on
    ? `<div class="dock">${motion() ? ib("play", playing ? "Pause" : "Play", (playing ? "Pause " : "Play ") + motion(), playing) + btn("speed", slow ? "0.25×" : "1×", "rate", "Change animation speed") + "<i></i>" : ""}${parts().length > 1 ? btn("explode", icon("Layers") + (transition ? "Pause" : detailed() && amount >= 100 ? "Assemble" : "Explode"), "explode " + active(amount > 0), "Toggle exploded view") + '<input id="spread" type="range" min="0" max="100" value="' + amount + '" aria-label="Explode amount" style="--pc:' + amount + '%">' + tag(amount + "%") : ""}</div>`
    : loading
      ? ""
      : btn("retry", "Retry 3D", "secondary");
}
let lessonState = freshLesson(),
  savedLabels = true;
viewer.onAngle = (angle) => {
  if (
    panelTab !== "learn" ||
    lessonState.step !== 2 ||
    !["engine", "gearbox"].includes(m.id)
  )
    return;
  const slider = document.querySelector<HTMLInputElement>("#experiment");
  if (!slider) return;
  const v = Math.floor((angle * 180) / Math.PI) % lessons[m.id].max;
  if (v !== lessonState.value) {
    lessonState.value = v;
    slider.value = String(v);
    el("reading").textContent = readout(m.id, v);
  }
};
function leaveLesson() {
  if (panelTab !== "learn") return;
  panelTab = "guide";
  showNames = savedLabels;
  viewer.showLabels(showNames);
  viewer.sample(0);
  resetView();
  tools();
}
function highlight(i: number) {
  const name = lessons[m.id].route[i];
  viewer.select(viewer.details.find((p) => p.name.startsWith(name))?.key ?? "");
}
function experiment(v: number) {
  lessonState.value = v;
  stopTransition();
  viewer.pause();
  playing = false;
  if (amount) spread(0);
  const variable = m.id === "motor" || m.id === "ac";
  viewer.sample(
    variable ? 0 : (v * Math.PI) / 180,
    variable ? v / 100 : undefined,
  );
  tools();
}
function stageLesson(step: number) {
  lessonState = { ...freshLesson(), step };
  const d = lessons[m.id];
  resetView();
  viewer.sample(0);
  viewer.showLabels((showNames = step !== 3 && savedLabels));
  if (step === 0) highlight(0);
  if (step === 2) experiment(d.initial);
  if (step === 4 && viewer.available) spread(100);
  if (step === 6) lessonState.note = user().lessons?.[m.id]?.Explanation ?? "";
  tools();
  paintPanel();
}
function studyAction(cmd: string, arg: string) {
  const l = lessonState,
    d = lessons[m.id],
    i = Number(arg);
  if (cmd === "lesson") {
    stageLesson(l.step + (arg === "back" ? -1 : 1));
    return;
  }
  if (cmd === "trace") {
    l.focus = i;
    highlight(i);
    paintPanel(true);
    return;
  }
  if (l.done && cmd !== "reflect") return;
  const c = m.cases[0];
  const ok =
    cmd === "guess"
      ? i === d.answer
      : cmd === "recall"
        ? i === 0
        : cmd === "link"
          ? i === l.count
          : cmd === "evidence"
            ? c.tests[i].id === c.expert_path[1]
            : l.note.trim().length > 0;
  if (!ok) {
    l.missed = true;
    l.feedback = (
      {
        guess: "Try tracing the energy path once more.",
        recall: "Try again. " + d.cue,
        link: "Try again. " + d.order,
        evidence:
          "That check looks at a different cause. Try another observation.",
        reflect: "Write your explanation first.",
      } as Record<string, string>
    )[cmd];
  } else {
    if (cmd === "link") {
      l.count++;
      stopTransition();
      if (viewer.available) spread(100 - 25 * l.count);
      tools();
    }
    l.done = cmd !== "link" || l.count === 4;
    if (cmd === "recall") highlight(0);
    l.feedback =
      cmd === "guess"
        ? d.why
        : cmd === "reflect"
          ? "Saved for your own review."
          : l.done
            ? "Correct."
            : "Good. Choose the next link.";
    if (l.done) {
      const records = (user().lessons ??= {});
      const log = (records[m.id] ??= {});
      if (cmd === "reflect") log.Explanation = l.note.trim();
      else log[steps[l.step]] ??= l.missed ? "With a retry" : "First try";
      persist();
    }
  }
  paintPanel(true);
  panel.querySelector('[role="status"]')?.scrollIntoView({ block: "nearest" });
}
function pick(key: string) {
  if (!a && panelTab === "learn") {
    if (lessonState.step === 3) {
      const name = viewer.details.find((p) => p.key === key)?.name ?? "";
      const prefix = m.id === "motor" ? "Phase " : lessons[m.id].route[0];
      studyAction("recall", name.startsWith(prefix) ? "0" : "1");
    } else viewer.select(key);
    return;
  }
  const detail = viewer.details.find((d) => d.key === key);
  if (!detail && (!part(key) || part(key)?.hidden)) return;
  selected = detail ? detail.group : key;
  solo = false;
  viewer.select(key);
  if (!a) {
    if (!detail) {
      search = "";
      panelTab = "guide";
    }
  }
  if (a && phase === "repair") testTab = "repair";
  paintPanel();
  focusPanel(a ? "#selected" : ".detail h3");
}
function resetView() {
  stopTransition();
  playing = slow = solo = false;
  amount = 0;
  open = true;
  selected = "";
  tip = "";
  viewer.pause();
  viewer.setSlow(false);
  viewer.explode(0);
  viewer.casing(true);
  viewer.mark([], [], []);
  viewer.select("");
  viewer.home();
}
async function load(x: Machine) {
  leaveLesson();
  stopTransition();
  m = x;
  loading = true;
  panelTab = "guide";
  search = "";
  selected = "";
  solo = playing = slow = false;
  open = true;
  amount = 0;
  tip = "";
  heading();
  rail();
  tools();
  paintPanel();
  await viewer.load(x);
  if (m !== x) return;
  loading = false;
  viewer.showLabels(showNames);
  tools();
  syncRun();
  if (selected) viewer.select(selected, solo);
  if ((!a && selected) || detailed()) paintPanel(true);
}
function syncRun() {
  if (!a) return;
  const s = scenario(),
    removed = new Set<string>(),
    done = new Set<string>();
  for (const step of s.fix.steps.slice(0, a.run.step)) {
    if (!step.node) continue;
    for (const k of expand(step.node)) {
      if (step.action === "remove") removed.add(k);
      else {
        removed.delete(k);
        if (["replace", "service"].includes(step.action)) done.add(k);
      }
    }
  }
  viewer.mark(
    [...removed],
    [...done],
    a.practice && !a.run.verified && !done.size && s.inject.visual !== "service"
      ? expand(s.inject.node)
      : [],
  );
}
function go(dest: string) {
  page = dest;
  focused = false;
  document.body.classList.remove("focus");
  el("bench").hidden = page !== "bench";
  el("page").hidden = page === "bench";
  viewer.visible(page === "bench");
  header();
  tools();
  if (page === "library") library();
  if (page === "progress") progress();
  if (page === "bench") {
    paintPanel();
    rail();
  }
  window.scrollTo(0, 0);
}
function confirmLeave(done: () => void) {
  if (!a || a.finished) {
    a = undefined;
    done();
    return;
  }
  modal(
    "End this attempt?",
    `<p>Your current tests and notes will be discarded. Completed records are kept.</p><div class="row">${btn("close", "Keep working", "secondary")}${btn("discard", "Discard attempt", "danger")}</div>`,
  );
  dialog().querySelector<HTMLElement>('[data-do="discard"]')!.onclick = () => {
    dialog().close();
    delete user().current;
    persist();
    a = undefined;
    done();
  };
}
function change(id: string) {
  confirmLeave(() => {
    document.body.classList.remove("inrun");
    void load(machine(id));
    go("bench");
  });
}
function gallery() {
  return (
    machines
      .filter(
        (x) =>
          (!domain || x.domain === domain) &&
          (x.name + " " + x.domain)
            .toLowerCase()
            .includes(filter.toLowerCase()),
      )
      .map((x) =>
        btn(
          "machine:" + x.id,
          image(x) +
            `<div>${tag(x.domain)}<h3>${esc(x.name)}</h3><small>${x.detailCount ?? (x.id === "ac" ? 111 : x.id === "gearbox" ? 186 : x.parts.filter((p) => !p.hidden).length)} selectable · ${x.cases.length} cases</small></div>`,
          "card",
        ),
      )
      .join("") || "<p>No machines found. Try a different search.</p>"
  );
}
function library() {
  el("page").innerHTML =
    `<div class="pagehead"><div>${tag("Machine library")}<h1>Explore machines</h1>${demo ? "" : '<a href="study.html">Browse all learning courses →</a>'}</div><div class="row">${searchBox("libraryFilter", "Find a machine", filter)}<select id="domain" aria-label="Discipline"><option value="">All disciplines</option>${[
      ...new Set(all.map((x) => x.domain)),
    ]
      .sort()
      .map(
        (d) =>
          "<option " +
          (domain === d ? "selected" : "") +
          ">" +
          esc(d) +
          "</option>",
      )
      .join(
        "",
      )}</select></div></div><div class="cards" id="cards">${gallery()}</div>`;
}
function searchBox(id: string, label: string, value: string) {
  return `<label class="searchbox">${icon("Search", 17)}<input type="search" id="${id}" value="${esc(value)}" placeholder="${label}" aria-label="${label}"></label>`;
}
function tabs(items: string[], current: string, cmd: string) {
  return (
    '<div class="tabs">' +
    items
      .map((x) =>
        btn(
          cmd + ":" + x.toLowerCase(),
          x,
          active(x.toLowerCase() === current),
          "",
          'aria-pressed="' + (current === x.toLowerCase()) + '"',
        ),
      )
      .join("") +
    "</div>"
  );
}
function listParts() {
  if (panelTab === "parts" && !loading && viewer.details.length) {
    const q = search.trim().toLowerCase();
    return (
      viewer.details
        .filter((d) =>
          (d.category + " " + d.name + " " + d.key.slice(7).padStart(3, "0"))
            .toLowerCase()
            .includes(q),
        )
        .map((d) =>
          btn(
            "part:" + d.key,
            tag(d.key.slice(7).padStart(3, "0")) +
              "<span>" +
              esc(d.name) +
              "</span>" +
              icon("ChevronRight", 15),
            "partrow " + active(viewer.currentDetail === d),
          ),
        )
        .join("") || "<p>No matching parts.</p>"
    );
  }
  return (
    parts()
      .map((p, i) =>
        p.name.toLowerCase().includes(search.toLowerCase())
          ? btn(
              "part:" + p.key,
              tag(pad(i + 1)) +
                "<span>" +
                esc(p.name) +
                "</span>" +
                icon("ChevronRight", 15),
              "partrow " + active(selected === p.key),
            )
          : "",
      )
      .join("") || "<p>No matching parts.</p>"
  );
}
function partDetail(p: Part) {
  return `<div class="detail"><div class="row">${tag("Selected part")}<span class="fill"></span>${ib("clear", "X", "Clear selection")}</div><h3>${esc(p.name)}</h3>${p.info && !a ? "<p>" + esc(p.info) + "</p>" : ""}${viewer.available && parts().length > 1 ? btn("solo", icon("Focus", 16) + (solo ? "Show assembly" : "Isolate part"), "secondary " + active(solo)) : ""}</div>`;
}
function guide() {
  const p = (!loading && viewer.currentDetail) || part(selected);
  const head = `<div class="panelHead"><div class="row"><h2>Machine guide</h2><span class="fill"></span>${ib("about", "Info", "Model information")}</div>
 ${tabs(demo ? ["Guide", "Learn", "Parts"] : ["Guide", "Parts"], panelTab, "tab")}</div>`;
  if (panelTab === "learn")
    return head + lesson(m, lessonState, viewer.available);
  return (
    head +
    `
 <div class="scroll">
 
 ${!demo && panelTab === "guide" ? btn("openCourse", icon("BookOpen") + " Open learning course", "primary learnStart") : ""}
   ${demo && panelTab === "guide" ? btn("tab:learn", icon("BookOpen") + " Guided lesson", "primary learnStart") : ""}
 ${panelTab === "guide" && !loading && viewer.details.length ? btn("tab:parts", icon("Search") + "Browse " + viewer.details.length + " parts", "secondary") : ""}
 ${panelTab !== "guide" ? "" : m.id === "ac" ? btn("gearStudio", icon("Box") + "AC studio · Cooling cycle", "secondary") : m.id === "gearbox" ? btn("gearStudio", icon("Box") + "Gearbox studio · Bearings", "secondary") : ""}
 ${panelTab === "guide" ? (p ? partDetail(p) : `<p class="description">${esc(m.description)}</p>`) + `<div class="row section"><h3>${detailed() ? "Diagnostic groups" : "Components"}</h3>${tag(parts().length + "")}<span class="fill"></span>${ib("tab:parts", "Search", "Search components")}</div>` : `${searchBox("find", "Search components", search)}${p ? partDetail(p) : ""}`}
 <div id="partList">${listParts()}</div></div>
 <div class="panelFoot">${action("setup", icon("Stethoscope", 19) + "Start diagnosis")}<small>${m.cases.length} fault scenarios · Practice or assessment</small></div>`
  );
}
function newCase() {
  const guided = panelTab === "learn";
  index = guided ? 1 : Math.floor(Math.random() * m.cases.length);
  selection = guided ? "1" : "random";
  practice = true;
  setup();
}
function setup() {
  modal(
    "Start diagnosis",
    `<div class="machineLine">${image(m)}<div>${tag(m.domain)}<h3>${esc(m.name)}</h3></div></div>
 <h4>Session mode</h4>${tabs(["Practice", "Assessment"], practice ? "practice" : "assessment", "mode")}
 <p>${practice ? "Ask for hints or reveal individual repair steps as needed." : "Work without hints. Repair specifications stay available."}</p>
 <h4>Choose a case</h4><select id="caseChoice" aria-label="Case"><option value="random">Surprise me</option>${m.cases.map((_, i) => '<option value="' + i + '" ' + (selection === String(i) ? "selected" : "") + ">Case " + pad(i + 1) + "</option>").join("")}</select>
 <details><summary>Instructor · choose a fault by name</summary>${m.cases.map((s, i) => btn("teacher:" + i, pad(i + 1) + " · " + esc(s.title), "choice " + active(selection === String(i)))).join("")}</details>
 <p class="muted">Simulated workshop only. Follow approved procedures and instructor supervision on real equipment.</p>${action("begin", "Begin session")}`,
  );
}
function begin(x: Machine, i: number, isPractice: boolean) {
  leaveLesson();
  const s = x.cases[i];
  a = {
    machine: x.id,
    scenario: s.id,
    run: start(s),
    practice: isPractice,
    hints: 0,
    notes: "",
    answer: "",
    confidence: "",
    diagnosis: "",
    mistakes: [],
    time: Date.now(),
    finished: false,
  };
  user().current = a;
  persist();
  phase = "tests";
  testTab = "tests";
  tip = "";
  selected = "";
  document.body.classList.add("inrun");
  if (m !== x) void load(x);
  else {
    resetView();
    syncRun();
    heading();
  }
  go("bench");
}
function tests(s: Scenario, r: Attempt) {
  const run = r.run;
  const tests = s.tests.slice();
  if (s.fix.steps[0].action === "service")
    tests.sort((x, y) => hash(s.id + x.id) - hash(s.id + y.id));
  return tests
    .map((t) => {
      const taken = run.log.some((e) => e.id === t.id),
        reason = lock(s, run, t);
      return `<div class="test ${taken ? "taken" : ""}">${btn("test:" + t.id, `<span>${esc(t.label)}</span><b>${taken ? icon("CheckCircle") : reason ? icon("Lock", 15) : ""}${t.minutes} min</b>`, "", "", reason ? "disabled" : "")}
 <small>${esc(t.tool?.replaceAll("_", " "))}${!taken && reason ? " · " + esc(reason) : ""}</small>
 ${taken ? "<p>" + esc(t.faulty) + "</p>" : ""}</div>`;
    })
    .join("");
}
function hash(t: string) {
  let h = 0;
  for (const c of t) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return Math.sin(h * 27.19);
}
function notebook(s: Scenario, r: Attempt) {
  return `<label>Diagnostic notes<textarea id="notes" maxlength="1800" placeholder="What can you rule out?">${esc(r.notes)}</textarea></label>${testHistory(s, r)}`;
}
function testHistory(s: Scenario, r: Attempt) {
  return `<h4>Test history</h4>${
    r.run.log
      .map((e) => {
        const t = s.tests.find((t) => t.id === e.id)!;
        return (
          '<div class="entry">' +
          tag(e.at + " min") +
          "<h4>" +
          esc(t.label) +
          "</h4><p>" +
          esc(t.faulty) +
          "</p></div>"
        );
      })
      .join("") || "<p>No tests recorded yet.</p>"
  }`;
}
function options(values: string[], current: string) {
  return values
    .map(
      (p) =>
        "<option " +
        (current === p ? "selected" : "") +
        ' value="' +
        esc(p) +
        '">' +
        esc(p) +
        "</option>",
    )
    .join("");
}
const stepsText = (s: Scenario, i: number) => {
  const f = s.fix.steps[i];
  return (
    esc(f.action.charAt(0).toUpperCase() + f.action.slice(1)) +
    " " +
    (f.node
      ? partName(expand(f.node)[0]) +
        (expand(f.node).length > 1 ? " (set)" : "")
      : "") +
    (f.value_nm ? " to " + f.value_nm + " Nm" : "") +
    (f.action === "prime"
      ? "the casing"
      : f.action === "verify"
        ? "with " + esc(s.tests.find((t) => t.id === f.test)!.label)
        : "")
  );
};
function repairBody(s: Scenario, r: Attempt) {
  const step = r.run.step,
    f = s.fix.steps[step],
    short = s.fix.steps[0].action === "service";
  const torque = s.fix.steps.filter((t) => t.action === "torque");
  const order = m.cases.map((x) => x.title).sort((x, y) => hash(x) - hash(y));
  return `<h3>Repair · step ${step + 1} of ${s.fix.steps.length}</h3>
 ${r.practice && f.action !== "verify" ? btn("guideStep", icon("Lightbulb", 16) + "Show next step", "text") : ""}
 ${tip ? '<div class="feedback" role="status">' + esc(tip) + "</div>" : ""}
 ${
   f.action === "verify"
     ? `<p>Confirm the repair by repeating the check. Verification adds no diagnostic time.</p>${action("verify", "Verify repair")}`
     : `
 ${short ? `<label>Likely cause<select id="diagnosis"><option value="">Select a diagnosis</option>${options(order, r.diagnosis)}</select></label>` : ""}
 ${!loading && viewer.details.length ? '<label>Inspect a part<select id="inspect"><option value="">Choose a part or click the model</option>' + viewer.details.map((d) => '<option value="' + d.key + '" ' + (d === viewer.currentDetail ? "selected" : "") + ">" + d.key.slice(7).padStart(3, "0") + " · " + esc(d.name) + "</option>").join("") + "</select></label>" : ""}
 <label>${detailed() ? "Service group" : "Component"}<select id="selected"><option value="">Select here or on the model</option>${parts()
   .map(
     (p) =>
       '<option value="' +
       p.key +
       '" ' +
       (selected === p.key ? "selected" : "") +
       ">" +
       esc(p.name) +
       "</option>",
   )
   .join("")}</select></label>
 ${selected && viewer.available && parts().length > 1 && !viewer.isRemoved(selected) ? btn("solo", icon("Focus") + (solo ? "Show assembly" : "Isolate part"), "secondary") : ""}
 ${
   short
     ? "<p>Apply a simulated service to the affected assembly, then check the result.</p>" +
       action("apply:service", "Service assembly")
     : `
 <p>A bolt or plate selection applies to its matching set. Prime needs no selection.</p>
 <div class="verbs">${[...new Set(s.fix.steps.map((x) => x.action))]
   .filter((x) => x !== "verify")
   .map((x) => btn("apply:" + x, x, "secondary"))
   .join("")}</div>
 ${torque.map((t) => '<label>Torque setting (Nm)<input id="torque" type="number" min="1" max="999" placeholder="Enter before choosing Torque"></label><small>Specification · ' + partName(expand(t.node!)[0]) + " set · " + t.value_nm + " Nm</small>").join("")}`
 }
 `
 }
 ${
   r.run.actions.length
     ? "<h4>Action log</h4>" +
       r.run.actions
         .slice(-8)
         .reverse()
         .map(
           (e) =>
             '<div class="entry">' +
             (e.ok ? "✓ " : "× ") +
             esc(e.action) +
             " " +
             partName(e.node) +
             "<small>" +
             esc(e.message) +
             "</small></div>",
         )
         .join("")
     : ""
 }`;
}

function evidence(s: Scenario, r: Attempt) {
  const words = (text: string) =>
    " " +
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim() +
    " ";
  const hits = s.why_keywords.filter((k) => words(r.answer).includes(words(k)));
  const tested = r.run.log.map((e) => s.tests.find((t) => t.id === e.id)!);
  const counts = [
    tested.filter((t) => t.informative).length,
    tested.filter((t) => t.distractor).length,
  ];
  const reviews = schedule(all).filter((x) => observed.has(x.skill.id));
  const review =
    reviews.find((x) => x.skill.id === "trace.power.to.output") ||
    reviews.find((x) => !x.repeat);
  const result = score(s, r.run);
  return `<div class="score">${result.total.toFixed(1)}<small> / 100 · diagnostic efficiency</small></div>
 <h3>${esc(s.title)}</h3><p>${esc(s.cause)}</p>
 <div class="hint">Verified · ${esc(r.run.feedback)}</div>
  ${review ? "<h4>" + esc(review.repeat ? "Repeat on this machine" : "Try this skill on another machine") + "</h4>" + btn("study:" + review.next.c.id, esc(review.skill.name) + " · " + esc(review.next.m.name) + icon("ArrowRight"), "choice") : ""}
 ${reviews
   .filter((x) => x.repeat)
   .map(
     (x) =>
       "<small>Same-machine review only · " + esc(x.skill.name) + "</small>",
   )
   .join("")}<h4>How you worked</h4>
 ${["Informative tests", "Time efficiency", "Avoiding distractions", "Test order", "Repair verification"].map((k, i) => '<div class="metric">' + k + "<b>" + Number(result.components[i].toFixed(1)) + " / " + [40, 25, 15, 10, 10][i] + "</b></div>").join("")}
 <details><summary>Check the arithmetic</summary>
 <p>Informative tests · 40 × ${counts[0]} ÷ ${tested.length}<br>Time · 25 × ${s.expert_minutes} ÷ max(${s.expert_minutes}, ${r.run.minutes})<br>Distractions · max(0, 15 − 5 × ${counts[1]})<br>Order · ${result.premature ? "0 because a test of 30+ minutes preceded an informative check of 6 minutes or less" : "10 for avoiding premature long tests"}<br>Verification · ${r.run.disorder ? "5 after an out-of-order action" : "10 after successful verification"}.</p><small>Totals use unrounded values.</small></details>
 <p>${r.run.minutes} min used · ${s.expert_minutes} min reference<br>Confidence · ${esc(r.confidence)} · ${r.hints} hints<br>${r.run.wrong.length + r.mistakes.length} unsuccessful actions</p>
 <small>Efficiency scores test choices, time, order and verification. Wrong guesses and hints are tracked separately. A high score alone does not demonstrate mastery.</small>
 <h4>Compare test paths</h4><small>Your order · choose a test to revisit it</small>
 ${r.run.log
   .map((e, i) => {
     const t = s.tests.find((t) => t.id === e.id)!;
     return btn(
       "replay:" + i,
       tag(e.at + "m") + esc(t.label) + icon("ChevronRight", 15),
       "choice",
     );
   })
   .join("")}
 <p>Reference · ${s.expert_path.map((id) => esc(s.tests.find((t) => t.id === id)!.label)).join(" → ")}</p>
 <details><summary>Repair sequence</summary>${r.run.actions.map((e) => "<p>" + (e.ok ? "✓ " : "× ") + esc(e.action) + " " + partName(e.node) + " " + esc(e.value) + " · " + esc(e.message) + "</p>").join("")}${r.mistakes.map((k) => "<p>Ruled out · " + esc(k) + "</p>").join("")}</details>
 <h4>Your explanation</h4><p>${esc(r.answer) || "Skipped"}</p><small>Terms mentioned · ${hits.map(esc).join(", ") || "None"}. Unmentioned terms · ${
   s.why_keywords
     .filter((k) => !hits.includes(k))
     .map(esc)
     .join(", ") || "None"
 }. Word matching is ungraded.</small>
 ${r.notes ? "<h4>Notes</h4><p>" + esc(r.notes) + "</p>" : ""}`;
}
function focusPanel(selector: string) {
  const dest = panel.querySelector<HTMLElement>(selector);
  if (!dest) return;
  if (dest.tabIndex < 0) dest.tabIndex = -1;
  dest.focus({ preventScroll: true });
  dest.scrollIntoView({ block: "nearest" });
}
function paintPanel(keep = false) {
  const top = keep ? panel.querySelector(".scroll")?.scrollTop || 0 : 0;
  if (!a) {
    panel.innerHTML = guide();
  } else {
    const s = scenario(),
      r = a.run,
      ready = r.log.length >= 2;
    let title = "",
      body = "",
      foot = "";
    if (a.finished) {
      title = "Session review";
      body = evidence(s, a);
      foot =
        action("progress", "Review progress") +
        btn("end", "Back to guide", "text");
    } else if (phase === "reflect") {
      title = "Repair verified";
      body = `<div class="hint">${esc(r.feedback)}</div><h3>Explain your reasoning</h3><label>${esc(s.why_prompt)}<textarea id="answer" maxlength="1200" placeholder="Connect the evidence to the cause…">${esc(a.answer)}</textarea></label><p>Compare your explanation with the reference after finishing. This reflection is optional.</p>`;
      foot = action("finish", "Finish & review");
    } else {
      title =
        (a.practice ? "Practice" : "Assessment") +
        " · " +
        pad(m.cases.indexOf(s) + 1);
      body = `<div class="row">${tag("Simulated time")}<span class="fill"></span><b>${r.minutes} / ${s.budget_minutes} min</b></div><progress max="${s.budget_minutes}" value="${r.minutes}" aria-label="Time used"></progress>
 <details class="complaint" ${r.log.length ? "" : "open"}><summary>Reported problem</summary><p>${esc(s.complaint)}</p></details>
 ${
   s.symptoms
     ? "<details><summary>Observations</summary>" +
       s.symptoms
         .filter((x) => x.text)
         .map((x) => "<p>" + esc(x.text) + "</p>")
         .join("") +
       "</details>"
     : ""
 }
 ${tabs([phase === "tests" ? "Tests" : "Repair", "Notes"], testTab, "logtab")}
 ${
   testTab === "notes"
     ? notebook(s, a)
     : phase === "repair"
       ? repairBody(s, a)
       : `
 ${tip ? '<div class="hint" role="status">' + esc(tip) + "</div>" : ""}
 ${a.practice ? btn("hint", icon("Lightbulb", 16) + "Get a hint", "text") : ""}
 ${tests(s, a)}
 ${a.practice && (m.id === "ac" || m.id === "gearbox") ? btn("gearStudio", icon("Box") + " Inspect in studio", "secondary") : ""}`
 }`;
      foot =
        phase === "tests"
          ? action(
              "repair",
              ready
                ? "Plan repair"
                : r.log.length
                  ? "Run one more test"
                  : "Run two tests to continue",
              !ready,
            )
          : testTab === "notes"
            ? action("logtab:repair", "Continue repair")
            : !r.step
              ? btn("back", "Return to tests", "text")
              : "";
    }
    panel.innerHTML = `<div class="panelHead"><div class="row"><h2>${title}</h2><span class="fill"></span>${ib("end", "X", "End session")}</div></div><div class="scroll">${!loading && viewer.currentDetail ? '<div class="detail">' + tag("Selected part") + "<h3>" + esc(viewer.currentDetail.name) + "</h3><small>" + (selected ? "Service group · " + partName(selected) : "Connecting line · no service group") + "</small>" + ib("clear", "X", "Clear selection") + "</div>" : ""}${body}</div>${foot ? '<div class="panelFoot">' + foot + "</div>" : ""}`;
  }
  panel.querySelector(".scroll")!.scrollTop = top;
}
function progress() {
  const list = user().records,
    queue = schedule(all);
  el("page").innerHTML =
    `<div class="pagehead"><div>${tag(user().name)}<h1>Learning progress</h1></div>${btn("export", icon("Download") + "Export JSON", "secondary")}</div>
 ${demo && user().lessons ? `<details><summary>Guided lessons · First attempts and reflections</summary>${machines.map(summary).join("")}</details>` : ""}
 <div class="columns"><section><h2>Skill review</h2><p>Revisit a skill on a different machine when available. The review interval starts at seven days, grows with successful checks without hints and shortens after difficulty. Dates are practice reminders.</p>
 ${queue.map(({ skill, v, next, due, repeat, date: d }) => `<div class="block">${tag(due ? "Due now" : "Review " + date(d * 86400000 + 43200000))}<h3>${esc(skill.name)}</h3><p>${esc(skill.means)}</p><small>${v.success} successes without requested hints in ${v.count} observations</small>${btn("study:" + next.c.id, (repeat ? "Same machine · " : "Transfer · ") + esc(next.m.name) + icon("ArrowRight"), "choice")}</div>`).join("") || '<div class="block">Finish a diagnosis to unlock review suggestions.</div>'}</section>
 <section><h2>Sessions · ${list.length}</h2><p>Up to 150 completed sessions are stored for this learner in this browser. Export to keep a separate copy.</p>
 ${user().current ? btn("bench", "Resume diagnosis " + icon("ArrowRight"), "secondary") : ""}
 ${
   list
     .map((r, i) => {
       const x = machine(r.machine),
         c = x.cases.find((t) => t.id === r.scenario)!;
       return btn(
         "record:" + i,
         `<div>${tag(date(r.time) + " · " + (r.practice ? "Practice" : "Assessment"))}<h3>${esc(x.name)}</h3>${esc(c.title)}<small>${esc(r.confidence)} confidence · ${r.hints} hints · ${r.mistakes.length + r.run.wrong.length} errors</small></div><b>${score(c, r.run).total}/100</b>`,
         "record block",
       );
     })
     .join("") || (!user().current ? action("library", "Choose a machine") : "")
 }</section></div>`;
}
function profile() {
  modal(
    "Local learners",
    `<p>Profiles separate work on a shared device. Anyone using this browser can open them. Use a nickname.</p>
 ${profiles()
   .map((p, i) =>
     btn(
       "user:" + i,
       esc(p.name) + (p === user() ? icon("Check") : ""),
       "choice " + active(p === user()),
     ),
   )
   .join("")}
 <label>New learner<input id="nickname" maxlength="30" autocomplete="off"></label><div id="error" role="alert"></div>${action("add", "Create profile")}
 ${btn("remove", icon("Trash2", 16) + "Delete current learner", "text dangerText")}`,
  );
}
function resume() {
  a = user().current;
  phase = a?.run.verified ? "reflect" : a?.confidence ? "repair" : "tests";
  testTab = phase;
  document.body.classList.toggle("inrun", !!a);
  void load(a ? machine(a.machine) : m);
  go("bench");
}
function spread(value: number) {
  if (value && playing) {
    playing = false;
    viewer.pause();
  }
  amount = value;
  viewer.explode(amount / 100);
  const range = el("spread");
  if (range) {
    range.style.setProperty("--pc", amount + "%");
    range.nextElementSibling!.textContent = amount + "%";
    range.previousElementSibling!.classList.toggle("active", amount > 0);
  }
}
function applyStep(verb: string) {
  if (!a || a.finished || phase !== "repair") return;
  const s = scenario();
  if (!["prime", "verify"].includes(verb) && !selected) {
    toast("Choose a component first.");
    return;
  }
  const value =
    verb === "torque"
      ? (el("torque") as HTMLInputElement).valueAsNumber
      : undefined;
  if (value !== undefined && (!Number.isFinite(value) || value <= 0)) {
    toast("Enter a positive torque setting.");
    return;
  }
  if (verb === "service" && !a.diagnosis) {
    toast("Choose a likely cause first.");
    return;
  }
  if (verb === "service" && a.diagnosis !== s.title) {
    a.mistakes.push(a.diagnosis);
    tip = "That diagnosis does not fit the evidence. Recheck the readings.";
  } else {
    a.run = repair(
      s,
      a.run,
      verb,
      ["prime", "verify"].includes(verb) ? "" : selected,
      value,
    );
    tip = a.run.feedback;
    if (a.run.actions.at(-1)?.ok) {
      selected = "";
      solo = false;
      viewer.select("");
      syncRun();
    }
    if (a.run.verified) phase = "reflect";
  }
  persist();
  paintPanel();
  focusPanel(phase === "reflect" ? "#answer" : ".feedback");
}

function dispatch(cmd: string, arg: string) {
  if (cmd === "openCourse") {
    location.href = "study.html?machine=" + m.id;
    return;
  }
  switch (cmd) {
    case "close":
      dialog().close();
      break;
    case "bench":
    case "library":
    case "progress":
      go(cmd);
      break;
    case "machine":
      change(arg);
      break;
    case "prev":
    case "next":
      el("strip").scrollBy({
        left: (cmd === "prev" ? -1 : 1) * el("strip").clientWidth * 0.83,
        behavior: "smooth",
      });
      break;
    case "part":
      pick(arg);
      break;
    case "clear":
      selected = "";
      solo = false;
      viewer.select("");
      paintPanel();
      break;
    case "solo":
      solo = !solo;
      viewer.select(viewer.currentDetail?.key ?? selected, solo);
      paintPanel();
      break;
    case "lesson":
    case "trace":
    case "guess":
    case "recall":
    case "link":
    case "evidence":
    case "reflect":
      if (!a && panelTab === "learn") studyAction(cmd, arg);
      break;
    case "tab":
      if (arg === panelTab) return;
      if (loading && arg === "learn") {
        toast("Wait for the model to load.");
        return;
      }
      leaveLesson();
      panelTab = arg;
      if (arg === "learn") {
        savedLabels = showNames;
        stageLesson(0);
        return;
      }
      search = "";
      paintPanel();
      if (arg === "parts") el("find").focus();
      break;
    case "zoomIn":
    case "zoomOut":
      viewer.zoom(cmd === "zoomIn" ? 1.18 : 1 / 1.18);
      break;
    case "home":
      viewer.home();
      break;
    case "cut":
      viewer.casing((open = !open));
      tools();
      break;
    case "labels":
      if (panelTab === "learn" && lessonState.step === 3) {
        toast("Labels return after recall.");
        break;
      }
      viewer.showLabels((showNames = !showNames));
      tools();
      break;
    case "focus":
      document.body.classList.toggle("focus", (focused = !focused));
      tools();
      break;
    case "gearStudio":
      if (
        (m.id === "ac" || m.id === "gearbox") &&
        (!ephemeral || !a || a.finished)
      ) {
        location.href = m.id === "ac" ? "ac.html" : "gearbox.html";
      } else
        toast(
          "This session cannot be saved. Finish the diagnosis before opening the studio.",
        );
      break;
    case "explode":
      if (detailed()) {
        animateAssembly();
        break;
      }
      spread(amount ? 0 : 80);
      tools();
      break;
    case "play":
      stopTransition();
      if (amount) spread(0);
      viewer.play((playing = !playing));
      tools();
      break;
    case "speed":
      viewer.setSlow((slow = !slow));
      tools();
      break;
    case "retry":
      void load(m);
      break;
    case "setup":
      newCase();
      break;
    case "mode":
      practice = arg === "practice";
      setup();
      break;
    case "teacher":
      selection = arg;
      index = Number(arg);
      setup();
      break;
    case "begin":
      dialog().close();
      begin(m, index, practice);
      break;
    case "end":
      confirmLeave(() => {
        document.body.classList.remove("inrun");
        resetView();
        heading();
        go("bench");
      });
      break;
    case "study": {
      dialog().close();
      const x = all.find((x) => x.cases.some((c) => c.id === arg))!;
      confirmLeave(() =>
        begin(
          x,
          x.cases.findIndex((c) => c.id === arg),
          true,
        ),
      );
      break;
    }
    case "logtab":
      testTab = arg;
      paintPanel();
      break;
    case "test":
      if (a) {
        const s = scenario(),
          t = s.tests.find((t) => t.id === arg)!;
        a.run = test(s, a.run, arg);
        persist();
        if (t.target) {
          solo = false;
          selected = expand(t.target)[0];
          viewer.select(selected);
        }
        tip = t.label + " · " + t.faulty;
        paintPanel();
        focusPanel(".hint");
      }
      break;
    case "guideStep":
      if (a?.practice) {
        const s = scenario(),
          step = a.run.step;
        a.hints++;
        persist();
        modal(
          "Next repair step",
          "<p>" +
            stepsText(s, step) +
            "</p><p>" +
            esc(s.fix.steps[step].note) +
            "</p>",
        );
      }
      break;
    case "hint":
      if (a?.practice) {
        const s = scenario(),
          next = s.expert_path.find(
            (id) => !a!.run.log.some((e) => e.id === id),
          );
        tip = next
          ? "Try " +
            s.tests.find((t) => t.id === next)!.label +
            ". Compare it with the reported symptom."
          : "You have the reference checks. Use your readings to identify the fault.";
        a.hints++;
        persist();
        paintPanel();
      }
      break;
    case "repair":
      modal(
        "How confident are you?",
        `<p>Rate your diagnosis before making a repair. You can compare this with the outcome later.</p>${["Low", "Medium", "High"].map((x) => btn("confidence:" + x, x + icon("ChevronRight"), "choice")).join("")}`,
      );
      break;
    case "confidence":
      if (a) {
        dialog().close();
        a.confidence = arg;
        testTab = phase = "repair";
        tip = "";
        persist();
        paintPanel();
        focusPanel(".scroll h3");
      }
      break;
    case "back":
      if (a) {
        a.confidence = "";
        testTab = phase = "tests";
        tip = "";
        persist();
        paintPanel();
      }
      break;
    case "apply":
      applyStep(arg);
      break;
    case "verify":
      applyStep("verify");
      break;
    case "finish":
      if (a?.run.verified) {
        finish(a);
        persist();
        paintPanel();
      }
      break;
    case "replay":
      if (a) {
        const s = scenario(),
          t = s.tests.find((t) => t.id === a!.run.log[+arg].id)!;
        if (t.target) viewer.select(expand(t.target)[0]);
        modal(
          t.label,
          `<p>${esc(t.faulty)}</p><h4>Healthy reference</h4><p>${esc(t.healthy)}</p><p>${esc(t.why_not ?? (t.informative ? "This check helps distinguish the fault." : "This check does not isolate this fault."))}</p>`,
        );
      }
      break;
    case "record": {
      const r = user().records[+arg],
        x = machine(r.machine),
        c = x.cases.find((c) => c.id === r.scenario)!;
      modal(
        x.name,
        `<h3>${esc(c.title)}</h3><p>${esc(c.cause)}</p>${testHistory(c, r)}<h4>Notes</h4><p>${esc(r.notes) || "None"}</p><h4>Explanation</h4><p>${esc(r.answer) || "Skipped"}</p>${action("study:" + c.id, "Practice again")}`,
      );
      break;
    }
    case "export": {
      const link = document.createElement("a");
      link.download = "breakpoint-" + day() + ".json";
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(user(), null, 2)], {
          type: "application/json",
        }),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      break;
    }
    case "profile":
      profile();
      break;
    case "user":
      switchUser(profiles()[+arg].id);
      dialog().close();
      resume();
      break;
    case "add":
      try {
        addUser((el("nickname") as HTMLInputElement).value);
        dialog().close();
        resume();
      } catch (e) {
        el("error").textContent = (e as Error).message;
      }
      break;
    case "remove":
      modal(
        "Delete learner?",
        `<p>All sessions, notes and review dates for ${esc(user().name)} will be permanently removed from this browser.</p><div class="row">${btn("close", "Cancel", "secondary")}${btn("delete", "Delete learner", "danger")}</div>`,
      );
      break;
    case "delete":
      removeUser();
      dialog().close();
      resume();
      break;
    case "about":
      modal(
        m.name,
        `<p>${esc(m.description)}</p><p>${viewer.details.length ? viewer.details.length + " selectable parts and " + parts().length + " diagnostic groups" : parts().length + " selectable components or groups"}. ${parts().length === 1 ? "This rig moves as a single assembly." : "Exploded offsets illustrate grouping, not a disassembly procedure."} ${m.animation ? "Motion study · " + esc(m.animation) : ""}</p><p>${detailed() ? "Breakpoint teaching model" : m.credit ? esc(m.credit.title) + " · " + esc(m.credit.author) + " · CC BY 4.0" : "Breakpoint teaching model"}</p><a href="Credits.txt" target="_blank" rel="noopener">Model sources and licenses</a>`,
      );
      break;
    case "help":
      modal(
        "Using Breakpoint",
        `${demo ? "" : '<a href="guide.html#classic" target="_blank" rel="noopener">Step-by-step guide</a>'}<h3>Explore the model</h3><p>Drag to rotate, pinch or scroll to zoom. Focus the canvas and use left and right arrows or + and −. Select a component in the list or on the model. Use the layer slider to separate groups where available.</p>
 <h3>Diagnose a fault</h3><p>Choose a machine, start a diagnosis and run at least two tests within the simulated time budget. Use Notes to compare readings. Rate your confidence, choose the repair, verify and explain your findings.</p>
 <p>Cases use authored outcomes for teaching. They do not predict real equipment behaviour or replace approved safety and service instructions.</p>
 <h3>Local data</h3><p>${ephemeral ? "Storage unavailable. This session may be lost on close." : "No account or connection required."} Use one tab at a time. Keep the folder in place and use the same browser. Clearing browser data may remove your records. Export from Progress for a readable copy.</p><a href="Credits.txt" target="_blank" rel="noopener">Credits and licenses</a>`,
      );
      break;
  }
}
document.addEventListener("click", (e) => {
  const button = (e.target as HTMLElement).closest<HTMLButtonElement>(
    "button[data-do]",
  );
  if (!button || button.disabled) return;
  const [cmd, arg] = button.dataset.do!.split(":");
  try {
    dispatch(cmd, arg);
  } catch (error) {
    console.error(error);
    toast("Unable to complete the action. Check your selection and retry.");
  }
});
document.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  switch (t.id) {
    case "experiment":
      experiment(Number(t.value));
      el("reading").textContent = readout(m.id, lessonState.value);
      break;
    case "reason":
      lessonState.note = t.value;
      if (lessonState.done) {
        lessonState.done = false;
        lessonState.feedback = "";
        panel.querySelector(".lesson+.panelFoot .primary")?.remove();
        panel
          .querySelector(".lesson [role=status]")
          ?.replaceChildren("Save your changes to continue.");
      }

      break;
    case "find":
      search = t.value;
      el("partList").innerHTML = listParts();
      break;
    case "libraryFilter":
      filter = t.value;
      el("cards").innerHTML = gallery();
      break;
    case "spread": {
      stopTransition();
      const was = playing;
      spread(+t.value);
      if (detailed())
        t.previousElementSibling!.lastChild!.textContent =
          amount === 100 ? "Assemble" : "Explode";
      if (was)
        el("transport").querySelector("button")!.outerHTML = ib(
          "play",
          "Play",
          "Play " + motion(),
          false,
        );
      break;
    }
    case "notes":
    case "answer":
      if (a) {
        a[t.id] = t.value;
        persist();
      }
      break;
  }
});
document.addEventListener("change", (e) => {
  const t = e.target as HTMLSelectElement;
  switch (t.id) {
    case "caseChoice":
      selection = t.value;
      index =
        t.value === "random"
          ? Math.floor(Math.random() * m.cases.length)
          : +t.value;
      break;
    case "domain":
      domain = t.value;
      el("cards").innerHTML = gallery();
      break;
    case "inspect":
      if (t.value) pick(t.value);
      else dispatch("clear", "");
      break;
    case "selected":
      selected = t.value;
      solo = false;
      viewer.select(selected);
      paintPanel(true);
      el("selected").focus({ preventScroll: true });
      break;
    case "diagnosis":
      if (a) {
        a.diagnosis = t.value;
        persist();
      }
      break;
  }
});
document.addEventListener("keydown", (e) => {
  if (dialog().open) {
    if (e.key === "Enter" && (e.target as HTMLElement).id === "nickname")
      dispatch("add", "");
    return;
  }
  if (e.key === "Escape" && focused) dispatch("focus", "");
  if (e.target instanceof HTMLCanvasElement) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      viewer.rotate(e.key === "ArrowLeft" ? -0.18 : 0.18);
    }
    if (e.key === "+" || e.key === "-")
      viewer.zoom(e.key === "+" ? 1.12 : 0.89);
  }
});
document.addEventListener("graphicslost", () => {
  focused = false;
  document.body.classList.remove("focus");
  playing = false;
  tools();
});
document.addEventListener("graphicsback", () => void load(m));
resume();
if (ephemeral)
  toast("Storage unavailable. Progress is limited to this session.");
