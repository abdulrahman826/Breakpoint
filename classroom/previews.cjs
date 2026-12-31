const { chromium } = require("playwright"),
  { pathToFileURL } = require("url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const id of ["motor", "engine"]) {
      const p = await b.newPage({
        viewport: { width: 1400, height: 900 },
        offline: true,
      });
      await p.goto(pathToFileURL("dist/demo/index.html").href + "#" + id);
      await p.waitForSelector("#spread");
      await p.addStyleTag({
        content:
          "body,html,#worktop,#bench,#left{background:transparent!important}#stage{position:fixed;inset:0;width:1260px;height:810px;z-index:1000}#markers{display:none!important}#shadow,#tools,#rail,#heading,#transport,#panel,#header{visibility:hidden}",
      });
      await p.waitForTimeout(400);
      await p.locator("canvas").screenshot({
        path: "dist/demo/views/" + id + ".png",
        omitBackground: true,
      });
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
