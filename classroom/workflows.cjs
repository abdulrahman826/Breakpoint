const { chromium } = require("playwright"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-webgl"],
  });
  const p = await browser.newPage({ offline: true });
  const errors = [],
    root = pathToFileURL((process.argv[2] || "dist") + "/study.html").href;
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(5000);
  const find = (cmd) => p.locator('[data-do="' + cmd + '"]:visible').first(),
    click = (cmd) => find(cmd).click(),
    select = (id, n) => p.selectOption("#" + id, String(n)),
    value = (id) =>
      p
        .locator("#" + id)
        .count()
        .then((n) => (n ? p.inputValue("#" + id) : null));
  const check = (ok, msg) => {
    if (!ok) errors.push(msg);
  };
  try {
    for (const id of ["ac", "gearbox"]) {
      await p.goto(root + "?machine=" + id);
      await click("mode:0");
      const jump = async (j) => {
        await click("course");
        await p
          .locator('#dialog [data-do="lesson:' + j + '"]')
          .first()
          .click();
      };
      await jump(14);
      await p.fill("#reason", "My draft");
      await p.reload();
      await click("mode:0");
      check(
        (await value("reason")) === "My draft",
        id + " reflection draft lost",
      );
      await p.fill("#reason", "My explanation");
      await click("reflect");
      await p.fill("#reason", "Revised");
      check(await find("course").count(), id + " reflection edit hides course");
      await click("reflect");
      await jump(11);
      await click(id === "ac" ? "forecast:1" : "predict:1");
      await click("progress");
      check(
        (await p.innerText("#dialog")).includes("Lesson completed"),
        id + " reversed completion lost",
      );
      await click("close");
      await click("teacher");
      await select("assign", 3);
      await select("support", 2);
      await click("assign");
      await click("mode:3");
      check(
        (await value("case")) === "0" &&
          !/Instructor selection/.test(await p.innerText("#body")),
        id + " assessment disclosed through diagnosis",
      );
      await click("begin");
      const keys = await p.evaluate(() =>
        window.catalog[0].cases[
          Number(
            JSON.parse(localStorage.getItem("breakpoint.academy.v1"))
              .profiles[0].current.scenario.split(".")
              .at(-1),
          ) - 1
        ].tests
          .filter((t) => t.informative)
          .map((t) => t.id),
      );
      for (const key of keys) await click("test:" + key);
      await click("diagnose");
      await select("cause", 1);
      await select("service", 2);
      await p.fill("#notes", "Keep this");
      await p.reload();
      await click("mode:3");
      check(
        (await value("service")) === "2" &&
          (await value("cause")) === "1" &&
          (await value("notes")) === "Keep this",
        id + " repair choices lost",
      );
      await click("abandon");
      await click("discard");
      await click("mode:4");
      await click("examStart");
      await click("checkPaper");
      await click("jump:6");
      await p.fill("#numeric", "12 rpm");
      await click("checkPaper");
      check(
        /Invalid number/.test(await p.innerText("#body")),
        id + " invalid number marked answered",
      );
      await click("jump:6");
      await p.fill("#numeric", "12");
      await click("checkPaper");
      await click("submit");
      await click("confirmPaper");
      await click("progress");
      const download = p.waitForEvent("download");
      await click("export");
      const path = await (await download).path();
      const data = JSON.parse(require("node:fs").readFileSync(path));
      assert.equal(JSON.parse(data.lessons[id].paper0).caseNo, 3);
      await click("close");
    }
    await p.goto(root + "?machine=ac");
    await click("teacher");
    await select("support", 1);
    await select("assign", 2);
    await click("assign");
    await click("mode:3");
    assert.equal(await value("case"), "2");
    assert.equal(await value("difficulty"), "1");
    await click("begin");
    await click("test:check_0");
    check(
      !/Reference ·/.test(await p.innerText("#body")),
      "challenge revealed reference",
    );
    await click("mode:0");
    await click("profile");
    await p.fill("#nickname", "Second learner");
    await click("add");
    await click("mode:0");
    check((await value("reason")) === null, "learner isolation");
    await click("profile");
    await click("switch:0");
    await click("mode:3");
    check(
      /Evidence so far/.test(await p.innerText("#body")),
      "switch lost case",
    );
    console.log(errors);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
