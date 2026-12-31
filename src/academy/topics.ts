// Component numbers refer to catalog groups. A null entry is taught in the diagram only.
type Topic = {
  goal: string;
  principle: string;
  deeper: string;
  limit: string;
  path: [number | null, string, string][];
  change: [string, string, string, string];
  rate: [string, number, string, string];
};
export const topicsByMachine: Record<string, Topic> = {
  ac: {
    goal: "How can a room get cooler while the air outside the unit gets warmer?",
    principle:
      "Picture a cold drink collecting water on its surface. The indoor coil is cold too. Air gives up heat and moisture there. A fluid called refrigerant carries the heat outdoors.",
    deeper:
      "The compressor raises the vapour pressure and temperature. Outdoors the fluid releases heat and becomes liquid. A restriction lowers its pressure so it can absorb heat again.",
    limit:
      "The outdoor coil rejects both the heat removed indoors and the electrical work supplied. Cooling power can exceed electrical input because heat is moved.",
    path: [
      [4, "Indoor unit", "takes heat from room air and collects water"],
      [
        0,
        "Outdoor unit",
        "houses the compressor and the coil that releases heat",
      ],
      [1, "Outdoor fan", "moves outside air over the hot coil"],
      [
        2,
        "Fan guard",
        "keeps objects away from the moving blades while letting air pass",
      ],
    ],
    change: [
      "Leaves cover the outdoor guard at the same fan speed.",
      "Less air crosses the hot coil",
      "More air crosses the hot coil",
      "The coil loses heat less easily because less air reaches it.",
    ],
    rate: ["cooling delivered", 3, "hours", "kWh"],
  },
  motor: {
    goal: "How can a fixed ring of wire make a shaft turn without touching it?",
    principle:
      "Think of a magnet sweeping past a metal wheel. Changing magnetic fields create electric currents inside the wheel. Their interaction produces a turning effect called torque.",
    deeper:
      "Three alternating currents peak at different times. Together they make a rotating magnetic field. Relative motion induces current in the rotor bars.",
    limit:
      "Slip is the speed gap divided by field speed. With a field at 1500 rpm and a rotor at 1440 rpm, slip is 60 ÷ 1500 = 4%. At synchronous speed an ideal cage produces no induction torque.",
    path: [
      [6, "Stator", "creates the rotating field while staying fixed"],
      [7, "Rotor and shaft", "turns inside the field and delivers torque"],
      [2, "Drive-end bearing", "supports the turning shaft at the output end"],
      [1, "Cooling fan", "moves air over the frame to carry heat away"],
    ],
    change: [
      "A running motor takes a slightly heavier load at constant supply frequency.",
      "The rotor slows a little",
      "The field reverses",
      "The larger speed gap allows more current and torque in normal stable operation.",
    ],
    rate: ["shaft revolutions", 1440, "minutes", "turns"],
  },
  engine: {
    goal: "How does a short push on a piston keep a wheel turning?",
    principle:
      "Imagine pushing a bicycle pedal. Inside the cylinder a burning mixture pushes a piston down. A rod turns that straight movement into rotation. The spinning crank helps carry the piston through the other strokes.",
    deeper:
      "During intake the piston draws in a fresh charge. Compression squeezes it. A spark near the end of compression starts combustion. Expansion gives power, then exhaust pushes spent gases out.",
    limit:
      "One complete cycle takes 720° of crank rotation. The camshaft turns once in that interval. The model uses idealised valve events, without real valve overlap.",
    path: [
      [2, "Fuel delivery", "meters fuel into the incoming air"],
      [
        4,
        "Valve train",
        "opens and closes the gas passages at the right times",
      ],
      [0, "Ignition", "creates the spark near the end of compression"],
      [3, "Crank and rod", "converts piston travel into shaft rotation"],
    ],
    change: [
      "The spark is absent for one cycle.",
      "That cycle loses its normal power stroke",
      "The piston produces twice the work",
      "Without ignition the compressed mixture cannot provide its normal expansion work.",
    ],
    rate: ["crank rotation", 2, "cycles", "turns"],
  },
  pump: {
    goal: "How does spinning a wheel send water up a pipe?",
    principle:
      "Imagine water flying off a spinning wet umbrella. Inside a water-filled pump the rotating wheel adds energy to the water. Water moves outwards and more flows into the low-pressure centre.",
    deeper:
      "The impeller increases water velocity. The widening casing slows the flow and converts part of that motion to pressure. Priming means filling the flow path with liquid.",
    limit:
      "For a fixed speed, the actual delivery depends on both pump and piping. Low inlet pressure can form vapour bubbles that collapse as pressure rises. This is cavitation.",
    path: [
      [19, "Strainer", "catches debris before water enters"],
      [26, "Suction pipe", "brings water to the centre of the wheel"],
      [14, "Impeller", "adds energy to the liquid by spinning"],
      [13, "Discharge pipe", "carries pressurised water away"],
    ],
    change: [
      "The inlet screen collects debris at the same pump speed.",
      "Delivery falls",
      "Delivery doubles",
      "A restricted inlet leaves less water available to the impeller.",
    ],
    rate: ["water delivered", 20, "minutes", "litres"],
  },
  bike: {
    goal: "How can a motorcycle stop while its engine keeps turning?",
    principle:
      "Press your palms together and move one sideways. Friction makes the other follow. A clutch presses alternating plates together to transmit turning force. Releasing that pressure lets them move separately.",
    deeper:
      "With the lever released, springs clamp the stack. Squeezing the lever pulls the cable to reduce clamping force. Free play is the small initial travel before the cable starts to pull.",
    limit:
      "Torque capacity rises with clamping force, surface friction, effective radius and the number of active interfaces. Sliding at speed turns some mechanical power into heat.",
    path: [
      [52, "Clutch lever", "takes the rider’s hand input"],
      [44, "Clutch cable", "transmits the pull to the release mechanism"],
      [47, "Clutch friction plate 01", "grips a steel plate when clamped"],
      [51, "Clutch hub", "connects the driven plates to the gearbox input"],
    ],
    change: [
      "Clamping force falls under a heavy load.",
      "Engine speed can rise without matching road speed",
      "The plates grip more firmly",
      "With less clamping force the plates can slip relative to one another.",
    ],
    rate: ["hub rotation at steady speed", 600, "minutes", "turns"],
  },
  transformer: {
    goal: "How can voltage change without a rotating shaft?",
    principle:
      "An alternating electric current repeatedly changes direction. In a coil it produces a changing magnetic field. That field passes through a second coil and creates voltage across its ends.",
    deeper:
      "The core guides magnetic flux, the field passing through the turns. In an ideal transformer each turn links the same changing flux. More turns give more voltage.",
    limit:
      "With negligible losses the power entering equals the power leaving. Doubling secondary voltage halves the available current for the same power. Winding resistance causes heating under load.",
    path: [
      [
        2,
        "Phase connections",
        "join the circuit conductors to the winding terminals",
      ],
      [
        1,
        "Terminal insulators",
        "keep live connections separated from their supports",
      ],
      [
        0,
        "Coil assembly",
        "links the windings through a changing magnetic field",
      ],
      [4, "Cooling assemblies", "carry winding heat away with moving air"],
    ],
    change: [
      "Secondary turns double while flux and frequency stay the same.",
      "Secondary voltage doubles",
      "Secondary voltage halves",
      "Each additional turn contributes the same induced voltage.",
    ],
    rate: ["ideal secondary voltage at 2 volts per turn", 2, "turns", "V"],
  },
  lathe: {
    goal: "How does a rough metal bar become a smooth round shaft?",
    principle:
      "The workpiece spins and a cutting edge peels off a thin chip. Moving the tool along the spinning bar creates a cylinder. Moving it towards the centre reduces the radius.",
    deeper:
      "Feed per revolution is the distance travelled by the cutting edge in one full turn. The tailstock can support the far end of a long workpiece.",
    limit:
      "A radial cut of 1 mm removes 2 mm from the diameter. At fixed spindle speed, the speed of the surface under the tool falls as diameter decreases.",
    path: [
      [3, "Headstock drive", "supplies rotation to the spindle"],
      [2, "Chuck and spindle", "grips and rotates the workpiece"],
      [4, "Tool slide", "positions the cutting edge across the workpiece"],
      [5, "Carriage and feed", "advances the tool along the bed"],
    ],
    change: [
      "Feed per turn doubles at unchanged spindle speed.",
      "The tool travels twice as far in a minute",
      "The workpiece stops turning",
      "The same number of turns now moves the tool farther.",
    ],
    rate: ["tool travel", 2, "minutes", "mm"],
  },
  diesel: {
    goal: "What starts combustion in a diesel engine without a spark plug?",
    principle:
      "A bicycle pump gets warm when you compress air. A diesel piston compresses air until it is hot enough to ignite finely sprayed fuel. Expanding gases push the piston back down.",
    deeper:
      "Air enters through a manifold, a shared passage. Fuel injection near the end of compression starts combustion after a short delay. A crank converts the piston force to turning force.",
    limit:
      "The ignition delay depends on air temperature, pressure and fuel properties. Poor spray formation can leave fuel-rich regions even when total airflow is sufficient.",
    path: [
      [5, "Side manifolds", "route gas to or from the cylinders"],
      [
        4,
        "Cylinder head lines",
        "carry fluid to connections at the cylinder head",
      ],
      [1, "Engine block", "houses the cylinders where pistons move"],
      [
        2,
        "Transmission housing",
        "encloses the drive components taking rotation to the load",
      ],
    ],
    change: [
      "One injector supplies too little fuel at the same speed.",
      "That cylinder delivers less work",
      "That cylinder delivers more work",
      "Less fuel releases less energy during the power stroke.",
    ],
    rate: ["fuel used at steady load", 8, "hours", "litres"],
  },
  hydraulics: {
    goal: "How can a small stream of oil lift a heavy load?",
    principle:
      "A syringe pushes liquid against a sliding piston. In a cylinder, oil pressure pushes on a broad face. A larger face gives more force at the same pressure.",
    deeper:
      "Pressure means force per unit area. With the other side vented, extension force ideally equals pressure times piston area. Flow is volume per second and sets travel speed.",
    limit:
      "The rod occupies part of the return face. At equal flow, retraction is faster and develops less force. Leakage and friction reduce real performance.",
    path: [
      [0, "Cylinder barrel", "contains pressurised fluid"],
      [null, "Piston", "separates chambers and receives the pressure force"],
      [null, "Piston seal", "limits leakage between chambers"],
      [1, "Piston rod", "transfers linear force to the load"],
    ],
    change: [
      "Piston area doubles at the same pressure with negligible back pressure.",
      "Ideal extension force doubles",
      "Ideal extension force halves",
      "Each square centimetre receives the same force as before.",
    ],
    rate: ["ideal extension force at 1 MPa", 100, "cm²", "N"],
  },
  compressor: {
    goal: "Why can an air tool keep running after its pump pauses?",
    principle:
      "Squeeze air into a smaller space and the pressure rises. A pump stores compressed air in a tank called a receiver. The tool draws from this reserve between pump cycles.",
    deeper:
      "A piston draws air through an inlet valve. On the return stroke the pressure rises until the delivery valve opens. A regulator controls the pressure supplied to the tool.",
    limit:
      "Compression heats the gas. A cooling sealed tank can lose pressure without losing air. Compare pressures at the same temperature before inferring a leak.",
    path: [
      [3, "Power controls", "start and stop the drive in response to demand"],
      [1, "Compressor housing", "contains the mechanism that squeezes air"],
      [0, "Air receiver", "stores compressed air between cycles"],
      [2, "Delivery panel", "connects the stored supply to the tool"],
    ],
    change: [
      "A tool draws more air than the pump supplies at constant temperature.",
      "Receiver pressure falls",
      "Receiver pressure rises",
      "The tank loses more air than it gains.",
    ],
    rate: ["free air supplied at steady delivery", 80, "minutes", "litres"],
  },
  cnc: {
    goal: "How does a drawing become a precisely cut metal pocket?",
    principle:
      "Imagine tracing a shape with a pencil. A computer guides a spinning cutter along a programmed path instead. The table holds the work while the cutting edges remove material.",
    deeper:
      "The work offset tells the controller where the part begins. Feed is the speed of travel relative to the work. The spindle sets how often the cutting edges pass.",
    limit:
      "Feed per tooth equals feed per minute divided by spindle revolutions per minute and the number of cutting edges. Increasing spindle speed at constant feed reduces chip load.",
    path: [
      [3, "Operator console", "accepts the program and work position settings"],
      [6, "Tool changer", "brings the requested cutter into position"],
      [1, "Spindle head", "rotates the cutting tool"],
      [0, "Work table", "supports the workpiece during cutting"],
    ],
    change: [
      "The work origin shifts by 2 mm along one axis while the program stays unchanged.",
      "The whole cut shifts along that axis",
      "The cutter diameter doubles",
      "The coordinates refer to the new origin.",
    ],
    rate: ["feed travel along a straight path", 120, "minutes", "mm"],
  },
  wind: {
    goal: "How does moving air turn a generator?",
    principle:
      "Wind passes around shaped blades. The resulting force has a sideways component that turns the rotor. A generator converts this rotation to electrical power.",
    deeper:
      "Pitch is the angle of a blade about its long axis. Changing it alters the aerodynamic force. The nacelle is the housing at the top of the tower.",
    limit:
      "Available wind power scales with the cube of wind speed at fixed air density and swept area. Output is limited by controls, losses and rated power.",
    path: [
      [0, "Rotor blades", "capture energy from moving air"],
      [1, "Rotor hub", "joins the blades into one rotating assembly"],
      [2, "Main shaft", "transmits rotation into the drive train"],
      [3, "Nacelle", "houses the generating machinery above the tower"],
    ],
    change: [
      "One blade has a different pitch from its neighbours in uniform wind.",
      "Loading can vary once per revolution",
      "All blades necessarily produce equal force",
      "The different blade angle changes the force as the rotor turns.",
    ],
    rate: ["electrical energy at a steady 2 MW", 2, "hours", "MWh"],
  },
  solar: {
    goal: "How can a panel deliver electricity without moving parts?",
    principle:
      "Light transfers energy to charges in a solar cell. An internal electric field separates them. Connecting a load gives charges a path around the circuit, producing current.",
    deeper:
      "Current describes the flow of charge. Voltage describes energy per unit charge. Cells in series share a current and add their voltages. Power in watts equals volts times amperes.",
    limit:
      "One shaded cell can constrain a series string. Bypass diodes can route current around a group, reducing available voltage while limiting reverse stress.",
    path: [
      [2, "Front cover", "passes light through a protective layer"],
      [0, "Cell array", "converts incoming light to electrical energy"],
      [null, "Cell interconnect", "joins neighbouring cells electrically"],
      [1, "Frame and backing", "supports and protects the panel from behind"],
    ],
    change: [
      "A layer of dust blocks light across the whole panel at fixed temperature.",
      "Available current falls",
      "Available current increases",
      "Less light reaches the cells to produce mobile charges.",
    ],
    rate: ["electrical power at a steady 20 V", 20, "amperes", "W"],
  },
  robot: {
    goal: "How does a robot return a tool to the same point?",
    principle:
      "Try reaching for a cup using your shoulder and elbow. A robot combines several joint angles in the same way. It measures its position and corrects differences from the command.",
    deeper:
      "An encoder reports joint position to the controller. The tool centre point is the working tip relative to the wrist. Both position feedback and this offset must be accurate.",
    limit:
      "A small joint angle error can create a large tip displacement at long reach. Repeatability measures consistency across attempts. A repeatable position can still be offset from the target.",
    path: [
      [null, "Controller", "compares a target with measured position"],
      [null, "Joint drive", "provides torque to move a joint"],
      [0, "Articulated arm", "combines joint motions to position the wrist"],
      [null, "Encoder", "reports joint position for correction"],
    ],
    change: [
      "The tool is longer than the controller setting assumes.",
      "The real tip can miss the target repeatedly",
      "The encoder must stop working",
      "Correct joint positions cannot compensate for an incorrect tool length setting.",
    ],
    rate: ["parts moved at one part per cycle", 12, "minutes", "parts"],
  },
  ev: {
    goal: "Why can a charged battery still struggle during acceleration?",
    principle:
      "Cells store chemical energy. When a motor demands more current, each cell loses some voltage internally. A weak group can drop below its allowed voltage before other groups do.",
    deeper:
      "A module groups cells together. The battery management system monitors voltages and temperatures. Cooling carries away the heat produced when current flows.",
    limit:
      "For a fixed internal resistance, voltage loss scales with current and heating scales with current squared. Doubling current gives four times the resistive heating.",
    path: [
      [null, "Cell module", "stores energy and supplies electrical current"],
      [0, "Battery enclosure", "surrounds the modules and protects them"],
      [1, "Raised end cover", "closes the raised compartment"],
      [2, "Perimeter hardware", "clamps the edges of the pack together"],
    ],
    change: [
      "Current doubles at constant internal resistance.",
      "Internal voltage loss doubles",
      "Internal voltage loss halves",
      "Voltage loss equals current times internal resistance.",
    ],
    rate: ["energy delivered at a steady 6 kW", 6, "hours", "kWh"],
  },
  jet: {
    goal: "Why does a jet move forward when it pushes air backwards?",
    principle:
      "Think of a balloon flying as air escapes. The fan accelerates a large stream of air backwards. A smaller stream passes through the core, where fuel supplies energy to keep the machinery turning.",
    deeper:
      "The compressor raises air pressure. Fuel burns in the combustor. Expanding gas turns turbines connected by shafts to the compressor and fan. The nozzle accelerates the remaining stream.",
    limit:
      "With matched exit and ambient pressures, a simplified stream produces thrust equal to mass flow times velocity increase. A turbofan combines contributions from core and bypass streams.",
    path: [
      [1, "Fan blades", "accelerate the large incoming air stream"],
      [4, "Front compressor", "raises air pressure in the core"],
      [7, "Combustor section", "adds heat by burning fuel"],
      [
        8,
        "High-pressure turbine",
        "extracts work to drive the high-pressure compressor",
      ],
    ],
    change: [
      "The same mass of air each second gains more rearward speed with equal exit and ambient pressures.",
      "Forward thrust increases",
      "Forward thrust decreases",
      "A greater change in momentum each second gives a greater reaction force.",
    ],
    rate: ["air passing the fan at steady flow", 40, "seconds", "kg"],
  },
};
