const { chromium } = require("playwright"),
  { pathToFileURL } = require("url"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-webgl"],
  });
  try {
    const ctx = await browser.newContext({ offline: true });
    const page = await ctx.newPage(),
      url = pathToFileURL(process.cwd() + "/dist/index.html").href + "?classic";
    const issues = [];
    page.on("pageerror", (e) => issues.push(e.message));
    await page.goto(url);
    const click = (id) =>
      page
        .locator('[data-do="' + id + '"]:visible')
        .first()
        .click({ timeout: 4500 });
    const field = (name, v) => page.locator("#" + name).selectOption(v);
    await click("setup");
    await field("caseChoice", "0");
    await click("begin");
    const s = await page.evaluate(
      () => window.catalog.find((x) => x.id === "jet").cases[0],
    );
    await click("hint");
    for (const id of s.expert_path) await click("test:" + id);
    await click("repair");
    await click("confidence:Medium");
    await click("guideStep");
    await click("close");
    await field("diagnosis", { index: 1 });
    if ((await page.locator("#diagnosis").inputValue()) === s.title)
      await field("diagnosis", { index: 2 });
    await field("selected", s.inject.node);
    await click("apply:service");
    assert.match(await page.locator(".feedback").innerText(), /does not fit/);
    await field("diagnosis", s.title);
    await click("apply:service");
    await click("verify");
    await click("finish");
    assert.match(await page.locator("#panel").innerText(), /2 hints/);
    const profile = await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("breakpoint.history.v1")).profiles[0],
    );
    assert.equal(profile.records[0].mistakes.length, 1);
    assert.equal(profile.memory["confirm.the.repair"].success, 0);
    await page.locator('#panel [data-do^="study:"]').first().click();
    assert.doesNotMatch(await page.locator("#heading").innerText(), /Turbofan/);
    const tab = await ctx.newPage();
    await tab.goto(url);
    await tab.locator('[data-do="logtab:notes"]').click();
    await tab.locator("#notes").fill("fresh note");
    await click("logtab:notes");
    await page.locator("#notes").fill("old tab");
    assert.match(await page.locator("header").innerText(), /Session only/);
    await tab.reload();
    await tab.locator('[data-do="logtab:notes"]').click();
    assert.equal(await tab.locator("#notes").inputValue(), "fresh note");
    assert.deepEqual(issues, []);
    console.log(
      "Offline practice, hints, wrong diagnosis, verification, transfer and stale-tab safeguards passed.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
