const { chromium } = require("playwright"),
  { pathToFileURL } = require("url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 1280, height: 720 },
    });
    p.on("pageerror", console.error);
    await p.goto(pathToFileURL(process.cwd() + "/dist/index.html").href + "?classic");
    await p.waitForSelector("#spread");
    for (const [width, height] of [
      [1024, 600],
      [320, 568],
      [375, 667],
      [667, 375],
      [568, 320],
      [851, 600],
      [1101, 720],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(250);
      console.log(
        width,
        await p.evaluate(() => {
          const q = (s) => document.querySelector(s),
            r = (s) => q(s).getBoundingClientRect(),
            overlap = (a, b) =>
              Math.max(
                0,
                Math.min(r(a).right, r(b).right) -
                  Math.max(r(a).left, r(b).left),
              ) *
              Math.max(
                0,
                Math.min(r(a).bottom, r(b).bottom) -
                  Math.max(r(a).top, r(b).top),
              );
          return {
            collision: overlap("#transport", "#tools"),
            top: overlap(".wordmark", "nav"),
            bottom: r("[data-do=setup]").bottom,
            winHeight: innerHeight,
          };
        }),
      );
    }
    await p.locator('[data-do="library"]:visible').first().click();
    await p.waitForTimeout(300);
    await p.screenshot({ path: "uxLib.png" });
    await p.locator('#cards [data-do="machine:bike"]').click();
    await p.waitForSelector("#spread");
    await p.locator('[data-do="tab:parts"]').first().click();
    await p.locator("#find").fill("friction plate 03");
    await p.locator(".partrow").first().focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(300);
    await p.screenshot({ path: "uxPart.png" });
    console.log(
      "part focus",
      await p.evaluate(() => document.activeElement.tagName),
    );
    await p.locator("[data-do=solo]").click();
    await p.waitForTimeout(300);
    await p.screenshot({ path: "uxPlate.png" });
    await p.locator("[data-do=setup]").click();
    await p.locator("#caseChoice").selectOption("0");
    await p.locator("[data-do=begin]").click();
    await p.waitForTimeout(300);
    await p.screenshot({ path: "uxBike.png" });
    await p.locator('[data-do^="test:"]:enabled').first().click();
    await p.waitForTimeout(300);
    await p.screenshot({ path: "uxBike2.png" });
    console.log(
      "test focus",
      await p.evaluate(() => document.activeElement.tagName),
    );
  } finally {
    await b.close();
  }
})();
