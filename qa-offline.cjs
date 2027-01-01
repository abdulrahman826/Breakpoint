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
    const c = await b.newContext({ offline: true });
    const page = await c.newPage();
    const problems = [];
    page.on("pageerror", (e) => problems.push("error: " + e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") problems.push(msg.text());
    });
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) problems.push(r.url());
    });
    await page.goto(url);
    const results = await page.evaluate(() => {
      const body = document.body;
      const click = (id, parent = body) => {
        const b = parent.querySelector('button[data-do="' + id + '"]');
        if (!b || b.disabled)
          throw Error(
            "blocked " +
              id +
              " at " +
              document.querySelector("#panel").textContent.slice(-500),
          );
        b.click();
      };
      const field = (id, val, evt = "change") => {
        const e = document.getElementById(id);
        e.value = val;
        e.dispatchEvent(new Event(evt, { bubbles: true }));
      };
      const status = () =>
        JSON.parse(localStorage.getItem("breakpoint.history.v1")).profiles[0];
      const out = [];
      for (const m of window.catalog) {
        click("machine:" + m.id, document.querySelector("#rail"));
        for (const [idx, s] of m.cases.entries()) {
          click("setup");
          click("mode:assessment");
          field("caseChoice", String(idx));
          click("begin");
          const panel = document.querySelector("#panel");
          if (
            panel.querySelector('[data-do="hint"]') ||
            panel.textContent.includes(s.title)
          )
            throw Error("leak " + s.id);
          if (!panel.textContent.includes(s.complaint))
            throw Error("missing " + s.id);
          for (const t of s.expert_path) click("test:" + t);
          click("repair");
          click("confidence:High");
          for (const step of s.fix.steps) {
            if (step.action === "verify") {
              click("verify");
              continue;
            }
            if (step.action === "service") field("diagnosis", s.title);
            if (step.node)
              field("selected", step.node.replace(/01\.\.04/, "02"));
            if (step.value_nm) field("torque", String(step.value_nm));
            click("apply:" + step.action);
          }
          if (!panel.textContent.includes(s.why_prompt))
            throw Error("failed " + s.id);
          field("answer", "repair <script>alert(1)</script>", "input");
          click("finish");
          const current = status().records[0];
          if (
            current.scenario !== s.id ||
            !current.run.verified ||
            current.run.minutes !== s.expert_minutes ||
            panel.querySelector("script")
          )
            throw Error("wrong " + s.id);
          out.push([s.id, panel.querySelector(".score").innerText]);
          click("end");
        }
      }
      click("progress");
      return out;
    });
    assert.equal(results.length, 80);
    console.log("80 offline assessments finished. Scores:", [
      ...new Set(results.map((x) => x[1])),
    ]);
    await page.reload();
    const records = await page.evaluate(() => {
      document.querySelector('[data-do="progress"]').click();
      return document.querySelectorAll('[data-do^="record:"]').length;
    });
    assert.equal(records, 80);
    console.log("80 sessions restored.", problems);
    assert.deepEqual(problems, []);
  } finally {
    await b.close();
  }
}
qa().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
