const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 1366, height: 768 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.setDefaultTimeout(9000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const click = (c) =>
      p
        .locator('[data-do="' + c + '"]:visible')
        .first()
        .click();
    await p.goto(
      pathToFileURL((process.argv[2] || "dist/gearbox-preview") + "/index.html")
        .href,
    );
    await click("mode:0");
    await click("play");
    assert.match(await p.innerText("#angle"), /30/);
    await click("mode:1");
    await click("view:3");
    await p.waitForTimeout(400);
    let r = await p.locator("#model").boundingBox();
    await p.mouse.click(r.x + r.width * 0.5 + 55, r.y + r.height * 0.5);
    await p.waitForSelector(".detail");
    await click("clear");
    await click("explode");
    assert.equal(await p.inputValue("#spread"), "100");
    await p.locator("#model").press("ArrowRight");
    await p.locator("#model").press("+");
    await p.locator('a[href="gearbox.html"]').click();
    await p.waitForSelector("#back");
    await p.waitForTimeout(700);
    await p.locator("#back").click();
    await p.waitForSelector("#search");
    assert.equal(await p.locator("#list button").count(), 186);
    await click("profile");
    await p.fill("#nickname", "Offline test");
    await click("add");
    await click("profile");
    await click("remove");
    await click("delete");
    await click("profile");
    await p.waitForSelector('[data-do="switch:0"]');
    assert.equal(await p.locator('[data-do="switch:1"]').count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      "Offline ZIP smoke passed. Mesh selection, reduced motion, keyboard, CAD return and profile deletion.",
    );
  } finally {
    await b.close();
  }
})();
