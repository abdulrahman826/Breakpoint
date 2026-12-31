import { btn, esc, icon, date } from "../ui";
import type { Scenario } from "../engine";
import { pages, faults, inspections } from "./course";
import { courseQuestions, material } from "../academy/material";
const machine = window.catalog[0],
  subject = machine.id === "gearbox" ? undefined : material(machine);
export const domains = [
  "Identify parts",
  "Explain concepts",
  subject ? "Predict changes" : "Predict motion",
  "Calculate",
  "Investigate",
];
export const defaults = [15, 20, 20, 20, 25];
export type Paper = {
  index: number;
  caseNo: number;
  answers: string[];
  flags: boolean[];
  end: number;
  weights: number[];
  level: number;
  time: number;
};
export function paper(
  caseNo: number,
  level: number,
  weights = defaults,
  minutes = 0,
): Paper {
  return {
    index: 0,
    caseNo,
    answers: Array(10).fill(""),
    flags: Array(10).fill(false),
    end: minutes ? Date.now() + minutes * 60000 : 0,
    weights,
    level,
    time: 0,
  };
}
export function readPaper(raw?: string): Paper | undefined {
  if (!raw) return;
  try {
    const p = JSON.parse(raw);
    if (
      [0, 1, 2, 3, 4].includes(p.caseNo) &&
      [0, 1, 2].includes(p.level) &&
      Number.isInteger(p.index) &&
      p.index >= 0 &&
      p.index < 10 &&
      Number.isFinite(p.time) &&
      Number.isFinite(p.end) &&
      p.answers.length === 10 &&
      p.answers.every((v: unknown) => typeof v === "string") &&
      p.flags.length === 10 &&
      p.flags.every((v: unknown) => typeof v === "boolean") &&
      p.weights.length === 5 &&
      p.weights.every((v: number) => Number.isInteger(v) && v >= 1) &&
      p.weights.reduce((n: number, x: number) => n + x, 0) === 100
    )
      return p;
  } catch {
    return;
  }
}
export function questionsFor(p: Paper, c: Scenario) {
  if (subject) return courseQuestions(machine, c, p.level);
  const part = ["Sun gear", "Planet gears", "Ring gear", "Carrier"];
  const input = [600, 1200, 1500][p.level];
  const checks = c.tests.map((_, j) => (j + p.caseNo + 1) % 4);
  const causeOrder = [2, 4, 1, 0, 3];
  const q = (
    text: string,
    options: string[],
    correct: string,
    why: string,
    page: number,
    unit = "",
  ) => ({ text, options, correct, why, page, unit });
  const qs = [
    q(
      "Which part has teeth on the inside and stays still?",
      part,
      "2",
      "The ring surrounds the planets and is held by the housing.",
      5,
    ),
    q(
      "Which part connects the planet pins to the output?",
      part,
      "3",
      "The carrier collects the movement of the pins.",
      6,
    ),
    q(
      "What does torque describe?",
      [
        "Turns per minute",
        "The turning effect of a force",
        "The number of gear teeth",
      ],
      "1",
      "A longer handle increases the turning effect of the same sideways push.",
      1,
    ),
    q(
      "What sets this fixed-ring reduction?",
      [
        "The number of planets",
        "The ring and sun tooth counts",
        "The length of the shaft",
      ],
      "1",
      "For this configuration the ratio is 1 + ring teeth ÷ sun teeth.",
      8,
    ),
    q(
      "The sun turns clockwise. Viewed from the same side, which way does the carrier turn?",
      ["Clockwise", "It stays still", "Anticlockwise"],
      "0",
      "The carrier follows the sun more slowly in the same direction.",
      7,
    ),
    q(
      "A small external gear with 10 teeth turns six times against a 30-tooth external gear on a fixed shaft. How many turns does the large gear make?",
      ["Six", "Eighteen", "Two"],
      "2",
      "Six turns move 60 teeth. The large wheel needs 30 teeth per turn, so 60 ÷ 30 = 2.",
      2,
    ),
    q(
      "The sun turns at " +
        input +
        " rpm. The ring is fixed. With a 3:1 reduction, what is the output speed?",
      [],
      String(input / 3),
      input + " ÷ 3 = " + input / 3 + " rpm.",
      9,
      "rpm",
    ),
    p.level === 0
      ? q(
          "The ring has 96 teeth and the sun has 48. Enter the reduction as a single number with the ring fixed.",
          [],
          "3",
          "1 + 96 ÷ 48 = 3.",
          8,
          "ratio",
        )
      : p.level === 1
        ? q(
            "Input torque is 8 N·m and reduction is 3:1. Ignore losses. What is output torque?",
            [],
            "24",
            "Ideal torque is 8 × 3 = 24 N·m.",
            9,
            "N·m",
          )
        : q(
            "With 80% efficiency, 10 N·m input and 3:1 reduction, what torque reaches the output?",
            [],
            "24",
            "10 × 3 × 0.80 = 24 N·m.",
            9,
            "N·m",
          ),
    q(
      "Choose the two checks most useful for this complaint.",
      checks.map((j) => c.tests[j].label),
      checks
        .map((j, i) => (c.tests[j].informative ? i : -1))
        .filter((i) => i >= 0)
        .join(","),
      faults[p.caseNo][2],
      13,
    ),
    q(
      "Which fault best explains both observations?",
      causeOrder.map((i) => window.catalog[0].cases[i].title),
      String(causeOrder.indexOf(p.caseNo)),
      c.cause || faults[p.caseNo][1],
      13,
    ),
  ];
  if (p.level > 0) {
    qs[0] = q(
      "Pick the member that supplies reaction torque through the housing.",
      part,
      "2",
      "The fixed ring is attached to the housing and resists rotation.",
      5,
    );
    qs[1] = q(
      "Which member transmits the orbital motion to the output shaft?",
      part,
      "3",
      "The carrier links the planet pins to the output shaft.",
      6,
    );
    qs[2] = q(
      "A sideways force of 20 N acts 0.4 m from a pivot. What torque does it produce?",
      ["50 N·m", "8 N·m", "20 N·m"],
      "1",
      "Perpendicular force times distance gives 20 × 0.4 = 8 N·m.",
      1,
    );
    qs[3] = q(
      "What is the main benefit of multiple planets for the same sun and ring tooth counts?",
      [
        "Greater speed reduction",
        "Sharing the tooth load",
        "Reversing the output",
      ],
      "1",
      "Multiple gears share the transmitted load. Tooth counts set this reduction.",
      8,
    );
  }
  if (p.level === 2) {
    qs[4] = q(
      "With the carrier fixed instead of the ring, what is the ring speed for a sun speed of +600 rpm? Use 48 sun teeth and 96 ring teeth.",
      ["−300 rpm", "+300 rpm", "−1200 rpm"],
      "0",
      "With zero carrier speed, the ring speed is −600 × 48/96.",
      8,
    );
    qs[5] = q(
      "For the original fixed ring and an input of +900 rpm, how fast does a planet spin relative to the carrier? Use 48 sun and 24 planet teeth.",
      ["+300 rpm", "−900 rpm", "−1200 rpm"],
      "2",
      "Subtract carrier speed first. Relative spin is −(48/24) × (900 − 300) = −1200 rpm.",
      4,
    );
  }
  return qs;
}
export const validNumber = (s: string) => /^\d+(\.\d+)?$/.test(s);
export function grade(p: Paper, c: Scenario) {
  const qs = questionsFor(p, c);
  return qs.map((q, i) => {
    const a = p.answers[i],
      max = p.weights[Math.floor(i / 2)] / 2;
    const credit =
      i === 8
        ? new Set(
            a.split(",").filter((v) => v && q.correct.split(",").includes(v)),
          ).size / 2
        : q.options.length
          ? Number(a === q.correct)
          : Number(validNumber(a) && +a === +q.correct);
    return { max, earned: max * credit };
  });
}
export function report(p: Paper, c: Scenario, reason: string, links = true) {
  const marks = grade(p, c),
    qs = questionsFor(p, c);
  const total = marks.reduce((a, b) => a + b.earned, 0);
  const rows = domains.map((name, i) => ({
    name,
    score: marks[i * 2].earned + marks[i * 2 + 1].earned,
    max: p.weights[i],
    page: qs[i * 2 + (marks[i * 2].earned === marks[i * 2].max ? 1 : 0)].page,
  }));
  const revision = rows
    .filter((r) => r.score < r.max)
    .sort((a, b) => a.score / a.max - b.score / b.max);
  return (
    '<div class="score"><strong>' +
    total +
    " / 100</strong><small>" +
    date(p.time) +
    "</small></div>" +
    rows
      .map(
        (r) =>
          '<div class="row band">' +
          r.name +
          '<progress value="' +
          r.score +
          '" max="' +
          r.max +
          '"></progress><b>' +
          r.score +
          " / " +
          r.max +
          "</b></div>",
      )
      .join("") +
    (rows.some((r) => r.score === r.max)
      ? "<h3>Strengths this time</h3><p>" +
        rows
          .filter((r) => r.score === r.max)
          .map((r) => r.name)
          .join(" · ") +
        "</p>"
      : "") +
    "<h3>What to practise</h3>" +
    (revision.length
      ? revision
          .map((r) =>
            links
              ? btn(
                  "revisit:" + r.page,
                  (subject?.pages ?? pages)[r.page][0] + icon("ChevronRight"),
                  "option",
                )
              : "<p>" + esc(r.name) + "</p>",
          )
          .join("")
      : "<p>Try a new case tomorrow without hints.</p>") +
    "<h3>Your answers</h3>" +
    qs
      .map((q, i) => {
        const name = (v: string) =>
          !v
            ? "Unanswered"
            : q.options.length
              ? v
                  .split(",")
                  .map((j) => esc(q.options[+j]))
                  .join(" + ")
              : esc(v) + " " + q.unit;
        return (
          '<details class="reading"><summary>' +
          (i + 1) +
          ". " +
          esc(q.text) +
          " · " +
          marks[i].earned +
          "/" +
          marks[i].max +
          "</summary><p>Your answer · " +
          name(p.answers[i]) +
          "</p><p>Expected · " +
          name(q.correct) +
          "</p><p>" +
          esc(q.why) +
          "</p></details>"
        );
      })
      .join("") +
    "<h3>Written explanation</h3><p>" +
    esc(reason || "No explanation supplied.") +
    "</p><small>For instructor review. No automatic marks.</small>"
  );
}
export function item(p: Paper, c: Scenario, reason: string) {
  const i = p.index,
    q = questionsFor(p, c)[i],
    a = p.answers[i];
  let html =
    i >= 8 ? '<article class="problem">' + esc(c.complaint) + "</article>" : "";
  if (i === 9)
    html += c.tests
      .filter((t) => t.informative)
      .map((t) => '<p class="reading">' + esc(t.faulty) + "</p>")
      .join("");
  html += "<h3>" + esc(q.text) + "</h3>";
  if (i < 2)
    html += subject
      ? "<p>Choose a name. Separately modelled parts can also be selected in 3D.</p>"
      : "<p>Select the part on the model or choose a name.</p>";
  if (i === 8)
    html +=
      "<p>Choose two. Select again to remove a check. Each relevant check earns half the marks.</p>";
  if (q.options.length)
    html += q.options
      .map((v, j) => {
        const on = a.split(",").includes(String(j));
        return btn(
          "pickAnswer:" + j,
          "<span>" +
            esc(v) +
            (i === 8
              ? "<small>" +
                esc(
                  (subject?.inspections ?? inspections)[p.caseNo][
                    (j + p.caseNo + 1) % c.tests.length
                  ],
                ) +
                "</small>"
              : "") +
            "</span>" +
            icon(on ? "Check" : "SquareDashed"),
          "option" + (on ? " chosen" : ""),
          "",
          'aria-pressed="' + on + '"',
        );
      })
      .join("");
  else
    html +=
      "<label>Answer in " +
      q.unit +
      '<input id="numeric" inputmode="decimal" autocomplete="off" maxlength="12" value="' +
      esc(a) +
      '" placeholder="Enter a number" aria-describedby="numberWarning" aria-invalid="' +
      !!(a && !validNumber(a)) +
      '"></label><small id="numberWarning" role="alert" ' +
      (!a || validNumber(a) ? "hidden" : "") +
      ">Enter a number without units. Use a decimal point if needed.</small>";
  if (i === 9)
    html +=
      '<label>Which observation supports your choice? Optional, for instructor review<textarea id="examReason" maxlength="600">' +
      esc(reason) +
      "</textarea></label>";
  return (
    html + btn("flag", p.flags[i] ? "Remove flag" : "Flag for review", "link")
  );
}
