// First encounters and explicit connections between the four study points.
// The sequence describes functions, not a service or disassembly procedure.
export const examples: Record<string, [string, string, string, string]> = {
  ac: [
    "After a hot afternoon, the room cools down. Put your attention on the heat that has left the room. Where could it have gone?",
    "The indoor unit collects heat. The refrigerant carries it outside, where the fan moves air through the guard to help release it.",
    "Refrigerant",
    "A fluid that absorbs and releases heat as its pressure and state change.",
  ],
  motor: [
    "A conveyor starts as soon as the motor receives power. Which part moves first if the outer ring stays still?",
    "The stator creates a moving field. The rotor follows it. A bearing supports the shaft while the fan moves cooling air.",
    "Slip",
    "How far the rotor falls behind the travelling field, expressed as a fraction of field speed.",
  ],
  engine: [
    "A piston moves up and down, but the wheel needs to turn. Follow one firing cycle to see how the direction of motion changes.",
    "Fuel enters with air through a valve. The valves close, the charge is compressed and the spark starts combustion. The rod pushes the crank round.",
    "Charge",
    "The air and fuel inside a cylinder before combustion.",
  ],
  pump: [
    "A water tank sits above a well. What must happen between the intake and the outlet for water to reach that height?",
    "Water passes the strainer and flows along the suction pipe. The spinning impeller adds energy before the water leaves through the discharge pipe.",
    "Prime",
    "The liquid filling the pump before it begins moving water.",
  ],
  bike: [
    "A rider waits at a red light. The engine turns, the motorcycle stays still, and the rider holds the lever in.",
    "The lever moves the cable. The release mechanism unloads the friction plates, so they can slide without forcing the hub to turn with them.",
    "Free play",
    "The small movement before a control begins to pull on its cable.",
  ],
  transformer: [
    "A device needs a lower alternating voltage than the incoming supply. How can two separate coils transfer energy?",
    "Conductors connect to the windings through insulated terminals. The changing field links the coils. Cooling removes heat from the assembly.",
    "Winding",
    "A length of insulated conductor wrapped into a series of turns.",
  ],
  lathe: [
    "A workshop needs a round shaft just a little thinner than the original bar. Which part should turn and which should travel?",
    "The drive rotates the chuck. The slide sets the depth of cut. The carriage moves the tool along the rotating workpiece.",
    "Feed",
    "How far the cutting tool advances per turn or per unit of time.",
  ],
  diesel: [
    "A generator must run without spark plugs. Follow the air into a cylinder and look for the source of the heat that starts combustion.",
    "The manifold supplies air. A piston in the block compresses it. Fuel reaches the head, burns and drives the piston. Rotation passes to the transmission.",
    "Injection",
    "Delivering fuel as a controlled spray into the cylinder.",
  ],
  hydraulics: [
    "A lift platform rises straight up while the pump motor turns. How can oil transfer that force?",
    "The barrel confines oil. Pressure acts on the piston. The seal keeps the fluid from crossing to the other chamber. The rod pushes the load.",
    "Pressure",
    "Force spread over an area. One megapascal (MPa) gives 100 newtons on each square centimetre.",
  ],
  compressor: [
    "A spray gun works for a short time even after the motor stops. Where is the stored energy?",
    "The controls start the pump. It compresses air into the receiver. The delivery panel passes air to the tool at the selected pressure.",
    "Free air",
    "A volume of air measured at the stated inlet conditions before compression.",
  ],
  cnc: [
    "A part has a pocket of the right shape but in the wrong place. Which setting could move the entire cut?",
    "The console defines the starting coordinates. The changer selects a cutter. The spindle turns it while the table supports the work.",
    "Work origin",
    "The zero point used to locate every programmed feature on the part.",
  ],
  wind: [
    "The blades turn slowly, yet a generator inside the turbine produces electricity. Follow the turning force from the blades.",
    "Wind turns the blades and hub. The shaft carries this rotation into the nacelle, where the generator converts mechanical energy to electricity.",
    "Pitch",
    "The angle of a blade around its long axis.",
  ],
  solar: [
    "A small patch of shade reduces the output of a panel. How can a change to one area affect the rest?",
    "Light passes through the cover. Cells produce electricity. Interconnects join them into a circuit, and the backing supports the assembly.",
    "Series",
    "A single path through several components, so the same current passes through each.",
  ],
  robot: [
    "A robot picks up a cup in exactly the wrong place every time. Is the position inconsistent or consistently offset?",
    "The controller requests a position. Drives move the arm. Encoders report angles so the controller can correct the next movement.",
    "Feedback",
    "A measured result sent back to the controller to compare with its target.",
  ],
  ev: [
    "An electric car shows charge remaining but limits acceleration. Why might one group of cells affect the whole pack?",
    "Modules deliver energy inside the enclosure. The end cover closes the compartment. Perimeter hardware holds the joint together and helps protect the modules.",
    "Module",
    "A set of cells connected and supported together within the larger battery.",
  ],
  jet: [
    "A plane begins to roll before the wheels leave the runway. Follow the moving air that supplies the forward push.",
    "The fan moves incoming air. The compressor squeezes the core stream. Fuel burns in the combustor and the turbine extracts work to keep the compressor turning.",
    "Bypass",
    "Air pushed by the fan that travels around the hot core.",
  ],
};
export const singular: Record<string, string> = {
  hours: "hour",
  minutes: "minute",
  turns: "turn",
  cycles: "cycle",
  seconds: "second",
  amperes: "ampere",
  "cm²": "square centimetre",
};
