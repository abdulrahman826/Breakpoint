const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
const url = pathToFileURL((process.argv[2] || "dist") + "/study.html").href;
(async () => {
  const graphics =
    process.argv[3] === "graphics" || process.env.GRAPHICS === "1";
  const b = await chromium.launch({
    channel: "chrome",
    args: [graphics ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
  });
  const page = await b.newPage({
    offline: true,
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.stack);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") console.log(msg.text().slice(0, 220));
  });
  const click = (cmd) =>
    page
      .locator('[data-do="' + cmd + '"]:visible')
      .first()
      .click();
  try {
    await page.goto(url);
    await page.waitForSelector(".tiles a");
    assert.equal(await page.locator(".tiles a").count(), 17);
    await page.screenshot({ path: "academy-library.png" });
    const ids = await page.evaluate(() => window.catalog.map((m) => m.id));
    for (const id of ids) {
      await page.goto(url + "?machine=" + id);
      await page.waitForSelector(".intro");
      if (graphics) {
        assert.equal(await page.locator("#stage.fallback").count(), 0, id);
        await click("mode:1");
        await page.waitForSelector('[data-do="zoom:1"]');
        await click("part:1");
        await click("solo");
        await click("solo");
        await click("clear");
        if (await page.locator("#spread").count())
          await page.locator("#spread").fill("60");
        await click("mode:0");
        await click("course");
        await page.locator('#dialog [data-do="lesson:4"]').first().click();
        await page.waitForTimeout(350);
        await page.screenshot({ path: "academy-" + id + ".png" });
        await click("mode:3");
        await click("begin");
        await click("abandon");
        await click("discard");
      } else {
        await page.evaluate((id) => {
          const e = (q) => document.querySelector(q),
            click = (cmd) => {
              const b = e('[data-do="' + cmd + '"]');
              if (!b || b.disabled)
                throw Error(
                  id + " missing " + cmd + " " + e("#head").innerText,
                );
              b.click();
            };
          const change = (sel, v) => {
            const s = e(sel);
            s.value = String(v);
            s.dispatchEvent(new Event("change", { bubbles: true }));
          };
          const m = window.catalog[0];
          if (m.id !== id) throw Error("Routing");
          click("mode:0");
          for (let j = 0; j < 15; j++) {
            click("course");
            e('#dialog [data-do="lesson:' + j + '"]').click();
            if (j === 13 && id !== "gearbox")
              for (let n = 0; n < 5; n++) change("#faultLesson", n);
          }
          click("mode:2");
          if (id !== "gearbox")
            for (let i = 0; i < 5; i++) {
              click("practice:" + i);
              click("stage:1");
              for (const stage of [1, 2]) {
                if (i === 3) {
                  const q = e("#body h3").textContent;
                  const nums = q.match(/\d+/g).map(Number);
                  const v = e("#skillNumber");
                  v.value = String(nums.at(-1) * nums.at(-2));
                  click("skillNumber");
                } else {
                  for (let j = 0; j < 5 && !e(".notice.good"); j++)
                    if (e('[data-do="skill:' + j + '"]')) click("skill:" + j);
                }
                if (!e(".notice.good"))
                  throw Error(
                    id + " practice " + i + " " + e("#body").innerText,
                  );
                if (stage === 1) click("stage:2");
              }
              click("practice:-1");
            }
          for (let i = 0; i < 5; i++) {
            click("mode:3");
            change("#case", i);
            click("begin");
            const c = m.cases[i];
            for (const t of c.tests.filter((t) => t.informative))
              click("test:" + t.id);
            click("diagnose");
            change(
              "#cause",
              Array.from(e("#cause").options).find((o) => o.text === c.title)
                .value,
            );
            change("#confidence", 2);
            change(
              "#service",
              1 + m.parts.findIndex((p) => p.key === c.inject.node),
            );
            click("repair");
            click("verify");
            click("finish");
            if (!e("#head").innerText.includes("VERIFIED"))
              throw Error(id + " case " + i);
          }
          click("progress");
          click("close");
          click("teacher");
          click("report:0");
          click("close");
          click("mode:4");
          click("examStart");
          click("pickAnswer:1");
          click("flag");
          click("jump:1");
        }, id);
        await page.reload();
        await click("mode:4");
        assert.match(await page.innerText("#head"), /02/);
        for (let i = 2; i <= 9; i++)
          await page
            .locator('[data-do="jump:' + i + '"]')
            .first()
            .evaluate((e) => e.click());
        await click("checkPaper");
        await click("submit");
        await click("confirmPaper");
        await page.waitForSelector(".score");
      }
      assert.deepEqual(errors, []);
      console.log(
        id,
        graphics ? "3D OK" : "course, practice, five cases and saved exam OK",
      );
    }
    if (!graphics) {
      await page.goto(url + "?machine=ac");
      await click("mode:3");
      await click("begin");
      await page.goto(url + "?machine=motor");
      await click("mode:3");
      assert.match(await page.innerText("#body"), /air conditioner/i);
      await page.goto(url + "?machine=ac");
      await click("mode:3");
      await click("abandon");
      await click("discard");
      const profile = await page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("breakpoint.academy.v1")).profiles[0],
      );
      assert.equal(profile.records.length, 85);
      assert.equal(Object.keys(profile.lessons).length, 17);
    }
    for (const [width, height] of [
      [320, 640],
      [390, 844],
      [844, 390],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(url + "?machine=engine");
      await page.waitForSelector(".intro");
      for (let i = -1; i < 5; i++) {
        if (i >= 0) await click("mode:" + i);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          width + " mode " + i,
        );
        if (i === 0)
          await page.screenshot({ path: "academy-mobile" + width + ".png" });
      }
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    await page.screenshot({ path: "academy-error-" + graphics + ".png" });
    throw e;
  } finally {
    await b.close();
  }
})();
