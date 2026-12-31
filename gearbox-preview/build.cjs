const fs = require("node:fs"),
  esbuild = require("esbuild");
const out = "dist/gearbox-preview";
fs.mkdirSync(out, { recursive: true });
global.window = {};
require("../dist/catalog.js");
const gear = window.catalog.find((x) => x.id === "gearbox");
if (gear.cases.length !== 5) throw Error("Expected five original cases");
fs.writeFileSync(
  out + "/catalog.js",
  "window.catalog=" +
    JSON.stringify([gear]) +
    ";window.skills=" +
    JSON.stringify(window.skills) +
    ";",
);
for (const name of [
  "Credits.txt",
  "mono.woff2",
  "inter.woff2",
  "gearbox.html",
  "views/gearbox.png",
])
  fs.copyFileSync("dist/" + name, out + "/" + name.split("/").pop());
for (const name of ["index.html", "style.css"])
  fs.copyFileSync("gearbox-preview/" + name, out + "/" + name);
esbuild.buildSync({
  entryPoints: ["src/academy/start.ts"],
  bundle: true,
  minify: true,
  legalComments: "inline",
  target: "es2022",
  outfile: out + "/app.js",
  plugins: [],
});
