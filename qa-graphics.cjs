const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const url = pathToFileURL(join(__dirname, "dist/index.html")).href + "?classic";
async function qa() {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const c = await b.newContext({
      offline: true,
      viewport: { width: 1000, height: 700 },
    });
    const p = await c.newPage(),
      issues = [];
    p.on("pageerror", (e) => issues.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) issues.push(r.url());
    });
    p.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text());
    });
    await p.goto(url);
    const ids = await p.evaluate(() => window.catalog.map((m) => m.id));
    const load = async (id) => {
      await p.evaluate(
        (id) =>
          document
            .querySelector('#rail [data-do="machine:' + id + '"]')
            .click(),
        id,
      );
      await p.waitForFunction(
        () =>
          document.querySelector("#renderMsg").textContent === "" ||
          document.querySelector("#stage.fallback"),
      );
      const state = await p.evaluate(async () => {
        const click = (id) =>
          document.querySelector('[data-do="' + id + '"]')?.click();
        if (document.querySelector("#stage.fallback"))
          return document.querySelector("#renderMsg").textContent;
        const nt = () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        click("play");
        await nt();
        click("speed");
        click("explode");
        await nt();
        click("explode");
        document.querySelector("#panel .partrow")?.click();
        click("solo");
        await nt();
        click("clear");
        click("home");
        await nt();
        const ctx = document.querySelector("canvas").getContext("webgl2");
        return ctx.getError();
      });
      console.log(id, state);
      if (state !== 0) issues.push([id, state]);
    };
    for (const id of ids) await load(id);
    await p.evaluate(() => {
      for (const id of ["lathe", "jet", "solar", "ac", "pump"])
        document.querySelector('#rail [data-do="machine:' + id + '"]').click();
    });
    await p.waitForFunction(
      () =>
        document.querySelector("#renderMsg").textContent === "" &&
        document.querySelector('[data-do="part:pump_impeller"]'),
    );
    await p.waitForTimeout(500);
    console.log(
      "Rapid switch",
      await p.locator("#heading").innerText(),
      issues,
    );
    assert.deepEqual(issues, []);
  } finally {
    await b.close();
  }
}
qa().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
