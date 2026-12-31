import { btn, esc } from "./ui";
import type { Machine } from "./types";
import { user } from "./history";
type Path = {
  route: string[];
  explain: string[];
  cue: string;
  question: string;
  options: string[];
  answer: number;
  why: string;
  control: string;
  max: number;
  initial: number;
  order: string;
};
export const lessons: Record<string, Path> = {
  gearbox: {
    route: ["Sun gear", "Planet C · 24", "Three-arm carrier", "Output shaft"],
    explain: [
      "The input turns the 48-tooth sun at the centre.",
      "Each planet spins and travels along the fixed 96-tooth ring.",
      "The carrier follows the planet pins at one third of input speed.",
      "The splined shaft delivers slower rotation to the load.",
    ],
    cue: "Find the central gear that drives the planets.",
    question:
      "The ring stays fixed. For three sun turns, how far does the carrier turn?",
    options: ["Three turns", "One turn", "Nine turns"],
    answer: 1,
    why: "Divide the input by 1 + 96/48. The three planets share load. Their number does not determine the ratio.",
    control: "Sun rotation",
    max: 1080,
    initial: 360,
    order: "Follow torque from input to load.",
  },
  ac: {
    route: [
      "Evaporator fin bank",
      "Discharge dome",
      "Condenser circuit",
      "Axial fan",
    ],
    explain: [
      "Indoor air gives heat to refrigerant in the cold coil.",
      "The compressor adds work. Hot high-pressure vapour leaves through the discharge side.",
      "Outside, refrigerant rejects heat and condenses. Expansion lowers the pressure on its return to the indoor coil.",
      "The fan carries rejected heat away in outdoor air. It moves air, while refrigerant stays inside the circuit.",
    ],
    cue: "Find the indoor fin bank that absorbs room heat.",
    question: "If the outdoor fan slows, which process suffers first?",
    options: [
      "Room temperature sensing",
      "Condensate drainage",
      "Heat rejection outside",
    ],
    answer: 2,
    why: "Less air crosses the condenser. Heat is harder to reject even when the compressor runs.",
    control: "Outdoor fan speed",
    max: 100,
    initial: 65,
    order:
      "Trace room heat out to the surrounding air. The last step is on the air side.",
  },
  motor: {
    route: [
      "Phase A coil 1",
      "Stator laminations",
      "Cage bar 1",
      "Output shaft",
    ],
    explain: [
      "Three-phase currents establish a rotating magnetic field.",
      "The laminated core guides the field across the air gap.",
      "Relative motion induces current in the shorted rotor bars. The field acts on that current to produce torque.",
      "The keyed shaft drives the load. The orange field marker gradually overtakes the key.",
    ],
    cue: "Find a copper winding that creates the field.",
    question:
      "A four-pole field turns at 1500 rpm. With 4% slip, how fast is the shaft?",
    options: ["1440 rpm", "1500 rpm", "1560 rpm"],
    answer: 0,
    why: "The rotor trails by 4% of 1500, or 60 rpm. Without slip there is no induced cage current in the ideal steady state.",
    control: "Slip",
    max: 15,
    initial: 4,
    order: "Trace power from the windings to the load.",
  },
  engine: {
    route: ["Piston", "Wrist pin", "Connecting rod", "Crankpin"],
    explain: [
      "On the power stroke expanding gas pushes the piston down.",
      "The wrist pin lets the rod pivot as the piston travels straight down.",
      "The rod passes force to the offset end of the crank.",
      "Force at the offset pin turns the crank. One cycle takes two crank revolutions.",
    ],
    cue: "Find the sliding part that receives combustion pressure.",
    question: "At 450° after intake begins, what is happening?",
    options: [
      "The inlet opens",
      "Expanding gas pushes the piston down",
      "The exhaust valve opens",
    ],
    answer: 1,
    why: "Power occupies 360–540°. Both valves are closed in this ideal cycle. The piston also moves down on intake, with the inlet open.",
    control: "Crank angle",
    max: 720,
    initial: 450,
    order: "Trace the force from combustion to crank rotation.",
  },
};
export const steps = [
  "Explore",
  "Predict",
  "Experiment",
  "Recall",
  "Connect",
  "Compare evidence",
  "Explain",
];
export function freshLesson() {
  return {
    step: 0,
    focus: 0,
    value: 0,
    count: 0,
    feedback: "",
    done: false,
    missed: false,
    note: "",
  };
}
export type Session = ReturnType<typeof freshLesson>;
export function readout(id: string, v: number) {
  if (id === "engine" && v % 180 === 0)
    return (
      v +
      "° · " +
      (v === 720
        ? "Cycle complete"
        : v % 360 === 0
          ? "Top dead centre"
          : "Bottom dead centre") +
      " · both valves seated"
    );
  if (id === "engine")
    return (
      v +
      "° · " +
      [
        "Intake · inlet open",
        "Compression · valves closed",
        "Power · valves closed",
        "Exhaust · outlet open",
        "Cycle complete",
      ][Math.floor(v / 180)]
    );
  if (id === "motor")
    return (
      v +
      "% slip · " +
      Math.round(1500 * (1 - v / 100)) +
      " rpm shaft · 1500 rpm field"
    );
  if (id === "gearbox")
    return v + "° sun · " + (v / 3).toFixed(1) + "° carrier";
  return (
    v +
    "% fan speed · " +
    (v === 0
      ? "No forced airflow"
      : v < 50
        ? "Weak forced airflow"
        : v < 100
          ? "Reduced forced airflow"
          : "Reference airflow")
  );
}
export function lesson(m: Machine, l: Session, available: boolean) {
  const d = lessons[m.id],
    s = l.step,
    c = m.cases[0];
  const [first, second] = c.expert_path.map((k) =>
    c.tests.find((t) => t.id === k)!,
  );
  const options = (a: string[], cmd: string) =>
    a.map((v, i) => btn(cmd + ":" + i, esc(v), "choice")).join("");
  let body = "";
  if (s === 0)
    body =
      "<p>Select each link to see where the energy goes.</p>" +
      d.route
        .map((v, i) =>
          btn(
            "trace:" + i,
            i + 1 + " · " + esc(v),
            "choice" + (l.focus === i ? " active" : ""),
          ),
        )
        .join("") +
      "<p>" +
      d.explain[l.focus] +
      "</p>";
  if (s === 1) body = "<p>" + d.question + "</p>" + options(d.options, "guess");
  if (s === 2)
    body =
      "<p>" +
      d.why +
      "</p><label>" +
      d.control +
      '<input id="experiment" type="range" min="0" max="' +
      d.max +
      '" value="' +
      l.value +
      '"></label><output id="reading">' +
      readout(m.id, l.value) +
      "</output><p>" +
      {
        engine: "Scrub two turns. Compare the valves at 90° and 450°.",
        motor:
          "Press Play to compare the orange field marker and shaft key at different slip values. Speeds assume 50 Hz and four poles.",
        ac: "Press Play to compare the outdoor fan with the indoor blower. Airflow is qualitative. Open AC studio in Guide for the refrigerant circuit.",
        gearbox:
          "Scrub the sun gear through three turns. Follow a planet pin to count carrier turns.",
      }[m.id] +
      "</p>";
  if (s === 3)
    body =
      "<p>" +
      d.cue +
      " Pick it on the model or choose a name.</p>" +
      [2, 0, 3, 1]
        .map((i) => btn("recall:" + i, esc(d.route[i]), "choice"))
        .join("");
  if (s === 4)
    body =
      "<p>" +
      d.order +
      " Rebuild the view by selecting the links in order.</p><small>" +
      l.count +
      " of 4 linked</small>" +
      [3, 1, 0, 2]
        .map((i) =>
          i < l.count ? "" : btn("link:" + i, esc(d.route[i]), "choice"),
        )
        .join("") +
      "<p>" +
      d.route.slice(0, l.count).map(esc).join(" → ") +
      "</p>";
  if (s === 5)
    body =
      "<p>" +
      esc(c.complaint) +
      "</p><h4>Worked first check</h4><p>" +
      esc(first.label) +
      " · " +
      esc(first.faulty) +
      "</p><small>Healthy reference · " +
      esc(first.healthy) +
      "</small><p>Which second check would narrow the cause?</p>" +
      c.tests
        .map((t, i) =>
          t === first ? "" : btn("evidence:" + i, esc(t.label), "choice"),
        )
        .join("") +
      (l.done ? "<p>" + esc(second.faulty) + " " + esc(c.cause) + "</p>" : "");
  if (s === 6)
    body =
      '<label>Why does the second observation matter? Explain the cause in your own words.<textarea id="reason" maxlength="800" rows="4" placeholder="I think… because…">' +
      esc(l.note) +
      "</textarea></label>" +
      btn("reflect", "Save and compare", "secondary") +
      (l.done
        ? "<h4>Compare your explanation</h4><p>" +
          esc(second.faulty) +
          " " +
          esc(c.cause) +
          "</p><p>Try a different case without the worked example. After diagnosis, check Progress for your next review.</p>"
        : "");
  const ready = l.done || s === 0 || s === 2;
  return (
    '<div class="scroll lesson"><small>STEP ' +
    (s + 1) +
    " OF 7</small><h3>" +
    steps[s] +
    "</h3>" +
    (available
      ? ""
      : "<p>Static preview. Use the text choices and calculated readouts. Motion requires WebGL 2.</p>") +
    body +
    '<div role="status">' +
    esc(l.feedback) +
    '</div></div><div class="panelFoot row">' +
    btn(s ? "lesson:back" : "tab:guide", s ? "Back" : "Guide", "secondary") +
    (ready
      ? btn(
          s === 6 ? "setup" : "lesson:next",
          s === 6 ? "Start diagnosis" : "Next · " + steps[s + 1],
          "primary",
        )
      : "") +
    "</div>"
  );
}
export function summary(m: Machine) {
  const record = user().lessons?.[m.id];
  if (!record) return "";
  return (
    '<div class="block"><h3>' +
    esc(m.name) +
    "</h3>" +
    Object.entries(record)
      .map(([k, v]) => "<p>" + esc(k) + " · " + esc(String(v)) + "</p>")
      .join("") +
    "</div>"
  );
}
