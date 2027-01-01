const { chromium } = require("playwright"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({
    viewport: { width: 1440, height: 900 },
    offline: true,
  });
  const root = pathToFileURL((process.argv[2] || "dist") + "/study.html").href;
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (c) =>
    p
      .locator('[data-do="' + c + '"]:visible')
      .first()
      .click();
  const shot = async (n) => {
    await p.waitForTimeout(400);
    await p.screenshot({ path: "simple-" + n + ".png" });
  };
  try {
    for (const id of ["engine", "motor", "gearbox"]) {
      await p.goto(root + "?machine=" + id);
      await click("mode:0");
      if (id !== "gearbox") {
        await click("moment:2");
        await shot(id);
        await click("mode:1");
        await click("view:0");
        await shot(id + "-closed");
        await click("view:4");
        await shot(id + "-open");
        await click("mode:0");
      }
      await click("skip");
      await p.reload();
      await click("mode:0");
      await click("progress");
      assert.match(await p.innerText("#dialog"), /Skipped · 1/);
      await p.locator("#dialog details summary").first().click();
      await p.locator('#dialog [data-do="revisit:0"]').click();
      await p.locator('#foot [data-do="lesson:1"]').click();
      await click("progress");
      assert.doesNotMatch(await p.innerText("#dialog"), /Skipped/);
      await click("close");
      for (const j of [11, 14]) {
        await click("course");
        await p
          .locator('#dialog [data-do="lesson:' + j + '"]')
          .first()
          .click();
        await click("skip");
      }
      await click("progress");
      assert.match(await p.innerText("#dialog"), /Skipped · 2/);
      await click("close");
      await click("mode:0");
      await p.fill("#reason", "A change in load affects the output.");
      await click("reflect");
      await click("lesson:11");
      await click(id === "gearbox" ? "predict:1" : "forecast:1");
      await click("progress");
      assert.doesNotMatch(await p.innerText("#dialog"), /Skipped/);
      await click("close");
      console.log(id, "skip, resume and completion passed");
    }
    await p.setViewportSize({ width: 320, height: 640 });
    await p.goto(root + "?machine=pump");
    await click("mode:0");
    await shot("phone");
    for (let j = 0; j < 15; j++) {
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      await click("skip");
    }
    await click("progress");
    assert.match(await p.innerText("#dialog"), /Skipped · 15/);
    assert.doesNotMatch(await p.innerText("#dialog"), /Lesson completed/);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
