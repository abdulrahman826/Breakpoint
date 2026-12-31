const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--disable-webgl"],
  });
  try {
    const url = pathToFileURL(
      (process.argv[2] || "dist/demo") + "/index.html",
    ).href;
    const p = await b.newPage({ offline: true });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    for (const id of ["gearbox", "motor", "ac", "engine"]) {
      await p.goto("about:blank");
      await p.goto(url + "#" + id);
      await p.waitForSelector(".fallback");
      assert(
        await p.locator("#fallbackImage").evaluate((e) => e.naturalWidth > 0),
      );
      const click = (c) =>
        p
          .locator('[data-do="' + c + '"]:visible')
          .first()
          .click();
      await click("tab:learn");
      await click("lesson:next");
      await click("guess:" + { motor: 0, gearbox: 1, engine: 1, ac: 2 }[id]);
      await click("lesson:next");
      assert(await p.locator("#reading").textContent());
      await click("lesson:next");
      await click("recall:0");
      await click("lesson:next");
      for (let i = 0; i < 4; i++) await click("link:" + i);
      await click("tab:guide");
      await click("setup");
      await click("begin");
      await p.waitForSelector('[data-do^="test:"]');
      await p.evaluate(() => localStorage.clear());
      assert.deepEqual(errors, []);
      console.log(id, "static fallback passed");
    }
  } finally {
    await b.close();
  }
})();
