import fs from "node:fs";
import { build } from "esbuild";
const read = (f) => fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "");
const src = await build({
  entryPoints: ["planetary/studio.js"],
  bundle: true,
  minify: true,
  write: false,
  target: "es2022",
});
const css = read("planetary/style.css")
  .replace("INTER", fs.readFileSync("dist/inter.woff2").toString("base64"))
  .replace("MONO", fs.readFileSync("dist/mono.woff2").toString("base64"));
const code = src.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = read("planetary/frame.html")
  .replace("/*STYLE*/", () => css)
  .replace("/*PAYLOAD*/", () => read("dist/models/gearbox.js"))
  .replace(
    "/*SCRIPT*/",
    () =>
      "document.getElementById('licenses').textContent=" +
      JSON.stringify(read("dist/Credits.txt").split("\n\nthree\n").at(-1)) +
      ";if(location.search==='?course' && document.getElementById('lab')){document.getElementById('lab').href='study.html?machine=gearbox&mode=diagnose';document.getElementById('back').href='study.html?machine=gearbox&mode=explore'}try{" +
      code +
      "}catch(e){console.error(e);document.getElementById('status').textContent='3D requires WebGL 2. Enable graphics acceleration and reopen.'}",
  );
fs.writeFileSync(
  "planetary/gearbox.html",
  html
    .replace(/<a id="lab"[^>]*>.*?<\/a>/, "")
    .replace('href="index.html#gearbox"', 'aria-label="Breakpoint"'),
);
fs.writeFileSync("planetary/integrated.html", html);
