export const names = ["Sun gear", "Planet gears", "Ring gear", "Carrier"];
export const cues = [
  "Drives the planets",
  "Spin and orbit",
  "Stays fixed",
  "Turns the output",
];
export const topics = [
  [
    "The sun gear",
    "The motor turns this central gear. Its teeth push all three planets.",
    "The input shaft drives a 48-tooth sun. Each planet meshes with it at the same time.",
    "The sun is the input. In the carrier frame its relative speed is ωs − ωc. Its 48 teeth drive three parallel load paths.",
  ],
  [
    "The planet gears",
    "Each small gear spins on a pin while the pin travels around the centre. Follow one pin.",
    "Three 24-tooth gears share the load. Their centres orbit together as their teeth roll against the ring.",
    "Each planet spins at −ωs here. Its centre orbits at +ωs/3. Relative spin is −(48/24)(ωs − ωc).",
  ],
  [
    "The ring gear",
    "This outer gear stays still. Its inward-facing teeth give the planets a track to roll along.",
    "The housing holds the 96-tooth annulus still. It provides the reaction torque that makes reduction possible.",
    "With the same tooth module, Nr = Ns + 2Np = 48 + 2 × 24 = 96. The fixed ring supplies reaction torque at zero angular speed.",
  ],
  [
    "The carrier",
    "The carrier connects the three pins. As they travel around the centre, the carrier turns the output shaft.",
    "The carrier collects the planets’ orbital motion. For every three turns of the sun it makes one turn in the same direction.",
    "The fixed-ring relation gives ωc = ωs × Ns / (Ns + Nr). Ignoring losses, a 3∶1 reduction triples output torque.",
  ],
  [
    "Predict the output",
    "The sun turns three times. With the ring fixed, how far does the carrier turn?",
    "The 48-tooth sun turns three times. What does the carrier do if the 96-tooth ring stays still?",
    "For ωr = 0 and Nr / Ns = 2, what carrier travel corresponds to three sun revolutions?",
  ],
  [
    "Try a different speed",
    "Move the speed slider. Compare the blue arrows on the sun and the orbit of a planet pin.",
    "The ring stays fixed. Double the input speed, then compare the two revolutions per minute readings.",
    "The Willis relation is (ωs − ωc)/(ωr − ωc) = −Nr/Ns. Here ωr = 0. Compare a second tooth set using the calculator.",
  ],
  [
    "Explain the reduction",
    "A classmate says the gearbox slows down because it has three planets. What would you tell them?",
    "Explain why the ring must stay fixed for this speed ratio.",
    "How does the tooth count ratio determine the carrier speed? Explain the role of planet count.",
  ],
];
export const predict = ["Three turns", "One turn", "Nine turns"];
export const answer =
  "One turn. The fixed ring gives a reduction of 1 + 96/48 = 3. The planets share the load. Their number does not set the ratio.";
export const steps = [
  "Sun",
  "Planets",
  "Ring",
  "Carrier",
  "Predict",
  "Experiment",
  "Explain",
];
export const challenges = [
  {
    q: "Find the part that stays fixed.",
    id: 106,
    h: "Look for teeth facing inward.",
    why: "The fixed ring provides the reaction that lets the planets orbit.",
  },
  {
    q: "Which part carries the planet pins?",
    id: 108,
    h: "Follow the three arms behind the gears.",
    why: "The carrier links the pin centres to the output.",
  },
  {
    q: "Find a gear that both spins and orbits.",
    id: 109,
    h: "Its centre moves around the sun.",
    why: "A planet spins about its pin while the carrier moves the pin around the sun.",
  },
  {
    q: "Identify the central input gear.",
    id: 107,
    h: "Find the part meshing with all three planets.",
    why: "The sun drives all three planets at once.",
  },
];
export const buildOrder = [
  "Carrier with pins",
  "Planet gears",
  "Sun gear",
  "Ring gear",
];
export const buildHints = [
  "Start with the support that holds all three pins.",
  "Seat a small gear on each pin.",
  "Fill the central space between the planets.",
  "Enclose the train with inward-facing teeth.",
];
export const questions = [
  [
    "Which gear stays still in this configuration?",
    "The ring is bolted to the housing. The sun and carrier rotate.",
  ],
  [
    "What moves faster, the sun or the carrier?",
    "The sun turns three times for one carrier turn.",
  ],
  [
    "Does a knock at one fixed position suggest a planet or the ring?",
    "The ring is stationary. A damaged planet moves with its pin.",
  ],
];
