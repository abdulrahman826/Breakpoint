const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const root = pathToFileURL((process.argv[2] || "dist") + "/study.html").href;
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({ offline: true });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (cmd) =>
    p
      .locator('[data-do="' + cmd + '"]:visible')
      .first()
      .click();
  try {
    await p.goto(root);
    const opened = p.waitForEvent("popup");
    await p.locator('a[href="guide.html"]').click();
    const guide = await opened;
    await guide.waitForSelector("nav a");
    for (const width of [320, 390, 768, 1440]) {
      await guide.setViewportSize({ width, height: 820 });
      assert(
        await guide.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth + 1 &&
            [...document.links].every((a) =>
              document.getElementById(a.hash.slice(1)),
            ),
        ),
        width + " guide layout or link",
      );
      if (width === 1440) await guide.screenshot({ path: "guide-preview.png" });
    }
    assert.equal(await guide.locator("section").count(), 12);
    await guide.close();
    for (const id of ["ac", "gearbox"]) {
      await p.goto(root + "?machine=" + id);
      await click("mode:1");
      await p.locator('#foot a[href*="?course"]').click();
      await p.waitForSelector("#labelLayer button");
      await p.click("#back");
      await p.waitForSelector("#search");
      await p.locator('#foot a[href*="?course"]').click();
      await p.waitForSelector("#labelLayer button");
      await p.click("#lab");
      await p.waitForSelector("#case");
      assert(p.url().includes("machine=" + id));
      await click("profile");
      const before = await p.locator('[data-do="motion"]').innerText();
      await click("motion");
      await click("close");
      await p.reload();
      await click("profile");
      assert.notEqual(
        await p.locator('[data-do="motion"]').innerText(),
        before,
      );
      await click("close");
      await click("teacher");
      await click("startShow");
      await click("ask");
      await click("question:0");
      await click("reveal");
      await click("dismiss");
      await click("ink");
      await p.mouse.move(280, 310);
      await p.mouse.down();
      await p.mouse.move(420, 400, { steps: 5 });
      await p.mouse.up();
      assert(
        await p.locator("#ink").evaluate((c) =>
          c
            .getContext("2d")
            .getImageData(0, 0, c.width, c.height)
            .data.some((n) => n),
        ),
      );
      await click("erase");
      await click("present");
      await click("full");
      await p.keyboard.press("Escape");
      await p.waitForSelector("#search");
      await p.fill("#search", "nonexistent-part");
      assert.match(await p.innerText("#list"), /No matching/);
      await p.fill("#search", "");
      await p.selectOption("#group", "1");
      assert(await p.locator("#list button").count());
      console.log(
        id,
        "studio round trips, motion preference, presentation, drawing, focus and filtering passed",
      );
    }
    assert.deepEqual(errors, []);
    console.log("All guide anchors and 4 layouts passed");
  } finally {
    await b.close();
  }
})();
