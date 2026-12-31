const assert = require("node:assert/strict"),
  { buildSync } = require("esbuild");
global.window = {};
require("../dist/gearbox-preview/catalog.js");
function moduleFor(name) {
  buildSync({
    entryPoints: ["src/gearbox/" + name + ".ts"],
    platform: "node",
    bundle: true,
    outfile: "dist/check-" + name + ".cjs",
  });
  return require("../dist/check-" + name + ".cjs");
}
const { questionsFor, grade, paper, readPaper } = moduleFor("exam"),
  { pages, chapters, starts, construction, faults, inspections } =
    moduleFor("course");
const { assembly } = moduleForAssembly();
function moduleForAssembly() {
  buildSync({
    entryPoints: ["assembly.js"],
    platform: "node",
    bundle: true,
    outfile: "dist/check-model.cjs",
  });
  return require("../dist/check-model.cjs");
}
const { entries } = assembly("gearbox"),
  cases = window.catalog[0].cases;
assert.equal(chapters.length, 7);
assert.equal(starts.length, chapters.length);
assert.equal(pages.length, 15);
for (const p of pages) assert(p.length === 4 && p.every((s) => s.length > 3));
for (const [id, , text] of construction)
  assert(entries[id - 1] && text.length > 20);
assert.match(entries[105].info.name, /Annulus/);
assert.match(entries[106].info.name, /Sun/);
assert.match(entries[107].info.name, /carrier/);
assert.match(entries[108].info.name, /Planet/);
assert.match(pages[8][1], /96/);
assert.match(pages[9][1], /900/);
for (const [i, c] of cases.entries()) {
  assert(
    faults[i].length === 4 &&
      c.tests.length === inspections[i].length &&
      inspections[i].every((t) => t.length > 10),
  );
  for (const level of [0, 1, 2]) {
    const p = paper(i, level),
      qs = questionsFor(p, c);
    assert.equal(qs.length, 10);
    assert(grade(p, c).every((q) => q.earned === 0));
    qs.forEach((q, j) => {
      assert(pages[q.page] && q.why.length >= 12 && q.text && q.correct);
      if (q.options.length)
        for (const n of q.correct.split(",")) assert(q.options[+n]);
      if (j === 8) assert.equal(q.correct.split(",").length, 2);
      if (j === 9) assert.equal(q.options[+q.correct], c.title);
      p.answers[j] = q.correct;
    });
    assert.deepEqual(readPaper(JSON.stringify(p)), p);
    assert.equal(
      grade(p, c).reduce((n, q) => n + q.earned, 0),
      100,
    );
    p.answers[8] = p.answers[8][0];
    assert.equal(grade(p, c)[8].earned, 6.25);
    p.answers[6] = "1e309";
    assert.equal(grade(p, c)[6].earned, 0);
  }
}
console.log(
  "Course checks passed for all chapters, five cases, three levels, question sources, answer keys and marks.",
);
