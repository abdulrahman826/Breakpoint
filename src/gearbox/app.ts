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
import {
  scene as s,
  home,
  update,
  play,
  pause,
  zoom,
  live,
  views,
  parts,
  keyParts,
} from "./scene";
import {
  topics,
  names,
  cues,
  steps,
  predict,
  answer,
  challenges,
  buildOrder,
  buildHints,
  questions,
} from "./content";
const m = window.catalog[0],
  cases = m.cases,
  tau = 2 * Math.PI;
const modes = ["Learn", "Explore", "Practice", "Diagnose", "Assess"],
  icons: Icon[] = ["BookOpen", "Box", "Target", "Stethoscope", "ClipboardList"];
const levels = ["Beginner", "Intermediate", "Advanced"];
const log = () => ((user().lessons ??= {}).gearbox ??= {});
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
  motion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let previousView = 2,
  previousAmount = 0;
const current = () => user().current;
const persist = () => {
  if (!save()) toast("Session only. Export the profile before closing.");
};
function bar() {
  el("bar").innerHTML =
    btn("home", brand, "brand", "Breakpoint home") +
    (mode < 0
      ? '<span class="subbrand">Engineering lab</span>'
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
  teaching = false;
  reset();
  bar();
  document.body.className = "landing";
  const l = log(),
    resume = Number(l.step) || 0;
  const assigned = l.assignment !== undefined;
  const next = current()
    ? primary("resume", "Resume case")
    : assigned
      ? primary(
          l.difficulty === "2" ? "mode:4" : "mode:3",
          "Open assigned case " + pad(Number(l.assignment) + 1),
        )
      : l.completed
        ? primary("mode:2", "Practice recall")
        : primary("mode:0", l.step ? "Continue lesson" : "Start learning");
  const queue = schedule([m])[0];
  el("home").innerHTML =
    '<div class="intro"><div class="eyebrow"><i></i> POWER TRANSMISSION</div><h1>Planetary gearbox</h1><p>How does this gear train slow the output shaft and increase torque?</p><div class="meta">' +
    icon("Box") +
    "186 parts <em></em>" +
    icon("BookOpen") +
    "7 steps <em></em>" +
    icon("Stethoscope") +
    '5 cases</div><div class="row">' +
    next +
    btn("mode:1", "Explore freely " + icon("ArrowUpRight"), "link") +
    "</div>" +
    (!assigned && !current() && l.step && !l.completed
      ? "<small>Resume at step " +
        (resume + 1) +
        " · " +
        steps[resume] +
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
              "Follow the power path",
              "Inspect every part",
              "Recall and assemble",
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
  s.view = 4;
  s.amount = 1;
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
    lesson(Math.min(6, Number(log().step) || 0));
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
    practice(0);
    return;
  }
  if (i >= 3) {
    const a = current();
    phase = a
      ? a.run.verified
        ? 3
        : a.run.step
          ? 2
          : a.confidence
            ? 1
            : 0
      : 0;
    service = -1;
    summary = undefined;
    caseIndex = Number(log().assignment || 0);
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
  el("foot").innerHTML = foot;
  el("foot").hidden = !foot;
}
function tools() {
  const locked = mode >= 3 && !!current() && !summary;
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
    " Planetary gearbox</small><span>" +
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
      (!locked && mode !== 2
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
      ? '<div class="seg views">' + buttons(views, "view", s.view) + "</div>"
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
    live && s.build < 0
      ? viewsBar +
        '<div class="dock">' +
        (!s.solo ? playback : "") +
        (s.solo
          ? btn("solo", icon("Boxes") + " Restore assembly")
          : mode === 0
            ? btn("one", icon("Repeat2") + " One turn") +
              '<output id="angle"></output>'
            : mode === 2 && tab === 2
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
function lesson(n: number) {
  reset();
  step = n;
  log().step = String(n);
  persist();
  reason = log().explanation || "";
  s.guide = true;
  s.view = 3;
  if (n < 4) {
    spotlight(keyParts[n], names[n], cues[n]);
    s.angle = n === 1 ? 0.65 : 0;
    if (n === 3) s.rear = true;
  }
  if (n === 5) s.flow = true;
  update(true);
  render();
}
function learnPanel() {
  const [title, ...copy] = topics[step];
  let body =
    select("level", "Explanation level", levels, level) +
    '<p class="lead">' +
    copy[level] +
    "</p>";
  let next = primary(
    "lesson:" + (step + 1),
    "Next · " + (steps[step + 1] || ""),
  );
  if (step < 4) {
    body +=
      '<div class="route">' +
      names
        .map((n, i) =>
          btn(
            "lesson:" + i,
            "<b>" +
              pad(i + 1) +
              "</b><span>" +
              n +
              "<small>" +
              cues[i] +
              "</small></span>" +
              icon(i === step ? "LocateFixed" : "ChevronRight", 17),
            i === step ? "chosen" : "",
          ),
        )
        .join("") +
      "</div>";
    if (live)
      body += btn("one", icon("Play") + " Watch one input turn", "link");
  } else if (step === 4) {
    body +=
      predict
        .map((v, i) => option("predict:" + i, v, done && i === 1))
        .join("") + note(feedback, done);
    if (!done) next = "";
  } else if (step === 5) {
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
  } else {
    body +=
      '<label>Your explanation<textarea id="reason" maxlength="700" rows="4">' +
      esc(reason) +
      "</textarea></label>" +
      btn("reflect", "Save and compare", "option") +
      note(feedback, done);
    next = done ? primary("mode:2", "Start practice") : "";
  }
  panel(
    "LESSON &nbsp; / &nbsp; " + pad(step + 1) + " OF 07",
    title,
    body,
    (step ? ib("lesson:" + (step - 1), "ArrowLeft", "Previous step") : "") +
      next,
    '<div class="steps">' +
      steps
        .map((v, i) => btn("lesson:" + i, "", i <= step ? "filled" : "", v))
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
        (!group || p.group === "group_" + (group - 1)) &&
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
    "EXPLORE &nbsp; / &nbsp; 186 PARTS",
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
    '<a href="gearbox.html" class="link">' +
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
function practice(i: number) {
  reset();
  tab = i;
  quiz = build = 0;
  s.view = 3;
  if (i === 1) {
    s.build = 0;
    s.view = 3;
  }
  if (i === 2) {
    s.compare = true;
    s.rpm = 120;
  }
  update(true);
  render();
}

function practicePanel() {
  let body = "",
    foot = "";
  if (tab === 0) {
    body =
      "<h3>" +
      challenges[quiz].q +
      "</h3><p>Pick the part on the unlabelled model or choose its name.</p>" +
      [3, 1, 0, 2]
        .map((i) =>
          option(
            "recall:" + keyParts[i],
            names[i],
            done && keyParts[i] === challenges[quiz].id,
          ),
        )
        .join("") +
      note(feedback, done);
    foot = done
      ? primary("retry", quiz === 3 ? "Build the train" : "Next question")
      : btn("hint", icon("Lightbulb") + " Get a hint", "link");
  } else if (tab === 1) {
    body =
      "<p>Fit each group into position. Select a group on the model or choose a name below.</p><small>" +
      build +
      " of 4 groups fitted</small>" +
      [2, 3, 0, 1]
        .filter((i) => i >= build)
        .map((i) => option("place:" + i, buildOrder[i]))
        .join("") +
      note(feedback, done) +
      '<p class="fine">Simplified fit exercise with preassembled pins. It omits retainers, tools and clearances.</p>';
    foot = done
      ? primary("practice:2", "Compare conditions")
      : btn("hint", "Show a clue", "link");
  } else {
    body =
      '<h3>Locate a repeating knock</h3><p>Watch the mark on the fixed ring as each planet passes. Press Play. The pulse represents a knock at this location.</p><div class="seg">' +
      buttons(["Healthy", "Chipped tooth"], "fault", Number(s.fault)) +
      '</div><div class="signal" id="impact"></div><p>' +
      (s.fault
        ? "A chip at a fixed point produces an impact there for each passing planet."
        : "Each planet passes the same point smoothly. Switch to a chipped tooth to compare.") +
      "</p><small>Illustrative impact overlay. Gear geometry is unchanged.</small>";
    foot = primary("mode:3", "Try diagnosis");
  }
  panel(
    tab === 0 ? "RECALL &nbsp; / &nbsp; " + (quiz + 1) + " OF 4" : "PRACTICE",
    ["Find the part", "Fit the gear train", "Compare conditions"][tab],
    body,
    foot,
    '<div class="seg">' +
      buttons(["Recall", "Assemble", "Compare"], "practice", tab) +
      "</div>",
  );
}
function result(key: string) {
  const l = log();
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
    result("Recall" + quiz);
    update();
  } else {
    feedback = "Try again. " + q.h;
    miss = true;
  }
  render();
}
function place(i: number) {
  if (i !== build) {
    feedback = buildHints[build];
    miss = true;
  } else {
    s.build = ++build;
    done = build === 4;
    feedback = done
      ? "All four groups fit. Now watch how they move together."
      : buildOrder[i] + " fitted.";
    if (done) {
      result("Assembly");
      s.build = -1;
    }
    update(true);
  }
  render();
}
const scenario = (a: Attempt) => cases.find((c) => c.id === a.scenario)!;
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
  if (!a) {
    const assignment = log().assignment !== undefined;
    const intro = practice
      ? "Choose a case, collect evidence and test your diagnosis. You can ask for a hint."
      : "Solve the case without hints or fault highlights. The test strategy score and repair attempts are shown separately.";
    panel(
      practice ? "DIAGNOSE" : "ASSESS",
      practice ? "Investigate a fault" : "Independent assessment",
      '<p class="lead">' +
        intro +
        "</p>" +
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
      "<h3>Choose a check</h3>" +
      c.tests
        .map((t) =>
          btn(
            "test:" + t.id,
            esc(t.label) +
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
      "<p>Service applied. Repeat the reference check to confirm the result.</p>" +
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
  if (cmd === "tests") phase = 0;
  if (cmd === "diagnose" && a.run.log.length >= 2) phase = 1;
  if (cmd === "repair") {
    if (!a.confidence || service < 0 || !a.diagnosis) {
      toast("Choose a cause, group and confidence.");
      return;
    }
    if (a.diagnosis !== c.title) {
      a.mistakes.push(a.diagnosis);
      feedback = "The proposed repair failed. Revisit your evidence.";
    } else {
      a.run = repair(c, a.run, "service", m.parts[service].key);
      if (a.run.step) phase = 2;
      else feedback = "The proposed repair failed. Revisit your evidence.";
    }
  }
  if (cmd === "verify") {
    a.run = repair(c, a.run, "verify");
    if (a.run.verified) phase = 3;
  }
  if (cmd === "finish" && a.run.verified) {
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
function progress() {
  const l = log(),
    a = user(),
    queue = schedule([m]);
  const map = [
    "Prediction",
    "Recall0",
    "Recall1",
    "Recall2",
    "Recall3",
    "Assembly",
  ];
  modal(
    "Learning map",
    "<p>" +
      esc(a.name) +
      " · " +
      (l.completed
        ? "Lesson completed"
        : l.step
          ? "Last lesson step " + (1 + Number(l.step))
          : "Lesson not started") +
      "</p><h3>Understanding</h3>" +
      map
        .map(
          (k, i) =>
            '<div class="reading row"><b>' +
            [
              "Speed ratio",
              "Ring gear",
              "Carrier",
              "Planet gears",
              "Sun gear",
              "Assembly",
            ][i] +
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
      a.records.length +
      "</h3>" +
      a.records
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
      btn("assign", "Assign case", "option") +
      "<p>Assignments set a starting case on this device. They do not lock navigation. Students elsewhere can select the same case number.</p><h3>Local learner reports</h3>" +
      profiles()
        .map((p, i) =>
          option(
            "report:" + i,
            esc(p.name) + " · " + p.records.length + " cases",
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
  if (cmd === "home") {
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
      "<p>Start with four key parts. Trace torque from the sun to the carrier, predict the speed reduction and recognise faults using evidence.</p>" +
        primary("mode:0", "Open lesson"),
    );
  if (cmd === "progress") return progress();
  if (cmd === "profile") return profile();
  if (cmd === "teacher") return teacher();
  if (cmd === "record")
    return modal(
      "Session report",
      review(user().records[i]) + btn("progress", "All sessions", "link"),
    );
  if (cmd === "export") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(user(), null, 2)], { type: "application/json" }),
    );
    a.download = "gearbox-report.json";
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
        esc(p.lessons?.gearbox?.explanation || "No reflection yet.") +
        "</p>" +
        p.records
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
    const rec = ((recipient.lessons ??= {}).gearbox ??= {});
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
  if (cmd === "lesson") {
    lesson(i);
    return;
  }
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
      if (cmd === "three" || (mode === 0 && step === 5 && s.angle >= 3 * tau)) {
        s.angle = 0;
        update();
      }
      if (motion) {
        s.angle += cmd === "three" ? 3 * tau : cmd === "one" ? tau : tau / 12;
        if (mode === 0 && step === 5) s.angle = Math.min(s.angle, 3 * tau);
        pause();
        update();
        tick();
      } else
        play(
          mode === 0 && step === 5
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
  if ((mode === 0 && step >= 4) || mode === 2) return;
  const p = parts[id - 1];
  spotlight(id, p.name);
  if (mode >= 3 && current() && phase === 1 && el("service")) {
    service = m.parts.findIndex((x) => x.key === p.group);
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
  if (t.id === "search") {
    query = t.value;
    el("list").innerHTML = list();
  }
  if (t.id === "reason") {
    reason = t.value;
    if (done) {
      done = false;
      el("foot").hidden = true;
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
  if (t.id === "level") {
    level = n;
    log().level = String(n);
    persist();
    render();
  }
  if (t.id === "teeth") calc();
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
if (location.hash === "#gearbox") choose(1);
else landing();
