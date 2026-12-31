const { chromium } = require("playwright"),
  { pathToFileURL } = require("url"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const url = pathToFileURL(
      (process.argv[2] || "dist/demo") + "/index.html",
    ).href;
    for (let id of ["motor", "engine", "gearbox", "ac"]) {
      const p = await b.newPage({
        offline: true,
        viewport: { width: 1440, height: 900 },
      });
      const issues = [];
      p.on("pageerror", (e) => issues.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") issues.push(m.text().slice(0, 280));
      });
      p.on("request", (r) => {
        if (r.url().includes("/models/")) issues.push("legacy load");
      });
      const click = (id) =>
        p
          .locator('[data-do="' + id + '"]:visible')
          .first()
          .click({ timeout: 5500 });
      const field = (name, v) =>
        p.locator("#" + name).selectOption(v, { timeout: 4500 });
      for (let i = 0; i < 5; i++) {
        await p.goto(url + "#" + id);
        await p.waitForSelector("#spread", { timeout: 18000 });
        const s = await p.evaluate(
          ([id, i]) => window.catalog.find((m) => m.id === id).cases[i],
          [id, i],
        );
        await click("setup");
        if (i % 2) await click("mode:assessment");
        await field("caseChoice", String(i));
        await click("begin");
        for (const test of s.expert_path) await click("test:" + test);
        await click("repair");
        await click("confidence:Medium");
        await field("diagnosis", s.title);
        await p.locator("#spread").evaluate((e) => {
          e.value = 75;
          e.dispatchEvent(new Event("input", { bubbles: true }));
        });
        if (i === 2) {
          await click("labels");
          await click("labels");
          await p.locator("canvas").click({ position: { x: 8, y: 8 } });
        }
        const part = require("../dist/count.cjs")
          .assembly(id)
          .entries.find((e) => e.info.group === s.inject.node).info.key;
        await field("inspect", part);
        assert.equal(await p.inputValue("#selected"), s.inject.node);

        await click("solo");
        await click("solo");
        if (i === 0) {
          await p.waitForTimeout(300);
          await p.screenshot({ path: "case-" + id + ".png" });
        }
        await click("apply:service");
        await click("verify");
        await click("finish");
        assert.match(await p.innerText("#panel"), /Verified/);
        if (i === 0) {
          await p.reload();
          await click("progress");
          assert.match(await p.innerText("#page"), /Sessions .*1/);
          await click("bench");
        }
        assert.deepEqual(issues, []);
        console.log(id, i, s.title, "OK");
        await p.evaluate(() => localStorage.clear());
        await p.goto("about:blank");
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
