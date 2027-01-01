const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const root = process.argv[2] || "dist";
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const page = await b.newPage({
    offline: true,
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  const click = (cmd) =>
    page
      .locator('[data-do="' + cmd + '"]:visible')
      .first()
      .click();
  const shot = async (name) => {
    await page.waitForTimeout(300);
    await page.screenshot({ path: "academy-" + name + ".png" });
  };
  page.setDefaultTimeout(15000);
  try {
    const entry = pathToFileURL(root + "/index.html").href;
    await page.goto(entry);
    await page.waitForSelector(".tiles");
    assert.equal(await page.locator(".tiles > a").count(), 17);
    await page.getByText("Classic workbench", { exact: true }).click();
    await page.waitForSelector('[data-do="openCourse"]');
    await page.goto(entry + "?machine=engine");
    await page.waitForSelector(".intro");
    assert.match(await page.innerText(".intro"), /motorcycle/i);
    await page.goto(entry + "#ac");
    await click("openCourse");
    await page.waitForSelector(".intro");
    assert.match(await page.innerText(".intro"), /air conditioner/i);
    await shot("landing");
    await click("teacher");
    await page.selectOption("#assign", "0");
    await page.selectOption("#support", "2");
    await click("assign");
    await click("mode:4");
    await page.selectOption("#examLevel", "2");
    await click("examStart");
    // Independently computed key for the advanced AC paper. Steady cooling at 3 kW.
    for (const [j, key] of [
      "2",
      "3",
      "0",
      "0",
      "1",
      "0",
      "18",
      "8",
      "1,2",
      "3",
    ].entries()) {
      if (j === 6 || j === 7) await page.fill("#numeric", key);
      else for (const i of key.split(",")) await click("pickAnswer:" + i);
      if (j < 9) await click("jump:" + (j + 1));
    }
    await page.fill(
      "#examReason",
      "The fan holds speed but air cannot pass through the blocked guard.",
    );
    await click("checkPaper");
    await click("submit");
    await click("confirmPaper");
    assert.match(await page.innerText(".score"), /100 \/ 100/);
    await shot("report");
    await click("teacher");
    await click("report:0");
    await page.locator("#dialog summary").first().click();
    await page.fill(
      "#comment0",
      "Clear explanation of the airflow restriction.",
    );
    await click("comment:0");
    await click("close");
    await click("home");
    await page.locator(".backlib").first().click();
    await page.locator('[href$="machine=motor"]').click();
    await click("progress");
    assert.equal(await page.locator("#dialog summary").count(), 0);
    await click("close");
    await click("mode:0");
    await click("course");
    await page.locator('#dialog [data-do="lesson:9"]').first().click();
    await shot("worked");
    await click("mode:2");
    await click("practice:4");
    await click("stage:1");
    await shot("guided");
    await click("mode:3");
    await click("begin");
    await click("test:check_1");
    await shot("evidence");
    await click("home");
    await page.locator(".backlib").first().click();
    await page.locator('[href$="machine=ac"]').click();
    await click("progress");
    await page.locator("#dialog summary").first().click();
    assert.match(await page.innerText("#dialog"), /Clear explanation/);
    await click("close");
    await page.setViewportSize({ width: 320, height: 640 });
    await shot("landing-phone");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.locator(".backlib").first().click();
    await page.waitForSelector(".tiles");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Offline package passed: classic handoff, instructor assignment, advanced AC 100/100, feedback isolation, motor practice, 320px navigation",
    );
  } catch (e) {
    await shot("portable-failure");
    throw e;
  } finally {
    await b.close();
  }
})();
