// Observable steps for the first encounter. Indices refer to the course's four focus points.
type Story = [string, ...[number, string, string][]];
export const basics: Record<string, Story> = {
  motor: [
    "An electric motor turns electricity into a spinning shaft.",
    [
      0,
      "Electricity enters",
      "Current in the fixed coils makes a magnetic field sweep around the centre.",
    ],
    [
      1,
      "The centre follows",
      "The moving field creates currents in the rotor. The magnetic forces turn it.",
    ],
    [
      1,
      "The shaft does work",
      "The shaft turns with the rotor. Connect it to a fan and the blades spin.",
    ],
  ],
  engine: [
    "A motorcycle engine turns a series of pushes into rotation.",
    [
      4,
      "Draw in",
      "The piston moves down. The intake valve opens and air mixed with fuel enters.",
    ],
    [
      4,
      "Squeeze",
      "Both valves close. The piston moves up and squeezes the mixture.",
    ],
    [
      0,
      "Push down",
      "A spark starts the burn. The expanding gas pushes the piston down and turns the crank.",
    ],
    [
      4,
      "Breathe out",
      "The piston comes back up. The exhaust valve opens so the spent gas can leave.",
    ],
  ],
  ac: [
    "The AC cools the room by carrying heat outside.",
    [0, "Collect heat", "Room air passes over a cold coil and gives up heat."],
    [
      1,
      "Carry it outside",
      "A fluid in the pipes carries the heat to the outdoor unit.",
    ],
    [
      2,
      "Release heat",
      "The fan blows outside air across a warm coil. The heat leaves with that air.",
    ],
  ],
  pump: [
    "A pump gives water enough energy to move through a pipe.",
    [1, "Water enters", "Water flows along the inlet pipe into the centre."],
    [2, "The wheel spins", "The blades of the impeller push water outwards."],
    [
      3,
      "Water leaves",
      "The outlet carries the water onwards at higher pressure.",
    ],
  ],
  bike: [
    "A clutch lets a running engine connect to or disconnect from the gearbox.",
    [0, "Pull", "Squeezing the lever pulls a cable."],
    [
      2,
      "Separate",
      "Pressure on the plates falls. They can slide past one another.",
    ],
    [
      3,
      "Reconnect",
      "Release the lever. The plates grip and turn the hub again.",
    ],
  ],
  transformer: [
    "A transformer changes an alternating voltage.",
    [0, "Supply", "An alternating current flows through the first coil."],
    [2, "Link", "Its changing magnetic field reaches the second coil."],
    [
      2,
      "Output",
      "The field creates a voltage in that coil. More turns give more voltage for the same changing field.",
    ],
  ],
  lathe: [
    "A lathe shapes a spinning bar with a cutting edge.",
    [1, "Spin", "The chuck holds and turns the bar."],
    [2, "Cut", "The tool moves towards the centre to cut a thin layer."],
    [3, "Travel", "Moving the tool along the bar makes a smooth cylinder."],
  ],
  diesel: [
    "A diesel engine uses the heat of squeezed air to ignite fuel.",
    [0, "Fill", "Air enters the cylinder."],
    [2, "Compress", "The piston squeezes the air until it is very hot."],
    [
      1,
      "Drive",
      "Fuel sprays into the hot air and burns. The gas pushes the piston down.",
    ],
  ],
  hydraulics: [
    "A hydraulic cylinder uses oil pressure to push a load in a straight line.",
    [0, "Fill", "Oil enters one end of the barrel."],
    [1, "Push", "Oil presses on the flat face of a sliding piston."],
    [3, "Lift", "The piston moves the rod, which pushes the load."],
  ],
  compressor: [
    "A compressor packs air into a tank for later use.",
    [1, "Squeeze", "A piston traps air and makes the space smaller."],
    [
      2,
      "Store",
      "The tank holds the compressed air, even when the pump stops.",
    ],
    [3, "Use", "The outlet supplies air to a tool at a controlled pressure."],
  ],
  cnc: [
    "A computer guides a cutting tool to make a shape.",
    [0, "Plan", "The program tells the machine where to cut."],
    [1, "Choose", "The changer brings the right cutter into place."],
    [
      2,
      "Cut",
      "The spinning cutter travels relative to the work and removes material.",
    ],
  ],
  wind: [
    "A wind turbine turns moving air into electrical power.",
    [0, "Catch", "Wind pushes on the shaped blades and turns them."],
    [2, "Transmit", "The hub and shaft carry the rotation."],
    [
      3,
      "Generate",
      "A generator in the housing turns motion into electricity.",
    ],
  ],
  solar: [
    "A solar panel turns light into electrical power.",
    [0, "Light enters", "Sunlight passes through the cover."],
    [
      1,
      "Charges separate",
      "Light gives charges energy. A field inside each cell separates them.",
    ],
    [
      2,
      "Current flows",
      "The cells connect together. A connected device completes the path for current.",
    ],
  ],
  robot: [
    "A robot moves its tool to a target and checks its position.",
    [0, "Plan", "The controller works out how each joint should move."],
    [2, "Reach", "The joints turn to move the end of the arm."],
    [
      3,
      "Check",
      "Sensors report the angles. The controller corrects any difference.",
    ],
  ],
  ev: [
    "A battery pack stores energy and supplies electricity to a motor.",
    [0, "Store", "Cells store energy in chemical form."],
    [
      0,
      "Supply",
      "When the motor needs power, current flows from groups of cells.",
    ],
    [
      1,
      "Protect",
      "The enclosure shields the cells. Electronics check for overheating and low voltage.",
    ],
  ],
  jet: [
    "A jet engine pushes air backwards to move the aircraft forwards.",
    [0, "Move air", "The fan pushes a large stream of air backwards."],
    [
      1,
      "Squeeze and heat",
      "Some air enters the core. It is squeezed before fuel burns in it.",
    ],
    [
      3,
      "Keep turning",
      "Hot gas turns turbines that drive the compressor and fan.",
    ],
  ],
};
export const plainParts: Record<string, string[]> = {
  motor: [
    "The stator is the outer ring of coils. The coils stay still, but their magnetic pull moves around the ring.",
    "The rotor is the metal centre. The moving magnetic field makes it turn. The shaft turns with it to drive a fan or a pump.",
    "The bearing holds the shaft in place. Balls roll between two rings so the shaft can spin with very little rubbing.",
    "The coils heat up as electricity flows. A fan on the shaft blows air over the ridges outside the motor to carry heat away.",
  ],
  engine: [
    "Fuel delivery controls how much fuel mixes with the incoming air. The piston draws this mixture into the cylinder.",
    "The valves are two small doors. One lets the mixture in. The other lets burnt gases out. The camshaft times when they open.",
    "Just as the piston finishes squeezing the mixture, the spark plug fires. The mixture burns and expanding gas pushes the piston down.",
    "The rod connects the piston to an off-centre pin on the crank. Like a foot pushing a bicycle pedal, the piston pushes down and the crank turns.",
  ],
};
export const closeups: Record<string, string[]> = {
  motor: ["Stator laminations", "Rotor stack", "Output shaft"],
  engine: ["Intake valve", "Piston", "Connecting rod", "Exhaust valve"],
};
