const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("url");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const [id, answer, mobile] of [
      ["engine", 1, false],
      ["motor", 0, false],
      ["ac", 2, false],
      ["gearbox", 1, false],
      ["engine", 1, true],
    ]) {
      const p = await browser.newPage({
        offline: true,
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1440, height: 900 },
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 200));
      });
      const click = (cmd) =>
        p
          .locator('[data-do="' + cmd + '"]:visible')
          .first()
          .click({ timeout: 4000 });
      try {
        await p.goto(pathToFileURL("dist/demo/index.html").href + "#" + id);
        await p.waitForSelector("#spread", { timeout: 14000 });
        const change = (key, v) =>
          p.locator("#" + key).evaluate((e, v) => {
            e.value = v;
            e.dispatchEvent(new Event("input", { bubbles: true }));
          }, v);
        const path = mobile ? "mobile" : id;
        await change("spread", 100);
        await p.waitForTimeout(350);
        await p.screenshot({ path: path + "-open.png" });
        await click("tab:learn");
        await click("trace:2");
        await click("lesson:next");
        await click("guess:" + ((answer + 1) % 3));
        await click("guess:" + answer);
        await click("lesson:next");
        await change("experiment", id === "engine" ? 450 : 10);
        if (id === "engine" || id === "gearbox") {
          const before = await p.locator("#reading").textContent();
          await click("play");
          await p.waitForFunction(
            (t) => document.querySelector("#reading").textContent !== t,
            before,
            { timeout: 5000 },
          );
          await click("play");
          await change("experiment", id === "engine" ? 450 : 10);
        }
        await p.waitForTimeout(300);
        await p.screenshot({ path: path + "-lesson.png" });
        await click("lesson:next");
        assert.equal(await p.locator("#markers button").count(), 0);
        await click("recall:0");
        await click("lesson:next");
        for (let i of [2, 0, 1, 2, 3]) await click("link:" + i);
        await click("lesson:next");
        const second = await p.evaluate((id) => {
          let c = window.catalog.find((m) => m.id === id).cases[0];
          return c.tests.findIndex((t) => t.id === c.expert_path[1]);
        }, id);
        await click("evidence:" + second);
        await click("lesson:next");
        await p.fill("#reason", "Evidence from two tests agrees.");
        await click("reflect");
        await click("setup");
        await p.locator("dialog summary").click();
        await click("teacher:2");
        assert.equal(await p.inputValue("#caseChoice"), "2");
        await click("close");
        await p.reload();
        await click("progress");
        assert.match(
          await p
            .innerText("#page")
            .then(() => p.locator("#page").textContent()),
          /Evidence from two tests agrees/,
        );
        assert.deepEqual(errors, []);
        console.log(path, "passed");
      } catch (e) {
        console.log(errors, await p.locator("#panel").innerText());
        throw e;
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
