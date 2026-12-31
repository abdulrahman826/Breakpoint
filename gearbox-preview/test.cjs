const assert = require("node:assert/strict"),
  { chromium } = require("playwright"),
  { pathToFileURL } = require("node:url");
const url = pathToFileURL(
  (process.argv[2] || "dist/gearbox-preview") + "/index.html",
).href;
async function run(staticMode = false) {
  const browser = await chromium.launch({
    channel: "chrome",
    args: [staticMode ? "--disable-webgl" : "--enable-unsafe-swiftshader"],
  });
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
  });
  p.setDefaultTimeout(6000);
  const issues = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    issues.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text().slice(0, 200));
  });
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) issues.push(r.url());
  });
  const loc = (c) => p.locator('[data-do="' + c + '"]:visible').first(),
    click = (c) => loc(c).click(),
    read = (id) => p.locator("#" + id).innerText(),
    sel = (id, x) => p.selectOption("#" + id, String(x)),
    slider = (id, x) =>
      p.locator("#" + id).evaluate((t, x) => {
        t.value = x;
        for (let e of ["input", "change"])
          t.dispatchEvent(new Event(e, { bubbles: true }));
      }, x);
  const shot = async (name) => {
    await p.waitForTimeout(350);
    await p.screenshot({ path: "preview-" + name + ".png" });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "overflow " + name,
    );
    const failures = await p.evaluate(() => {
      const issues = [];
      for (const q of [
        "#tools button",
        "#controls button",
        "#head .views button",
        "#foot button",
        "#tag",
        ".title span",
      ]) {
        for (const el of document.querySelectorAll(q)) {
          let r = el.getBoundingClientRect();
          if (!r.width || getComputedStyle(el).visibility === "hidden")
            continue;
          if (
            r.left < -0.1 ||
            r.right > innerWidth + 0.1 ||
            r.bottom > innerHeight + 0.1
          )
            issues.push(q + " out of bounds");
          if (
            el.tagName === "BUTTON" &&
            !el.contains(
              document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
            )
          )
            issues.push(el.dataset.do + " obstructed");
        }
      }
      const tag = document.querySelector("#tag"),
        title = document.querySelector(".title");
      if (
        title &&
        !tag.hidden &&
        getComputedStyle(title).visibility !== "hidden" &&
        tag.offsetWidth &&
        tag.getBoundingClientRect().top < title.getBoundingClientRect().bottom
      )
        issues.push("label collision");
      return issues;
    });
    assert.deepEqual(failures, [], name + ": " + failures.join(", "));
  };
  try {
    await p.goto(url);
    await p.waitForSelector(".intro");
    if (!staticMode) {
      await shot("home");
      for (let mode of [0, 1, 2, 3, 4]) {
        await click("mode:" + mode);
        await shot("mode" + mode);
      }
      await click("home");
    }
    await click("mode:0");
    await click("drive");
    await click("dictionary");
    await p.locator('dialog [data-do="word:0"]').click();
    await click("close");
    for (let i = 1; i <= 6; i++) {
      await click("lesson:" + i);
      if (i === 1) await slider("demoValue", 45);
      if (i === 2) {
        await slider("demoValue", 6);
        assert.match(await read("demo"), /2 turns out/);
        if (!staticMode) await shot("gears");
      }
      await sel("level", i % 3);
    }
    if (!staticMode) await shot("carrier");
    await p.reload();
    await click("mode:0");
    assert.match(await read("head"), /carrier/i);
    for (let i = 7; i <= 10; i++) {
      await click("lesson:" + i);
      if (i === 7) await click("trace:3");
      if (i === 9 && !staticMode) await shot("worked");
    }
    await slider("rpm", 450);
    assert.match(await read("outrpm"), /150 rpm/);
    await slider("crank", 540);
    assert.match(await read("turns"), /0.50 carrier/);
    await p.locator("summary").first().click();
    await sel("teeth", 0);
    assert.match(await read("ratio"), /84 ring/);
    if (!staticMode) {
      await click("three");
      await p.waitForFunction(
        () =>
          document
            .querySelector("#turns")
            .textContent.includes("1.00 carrier") &&
          !document.querySelector('[title="Pause"]'),
      );
      await shot("experiment");
    }
    await click("lesson:11");
    await click("predict:2");
    await click("predict:1");
    await click("lesson:12");
    await click("component:4");
    await click("lesson:13");
    await click("component:2");
    await click("lesson:14");
    await p.fill("#reason", "The number of teeth sets the ratio.");
    await click("reflect");
    await click("mode:2");
    await click("practice:0");
    await click("stage:1");
    await click("recall:109");
    await click("stage:2");
    for (const n of [106, 108, 109, 107]) {
      await click("recall:" + n);
      if (n !== 107) await click("retry");
    }
    await click("practice:3");
    await click("stage:1");
    await click("movement:0");
    await click("stage:2");
    await click("movement:1");
    await click("practice:1");
    for (const k of [0, 1, 2]) {
      await click("stage:" + k);
      if (k === 1 && !staticMode) await shot("assemble");
      if (k === 2) await click("place:1");
      for (let n = 0; n < 4; n++) await click("place:" + n);
    }
    await click("practice:4");
    await click("stage:1");
    await p.fill("#exercise", "200");
    await click("calculate");
    await click("round");
    await p.fill("#exercise", "24");
    await click("calculate");
    await click("practice:-1");
    await click("practice:2");
    await click("fault:1");
    assert.match(await read("impact"), /Impact/);
    await click("mode:1");
    assert.equal(await p.locator("#list button").count(), 186);
    await p.fill("#search", "Annulus");
    await click("part:106");
    await click("solo");
    await click("solo");
    await click("clear");
    await p.fill("#search", "");
    await sel("group", 2);
    if (!staticMode) {
      for (const n of [0, 1, 2, 3, 4]) await click("view:" + n);
      await shot("exploded");
      await click("explode");
      await p.waitForFunction(
        () =>
          document.querySelector("#spread").value === "0" &&
          document.querySelector(".title span").textContent === "Section view",
      );
      await click("explode");
      await p.waitForFunction(
        () => document.querySelector("#spread").value === "100",
      );
      await slider("spread", 72);
      await click("play");
      await click("play");
      await click("zoom:1");
      await click("reset");
      await click("full");
      await click("full");
      await click("teacher");
      await sel("topic", 2);
      await click("startShow");
      await click("ask");
      await click("question:1");
      await click("reveal");
      await shot("teacher");
      await click("dismiss");
      await click("ink");
      await p.mouse.move(500, 350);
      await p.mouse.down();
      await p.mouse.move(550, 450, { steps: 4 });
      await p.mouse.up();
      assert(
        await p.locator("#ink").evaluate((c) =>
          c
            .getContext("2d")
            .getImageData(490, 340, 70, 120)
            .data.some((x) => x),
        ),
      );
      await click("erase");
      await click("present");
    }
    await click("teacher");
    await sel("assign", 2);
    await sel("support", 0);
    await click("assign");
    await p.getByText("Open assigned case 03").click();
    assert.equal(await p.inputValue("#case"), "2");
    const cases = await p.evaluate(() => window.catalog[0].cases);
    for (const mode of [3]) {
      for (let i = 0; i < (staticMode ? 1 : 5); i++) {
        const c = cases[i];
        await click("mode:" + mode);
        await sel("case", i);
        await click("begin");
        if (mode === 4) assert.equal(await loc("casehint").count(), 0);
        else if (i === 1) await click("casehint");
        for (const id of c.expert_path) await click("test:" + id);
        await p.fill("#notes", "Compare position with the healthy reference.");
        if (i === 0) {
          await p.reload();
          await click("resume");
          assert.match(await read("body"), /Evidence so far/);
        }
        await click("diagnose");
        await p.selectOption("#cause", { label: c.title });
        await sel("confidence", 2);
        await sel("service", 1 + Number(c.inject.node.slice(6)));
        if (i === 0 && mode === 3) {
          if (!staticMode) await shot("diagnosis");
          await sel("service", 1);
          await click("repair");
          await sel("service", 3);
        }
        await click("repair");
        await click("verify");
        await p.fill("#explain", c.cause);
        await click("finish");
        assert.match(await read("head"), /VERIFIED/);
      }
    }
    await p.reload();
    await click("progress");
    assert.match(
      await read("dialog"),
      staticMode ? /Cases · 1\b/ : /Cases · 5/,
    );
    assert.match(await read("dialog"), /The number of teeth/);
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      click("export"),
    ]);
    assert.equal(download.suggestedFilename(), "gearbox-report.json");
    await click("close");
    await click("profile");
    await p.fill("#nickname", "Test learner");
    await click("add");
    await click("progress");
    assert.match(await read("dialog"), /Cases · 0/);
    await click("close");
    if (!staticMode) {
      for (const [w, h] of [
        [390, 844],
        [320, 640],
        [768, 1024],
        [844, 390],
        [1024, 768],
      ]) {
        await p.setViewportSize({ width: w, height: h });
        await click("home");
        await shot("home" + w);
        await click("mode:0");
        await shot("lesson" + w);
        if (w === 390) {
          await click("sheet");
          assert(await p.locator("body.expanded").count());
          await click("sheet");
          await click("course");
          await click("lesson:10");
          await slider("crank", 360);
          await shot("experiment390");
          await click("lesson:0");
        }

        await click("mode:1");
        await shot("explore" + w);
        await click("mode:3");
        await click("begin");
        await shot("case" + w);
        await click("abandon");
        await click("discard");
      }
    }
    assert.deepEqual(issues, []);
    console.log(
      staticMode
        ? "Static fallback passed"
        : "Lessons, recall, assembly, instructor, 5 diagnostic cases, storage, export and responsive checks passed",
    );
  } catch (e) {
    console.error(
      "Screen",
      await read("head"),
      await read("body").then((v) => v.slice(-320)),
      issues,
    );
    await p.screenshot({ path: "preview-error.png" });
    throw e;
  } finally {
    await browser.close();
  }
}
(async () => {
  await run();
  await run(true);
})();
