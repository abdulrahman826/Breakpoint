import {
  chapter,
  chapters as gearChapters,
  starts,
  pages as gearPages,
  diagram,
  explain,
  extras,
  construction,
  glossary,
  words,
  formula,
  inspections as gearInspections,
  faults as gearFaults,
} from "./course";
import {
  type Paper,
  grade,
  paper,
  readPaper,
  report,
  domains,
  defaults,
  item,
  validNumber,
} from "./exam";
import {
  btn,
  el,
  ib,
  icon,
  esc,
  modal,
  dialog,
  toast,
  pad,
  date,
  type Icon,
} from "../ui";
import {
  user,
  save,
  profiles,
  addUser,
  switchUser,
  removeUser,
  finish,
  schedule,
  ephemeral,
  day,
  type Attempt,
} from "../history";
import { start, lock, test, repair, score } from "../engine";
import { examples, singular } from "../academy/examples";
import { basics, closeups, plainParts } from "../academy/basics";
import { runtime } from "../academy/runtime";
import {
  material,
  chapters as otherChapters,
  practiceSkills,
  courseQuestions,
  units,
} from "../academy/material";
const {
  scene: s,
  home,
  update,
  play,
  pause,
  zoom,
  live,
  views,
  parts,
  keyParts,
} = runtime.scene;
import {
  names as gearNames,
  cues as gearCues,
  predict,
  answer as gearAnswer,
  challenges,
  buildOrder,
  buildHints,
  questions as gearQuestions,
} from "./content";
const m = window.catalog[0],
  cases = m.cases,
  tau = 2 * Math.PI;
const multi = window.catalog.length > 1;
const course = m.id === "gearbox" ? undefined : material(m);
const { pages, inspections, faults, names, cues, answer, questions } =
  course ?? {
    pages: gearPages,
    inspections: gearInspections,
    faults: gearFaults,
    names: gearNames,
    cues: gearCues,
    answer: gearAnswer,
    questions: gearQuestions,
  };
const chapters = course ? otherChapters : gearChapters;
const records = (p: ReturnType<typeof user>) =>
  p.records.filter((r) => r.machine === m.id);
const libraryLink = '<a class="backlib" href="study.html">← All machines</a>';
const modes = ["Learn", "Explore", "Practice", "Diagnose", "Assess"],
  icons: Icon[] = ["BookOpen", "Box", "Target", "Stethoscope", "ClipboardList"];
const levels = ["Foundation", "Engineering", "Advanced"];
const log = () => ((user().lessons ??= {})[m.id] ??= {});
const input = (id: string) => el(id) as HTMLInputElement;
const buttons = (labels: string[], command: string, selected = -1) =>
  labels
    .map((t, i) =>
      btn(
        command + ":" + i,
        t,
        i === selected ? "on" : "",
        "",
        'aria-pressed="' + (i === selected) + '"',
      ),
    )
    .join("");
const primary = (cmd: string, text: string) =>
  btn(cmd, text + icon("ArrowRight"), "primary");
const option = (cmd: string, text: string, active = false) =>
  btn(
    cmd,
    text + icon(active ? "Check" : "ChevronRight"),
    "option" + (active ? " chosen" : ""),
  );
const select = (id: string, label: string, entries: string[], value: number) =>
  "<label>" +
  label +
  '<select id="' +
  id +
  '">' +
  entries
    .map(
      (n, i) =>
        '<option value="' +
        i +
        '" ' +
        (i === value ? "selected" : "") +
        ">" +
        esc(n) +
        "</option>",
    )
    .join("") +
  "</select></label>";
const note = (text: string, good = false) =>
  text
    ? '<div class="notice ' +
      (good ? "good" : "") +
      '" role="status">' +
      icon(good ? "CheckCircle" : "Lightbulb") +
      "<span>" +
      esc(text) +
      "</span></div>"
    : "";
const brand =
  '<svg width="32" height="32" viewBox="0 0 36 36" fill="#fa571c" aria-hidden="true"><path d="M2 16 10 3h23l-7 11H16l3-5h-5l-4 7zM34 20 26 33H3l7-11h10l-3 5h5l4-7zM12 16h12l-2 4H10z"/></svg>BREAKPOINT';
let mode = -1,
  step = 0,
  level = 0,
  tab = 0,
  quiz = 0,
  build = 0,
  feedback = "",
  done = false,
  miss = false,
  selected = 0,
  query = "",
  group = 0,
  annotating = false,
  teaching = false,
  prompt = -1,
  reveal = false,
  caseIndex = 0,
  phase = 0,
  service = -1,
  summary: Attempt | undefined,
  challenge = 0,
  config = 0,
  reason = "",
  motion = preferredMotion();
function preferredMotion() {
  return log().reducedMotion
    ? log().reducedMotion === "on"
    : matchMedia("(prefers-reduced-motion: reduce)").matches;
}
let previousView = 2,
  previousAmount = 0;
const current = () =>
  user().current?.machine === m.id ? user().current : undefined;
const persist = () => {
  if (!save()) toast("Session only. Export the profile before closing.");
};
function bar() {
  el("bar").innerHTML =
    btn("home", brand, "brand", "Breakpoint home") +
    (mode < 0
      ? multi
        ? libraryLink
        : '<span class="subbrand">Engineering lab</span>'
      : "<nav>" +
        modes
          .map((n, i) =>
            btn("mode:" + i, icon(icons[i]) + n, mode === i ? "active" : ""),
          )
          .join("") +
        "</nav>") +
    '<div class="right">' +
    btn(
      "teacher",
      icon("GraduationCap") + "<span>Instructor</span>",
      teaching ? "on" : "",
      "Instructor tools",
    ) +
    btn(
      "progress",
      icon("ChartNoAxesCombined") + "<span>Progress</span>",
      "",
      "Learning progress",
    ) +
    btn(
      "profile",
      '<b class="avatar">' +
        esc(user().name[0].toUpperCase()) +
        "</b><span>" +
        esc(user().name) +
        "</span>" +
        icon("ChevronDown", 14),
      "",
      "Profile and settings",
    ) +
    "</div>";
}
let animation = 0;
function cancelSpread() {
  if (!animation) return;
  cancelAnimationFrame(animation);
  animation = 0;
  if (mode >= 0) tools();
}
function spreadTo(target: number) {
  const start = s.amount,
    time = performance.now();
  const frame = (now: number) => {
    const progress = motion ? 1 : Math.max(0, Math.min(1, (now - time) / 1100));
    s.amount =
      start + (target - start) * progress * progress * (3 - 2 * progress);
    s.view = progress === 1 && !target ? 2 : 4;
    update(true);
    if (el("spread"))
      input("spread").value = String(Math.round(s.amount * 100));
    if (progress < 1) animation = requestAnimationFrame(frame);
    else {
      animation = 0;
      tools();
    }
  };
  s.flow = false;
  pause();
  frame(time);
}
function reset() {
  cancelSpread();
  pause();
  clearInk();
  prompt = -1;
  reveal = false;
  feedback = "";
  done = miss = false;
  Object.assign(s, {
    id: 0,
    solo: false,
    guide: false,
    rear: false,
    flow: false,
    angle: 0,
    amount: 0,
    view: 2,
    build: -1,
    compare: false,
    fault: false,
    label: "",
    caption: "",
  });
}
function landing() {
  mode = -1;
  motion = preferredMotion();
  teaching = false;
  reset();
  bar();
  document.body.className = "landing";
  const l = log(),
    resume = Number(l.page) || 0;
  const assigned = l.assignment !== undefined;
  const next = readPaper(l.draft)
    ? primary("mode:4", "Resume assessment")
    : current()
      ? primary("resume", "Resume case")
      : assigned
        ? primary(
            l.difficulty === "2" ? "mode:4" : "mode:3",
            l.difficulty === "2"
              ? "Open assessment"
              : "Open assigned case " + pad(Number(l.assignment) + 1),
          )
        : l.completed
          ? primary("mode:2", "Practice recall")
          : primary("mode:0", l.page ? "Continue lesson" : "Start learning");
  const queue = schedule([m])[0];
  el("home").innerHTML =
    '<div class="intro"><div class="eyebrow"><i></i> ' +
    esc(course ? m.domain : "POWER TRANSMISSION") +
    '</div><h1 class="academy-title">' +
    esc(m.name) +
    "</h1><p>" +
    esc(
      course?.t.goal ??
        "How does this gear train slow the output shaft and increase torque?",
    ) +
    '</p><div class="meta">' +
    icon("Box") +
    parts.length +
    (parts.length === 1 ? " model group" : " selectable") +
    " <em></em>" +
    icon("BookOpen") +
    "7 chapters <em></em>" +
    icon("Stethoscope") +
    '5 cases</div><div class="row">' +
    next +
    btn("mode:1", "Explore freely " + icon("ArrowUpRight"), "link") +
    "</div>" +
    (!l.draft && !assigned && !current() && l.page && !l.completed
      ? "<small>Resume at page " +
        (resume + 1) +
        " · " +
        (pages[resume]?.[0] ?? "") +
        "</small>"
      : "") +
    "</div>" +
    '<div class="path"><div class="row"><h2>Choose an activity</h2>' +
    btn("overview", "Learning goals " + icon("Info", 16), "link") +
    '</div><div class="cards">' +
    modes
      .map((n, i) =>
        btn(
          "mode:" + i,
          "<span>" +
            icon(icons[i], 22) +
            icon("ArrowUpRight", 17) +
            "</span><b>" +
            n +
            "</b><small>" +
            [
              course ? "Follow the process" : "Follow the power path",
              "Inspect the model",
              course ? "Try five skills" : "Recall and assemble",
              "Investigate a fault",
              "Work independently",
            ][i] +
            "</small>",
          "card",
        ),
      )
      .join("") +
    '</div><div class="row fine"><small>' +
    icon("CheckCircle", 15) +
    (ephemeral ? "Session only" : "Saved on this device") +
    "</small>" +
    (queue
      ? btn(
          "progress",
          (queue.due
            ? "Due now"
            : "Next review · " + date(queue.date * 86400000)) + " →",
          "link",
        )
      : '<a href="Credits.txt" target="_blank">Credits & licences</a>') +
    "</div></div>";
  el("top").innerHTML = el("controls").innerHTML = el("tools").innerHTML = "";
  s.view = course ? 0 : 4;
  s.amount = course ? 0 : 1;
  update(true);
}
function choose(i: number) {
  if (mode === 1) {
    previousView = s.view;
    previousAmount = s.amount;
  }
  if (mode >= 3 && current() && i !== mode) {
    persist();
  }
  mode = i;
  reset();
  teaching = false;
  document.body.className = "working";
  bar();
  if (i === 0) {
    level = Number(log().level) || 0;
    lesson(Number(log().page) || 0);
    return;
  }
  if (i === 1) {
    s.view = previousView;
    s.amount = previousAmount;
    selected = 0;
    query = "";
    group = 0;
  }
  if (i === 2) {
    level = Number(log().level) || 0;
    practice(-1);
    return;
  }
  if (inExam()) {
    level = Number(log().level) || 0;
    enterExam();
    return;
  }
  if (i >= 3) {
    const a = current();
    phase = a
      ? a.run.verified
        ? 3
        : a.run.step
          ? 2
          : a.run.log.length >= 2 &&
              (log().casePage === "repair" || (!log().casePage && a.confidence))
            ? 1
            : 0
      : 0;
    service = a ? m.parts.findIndex((p) => p.key === log().serviceGroup) : -1;
    summary = undefined;
    caseIndex = log().difficulty === "2" ? 0 : Number(log().assignment || 0);
    challenge = log().difficulty === "1" ? 1 : 0;
  }
  update(true);
  render();
}
function render(keep = false) {
  const body = el("body"),
    top = keep ? body.scrollTop : 0;
  if (mode === 0) learnPanel();
  else if (mode === 1) explorePanel();
  else if (mode === 2) practicePanel();
  else if (inExam()) examPanel();
  else casePanel();
  body.scrollTop = top;
  if (feedback && mode <= 2)
    body.querySelector(".notice")?.scrollIntoView({ block: "nearest" });
  tools();
}
function panel(
  kicker: string,
  title: string,
  body: string,
  foot = "",
  extra = "",
) {
  el("head").innerHTML =
    '<div class="eyebrow">' + kicker + "</div><h2>" + title + "</h2>" + extra;
  el("body").innerHTML = body;
  if (mode === 0)
    el("head")
      .querySelector(".eyebrow")!
      .insertAdjacentHTML(
        "beforeend",
        btn(
          "skip",
          "Skip",
          "link skipPage",
          "Skip this page and save it for later",
        ),
      );
  el("foot").innerHTML = foot;
  el("foot").hidden = !foot;
}
function tools() {
  const locked = mode === 4 || (mode >= 3 && !!current() && !summary);
  const promptCard =
    prompt < 0
      ? ""
      : '<article class="prompt">' +
        questions[prompt][0] +
        (reveal ? "<p>" + questions[prompt][1] + "</p>" : "") +
        btn("reveal", reveal ? "Hide answer" : "Reveal answer", "link") +
        ib("dismiss", "X", "Close question") +
        "</article>";
  el("top").innerHTML =
    '<div class="title"><small>' +
    icon("Box", 15) +
    " " +
    esc(m.name) +
    "</small><span>" +
    (!live
      ? "Static preview · WebGL 2 required"
      : s.build >= 0
        ? "Assembly challenge"
        : s.compare
          ? s.fault
            ? "Chipped tooth"
            : "Healthy ring"
          : s.solo
            ? "Isolated part"
            : views[s.view] + " view") +
    "</span></div>" +
    promptCard +
    (teaching
      ? '<div class="row teacher">' +
        btn("ask", icon("CircleHelp") + " Ask") +
        btn("ink", icon("NotebookPen") + " Draw", annotating ? "on" : "") +
        ib("erase", "Trash2", "Clear annotations") +
        btn("present", "Exit") +
        "</div>"
      : "");
  el("tools").innerHTML = live
    ? ib("zoom:1", "Plus", "Zoom in") +
      ib("zoom:0", "Minus", "Zoom out") +
      ib("reset", "RotateCcw", "Reset camera") +
      (!course && !locked && mode !== 2
        ? ib("flow", "Move3d", "Rotation arrows", s.flow)
        : "") +
      ib(
        "full",
        document.body.classList.contains("full") ? "Minimize" : "Maximize",
        "Focus on model",
      )
    : "";
  const viewsBar =
    mode === 1 && !s.solo
      ? '<div class="seg views">' +
        (course
          ? [0, 2, 4]
              .filter(
                (v) =>
                  v === 0 ||
                  (v === 2 && (m.omit.length || m.detailCount)) ||
                  (v === 4 && parts.length > 1),
              )
              .map((v) =>
                btn(
                  "view:" + v,
                  v === 2 ? "Open" : views[v],
                  v === s.view ? "on" : "",
                ),
              )
              .join("")
          : buttons(views, "view", s.view)) +
        "</div>"
      : "";
  if (mode === 1) {
    el("head").querySelector(".views")?.remove();
    if (live) el("head").insertAdjacentHTML("beforeend", viewsBar);
  }
  const playback =
    ib(
      "play",
      s.playing ? "Pause" : "Play",
      s.playing ? "Pause" : "Play motion",
    ) +
    btn("slow", s.slow ? "¼×" : "1×", s.slow ? "on" : "", "Playback speed") +
    '<span class="divider"></span>';
  el("controls").innerHTML =
    live && s.build < 0 && !inExam() && !(mode === 2 && tab < 0)
      ? viewsBar +
        '<div class="dock">' +
        (!s.solo && (!course || (m.animation && !motion)) ? playback : "") +
        (s.solo
          ? btn("solo", icon("Boxes") + " Restore assembly")
          : !course && mode === 0
            ? btn("one", icon("Repeat2") + " One turn") +
              '<output id="angle"></output>'
            : course && parts.length < 2
              ? ""
              : !course && mode === 2 && tab === 2
                ? btn("condition", s.fault ? "Show healthy" : "Show fault")
                : btn(
                    "explode",
                    icon("Layers") + (s.amount ? " Assemble" : " Explode"),
                  ) +
                  '<input aria-label="Explosion" id="spread" type="range" min="0" max="100" value="' +
                  Math.round(s.amount * 100) +
                  '">') +
        "</div>"
      : "";
  if (s.flow && s.view !== 4 && !s.solo && live)
    el("top").insertAdjacentHTML(
      "beforeend",
      '<span class="legend">↻ Blue arcs · sun &amp; pin travel</span>',
    );
  tick();
}
function tick() {
  if (el("angle"))
    el("angle").textContent = Math.round((s.angle / tau) * 360) + "°";
  if (el("crank"))
    input("crank").value = String(
      Math.min(1080, Math.round((360 * s.angle) / tau)),
    );
  if (el("turns"))
    el("turns").textContent =
      (s.angle / tau).toFixed(2) +
      " sun turns · " +
      (s.angle / tau / 3).toFixed(2) +
      " carrier turns";
  if (el("impact"))
    el("impact").textContent = s.fault
      ? Math.cos(s.angle) > 0.95
        ? "Impact at the fixed mark"
        : "Between impacts"
      : "Smooth passage";
  if (!s.playing && el("controls").querySelector('[title="Pause"]')) tools();
}
s.tick = tick;
function spotlight(id: number, name: string, caption = "") {
  s.id = id;
  s.label = name;
  s.caption = caption;
}
let example = 1,
  focus = 0,
  routeIndex = 0;
const routes: [number, string, string][] = [
  [29, "Input shaft", "The motor turns the rod at the front."],
  [107, "Sun gear", "The rod turns the central gear."],
  [109, "Planet gears", "The sun pushes each planet so it spins."],
  [
    106,
    "Fixed ring",
    "The planets roll around the inside of the stationary ring.",
  ],
  [110, "Planet pins", "The travelling planet centres move the pins."],
  [
    108,
    "Carrier",
    "The pins move this plate in the same direction as the sun.",
  ],
  [
    82,
    "Output shaft",
    "The carrier turns this shaft more slowly, with more torque.",
  ],
];
const terms = () => btn("dictionary", icon("BookOpen") + " Word guide", "link");
function lesson(n: number) {
  reset();
  step = pages[n] ? n : 0;
  log().page = String(step);
  persist();
  example = n === 0 ? 0 : n === 1 ? 30 : 3;
  focus = routeIndex = 0;
  reason = log().reflectionDraft ?? log().explanation ?? "";
  if (step === 14 && log().reflectionDraft === undefined && reason) {
    done = true;
    feedback = answer;
  }
  s.guide = true;
  s.view = 3;
  if (step < 2) s.view = 2;
  if (course) {
    if (step === 0) moment(0);
    else if (step === 7) showTopic(0);
    else if (step >= 3 && step <= 6) showTopic(step - 3);
    else if (step === 13) showFault(0);
    else {
      update(true);
      render();
    }
    return;
  }

  if (step >= 3 && step <= 6) {
    const i = step - 3;
    spotlight(keyParts[i], names[i], cues[i]);
    s.rear = i === 3;
  }
  if (step === 7) {
    trace(0);
    return;
  }
  if (step === 10) s.flow = true;
  if (step === 12 || step === 13) {
    focusPart(0);
    return;
  }
  update(true);
  render();
}
function trace(i: number) {
  pause();
  routeIndex = i;
  const [id, name] = routes[i];
  s.view = i === 0 || i === 6 ? 2 : 3;
  s.rear = i >= 5;
  spotlight(id, name);
  update(true);
  render();
}
function focusPart(i: number) {
  pause();
  focus = i;
  const id = step === 12 ? construction[i][0] : [106, 112, 109, 110, 2][i];
  s.view = 4;
  s.amount = 1;
  spotlight(id, parts[id - 1].name);
  update(true);
  render();
}
function topicIndex(id: number) {
  const group = parts[id - 1]?.group;
  return group
    ? keyParts.findIndex((k) => k > 0 && parts[k - 1]?.group === group)
    : -1;
}
function showTopic(i: number) {
  focus = i;
  spotlight(keyParts[i], keyParts[i] ? names[i] : "Concept · " + names[i]);
  update(true);
  render();
}
function showFault(i: number) {
  focus = i;
  const group = cases[i].inject.node;
  const k = parts.findIndex((p) => p.group === group) + 1;
  spotlight(k, m.parts.find((p) => p.key === group)!.name);
  update(true);
  render();
}
function comparisons(i: number) {
  return cases[i].tests
    .filter((t) => t.informative)
    .map(
      (t) =>
        '<article class="reading"><b>' +
        esc(t.label) +
        "</b><p>" +
        esc(t.faulty) +
        "</p><small>Healthy · " +
        esc(t.healthy) +
        "</small></article>",
    )
    .join("");
}
function savedSkips() {
  return (log().skipped || "")
    .split(",")
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isInteger(n) && pages[n]);
}
function rememberSkip(skip: boolean) {
  const list = savedSkips().filter((n) => n !== step);
  if (skip) list.push(step);
  if (list.length) log().skipped = list.sort((a, b) => a - b).join(",");
  else delete log().skipped;
  persist();
}
function later() {
  const list = savedSkips();
  return list.length
    ? '<details class="reading"><summary>Skipped · ' +
        list.length +
        " to revisit</summary>" +
        list.map((i) => option("revisit:" + i, esc(pages[i][0]))).join("") +
        "</details>"
    : "";
}
function firstLook() {
  const [job, ...moments] = basics[m.id];
  return (
    '<p class="lead">' +
    esc(job) +
    '</p><div class="story">' +
    moments
      .map(([, name, description], j) =>
        btn(
          "moment:" + j,
          "<b>" +
            (j + 1) +
            "</b><span>" +
            esc(name) +
            (j === focus ? "<small>" + esc(description) + "</small>" : "") +
            "</span>" +
            icon(j === focus ? "Check" : "ChevronRight", 16),
          j === focus ? "current" : "",
          "aria-expanded=" + (j === focus),
        ),
      )
      .join("") +
    "</div>"
  );
}
function moment(i: number) {
  const [, ...steps] = basics[m.id],
    idx = steps[i][0];
  focus = i;
  pause();
  s.solo = false;
  s.amount = 0;
  s.view = 3;
  const target = closeups[m.id]?.[i];
  const key = target ? parts.findIndex((p) => p.name === target) + 1 : 0;
  s.guide = !key;
  spotlight(
    key || keyParts[idx],
    key ? target : keyParts[idx] ? names[idx] : "Concept · " + names[idx],
  );
  if (m.id === "engine" || m.id === "motor")
    runtime.preview?.(
      m.id === "engine" ? (i + 0.5) * Math.PI : i * Math.PI * 0.7,
    );
  update(true);
  render();
}
function lessonSettings() {
  return (
    '<div class="lessonSettings">' +
    select("level", "Learning depth", levels, level) +
    terms() +
    "</div>"
  );
}

function studyPanel() {
  const { t } = course!,
    ch = chapter(step),
    [quantity, k, x, y] = t.rate;
  const p = pages[step];
  const [, , term, definition] = examples[m.id];
  const route = (selected: number) =>
    '<div class="flowpath">' +
    names
      .map((name, i) =>
        btn(
          step === 7 ? "path:" + i : "lesson:" + (3 + i),
          i + 1 + " · " + esc(name),
          i === selected ? "chosen" : "",
        ),
      )
      .join("") +
    "</div>";
  const partNote = (i: number) =>
    keyParts[i]
      ? live
        ? "<small>The selected group is highlighted in orange.</small>"
        : ""
      : "<small>Concept only · this model groups internal parts together.</small>";
  let body = '<p class="lead">' + esc(p[1]) + "</p>";
  if (step === 0) body = firstLook();
  if (!level && step >= 3 && step <= 6 && plainParts[m.id])
    body = '<p class="lead">' + esc(plainParts[m.id][step - 3]) + "</p>";
  if (level === 0 && step === 2)
    body =
      '<p class="lead">' +
      esc(examples[m.id][1]) +
      "</p><details><summary>How it works in detail</summary><p>" +
      esc(t.deeper) +
      "</p></details>";
  if (step === 1)
    body +=
      '<article class="detail"><b>' +
      esc(term) +
      "</b><p>" +
      esc(definition) +
      "</p></article>" +
      (level > 0 ? "<p>" + esc(t.deeper) + "</p>" : "");
  if (step === 2) {
    body +=
      '<article class="reading"><b>Remember</b><p>' +
      esc(course!.questions[1][0]) +
      " " +
      esc(course!.questions[1][1]) +
      ".</p></article>";
    if (level === 2) body += "<p>" + esc(t.limit) + "</p>";
  }
  if (step >= 3 && step <= 6)
    body +=
      partNote(step - 3) +
      (level
        ? route(step - 3)
        : '<p class="nextCue">' +
          (step === 6
            ? "Next, see how the parts work together."
            : "Up next · " + esc(names[step - 2])) +
          "</p>") +
      (level ? "<p>" + esc(t.deeper) + "</p>" : "");
  if (step === 7)
    body +=
      route(focus) +
      '<article class="detail"><b>' +
      esc(names[focus]) +
      "</b><p>" +
      esc(cues[focus]) +
      ".</p>" +
      partNote(focus) +
      "</article><p>Trace the system in your own words. How would losing this function affect the result?</p>";
  if (step === 8)
    body +=
      '<div class="meter"><div>Input<b>1 ' +
      singular[x] +
      "</b></div><div>Output<b>" +
      k +
      " " +
      y +
      "</b></div></div><p>" +
      esc(
        units[y] || "The rate tells you how much you get for one input unit.",
      ) +
      "</p>";
  if (step === 9)
    body +=
      formula(quantity, [
        "Input · 3 (" + x + ")",
        "3 × " + k + " = " + 3 * k + " " + y,
        "Reverse · " + 3 * k + " ÷ " + k + " = 3 (" + x + ")",
      ]) +
      (level
        ? "<p>Check the units. Multiplying a rate by the matching input leaves the output unit.</p>"
        : "");
  if (step === 10)
    body +=
      '<article class="detail"><label>Input in ' +
      x +
      '<input id="studyValue" type="range" min="1" max="12" value="3"></label><output id="studyOutput">3 ' +
      x +
      " × " +
      k +
      " = " +
      3 * k +
      " " +
      y +
      "</output></article><p>Doubling the input doubles " +
      esc(quantity) +
      " while the rate stays constant. This calculator does not change the model.</p>";
  if (step === 11)
    body +=
      "<details><summary>Need a clue?</summary><p>" +
      esc(t.change[3]) +
      "</p></details><h3>What follows?</h3>" +
      option("forecast:0", t.change[2]) +
      option("forecast:1", t.change[1], done) +
      note(feedback, done);
  if (step === 12 && level === 0)
    body =
      '<p class="lead">' +
      esc(basics[m.id][0] + " " + t.change[3]) +
      "</p><details><summary>Engineering detail</summary><p>" +
      esc(t.limit) +
      "</p></details>";
  if (step === 12)
    body +=
      (level === 2
        ? '<article class="detail">' +
          esc(course!.questions[2][0]) +
          " " +
          esc(course!.questions[2][1]) +
          ".</article>"
        : "") +
      btn("mode:1", "Explore the assembly", "option") +
      route(-1);
  if (step === 13)
    body +=
      select(
        "faultLesson",
        "Compare a fault",
        faults.map((f) => f[0]),
        focus,
      ) +
      "<p>" +
      esc(cases[focus].complaint) +
      "</p>" +
      (level
        ? comparisons(focus)
        : "<details><summary>Compare both readings</summary>" +
          comparisons(focus) +
          "</details>") +
      '<div class="detail">' +
      esc(faults[focus][1]) +
      "<p>" +
      esc(faults[focus][3]) +
      "</p></div>";
  if (step === 14)
    body +=
      '<label>Your explanation<textarea id="reason" maxlength="700" rows="4">' +
      esc(reason) +
      "</textarea></label>" +
      btn("reflect", "Save and compare", "option") +
      note(feedback, done) +
      (done && !log().Prediction
        ? btn("lesson:11", "Complete the prediction", "link")
        : "");
  body += lessonSettings();
  const next =
    step === 14
      ? done
        ? primary("mode:2", "Start practice")
        : ""
      : step === 11 && !done
        ? ""
        : primary("lesson:" + (step + 1), "Next");
  panel(
    "CHAPTER " + (ch + 1) + " OF 7 · " + levels[level],
    step === 0
      ? "What does it do?"
      : step === 7
        ? "How it fits together"
        : step === 12 && level === 0
          ? "What to remember"
          : p[0],
    body,
    (step ? ib("lesson:" + (step - 1), "ArrowLeft", "Previous page") : "") +
      btn("course", icon("Book") + " Course", "link") +
      next,
    '<div class="steps">' +
      chapters
        .map((v, i) =>
          btn("lesson:" + starts[i], "", i <= ch ? "filled" : "", v),
        )
        .join("") +
      "</div>",
  );
}
function skillQuestion() {
  const which = tab === 4 ? (stage + round) % cases.length : 0;
  const qs = courseQuestions(m, cases[which], level, stage + 1);
  const q = qs[[0, 3, 4, level && stage === 2 ? 7 : 6, 9][tab]];
  if (tab === 2 && stage === 1) return qs[5];
  return q;
}
function trySkill(value: string) {
  if (done || stage === 0 || tab < 0) return;
  const q = skillQuestion();
  done = q.options.length
    ? value === q.correct
    : /^\d+(\.\d+)?$/.test(value) && Number(value) === Number(q.correct);
  if (!done) miss = true;
  feedback = done ? "Correct. " + q.why : "Try again. " + q.why;
  if (done && stage === 2) result(practiceSkills[tab]);
  if (tab === 0 && done) {
    s.guide = true;
    spotlight(keyParts[+q.correct], names[+q.correct]);
    update();
  }
  render();
}
function rehearsal() {
  if (tab < 0) {
    panel(
      "PRACTICE",
      "Choose a skill",
      "<p>Watch an example, try with a clue, then repeat without help. Practice never lowers your assessment score.</p>" +
        practiceSkills
          .map((v, i) => option("practice:" + i, i + 1 + " · " + v))
          .join("") +
        terms(),
      primary("practice:0", "Start with an example"),
    );
    return;
  }
  const q = skillQuestion();
  let body =
    btn("practice:-1", "All skills", "link") +
    select("level", "Depth", levels, level);
  const which = (stage + round) % cases.length;
  if (tab === 4)
    body +=
      '<div class="problem">' +
      esc(cases[which].complaint) +
      "</div>" +
      comparisons(which);
  if (stage === 0) {
    const example =
      tab === 0
        ? names[0] + " " + cues[0] + "."
        : tab === 1
          ? names[1] + " " + cues[1] + "."
          : tab === 2
            ? course!.t.change[0] + " " + answer
            : tab === 3
              ? q.why
              : faults[which][0] + " · " + q.why;
    body +=
      '<h3>Worked example</h3><article class="detail">' +
      (tab === 3 ? esc(q.text) + "<p>" : "") +
      esc(example) +
      (tab === 3 ? "</p>" : "") +
      "</article>";
  } else {
    body += "<h3>" + esc(q.text) + "</h3>";
    if (stage === 1)
      body += note(
        [
          pages[q.page][1],
          "Look at the component’s role in the four-part guide.",
          "Compare the output at one input unit and two.",
          "Multiply the input by the amount per unit.",
          "Look for a cause that explains both differences.",
        ][tab],
      );
    body += q.options.length
      ? q.options
          .map((name, i) =>
            option("skill:" + i, esc(name), done && q.correct === String(i)),
          )
          .join("")
      : "<label>Answer in " +
        q.unit +
        '<input id="skillNumber" inputmode="decimal" maxlength="12" value="' +
        (done ? q.correct : "") +
        '"></label>' +
        btn("skillNumber", "Check answer", "option");
    body += note(feedback, done);
  }
  body += btn("revisit:" + q.page, "Review the lesson", "link");
  const next =
    stage === 0
      ? primary("stage:1", "Try with help")
      : !done
        ? ""
        : stage === 1
          ? primary("stage:2", "Try alone")
          : tab === 4
            ? primary("mode:3", "Diagnose")
            : primary("practice:" + (tab + 1), "Next skill");
  panel("PRACTICE · " + guidedNames[stage], practiceSkills[tab], body, next);
}
function studyAction(cmd: string, i: number) {
  if (cmd === "skill" || cmd === "skillNumber")
    trySkill(cmd === "skill" ? String(i) : input("skillNumber").value.trim());
  else if (cmd === "path") showTopic(i);
  else if (cmd === "forecast" && !done) {
    done = i === 1;
    feedback = done ? answer : course!.t.change[3];
    if (done) {
      result("Prediction");
    } else miss = true;
    render();
  } else if (cmd === "overview")
    modal(
      "Learning goals",
      "<p>" +
        esc(course!.t.goal) +
        "</p><p>Locate components, explain a change, calculate a result and use evidence to identify faults.</p>" +
        primary("mode:0", "Open lesson"),
    );
  else if (cmd === "dictionary")
    modal(
      "Word guide",
      option("revisit:1", examples[m.id][2] + " · " + examples[m.id][3]) +
        names
          .map((n, j) =>
            option("revisit:" + (3 + j), esc(n) + " · " + esc(cues[j])),
          )
          .join("") +
        option("revisit:8", "Rate · output for one input unit") +
        option("revisit:13", "Reference · a healthy reading for comparison"),
    );
  else if (cmd === "how")
    modal(
      "Worked investigation",
      "<p>" +
        esc(cases[0].complaint) +
        "</p>" +
        comparisons(0) +
        "<p>" +
        esc(faults[0][1]) +
        "</p><p>" +
        esc(faults[0][3]) +
        "</p>" +
        btn("close", "Understood", "option"),
    );
  else return false;
  return true;
}

function lessonMenu() {
  modal(
    "Your course",
    "<p>Start at the beginning or open a topic directly. You can change depth at any time.</p>" +
      select("pathway", "Choose your pathway", levels, level) +
      btn("placement", "Help me choose", "link") +
      later() +
      chapters
        .map(
          (v, i) =>
            '<div class="chapter">' +
            option(
              "lesson:" + starts[i],
              i + 1 + ". " + v,
              chapter(step) === i,
            ) +
            "<small>" +
            pages
              .slice(starts[i], starts[i + 1])
              .map((p, j) => btn("lesson:" + (starts[i] + j), p[0], "link"))
              .join("") +
            "</small></div>",
        )
        .join(""),
  );
}
function learnPanel() {
  if (course) return studyPanel();
  const ch = chapter(step),
    p = pages[step];
  let body = '<p class="lead">' + explain(p[1]) + "</p>";
  if (level === 0 && step === 0)
    body =
      '<p class="lead">A gearbox slows a fast motor down so it can turn a heavier load. Try lifting the bucket below.</p>';
  if (level > 0 && step !== 11) body += "<p>" + explain(p[2]) + "</p>";
  if (level === 2 && step !== 11)
    body += '<p class="tech">' + explain(p[3]) + "</p>";
  let next = primary("lesson:" + (step + 1), step === 14 ? "Finish" : "Next");
  if (step === 4 && level === 2)
    body += formula("Spin relative to the carrier", [
      "Sun = 900 rpm · carrier = 300 rpm",
      "Sun relative to carrier = 900 − 300 = 600 rpm",
      "Planet relative to carrier = −(48 ÷ 24) × 600 = −1200 rpm",
      "The minus sign means opposite rotation.",
    ]);
  if (step < 3) {
    body += '<div id="demo">' + diagram(step, example) + "</div>";
    body +=
      "<p>" +
      explain(
        [
          "The motor provides the input. The drum is the load at the output. Extra torque costs speed. A gearbox cannot create energy.",
          "Torque = sideways force × handle length. A 20 newton push on a 30 cm handle gives 20 × 0.30 = 6 newton-metres (N·m).",
          "One revolution is a full turn. RPM counts full turns per minute. Try six input turns. The larger wheel turns twice.",
        ][step],
      ) +
      "</p>";
  }

  if (step >= 3 && step <= 6) {
    const j = step - 3;
    if (level)
      body +=
        "<h3>Where to look</h3><p>" +
        explain(extras[j][level]) +
        '</p><div class="route">' +
        names
          .map((n, i) =>
            btn(
              "lesson:" + (3 + i),
              "<b>" +
                pad(i + 1) +
                "</b><span>" +
                n +
                "<small>" +
                cues[i] +
                "</small></span>" +
                icon(i === j ? "LocateFixed" : "ChevronRight", 17),
              i === j ? "chosen" : "",
            ),
          )
          .join("") +
        "</div>";
  }
  if (step === 7)
    body +=
      '<div class="detail"><b>' +
      routes[routeIndex][1] +
      "</b><p>" +
      routes[routeIndex][2] +
      "</p>" +
      btn(
        "trace:" + ((routeIndex + 1) % routes.length),
        routeIndex === 6 ? "Replay path" : "Follow the next part",
        "option",
      ) +
      "</div>" +
      routes
        .map((r, i) =>
          option("trace:" + i, i + 1 + " · " + r[1], i === routeIndex),
        )
        .join("");
  if (step === 8)
    body +=
      formula("Fixed ring · sun in · carrier out", [
        "Ring teeth ÷ sun teeth",
        "96 ÷ 48 = 2",
        "Reduction = 1 + 2 = 3",
        "3 sun turns → 1 carrier turn",
      ]) +
      "<p>Three planets share the load. The tooth counts set the ratio. The extra one accounts for the carrier moving with the planets.</p>" +
      btn("three", icon("Play") + " Show three turns", "option");
  if (step === 9)
    body +=
      formula("Worked example · speed", [
        "Input = 900 rpm",
        "Output = input ÷ reduction",
        "900 ÷ 3 = 300 rpm",
      ]) +
      formula("Worked example · torque", [
        "Input = 10 N·m",
        "Ideal output = input × reduction",
        "10 × 3 = 30 N·m",
      ]) +
      (level === 2
        ? formula("With losses", ["90% = 0.90", "30 × 0.90 = 27 N·m"])
        : "");
  if (step === 10) {
    body +=
      '<div class="meter"><div>Sun <b id="inrpm">' +
      s.rpm +
      ' rpm</b></div><div>Carrier <b id="outrpm">' +
      s.rpm / 3 +
      ' rpm</b></div></div><label>Input speed<input id="rpm" type="range" min="30" max="600" step="30" value="' +
      s.rpm +
      '"></label><small>Playback at <span id="rate">' +
      (s.slow ? "1/40" : "1/10") +
      '</span> real speed · fixed ring</small><label>Sun rotation<input type="range" id="crank" min="0" max="1080" value="0"></label><output id="turns"></output>' +
      btn("three", icon("Play") + " Watch three turns", "option") +
      "<details><summary>Compare tooth counts</summary><p>Calculator only. The model keeps its original gears. The planet has 24 teeth, so the ring needs 48 more teeth than the sun.</p>" +
      select("teeth", "Sun teeth", ["36", "48", "60"], 1) +
      '<p id="ratio"></p></details>';
  }
  if (step === 11) {
    body +=
      predict
        .map((v, i) => option("predict:" + i, v, done && i === 1))
        .join("") +
      note(feedback, done) +
      btn("lesson:8", "Show how the ratio works", "link");
    if (!done) next = "";
  }
  if (step === 12)
    body +=
      '<article class="detail"><b>' +
      construction[focus][1] +
      "</b><p>" +
      explain(construction[focus][2]) +
      "</p></article>" +
      construction
        .map((r, i) => option("component:" + i, r[1], focus === i))
        .join("");
  if (step === 13) {
    const f = faults[focus];
    body +=
      '<div class="detail"><h3>' +
      f[0] +
      "</h3><p>" +
      explain(f[1]) +
      "</p><b>Check</b><p>" +
      f[2] +
      "</p><b>Simulated repair</b><p>" +
      f[3] +
      "</p></div>" +
      faults
        .map((f, i) => option("component:" + i, f[0], focus === i))
        .join("") +
      btn("compare", "Compare healthy and damaged teeth", "option");
  }
  if (step === 14) {
    body +=
      '<label>Your explanation<textarea id="reason" maxlength="700" rows="4">' +
      esc(reason) +
      "</textarea></label>" +
      btn("reflect", "Save and compare", "option") +
      note(feedback, done) +
      (done && !log().Prediction
        ? btn("lesson:11", "Complete the prediction", "link")
        : "");
    next = done ? primary("mode:2", "Start practice") : "";
  }
  if (step >= 3 && step < 8 && live)
    body += btn("one", icon("Play") + " Watch one input turn", "link");
  body += lessonSettings();
  panel(
    "CHAPTER " + (ch + 1) + " OF 7 · " + levels[level],
    step === 0
      ? "What does it do?"
      : step === 7
        ? "How it fits together"
        : step === 12 && level === 0
          ? "What to remember"
          : p[0],
    body,
    (step ? ib("lesson:" + (step - 1), "ArrowLeft", "Previous page") : "") +
      btn("course", icon("Book") + " Course", "link") +
      next,
    '<div class="steps">' +
      chapters
        .map((v, i) =>
          btn("lesson:" + starts[i], "", i <= ch ? "filled" : "", v),
        )
        .join("") +
      "</div>",
  );
  calc();
}

function calc() {
  if (!el("ratio")) return;
  const n = [36, 48, 60][+input("teeth").value],
    r = 1 + (n + 48) / n;
  el("ratio").textContent =
    n +
    48 +
    " ring teeth · " +
    r.toFixed(2) +
    "∶1 · " +
    (s.rpm / r).toFixed(1) +
    " rpm output";
}
function list() {
  const matches = parts
    .map((p, i) => ({ p, i }))
    .filter(
      ({ p, i }) =>
        (!group || p.group === m.parts[group - 1]?.key) &&
        (String(i + 1).padStart(3, "0") + " " + p.name + " " + p.category)
          .toLowerCase()
          .includes(query.toLowerCase()),
    );
  return (
    matches
      .map(({ p, i }) =>
        btn(
          "part:" + (i + 1),
          "<small>" +
            String(i + 1).padStart(3, "0") +
            "</small>" +
            esc(p.name) +
            icon("ChevronRight", 15),
          "item" + (selected === i + 1 ? " chosen" : ""),
        ),
      )
      .join("") || "<p>No matching parts. Try a shorter name.</p>"
  );
}
function explorePanel() {
  const p = parts[selected - 1];
  const detail = p
    ? '<article class="detail">' +
      ib("clear", "X", "Clear selection") +
      "<small>" +
      esc(p.category) +
      "</small><h3>" +
      esc(p.name) +
      "</h3><p>" +
      esc(p.info) +
      "</p>" +
      btn(
        "solo",
        icon("Focus") + (s.solo ? " Restore" : " Isolate part"),
        "link",
      ) +
      "</article>"
    : "";
  panel(
    "EXPLORE &nbsp; / &nbsp; " + parts.length + " SELECTABLE",
    "Inspect the assembly",
    detail +
      '<label class="search">' +
      icon("Search") +
      '<input type="search" placeholder="Find a part or number" aria-label="Search parts" id="search" value="' +
      esc(query) +
      '"></label>' +
      select(
        "group",
        "System",
        ["All groups", ...m.parts.map((p) => p.name)],
        group,
      ) +
      '<div id="list">' +
      list() +
      "</div>",
    course
      ? m.id === "ac"
        ? '<a href="ac.html?course" class="link">AC studio · Cooling cycle ↗</a>'
        : libraryLink
      : '<a href="gearbox.html' +
          (multi ? "?course" : "") +
          '" class="link">' +
          icon("Boxes") +
          " Bearing &amp; CAD studio " +
          icon("ArrowUpRight") +
          "</a>",
  );
}
function inspect(id: number) {
  const refit = s.solo;
  selected = id;
  s.solo = false;
  spotlight(id, parts[id - 1].name);
  update(refit);
  render();
}
let stage = 0,
  round = 0;
const activities = [
  "Find a part",
  "Follow movement",
  "Fit the parts",
  "Solve a problem",
];
const tabOrder = [0, 3, 1, 4];
const guidedNames = ["Watch", "Try with help", "Try alone"];
function practice(i: number, g = 0) {
  reset();
  tab = i;
  stage = g;
  quiz = build = round = 0;
  s.view = 3;
  if (i === -1) {
    s.view = 2;
  }
  if (course) {
    if (i === 0 && g === 0) {
      s.guide = true;
      spotlight(keyParts[0], names[0]);
    }
    update(true);
    render();
    return;
  }
  if (i === 0 && g === 0) spotlight(107, "Sun gear", "The central driver");
  if (i === 1) {
    s.build = 0;
    if (g === 1) spotlight(108, "Carrier", "Fit this first");
  }
  if (i === 2) {
    s.compare = true;
    s.rpm = 120;
  }
  if (i === 3) s.flow = g === 0;
  update(true);
  render();
}
function practicePanel() {
  if (course) return rehearsal();
  if (tab < 0) {
    panel(
      "PRACTICE",
      "Choose a skill",
      "<p>Watch an example, try with a clue, then repeat without help. Mistakes here never lower an assessment score.</p>" +
        activities
          .map((name, i) =>
            option("practice:" + tabOrder[i], i + 1 + " · " + name),
          )
          .join("") +
        option("practice:2", "Compare healthy and faulty motion") +
        terms(),
      primary("practice:0", "Start with an example"),
    );
    return;
  }
  if (tab === 2) {
    panel(
      "FAULT DEMO",
      "Where is the knock?",
      '<p>Each planet passes the marked spot. Play the motion and switch conditions. A pulse represents a knock at a fixed location.</p><div class="seg">' +
        buttons(["Healthy", "Chipped tooth"], "fault", Number(s.fault)) +
        '</div><div class="signal" id="impact"></div><p>' +
        (s.fault
          ? "The same ring tooth is hit by every passing planet. That points to damage on the stationary ring."
          : "The planets pass quietly. Switch to the chipped tooth and watch the same spot.") +
        "</p><small>Illustrative signal. The tooth geometry is unchanged.</small>",
      btn("practice:-1", "All skills", "link") +
        primary("mode:3", "Try diagnosis"),
    );
    return;
  }
  const pos = tabOrder.indexOf(tab);
  let body = "",
    foot = stage === 0 ? primary("stage:1", "Try with help") : "";
  if (tab === 0) {
    const q = challenges[quiz];
    if (stage === 0)
      body =
        "<p>Look for the orange gear in the centre. It is the sun gear. All three small gears touch it.</p><div class='detail'>Example question · Which gear receives rotation at the centre?<p>I would select the sun gear because the input shaft turns it.</p></div>";
    else {
      body =
        "<h3>" +
        q.q +
        "</h3><p>Tap the model or choose a name below.</p>" +
        (stage === 1 ? note(q.h) : "") +
        [3, 1, 0, 2]
          .map((i) =>
            option(
              "recall:" + keyParts[i],
              names[i],
              done && keyParts[i] === q.id,
            ),
          )
          .join("") +
        note(feedback, done);
      if (done)
        foot = quiz === 3 ? nextPractice() : primary("retry", "Another part");
    }
  } else if (tab === 1) {
    if (stage === 0)
      body =
        "<p>Follow this simplified sequence. Each tap moves one group inside the dashed circle.</p>" +
        (build < 4
          ? note(buildHints[build]) +
            primary("place:" + build, "Fit " + buildOrder[build].toLowerCase())
          : note(
              "All groups fitted. Play the mechanism or try it yourself.",
              true,
            ));
    else {
      body =
        "<p>Select a loose group on the model or choose a name. Use the sequence from the example.</p><small>" +
        build +
        " of 4 fitted</small>" +
        (stage === 1 && build < 4 ? note(buildHints[build]) : "") +
        [2, 3, 0, 1]
          .filter((i) => i >= build)
          .map((i) => option("place:" + i, buildOrder[i]))
          .join("") +
        note(feedback, done);
      if (done) foot = nextPractice();
    }
    body +=
      '<p class="fine">This exercise uses preassembled pins and omits workshop tools and clearances.</p>';
  } else if (tab === 3) {
    if (stage === 0)
      body =
        "<p>The ring stays still. Follow a planet pin. Its centre travels in the same direction as the sun. The carrier holding it moves more slowly.</p>" +
        btn("three", "Show three turns in and one out", "option");
    else {
      body =
        "<h3>" +
        (stage === 1
          ? "The sun turns clockwise. Viewed from the same side, which way does the carrier turn?"
          : "The sun makes six turns. How far does the carrier turn?") +
        "</h3>" +
        (stage === 1
          ? note("Follow a planet pin, not the teeth spinning around it.")
          : "") +
        (stage === 1
          ? ["Clockwise", "Anticlockwise", "It stays still"]
          : ["Six turns", "Two turns", "Eighteen turns"]
        )
          .map((v, i) => option("movement:" + i, v))
          .join("") +
        note(feedback, done);
      if (done) foot = nextPractice();
    }
  } else {
    if (stage === 0)
      body =
        "<p>We know the sun speed and want the carrier speed. The ring stays fixed.</p>" +
        formula("Speed example", [
          "Input = 900 rpm",
          "Ratio = 1 + 96 ÷ 48 = 3",
          "Output = 900 ÷ 3 = 300 rpm",
        ]) +
        formula("Torque example", [
          "Input = 10 N·m",
          "Ignore losses",
          "Output = 10 × 3 = 30 N·m",
        ]);
    else {
      const speed = stage === 1 ? 600 : 1200;
      body =
        "<p>" +
        (round
          ? "The input torque is 8 N·m. What is the output torque if there are no losses?"
          : "The sun runs at " + speed + " rpm. What is the carrier speed?") +
        "</p><small>Sun 48 teeth · ring 96 teeth · fixed ring</small>" +
        (stage === 1
          ? note(
              round
                ? "Multiply the torque by 3."
                : "Divide the input speed by 3.",
            )
          : "") +
        "<label>" +
        (round ? "Output torque (N·m)" : "Output speed (rpm)") +
        '<input id="exercise" inputmode="decimal" maxlength="12" placeholder="Enter a number"></label>' +
        btn("calculate", "Check answer", "option") +
        note(feedback, done);
      if (done) foot = round ? nextPractice() : primary("round", "Try torque");
    }
  }
  body += btn(
    "revisit:" + [3, 7, 12, 9][pos],
    "Review the explanation",
    "link",
  );
  panel(
    "PRACTICE · " + (pos + 1) + " OF 4",
    activities[pos],
    body,
    btn("practice:-1", "All skills", "link") + foot,
    '<div class="seg">' + buttons(guidedNames, "stage", stage) + "</div>",
  );
}
function nextPractice() {
  return stage === 1
    ? primary("stage:2", "Try alone")
    : tab === 4
      ? primary("mode:3", "Diagnose")
      : primary(
          "practice:" + tabOrder[tabOrder.indexOf(tab) + 1],
          "Next skill",
        );
}
function exercise(cmd: string, i: number) {
  if (cmd === "stage") practice(tab, i);
  if (cmd === "round") {
    round = 1;
    feedback = "";
    done = miss = false;
    render();
  }
  if (cmd === "movement" && !done) {
    done = i === stage - 1;
    if (!done) miss = true;
    feedback =
      stage === 1
        ? done
          ? "Correct. The carrier follows the sun."
          : "The pin travels with the sun. Try again."
        : done
          ? "Six divided by three gives two carrier turns."
          : "One output turn takes three sun turns. Try dividing.";
    if (done) {
      if (stage === 2) result("Motion");
      s.flow = true;
      update();
      action("three");
    }
    render();
  }
  if (cmd === "calculate" && !done) {
    const v = input("exercise").value.trim();
    if (!/^\d+(\.\d+)?$/.test(v)) {
      toast("Enter a number without units.");
      return;
    }
    const expected = round ? 24 : stage === 1 ? 200 : 400;
    done = Number(v) === expected;
    if (!done) miss = true;
    feedback = done
      ? round
        ? "Correct. 8 × 3 = 24 N·m."
        : "Correct. Divide by 3 to get " + expected + " rpm."
      : round
        ? "Ideal output torque increases. Multiply by the reduction."
        : "Output speed falls. Divide by the reduction.";
    if (done && stage === 2) result(round ? "Torque" : "Speed");
    render();
    input("exercise").value = v;
  }
}

function result(key: string) {
  const l = log();
  if (key === "Prediction") rememberSkip(false);
  if (key === "Prediction" && l.explanation) l.completed = "yes";
  l[key] ??= miss ? "With help" : "First try";
  l[key + "Day"] ??= String(day());
  if (+l[key + "Day"] < day())
    l[key + "Review"] = miss ? "With help" : "Independent";
  persist();
}
function recallPart(id: number) {
  if (done) return;
  const q = challenges[quiz];
  if ([135, 161].includes(id)) id = 109;
  if (id === q.id) {
    done = true;
    feedback = q.why;
    spotlight(id, names[keyParts.indexOf(id)]);
    if (stage === 2) result("Recall" + quiz);
    update();
  } else {
    feedback =
      "You selected " +
      parts[id - 1].name +
      ". " +
      parts[id - 1].info +
      " Try again. " +
      q.h;
    miss = true;
  }
  render();
}
function place(i: number) {
  if (i !== build) {
    feedback = buildHints[build];
    miss = true;
  } else {
    spotlight(0, "");
    s.build = ++build;
    done = build === 4;
    feedback = done
      ? "All four groups fit. Now watch how they move together."
      : buildOrder[i] + " fitted.";
    if (done) {
      if (stage === 2) result("Assembly");
      s.build = -1;
    }
    update(true);
  }
  render();
}
const scenario = (a: Attempt) => cases.find((c) => c.id === a.scenario)!;
function clearCaseDraft() {
  delete log().serviceGroup;
  delete log().casePage;
}
function rememberGroup() {
  log().serviceGroup = m.parts[service]?.key ?? "";
  persist();
}
function startCase() {
  const c = cases[caseIndex];
  user().current = {
    machine: m.id,
    scenario: c.id,
    run: start(c),
    practice: mode === 3,
    hints: 0,
    notes: "",
    answer: "",
    confidence: "",
    diagnosis: "",
    mistakes: [],
    time: Date.now(),
    finished: false,
  };
  clearCaseDraft();
  log().caseLevel = String(challenge);
  if (
    caseIndex === Number(log().assignment) &&
    (log().difficulty === "2") === (mode === 4)
  ) {
    delete log().assignment;
    delete log().difficulty;
  }
  phase = 0;
  feedback = "";
  service = -1;
  summary = undefined;
  persist();
  reset();
  update(true);
  render();
}
function evidence(a: Attempt, review = false) {
  const c = scenario(a);
  return a.run.log
    .map((x) => {
      const t = c.tests.find((t) => t.id === x.id)!;
      return (
        '<article class="reading"><b>' +
        esc(t.label) +
        "</b><p>" +
        esc(t.faulty) +
        "</p>" +
        (a.practice && log().caseLevel !== "1" && !review
          ? "<p>" +
            (t.informative
              ? course
                ? "This differs from the reference. Look for a second clue in the same system."
                : faults[cases.indexOf(c)][1]
              : "This result matches normal operation. Look for another clue.") +
            "</p>"
          : "") +
        (review || (a.practice && log().caseLevel !== "1")
          ? "<small>Reference · " + esc(t.healthy) + "</small>"
          : "") +
        "</article>"
      );
    })
    .join("");
}
function review(a: Attempt) {
  const c = scenario(a);
  return (
    "<h3>" +
    esc(c.title) +
    "</h3><p>" +
    esc(c.cause) +
    '</p><div class="meter"><div>Test strategy<b>' +
    score(c, a.run).total +
    " / 100</b></div><div>Repair retries<b>" +
    (a.mistakes.length + a.run.wrong.length) +
    "</b></div></div><p>" +
    a.hints +
    " hints · " +
    esc(a.confidence) +
    " confidence · " +
    a.run.minutes +
    " simulated min</p><h3>Reference path</h3><p>" +
    c.expert_path
      .map((id) => esc(c.tests.find((t) => t.id === id)!.label))
      .join(" → ") +
    "</p><h3>Evidence collected</h3>" +
    evidence(a, true) +
    "<h3>Your reasoning</h3><p>" +
    esc(a.answer || "No explanation recorded.") +
    "</p><p>" +
    esc(a.notes) +
    "</p>"
  );
}
function casePanel() {
  const a = current(),
    practice = mode === 3;
  if (summary) {
    panel(
      "VERIFIED",
      "Case review",
      review(summary),
      btn("progress", "Progress", "link") + primary("again", "Another case"),
    );
    return;
  }
  if (!a && user().current) {
    const other = window.catalog.find((x) => x.id === user().current!.machine)!;
    panel(
      "DIAGNOSE",
      "A case is already open",
      "<p>Finish or end your " +
        esc(other.name) +
        " case before starting another. Your evidence is still saved.</p>",
      '<a class="backlib" href="study.html?machine=' +
        other.id +
        '&amp;mode=diagnose">Resume ' +
        esc(other.name) +
        " →</a>",
    );
    return;
  }
  if (!a) {
    const assignment =
      log().assignment !== undefined && log().difficulty !== "2";
    const intro = practice
      ? "An operator reports a problem. Investigate it, choose a cause, then check whether your repair worked."
      : "Solve the case without hints or fault highlights. The test strategy score and repair attempts are shown separately.";
    panel(
      practice ? "DIAGNOSE" : "ASSESS",
      practice ? "Investigate a fault" : "Independent assessment",
      '<p class="lead">' +
        intro +
        "</p>" +
        btn("how", "Show a worked case", "option") +
        btn("revisit:13", "Learn the warning signs", "link") +
        (assignment
          ? note("Instructor selection · Case " + pad(+log().assignment + 1))
          : "") +
        select(
          "case",
          "Reported problem",
          cases.map((_, i) => "Case " + pad(i + 1)),
          caseIndex,
        ) +
        '<div class="problem">' +
        esc(cases[caseIndex].complaint) +
        "</div>" +
        (practice
          ? select(
              "difficulty",
              "Support",
              [
                "Guided · show healthy references",
                "Challenge · hide healthy references",
              ],
              challenge,
            )
          : "") +
        "<small>Simulated service only. Use an instructor-approved procedure for real equipment.</small>",
      primary("begin", practice ? "Begin diagnosis" : "Begin assessment"),
    );
    return;
  }
  if (a.practice !== practice) {
    panel(
      "IN PROGRESS",
      "A case is open",
      "<p>Finish or discard your saved case before starting another one.</p>",
      btn("abandon", "Discard", "link") + primary("resume", "Resume case"),
    );
    return;
  }
  const c = scenario(a),
    r = a.run;
  let body = "",
    foot = "";
  const pinned =
    '<div class="problem">' +
    esc(c.complaint) +
    '</div><div class="row"><small>' +
    r.minutes +
    " / " +
    c.budget_minutes +
    " simulated min</small>" +
    btn("abandon", "End case", "link") +
    "</div>";
  if (phase === 0) {
    body =
      "<h3>Choose a check</h3><p>Pick two or more checks. Compare the results before deciding what failed.</p>" +
      c.tests
        .map((t) =>
          btn(
            "test:" + t.id,
            "<span>" +
              esc(t.label) +
              "<small>" +
              inspections[cases.indexOf(c)][c.tests.indexOf(t)] +
              "</small></span>" +
              "<small>" +
              (lock(c, r, t) || t.minutes + " min") +
              "</small>",
            "option",
            "",
            lock(c, r, t) ? "disabled" : "",
          ),
        )
        .join("") +
      (practice ? btn("casehint", icon("Lightbulb") + " Hint", "link") : "");
    foot =
      r.log.length >= 2
        ? primary("diagnose", "Make diagnosis")
        : "<small>Record at least two observations.</small>";
  } else if (phase === 1) {
    body =
      '<div class="row"><h3>Review evidence</h3>' +
      btn("tests", "More tests", "link") +
      "</div>" +
      evidence(a) +
      select(
        "cause",
        "Likely cause",
        [
          "Choose a cause",
          ...[...cases]
            .sort((x, y) => x.title.localeCompare(y.title))
            .map((c) => c.title),
        ],
        [...cases]
          .sort((x, y) => x.title.localeCompare(y.title))
          .findIndex((c) => c.title === a.diagnosis) + 1,
      ) +
      select(
        "service",
        "Select on the model or choose a group",
        ["Choose a group", ...m.parts.map((x) => x.name)],
        service + 1,
      ) +
      select(
        "confidence",
        "Confidence",
        ["Choose confidence", "Low", "Medium", "High"],
        ["", "Low", "Medium", "High"].indexOf(a.confidence),
      );
    foot = primary("repair", "Apply simulated service");
  } else if (phase === 2) {
    body =
      "<p>" +
      faults[cases.indexOf(c)][3] +
      "</p><p>The simulated service is complete. Repeat the inspection to verify the result.</p>" +
      evidence(a);
    foot = primary("verify", "Verify repair");
  } else {
    body =
      note(r.feedback, true) +
      evidence(a) +
      "<label>" +
      esc(c.why_prompt) +
      '<textarea id="explain" maxlength="700" rows="3">' +
      esc(a.answer) +
      "</textarea></label>";
    foot = primary("finish", "Finish & review");
  }
  body +=
    note(feedback) +
    (phase === 0 && r.log.length
      ? "<h3>Evidence so far</h3>" + evidence(a)
      : "") +
    '<label>Notes<textarea id="notes" rows="2" maxlength="800">' +
    esc(a.notes) +
    "</textarea></label>";
  panel(
    (practice ? "DIAGNOSIS" : "ASSESSMENT") +
      " &nbsp; / &nbsp; " +
      pad(cases.indexOf(c) + 1),
    [
      "Collect evidence",
      "Choose a repair",
      "Check your repair",
      "Explain your result",
    ][phase],
    body,
    foot,
    pinned,
  );
}
function caseAction(cmd: string, arg: string) {
  const a = current();
  if (!a) return;
  const c = scenario(a);
  feedback = "";
  if (cmd === "test") {
    a.run = test(c, a.run, arg);
  }
  if (cmd === "casehint" && a.practice) {
    a.hints++;
    const k = c.expert_path.find((id) => !a.run.log.some((t) => t.id === id));
    feedback = k
      ? "Compare this observation next. " +
        c.tests.find((t) => t.id === k)!.label
      : "You have both key readings. What single cause explains them?";
  }
  if (cmd === "tests") {
    phase = 0;
    log().casePage = "tests";
  }
  if (cmd === "diagnose" && a.run.log.length >= 2) {
    phase = 1;
    log().casePage = "repair";
  }
  if (cmd === "repair") {
    if (
      !a.run.log.some((x) => c.tests.find((t) => t.id === x.id)?.informative)
    ) {
      feedback =
        "These checks do not yet show the fault. Choose More tests and look for an unusual reading.";
      render();
      el("body").querySelector(".notice")?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (!a.confidence || service < 0 || !a.diagnosis) {
      toast("Choose a cause, group and confidence.");
      return;
    }
    if (a.diagnosis !== c.title) {
      a.mistakes.push(a.diagnosis);
      feedback =
        "That cause would usually give a different clue. " +
        faults[cases.findIndex((x) => x.title === a.diagnosis)][1];
    } else {
      a.run = repair(c, a.run, "service", m.parts[service].key);
      if (a.run.step) phase = 2;
      else
        feedback =
          "The chosen group does not contain the damaged part. Check its location on the model.";
    }
  }
  if (cmd === "verify") {
    a.run = repair(c, a.run, "verify");
    if (a.run.verified) phase = 3;
  }
  if (cmd === "finish" && a.run.verified) {
    clearCaseDraft();
    finish(a);
    summary = a;
    reset();
    update(true);
  }
  persist();
  render();
  if (feedback)
    el("body").querySelector(".notice")?.scrollIntoView({ block: "nearest" });
  else if (cmd === "test")
    el("body")
      .querySelectorAll(".reading")
      .item(a.run.log.length - 1)
      ?.scrollIntoView({ block: "nearest" });
}
const inExam = () => mode === 4 && current()?.practice !== false;
let sheet: Paper | undefined,
  screen = "intro",
  sample = false;
function storeExam() {
  if (!sheet) return;
  log().draft = JSON.stringify(sheet);
  persist();
}
function configure() {
  const weights = defaults.map((_, i) => Number(input("weight" + i).value)),
    min = +input("minutes").value;
  if (
    weights.some((w) => !Number.isInteger(w) || w <= 0) ||
    weights.reduce((n, x) => n + x, 0) !== 100 ||
    !Number.isInteger(min) ||
    min < 0 ||
    min > 180
  ) {
    toast(
      "Use positive whole weights totalling 100 and a time of 0 to 180 minutes.",
    );
    return;
  }
  return JSON.stringify({ weights, min });
}
function examConfig() {
  const l = log();
  if (l.difficulty === "2" && l.settings)
    try {
      const cfg = JSON.parse(l.settings);
      if (
        Number.isInteger(cfg.min) &&
        cfg.min >= 0 &&
        cfg.min <= 180 &&
        Array.isArray(cfg.weights) &&
        cfg.weights.length === 5 &&
        cfg.weights.every((w: number) => Number.isInteger(w) && w > 0) &&
        cfg.weights.reduce((a: number, b: number) => a + b, 0) === 100
      )
        return cfg as { weights: number[]; min: number };
    } catch {}
  return { weights: defaults, min: 0 };
}
function enterExam() {
  sheet = readPaper(log().draft);
  sample = false;
  screen = sheet ? "question" : "intro";
  prepareQuestion();
  render();
  clock();
}
function prepareQuestion() {
  pause();
  spotlight(0, "");
  s.view = 3;
  s.rear = false;
  s.guide = false;
  s.flow = false;
  s.solo = false;
  s.amount = 0;
  s.angle = 0;
  if (sheet && screen === "question") {
    s.rear = sheet.index === 1;
    if (sheet.index < 2 && sheet.answers[sheet.index] !== "")
      spotlight(keyParts[+sheet.answers[sheet.index]], "Your selection");
    if (sheet.index >= 8) s.view = 2;
  }
  update(true);
}
function examPanel() {
  const p = sheet;
  if (screen === "intro" || !p) {
    const cfg = examConfig();
    panel(
      "ASSESS · 10 QUESTIONS",
      "Ready to try on your own?",
      '<p>First try the sample below. Then answer ten questions in any order. Choose a part, predict a change, enter numbers and investigate one fault.</p><div class="reading">' +
        domains
          .map(
            (d, i) =>
              '<div class="row">' +
              d +
              "<b>" +
              cfg.weights[i] +
              " marks</b></div>",
          )
          .join("") +
        "</div><p>Two questions share each section equally. One correct check earns half of the inspection marks. There is no guessing penalty.</p>" +
        select("examLevel", "Question depth", levels, level) +
        (course
          ? "<p class='fine'>Foundation uses direct calculations. Engineering includes reverse calculations. Advanced also tests the design limits. Review Learn first.</p>"
          : "<p class='fine'>Foundation uses the seven chapters. Engineering adds torque calculations. Advanced includes moving reference frames and efficiency. Review the matching depth in Learn first.</p>") +
        '<p class="fine">' +
        (cfg.min
          ? cfg.min +
            " minutes from Start. Time continues if you leave. Your recorded answers submit when time runs out."
          : "No time limit.") +
        ' Answers save on this device. Feedback comes after submission.</p><div class="detail"><b>Sample · no marks</b><p>' +
        (course
          ? "Which activity gives you hints before an independent attempt?"
          : "Select the word that means turns per minute.") +
        "</p>" +
        btn("sample:0", course ? "Assess" : "Torque", "option") +
        btn("sample:1", course ? "Practice" : "RPM", "option") +
        note(
          sample ? "Yes. This is how you select an answer." : feedback,
          sample,
        ) +
        "</div>" +
        btn("course", "Review course first", "link"),
      primary("examStart", "Start assessment"),
    );
    return;
  }
  const c = cases[p.caseNo];
  if (screen === "report") {
    panel(
      "SUBMITTED",
      "Assessment report",
      report(p, c, log().examText || ""),
      btn("progress", "All progress", "link") + primary("again", "New attempt"),
    );
    return;
  }
  const clockLine = p.end
    ? '<output id="clock"></output>'
    : "<small>" + (ephemeral ? "Session only" : "Saved locally") + "</small>";
  if (screen === "review") {
    const pending = p.answers.filter(
      (a, i) =>
        !a ||
        ([6, 7].includes(i) && !validNumber(a)) ||
        (i === 8 && a.split(",").length < 2),
    ).length;
    panel(
      "ASSESS · REVIEW",
      "Check your answers",
      "<p>" +
        pending +
        " incomplete · " +
        p.flags.filter(Boolean).length +
        " flagged. Incomplete answers may earn fewer marks.</p>" +
        p.answers
          .map((a, i) =>
            option(
              "jump:" + i,
              i +
                1 +
                ". " +
                domains[Math.floor(i / 2)] +
                " · " +
                (!a
                  ? "Blank"
                  : [6, 7].includes(i) && !validNumber(a)
                    ? "Invalid number"
                    : i === 8 && !a.includes(",")
                      ? "Partial"
                      : "Answered") +
                (p.flags[i] ? " · Flag" : ""),
            ),
          )
          .join(""),
      btn("jump:" + p.index, "Back", "link") + primary("submit", "Submit"),
      clockLine,
    );
    return;
  }
  const i = p.index;
  panel(
    "QUESTION " +
      pad(i + 1) +
      " / 10 · " +
      p.weights[Math.floor(i / 2)] / 2 +
      " MARKS",
    domains[Math.floor(i / 2)],
    item(p, c, log().draftText || ""),
    (i ? ib("jump:" + (i - 1), "ArrowLeft", "Previous question") : "") +
      btn("checkPaper", "Review", "link") +
      (i === 9 ? "" : primary("jump:" + (i + 1), "Next")),
    clockLine,
  );
}
function submit(expired = false) {
  if (!sheet || sheet.time) return;
  sheet.time = Date.now();
  const l = log();
  for (let n = 8; n >= 0; n--) {
    if (l["paper" + n]) {
      l["paper" + (n + 1)] = l["paper" + n];
      l["text" + (n + 1)] = l["text" + n] || "";
      l["comment" + (n + 1)] = l["comment" + n] || "";
    }
  }
  l.paper0 = JSON.stringify(sheet);
  l.text0 = l.examText = l.draftText || "";
  delete l.comment0;
  delete l.draft;
  delete l.draftText;
  screen = "report";
  persist();
  dialog().close();
  prepareQuestion();
  render();
  if (expired) toast("Time ended. Saved answers submitted.");
}
function clock() {
  if (!inExam() || !sheet?.end || sheet.time) return;
  const secs = Math.ceil((sheet.end - Date.now()) / 1000);
  if (secs <= 0) {
    submit(true);
    return;
  }
  if (el("clock"))
    el("clock").textContent =
      Math.floor(secs / 60) + ":" + pad(secs % 60) + " left";
}
setInterval(clock, 500);
function answerQuestion(v: number) {
  if (!sheet || screen !== "question") return;
  const i = sheet.index;
  if (i === 8) {
    const list = sheet.answers[i] ? sheet.answers[i].split(",") : [];
    const k = list.indexOf(String(v));
    if (k >= 0) list.splice(k, 1);
    else if (list.length === 2) {
      toast("Remove a check to change the selection.");
      return;
    } else list.push(String(v));
    sheet.answers[i] = list.sort().join(",");
  } else sheet.answers[i] = String(v);
  storeExam();
  if (i < 2) {
    spotlight(keyParts[v], "Your selection");
    update();
  }
  render(true);
}
function examAction(cmd: string, i: number) {
  if (cmd === "sample") {
    sample = i === 1;
    feedback = course
      ? "Practice includes a guided example. Select Practice."
      : "Torque means turning effect. Select RPM.";
    render(true);
    return;
  }
  if (cmd === "examStart") {
    const l = log(),
      cfg = examConfig();
    const which =
      l.difficulty === "2"
        ? Number(l.assignment)
        : Number(l.examCount || 0) % cases.length;
    if (l.difficulty === "2") {
      delete l.assignment;
      delete l.difficulty;
      delete l.settings;
    }
    l.examCount = String(Number(l.examCount || 0) + 1);
    sheet = paper(which, level, cfg.weights, cfg.min);
    screen = "question";
    delete l.draftText;
  } else if (!sheet || sheet.time) return;
  else if (cmd === "pickAnswer") {
    answerQuestion(i);
    return;
  } else if (cmd === "jump") {
    sheet.index = i;
    screen = "question";
  } else if (cmd === "flag") {
    sheet.flags[sheet.index] = !sheet.flags[sheet.index];
    storeExam();
    render(true);
    return;
  } else if (cmd === "checkPaper") screen = "review";
  else if (cmd === "submit") {
    modal(
      "Submit this attempt?",
      "<p>You won’t be able to edit these answers after submission.</p>" +
        primary("confirmPaper", "Submit answers"),
    );
    return;
  } else if (cmd === "confirmPaper") {
    submit();
    return;
  }
  storeExam();
  prepareQuestion();
  render();
  clock();
}
function historyCards(l: Record<string, string>, teacherId = -1) {
  return Array.from({ length: 10 }, (_, i) => {
    const p = readPaper(l["paper" + i]);
    if (!p) return "";
    const c = cases[p.caseNo];
    return (
      '<details class="reading"><summary>Assessment · ' +
      date(p.time) +
      " · " +
      grade(p, c).reduce((a, x) => a + x.earned, 0) +
      "/100</summary>" +
      report(p, c, l["text" + i] || "", teacherId < 0) +
      (teacherId >= 0
        ? '<label>Instructor feedback<textarea maxlength="600" id="comment' +
          i +
          '">' +
          esc(l["comment" + i]) +
          "</textarea></label>" +
          btn("comment:" + (10 * teacherId + i), "Save feedback", "option")
        : note(l["comment" + i] || "", true)) +
      "</details>"
    );
  }).join("");
}

function progress() {
  const l = log(),
    a = user(),
    queue = schedule([m]);
  const map = course
    ? ["Prediction", ...practiceSkills]
    : [
        "Prediction",
        "Recall0",
        "Recall1",
        "Recall2",
        "Recall3",
        "Assembly",
        "Motion",
        "Speed",
        "Torque",
      ];
  modal(
    "Learning map",
    "<p>" +
      esc(a.name) +
      " · " +
      (l.completed
        ? "Lesson completed"
        : l.page
          ? "Last page " + (1 + Number(l.page))
          : "Lesson not started") +
      "</p>" +
      later() +
      "<h3>Understanding</h3>" +
      map
        .map(
          (k, i) =>
            '<div class="reading row"><b>' +
            (course
              ? ["Prediction", ...practiceSkills]
              : [
                  "Speed ratio",
                  "Ring gear",
                  "Carrier",
                  "Planet gears",
                  "Sun gear",
                  "Assembly",
                  "Movement",
                  "Output speed",
                  "Output torque",
                ])[i] +
            "</b><small>" +
            esc(l[k] || "Not checked") +
            (l[k + "Review"] ? " · Later check " + esc(l[k + "Review"]) : "") +
            "</small></div>",
        )
        .join("") +
      "<p>First results and later-day attempts are recorded separately. Reflections are for instructor review.</p><p>" +
      esc(l.explanation) +
      "</p>" +
      btn("mode:2", "Practice recall", "option") +
      "<h3>Assessment reports</h3>" +
      historyCards(l) +
      "<h3>Review plan</h3>" +
      queue
        .map((q) =>
          option(
            "review:" + cases.indexOf(q.next.c),
            esc(q.skill.name) +
              " · " +
              (q.due ? "Due now" : date(q.date * 86400000)),
          ),
        )
        .join("") +
      (queue.length ? "" : "<p>Finish a case to schedule a follow-up.</p>") +
      "<h3>Cases · " +
      records(a).length +
      "</h3>" +
      records(a)
        .map((r, i) =>
          option(
            "record:" + i,
            date(r.time) +
              " · " +
              (r.practice ? "Practice" : "Assessment") +
              " " +
              score(scenario(r), r.run).total +
              "/100",
          ),
        )
        .join("") +
      btn("export", icon("Download") + " Export my report", "primary"),
  );
}
function profile() {
  modal(
    "Profile & settings",
    profiles()
      .map((p, i) => option("switch:" + i, esc(p.name), p === user()))
      .join("") +
      '<label>New learner<input id="nickname" maxlength="30" placeholder="Nickname"></label>' +
      btn("add", "Add learner", "option") +
      btn("motion", "Reduced motion · " + (motion ? "On" : "Off"), "option") +
      "<p>Use one tab per device. Profiles are stored in this browser at this file location. Export before moving the folder. Local profiles are shared on this device.</p>" +
      btn("remove", "Delete current profile", "link") +
      (multi
        ? '<p><a href="guide.html" target="_blank" rel="noopener">How to use Breakpoint</a></p>'
        : "") +
      '<p><a href="Credits.txt" target="_blank">Credits & licences</a></p>',
  );
}
function teacher() {
  modal(
    "Instructor tools",
    "<p>Present the mechanism, ask a question or prepare a local case. Set the fault before sharing your screen.</p>" +
      select("topic", "Spotlight a component", names, 0) +
      primary("startShow", "Present to class") +
      "<h3>Create an activity</h3>" +
      select(
        "assign",
        "Fault",
        cases.map((c) => c.title),
        config,
      ) +
      select(
        "support",
        "Guidance",
        ["Guided diagnosis", "Challenge diagnosis", "Independent assessment"],
        2,
      ) +
      select(
        "recipient",
        "Local learner",
        profiles().map((p) => p.name),
        profiles().indexOf(user()),
      ) +
      '<details><summary>Assessment timing and marks</summary><label>Time limit in minutes (0 = untimed)<input type="number" id="minutes" value="0" min="0" max="180"></label>' +
      domains
        .map(
          (n, i) =>
            "<label>" +
            n +
            '<input id="weight' +
            i +
            '" type="number" value="' +
            defaults[i] +
            '"></label>',
        )
        .join("") +
      "<small>Weights must total 100. The chosen fault supplies the investigation questions.</small></details>" +
      btn("assign", "Assign activity", "option") +
      "<p>Assignments set a starting case on this device. They do not lock navigation. Students elsewhere can select the same case number.</p><h3>Local learner reports</h3>" +
      profiles()
        .map((p, i) =>
          option(
            "report:" + i,
            esc(p.name) + " · " + records(p).length + " cases",
          ),
        )
        .join(""),
  );
}
function clearInk() {
  annotating = false;
  const c = el("ink") as HTMLCanvasElement;
  c.hidden = true;
  c.width = el("stage").clientWidth;
  c.height = el("stage").clientHeight;
}
const ink = el("ink") as HTMLCanvasElement;
ink.onpointerdown = (e) => {
  ink.setPointerCapture(e.pointerId);
  const ctx = ink.getContext("2d")!;
  ctx.strokeStyle = "#074ab9";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(e.offsetX, e.offsetY);
};
ink.onpointermove = (e) => {
  if (ink.hasPointerCapture(e.pointerId)) {
    const ctx = ink.getContext("2d")!;
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
  }
};
function action(cmd: string, arg = "") {
  const i = Number(arg);
  if (animation) {
    cancelSpread();
    if (cmd === "explode") return;
  }
  if (cmd === "close") {
    dialog().close();
    return;
  }
  if (
    [
      "examStart",
      "sample",
      "flag",
      "jump",
      "checkPaper",
      "submit",
      "confirmPaper",
      "pickAnswer",
    ].includes(cmd)
  ) {
    clock();
    if (inExam()) examAction(cmd, i);
    return;
  }
  if (course && studyAction(cmd, i)) return;
  if (cmd === "comment") {
    const l = profiles()[Math.floor(i / 10)].lessons![m.id];
    l["comment" + (i % 10)] = input("comment" + (i % 10)).value;
    persist();
    el("comment" + (i % 10))
      .parentElement!.querySelector("small")
      ?.remove();
    el("comment" + (i % 10)).insertAdjacentHTML(
      "afterend",
      "<small>Saved</small>",
    );
    return;
  }
  if (cmd === "course") {
    lessonMenu();
    return;
  }
  if (cmd === "demoWord") {
    dialog().close();
    if (mode !== 0) choose(0);
    lesson(i);
    return;
  }
  if (cmd === "placement") {
    modal(
      "Choose a starting point",
      "<p>Which best describes what you can do today?</p>" +
        [
          "I am new to this machine",
          "I can name the main parts",
          "I can calculate results and explain why they change",
        ]
          .map((t, j) => option("recommend:" + j, t))
          .join(""),
    );
    return;
  }
  if (cmd === "recommend") {
    level = i;
    log().level = String(i);
    persist();
    modal(
      "Suggested path",
      "<p>" +
        levels[i] +
        " starts with " +
        pages[[0, 7, 8][i]][0].toLowerCase() +
        ". Switch depth or jump to any chapter.</p>" +
        primary("revisit:" + [0, 7, 8][i], "Begin here") +
        btn("course", "All chapters", "link"),
    );
    return;
  }
  if (cmd === "dictionary") {
    modal(
      "Word guide",
      glossary.map((v, j) => option("word:" + j, v)).join(""),
    );
    return;
  }
  if (cmd === "word") {
    const w = glossary[i];
    modal(
      w[0].toUpperCase() + w.slice(1),
      "<p>" +
        words[w][0] +
        "</p>" +
        note(words[w][1]) +
        btn(
          "demoWord:" +
            ([0, 11].includes(i)
              ? 1
              : [3, 10].includes(i)
                ? 12
                : [4, 5].includes(i)
                  ? 9
                  : i === 6
                    ? 2
                    : 7),
          "Show in the course",
          "option",
        ) +
        btn("dictionary", "All terms", "link") +
        btn("close", "Back", "option"),
    );
    return;
  }
  if (cmd === "drive") {
    example = 1 - example;
    el("demo").innerHTML = diagram(0, example);
    return;
  }
  if (cmd === "trace") {
    trace(i);
    return;
  }
  if (cmd === "component") {
    focusPart(i);
    return;
  }
  if (cmd === "compare") {
    choose(2);
    practice(2);
    return;
  }
  if (cmd === "skip" && mode === 0) {
    rememberSkip(true);
    if (step === 14) choose(2);
    else lesson(step + 1);
    return;
  }
  if (cmd === "moment" && course) {
    moment(i);
    return;
  }
  if (cmd === "lesson" || cmd === "revisit") {
    if (cmd === "lesson" && mode === 0 && i === step + 1 && !dialog().open)
      rememberSkip(false);
    dialog().close();
    if (mode !== 0) choose(0);
    lesson(i);
    return;
  }
  if (["stage", "round", "movement", "calculate"].includes(cmd)) {
    exercise(cmd, i);
    return;
  }
  if (cmd === "how") {
    modal(
      "How to diagnose",
      "<p>Read the complaint. Pick a check to see a simulated observation. Run at least two different checks.</p>" +
        formula("Example", [
          "A light rumble leads you to compare shaft supports.",
          "One support vibrates more. You inspect its rolling track.",
          "The track has pits. Choose the bearing fault and the rolling bearings group.",
          "Simulate service, verify and explain the evidence.",
        ]) +
        btn("close", "Understood", "option"),
    );
    return;
  }
  if (cmd === "home") {
    if (multi && mode < 0) {
      location.href = "study.html";
      return;
    }
    landing();
    return;
  }
  if (cmd === "mode" || cmd === "resume" || cmd === "review") {
    dialog().close();
    choose(
      cmd === "resume"
        ? current()?.practice
          ? 3
          : 4
        : cmd === "review"
          ? 3
          : i,
    );
    if (cmd === "review" && !current()) {
      caseIndex = i;
      render();
    }
    return;
  }
  if (cmd === "overview")
    return modal(
      "What you’ll learn",
      "<p>Start with a motor lifting a load. See how speed and torque change. Trace torque from the sun to the carrier, predict the speed reduction and recognise faults using evidence.</p>" +
        primary("mode:0", "Open lesson"),
    );
  if (cmd === "progress") return progress();
  if (cmd === "profile") return profile();
  if (cmd === "teacher") return teacher();
  if (cmd === "record")
    return modal(
      "Session report",
      review(records(user())[i]) + btn("progress", "All sessions", "link"),
    );
  if (cmd === "export") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(user(), null, 2)], { type: "application/json" }),
    );
    a.download = m.id + "-report.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return;
  }
  if (cmd === "add" || cmd === "switch" || cmd === "delete") {
    try {
      if (cmd === "add") addUser(input("nickname").value);
      else if (cmd === "switch") switchUser(profiles()[i].id);
      else removeUser();
    } catch {
      toast("Choose a unique nickname.");
      return;
    }
    dialog().close();
    landing();
    return;
  }
  if (cmd === "remove")
    return modal(
      "Delete learner?",
      "<p>All local records for " +
        esc(user().name) +
        " will be removed.</p>" +
        btn("delete", "Delete profile", "option"),
    );
  if (cmd === "motion") {
    motion = !motion;
    log().reducedMotion = motion ? "on" : "off";
    persist();
    pause();
    profile();
    tools();
    return;
  }
  if (cmd === "report") {
    const p = profiles()[i];
    modal(
      p.name + " · Report",
      "<p>" +
        esc(p.lessons?.[m.id]?.explanation || "No reflection yet.") +
        "</p>" +
        historyCards(p.lessons?.[m.id] ?? {}, i) +
        records(p)
          .map(
            (r) =>
              "<details><summary>" +
              date(r.time) +
              " · " +
              (r.practice ? "Diagnosis" : "Assessment") +
              "</summary>" +
              review(r) +
              "</details>",
          )
          .join("") +
        btn("teacher", "Back to instructor", "link"),
    );
    return;
  }
  if (cmd === "assign") {
    const recipient = profiles()[+input("recipient").value],
      v = +input("support").value;
    config = +input("assign").value;
    const rec = ((recipient.lessons ??= {})[m.id] ??= {});
    if (v === 2) {
      const cfg = configure();
      if (!cfg) {
        const prompt = el("minutes").closest("details")!;
        prompt.open = true;
        prompt.querySelector(".notice")?.remove();
        prompt.insertAdjacentHTML(
          "afterbegin",
          note(
            "Choose 0–180 minutes and five positive whole numbers adding to 100.",
          ),
        );
        prompt.scrollIntoView({ block: "nearest" });
        return;
      }
      rec.settings = cfg;
    }
    rec.assignment = String(config);
    rec.difficulty = String(v);
    persist();
    dialog().close();
    landing();
    toast("Assigned case " + pad(config + 1) + " to " + recipient.name);
    return;
  }
  if (cmd === "startShow") {
    const topic = +input("topic").value;
    dialog().close();
    choose(1);
    teaching = true;
    document.body.classList.add("present");
    s.view = 3;
    s.amount = 0;
    s.guide = true;
    s.rear = topic === 3;
    spotlight(keyParts[topic], names[topic], cues[topic]);
    update(true);
    tools();
    return;
  }
  if (cmd === "present") {
    choose(1);
    return;
  }
  if (cmd === "ask") {
    pause();
    modal(
      "Ask the class",
      questions.map((q, j) => option("question:" + j, q[0])).join(""),
    );
    return;
  }
  if (cmd === "question") {
    dialog().close();
    prompt = i;
    reveal = false;
  }
  if (cmd === "dismiss") prompt = -1;
  if (cmd === "dismiss" || cmd === "question") update();
  if (cmd === "reveal") reveal = !reveal;
  if (cmd === "ink") {
    pause();
    if (!annotating && ink.width !== el("stage").clientWidth) clearInk();
    annotating = !annotating;
    ink.hidden = !annotating;
  }
  if (cmd === "erase") clearInk();

  if (cmd === "predict" && !done) {
    done = i === 1;
    feedback = done
      ? answer
      : i === 0
        ? "The carrier moves more slowly than the sun. Divide by the reduction ratio."
        : "Nine turns would increase speed. With the ring fixed, this gear train reduces speed.";
    if (!done) miss = true;
    else result("Prediction");
    render();
    return;
  }
  if (cmd === "reflect") {
    if (!reason.trim()) {
      toast("Write your explanation first.");
      return;
    }
    done = true;
    feedback = answer;
    rememberSkip(false);
    delete log().reflectionDraft;
    log().explanation = reason.trim();
    log().completed = log().Prediction ? "yes" : "";
    persist();
    render();
    return;
  }
  if (cmd === "play" || cmd === "one" || cmd === "three") {
    if (s.playing && cmd === "play") pause();
    else {
      if (s.amount) {
        s.amount = 0;
        s.view = 3;
        update(true);
      }
      if (
        cmd === "three" ||
        (mode === 0 && step === 10 && s.angle >= 3 * tau)
      ) {
        s.angle = 0;
        update();
      }
      if (motion) {
        s.angle += cmd === "three" ? 3 * tau : cmd === "one" ? tau : tau / 12;
        if (mode === 0 && step === 10) s.angle = Math.min(s.angle, 3 * tau);
        pause();
        update();
        tick();
      } else
        play(
          mode === 0 && step === 10
            ? Math.min(
                3 * tau,
                cmd === "play"
                  ? Infinity
                  : s.angle + tau * (cmd === "three" ? 3 : 1),
              )
            : cmd === "play"
              ? Infinity
              : s.angle + tau * (cmd === "three" ? 3 : 1),
        );
    }
  }
  if (cmd === "slow") {
    s.slow = !s.slow;
    if (course) update();
    if (el("rate")) el("rate").textContent = s.slow ? "1/40" : "1/10";
  }
  if (cmd === "explode") {
    spreadTo(s.amount ? 0 : 1);
    return;
  }
  if (cmd === "view") {
    pause();
    s.view = i;
    s.amount = s.view === 4 ? 1 : 0;
    if (s.view !== 3) s.flow = false;
    s.solo = false;
    update(true);
  }
  if (cmd === "part") {
    inspect(i);
    return;
  }
  if (cmd === "clear") {
    s.solo = false;
    selected = 0;
    spotlight(0, "");
    update(true);
    render();
    return;
  }
  if (cmd === "solo") {
    pause();
    s.solo = !s.solo;
    update(true);
    render();
    return;
  }
  if (cmd === "flow") {
    s.flow = !s.flow;
    if (s.flow && s.view !== 3) {
      s.view = 3;
      s.amount = 0;
      s.solo = false;
      update(true);
    }
    update();
  }
  if (cmd === "zoom") zoom(i ? 1.2 : 1 / 1.2);
  if (cmd === "full") {
    document.body.classList.toggle("full");
    clearInk();
  }
  if (cmd === "sheet") {
    document.body.classList.toggle("expanded");
    update();
  }
  if (cmd === "reset") home();
  if (cmd === "practice") {
    practice(i);
    return;
  }
  if (cmd === "hint") {
    miss = true;
    feedback = tab === 0 ? challenges[quiz].h : buildHints[build];
    render();
    return;
  }
  if (cmd === "place") {
    place(i);
    return;
  }
  if (cmd === "recall") {
    recallPart(i);
    return;
  }
  if (cmd === "retry") {
    if (quiz === 3) practice(1);
    else {
      quiz++;
      miss = done = false;
      feedback = "";
      spotlight(0, "");
      update();
      render();
    }
    return;
  }
  if (cmd === "condition" || cmd === "fault") {
    s.fault = cmd === "fault" ? !!i : !s.fault;
    update();
    render();
    return;
  }
  if (cmd === "begin") {
    startCase();
    return;
  }
  if (cmd === "again") {
    choose(mode);
    return;
  }
  if (cmd === "abandon") {
    modal(
      "Discard this attempt?",
      "<p>The current evidence and notes will be lost. Completed reports stay saved.</p>" +
        btn("discard", "Discard attempt", "option"),
    );
    return;
  }
  if (cmd === "discard") {
    clearCaseDraft();
    delete user().current;
    persist();
    dialog().close();
    choose(mode);
    return;
  }
  if (
    [
      "test",
      "casehint",
      "tests",
      "diagnose",
      "repair",
      "verify",
      "finish",
    ].includes(cmd)
  ) {
    caseAction(cmd, arg);
    return;
  }
  if (mode >= 0) tools();
}
s.pick = (id) => {
  cancelSpread();
  if (mode < 0) return;
  if (course && mode === 2) {
    if (tab === 0 && stage > 0) {
      const k = topicIndex(id);
      if (k >= 0) trySkill(String(k));
      else toast("Choose one of the named parts.");
    }
    return;
  }
  if (inExam()) {
    clock();
    if (sheet && sheet.index < 2 && screen === "question") {
      const k = course
        ? topicIndex(id)
        : keyParts.indexOf([135, 161].includes(id) ? 109 : id);
      if (k >= 0) answerQuestion(k);
      else toast("Choose a listed component.");
    }
    return;
  }
  if (mode === 2 && stage === 0) return;
  if (mode === 2 && tab === 1 && !done) {
    const g = [108, 110, 136, 162].includes(id)
      ? 0
      : [109, 135, 161].includes(id)
        ? 1
        : id === 107
          ? 2
          : 3;
    if (g >= build) place(g);
    return;
  }
  if (mode === 2 && tab === 0) {
    recallPart(id);
    return;
  }
  if (mode === 1 && !teaching) {
    inspect(id);
    return;
  }
  if (mode === 0 || mode === 2) return;
  const p = parts[id - 1];
  spotlight(id, p.name);
  if (mode >= 3 && current() && phase === 1 && el("service")) {
    service = m.parts.findIndex((x) => x.key === p.group);
    rememberGroup();
    input("service").value = String(service + 1);
    el("service").scrollIntoView({ block: "nearest" });
  }
  update();
};
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-do]");
  if (!b) return;
  const [cmd, arg] = b.dataset.do!.split(":");
  action(cmd, arg);
});
document.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement,
    n = +t.value,
    a = current();
  if (t.id === "studyValue" && course) {
    const [, k, x, y] = course.t.rate;
    el("studyOutput").textContent =
      n + " " + x + " × " + k + " = " + n * k + " " + y;
  }
  if (t.id === "demoValue") {
    example = n;
    const temp = document.createElement("div");
    temp.innerHTML = diagram(step, n);
    for (const tag of ["svg", "output"])
      el("demo").querySelector(tag)!.replaceWith(temp.querySelector(tag)!);
  }
  if (
    inExam() &&
    sheet &&
    !sheet.time &&
    sheet.end &&
    Date.now() >= sheet.end
  ) {
    clock();
    return;
  }
  if (t.id === "numeric" && sheet && !sheet.time) {
    sheet.answers[sheet.index] = t.value.trim();
    const invalid = !!t.value.trim() && !validNumber(t.value.trim());
    t.setAttribute("aria-invalid", String(invalid));
    el("numberWarning").hidden = !invalid;
    storeExam();
  }
  if (t.id === "examReason" && sheet && !sheet.time) {
    log().draftText = t.value;
    persist();
  }
  if (t.id === "search") {
    query = t.value;
    el("list").innerHTML = list();
  }
  if (t.id === "reason") {
    reason = t.value;
    log().reflectionDraft = reason;
    persist();
    if (done) {
      done = false;
      feedback = "";
      el("foot").querySelector('[data-do="mode:2"]')?.remove();
      el("body").querySelector(".notice")?.remove();
    }
  }
  if (t.id === "spread") {
    pause();
    cancelAnimationFrame(animation);
    animation = 0;
    s.amount = n / 100;
    s.flow = false;
    s.view = n ? 4 : 2;
    update(true);
    el("controls").querySelector('[data-do="explode"]')!.innerHTML =
      icon("Layers") + (n ? " Assemble" : " Explode");
  }
  if (t.id === "rpm") {
    s.rpm = n;
    el("inrpm").textContent = n + " rpm";
    el("outrpm").textContent = n / 3 + " rpm";
    calc();
  }
  if (t.id === "crank") {
    pause();
    s.angle = (n * tau) / 360;
    update();
    tools();
  }
  if (a && t.id === "notes") {
    a.notes = t.value;
    persist();
  }
  if (a && t.id === "explain") {
    a.answer = t.value;
    persist();
  }
});
document.addEventListener("change", (e) => {
  const t = e.target as HTMLSelectElement,
    n = +t.value,
    a = current();
  if (t.id === "pathway" || t.id === "examLevel") {
    level = n;
    log().level = String(n);
    persist();
    if (mode === 0) render();
  }
  if (t.id === "level") {
    if (course && mode === 2) {
      level = n;
      log().level = String(n);
      persist();
      practice(tab, stage);
      return;
    }
    level = n;
    log().level = String(n);
    persist();
    render();
  }
  if (t.id === "teeth") calc();
  if (t.id === "faultLesson" && course) showFault(n);
  if (t.id === "case") {
    caseIndex = n;
    render();
  }
  if (t.id === "difficulty") challenge = n;
  if (t.id === "group") {
    group = n;
    el("list").innerHTML = list();
  }
  if (t.id === "service") {
    service = n - 1;
    rememberGroup();
    spotlight(0, "");
    update();
  }
  if (a && t.id === "cause") {
    a.diagnosis = n ? t.selectedOptions[0].text : "";
    persist();
  }
  if (a && t.id === "confidence") {
    a.confidence = n ? t.selectedOptions[0].text : "";
    persist();
  }
  if (t.id === "spread") tools();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !dialog().open) {
    if (teaching) choose(1);
    else if (mode >= 0) {
      document.body.classList.remove("full", "expanded");
      tools();
    }
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pause();
    if (mode >= 0) tools();
  }
});
let y = 0;
el("grip").onpointerdown = (e) => {
  y = e.clientY;
  el("grip").setPointerCapture(e.pointerId);
};
el("grip").onpointerup = (e) => {
  if (Math.abs(y - e.clientY) > 24) {
    document.body.classList.toggle("expanded", y > e.clientY);
    el("grip").onclick = (ev) => {
      ev.stopPropagation();
      el("grip").onclick = null;
    };
    setTimeout(() => (el("grip").onclick = null), 250);
  }
};
if (multi && new URLSearchParams(location.search).get("mode") === "diagnose")
  choose(3);
else if (
  location.hash === "#gearbox" ||
  (multi && new URLSearchParams(location.search).get("mode") === "explore")
)
  choose(1);
else landing();
