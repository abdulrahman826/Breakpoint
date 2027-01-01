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
    async function check(name) {
      await p.waitForTimeout(250);
      await p.screenshot({ path: "ux" + name + ".png" });
      console.log(
        name,
        await p.evaluate(() => [
          document.documentElement.scrollWidth,
          document.documentElement.scrollHeight,
          ...Array.from(
            document.querySelectorAll("button,input,select,#panel>*"),
          )
            .filter((e) => e.clientWidth > 0)
            .filter((e) => {
              let r = e.getBoundingClientRect();
              return (
                (e.scrollWidth > e.clientWidth + 3 ||
                  r.left < 0 ||
                  r.right > innerWidth) &&
                !e.closest("#rail")
              );
            })
            .map((e) => [
              e.textContent.slice(0, 30),
              e.clientWidth,
              e.scrollWidth,
            ]),
        ]),
      );
    }
    for (const [width, height] of [
      [1280, 720],
      [320, 568],
      [667, 375],
      [844, 390],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await check(width);
    }
    console.log((await p.locator("body").innerText()).slice(0, 950));
    let act = async (t) =>
      p
        .locator('[data-do="' + t + '"]:visible')
        .first()
        .click({ timeout: 2500 });
    await act("setup");
    await check("Setup");
    await act("mode:assessment");
    await act("begin");
    await check("Exam");
    console.log((await p.locator("#panel").innerText()).slice(0, 1000));
    await p.setViewportSize({ width: 667, height: 375 });
    await check("Examland");
  } finally {
    await b.close();
  }
})();
