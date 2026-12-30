export const base = [
  {
    id: "pump",
    name: "Centrifugal pump",
    domain: "Fluid mechanics",
    description:
      "The motor drives the impeller through a shaft. Water enters at the eye and leaves through the volute. Inspect the suction joints, then trace the drive.",
    file: "pump.glb",
    view: [-1.45, 0.8, 2],
    scenario: "scenario-pump-air-leak.json",
    budget: 90,
    cause:
      "The falling prime and inward movement of the soap film locate a leak at the suction joint. The clearance is within limits.",
    targets: [
      "pump_casing",
      "pump_discharge_pipe",
      "pump_discharge_flange",
      "pump_strainer",
      "pump_suction_pipe",
      "pump_suction_flange",
      "pump_motor",
      "pump_coupling",
      "pump_shaft",
      "pump_casing",
      "pump_wear_ring",
    ],
  },
  {
    id: "bike",
    name: "Motorcycle clutch",
    domain: "Automotive",
    description:
      "The clutch connects engine torque to the transmission. Find the lever, cable and friction pack. Isolate a plate to inspect it behind the cover.",
    file: "bike150.glb",
    view: [0.8, 0.62, 2],
    scenario: "scenario-clutch-slipping.json",
    budget: 40,
    cause:
      "The static test confirms slip. Free play and oil are correct, but plate thickness is below the 2.6 mm service limit.",
    targets: [
      "clutch_lever",
      "clutch_basket",
      "engine_oil_filler_cap",
      "clutch_cover",
      "clutch_friction_plate_01",
      "clutch_spring_bolt_01",
      "spark_plug",
      "bike_chain_upper",
      "bike_brake_disc_rear",
    ],
  },
];
const descriptions = {
  pump_casing:
    "The volute collects fluid leaving the impeller and helps convert velocity into pressure.",
  pump_motor: "Converts electrical input into shaft rotation.",
  pump_shaft: "Transfers torque from the coupling to the impeller.",
  pump_coupling:
    "Connects the drive and pump shafts. Alignment affects vibration and wear.",
  pump_strainer:
    "Screens large debris from the intake. A restriction limits the available flow.",
  pump_impeller: "The rotating vanes transfer energy to the liquid.",
  pump_wear_ring:
    "Limits internal recirculation between the impeller and casing.",
  pump_suction_gasket: "Seals the mating faces of the inlet joint.",
  pump_suction_flange:
    "Joins the inlet pipe to the casing and compresses the seal.",
  pump_suction_pipe: "Carries liquid from the source to the impeller eye.",
  pump_discharge_pipe: "Carries pressurized flow away from the pump.",
  pump_discharge_flange: "Joins the outlet pipe to the discharge port.",
  pump_baseplate: "Holds the motor and pump in alignment on a common support.",
  clutch_friction_plate:
    "Friction lining transmits torque when the pack is compressed.",
  clutch_steel_plate:
    "Alternates with lined plates to form the driving surfaces.",
  clutch_hub: "Couples the inner plates to the transmission input.",
  clutch_basket: "Carries the outer plate tabs and receives engine torque.",
  clutch_cable: "Transfers lever movement to the release mechanism.",
  clutch_lever:
    "Moves the release cable. Initial free play allows the clutch to fully engage.",
  clutch_cable_adjuster: "Sets the slack in the clutch cable.",
  clutch_cover: "Protects the clutch assembly and retains oil.",
  clutch_spring_bolt:
    "Retains the spring assembly that clamps the clutch pack.",
  spark_plug: "Ignites the mixture in the cylinder.",
  engine_oil_filler_cap: "Seals the oil filling port.",
  bike_chain_upper: "Transfers drive between the sprockets.",
  bike_chain_lower: "Returns the chain between sprockets.",
};
export function partsInfo(k) {
  return (
    descriptions[k.replace(/_\d+(_head)?$/, "")] ||
    (k.includes("bolt")
      ? "Clamps the adjoining surfaces together. The assembly depends on even preload."
      : k.includes("fin")
        ? "Increases surface area for cooling."
        : "")
  );
}
function drill(title, complaint, key, cause, keywords, a, b, x) {
  return {
    title,
    complaint,
    part: key
      .replace(/^(pump|bike)_/, "")
      .replaceAll("_", " ")
      .replace(/^./, (c) => c.toUpperCase()),
    cause,
    why_keywords: keywords.split(" "),
    tests: [
      [a[0], "inspection", 2, a[1], a[2], true],
      [x[0], "visual", 4, x[1], x[1], false],
      [b[0], "comparison", 3, b[1], b[2], true],
    ],
  };
}
export const more = {
  pump: [
    drill(
      "Obstructed intake",
      "Delivery fell after debris entered the supply tank. The pump remains primed.",
      "pump_strainer",
      "The intake screen is obstructed. The pressure drop occurs before the suction pipe.",
      "strainer debris",
      [
        "Compare intake flow",
        "Flow is restricted at the pickup.",
        "Intake is unrestricted.",
      ],
      ["Inspect the screen", "Debris covers the mesh.", "The screen is clear."],
      ["Examine motor feet", "Mounting is secure."],
    ),
    drill(
      "Coupling failure",
      "The motor runs freely. There is no delivery and almost no load on the drive.",
      "pump_coupling",
      "The motor turns but the pump shaft does not. Their connecting coupling has failed.",
      "coupling shaft",
      [
        "Compare shaft motion",
        "Only the drive side turns.",
        "Both sides turn together.",
      ],
      [
        "Review drive inspection",
        "The connecting element has separated.",
        "The connecting element is intact.",
      ],
      ["Check tank level", "The pickup is submerged."],
    ),
    drill(
      "Excess wear ring clearance",
      "Delivery has gradually fallen over months. The pump still holds prime.",
      "pump_wear_ring",
      "Internal bypass at the worn ring wastes the energy added by the impeller.",
      "ring clearance",
      [
        "Trace recirculation",
        "Liquid returns around the impeller eye.",
        "Internal return flow is limited.",
      ],
      [
        "Compare ring clearance",
        "Clearance exceeds the service limit.",
        "Clearance is within limits.",
      ],
      ["Inspect terminal enclosure", "The enclosure is intact."],
    ),
    drill(
      "Outlet pipe restriction",
      "The outlet gauge rises but the receiving tank fills slowly.",
      "pump_discharge_pipe",
      "The pressure drop lies downstream of the pump. A restriction in the discharge pipe limits delivery.",
      "discharge restriction",
      [
        "Compare outlet pressures",
        "Pressure falls sharply along the outlet line.",
        "No unusual pressure drop.",
      ],
      [
        "Review internal pipe image",
        "Heavy deposits narrow the outlet.",
        "The bore is clear.",
      ],
      ["Inspect the base", "Base fasteners are secure."],
    ),
  ],
  bike: [
    drill(
      "Clutch cable adjustment",
      "After a cable adjustment, the engine races under load.",
      "clutch_cable_adjuster",
      "The cable is held too tight at rest, preventing full engagement.",
      "adjuster tight",
      [
        "Check lever slack",
        "No free travel is present.",
        "Free play is within specification.",
      ],
      [
        "Inspect release position",
        "The adjuster holds the release arm under tension.",
        "The arm returns fully.",
      ],
      ["Check tyre wear", "Tread is even."],
    ),
    drill(
      "Clutch cable failure",
      "The lever suddenly went slack and the clutch no longer disengages.",
      "clutch_cable",
      "The cable has separated, interrupting movement from the lever to the release arm.",
      "cable broken",
      [
        "Compare lever and arm travel",
        "The lever moves but the arm stays still.",
        "Movement reaches the arm.",
      ],
      [
        "Inspect the inner wire",
        "Broken strands separate the cable ends.",
        "The wire is continuous.",
      ],
      ["Review wheel alignment", "The wheels are aligned."],
    ),
    drill(
      "Final drive chain slack",
      "The rider notices a clunk each time drive takes up.",
      "bike_chain_upper",
      "Excess chain slack delays torque transfer to the rear wheel.",
      "chain slack",
      [
        "Observe drive take-up",
        "The front sprocket moves before the rear responds.",
        "The sprockets respond together.",
      ],
      [
        "Compare chain travel",
        "Free movement exceeds the specified range.",
        "Travel is within limits.",
      ],
      ["Inspect the headlight", "The lamp operates normally."],
    ),
    drill(
      "Ignition fault",
      "The engine stumbles at idle and hesitates under load, even with the clutch disengaged.",
      "spark_plug",
      "A cracked insulator disrupts ignition. The hesitation is present before drive engages.",
      "spark insulator",
      [
        "Review ignition trace",
        "The spark is intermittent.",
        "Firing is consistent.",
      ],
      [
        "Inspect the plug",
        "The insulator is cracked.",
        "The insulator is intact.",
      ],
      ["Inspect clutch lever", "The lever returns freely."],
    ),
  ],
};
