import fs from "node:fs";
import { build, buildSync } from "esbuild";
import { createRequire } from "node:module";
import { base, partsInfo, more } from "./content/base.mjs";
const read = (p) => fs.readFileSync(p),
  json = (p) => JSON.parse(read(p));
const output = "dist";
fs.mkdirSync(output + "/models", { recursive: true });
fs.copyFileSync("guide.html", output + "/guide.html");
fs.mkdirSync(output + "/views", { recursive: true });
buildSync({
  entryPoints: ["src/engine.ts"],
  platform: "node",
  bundle: true,
  outfile: "build-engine.cjs",
});
const { validate, normalize } = createRequire(import.meta.url)(
  "./build-engine.cjs",
);
const world = json("content/v2/skills.json");
const skills = world.skills;
function caseFrom(c, m, i) {
  const key = m.parts.find((p) => p.name === c.part)?.key;
  if (!key) throw Error(m.id + " unknown part " + c.part);
  const tests = c.tests.map(
    ([label, tool, minutes, faulty, healthy, informative], idx) => ({
      id: "check_" + idx,
      label,
      tool,
      minutes,
      faulty,
      healthy,
      informative,
      distractor: !informative && faulty === healthy,
    }),
  );
  const best = tests
    .filter((t) => t.informative)
    .sort((a, b) => a.minutes - b.minutes);
  if (best.length < 2) throw Error("Two evidence sources required " + c.title);
  const verify = best.filter((x) => x.faulty !== x.healthy).at(-1);
  if (!verify) throw Error("Missing verification " + c.title);
  const minutes = best.reduce((n, t) => n + t.minutes, 0);
  const s = {
    schema: 1,
    model: m.id,
    id: m.id + ".exercise." + (i + 1),
    domain: m.domain,
    title: c.title,
    complaint: c.complaint,
    cause: c.cause,
    skills: [
      "test.that.discriminates",
      "trace.power.to.output",
      "confirm.the.repair",
    ],
    budget_minutes: tests.reduce((n, t) => n + t.minutes, 0),
    tests,
    healthy_state: { normal: true },
    inject: { node: key, visual: "service", set: { normal: false } },
    fix: {
      steps: [
        { action: "service", node: key },
        { action: "verify", test: verify.id, expect: "healthy" },
      ],
    },
    expert_path: best.map((t) => t.id),
    expert_minutes: minutes,
    why_prompt:
      "Which observation best distinguishes your diagnosis from another possible cause?",
    why_keywords: c.why_keywords,
  };
  return s;
}
const raw = json("content/content.json");
let credits =
  "BREAKPOINT   /   ASSET CREDITS\n\nAll listed external models are used under CC BY 4.0.\nhttps://creativecommons.org/licenses/by/4.0/\nFiles are locally packaged. Viewing changes include grouping, shading, framing, selective visibility and motion. No creator endorsement is implied. Preview images rendered from the credited assets.\n\n";
const result = [];
for (const m of [...base, ...raw]) {
  const buf = read(m.file ? "content/v2/" + m.file : "assets/" + m.id + ".glb");
  const g = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)));
  if (
    [...(g.images || []), ...(g.buffers || [])].some(
      (i) => i.uri && !i.uri.startsWith("data:"),
    )
  )
    throw Error("External URI");
  const names = g.nodes.filter((n) => n.mesh !== undefined);
  let original;
  if (m.file) {
    m.parts = names.map((n) => ({
      key: n.name,
      name: n.name
        .replace(/^(pump|bike)_/, "")
        .replaceAll("_", " ")
        .replace(/^./, (x) => x.toUpperCase()),
      meshes: [n.mesh],
      info: partsInfo(n.name),
      hidden: n.name.startsWith("part."),
    }));
    original = json("content/v2/" + m.scenario);
    original.budget_minutes = m.budget;
    original.skills = normalize(
      original.skills,
      skills.map((x) => x.id),
      world.legacy_map,
    );
    original.tests.forEach((t, i) => (t.target = m.targets[i]));
    original.cause = m.cause;
    m.cases = more[m.id];
  } else {
    m.credit = g.asset.extras;
    if (!m.credit.license.includes("BY-4.0"))
      throw Error("Check licence " + m.id);
    credits +=
      m.name +
      "   /   " +
      m.credit.title +
      "\n" +
      m.credit.author +
      "\n" +
      m.credit.source +
      "\n" +
      m.credit.license +
      "\n\n";
  }
  const used = new Set();
  for (const [i, p] of m.parts.entries()) {
    p.key ??= "group_" + i;
    for (const n of p.meshes) {
      if (!g.meshes[n] || used.has(n))
        throw Error(m.id + " duplicate or unknown mesh " + n);
      used.add(n);
    }
  }
  if (new Set(m.parts.map((p) => p.key)).size !== m.parts.length)
    throw Error("Duplicate part key");
  m.cases = m.cases.map((c, i) => caseFrom(c, m, i));
  if (original) m.cases.unshift(original);
  for (const c of m.cases)
    validate(
      c,
      m.parts.map((p) => p.key),
    );
  if (!/^[a-z0-9_-]+$/.test(m.id) || result.some((x) => x.id === m.id))
    throw Error("Invalid id");
  if (m.id === "jet") {
    m.omit = [7, 8, 9, 24, 25, 26, 29, 30, 32, 34, 36, 38, 39, 40, 41].map(
      (k) => g.nodes.find((n) => n.name === "Object_" + k).mesh,
    );
    m.view = [-1.45, 0.69, 1.85];
    m.skin = {};
    for (const n of names) {
      const i = Number(n.name.split("_")[1]);
      m.skin[n.mesh] =
        i <= 3
          ? "#38485b"
          : i <= 5
            ? "#74889d"
            : i === 18
              ? "#424e58"
              : i <= 17
                ? "#70849b"
                : i === 37
                  ? "#ff722d"
                  : i >= 31 && i <= 36
                    ? "#eb6125"
                    : i >= 43
                      ? "#748596"
                      : [7, 8, 9, 25, 30].includes(i)
                        ? "#31465d"
                        : [38, 39, 40, 41].includes(i)
                          ? "#8b9bac"
                          : "#a3b4c2";
    }
  }
  const colors = {
    solar: ["#244878", "#637384", "#6e99bd"],
    cnc: [
      "#727f8f",
      "#394959",
      "#b3bac2",
      "#d24717",
      "#465161",
      "#707782",
      "#425161",
    ],
    ev: ["#57677b", "#d45518", "#7e8993", "#354253"],
    diesel: [
      "#394555",
      "#697782",
      "#81929f",
      "#d9551a",
      "#475567",
      "#82909a",
      "#48515a",
    ],
    lathe: [
      "#354659",
      "#5c8891",
      "#748491",
      "#19777c",
      "#56737c",
      "#d76a23",
      "#364453",
      "#637180",
    ],
    gearbox: [
      "#87949e",
      "#a7b7c2",
      "#485967",
      "#d86623",
      "#8997a6",
      "#a9b2bb",
      "#415365",
      "#767e8a",
    ],
    transformer: [
      "#ab4426",
      "#46526b",
      "#b6753d",
      "#475568",
      "#717b85",
      "#8795a8",
    ],
    wind: ["#d2d7dd", "#ed6810", "#71808d", "#53647a", "#97a2ab", "#344252"],
  };
  if (colors[m.id]) {
    m.skin = {};
    m.parts.forEach((p, i) =>
      p.meshes.forEach((k) => (m.skin[k] = colors[m.id][i])),
    );
  }
  m.omit ??= [];
  m.animation = {
    cnc: "Teardown",
    hydraulics: "Stroke",
    wind: "Rotor",
    robot: "Joint motion",
  }[m.id];
  if (m.id === "pump") {
    for (const p of m.parts)
      if (["pump_impeller", "pump_shaft", "pump_coupling"].includes(p.key))
        p.spin = [1, 0, 0];
    m.animation = "Drive";
  }
  if (m.id === "jet") {
    for (const p of m.parts)
      if (/fan rotor|fan blades|inlet fan|front fan/i.test(p.name))
        p.spin = [1, 0, 0];
    if (m.parts.some((p) => p.spin)) m.animation = "Fan";
  }
  delete m.path;
  result.push(m);
  const dest = output + "/models/" + m.id + ".js";
  if (!fs.existsSync(dest) || !process.argv.includes("--fast"))
    fs.writeFileSync(dest, 'window.payload="' + buf.toString("base64") + '";');
}
if (
  new Set(result.flatMap((m) => m.cases.map((c) => c.id))).size !==
  result.flatMap((m) => m.cases).length
)
  throw Error("Duplicate case id");
for (const f of [
  "three",
  "lucide",
  "@fontsource-variable/inter",
  "@fontsource/ibm-plex-mono",
])
  credits += "\n\n" + f + "\n" + read("node_modules/" + f + "/LICENSE");
fs.writeFileSync(output + "/Credits.txt", credits);
fs.writeFileSync(
  output + "/catalog.js",
  "window.skills=" +
    JSON.stringify(skills) +
    ";window.catalog=" +
    JSON.stringify(result) +
    ";",
);
fs.copyFileSync(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  output + "/inter.woff2",
);
fs.copyFileSync(
  "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
  output + "/mono.woff2",
);
for (const file of fs.readdirSync("views").filter((f) => f.endsWith(".png")))
  fs.copyFileSync("views/" + file, output + "/views/" + file);
for (const file of ["index.html", "style.css"])
  fs.copyFileSync("src/" + file, output + "/" + file);
await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  minify: true,
  legalComments: "inline",
  outfile: output + "/app.js",
  target: "es2022",
});
console.log(
  result.length,
  "machines",
  result.reduce((n, m) => n + m.cases.length, 0),
  "cases",
);

await import("./planetary/pack.mjs");
fs.copyFileSync("planetary/integrated.html", "dist/gearbox.html");

await import("./ac/pack.mjs");
fs.copyFileSync("ac/integrated.html", "dist/ac.html");

(await import("./classroom/catalog.mjs")).classroom(
  result,
  skills,
  caseFrom,
  validate,
);
// Leave the standalone classroom demo's entry point untouched.
const classic = read("src/index.html").toString();
const entry = classic.replace(
  /<script defer src="catalog\.js"><\/script>\s*<script defer src="app\.js"><\/script>/,
  '<script defer src="launch.js"></script>',
);
if (entry === classic) throw Error("Missing workbench scripts in entry template");
fs.writeFileSync("dist/index.html", entry);
fs.copyFileSync("src/launch.js", "dist/launch.js");

(await import("./classroom/academy.mjs")).academy(
  result,
  skills,
  caseFrom,
  validate,
);
