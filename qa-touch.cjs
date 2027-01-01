const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const url = pathToFileURL(join(__dirname, "dist/index.html")).href + "?classic";
async function qa() {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--disable-webgl"],
  });
  try {
    const c = await b.newContext({
      offline: true,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const p = await c.newPage(),
      issues = [];
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => issues.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) issues.push(r.url());
    });
    p.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text());
    });
    await p.goto(url);
    const click = async (id) =>
      p
        .locator('button[data-do="' + id + '"]:visible')
        .first()
        .tap();
    const select = (selector, v) => p.locator(selector).selectOption(v);
    await click("library");
    await p.locator("#libraryFilter").fill("pump");
    await p.locator('#cards [data-do="machine:pump"]').tap();
    await click("setup");
    await click("mode:assessment");
    await select("#caseChoice", "0");
    await click("begin");
    assert.equal(
      await p.locator('[data-do="test:t_suction_joint_soap"]').isDisabled(),
      true,
    );
    for (const id of [
      "prime_level",
      "discharge_pressure",
      "strainer",
      "suction_vacuum",
      "suction_joint_soap",
    ])
      await click("test:t_" + id);
    await click("logtab:notes");
    await p.locator("#notes").fill("A & <b>literal</b>");
    await click("profile");
    await p.locator("#nickname").fill("Review guest");
    await click("add");
    await click("profile");
    await click("user:0");
    await click("logtab:notes");
    assert.equal(await p.locator("#notes").inputValue(), "A & <b>literal</b>");
    await click("repair");
    await click("confidence:High");
    await select("#selected", "pump_impeller");
    await click("apply:replace");
    assert.match(await p.locator("#panel").textContent(), /0.33 mm/);
    await click("back");
    await click("repair");
    await click("confidence:Medium");
    await select("#selected", "pump_suction_bolt_01");
    await click("apply:remove");
    await p.reload();
    for (const [part, act] of [
      ["pump_suction_flange", "remove"],
      ["pump_suction_gasket", "replace"],
      ["pump_suction_flange", "refit"],
      ["pump_suction_bolt_01", "torque"],
    ]) {
      await select("#selected", part);
      if (act === "torque") {
        await p.locator("#torque").fill("23");
        await click("apply:torque");
        await p.locator("#torque").fill("22");
      }
      await click("apply:" + act);
    }
    await click("apply:prime");
    await click("verify");
    await p.reload();
    await p.locator("#answer").fill("A repair");
    await click("finish");
    assert.match(await p.locator(".score").textContent(), /92/);
    console.log(
      "Keyword result",
      (await p.locator("#panel").textContent())
        .split("Terms mentioned")
        .at(-1)
        .slice(0, 125),
    );
    await click("progress");
    await click("record:0");
    await p.locator('#dialog [data-do^="study:"]').tap();
    await click("end");
    await click("close");
    await click("end");
    await click("discard");
    await click("progress");
    const d = p.waitForEvent("download");
    await click("export");
    const download = await d;
    assert.equal(await download.failure(), null);
    assert.equal(await p.locator('[data-do^="record:"]').count(), 1);
    console.log(
      "Restored, confirmed, transferred profiles, exported, no unexpected requests.",
      issues,
    );
    assert.deepEqual(issues, []);
  } finally {
    await b.close();
  }
}
qa().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
