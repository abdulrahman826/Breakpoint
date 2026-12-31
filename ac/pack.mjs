import fs from "node:fs";
import { build } from "esbuild";
const read = (f) => fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "");
const src = await build({
  entryPoints: ["ac/studio.js"],
  bundle: true,
  minify: true,
  write: false,
  target: "es2022",
});
const css = read("ac/style.css")
  .replace("INTER", fs.readFileSync("dist/inter.woff2").toString("base64"))
  .replace("MONO", fs.readFileSync("dist/mono.woff2").toString("base64"));
const code = src.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = read("ac/frame.html")
  .replace("/*STYLE*/", () => css)
  .replace("/*PAYLOAD*/", () => "")
  .replace(
    "/*SCRIPT*/",
    () =>
      "document.getElementById('licenses').textContent=" +
      JSON.stringify(read("dist/Credits.txt").split("\n\nthree\n").at(-1)) +
      ";if(location.search==='?course' && document.getElementById('lab')){document.getElementById('lab').href='study.html?machine=ac&mode=diagnose';document.getElementById('back').href='study.html?machine=ac&mode=explore'}try{" +
      code +
      "}catch(e){console.error(e);document.getElementById('status').textContent='3D requires WebGL 2. Enable graphics acceleration and reopen.'}",
  );
fs.writeFileSync(
  "ac/ac.html",
  html
    .replace(/<a id="lab"[^>]*>.*?<\/a>/, "")
    .replace('href="index.html#ac"', 'aria-label="Breakpoint"'),
);
fs.writeFileSync("ac/integrated.html", html);
