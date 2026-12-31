const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const page = await b.newPage({
    offline: true,
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.setDefaultTimeout(6500);
  const loc = (cmd) => page.locator('[data-do="' + cmd + '"]:visible').first(),
    click = (cmd) => loc(cmd).click(),
    sel = (id, i) => page.selectOption("#" + id, String(i)),
    shot = async (n) => {
      await page.waitForTimeout(250);
      await page.screenshot({ path: "preview-" + n + ".png" });
    };
  try {
    await page.goto(
      pathToFileURL((process.argv[2] || "dist/gearbox-preview") + "/index.html")
        .href,
    );
    await click("teacher");
    await sel("support", 2);
    await sel("assign", 0);
    await click("assign");
    await click("mode:4");
    await click("sample:0");
    await click("sample:1");
    await sel("examLevel", 0);
    await click("examStart");
    await click("pickAnswer:2");
    await click("flag");
    await click("jump:1");
    await page.reload();
    await click("mode:4");
    assert.match(await page.innerText("#head"), /02/);
    for (let i = 1; i < 6; i++) {
      await click("pickAnswer:" + [2, 3, 1, 1, 0, 2][i]);
      await click("jump:" + (i + 1));
    }
    await page.fill("#numeric", "200");
    await click("jump:7");
    await page.fill("#numeric", "3");
    await click("jump:8");
    await click("pickAnswer:1");
    await click("pickAnswer:2");
    await click("jump:9");
    await click("pickAnswer:3");
    await page.fill("#examReason", "The damage is fixed.");
    await shot("question");
    await click("checkPaper");
    assert.match(await page.innerText("#body"), /0 incomplete .*1 flagged/);
    await shot("review");
    await click("submit");
    await click("confirmPaper");
    assert.match(await page.innerText(".score"), /100 \/ 100/);
    await shot("report");
    await click("teacher");
    await click("report:0");
    await page.locator("#dialog summary").first().click();
    await page.fill("#comment0", "Good evidence.");
    await click("comment:0");
    await click("close");
    await page.reload();
    await click("progress");
    await page.locator("#dialog summary").first().click();
    assert.match(await page.innerText("#dialog"), /Good evidence/);
    await click("close");
    await click("mode:4");
    await click("examStart");
    await click("checkPaper");
    await click("jump:8");
    await click("pickAnswer:0");
    await click("checkPaper");
    await click("submit");
    await click("confirmPaper");
    assert.match(await page.innerText(".score"), /6.25 \/ 100/);
    await page.setViewportSize({ width: 390, height: 844 });
    await click("teacher");
    await sel("support", 2);
    await page.locator("#dialog summary").first().click();
    await page.fill("#minutes", "1");
    await click("assign");
    await click("mode:4");
    await click("examStart");
    await click("checkPaper");
    await click("jump:6");
    await shot("exam-phone");
    await page.evaluate(() => {
      const now = Date.now();
      Date.now = () => now + 61000;
    });
    await page.waitForSelector(".score");
    assert.match(await page.innerText(".score"), /0 \/ 100/);
    assert.deepEqual(errors, []);
    console.log(
      "Assessment pass: saved answer, flag, all five sections, full marks, partial credit, blank marks, instructor review, timed submission",
    );
  } catch (e) {
    console.log((await page.innerText("#panel")).slice(0, 390));
    await shot("exam-error");
    throw e;
  } finally {
    await b.close();
  }
})();
