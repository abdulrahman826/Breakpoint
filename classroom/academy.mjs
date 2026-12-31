import fs from "node:fs";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
export function academy(result, skills, caseFrom, validate) {
  globalThis.window = {};
  createRequire(import.meta.url)("../dist/demo/catalog.js");
  const catalog = structuredClone([
    ...window.catalog,
    ...result.filter((m) => !window.catalog.some((d) => d.id === m.id)),
  ]);
  delete globalThis.window;
  for (const m of catalog) {
    // Keep the classic multi-step workshop intact. Use two recorded findings
    // and a single service group for its two introductory course adaptations.
    if (m.id === "pump" || m.id === "bike") {
      const pump = m.id === "pump",
        c = m.cases[0];
      m.cases[0] = caseFrom(
        {
          title: pump
            ? "Suction joint air leak"
            : "Worn clutch friction plates",
          complaint: c.complaint,
          cause: c.cause,
          part: pump ? "Suction gasket" : "Clutch friction plate 01",
          why_keywords: c.why_keywords,
          tests: (pump
            ? [
                [0, "Compare casing water level"],
                [3, "Review intake screen"],
                [5, "Review suction joint leak trace"],
                [7, "Compare coupling alignment"],
              ]
            : [
                [0, "Review lever travel"],
                [1, "Review slip test record"],
                [2, "Compare lubricant grade"],
                [4, "Compare friction plate thickness"],
              ]
          ).map(([i, label]) => {
            const t = c.tests[i];
            return [
              label,
              "Recorded observation",
              t.minutes,
              t.faulty,
              t.healthy,
              t.informative,
            ];
          }),
        },
        m,
        4,
      );
      m.parts = m.parts.filter((p) => !p.hidden);
    }
    if (m.id === "ac") m.animation = "Fan and compressor";
    for (const c of m.cases) {
      validate(
        c,
        m.parts.map((p) => p.key),
      );
      if (
        c.tests.filter((t) => t.informative).length !== 2 ||
        c.tests.length < 3
      )
        throw Error(c.id);
    }
  }
  const ids = catalog.flatMap((m) => m.cases.map((c) => c.id));
  if (new Set(ids).size !== ids.length) throw Error("Duplicate course case id");
  fs.writeFileSync(
    "dist/study-data.js",
    "window.skills=" +
      JSON.stringify(skills) +
      ";window.catalog=" +
      JSON.stringify(catalog) +
      ";",
  );
  const html = fs
    .readFileSync("gearbox-preview/index.html", "utf8")
    .replace("style.css", "study.css")
    .replace("catalog.js", "study-data.js")
    .replace("app.js", "study.js")
    .replace("gearbox.png", "views/gearbox.png")
    .replace(
      '<div id="shadow">',
      '<div id="markers" hidden></div><img id="fallbackImage" alt=""><div id="renderMsg" role="status"></div><div id="shadow">',
    );
  fs.writeFileSync("dist/study.html", html);
  fs.writeFileSync(
    "dist/study.css",
    fs.readFileSync("gearbox-preview/style.css", "utf8") +
      fs.readFileSync("classroom/academy.css", "utf8"),
  );
  buildSync({
    entryPoints: ["src/academy/start.ts"],
    bundle: true,
    minify: true,
    legalComments: "inline",
    target: "es2022",
    outfile: "dist/study.js",
  });
  console.log("Learning library:", catalog.length, "courses");
}
