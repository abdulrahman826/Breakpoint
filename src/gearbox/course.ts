import { btn, esc, icon } from "../ui";
import { topics } from "./content";
export const chapters = [
  "Why use a gearbox?",
  "How gears work",
  "Meet the four parts",
  "Follow the motion",
  "Calculate speed and torque",
  "Inside the housing",
  "Investigate a fault",
];
export const starts = [0, 2, 3, 7, 8, 12, 13];
export const chapter = (i: number) => starts.filter((x) => x <= i).length - 1;
export const pages = [
  [
    "A motor and a heavy load",
    "Imagine a motor winding a rope onto a drum to lift a bucket. The motor turns quickly but struggles to lift the load. A gearbox can slow the drum down and give it more turning force. Engineers call this turning effect torque.",
    "The motor drives the input shaft. The drum connects to the output shaft. Reduction increases available torque while reducing speed.",
    "Mechanical power equals torque times angular speed. A reduction stage trades speed for torque. Friction turns some input power into heat.",
  ],
  [
    "Feel the difference",
    "Think of a spanner on a tight nut. Push sideways with the same force, farther from the nut. The longer handle makes turning easier. Try the slider to see how torque changes.",
    "Torque is force multiplied by perpendicular distance. A 20 N push at 0.30 m gives 6 N·m. At 0.60 m it gives 12 N·m.",
    "For a force at angle θ to the lever, torque magnitude is rF sin θ. The demonstration holds θ at 90°. Shaft torque is the moment about the shaft axis.",
  ],
  [
    "Count the teeth",
    "A gear is a wheel with teeth. One tooth pushes the next wheel by one tooth. This small wheel has 10 teeth. To move all 30 teeth on the large wheel, the small wheel must turn three times. The wheels turn in opposite directions.",
    "When two outside sets of teeth mesh, the wheels turn in opposite directions. Three turns in for one turn out is a 3:1 reduction. RPM means revolutions, or full turns, per minute.",
    "Two external gears on fixed axes obey n₂/n₁ = −Z₁/Z₂. The minus sign means opposite rotation. A planet also travels around the sun, so the simple pair formula alone cannot describe the whole gearbox.",
  ],
  ...topics.slice(0, 4),
  [
    "Trace one turn",
    "The input shaft turns the sun. Its teeth push the planets. They roll along the fixed ring, so their pins travel around the centre. The carrier joins the pins and turns the output shaft in the same direction as the sun.",
    "The planets both spin and orbit. The pins follow the orbit and turn the carrier. The fixed ring transfers reaction torque to the housing.",
    "Measure both meshes relative to the carrier. The sun–planet external mesh reverses direction and the planet–ring internal mesh preserves it. Eliminating planet spin gives the Willis relation.",
  ],
  [
    "Why three turns become one",
    "Count the teeth, not the number of planets. In this gearbox the ring stays fixed, the sun drives and the carrier delivers the output. Divide the 96 ring teeth by the 48 sun teeth. Then add one because the planet centres travel with the carrier.",
    "For a fixed ring with a sun input and carrier output the reduction is 1 + ring teeth ÷ sun teeth. The planet count affects load sharing. It does not determine this speed ratio.",
    "Willis gives (ωs − ωc)/(ωr − ωc) = −Nr/Ns. Put ωr = 0 and rearrange to obtain ωs/ωc = 1 + Nr/Ns. Fix the carrier instead and the ring would turn opposite the sun at half its speed.",
  ],
  [
    "Work through an example",
    "RPM counts full turns in one minute. The motor turns 900 times in a minute. The output makes one turn for every three input turns, so divide 900 by 3.",
    "Divide input speed by the reduction ratio. Multiply input torque by that same ratio for an ideal gearbox with no energy losses.",
    "For efficiency η, output torque = η × ratio × input torque. At 90% efficiency a 10 N·m input yields 27 N·m. The speed ratio is fixed by the teeth.",
  ],
  topics[5],
  topics[4],
  [
    "What holds it together?",
    "The shafts carry rotation in and out. Bearings support the shafts. The outer case holds everything in line. Select each item to see its job and where it fits.",
    "The housing locates bearing seats. Pins support the planets and retaining rings prevent parts sliding out. Shaft seals and flange gaskets keep lubricant inside.",
    "Examine bearing tracks and pin supports for concentrated load and wear. Seal failures and joint leaks have different paths. Dimensions and preload would require manufacturer data.",
  ],
  [
    "Read the warning signs",
    "A symptom is something you notice, such as a knock or oil on the floor. A fault is what caused it. Compare the sound or movement with a healthy gearbox, then look for a second clue before deciding.",
    "Distinguish a fault tied to the housing from one travelling with a rotating part. Use an inspection of the relevant surface to confirm the cause.",
    "A repeatable location is evidence about the reference frame. Correlate changes with load direction and speed. A symptom alone rarely uniquely identifies a failure.",
  ],
  [
    "Explain it in your words",
    "A friend thinks the output is slower because there are three planets. Explain what really sets the speed in this gearbox.",
    "Why do the sun and ring tooth counts matter? What changes if the ring is allowed to rotate?",
    "Explain the fixed-ring reduction, the role of load sharing and how efficiency affects torque.",
  ],
];
export const extras = [
  [
    "Look at the input end. The shaft brings rotation into the gearbox. Follow it through the centre to the orange gear.",
    "The shaft drives the sun while the carrier drives the output. The two shafts share a centre line.",
    "With all shafts coaxial, the reaction at the housing balances the input and output moments.",
  ],
  [
    "The shaft is the rod through the centre. A pin is a shorter support for one planet. A planet spins on its pin while the pin moves in a circle.",
    "There are three equal planet gears. Watch one travel with the carrier while turning on its pin.",
    "The planet centre travels at the carrier speed. Its spin relative to the carrier is different from its spin seen from the housing.",
  ],
  [
    "Look for the teeth on the inside edge. One planet passes the same spot after another. The ring does not turn.",
    "The outer housing keeps the ring in place. A chipped ring tooth can cause a knock at one fixed spot.",
    "Equal spacing requires a compatible assembly phase. Here (96 + 48)/3 = 48 is an integer.",
  ],
  [
    "Look from behind. Each corner holds a pin. As the pins travel, this entire plate turns with them.",
    "The three arms connect the planet centres to the output shaft. Compare the carrier with the faster sun.",
    "For a given input the orbital speed depends on the ring constraint. Freeing the ring adds a degree of freedom.",
  ],
];
export const construction: [number, string, string][] = [
  [29, "Input shaft", "A rotating rod brings motion in from the motor."],
  [82, "Output shaft", "Carries the slower rotation to the load."],
  [
    110,
    "Planet pin",
    "Supports a planet. Too much clearance lets it shift as the load reverses.",
  ],
  [
    112,
    "Bearing race",
    "A smooth track for rolling balls. Pits can cause rumbling.",
  ],
  [111, "Circlip", "A spring ring sits in a groove to stop parts sliding off."],
  [
    27,
    "Shaft seal",
    "A flexible lip keeps oil inside around a rotating shaft.",
  ],
  [2, "Gasket", "Seals the joint between two stationary faces."],
  [
    53,
    "Housing",
    "Keeps the shafts aligned and holds lubricant. Oil separates rubbing surfaces to reduce wear.",
  ],
  [
    3,
    "Fastener",
    "Clamps the cover to the housing to maintain contact at the joint.",
  ],
];
export const faults = [
  [
    "Knock in one place",
    "Each passing planet hits the same chipped tooth on the stationary ring.",
    "Inspect the inner ring teeth.",
    "Service the ring gear and check that the tooth profile matches the reference.",
  ],
  [
    "Rumble near a shaft",
    "Tiny pits in the bearing track interrupt smooth rolling, even at light load.",
    "Check vibration at the supports and inspect the tracks.",
    "Service the affected bearing and compare the rolling track again.",
  ],
  [
    "Tick that travels",
    "A damaged tooth on a planet moves around the centre with that planet.",
    "Follow the impact, then inspect the moving teeth.",
    "Service the damaged planet and verify tooth contact.",
  ],
  [
    "Clunk on reversal",
    "A loose pin lets a planet shift sideways when the turning force changes direction.",
    "Watch the centres and measure free movement at the pin.",
    "Restore the pin fit in the carrier and recheck the spacing.",
  ],
  [
    "Oil at a joint",
    "Oil can run down from its source. A break in the seal between two housing faces causes a seam leak.",
    "Find the first wet point and inspect the sealing line.",
    "Restore the housing joint seal and repeat the leak check.",
  ],
];
export const inspections = [
  [
    "Does the motor speed change when the knock happens?",
    "Check whether the shafts are in line. A tilted shaft can also cause vibration.",
    "Follow several planets. Does the sound stay in one place or travel?",
    "Compare the shape of the inward-facing teeth with an undamaged ring.",
  ],
  [
    "Look for rocking at the mounting feet.",
    "See whether the gears touch evenly across each tooth.",
    "Compare vibration at both shaft supports to locate the rumble.",
    "Look for tiny dents on the tracks where the balls roll.",
  ],
  [
    "Check each small gear for missing flakes of metal.",
    "Check whether the case sits flat on its base.",
    "Trace the loudest point as the carrier rotates.",
    "Check for unusual heat in the oil.",
  ],
  [
    "Measure how far a pin can move in its support.",
    "Compare steady input and output speeds.",
    "Watch the pin centres as the load reverses.",
    "Look for hot spots on the outside of the case.",
  ],
  [
    "Follow the oil upwards to where it first appears.",
    "Check whether the seal is continuous at that spot.",
    "Compare how fast the two shafts turn.",
    "Look for uneven contact on the gear teeth.",
  ],
];
export const words: Record<string, [string, string]> = {
  torque: [
    "The turning effect of a force. A longer handle gives the same push more turning effect.",
    "N·m = force in newtons × perpendicular distance in metres.",
  ],
  input: [
    "Where rotation enters. Here a motor turns the sun through a shaft.",
    "Sun speed = input rpm.",
  ],
  output: [
    "Where rotation leaves. Here the carrier turns the load.",
    "Output rpm = input rpm ÷ reduction ratio.",
  ],
  shaft: [
    "A rod that rotates to transmit turning force.",
    "Input and output shafts here share a centre line.",
  ],
  rpm: [
    "Revolutions per minute. One revolution is one complete turn.",
    "60 rpm = one turn per second.",
  ],
  "gear ratio": [
    "How many turns the driver makes for each turn of the driven member in this reduction.",
    "With this ring fixed, ratio = 1 + ring teeth ÷ sun teeth.",
  ],
  mesh: [
    "Two sets of teeth fit together and push against each other.",
    "Watch the contact between two gears.",
  ],
  pin: [
    "A short support that a planet turns around.",
    "The pin moves with the carrier.",
  ],
  carrier: [
    "The plate holding the planet pins. It carries their movement to the output.",
    "The carrier turns once for every three sun turns here.",
  ],
  orbit: [
    "Travel around a centre. A planet can also spin about its own centre.",
    "Follow the centre of one small gear.",
  ],
  "bearing race": [
    "A smooth track that guides rolling balls.",
    "Pits in the track can produce vibration.",
  ],
  efficiency: [
    "The fraction of input power that reaches the output.",
    "Output power ÷ input power.",
  ],
  annulus: [
    "Another name for the surrounding ring gear.",
    "It has 96 inward-facing teeth here.",
  ],
  "reaction torque": [
    "A turning effect resisted by a support.",
    "The housing stops the ring from rotating.",
  ],
};
export const glossary = Object.keys(words);
export function explain(text: string) {
  const used = new Set<string>();
  return esc(text).replace(
    new RegExp(
      "\\b(" +
        glossary
          .slice()
          .sort((a, b) => b.length - a.length)
          .join("|") +
        ")\\b",
      "gi",
    ),
    (t) => {
      const k = t.toLowerCase();
      if (used.has(k)) return t;
      used.add(k);
      return btn("word:" + glossary.indexOf(k), t, "term", "Explain " + t);
    },
  );
}
export const formula = (title: string, values: string[]) =>
  '<div class="math"><small>' +
  title +
  "</small>" +
  values.map((v, i) => "<div><b>" + (i + 1) + "</b>" + v + "</div>").join("") +
  "</div>";
export function diagram(n: number, v: number) {
  const gear = (
    x: number,
    r: number,
    count: number,
    deg: number,
    color: string,
  ) =>
    '<g transform="translate(' +
    x +
    " 107) rotate(" +
    deg +
    ')">' +
    Array.from(
      { length: count },
      (_, i) =>
        '<rect transform="rotate(' +
        (i * 360) / count +
        ')" x="-4" y="' +
        (-r - 4) +
        '" width="8" height="10" rx="1"/>',
    ).join("") +
    '<circle r="' +
    (r - 4) +
    '"/><circle r="' +
    r * 0.63 +
    '" fill="#edf3fa"/><circle r="9"/><path stroke="' +
    color +
    '" stroke-width="6" stroke-linecap="round" d="M0 -8V-' +
    (r - 8) +
    '"/></g>';
  let graphic = "",
    label = "",
    caption = "";
  if (n === 2) {
    graphic =
      gear(93, 30, 10, v * 360, "#ff5c18") +
      gear(213, 90, 30, 6 - v * 120, "#3076c8");
    label = "Small gear turns";
    caption = v + " turns in  →  " + Number((v / 3).toFixed(2)) + " turns out";
  } else if (n === 1) {
    const x = 49 + v * 3;
    graphic =
      '<path d="M49 124H' +
      x +
      '" stroke="#677e97" stroke-width="18" stroke-linecap="round"/><circle cx="49" cy="124" r="22"/><circle cx="49" cy="124" r="10" fill="white"/><path stroke="#e45415" stroke-width="5" d="M' +
      x +
      ' 40v63m-10 -12l10 12 10 -12"/><text x="' +
      x +
      '" y="28" text-anchor="middle">20 N</text><text x="49" y="174">' +
      v +
      " cm handle</text>";
    label = "Handle length in centimetres";
    caption = "20 N × " + (v / 100).toFixed(2) + " m = " + v / 5 + " N·m";
  } else {
    graphic =
      '<rect x="15" y="72" width="74" height="58" rx="7"/><text x="52" y="106" fill="white" text-anchor="middle">Motor</text><path stroke="#899bad" stroke-width="9" d="M89 101H265"/>' +
      (v
        ? '<rect x="120" y="61" width="80" height="80" rx="14" fill="#ffd4be"/><circle cx="160" cy="101" r="31" fill="#ec5919"/><text x="160" y="106" fill="white" text-anchor="middle">3 to 1</text>'
        : "") +
      '<circle cx="255" cy="101" r="30"/><path stroke="#fff" stroke-width="4" d="M232 101h46"/><path stroke="#405269" stroke-width="3" d="M285 101V' +
      (v ? 134 : 167) +
      '"/><rect x="263" y="' +
      (v ? 134 : 167) +
      '" width="44" height="34" rx="4" fill="#4269a3"/><text x="255" y="52" text-anchor="middle">Drum</text>';
    caption = v
      ? "Slower drum · 3× ideal torque"
      : "Direct drive · motor torque";
  }
  return (
    '<div class="diagram"><svg viewBox="0 0 330 214" fill="#243b57" role="img" aria-label="' +
    esc(caption) +
    '">' +
    graphic +
    "</svg><output>" +
    caption +
    "</output>" +
    (n
      ? "<label>" +
        label +
        '<input id="demoValue" type="range" min="' +
        (n === 1 ? 10 : 0) +
        '" max="' +
        (n === 1 ? 60 : 9) +
        '" step="' +
        (n === 1 ? 5 : 0.25) +
        '" value="' +
        v +
        '"></label>'
      : btn(
          "drive",
          icon("Repeat2") + (v ? "Compare direct drive" : "Add the gearbox"),
          "option",
        )) +
    "</div>"
  );
}
